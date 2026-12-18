import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { assetPath } from "@/lib/assets";

/**
 * Layer A — Real 3D `.glb` Aquatic Creature Loader & Underwater Shader Harmonizer
 * - Loads CC0 Quaternius & Poly-by-Google `.glb` assets from `/models/` with shared async cache
 * - Clones skinned meshes safely via SkeletonUtils.clone & drives skeletal `AnimationMixer`
 * - Harmonizes plastic/low-poly materials with aquatic Fresnel rim light, biome water tinting,
 *   depth fog, bioluminescence, and custom GLSL vertex-shader swimming for static `.glb` models
 */

export type AquaticSwimShaderMode =
  | "none"
  | "spineWave"
  | "turtleFlippers"
  | "seahorseHover";

export interface AquaticModelOptions {
  url: string;
  /** Target largest-axis world size in Three.js units */
  size: number;
  /** Yaw correction (radians) so the model faces +Z (matching Object3D.lookAt) */
  yawOffset?: number;
  /** Optional pitch/roll corrections */
  pitchOffset?: number;
  rollOffset?: number;
  /** Animation clip preference regex (defaults to normal swim) */
  clipPattern?: RegExp;
  /** Skeletal animation playback speed */
  animSpeed?: number;
  /** Custom GLSL vertex swim undulation mode (essential for non-rigged GLBs) */
  swimShaderMode?: AquaticSwimShaderMode;
  swimFreq?: number;
  swimAmp?: number;
  /** Underwater optical harmonization */
  waterTint?: string;
  tintMix?: number;
  rimColor?: string;
  rimStrength?: number;
  bioColor?: string;
  bioStrength?: number;
  baseOpacity?: number;
  /** Initial random phase offset */
  phase?: number;
}

export interface AquaticModelInstance {
  group: THREE.Group;
  ready: boolean;
  setOpacity: (alpha: number) => void;
  setBiomeOptics: (waterTint: THREE.Color, rimColor: THREE.Color) => void;
  update: (time: number, dt: number, speedScale?: number) => void;
  dispose: () => void;
}

interface UniformBundle {
  uSwimTime: { value: number };
  uSwimAmp: { value: number };
  uSwimFreq: { value: number };
  uSwimPhase: { value: number };
  uWaterTint: { value: THREE.Color };
  uTintMix: { value: number };
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
  uBioColor: { value: THREE.Color };
  uBioStrength: { value: number };
  uModelHalfSpan: { value: THREE.Vector3 };
  uModelCenter: { value: THREE.Vector3 };
}

const gltfLoader = new GLTFLoader();
const gltfCache = new Map<string, Promise<GLTF>>();

function loadCachedGLTF(url: string): Promise<GLTF> {
  const resolved = assetPath(url);
  let promise = gltfCache.get(resolved);
  if (!promise) {
    promise = new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(resolved, resolve, undefined, reject);
    });
    gltfCache.set(resolved, promise);
  }
  return promise;
}

function patchAquaticMaterial(
  srcMat: THREE.Material,
  uniforms: UniformBundle,
  swimMode: AquaticSwimShaderMode,
  baseOpacity: number
): THREE.MeshStandardMaterial {
  const mat =
    srcMat instanceof THREE.MeshStandardMaterial
      ? srcMat.clone()
      : new THREE.MeshStandardMaterial({
          color:
            "color" in srcMat && srcMat.color instanceof THREE.Color
              ? srcMat.color.clone()
              : new THREE.Color("#6baab8"),
          map:
            "map" in srcMat && srcMat.map instanceof THREE.Texture
              ? srcMat.map
              : null,
        });

  // Remove harsh plastic sheen so creatures sit naturally in underwater lighting
  mat.roughness = Math.max(0.56, mat.roughness ?? 0.65);
  mat.metalness = Math.min(0.1, mat.metalness ?? 0.04);
  mat.transparent = true;
  mat.opacity = baseOpacity;
  mat.depthWrite = baseOpacity > 0.72;
  mat.side = THREE.FrontSide;

  const modeInt =
    swimMode === "spineWave"
      ? 1
      : swimMode === "turtleFlippers"
        ? 2
        : swimMode === "seahorseHover"
          ? 3
          : 0;

  mat.customProgramCacheKey = () => `aquatic_glb_v2_mode_${modeInt}`;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwimTime = uniforms.uSwimTime;
    shader.uniforms.uSwimAmp = uniforms.uSwimAmp;
    shader.uniforms.uSwimFreq = uniforms.uSwimFreq;
    shader.uniforms.uSwimPhase = uniforms.uSwimPhase;
    shader.uniforms.uWaterTint = uniforms.uWaterTint;
    shader.uniforms.uTintMix = uniforms.uTintMix;
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uRimStrength = uniforms.uRimStrength;
    shader.uniforms.uBioColor = uniforms.uBioColor;
    shader.uniforms.uBioStrength = uniforms.uBioStrength;
    shader.uniforms.uModelHalfSpan = uniforms.uModelHalfSpan;
    shader.uniforms.uModelCenter = uniforms.uModelCenter;

    shader.vertexShader =
      `
      uniform float uSwimTime;
      uniform float uSwimAmp;
      uniform float uSwimFreq;
      uniform float uSwimPhase;
      uniform vec3 uModelHalfSpan;
      uniform vec3 uModelCenter;
      varying vec3 vAquaLocalPos;
      ` + shader.vertexShader;

    let swimCode = "";
    if (modeInt === 1) {
      // Smooth S-wave fish / shark / sea-lion spine & tail undulation (head stable, tail sweeps)
      swimCode = `
        vec3 normP = (transformed - uModelCenter) / max(uModelHalfSpan, vec3(0.0001));
        float tailMask = clamp((0.45 - normP.z) * 0.72, 0.0, 1.0);
        float tailEnv = tailMask * tailMask;
        float wave = sin(uSwimTime * uSwimFreq - normP.z * 3.2 + uSwimPhase);
        transformed.x += wave * uSwimAmp * tailEnv * uModelHalfSpan.x * 1.45;
        transformed.y += cos(uSwimTime * uSwimFreq * 0.5 + uSwimPhase) * uSwimAmp * 0.14 * tailEnv * uModelHalfSpan.y;
      `;
    } else if (modeInt === 2) {
      // Sea Turtle figure-8 pectoral flipper flapping (central carapace stays rigid!)
      swimCode = `
        vec3 normP = (transformed - uModelCenter) / max(uModelHalfSpan, vec3(0.0001));
        float wingDist = smoothstep(0.30, 0.96, abs(normP.x));
        float frontWeight = smoothstep(-0.35, 0.45, normP.z);
        float flapAngle = sin(uSwimTime * uSwimFreq + uSwimPhase - abs(normP.x) * 1.15);
        float sweep = cos(uSwimTime * uSwimFreq + uSwimPhase);
        transformed.y += flapAngle * uSwimAmp * wingDist * (0.45 + 0.55 * frontWeight) * uModelHalfSpan.y * 2.25;
        transformed.z += sweep * uSwimAmp * 0.35 * wingDist * frontWeight * uModelHalfSpan.z;
      `;
    } else if (modeInt === 3) {
      // Seahorse gentle dorsal flutter & coiled tail breathing
      swimCode = `
        vec3 normP = (transformed - uModelCenter) / max(uModelHalfSpan, vec3(0.0001));
        float dorsalMask = smoothstep(-0.1, -0.75, normP.z) * (1.0 - abs(normP.y));
        transformed.x += sin(uSwimTime * uSwimFreq * 3.5 + normP.y * 8.0 + uSwimPhase) * uSwimAmp * 0.4 * dorsalMask * uModelHalfSpan.x;
        float tailCurl = smoothstep(-0.15, -0.95, normP.y);
        transformed.z += sin(uSwimTime * uSwimFreq + uSwimPhase) * uSwimAmp * 0.35 * tailCurl * uModelHalfSpan.z;
      `;
    }

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      vAquaLocalPos = (transformed - uModelCenter) / max(uModelHalfSpan, vec3(0.0001));
      ${swimCode}
      `
    );

    shader.fragmentShader =
      `
      uniform vec3 uWaterTint;
      uniform float uTintMix;
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform vec3 uBioColor;
      uniform float uBioStrength;
      uniform float uSwimTime;
      uniform float uSwimPhase;
      varying vec3 vAquaLocalPos;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      `
      vec3 aqNormal = normalize(normal);
      vec3 aqViewDir = normalize(vViewPosition);
      float aqFresnel = pow(1.0 - clamp(abs(dot(aqNormal, aqViewDir)), 0.0, 1.0), 2.35);

      // Blend material softly into underwater atmosphere to eliminate plastic glare
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uWaterTint * (0.68 + 0.45 * aqFresnel), clamp(uTintMix, 0.0, 0.88));
      gl_FragColor.rgb += uRimColor * aqFresnel * uRimStrength;

      // Optional bioluminescent photophore / esca shimmer (Lanternfish & Abyssal Anglerfish)
      if (uBioStrength > 0.001) {
        float bioPulse = 0.65 + 0.35 * sin(uSwimTime * 2.8 + uSwimPhase + vAquaLocalPos.z * 3.0);
        float photophores = smoothstep(0.55, 0.92, sin(vAquaLocalPos.z * 16.0) * cos(vAquaLocalPos.y * 9.0));
        float frontLure = smoothstep(0.55, 0.95, vAquaLocalPos.z);
        gl_FragColor.rgb += uBioColor * uBioStrength * bioPulse * (0.35 * aqFresnel + 0.65 * photophores + 0.9 * frontLure);
      }

      #include <dithering_fragment>
      `
    );
  };

  return mat;
}

export function createAquaticModel(
  options: AquaticModelOptions
): AquaticModelInstance {
  const {
    url,
    size,
    yawOffset = 0,
    pitchOffset = 0,
    rollOffset = 0,
    clipPattern = /swimming_normal|swim/i,
    animSpeed = 1.0,
    swimShaderMode = "none",
    swimFreq = 2.6,
    swimAmp = 0.24,
    waterTint = "#1d5d72",
    tintMix = 0.28,
    rimColor = "#9ce3ee",
    rimStrength = 0.55,
    bioColor = "#7ce8f5",
    bioStrength = 0.0,
    baseOpacity = 0.88,
    phase = Math.random() * Math.PI * 2,
  } = options;

  const group = new THREE.Group();
  const pivot = new THREE.Group();
  group.add(pivot);

  const uniforms: UniformBundle = {
    uSwimTime: { value: 0 },
    uSwimAmp: { value: swimAmp },
    uSwimFreq: { value: swimFreq },
    uSwimPhase: { value: phase },
    uWaterTint: { value: new THREE.Color(waterTint) },
    uTintMix: { value: tintMix },
    uRimColor: { value: new THREE.Color(rimColor) },
    uRimStrength: { value: rimStrength },
    uBioColor: { value: new THREE.Color(bioColor) },
    uBioStrength: { value: bioStrength },
    uModelHalfSpan: { value: new THREE.Vector3(1, 1, 1) },
    uModelCenter: { value: new THREE.Vector3(0, 0, 0) },
  };

  let mixer: THREE.AnimationMixer | null = null;
  let disposed = false;
  let currentOpacity = baseOpacity;
  const clonedMaterials: THREE.MeshStandardMaterial[] = [];

  const instance: AquaticModelInstance = {
    group,
    ready: false,
    setOpacity(alpha: number) {
      currentOpacity = THREE.MathUtils.clamp(alpha, 0, 1);
      for (const m of clonedMaterials) {
        m.opacity = currentOpacity;
        m.depthWrite = currentOpacity > 0.72;
      }
      group.visible = currentOpacity > 0.015;
    },
    setBiomeOptics(wTint: THREE.Color, rColor: THREE.Color) {
      uniforms.uWaterTint.value.lerp(wTint, 0.05);
      uniforms.uRimColor.value.lerp(rColor, 0.05);
    },
    update(time: number, dt: number, speedScale = 1.0) {
      uniforms.uSwimTime.value = time;
      if (mixer && dt > 0) {
        mixer.update(dt * animSpeed * speedScale);
      }
    },
    dispose() {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        mixer = null;
      }
      for (const m of clonedMaterials) {
        m.dispose();
      }
      clonedMaterials.length = 0;
    },
  };

  loadCachedGLTF(url)
    .then((gltf) => {
      if (disposed) return;

      const clone = SkeletonUtils.clone(gltf.scene);
      clone.updateMatrixWorld(true);

      // Compute raw mesh bounding box in local coordinates for shader normalization
      const rawBox = new THREE.Box3();
      const meshBox = new THREE.Box3();
      clone.traverse((child) => {
        if (child instanceof THREE.Mesh && child.geometry) {
          child.geometry.computeBoundingBox();
          if (child.geometry.boundingBox) {
            rawBox.union(child.geometry.boundingBox);
          }
        }
      });

      if (!rawBox.isEmpty()) {
        const rawCenter = new THREE.Vector3();
        const rawSize = new THREE.Vector3();
        rawBox.getCenter(rawCenter);
        rawBox.getSize(rawSize);
        uniforms.uModelCenter.value.copy(rawCenter);
        uniforms.uModelHalfSpan.value.set(
          Math.max(0.001, rawSize.x * 0.5),
          Math.max(0.001, rawSize.y * 0.5),
          Math.max(0.001, rawSize.z * 0.5)
        );
      }

      // Compute world bounding box of the cloned scene to normalize to target world size
      meshBox.setFromObject(clone);
      const worldCenter = new THREE.Vector3();
      const worldSize = new THREE.Vector3();
      meshBox.getCenter(worldCenter);
      meshBox.getSize(worldSize);
      const maxDim = Math.max(worldSize.x, worldSize.y, worldSize.z, 0.0001);
      const scaleNorm = size / maxDim;

      clone.scale.multiplyScalar(scaleNorm);
      clone.position.sub(worldCenter.multiplyScalar(scaleNorm));

      pivot.rotation.set(pitchOffset, yawOffset, rollOffset);
      pivot.add(clone);

      // Harmonize all materials for realistic underwater lighting + GLSL shader
      clone.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.frustumCulled = false;
          if (Array.isArray(child.material)) {
            child.material = child.material.map((m) => {
              const patched = patchAquaticMaterial(
                m,
                uniforms,
                swimShaderMode,
                currentOpacity
              );
              clonedMaterials.push(patched);
              return patched;
            });
          } else if (child.material) {
            const patched = patchAquaticMaterial(
              child.material,
              uniforms,
              swimShaderMode,
              currentOpacity
            );
            clonedMaterials.push(patched);
            child.material = patched;
          }
        }
      });

      // Bind skeletal swim animation if present
      if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(clone);
        const clip =
          gltf.animations.find((a) => clipPattern.test(a.name)) ??
          gltf.animations.find((a) => /swim/i.test(a.name)) ??
          gltf.animations[0];
        if (clip) {
          const action = mixer.clipAction(clip);
          action.play();
          // Desynchronize clone phases organically
          mixer.setTime((phase / (Math.PI * 2)) * clip.duration);
        }
      }

      instance.ready = true;
    })
    .catch((err) => {
      if (!disposed) {
        console.warn(`[AquaticModelRig] Failed to load ${url}:`, err);
      }
    });

  return instance;
}
