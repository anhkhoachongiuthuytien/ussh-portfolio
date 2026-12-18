import * as THREE from "three";

/**
 * Layer C — Procedural Verlet Bioluminescent Jellyfish (Aurelia & Atolla wyvillei)
 * Adapted from holtsetio/aurelia:
 * - "aurelia": Deep bioluminescent Moon Jellyfish (cyan & pearl-gold, AdditiveBlending)
 * - "aureliaSurface": Translucent sunlit Moon Jellyfish (delicate icy-cyan, NormalBlending for light bg)
 * - "atolla": Crown Jellyfish Atolla wyvillei (ruby-crimson dome + rotating electric-cyan burglar-alarm
 *   ring pulse + signature extra-long trailing Verlet hypertrophied tentacle!)
 */

export type JellyfishVariant = "aurelia" | "aureliaSurface" | "atolla";

interface VerletStrand {
  anchorAzimuth: number;
  anchorRadius: number;
  anchorYOffset: number;
  segmentLength: number;
  count: number;
  pos: THREE.Vector3[];
  prev: THREE.Vector3[];
  line?: THREE.Line;
  ribbonGeo?: THREE.BufferGeometry;
  ribbonWidth?: number;
}

export interface AureliaMedusaInstance {
  group: THREE.Group;
  basePos: THREE.Vector3;
  phase: number;
  speed: number;
  scale: number;
  variant: JellyfishVariant;
  bellUniforms: {
    uTime: { value: number };
    uPhase: { value: number };
    uAlarmPhase: { value: number };
    uRimColor: { value: THREE.Color };
    uCoreColor: { value: THREE.Color };
    uGlowBoost: { value: number };
    uOpacityScale: { value: number };
    uIsAtolla: { value: number };
    uIsLight: { value: number };
  };
  strands: VerletStrand[];
  oralRibbons: VerletStrand[];
  setOpacity: (alpha: number) => void;
  update: (time: number, dt: number, pointer3D: THREE.Vector3 | null) => void;
  dispose: () => void;
}

function createParametricBellGeometry(
  radialSegs = 48,
  zenithSegs = 24
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const params: number[] = [];
  const indices: number[] = [];

  for (let zi = 0; zi <= zenithSegs; zi++) {
    const zenith = zi / zenithSegs;
    for (let ai = 0; ai <= radialSegs; ai++) {
      const azimuth = (ai / radialSegs) * Math.PI * 2;
      positions.push(
        Math.sin(azimuth) * Math.sin(zenith * Math.PI * 0.5),
        Math.cos(zenith * Math.PI * 0.5),
        Math.cos(azimuth) * Math.sin(zenith * Math.PI * 0.5)
      );
      uvs.push(
        Math.sin(azimuth) * zenith * 0.5 + 0.5,
        Math.cos(azimuth) * zenith * 0.5 + 0.5
      );
      params.push(zenith, azimuth);
    }
  }

  const stride = radialSegs + 1;
  for (let zi = 0; zi < zenithSegs; zi++) {
    for (let ai = 0; ai < radialSegs; ai++) {
      const a = zi * stride + ai;
      const b = (zi + 1) * stride + ai;
      const c = (zi + 1) * stride + (ai + 1);
      const d = zi * stride + (ai + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("aParam", new THREE.Float32BufferAttribute(params, 2));
  geo.setIndex(indices);
  return geo;
}

function sampleBellAnchor(
  phase: number,
  zenith: number,
  azimuth: number,
  isAtolla: boolean,
  out: THREE.Vector3
) {
  const modPhase = phase - zenith * zenith * 0.95 + Math.PI * 0.5;
  const riffleMix = THREE.MathUtils.smoothstep(zenith, 0.5, 1.0);
  const lobes = isAtolla ? 20.0 : 16.0;
  const riffles =
    1.0 + riffleMix * (Math.sin(azimuth * lobes + Math.PI * 0.5) * (isAtolla ? 0.048 : 0.025));
  const xr = (Math.sin(modPhase) * 0.3 + (isAtolla ? 1.38 : 1.3)) * riffles;
  const polarAngle = (Math.sin(modPhase + 3.0) * 0.15 + 0.5) * zenith * Math.PI;
  const r = Math.sin(polarAngle) * xr;
  out.set(Math.sin(azimuth) * r, Math.cos(polarAngle) * (isAtolla ? 0.78 : 1.0), Math.cos(azimuth) * r);
}

export function createAureliaMedusa(options: {
  basePos: THREE.Vector3;
  scale?: number;
  phase?: number;
  speed?: number;
  isMobile?: boolean;
  variant?: JellyfishVariant;
}): AureliaMedusaInstance {
  const {
    basePos,
    scale = 0.85,
    phase = 0,
    speed = 1.15,
    isMobile = false,
    variant = "aurelia",
  } = options;

  const isAtolla = variant === "atolla";
  const isLight = variant === "aureliaSurface";

  const group = new THREE.Group();
  group.position.copy(basePos);
  group.scale.setScalar(scale);

  const bellUniforms = {
    uTime: { value: 0 },
    uPhase: { value: phase },
    uAlarmPhase: { value: phase },
    uRimColor: {
      value: new THREE.Color(
        isAtolla ? "#d93b5c" : isLight ? "#327a92" : "#67c7d8"
      ),
    },
    uCoreColor: {
      value: new THREE.Color(
        isAtolla ? "#52ecff" : isLight ? "#8ecad8" : "#e2b979"
      ),
    },
    uGlowBoost: { value: 0.0 },
    uOpacityScale: { value: 1.0 },
    uIsAtolla: { value: isAtolla ? 1.0 : 0.0 },
    uIsLight: { value: isLight ? 1.0 : 0.0 },
  };

  const bellGeo = createParametricBellGeometry(isMobile ? 32 : 48, isMobile ? 16 : 24);
  const bellMat = new THREE.ShaderMaterial({
    uniforms: bellUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec2 aParam;
      uniform float uTime;
      uniform float uPhase;
      uniform float uIsAtolla;

      varying float vZenith;
      varying float vAzimuth;
      varying float vLocalY;
      varying vec3  vNormalView;
      varying vec3  vViewDir;

      vec3 getBellPos(float ph, float z, float az) {
        float modZ = z * (0.94 + 0.06 * sin(az * 3.0 + uTime * 0.6));
        float modPh = ph - mix(0.0, modZ * 0.95, modZ) + 1.5707963;
        float lobes = mix(16.0, 20.0, uIsAtolla);
        float lobeAmp = mix(0.028, 0.052, uIsAtolla);
        float riffles = mix(1.0, sin(az * lobes + 1.5707963) * lobeAmp + 1.0, smoothstep(0.5, 1.0, z));
        // Atolla has a distinctive coronal groove around z ~ 0.56
        float groove = 1.0 - uIsAtolla * 0.14 * exp(-pow((z - 0.56) * 11.0, 2.0));
        float xr = (sin(modPh) * 0.3 + mix(1.3, 1.38, uIsAtolla)) * riffles * groove;
        float polarAngle = (sin(modPh + 3.0) * 0.15 + 0.5) * modZ * 3.1415926;
        float r = sin(polarAngle) * xr;
        float y = cos(polarAngle) * mix(1.0, 0.78, uIsAtolla);
        return vec3(sin(az) * r, y, cos(az) * r);
      }

      void main() {
        float z = aParam.x;
        float az = aParam.y;
        vZenith = z;
        vAzimuth = az;

        vec3 pos = getBellPos(uPhase, z, az);
        vLocalY = pos.y;
        float eps = 0.015;
        vec3 dz = getBellPos(uPhase, min(1.0, z + eps), az) - pos;
        vec3 da = getBellPos(uPhase, z, az + eps) - pos;
        vec3 nLocal = normalize(cross(da, dz));

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vNormalView = normalize(normalMatrix * nLocal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uPhase;
      uniform float uAlarmPhase;
      uniform vec3  uRimColor;
      uniform vec3  uCoreColor;
      uniform float uGlowBoost;
      uniform float uOpacityScale;
      uniform float uIsAtolla;
      uniform float uIsLight;

      varying float vZenith;
      varying float vAzimuth;
      varying float vLocalY;
      varying vec3  vNormalView;
      varying vec3  vViewDir;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = abs(dot(N, V));
        float fresnel = pow(1.0 - ndotv, 2.25);

        float radialWave = abs(fract((vAzimuth / 3.1415926) * mix(4.0, 10.0, uIsAtolla)) - 0.5);
        float canalLine = 1.0 - smoothstep(0.015, 0.085, radialWave);
        float canalMask = smoothstep(0.18, 0.30, vZenith) * (1.0 - smoothstep(0.75, 0.98, vZenith));

        float gonadRing = exp(-pow((vZenith - 0.34) * 9.5, 2.0)) * (0.55 + 0.45 * cos(vAzimuth * 4.0));
        float marginGlow = smoothstep(0.76, 0.99, vZenith) * (0.75 + 0.25 * sin(vAzimuth * mix(16.0, 20.0, uIsAtolla)));
        float bioWave = pow(sin(uPhase + vLocalY * 2.2) * 0.5 + 0.5, 8.0);

        vec3 col;
        float alpha;

        if (uIsAtolla > 0.5) {
          // Crown Jellyfish Atolla wyvillei: deep ruby dome + rotating electric-cyan burglar alarm ring!
          float crownRing = exp(-pow((vZenith - 0.62) * 14.0, 2.0));
          float alarmSweep = pow(0.5 + 0.5 * cos(vAzimuth * 2.0 - uAlarmPhase), 5.0);
          float alarmPulse = crownRing * (0.45 + 0.55 * alarmSweep);
          vec3 rubyCore = vec3(0.72, 0.14, 0.28) * (0.65 + 0.5 * gonadRing);
          col = mix(rubyCore, uRimColor, fresnel * 0.7 + canalLine * canalMask * 0.5);
          col += uCoreColor * (alarmPulse * (1.15 + uGlowBoost * 0.9) + marginGlow * 0.45);
          alpha = 0.18 + fresnel * 0.46 + gonadRing * 0.32 + alarmPulse * 0.65 + marginGlow * 0.25;
        } else if (uIsLight > 0.5) {
          // Translucent sunlit Moon Jellyfish on light surface water
          col = mix(uCoreColor, uRimColor, clamp(fresnel * 0.85 + gonadRing * 0.5 + marginGlow * 0.4, 0.0, 1.0));
          alpha = 0.08 + fresnel * 0.36 + gonadRing * 0.26 + canalLine * canalMask * 0.14 + marginGlow * 0.22;
        } else {
          // Deep bioluminescent Aurelia aurita
          col = mix(uRimColor, uCoreColor, clamp(gonadRing * 1.2 + canalLine * canalMask * 0.5 + bioWave * 0.35, 0.0, 1.0));
          col += vec3(0.24, 0.42, 0.50) * fresnel + uCoreColor * bioWave * (0.45 + uGlowBoost * 0.65);
          col *= (1.0 + uGlowBoost * 0.52);
          alpha = 0.12 + fresnel * 0.46 + canalLine * canalMask * 0.22 + gonadRing * 0.38 + marginGlow * 0.30 + bioWave * 0.16;
        }

        gl_FragColor = vec4(col, clamp(alpha * uOpacityScale, 0.0, 0.88));
      }
    `,
  });

  const bellMesh = new THREE.Mesh(bellGeo, bellMat);
  group.add(bellMesh);

  // 4 Inner Ruffled Oral Arms (Verlet Ribbon Meshes)
  const oralCount = 4;
  const oralSegs = isMobile ? 10 : 14;
  const oralRibbons: VerletStrand[] = [];
  const oralUniforms = {
    uTime: bellUniforms.uTime,
    uColorA: {
      value: new THREE.Color(
        isAtolla ? "#c43054" : isLight ? "#4b8ea4" : "#e2b979"
      ),
    },
    uColorB: {
      value: new THREE.Color(
        isAtolla ? "#6ceeff" : isLight ? "#9ad1de" : "#a8e4ee"
      ),
    },
    uGlowBoost: bellUniforms.uGlowBoost,
    uOpacityScale: bellUniforms.uOpacityScale,
  };
  const oralMat = new THREE.ShaderMaterial({
    uniforms: oralUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uGlowBoost;
      uniform float uOpacityScale;
      varying vec2 vUv;
      void main() {
        float frill = sin(vUv.y * 58.0 - uTime * 2.2) * 0.14;
        float edgeDist = abs(vUv.x - 0.5) * 2.0 + frill;
        float alpha = (1.0 - smoothstep(0.55, 0.98, edgeDist)) * (1.0 - smoothstep(0.75, 1.0, vUv.y)) * smoothstep(0.0, 0.12, vUv.y);
        vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.85, abs(vUv.x - 0.5) * 2.0)) * (1.0 + uGlowBoost * 0.45);
        gl_FragColor = vec4(col, alpha * 0.42 * uOpacityScale);
      }
    `,
  });

  for (let o = 0; o < oralCount; o++) {
    const az = (o / oralCount) * Math.PI * 2 + 0.4;
    const segLen = isAtolla ? 0.21 : 0.24;
    const pos: THREE.Vector3[] = [];
    const prev: THREE.Vector3[] = [];
    for (let s = 0; s < oralSegs; s++) {
      const v = new THREE.Vector3(
        Math.cos(az) * 0.28,
        0.1 - s * segLen,
        Math.sin(az) * 0.28
      );
      pos.push(v);
      prev.push(v.clone());
    }

    const vertCount = oralSegs * 2;
    const rPos = new Float32Array(vertCount * 3);
    const rUv = new Float32Array(vertCount * 2);
    const rIdx: number[] = [];
    for (let s = 0; s < oralSegs; s++) {
      const t = s / (oralSegs - 1);
      rUv[s * 4 + 0] = 0;
      rUv[s * 4 + 1] = t;
      rUv[s * 4 + 2] = 1;
      rUv[s * 4 + 3] = t;
      if (s < oralSegs - 1) {
        const i = s * 2;
        rIdx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
      }
    }
    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
    ribbonGeo.setAttribute("uv", new THREE.BufferAttribute(rUv, 2));
    ribbonGeo.setIndex(rIdx);
    const mesh = new THREE.Mesh(ribbonGeo, oralMat);
    group.add(mesh);

    oralRibbons.push({
      anchorAzimuth: az,
      anchorRadius: 0.28,
      anchorYOffset: 0.12,
      segmentLength: segLen,
      count: oralSegs,
      pos,
      prev,
      ribbonGeo,
      ribbonWidth: isAtolla ? 0.19 : 0.24,
    });
  }

  // Outer Margin Tentacles (Verlet Physics)
  const tentacleCount = isMobile ? 8 : isAtolla ? 16 : 14;
  const baseTentacleSegs = isMobile ? 10 : 14;
  const strands: VerletStrand[] = [];
  const lineMatA = new THREE.LineBasicMaterial({
    color: isAtolla ? 0xd94266 : isLight ? 0x3b869e : 0x67c7d8,
    transparent: true,
    opacity: isLight ? 0.30 : 0.40,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const lineMatB = new THREE.LineBasicMaterial({
    color: isAtolla ? 0x56ecff : isLight ? 0x6fb2c4 : 0xe2b979,
    transparent: true,
    opacity: isLight ? 0.26 : 0.42,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
  });

  const tmpAnchor = new THREE.Vector3();
  for (let i = 0; i < tentacleCount; i++) {
    const az = (i / tentacleCount) * Math.PI * 2;
    // Atolla wyvillei has one famous hypertrophied trailing fishing tentacle!
    const isHyperTentacle = isAtolla && i === 0;
    const tSegs = isHyperTentacle ? baseTentacleSegs + 10 : baseTentacleSegs;
    const segLen = isHyperTentacle ? 0.30 : 0.22 + (i % 3) * 0.035;
    sampleBellAnchor(phase, 0.93, az, isAtolla, tmpAnchor);
    const pos: THREE.Vector3[] = [];
    const prev: THREE.Vector3[] = [];
    for (let s = 0; s < tSegs; s++) {
      const p = new THREE.Vector3(
        tmpAnchor.x,
        tmpAnchor.y - s * segLen,
        tmpAnchor.z
      );
      pos.push(p);
      prev.push(p.clone());
    }
    const tGeo = new THREE.BufferGeometry().setFromPoints(pos);
    const line = new THREE.Line(
      tGeo,
      isHyperTentacle || i % 3 === 0 ? lineMatB : lineMatA
    );
    group.add(line);

    strands.push({
      anchorAzimuth: az,
      anchorRadius: 0.93,
      anchorYOffset: 0,
      segmentLength: segLen,
      count: tSegs,
      pos,
      prev,
      line,
    });
  }

  const tmpDiff = new THREE.Vector3();
  const tmpTangent = new THREE.Vector3();
  const tmpSide = new THREE.Vector3();
  const tmpWorldAnchor = new THREE.Vector3();
  const upRef = new THREE.Vector3(1, 0, 0);

  const stepVerlet = (
    strand: VerletStrand,
    anchor: THREE.Vector3,
    time: number,
    dt: number,
    damping: number,
    pointerLocal: THREE.Vector3 | null
  ) => {
    strand.pos[0].copy(anchor);
    strand.prev[0].copy(anchor);

    const dtSq = Math.min(0.0022, dt * dt);
    const maxStep = 0.055;
    for (let i = 1; i < strand.count; i++) {
      const p = strand.pos[i];
      const pr = strand.prev[i];
      let vx = (p.x - pr.x) * damping;
      let vy = (p.y - pr.y) * damping;
      let vz = (p.z - pr.z) * damping;
      const vLen = Math.hypot(vx, vy, vz);
      if (vLen > maxStep) {
        const s = maxStep / vLen;
        vx *= s;
        vy *= s;
        vz *= s;
      }
      pr.copy(p);

      const swayX = Math.sin(time * 0.9 + strand.anchorAzimuth + i * 0.42) * 1.15;
      const swayZ = Math.cos(time * 0.75 + strand.anchorAzimuth * 1.3 + i * 0.35) * 0.95;
      p.x += vx + swayX * dtSq;
      p.y += vy - 2.35 * dtSq;
      p.z += vz + swayZ * dtSq;

      if (pointerLocal) {
        tmpDiff.subVectors(p, pointerLocal);
        const distSq = tmpDiff.lengthSq();
        if (distSq < 3.4 && distSq > 0.04) {
          // Gentle damped silk deflection (updates both p and pr partially so Verlet never explodes!)
          const push = (1.0 - distSq / 3.4) * 0.016;
          tmpDiff.normalize();
          p.addScaledVector(tmpDiff, push);
          pr.addScaledVector(tmpDiff, push * 0.55);
        }
      }
    }

    for (let iter = 0; iter < 3; iter++) {
      strand.pos[0].copy(anchor);
      for (let i = 0; i < strand.count - 1; i++) {
        const p0 = strand.pos[i];
        const p1 = strand.pos[i + 1];
        tmpDiff.subVectors(p1, p0);
        const dist = tmpDiff.length();
        if (dist > 0.0001) {
          const err = (dist - strand.segmentLength) / dist;
          if (i === 0) {
            p1.addScaledVector(tmpDiff, -err);
          } else {
            p0.addScaledVector(tmpDiff, err * 0.45);
            p1.addScaledVector(tmpDiff, -err * 0.55);
          }
        }
      }
    }
  };

  let smoothGlow = 0;
  let baseOpacity = 1;
  let livePhase = phase;
  let alarmPhase = phase;

  const setOpacity = (alpha: number) => {
    baseOpacity = THREE.MathUtils.clamp(alpha, 0, 1);
    bellUniforms.uOpacityScale.value = baseOpacity;
    lineMatA.opacity = (isLight ? 0.30 : 0.40) * baseOpacity;
    lineMatB.opacity = (isLight ? 0.26 : 0.42) * baseOpacity;
    group.visible = baseOpacity > 0.015;
  };

  const update = (time: number, dt: number, pointer3D: THREE.Vector3 | null) => {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    let targetGlow = 0;
    if (pointer3D) {
      const d = group.position.distanceTo(pointer3D);
      if (d < 8.5) {
        targetGlow = Math.pow(1.0 - d / 8.5, 1.4);
      }
    }
    smoothGlow += (targetGlow - smoothGlow) * 0.08;
    bellUniforms.uGlowBoost.value = smoothGlow;

    // Monotonic phase integration: hovering gently quickens bell pulse & alarm ring with ZERO time-jump!
    livePhase += safeDt * speed * (1.0 + smoothGlow * 0.28);
    alarmPhase += safeDt * (3.6 + smoothGlow * 3.6);
    bellUniforms.uTime.value = time;
    bellUniforms.uPhase.value = livePhase;
    bellUniforms.uAlarmPhase.value = alarmPhase;

    const propulsion = Math.sin(livePhase - 0.7);
    group.position.y =
      basePos.y + Math.sin(time * 0.4 + phase) * 0.9 + propulsion * 0.14;
    group.position.x = basePos.x + Math.cos(time * 0.26 + phase) * 0.55;
    group.rotation.z = Math.sin(time * 0.35 + phase) * 0.14;
    group.rotation.y = time * 0.08 + phase;
    group.updateMatrixWorld();

    let pointerLocal: THREE.Vector3 | null = null;
    if (pointer3D) {
      pointerLocal = group.worldToLocal(pointer3D.clone());
    }

    for (const s of strands) {
      sampleBellAnchor(livePhase, s.anchorRadius, s.anchorAzimuth, isAtolla, tmpWorldAnchor);
      stepVerlet(s, tmpWorldAnchor, time, dt, 0.968, pointerLocal);
      if (s.line) {
        const attr = s.line.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < s.count; i++) {
          attr.setXYZ(i, s.pos[i].x, s.pos[i].y, s.pos[i].z);
        }
        attr.needsUpdate = true;
      }
    }

    for (const r of oralRibbons) {
      const pulseR = r.anchorRadius * (1.0 + Math.sin(livePhase) * 0.12);
      tmpWorldAnchor.set(
        Math.sin(r.anchorAzimuth) * pulseR,
        r.anchorYOffset + Math.cos(livePhase) * 0.08,
        Math.cos(r.anchorAzimuth) * pulseR
      );
      stepVerlet(r, tmpWorldAnchor, time, dt, 0.96, pointerLocal);
      if (r.ribbonGeo) {
        const attr = r.ribbonGeo.attributes.position as THREE.BufferAttribute;
        const baseW = r.ribbonWidth ?? 0.22;
        for (let i = 0; i < r.count; i++) {
          const p = r.pos[i];
          const next = r.pos[Math.min(r.count - 1, i + 1)];
          tmpTangent.subVectors(next, p).normalize();
          tmpSide.crossVectors(tmpTangent, upRef);
          if (tmpSide.lengthSq() < 0.01) tmpSide.set(0, 0, 1);
          tmpSide.normalize();

          const taper = 1.0 - (i / r.count) * 0.72;
          const twist = Math.sin(time * 1.4 + i * 0.55 + r.anchorAzimuth) * 0.08;
          const halfW = baseW * taper;

          attr.setXYZ(
            i * 2,
            p.x - tmpSide.x * halfW + twist,
            p.y - tmpSide.y * halfW,
            p.z - tmpSide.z * halfW
          );
          attr.setXYZ(
            i * 2 + 1,
            p.x + tmpSide.x * halfW + twist,
            p.y + tmpSide.y * halfW,
            p.z + tmpSide.z * halfW
          );
        }
        attr.needsUpdate = true;
      }
    }
  };

  const dispose = () => {
    bellGeo.dispose();
    bellMat.dispose();
    oralMat.dispose();
    lineMatA.dispose();
    lineMatB.dispose();
    strands.forEach((s) => s.line?.geometry.dispose());
    oralRibbons.forEach((r) => r.ribbonGeo?.dispose());
  };

  return {
    group,
    basePos,
    phase,
    speed,
    scale,
    variant,
    bellUniforms,
    strands,
    oralRibbons,
    setOpacity,
    update,
    dispose,
  };
}
