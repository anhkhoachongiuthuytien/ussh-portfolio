import * as THREE from "three";

/**
 * Fullscreen Underwater Optical Backdrop:
 * - Refracted polar volumetric sunbeams (adapted from VictorZakharov/beautiful-water underwater-rays.js)
 * - Dual-layer counter-panning chromatic caustics (adapted from norio/three-stylized-water & three.js webgpu_caustics)
 * - Beer-Lambert depth absorption & Snell's window glow (adapted from achrefelouafi/WaterThreeJS Post.js)
 */
export interface UnderwaterOpticsRig {
  mesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uResolution: { value: THREE.Vector2 };
    uRayStrength: { value: number };
    uCausticStrength: { value: number };
    uSnellStrength: { value: number };
    uRayColorA: { value: THREE.Color };
    uRayColorB: { value: THREE.Color };
    uCausticColor: { value: THREE.Color };
    uSunPos: { value: THREE.Vector2 };
  };
  dispose: () => void;
}

export function createUnderwaterOpticsLayer(): UnderwaterOpticsRig {
  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uRayStrength: { value: 0.75 },
    uCausticStrength: { value: 0.48 },
    uSnellStrength: { value: 0.35 },
    uRayColorA: { value: new THREE.Color("#134e6f") },
    uRayColorB: { value: new THREE.Color("#fff3dc") },
    uCausticColor: { value: new THREE.Color("#7cd6dc") },
    uSunPos: { value: new THREE.Vector2(0.54, 1.18) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform vec2  uResolution;
      uniform float uRayStrength;
      uniform float uCausticStrength;
      uniform float uSnellStrength;
      uniform vec3  uRayColorA;
      uniform vec3  uRayColorB;
      uniform vec3  uCausticColor;
      uniform vec2  uSunPos;

      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += amp * valueNoise(p);
          p = rot * p * 2.03 + vec2(13.7, 7.1);
          amp *= 0.5;
        }
        return v;
      }

      // Procedural dual-layer counter-panning caustics (stylized-water min(A, B) method)
      float causticPattern(vec2 p, float t) {
        vec2 warp = vec2(
          fbm(p * 1.4 + vec2(t * 0.14, -t * 0.11)),
          fbm(p * 1.4 + vec2(-t * 0.12, t * 0.15) + 4.2)
        ) - 0.5;
        vec2 uvA = p * 3.8 + warp * 0.95 + vec2(t * 0.16, t * 0.11);
        vec2 uvB = p * 4.9 - warp * 0.85 - vec2(t * 0.13, t * 0.15);

        float waveA = abs(sin(uvA.x * 3.1 + sin(uvA.y * 2.4)) * cos(uvA.y * 2.7 - cos(uvA.x * 2.1)));
        float waveB = abs(sin(uvB.x * 2.9 - cos(uvB.y * 2.6)) * cos(uvB.y * 3.2 + sin(uvB.x * 2.3)));
        float dual = min(waveA, waveB);
        return pow(clamp(1.0 - dual * 1.35, 0.0, 1.0), 5.0);
      }

      void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 delta = vUv - uSunPos;
        delta.x *= aspect;

        float radius = length(delta);
        float angle = atan(delta.y, delta.x);

        // 1. Refracted Volumetric God-Rays (beautiful-water formula)
        float warp = fbm(vec2(angle * 4.8, radius * 1.8 - uTime * 0.08));
        float finePhase = angle * 46.0 + warp * 5.4;
        float broadPhase = angle * 19.0 - warp * 2.8;
        float fineRays = pow(0.5 + 0.5 * cos(finePhase), 9.0);
        float broadRays = pow(0.5 + 0.5 * cos(broadPhase), 6.0);
        float rayDensity = fineRays * 0.60 + broadRays * 0.40;

        float radialEnv = 1.0 - smoothstep(0.08, 1.85, radius);
        float originFade = smoothstep(0.03, 0.18, radius);
        float breakup = 0.45 + fbm(vec2(angle * 3.1, radius * 3.8 + uTime * 0.05)) * 0.55;
        float rayAlpha = rayDensity * radialEnv * originFade * breakup * uRayStrength * 0.22;
        vec3 rayCol = mix(uRayColorA, uRayColorB, rayDensity);

        // 2. Chromatic Caustics (subtle Snell RGB dispersion near top/edges so center stays calm)
        vec2 cUv = vec2(vUv.x * aspect, vUv.y);
        float edgeMask = mix(0.32, 1.0, smoothstep(0.18, 0.72, abs(vUv.x - 0.5) * 2.0));
        float verticalMask = smoothstep(0.05, 0.92, vUv.y);
        float cR = causticPattern(cUv + vec2(0.008, 0.003), uTime * 0.85);
        float cG = causticPattern(cUv, uTime * 0.85);
        float cB = causticPattern(cUv - vec2(0.008, 0.004), uTime * 0.85);
        vec3 causticRGB = vec3(cR, cG, cB) * uCausticColor;
        float causticAlpha = (cR + cG + cB) * 0.333 * edgeMask * verticalMask * uCausticStrength * 0.24;

        // 3. Snell's Window overhead luminous halo
        float snell = exp(-radius * 2.4) * smoothstep(0.35, 1.0, vUv.y) * uSnellStrength * 0.18;

        // Combine with subtle blue-noise style dither to eliminate 8-bit banding
        float dither = (hash21(gl_FragCoord.xy + uTime * 13.0) - 0.5) / 255.0;
        vec3 finalColor = rayCol * rayAlpha + causticRGB * causticAlpha + uRayColorB * snell + dither;
        float finalAlpha = clamp(rayAlpha + causticAlpha + snell, 0.0, 0.42);

        gl_FragColor = vec4(finalColor / max(finalAlpha, 0.0001), finalAlpha);
      }
    `,
  });

  const geo = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}

/**
 * Infinite Camera-Wrapped Marine Snow & Ascending Dawn Bubbles
 * Adapted directly from achrefelouafi/WaterThreeJS/src/Particles.js & holtsetio/aurelia/src/plankton.js
 */
export interface MarineSnowRig {
  points: THREE.Points;
  uniforms: {
    uTime: { value: number };
    uCam: { value: THREE.Vector3 };
    uBox: { value: number };
    uSize: { value: number };
    uDirection: { value: number }; // -1 sinking snow, +1 rising bubbles
    uColor: { value: THREE.Color };
    uOpacity: { value: number };
  };
  dispose: () => void;
}

export function createMarineSnowLayer(
  count: number,
  box = 28
): MarineSnowRig {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Bias particles toward left/right peripheral corridors so text stays calm
    const side = i % 2 === 0 ? 1 : -1;
    positions[i * 3 + 0] = side * (2.2 + Math.random() * (box * 0.42));
    positions[i * 3 + 1] = (Math.random() - 0.5) * box;
    positions[i * 3 + 2] = -2.5 - Math.random() * (box * 0.65);
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uBox: { value: box },
    uSize: { value: 24.0 },
    uDirection: { value: -1.0 },
    uColor: { value: new THREE.Color(0.86, 0.95, 0.98) },
    uOpacity: { value: 0.45 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms,
    vertexShader: /* glsl */ `
      precision highp float;
      attribute float seed;
      uniform float uTime;
      uniform vec3  uCam;
      uniform float uBox;
      uniform float uSize;
      uniform float uDirection;
      varying float vTwinkle;
      varying float vRing;

      void main() {
        vec3 p = position;
        float speed = uDirection > 0.0 ? 1.55 : 0.48;
        p.y += uDirection * uTime * speed;
        p.x += sin(uTime * 0.34 + seed) * 0.85;
        p.z += cos(uTime * 0.26 + seed * 1.7) * 0.75;

        // Infinite wrap volume around camera
        vec3 rel = mod(p - uCam + 0.5 * uBox, uBox) - 0.5 * uBox;
        vec3 world = uCam + rel;

        vTwinkle = 0.58 + 0.42 * sin(uTime * 1.9 + seed * 3.1);
        vRing = step(0.0, uDirection);

        vec4 mv = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uSize / max(-mv.z, 2.0), 1.5, 9.5);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3  uColor;
      uniform float uOpacity;
      varying float vTwinkle;
      varying float vRing;

      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d);
        if (r > 0.5) discard;

        // Soft bokeh mote when sinking; translucent bubble rim when ascending
        float mote = smoothstep(0.5, 0.0, r);
        float bubble = smoothstep(0.5, 0.36, r) * (0.35 + 0.65 * smoothstep(0.22, 0.38, r));
        float shape = mix(mote, bubble, vRing);

        gl_FragColor = vec4(uColor, shape * uOpacity * vTwinkle);
      }
    `,
  });

  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;

  return {
    points,
    uniforms,
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}
