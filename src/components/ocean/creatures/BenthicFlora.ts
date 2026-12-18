import * as THREE from "three";

/**
 * Layer C — Procedural Swaying Benthic Flora & Deep-Vent Organisms:
 * 1. Giant Kelp Forest (Macrocystis pyrifera) for `/projects/bai-2` — swaying with Lenis scrollVelocity
 * 2. Soft Reef Coral & Sea Anemone fronds for `/projects/bai-1` — bottom-edge shelter for Clownfish & Seahorse
 * 3. Hydrothermal Tube Worms (Riftia pachyptila) for `/projects/bai-7` — swaying ivory tubes + crimson-amber plumes
 */

export interface BenthicFloraRig {
  group: THREE.Group;
  update: (time: number, scrollBend: number, aspect?: number) => void;
  dispose: () => void;
}

function frustumHalfW(z: number, aspect: number): number {
  return Math.tan(THREE.MathUtils.degToRad(26)) * (14 - z) * Math.max(0.85, aspect);
}

/* ============================================================================
   1. GIANT KELP FOREST (Bài 2 -180m) — Serrated Blades + Gas Bladders
   ============================================================================ */
export function createGiantKelpForest(isMobile: boolean): BenthicFloraRig {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uScrollBend: { value: 0 },
    uColorBase: { value: new THREE.Color("#185648") },
    uColorTip: { value: new THREE.Color("#68b596") },
    uSunTip: { value: new THREE.Color("#e2c77d") },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime;
      uniform float uScrollBend;
      varying vec2 vUv;
      varying float vPhase;

      void main() {
        vUv = uv;
        vPhase = aPhase;
        vec3 p = position;
        float h = clamp(uv.y, 0.0, 1.0);
        // Primary sway + Lenis scroll-velocity current bend
        p.x += sin(uTime * 0.95 + h * 4.4 + aPhase) * h * h * 0.95 + uScrollBend * h * h * 1.25;
        p.z += cos(uTime * 0.72 + h * 3.1 + aPhase) * h * 0.55;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uColorBase;
      uniform vec3 uColorTip;
      uniform vec3 uSunTip;
      varying vec2 vUv;
      varying float vPhase;

      void main() {
        // Central kelp stipe + alternating ruffled kelp leaf blades branching out!
        float x = vUv.x - 0.5;
        float stipe = exp(-pow(x * 26.0, 2.0));

        float leafFreq = 11.0;
        float leafWave = sin(vUv.y * leafFreq * 3.14159 + vPhase);
        float sideSign = sign(x);
        float bladeReach = 0.44 * (0.55 + 0.45 * sin(vUv.y * leafFreq * 3.14159 + sideSign * 1.4));
        float bladeTaper = 1.0 - smoothstep(bladeReach * 0.55, bladeReach, abs(x) + vUv.y * 0.06);
        float serration = 0.85 + 0.15 * sin(vUv.y * 64.0 + abs(x) * 28.0);
        float shape = max(stipe, bladeTaper * serration * (0.45 + 0.55 * abs(leafWave)));

        // Small translucent gas bladders (pneumatocysts) near the stipe junctions
        float bladder = smoothstep(0.92, 0.98, sin(vUv.y * leafFreq * 3.14159)) * exp(-pow((abs(x) - 0.06) * 28.0, 2.0));

        vec3 col = mix(uColorBase, uColorTip, vUv.y);
        col = mix(col, uSunTip, smoothstep(0.55, 1.0, vUv.y) * 0.45 + bladder * 0.65);

        float alpha = shape * 0.44 * smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.94, 1.0, vUv.y));
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const geos: THREE.PlaneGeometry[] = [];
  const kelpItems: { mesh: THREE.Mesh; side: number; edgeFrac: number; z: number }[] = [];
  const count = isMobile ? 6 : 14;
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const width = 1.8 + (i % 3) * 0.45;
    const height = 14.5 + (i % 4) * 1.4;
    const z = -5.5 - (i % 4) * 1.8;
    const edgeFrac = 0.80 + (i % 4) * 0.06;
    const geo = new THREE.PlaneGeometry(width, height, 6, 28);
    const phases = new Float32Array(geo.attributes.position.count).fill(i * 0.92);
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(side * frustumHalfW(z, 1.4) * edgeFrac, -1.8, z);
    group.add(mesh);
    geos.push(geo);
    kelpItems.push({ mesh, side, edgeFrac, z });
  }

  return {
    group,
    update(time: number, scrollBend: number, aspect = 1.4) {
      uniforms.uTime.value = time;
      uniforms.uScrollBend.value += (scrollBend - uniforms.uScrollBend.value) * 0.08;
      for (const item of kelpItems) {
        item.mesh.position.x = item.side * frustumHalfW(item.z, aspect) * item.edgeFrac;
      }
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mat.dispose();
    },
  };
}

/* ============================================================================
   2. SOFT REEF CORAL & SEA ANEMONE (Bài 1 -80m) — Bottom-Edge Shelter
   ============================================================================ */
export function createReefCoralAnemone(isMobile: boolean): BenthicFloraRig {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uScrollBend: { value: 0 },
    uCoralA: { value: new THREE.Color("#c8664b") },
    uCoralB: { value: new THREE.Color("#e8a67c") },
    uTealTip: { value: new THREE.Color("#2b838e") },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aKind; // 0 = sea anemone cluster, 1 = soft coral sea fan
      uniform float uTime;
      uniform float uScrollBend;
      varying vec2 vUv;
      varying float vKind;
      varying float vPhase;

      void main() {
        vUv = uv;
        vKind = aKind;
        vPhase = aPhase;
        vec3 p = position;
        float h = clamp(uv.y, 0.0, 1.0);
        float swayAmp = mix(0.42, 0.24, aKind);
        p.x += sin(uTime * 1.45 + h * 3.8 + aPhase) * h * h * swayAmp + uScrollBend * h * h * 0.35;
        p.z += cos(uTime * 1.15 + h * 2.8 + aPhase) * h * 0.22;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform vec3 uCoralA;
      uniform vec3 uCoralB;
      uniform vec3 uTealTip;
      varying vec2 vUv;
      varying float vKind;
      varying float vPhase;

      void main() {
        vec2 p = vec2(vUv.x - 0.5, vUv.y);
        float shape = 0.0;
        vec3 col = uCoralA;

        if (vKind < 0.5) {
          // Sea Anemone cluster: ~11 soft radiating undulating tentacles!
          float ang = atan(p.y + 0.05, p.x);
          float rad = length(vec2(p.x * 1.5, p.y));
          float tendrilWave = sin(ang * 13.0 + sin(rad * 12.0 - uTime * 2.0 + vPhase) * 0.8);
          float tendril = smoothstep(0.18, 0.72, tendrilWave);
          float env = (1.0 - smoothstep(0.32, 0.86, rad)) * smoothstep(0.02, 0.16, p.y);
          shape = tendril * env;
          // Glowing bulb tips characteristic of bubble-tip clownfish anemone
          float tipGlow = smoothstep(0.55, 0.85, rad);
          col = mix(uCoralA, uCoralB, smoothstep(0.1, 0.75, p.y)) + vec3(0.16, 0.08, 0.04) * tipGlow;
        } else {
          // Soft Gorgonian Sea Fan / Branching Coral
          float trunk = exp(-pow(p.x * 18.0, 2.0)) * (1.0 - smoothstep(0.65, 0.92, p.y));
          float branch1 = exp(-pow((abs(p.x) - p.y * 0.42) * 16.0, 2.0)) * smoothstep(0.12, 0.28, p.y) * (1.0 - smoothstep(0.75, 0.96, p.y));
          float branch2 = exp(-pow((abs(p.x) - max(0.0, p.y - 0.25) * 0.65) * 20.0, 2.0)) * smoothstep(0.32, 0.46, p.y) * (1.0 - smoothstep(0.80, 0.98, p.y));
          float polyps = 0.82 + 0.18 * sin(p.y * 46.0 + abs(p.x) * 32.0);
          shape = max(trunk, max(branch1, branch2)) * polyps;
          col = mix(uTealTip, uCoralA, smoothstep(0.15, 0.85, p.y));
        }

        float alpha = shape * 0.56;
        if (alpha < 0.015) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const geos: THREE.PlaneGeometry[] = [];
  const reefItems: { mesh: THREE.Mesh; side: number; edgeFrac: number; z: number }[] = [];
  const placements = isMobile
    ? [
        { side: -1, edgeFrac: 0.72, y: -5.2, z: -6.2, w: 3.4, h: 3.2, kind: 0 },
        { side: 1, edgeFrac: 0.72, y: -5.0, z: -6.8, w: 3.2, h: 4.4, kind: 1 },
      ]
    : [
        { side: -1, edgeFrac: 0.76, y: -5.0, z: -5.6, w: 4.0, h: 3.5, kind: 0 }, // left anemone home for Clownfish
        { side: -1, edgeFrac: 0.88, y: -4.2, z: -7.2, w: 3.6, h: 5.0, kind: 1 }, // left soft coral fan
        { side: 1, edgeFrac: 0.78, y: -4.8, z: -5.8, w: 3.8, h: 4.8, kind: 1 }, // right soft coral home for Seahorse
        { side: 1, edgeFrac: 0.90, y: -5.2, z: -6.8, w: 3.8, h: 3.4, kind: 0 }, // right anemone cluster
      ];

  placements.forEach((p, i) => {
    const geo = new THREE.PlaneGeometry(p.w, p.h, 8, 16);
    const vCount = geo.attributes.position.count;
    geo.setAttribute("aPhase", new THREE.BufferAttribute(new Float32Array(vCount).fill(i * 1.4), 1));
    geo.setAttribute("aKind", new THREE.BufferAttribute(new Float32Array(vCount).fill(p.kind), 1));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(p.side * frustumHalfW(p.z, 1.4) * p.edgeFrac, p.y, p.z);
    group.add(mesh);
    geos.push(geo);
    reefItems.push({ mesh, side: p.side, edgeFrac: p.edgeFrac, z: p.z });
  });

  return {
    group,
    update(time: number, scrollBend: number, aspect = 1.4) {
      uniforms.uTime.value = time;
      uniforms.uScrollBend.value += (scrollBend - uniforms.uScrollBend.value) * 0.08;
      for (const item of reefItems) {
        item.mesh.position.x = item.side * frustumHalfW(item.z, aspect) * item.edgeFrac;
      }
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mat.dispose();
    },
  };
}

/* ============================================================================
   3. HYDROTHERMAL TUBE WORMS (Riftia pachyptila — Bài 7 -3800m)
   ============================================================================ */
export function createHydrothermalTubeWorms(isMobile: boolean): BenthicFloraRig {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uScrollBend: { value: 0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime;
      uniform float uScrollBend;
      varying vec2 vUv;
      varying float vPhase;

      void main() {
        vUv = uv;
        vPhase = aPhase;
        vec3 p = position;
        float h = clamp(uv.y, 0.0, 1.0);
        // Gentle hydrothermal updraft sway (ivory chitin base steady, crimson plume sways!)
        p.x += sin(uTime * 1.35 + h * 3.2 + aPhase) * h * h * 0.42 + uScrollBend * h * h * 0.25;
        p.z += cos(uTime * 1.05 + h * 2.4 + aPhase) * h * 0.22;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      varying vec2 vUv;
      varying float vPhase;

      void main() {
        float x = vUv.x - 0.5;
        float y = vUv.y;

        // Paint 5 organic clustered Riftia tube worms per colony plane!
        float finalAlpha = 0.0;
        vec3 finalCol = vec3(0.0);

        for (int i = 0; i < 5; i++) {
          float fi = float(i);
          float cx = (fi - 2.0) * 0.165 + sin(y * 3.8 + fi * 1.7 + vPhase) * 0.032;
          float topH = 0.62 + 0.16 * sin(fi * 2.3 + vPhase);
          float dx = abs(x - cx);

          // Ivory-parchment chitin stalk (y: 0 -> topH - 0.15)
          float tubeBody = smoothstep(0.044, 0.022, dx) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(topH - 0.16, topH - 0.12, y));
          float rings = 0.84 + 0.16 * sin(y * 55.0 + fi * 2.0);
          vec3 tubeCol = vec3(0.76, 0.73, 0.66) * rings * (0.65 + 0.35 * (1.0 - dx / 0.044));

          // Feathery scarlet-crimson hemoglobin plume emerging at the top of each tube!
          float plumeY = (y - (topH - 0.15)) / 0.22;
          float inPlume = step(0.0, plumeY) * step(plumeY, 1.0);
          float plumeWidth = 0.068 * sin(clamp(plumeY, 0.0, 1.0) * 3.14159) + 0.015;
          float feather = 0.72 + 0.28 * sin(plumeY * 32.0 - uTime * 3.0 + fi);
          float plumeMask = smoothstep(plumeWidth, plumeWidth * 0.25, dx) * inPlume * feather;
          vec3 plumeCol = mix(vec3(0.84, 0.16, 0.22), vec3(1.0, 0.52, 0.26), plumeY * 0.7);

          float m = max(tubeBody, plumeMask);
          if (m > finalAlpha) {
            finalAlpha = m;
            finalCol = plumeMask > tubeBody ? plumeCol : tubeCol;
          }
        }

        if (finalAlpha < 0.02) discard;
        gl_FragColor = vec4(finalCol, finalAlpha * 0.78);
      }
    `,
  });

  const geos: THREE.PlaneGeometry[] = [];
  const wormItems: { mesh: THREE.Mesh; side: number; edgeFrac: number; z: number }[] = [];
  const clusters = isMobile
    ? [
        { side: -1, edgeFrac: 0.72, y: -5.4, z: -6.2, w: 3.4, h: 3.8 },
        { side: 1, edgeFrac: 0.72, y: -5.4, z: -6.4, w: 3.4, h: 3.5 },
      ]
    : [
        { side: -1, edgeFrac: 0.78, y: -5.0, z: -5.6, w: 4.2, h: 4.4 },
        { side: -1, edgeFrac: 0.56, y: -5.8, z: -7.6, w: 3.6, h: 3.6 },
        { side: 1, edgeFrac: 0.78, y: -5.0, z: -5.8, w: 4.2, h: 4.2 },
        { side: 1, edgeFrac: 0.56, y: -5.9, z: -7.8, w: 3.6, h: 3.4 },
      ];

  clusters.forEach((c, idx) => {
    const geo = new THREE.PlaneGeometry(c.w, c.h, 8, 18);
    const vCount = geo.attributes.position.count;
    geo.setAttribute("aPhase", new THREE.BufferAttribute(new Float32Array(vCount).fill(idx * 1.65), 1));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(c.side * frustumHalfW(c.z, 1.4) * c.edgeFrac, c.y, c.z);
    group.add(mesh);
    geos.push(geo);
    wormItems.push({ mesh, side: c.side, edgeFrac: c.edgeFrac, z: c.z });
  });

  return {
    group,
    update(time: number, scrollBend: number, aspect = 1.4) {
      uniforms.uTime.value = time;
      uniforms.uScrollBend.value += (scrollBend - uniforms.uScrollBend.value) * 0.08;
      for (const item of wormItems) {
        item.mesh.position.x = item.side * frustumHalfW(item.z, aspect) * item.edgeFrac;
      }
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mat.dispose();
    },
  };
}
