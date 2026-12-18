import * as THREE from "three";

/**
 * Layer C — GPU-Animated Boids Shoal (150–210 Fusiform Fish, Zero Primitive Spheres)
 * - Custom-sculpted anatomical fusiform fish BufferGeometry (pointed snout + dorsal fin +
 *   swept pectoral fins + narrow caudal peduncle + crescent forked tail along +Z -> -Z)
 * - Single InstancedMesh with GPU vertex-shader S-wave swimming + silver-scale Fresnel glint
 * - Smooth spatial flocking (Separation / Alignment / Cohesion) + fluid cursor parting
 *   inspired by jiteshkprasad/shoal
 */

export type SchoolBehaviorMode =
  | "sardineSurface"
  | "pelagicTuna"
  | "reef"
  | "kelp"
  | "twilightLantern"
  | "sardineCurrent";

interface BoidAgent {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  acc: THREE.Vector3;
  scale: number;
  phase: number;
  maxSpeed: number;
}

export interface BoidsSchoolRig {
  group: THREE.Group;
  update: (
    time: number,
    dt: number,
    mode: SchoolBehaviorMode,
    accentColorHex: string,
    pointer3D: THREE.Vector3 | null,
    isLightBiome?: boolean
  ) => void;
  dispose: () => void;
}

/**
 * Sculpt a sleek anatomical fusiform fish mesh (length ≈ 1.0, nose at z = +0.52, fork tail at z = -0.52)
 * Zero SphereGeometry / CapsuleGeometry / ConeGeometry!
 */
function createFusiformFishGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Longitudinal anatomical cross-sections from nose (+Z) to caudal peduncle (-Z)
  // [z, halfWidthX, dorsalY, ventralY]
  const stations: [number, number, number, number][] = [
    [0.52, 0.004, 0.004, -0.004], // pointed snout tip
    [0.44, 0.036, 0.056, -0.044], // head / eye zone
    [0.30, 0.064, 0.112, -0.088], // gill / shoulder peak
    [0.12, 0.072, 0.126, -0.104], // mid-torso widest
    [-0.08, 0.056, 0.104, -0.086], // posterior taper
    [-0.26, 0.030, 0.054, -0.046], // narrowing tail root
    [-0.36, 0.015, 0.028, -0.024], // caudal peduncle
  ];

  const ringSegs = 10;
  for (let si = 0; si < stations.length; si++) {
    const [z, wx, dy, vy] = stations[si];
    const u = si / (stations.length - 1);
    for (let ri = 0; ri <= ringSegs; ri++) {
      const a = (ri / ringSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const x = sa * wx;
      const y = ca >= 0 ? ca * dy : ca * Math.abs(vy);
      positions.push(x, y, z);
      normals.push(sa, ca, 0.15);
      uvs.push(u, ri / ringSegs);
    }
  }

  const stride = ringSegs + 1;
  for (let si = 0; si < stations.length - 1; si++) {
    for (let ri = 0; ri < ringSegs; ri++) {
      const a = si * stride + ri;
      const b = (si + 1) * stride + ri;
      const c = (si + 1) * stride + (ri + 1);
      const d = si * stride + (ri + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  // Helper to append double-sided fin triangles smoothly merged into the same BufferGeometry
  const addTri = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    n: [number, number, number]
  ) => {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2);
    normals.push(...n, ...n, ...n);
    uvs.push(0.8, 0.5, 1.0, 0.2, 1.0, 0.8);
    indices.push(base, base + 1, base + 2);
  };

  // Crescent forked caudal tail fin (z: -0.34 -> -0.58)
  addTri([0, 0.022, -0.34], [0, 0.175, -0.57], [0, 0.0, -0.44], [1, 0, 0]);
  addTri([0, 0.022, -0.34], [0, 0.0, -0.44], [0, 0.175, -0.57], [-1, 0, 0]);
  addTri([0, -0.020, -0.34], [0, 0.0, -0.44], [0, -0.175, -0.57], [1, 0, 0]);
  addTri([0, -0.020, -0.34], [0, -0.175, -0.57], [0, 0.0, -0.44], [-1, 0, 0]);

  // Swept dorsal fin ridge
  addTri([0, 0.118, 0.18], [0, 0.215, -0.04], [0, 0.088, -0.14], [1, 0, 0]);
  addTri([0, 0.118, 0.18], [0, 0.088, -0.14], [0, 0.215, -0.04], [-1, 0, 0]);

  // Swept left & right pectoral fins
  addTri([0.058, -0.028, 0.24], [0.165, -0.068, 0.06], [0.056, -0.048, 0.10], [0, 1, 0]);
  addTri([0.058, -0.028, 0.24], [0.056, -0.048, 0.10], [0.165, -0.068, 0.06], [0, -1, 0]);
  addTri([-0.058, -0.028, 0.24], [-0.056, -0.048, 0.10], [-0.165, -0.068, 0.06], [0, 1, 0]);
  addTri([-0.058, -0.028, 0.24], [-0.165, -0.068, 0.06], [-0.056, -0.048, 0.10], [0, -1, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createBoidsSchool(count: number): BoidsSchoolRig {
  const group = new THREE.Group();
  const fishGeo = createFusiformFishGeometry();

  // Per-instance swimming phase & speed attributes for GPU vertex-shader tail undulation
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);

  let seed = 0x5eaf00d;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const agents: BoidAgent[] = [];
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const pos = new THREE.Vector3(
      side * (4.2 + rand() * 10.0),
      (rand() - 0.5) * 10.5,
      -5.0 - rand() * 9.5
    );
    const vel = new THREE.Vector3(
      (rand() - 0.5) * 3.2,
      (rand() - 0.5) * 0.85,
      (rand() - 0.5) * 1.4
    )
      .normalize()
      .multiplyScalar(2.6 + rand() * 1.4);

    const ph = rand() * Math.PI * 2;
    phases[i] = ph;
    speeds[i] = 1.0;

    agents.push({
      pos,
      vel,
      acc: new THREE.Vector3(),
      scale: 0.42 + rand() * 0.34,
      phase: ph,
      maxSpeed: 3.4 + rand() * 1.25,
    });
  }

  const phaseAttr = new THREE.InstancedBufferAttribute(phases, 1);
  const speedAttr = new THREE.InstancedBufferAttribute(speeds, 1);
  fishGeo.setAttribute("aPhase", phaseAttr);
  fishGeo.setAttribute("aSpeed", speedAttr);

  const uniforms = {
    uTime: { value: 0 },
    uDorsalColor: { value: new THREE.Color("#2b6f86") },
    uBellyColor: { value: new THREE.Color("#d9eef4") },
    uRimColor: { value: new THREE.Color("#fff5df") },
    uOpacity: { value: 0.65 },
    uBiolum: { value: 0.0 },
    uIsLightBiome: { value: 0.0 },
  };

  const fishMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSpeed;
      uniform float uTime;

      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vLocalY;
      varying float vLocalZ;
      varying float vScaleShimmer;
      varying float vWorldX;

      void main() {
        vec3 p = position;
        vLocalY = p.y;
        vLocalZ = p.z;

        // GPU anatomical S-wave: head (+0.5) stays rock-steady, caudal tail (-0.58) sweeps fluidly
        float tailMask = clamp((0.38 - p.z) / 0.96, 0.0, 1.0);
        float bend = tailMask * tailMask;
        float freq = 6.8 + aSpeed * 2.2;
        float wave = sin(uTime * freq - p.z * 5.2 + aPhase);
        p.x += wave * 0.145 * bend;

        vec4 instPos = instanceMatrix * vec4(p, 1.0);
        vec4 worldPos = modelMatrix * instPos;
        vWorldX = worldPos.x;
        vec4 mvPos = viewMatrix * worldPos;

        mat3 instNormMat = mat3(instanceMatrix);
        vec3 nWorld = normalize(instNormMat * normal);
        vNormalView = normalize((viewMatrix * vec4(nWorld, 0.0)).xyz);
        vViewDir = normalize(-mvPos.xyz);
        vScaleShimmer = 0.5 + 0.5 * sin(uTime * 3.4 + aPhase * 2.3 + p.z * 14.0);

        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform vec3 uDorsalColor;
      uniform vec3 uBellyColor;
      uniform vec3 uRimColor;
      uniform float uOpacity;
      uniform float uBiolum;
      uniform float uIsLightBiome;

      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vLocalY;
      varying float vLocalZ;
      varying float vScaleShimmer;
      varying float vWorldX;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(0.35, 0.85, 0.42));

        // Counter-shading: darker dorsal back, silvery luminous belly
        float bellyMix = smoothstep(0.08, -0.09, vLocalY);
        vec3 baseCol = mix(uDorsalColor, uBellyColor, bellyMix);

        // Specular metallic silver-scale glint
        vec3 H = normalize(L + V);
        float diff = 0.55 + 0.45 * max(dot(N, L), 0.0);
        float spec = pow(max(dot(N, H), 0.0), 22.0) * (0.45 + 0.55 * vScaleShimmer);
        float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

        vec3 col = baseCol * diff + uRimColor * (spec * 0.65 + fresnel * 0.45);

        // Optional twilight bioluminescent photophore dots along flank
        if (uBiolum > 0.01) {
          float spots = smoothstep(0.62, 0.92, sin(vLocalZ * 32.0)) * smoothstep(0.05, -0.04, vLocalY);
          col += vec3(0.45, 0.92, 1.0) * (spots * 0.85 + fresnel * 0.35) * uBiolum;
        }

        // Translucent delicate caudal fin edge + gentle corridor softening behind central text on light pages
        float tailAlpha = mix(1.0, 0.72, smoothstep(-0.28, -0.56, vLocalZ));
        float corridorSoft = mix(1.0, 0.36 + 0.64 * smoothstep(2.4, 7.6, abs(vWorldX)), uIsLightBiome);
        gl_FragColor = vec4(col, clamp(uOpacity * tailAlpha * corridorSoft, 0.0, 0.92));
      }
    `,
  });

  const mesh = new THREE.InstancedMesh(fishGeo, fishMat, count);
  mesh.frustumCulled = false;
  group.add(mesh);

  const obj = new THREE.Object3D();
  const sep = new THREE.Vector3();
  const ali = new THREE.Vector3();
  const coh = new THREE.Vector3();
  const diff = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);
  const dirNorm = new THREE.Vector3();
  const targetDorsal = new THREE.Color();
  const targetBelly = new THREE.Color();
  const targetRim = new THREE.Color();

  const visualRangeSq = 3.1 * 3.1;
  const minDistSq = 0.88 * 0.88;
  const invMinDistSq = 1.0 / minDistSq;
  // Stride neighbor check keeps 180-210 boids sub-millisecond on CPU while remaining visually indistinguishable
  const neighborStride = count > 120 ? 2 : 1;

  const update = (
    time: number,
    dt: number,
    mode: SchoolBehaviorMode,
    accentColorHex: string,
    pointer3D: THREE.Vector3 | null,
    isLightBiome = false
  ) => {
    const safeDt = Math.min(0.04, dt);
    uniforms.uTime.value = time;

    // Palette harmonization per biome
    if (mode === "sardineSurface") {
      targetDorsal.set("#285c75");
      targetBelly.set("#d9edf2");
      targetRim.set("#fff6e3");
    } else if (mode === "pelagicTuna") {
      targetDorsal.set("#1f4d6d");
      targetBelly.set("#9ecede");
      targetRim.set("#c4eff7");
    } else if (mode === "sardineCurrent") {
      targetDorsal.set("#2c748d");
      targetBelly.set("#c8eef7");
      targetRim.set("#a2e7f5");
    } else if (mode === "twilightLantern") {
      targetDorsal.set("#1d4968");
      targetBelly.set("#8be4f2");
      targetRim.set("#ffe4a3");
    } else if (mode === "kelp") {
      targetDorsal.set("#2d6e5e");
      targetBelly.set("#b5d6c5");
      targetRim.set("#efe1b5");
    } else {
      targetDorsal.set(accentColorHex);
      targetBelly.set("#e5f3f2");
      targetRim.set("#ffecd0");
    }

    uniforms.uDorsalColor.value.lerp(targetDorsal, 0.06);
    uniforms.uBellyColor.value.lerp(targetBelly, 0.06);
    uniforms.uRimColor.value.lerp(targetRim, 0.06);

    const targetBiolum = mode === "twilightLantern" ? 0.95 : 0.0;
    uniforms.uBiolum.value += (targetBiolum - uniforms.uBiolum.value) * 0.08;

    const targetOpacity =
      mode === "pelagicTuna"
        ? 0.56
        : isLightBiome
          ? 0.46
          : 0.74;
    uniforms.uOpacity.value += (targetOpacity - uniforms.uOpacity.value) * 0.08;
    uniforms.uIsLightBiome.value += ((isLightBiome ? 1.0 : 0.0) - uniforms.uIsLightBiome.value) * 0.08;

    const isCohesiveStream =
      mode === "sardineCurrent" || mode === "pelagicTuna" || mode === "sardineSurface";

    for (let i = 0; i < count; i++) {
      const a = agents[i];
      sep.set(0, 0, 0);
      ali.set(0, 0, 0);
      coh.set(0, 0, 0);
      let neighbors = 0;

      const startOffset = i % neighborStride;
      for (let j = startOffset; j < count; j += neighborStride) {
        if (i === j) continue;
        const b = agents[j];
        diff.subVectors(a.pos, b.pos);
        const distSq = diff.lengthSq();
        if (distSq < visualRangeSq && distSq > 0.0001) {
          if (distSq < minDistSq) {
            const weight = 1.0 / distSq - invMinDistSq;
            sep.addScaledVector(diff, weight * 0.42);
          }
          ali.add(b.vel);
          coh.add(b.pos);
          neighbors++;
          if (neighbors >= 14) break;
        }
      }

      a.acc.set(0, 0, 0);

      if (neighbors > 0) {
        ali.divideScalar(neighbors).sub(a.vel);
        a.acc.addScaledVector(ali, isCohesiveStream ? 1.55 : 0.95);

        coh.divideScalar(neighbors).sub(a.pos);
        a.acc.addScaledVector(coh, isCohesiveStream ? 0.58 : 0.36);

        a.acc.addScaledVector(sep, 1.38);
      }

      // Biome-specific natural school current
      if (mode === "sardineCurrent" || mode === "pelagicTuna") {
        const desiredVx = mode === "pelagicTuna" ? -4.5 : 4.4;
        const desiredVy = Math.sin(time * 1.05 + a.pos.x * 0.22) * 1.9;
        a.acc.x += (desiredVx - a.vel.x) * 1.15;
        a.acc.y += (desiredVy - a.vel.y) * 1.1;
      } else if (mode === "sardineSurface") {
        // Sweeping luminous bait-ball ribbon arcing around the reading corridor
        const swirlAngle = time * 0.35 + (i % 3) * 0.25;
        const targetX = Math.cos(swirlAngle) * 11.5;
        const targetY = Math.sin(swirlAngle * 1.6) * 4.4 + 0.8;
        a.acc.x += (targetX - a.pos.x) * 0.24;
        a.acc.y += (targetY - a.pos.y) * 0.26;
      } else if (mode === "kelp") {
        const laneDir = i % 2 === 0 ? 2.5 : -2.5;
        a.acc.x += (laneDir - a.vel.x) * 1.25;
        a.acc.y += (Math.sin(time * 1.1 + a.phase) * 0.48 - a.vel.y) * 1.0;
      } else if (mode === "twilightLantern") {
        const desiredVx = i % 2 === 0 ? 2.3 : -2.3;
        a.acc.x += (desiredVx - a.vel.x) * 0.9;
        a.acc.y += Math.sin(time * 0.85 + a.phase) * 0.7;
      } else {
        a.acc.x += Math.sin(time * 0.48 + a.phase) * 0.82;
        a.acc.y += Math.cos(time * 0.38 + a.phase) * 0.46;
      }

      // Soft aquarium bounds keeping fish distributed gracefully across ocean volume
      const boundX = 14.5;
      const boundY = 7.6;
      const minZ = -15.0;
      const maxZ = -4.2;
      if (a.pos.x > boundX) a.acc.x -= (a.pos.x - boundX) * 2.6;
      if (a.pos.x < -boundX) a.acc.x -= (a.pos.x + boundX) * 2.6;
      if (a.pos.y > boundY) a.acc.y -= (a.pos.y - boundY) * 2.6;
      if (a.pos.y < -boundY) a.acc.y -= (a.pos.y + boundY) * 2.6;
      if (a.pos.z > maxZ) a.acc.z -= (a.pos.z - maxZ) * 2.8;
      if (a.pos.z < minZ) a.acc.z -= (a.pos.z - minZ) * 2.8;

      // Smooth cursor parting (shoal splits fluidly around the pointer!)
      if (pointer3D) {
        diff.subVectors(a.pos, pointer3D);
        diff.z *= 0.45;
        const pDistSq = diff.lengthSq();
        if (pDistSq < 20.0 && pDistSq > 0.01) {
          const repelStrength = (1.0 - pDistSq / 20.0) * 18.0;
          a.acc.addScaledVector(diff.normalize(), repelStrength);
        }
      }

      a.vel.addScaledVector(a.acc, safeDt);
      const spd = a.vel.length();
      const maxSpd = isCohesiveStream ? a.maxSpeed * 1.32 : a.maxSpeed;
      const minSpd = 1.4;
      if (spd > maxSpd) a.vel.multiplyScalar(maxSpd / spd);
      else if (spd < minSpd && spd > 0.0001) a.vel.multiplyScalar(minSpd / spd);

      a.pos.addScaledVector(a.vel, safeDt);

      if (mode === "sardineCurrent" || mode === "pelagicTuna" || mode === "kelp") {
        if (a.pos.x > 16.5) a.pos.x = -16.5;
        if (a.pos.x < -16.5) a.pos.x = 16.5;
      }

      speeds[i] = spd * 0.45;

      dirNorm.copy(a.vel).normalize();
      obj.position.copy(a.pos);
      obj.quaternion.setFromUnitVectors(forward, dirNorm);
      obj.scale.setScalar(a.scale);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    speedAttr.needsUpdate = true;
  };

  const dispose = () => {
    fishGeo.dispose();
    fishMat.dispose();
  };

  return { group, update, dispose };
}
