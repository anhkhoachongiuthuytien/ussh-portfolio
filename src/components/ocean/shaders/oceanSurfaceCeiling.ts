import * as THREE from "three";

/**
 * 3D Overhead Gerstner Ocean Surface Viewed From Underwater (Snell's Window)
 * Directly adapted from:
 * - achrefelouafi/WaterThreeJS/src/Ocean.js (lines 337–370 Snell's Window water->air refraction IOR 1.333)
 * - achrefelouafi/WaterThreeJS/src/shaders/common.js (OCEAN_GERSTNER + 3-iteration CAUSTICS)
 * - mrdoob/three.js examples/webgpu_caustics.html (RGB chromatic aberration offset by normalView.z)
 */

export interface OverheadOceanCeilingRig {
  mesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
    uShallowColor: { value: THREE.Color };
    uSkyColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
  };
  dispose: () => void;
}

export function createOverheadSnellCeiling(
  isMobile = false
): OverheadOceanCeilingRig {
  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.45 },
    uShallowColor: { value: new THREE.Color("#2a9d8f") },
    uSkyColor: { value: new THREE.Color("#e8f5f5") },
    uSunColor: { value: new THREE.Color("#fff1d6") },
    uSunDir: { value: new THREE.Vector3(0.25, 0.88, -0.38).normalize() },
  };

  const segs = isMobile ? 36 : 64;
  const geo = new THREE.PlaneGeometry(58, 42, segs, segs);
  geo.rotateX(Math.PI / 2); // face downward toward underwater camera

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      precision highp float;
      uniform float uTime;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      // Summed Gerstner Wave Spectrum (adapted from WaterThreeJS/src/shaders/common.js)
      void main() {
        vUv = uv;
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        vec3 disp = vec3(0.0);
        vec3 nrm = vec3(0.0, 1.0, 0.0);

        float freq = 0.24;
        float amp = 0.22;
        float choppy = 0.42;

        for (int i = 0; i < 8; i++) {
          float fi = float(i);
          float r0 = hash21(vec2(fi, 1.7));
          float r1 = hash21(vec2(fi, 9.1));
          float angle = 0.45 + (r0 * 2.0 - 1.0) * 1.15;
          vec2 d = vec2(cos(angle), sin(angle));
          float phase = sqrt(9.81 * freq) * 0.42;
          float Q = choppy / max(freq * amp * 8.0, 0.001);
          float arg = freq * dot(d, wp.xz) + uTime * phase + r1 * 6.2831853;
          float s = sin(arg);
          float c = cos(arg);
          float WA = freq * amp;

          disp.x += Q * amp * d.x * c;
          disp.z += Q * amp * d.y * c;
          disp.y += amp * s;

          nrm.x -= d.x * WA * c;
          nrm.z -= d.y * WA * c;
          nrm.y -= Q * WA * s;

          freq *= 1.24;
          amp *= 0.80;
        }

        vec3 finalWorld = wp + disp;
        vWorldPos = finalWorld;
        vNormal = normalize(nrm);
        gl_Position = projectionMatrix * viewMatrix * vec4(finalWorld, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uOpacity;
      uniform vec3  uShallowColor;
      uniform vec3  uSkyColor;
      uniform vec3  uSunColor;
      uniform vec3  uSunDir;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;

      float fresnelF(float c, float f0) {
        return f0 + (1.0 - f0) * pow(clamp(1.0 - c, 0.0, 1.0), 5.0);
      }

      // Layered-ripple underwater caustics (WaterThreeJS/src/shaders/common.js)
      float caustics(vec2 uv, float t) {
        vec2 p = mod(uv * 6.2831853, 6.2831853) - 250.0;
        vec2 i = vec2(p);
        float c = 1.0;
        float inten = 0.0045;
        for (int n = 0; n < 3; n++) {
          float tt = t * (1.0 - (3.5 / float(n + 1)));
          i = p + vec2(cos(tt - i.x) + sin(tt + i.y),
                       sin(tt - i.y) + cos(tt + i.x));
          c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten),
                                 p.y / (cos(i.y + tt) / inten)));
        }
        c /= 3.0;
        c = 1.17 - pow(c, 1.4);
        return clamp(pow(abs(c), 8.0), 0.0, 1.0);
      }

      void main() {
        vec3 Ns = normalize(vNormal);
        vec3 I = normalize(vWorldPos - cameraPosition);

        // Snell's Window: water (1.333) -> air (1.0) refraction (WaterThreeJS Ocean.js L341-369)
        vec3 refr = refract(I, -Ns, 1.333);
        float ci = abs(dot(Ns, I));
        float fres = fresnelF(ci, 0.02);

        // Branchless total-internal-reflection mask (zakky8/web-optimization shader-optimization.md)
        float inWindow = step(0.0001, dot(refr, refr));
        vec3 refrDir = normalize(mix(vec3(0.0, 1.0, 0.0), refr, inWindow));

        float sunAmt = max(dot(refrDir, normalize(uSunDir)), 0.0);
        vec3 sky = mix(uSkyColor, uSunColor * 1.15, pow(sunAmt, 4.0) * 0.65);
        vec3 waterGlow = mix(uShallowColor, uSkyColor, 0.32);
        vec3 baseCol = mix(waterGlow, mix(waterGlow, sky, 1.0 - fres), inWindow);

        // Chromatic aberration caustic shimmer (three.js webgpu_caustics.html L123-129)
        vec2 cUv = vWorldPos.xz * 0.045 + vec2(uTime * 0.02, -uTime * 0.015);
        float caOff = pow(max(ci, 0.25), -0.9) * 0.0045;
        vec3 causticRGB = vec3(
          caustics(cUv + vec2(-caOff, 0.0), uTime * 0.45),
          caustics(cUv + vec2(0.0, -caOff), uTime * 0.45),
          caustics(cUv + vec2(caOff, caOff), uTime * 0.45)
        );
        baseCol += causticRGB * uSunColor * (1.0 - fres * 0.65) * 0.52;

        // Soft edge fade so ceiling merges invisibly into peripheral water
        vec2 edge = smoothstep(0.0, 0.24, vUv) * smoothstep(0.0, 0.24, 1.0 - vUv);
        float alpha = edge.x * edge.y * uOpacity;

        gl_FragColor = vec4(baseCol, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(0, 8.2, -5.5);
  mesh.frustumCulled = false;
  mesh.renderOrder = -4;

  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}
