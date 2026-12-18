"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useOcean } from "@/context/OceanContext";
import { BIOMES, BiomeId } from "@/data/portfolio";
import {
  createMarineSnowLayer,
  createUnderwaterOpticsLayer,
} from "./shaders/underwaterOptics";
import { createOverheadSnellCeiling } from "./shaders/oceanSurfaceCeiling";
import {
  createAdaptiveQuality,
  inspectGpuClass,
} from "./core/adaptiveQuality";
import { createBoidsSchool, SchoolBehaviorMode } from "./creatures/BoidsSchool";
import { createOceanEcosystemManager } from "./creatures/OceanEcosystemManager";

/**
 * Persistent Root 3D Ocean World Canvas (`fixed inset-0 z-0 pointer-events-none`)
 * Mounted once in `app/layout.tsx`, never reloads on route navigation, never blocks
 * text or Google Drive `<iframe>` interaction.
 *
 * 3-Layer Marine Exhibition Architecture (Zero primitive-assembled animals):
 * - Layer A: Real CC0 3D `.glb` marine species (`AquaticModelRig`) with skeletal animations
 *            or GLSL swim shaders + Fresnel aquatic rim lighting
 * - Layer B: 2.5D Anatomical Oceanographic Shader plates (`AnatomicalCreature25D`) on
 *            subdivided `PlaneGeometry(w, h, 32, 16)` with GLSL wave swimming & spotlight reveal
 * - Layer C: GPU Procedural Shaders — 165-190 fusiform Boids shoal (`BoidsSchool`), Verlet
 *            `Aurelia` & `Atolla` jellyfish, iridescent Comb Jelly, Siphonophore & benthic flora
 */
export function OceanCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    biomeId,
    ecosystemMode,
    pointer,
    scrollProgress,
    scrollVelocity,
    transition,
  } = useOcean();

  const biomeRef = useRef<BiomeId>(biomeId);
  const modeRef = useRef(ecosystemMode);
  const scrollProgRef = useRef(scrollProgress);
  const transitionRef = useRef(transition);

  useEffect(() => {
    biomeRef.current = biomeId;
  }, [biomeId]);

  useEffect(() => {
    modeRef.current = ecosystemMode;
  }, [ecosystemMode]);

  useEffect(() => {
    scrollProgRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    transitionRef.current = transition;
  }, [transition]);

  useEffect(() => {
    if (ecosystemMode === "off") return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    const isMobile = window.innerWidth < 768;
    const scaleFactor = isMobile ? 0.45 : 1.0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        stencil: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const gpuInfo = inspectGpuClass(renderer);
    const adaptiveQuality = createAdaptiveQuality({
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1,
      gpuClass: gpuInfo.gpuClass,
    });

    renderer.setPixelRatio(adaptiveQuality.getPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initPalette = BIOMES[biomeRef.current].threeColors;
    scene.fog = new THREE.FogExp2(new THREE.Color(initPalette.fog).getHex(), 0.032);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 0, 14);

    // Soft underwater multi-directional illumination (no harsh plastic specular)
    const hemiLight = new THREE.HemisphereLight(0xdff7fa, 0x0b2638, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      new THREE.Color(initPalette.light),
      1.55
    );
    sunLight.position.set(5, 14, 9);
    scene.add(sunLight);

    const rimLight = new THREE.PointLight(
      new THREE.Color(initPalette.accent),
      2.1,
      44
    );
    rimLight.position.set(-10, -4, 4);
    scene.add(rimLight);

    // 1. Underwater Volumetric God-Rays + Chromatic Caustics
    const optics = createUnderwaterOpticsLayer();
    optics.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    scene.add(optics.mesh);

    // 1b. Overhead 3D Gerstner Wave Ceiling with Snell's Window
    const snellCeiling = createOverheadSnellCeiling(isMobile);
    scene.add(snellCeiling.mesh);

    // 2. Infinite Camera-Wrapped Marine Snow & Ascending Bubbles
    const snowCount = Math.max(90, Math.floor(240 * scaleFactor));
    const marineSnow = createMarineSnowLayer(snowCount, 28);
    scene.add(marineSnow.points);

    // 3. Layer C — GPU Fusiform Boids Shoal (180 desktop / 80 mobile, zero SphereGeometry!)
    const boidCount = isMobile ? 80 : gpuInfo.gpuClass === "software" ? 150 : 185;
    const boidsSchool = createBoidsSchool(boidCount);
    scene.add(boidsSchool.group);

    // 4. Layers A + B + C — 10-Biome Marine Ecosystem Manager
    const ecosystem = createOceanEcosystemManager(isMobile);
    scene.add(ecosystem.root);

    // 5. Hydrothermal Vent Dual-Convection Plume & Rising Mineral Shimmer (vent - Bài 7)
    const ventGroup = new THREE.Group();
    const ventUniforms = {
      uTime: { value: 0 },
      uLeftColor: { value: new THREE.Color("#d9824b") },
      uRightColor: { value: new THREE.Color("#3d9ca8") },
    };
    const ventGeo = new THREE.PlaneGeometry(5.5, 22, 16, 40);
    const ventMat = new THREE.ShaderMaterial({
      uniforms: ventUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.x += sin(p.y * 0.45 - uTime * 1.4) * 0.42 + cos(p.y * 0.9 - uTime * 0.9) * 0.16;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uTime;
        uniform vec3 uLeftColor;
        uniform vec3 uRightColor;
        varying vec2 vUv;
        void main() {
          float center = 1.0 - abs(vUv.x - 0.5) * 2.0;
          float plume = 0.6 + 0.4 * sin(vUv.y * 24.0 - uTime * 2.8);
          vec3 col = mix(uLeftColor, uRightColor, smoothstep(0.2, 0.8, vUv.x));
          float alpha = pow(max(center, 0.0), 2.2) * plume * 0.22;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const ventMesh = new THREE.Mesh(ventGeo, ventMat);
    ventMesh.position.set(0, 0, -10.5);
    ventGroup.add(ventMesh);

    const mCount = isMobile ? 45 : 90;
    const mPos = new Float32Array(mCount * 3);
    const mColors = new Float32Array(mCount * 3);
    const colWarm = new THREE.Color("#e69b65");
    const colCold = new THREE.Color("#4eb2c2");
    for (let i = 0; i < mCount; i++) {
      const left = i % 2 === 0;
      mPos[i * 3] = left ? -2.4 - Math.random() * 10 : 2.4 + Math.random() * 10;
      mPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      mPos[i * 3 + 2] = -4 - Math.random() * 10;
      const c = left ? colWarm : colCold;
      mColors[i * 3] = c.r;
      mColors[i * 3 + 1] = c.g;
      mColors[i * 3 + 2] = c.b;
    }
    const mineralGeo = new THREE.BufferGeometry();
    mineralGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
    mineralGeo.setAttribute("color", new THREE.BufferAttribute(mColors, 3));
    const mineralMat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const mineralPoints = new THREE.Points(mineralGeo, mineralMat);
    ventGroup.add(mineralPoints);
    ventGroup.visible = false;
    scene.add(ventGroup);

    if (typeof renderer.compileAsync === "function") {
      renderer.compileAsync(scene, camera).catch(() => {});
    }

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };
    const onContextRestored = () => {
      contextLost = false;
      adaptiveQuality.resetSampling();
      if (!disposed && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!disposed && !contextLost && !rafId) {
        adaptiveQuality.resetSampling();
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
      }
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const targetFog = new THREE.Color();
    const targetAccent = new THREE.Color();
    const targetLight = new THREE.Color();
    const pointer3D = new THREE.Vector3();
    const clock = new THREE.Clock();
    let snowClock = 0;
    let camTransitionX = 0;
    let camTransitionY = 0;

    const animate = (timestampMs = performance.now()) => {
      if (disposed || contextLost) return;
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      if (adaptiveQuality.observeFrame(timestampMs)) {
        renderer.setPixelRatio(adaptiveQuality.getPixelRatio());
      }

      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const activeBiome = biomeRef.current;
      const mode = modeRef.current;
      const sProg = scrollProgRef.current;
      const sVel = Math.max(-45, Math.min(45, scrollVelocity.current));
      const palette = BIOMES[activeBiome].threeColors;
      const isFull = mode === "full";

      targetFog.set(palette.fog);
      targetAccent.set(palette.accent);
      targetLight.set(palette.light);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(targetFog, 0.045);
      }
      sunLight.color.lerp(targetLight, 0.045);
      rimLight.color.lerp(targetAccent, 0.045);

      // Smooth camera depth / lateral impulse during 3-phase Dive / Current Drift / Ascend transitions
      const activeTx = transitionRef.current;
      let targetTxX = 0;
      let targetTxY = 0;
      if (activeTx) {
        if (activeTx.style === "current") {
          targetTxX = activeTx.direction === "forward" ? 1.35 : -1.35;
        } else if (activeTx.style === "ascension" || activeTx.style === "tide") {
          targetTxY = 1.45;
        } else {
          targetTxY = activeTx.direction === "forward" ? -1.45 : 1.15;
        }
      }
      camTransitionX += (targetTxX - camTransitionX) * 0.065;
      camTransitionY += (targetTxY - camTransitionY) * 0.065;

      camera.position.x +=
        (pointer.current.x * 0.55 + camTransitionX - camera.position.x) * 0.045;
      camera.position.y +=
        (pointer.current.y * 0.38 + camTransitionY - camera.position.y) * 0.045;
      camera.lookAt(camTransitionX * 0.25, camTransitionY * 0.2, -4);

      optics.uniforms.uSunPos.value.x +=
        (0.52 + pointer.current.x * 0.14 - optics.uniforms.uSunPos.value.x) * 0.04;
      optics.uniforms.uTime.value = t;

      const ascentLight = activeBiome === "ascent" ? sProg : 0;

      const rayTarget =
        activeBiome === "surface"
          ? 0.78
          : activeBiome === "reef"
            ? 0.72
            : activeBiome === "kelp"
              ? 0.82
              : activeBiome === "ascent"
                ? 0.12 + ascentLight * 0.92
                : activeBiome === "atlas" || activeBiome === "twilight"
                  ? 0.32
                  : 0.12;
      const causticTarget =
        activeBiome === "surface" || activeBiome === "reef"
          ? 0.68
          : activeBiome === "kelp"
            ? 0.54
            : activeBiome === "ascent"
              ? 0.1 + ascentLight * 0.68
              : 0.1;
      const snellTarget =
        activeBiome === "surface"
          ? 0.72
          : activeBiome === "ascent"
            ? ascentLight * 0.95
            : 0.15;

      optics.uniforms.uRayStrength.value +=
        (rayTarget - optics.uniforms.uRayStrength.value) * 0.045;
      optics.uniforms.uCausticStrength.value +=
        (causticTarget - optics.uniforms.uCausticStrength.value) * 0.045;
      optics.uniforms.uSnellStrength.value +=
        (snellTarget - optics.uniforms.uSnellStrength.value) * 0.045;
      optics.uniforms.uRayColorA.value.lerp(targetAccent, 0.04);
      optics.uniforms.uRayColorB.value.lerp(targetLight, 0.04);
      optics.uniforms.uCausticColor.value.lerp(targetLight, 0.04);

      const ceilingTarget =
        activeBiome === "surface"
          ? 0.44
          : activeBiome === "reef"
            ? 0.36
            : activeBiome === "kelp"
              ? 0.24
              : activeBiome === "ascent"
                ? Math.max(0, (ascentLight - 0.25) * 0.75)
                : 0.0;
      snellCeiling.uniforms.uTime.value = t;
      snellCeiling.uniforms.uOpacity.value +=
        (ceilingTarget - snellCeiling.uniforms.uOpacity.value) * 0.05;
      snellCeiling.mesh.visible = snellCeiling.uniforms.uOpacity.value > 0.015;
      if (snellCeiling.mesh.visible) {
        snellCeiling.uniforms.uShallowColor.value.lerp(targetAccent, 0.04);
        snellCeiling.uniforms.uSunColor.value.lerp(targetLight, 0.04);
        snellCeiling.uniforms.uSkyColor.value.lerp(
          new THREE.Color(activeBiome === "ascent" ? "#fff0d2" : "#e6f5f6"),
          0.04
        );
      }

      const isAscending = activeBiome === "ascent" || activeBiome === "atlas";
      // Scroll velocity accelerates marine snow / rising bubbles smoothly, settling gently when idle
      const velocityBoost = Math.min(4.2, Math.abs(sVel) * 0.14);
      const baseSnowSpeed = activeBiome === "ascent" ? 1.0 + ascentLight * 1.4 : 1.0;
      snowClock += dt * (baseSnowSpeed + velocityBoost);
      marineSnow.uniforms.uTime.value = snowClock;
      marineSnow.uniforms.uCam.value.copy(camera.position);
      // Fast downward scroll drives snow/bubbles upward relative to diver; gentle idle drift follows biome
      const targetSnowDir =
        Math.abs(sVel) > 1.2
          ? sVel > 0
            ? 1.0
            : -1.0
          : isAscending
            ? 1.0
            : -1.0;
      marineSnow.uniforms.uDirection.value +=
        (targetSnowDir - marineSnow.uniforms.uDirection.value) * 0.08;
      marineSnow.points.rotation.z +=
        (sVel * -0.005 - marineSnow.points.rotation.z) * 0.08;
      marineSnow.uniforms.uColor.value.lerp(
        new THREE.Color(activeBiome === "ascent" ? "#fff1d4" : "#e3f5fa"),
        0.05
      );
      marineSnow.uniforms.uOpacity.value = Math.min(
        0.72,
        (isAscending ? 0.56 : 0.42) + velocityBoost * 0.05
      );

      // Active pointer in 3D world space (projected onto z = -6.5 interaction plane)
      const livePtr = pointer.current.active
        ? pointer3D.set(pointer.current.x * 12.8, pointer.current.y * 7.2, -6.5)
        : null;

      // GPU Boids Shoal visibility & biome-specific schooling behavior
      const showBoids =
        isFull &&
        (activeBiome === "surface" ||
          activeBiome === "atlas" ||
          activeBiome === "reef" ||
          activeBiome === "kelp" ||
          activeBiome === "twilight" ||
          activeBiome === "current" ||
          (activeBiome === "ascent" && ascentLight > 0.62));

      boidsSchool.group.visible = showBoids;
      if (showBoids) {
        const schoolMode: SchoolBehaviorMode =
          activeBiome === "surface" || activeBiome === "ascent"
            ? "sardineSurface"
            : activeBiome === "atlas"
              ? "pelagicTuna"
              : activeBiome === "current"
                ? "sardineCurrent"
                : activeBiome === "kelp"
                  ? "kelp"
                  : activeBiome === "twilight"
                    ? "twilightLantern"
                    : "reef";
        // Strictly ONLY `/` (surface) is a light biome; all deeper biomes & /reflection stay rich dark ocean
        const isLightScene = activeBiome === "surface";
        boidsSchool.update(t, dt, schoolMode, palette.accent, livePtr, isLightScene);
      }

      // 10-Biome Layer A / B / C Ecosystem Orchestration
      ecosystem.update({
        time: t,
        dt,
        biome: activeBiome,
        scrollProgress: sProg,
        scrollVelocity: sVel,
        pointer3D: livePtr,
        fogColor: targetFog,
        accentColor: targetAccent,
        lightColor: targetLight,
        isFull,
        aspect: camera.aspect,
      });

      // Hydrothermal Vent Dual Convection Plume & Rising Minerals (vent - Bài 7)
      ventGroup.visible = isFull && activeBiome === "vent";
      if (ventGroup.visible) {
        ventUniforms.uTime.value = t;
        const posAttr = mineralGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < mCount; i++) {
          let y = posAttr.getY(i) + dt * (i % 2 === 0 ? 1.35 : 0.72);
          if (y > 8) y = -8;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        adaptiveQuality.resize(
          window.innerWidth,
          window.innerHeight,
          window.devicePixelRatio || 1
        )
      );
      renderer.setSize(window.innerWidth, window.innerHeight);
      optics.uniforms.uResolution.value.set(
        window.innerWidth,
        window.innerHeight
      );
    };

    window.addEventListener("resize", handleResize, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      optics.dispose();
      snellCeiling.dispose();
      marineSnow.dispose();
      boidsSchool.dispose();
      ecosystem.dispose();
      ventGeo.dispose();
      ventMat.dispose();
      mineralGeo.dispose();
      mineralMat.dispose();
      try {
        renderer.domElement.remove();
        renderer.dispose();
      } catch {
        // ignore
      }
    };
  }, [ecosystemMode, pointer, scrollVelocity]);

  if (ecosystemMode === "off") return null;

  return (
    <div
      ref={containerRef}
      data-ocean-canvas="true"
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-700"
      style={{ opacity: ecosystemMode === "minimal" ? 0.55 : 0.94 }}
    />
  );
}
