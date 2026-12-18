import * as THREE from "three";

/**
 * Layer C — Procedural GPU Bioluminescent Soft-Body Organisms:
 * 1. Comb Jelly (Ctenophora) for `/projects/bai-3` (twilight):
 *    Translucent teardrop lobate body with 8 rainbow-diffracting beating comb rows (ctenes)
 * 2. Giant Siphonophore for `/projects/bai-5` (aurelia):
 *    Long sinuous bioluminescent silk-ribbon colony undulating along a 3D harmonic spline
 */

export interface ProceduralBiolumInstance {
  group: THREE.Group;
  basePos: THREE.Vector3;
  update: (time: number, pointer3D: THREE.Vector3 | null) => void;
  setOpacity: (alpha: number) => void;
  dispose: () => void;
}

/**
 * Parametric Comb Jelly (Ctenophora) body — custom sculpted lobate teardrop, ZERO SphereGeometry!
 */
function createCombJellyBodyGeometry(
  radialSegs = 40,
  heightSegs = 28
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let hi = 0; hi <= heightSegs; hi++) {
    const v = hi / heightSegs; // 0 = bottom oral lobes, 1 = top apex
    const theta = v * Math.PI;
    // Lobate tear-drop profile (fuller near base, smoothly tapered apex)
    const radiusProfile = Math.sin(theta) * (0.72 + 0.34 * (1.0 - v));
    const y = (v - 0.5) * 2.15;

    for (let ri = 0; ri <= radialSegs; ri++) {
      const u = ri / radialSegs;
      const az = u * Math.PI * 2;
      // 8 subtle longitudinal comb-row ridges around circumference
      const ridge = 1.0 + 0.055 * Math.pow(0.5 + 0.5 * Math.cos(az * 8.0), 3.0) * Math.sin(theta);
      // Slight bilateral compression characteristic of lobate ctenophores
      const rx = radiusProfile * ridge * 0.92;
      const rz = radiusProfile * ridge * 0.72;
      positions.push(Math.sin(az) * rx, y, Math.cos(az) * rz);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let hi = 0; hi < heightSegs; hi++) {
    for (let ri = 0; ri < radialSegs; ri++) {
      const a = hi * stride + ri;
      const b = (hi + 1) * stride + ri;
      const c = (hi + 1) * stride + (ri + 1);
      const d = hi * stride + (ri + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createCombJelly(options: {
  basePos: THREE.Vector3;
  scale?: number;
  phase?: number;
}): ProceduralBiolumInstance {
  const { basePos, scale = 0.85, phase = 0 } = options;
  const group = new THREE.Group();
  group.position.copy(basePos);
  group.scale.setScalar(scale);

  const geo = createCombJellyBodyGeometry();
  const uniforms = {
    uTime: { value: 0 },
    uPhase: { value: phase },
    uCiliaPhase: { value: phase },
    uSpectrumPhase: { value: phase },
    uOpacity: { value: 0.88 },
    uGlowBoost: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec3 p = position;
        // Gentle rhythmic lobate pulsing & translucent sway
        float pulse = sin(uTime * 1.45 - uv.y * 3.2 + uPhase);
        p.xz *= 1.0 + pulse * 0.065 * sin(uv.y * 3.1415926);
        p.x += sin(uTime * 0.9 + uv.y * 2.4 + uPhase) * 0.06;

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uPhase;
      uniform float uCiliaPhase;
      uniform float uSpectrumPhase;
      uniform float uOpacity;
      uniform float uGlowBoost;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      // Smooth iridescent diffraction spectrum (rainbow comb-row cilia!)
      vec3 spectrum(float t) {
        return 0.55 + 0.45 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
      }

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

        // 8 crisp longitudinal comb rows with traveling rainbow metachronal cilia waves
        float combCoord = fract(vUv.x * 8.0);
        float combLine = 1.0 - smoothstep(0.03, 0.12, abs(combCoord - 0.5));
        float rowEnvelope = smoothstep(0.08, 0.22, vUv.y) * (1.0 - smoothstep(0.84, 0.98, vUv.y));
        float ciliaRipple = 0.65 + 0.35 * sin(vUv.y * 42.0 - uCiliaPhase + uPhase);
        vec3 rainbow = spectrum(vUv.y * 1.45 - uSpectrumPhase + floor(vUv.x * 8.0) * 0.08);

        vec3 glassTint = vec3(0.28, 0.68, 0.86);
        vec3 col = glassTint * (0.28 + fresnel * 0.82) + rainbow * combLine * rowEnvelope * ciliaRipple * (1.25 + uGlowBoost * 0.65);

        float alpha = (0.08 + fresnel * 0.36 + combLine * rowEnvelope * 0.62) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.90));
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);

  let smoothGlow = 0;
  let lastTime = 0;
  let ciliaPhase = phase;
  let spectrumPhase = phase;

  return {
    group,
    basePos,
    setOpacity(alpha: number) {
      uniforms.uOpacity.value = THREE.MathUtils.clamp(alpha, 0, 1);
      group.visible = uniforms.uOpacity.value > 0.015;
    },
    update(time: number, pointer3D: THREE.Vector3 | null) {
      const dt = lastTime > 0 ? Math.min(0.05, Math.max(0.001, time - lastTime)) : 0.016;
      lastTime = time;
      uniforms.uTime.value = time;
      let targetGlow = 0;
      if (pointer3D) {
        const d = group.position.distanceTo(pointer3D);
        if (d < 8.0) targetGlow = 1.0 - d / 8.0;
      }
      smoothGlow += (targetGlow - smoothGlow) * 0.08;
      uniforms.uGlowBoost.value = smoothGlow;

      // Monotonic phase integration prevents backward/forward strobing when hovering Comb Jelly
      ciliaPhase += dt * (6.5 + smoothGlow * 4.2);
      spectrumPhase += dt * (0.45 + smoothGlow * 0.32);
      uniforms.uCiliaPhase.value = ciliaPhase;
      uniforms.uSpectrumPhase.value = spectrumPhase;

      group.position.x = basePos.x + Math.sin(time * 0.32 + phase) * 1.4;
      group.position.y = basePos.y + Math.cos(time * 0.42 + phase) * 0.85;
      group.rotation.z = Math.sin(time * 0.38 + phase) * 0.24;
      group.rotation.y = time * 0.22 + phase;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Giant Bioluminescent Siphonophore Colony — undulating luminous silk ribbon along a 3D harmonic spline
 */
export function createSiphonophore(options: {
  basePos: THREE.Vector3;
  length?: number;
  width?: number;
  phase?: number;
}): ProceduralBiolumInstance {
  const { basePos, length = 11.5, width = 1.05, phase = 0 } = options;
  const group = new THREE.Group();
  group.position.copy(basePos);

  const geo = new THREE.PlaneGeometry(length, width, 96, 10);
  const uniforms = {
    uTime: { value: 0 },
    uPhase: { value: phase },
    uOpacity: { value: 0.78 },
    uColorHead: { value: new THREE.Color("#f0c67b") },
    uColorTrail: { value: new THREE.Color("#56d6e6") },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      varying vec2 vUv;
      varying float vSpineWave;

      void main() {
        vUv = uv;
        vec3 p = position;
        float s = uv.x; // 0 = leading nectosome, 1 = trailing zooid curtain

        // Graceful 3D harmonic spline undulation traveling down the colony
        float waveY = sin(s * 7.8 - uTime * 1.15 + uPhase) * 0.92 + cos(s * 3.4 - uTime * 0.65 + uPhase) * 0.46;
        float waveZ = cos(s * 6.2 - uTime * 0.95 + uPhase) * 0.78;
        float curtainFlutter = sin(s * 24.0 - uTime * 2.4 + uv.y * 5.0) * 0.14 * (1.0 - uv.y);

        p.y += waveY + curtainFlutter;
        p.z += waveZ;
        vSpineWave = 0.5 + 0.5 * sin(s * 26.0 - uTime * 3.2 + uPhase);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uPhase;
      uniform float uOpacity;
      uniform vec3 uColorHead;
      uniform vec3 uColorTrail;

      varying vec2 vUv;
      varying float vSpineWave;

      void main() {
        // Taper gracefully at both ends
        float endFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));

        // Central luminous stem spine (at vUv.y ~ 0.68)
        float spine = exp(-pow((vUv.y - 0.68) * 14.0, 2.0));
        // Repeating pulsing translucent nectophore bells along upper spine
        float bells = smoothstep(0.55, 0.95, sin(vUv.x * 48.0 - uTime * 2.2)) * exp(-pow((vUv.y - 0.72) * 8.0, 2.0));
        // Hanging vertical bioluminescent zooid silk filaments below spine
        float belowSpine = smoothstep(0.72, 0.56, vUv.y) * smoothstep(0.0, 0.45, vUv.y);
        float filaments = pow(0.5 + 0.5 * sin(vUv.x * 135.0 + sin(vUv.y * 9.0 - uTime * 1.8) * 1.6), 4.0) * belowSpine;

        vec3 col = mix(uColorHead, uColorTrail, smoothstep(0.08, 0.85, vUv.x));
        col *= (0.85 + 0.45 * vSpineWave);

        float alpha = (spine * 0.75 + bells * 0.55 + filaments * 0.42) * endFade * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.86));
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  group.add(mesh);

  return {
    group,
    basePos,
    setOpacity(alpha: number) {
      uniforms.uOpacity.value = THREE.MathUtils.clamp(alpha, 0, 1);
      group.visible = uniforms.uOpacity.value > 0.015;
    },
    update(time: number) {
      uniforms.uTime.value = time;
      group.position.x = basePos.x + Math.sin(time * 0.18 + phase) * 2.2;
      group.position.y = basePos.y + Math.cos(time * 0.24 + phase) * 0.75;
      group.rotation.z = Math.sin(time * 0.16 + phase) * 0.12;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
