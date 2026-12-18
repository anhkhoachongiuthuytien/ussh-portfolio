import * as THREE from "three";
import { BiomeId } from "@/data/portfolio";
import {
  AquaticModelInstance,
  createAquaticModel,
} from "./AquaticModelRig";
import {
  AnatomicalCreatureInstance,
  createAnatomicalCreature25D,
} from "./AnatomicalCreature25D";
import {
  AureliaMedusaInstance,
  createAureliaMedusa,
} from "./AureliaMedusa";
import {
  createCombJelly,
  createSiphonophore,
  ProceduralBiolumInstance,
} from "./BioluminescentRibbons";
import {
  BenthicFloraRig,
  createGiantKelpForest,
  createHydrothermalTubeWorms,
  createReefCoralAnemone,
} from "./BenthicFlora";

/**
 * 10-Biome Ocean Ecosystem Orchestrator
 * Lazily instantiates & caches each biome's Layer A (.glb) + Layer B (2.5D Anatomical Shader)
 * + Layer C (Procedural Verlet / Ribbon / Flora) marine life on first entry, preserving 55+ FPS
 * and zero page-transition reloads.
 */

export interface EcosystemUpdateArgs {
  time: number;
  dt: number;
  biome: BiomeId;
  scrollProgress: number;
  scrollVelocity: number;
  pointer3D: THREE.Vector3 | null;
  fogColor: THREE.Color;
  accentColor: THREE.Color;
  lightColor: THREE.Color;
  isFull: boolean;
  aspect: number;
}

export interface OceanEcosystemManager {
  root: THREE.Group;
  update: (args: EcosystemUpdateArgs) => void;
  dispose: () => void;
}

interface OrbitPathConfig {
  radiusX: number;
  radiusY: number;
  radiusZ: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  speed: number;
  phase: number;
  verticalFreq?: number;
  bankRoll?: number;
}

const tmpPos = new THREE.Vector3();
const tmpNext = new THREE.Vector3();

/** Exact horizontal frustum half-width at world depth z (camera at z=14, fov=52 deg) */
function halfWAtZ(z: number, aspect: number): number {
  return Math.tan(THREE.MathUtils.degToRad(26)) * (14 - z) * Math.max(0.85, aspect);
}

/** Smooth reading-corridor softening so creatures glide naturally behind central text on light biomes */
function corridorOpacityFactor(
  x: number,
  isLightBiome: boolean,
  baseOpacity: number
): number {
  if (!isLightBiome) return baseOpacity;
  const edgeT = THREE.MathUtils.smoothstep(Math.abs(x), 3.6, 8.8);
  return baseOpacity * (0.48 + 0.52 * edgeT);
}

function positionAlongCurve(
  rig: AquaticModelInstance,
  curve: THREE.CatmullRomCurve3,
  progress: number,
  bankAngle = 0
) {
  const p = ((progress % 1) + 1) % 1;
  const pNext = (p + 0.012) % 1;
  curve.getPointAt(p, tmpPos);
  curve.getPointAt(pNext, tmpNext);
  rig.group.position.copy(tmpPos);
  rig.group.lookAt(tmpNext);
  if (bankAngle !== 0) {
    rig.group.rotateZ(bankAngle);
  }
}

function positionAlongOrbit(
  rig: AquaticModelInstance,
  cfg: OrbitPathConfig,
  time: number
) {
  const a = time * cfg.speed + cfg.phase;
  const aNext = a + 0.045 * Math.sign(cfg.speed || 1);
  const vf = cfg.verticalFreq ?? 2.0;

  tmpPos.set(
    cfg.centerX + Math.cos(a) * cfg.radiusX,
    cfg.centerY + Math.sin(a * vf) * cfg.radiusY,
    cfg.centerZ + Math.sin(a) * cfg.radiusZ
  );
  tmpNext.set(
    cfg.centerX + Math.cos(aNext) * cfg.radiusX,
    cfg.centerY + Math.sin(aNext * vf) * cfg.radiusY,
    cfg.centerZ + Math.sin(aNext) * cfg.radiusZ
  );

  rig.group.position.copy(tmpPos);
  rig.group.lookAt(tmpNext);
  if (cfg.bankRoll) {
    rig.group.rotateZ(Math.cos(a) * cfg.bankRoll);
  }
}

export function createOceanEcosystemManager(
  isMobile: boolean
): OceanEcosystemManager {
  const root = new THREE.Group();
  const disposers: (() => void)[] = [];

  /* ==========================================================================
     1. `/` (surface 0m -> -50m):
        Green Sea Turtle (.glb + flipper shader) + Bottlenose Dolphin (.glb)
        + Translucent Moon Jellyfish (Aurelia light mode) + Silver Boids (handled in OceanCanvas)
     ========================================================================== */
  let surfaceGroup: THREE.Group | null = null;
  let surfaceTurtle: AquaticModelInstance | null = null;
  let surfaceTurtleCurve: THREE.CatmullRomCurve3 | null = null;
  let surfaceDolphin: AquaticModelInstance | null = null;
  let surfaceMoonJellies: AureliaMedusaInstance[] = [];

  const ensureSurface = () => {
    if (surfaceGroup) return;
    surfaceGroup = new THREE.Group();
    root.add(surfaceGroup);

    surfaceTurtle = createAquaticModel({
      url: "/models/sea-turtle.glb",
      size: isMobile ? 2.2 : 3.1,
      yawOffset: 0,
      pitchOffset: 0.16,
      rollOffset: 0.12,
      swimShaderMode: "turtleFlippers",
      swimFreq: 2.15,
      swimAmp: 0.34,
      waterTint: "#1c6a6d",
      tintMix: 0.30,
      rimColor: "#fff4d6",
      rimStrength: 0.65,
      baseOpacity: 0.86,
      phase: 0.4,
    });
    surfaceGroup.add(surfaceTurtle.group);
    disposers.push(() => surfaceTurtle?.dispose());

    // Gentle horizontal-diagonal gliding path across open upper & lower sunlit water (never plunging vertically!)
    surfaceTurtleCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-9.5, -4.6, -9.2),
        new THREE.Vector3(-2.5, -4.2, -10.4),
        new THREE.Vector3(6.8, -3.4, -9.6),
        new THREE.Vector3(11.4, -1.2, -10.8),
        new THREE.Vector3(8.5, 4.4, -11.4),
        new THREE.Vector3(-1.5, 4.8, -12.0),
        new THREE.Vector3(-10.8, 3.6, -10.6),
        new THREE.Vector3(-12.2, -1.0, -9.8),
      ],
      true
    );

    surfaceDolphin = createAquaticModel({
      url: "/models/dolphin.glb",
      size: isMobile ? 2.4 : 3.4,
      yawOffset: 0,
      clipPattern: /swim/i,
      animSpeed: 1.05,
      waterTint: "#286c88",
      tintMix: 0.62,
      rimColor: "#dff6fa",
      rimStrength: 0.55,
      baseOpacity: 0.52,
      phase: 1.9,
    });
    surfaceGroup.add(surfaceDolphin.group);
    disposers.push(() => surfaceDolphin?.dispose());

    const jellyPos = isMobile
      ? [new THREE.Vector3(-6.2, 4.4, -8.4)]
      : [
          new THREE.Vector3(-8.4, 4.8, -8.2),
          new THREE.Vector3(8.8, -3.8, -8.8),
        ];
    surfaceMoonJellies = jellyPos.map((bp, i) => {
      const m = createAureliaMedusa({
        basePos: bp,
        scale: isMobile ? 0.58 : 0.72 - i * 0.1,
        phase: i * 2.4,
        speed: 0.92,
        isMobile,
        variant: "aureliaSurface",
      });
      surfaceGroup!.add(m.group);
      disposers.push(() => m.dispose());
      return m;
    });
  };

  /* ==========================================================================
     2. `/projects` (atlas -50m -> -200m):
        Giant Manta Ray pair (.glb rigged) + Fast Tuna School (.glb rigged)
        + Distant Ocean Sunfish Mola mola (.glb rigged)
     ========================================================================== */
  let atlasGroup: THREE.Group | null = null;
  let atlasMantas: { rig: AquaticModelInstance; path: OrbitPathConfig }[] = [];
  let atlasTunas: { rig: AquaticModelInstance; offsetY: number; offsetZ: number; speed: number; phase: number }[] = [];
  let atlasSunfish: AquaticModelInstance | null = null;

  const ensureAtlas = () => {
    if (atlasGroup) return;
    atlasGroup = new THREE.Group();
    root.add(atlasGroup);

    const mantaSpecs = [
      {
        size: isMobile ? 3.8 : 5.4,
        path: {
          radiusX: 12.6,
          radiusY: 2.0,
          radiusZ: 4.8,
          centerX: 0,
          centerY: 3.4,
          centerZ: -10.2,
          speed: 0.17,
          phase: 0.55,
          verticalFreq: 1.5,
          bankRoll: 0.18,
        },
        opacity: 0.84,
      },
      {
        size: isMobile ? 2.6 : 3.6,
        path: {
          radiusX: 14.2,
          radiusY: 1.6,
          radiusZ: 5.4,
          centerX: 0,
          centerY: -3.6,
          centerZ: -13.0,
          speed: 0.14,
          phase: 3.7,
          verticalFreq: 1.4,
          bankRoll: 0.15,
        },
        opacity: 0.58,
      },
    ];

    atlasMantas = mantaSpecs.map((spec, idx) => {
      const rig = createAquaticModel({
        url: "/models/manta-ray.glb",
        size: spec.size,
        clipPattern: /swim/i,
        animSpeed: 0.72 + idx * 0.12,
        waterTint: "#1c5d72",
        tintMix: 0.44,
        rimColor: "#8ce2ed",
        rimStrength: 0.75,
        baseOpacity: spec.opacity,
        phase: idx * 2.5,
      });
      atlasGroup!.add(rig.group);
      disposers.push(() => rig.dispose());
      return { rig, path: spec.path };
    });

    const tunaCount = isMobile ? 2 : 4;
    atlasTunas = Array.from({ length: tunaCount }, (_, i) => {
      const rig = createAquaticModel({
        url: "/models/tuna.glb",
        size: 1.45 + (i % 2) * 0.25,
        clipPattern: /swimming_fast|swim/i,
        animSpeed: 1.35 + i * 0.08,
        waterTint: "#205a78",
        tintMix: 0.32,
        rimColor: "#a9e8f2",
        rimStrength: 0.65,
        baseOpacity: 0.82,
        phase: i * 1.4,
      });
      atlasGroup!.add(rig.group);
      disposers.push(() => rig.dispose());
      return {
        rig,
        offsetY: -1.4 + i * 1.25,
        offsetZ: -8.6 - i * 1.2,
        speed: 3.4 + (i % 3) * 0.4,
        phase: i * 5.2,
      };
    });

    atlasSunfish = createAquaticModel({
      url: "/models/sunfish.glb",
      size: isMobile ? 2.4 : 3.3,
      clipPattern: /swimming_normal|swim/i,
      animSpeed: 0.55,
      waterTint: "#1e516b",
      tintMix: 0.58,
      rimColor: "#9bdce8",
      rimStrength: 0.55,
      baseOpacity: 0.54,
      phase: 0.7,
    });
    atlasGroup.add(atlasSunfish.group);
    disposers.push(() => atlasSunfish?.dispose());
  };

  /* ==========================================================================
     3. `/projects/bai-1` (reef -80m):
        Clownfish pair around bottom-edge Sea Anemones + Butterfly Fish & Blue Tang pair
        + Seahorse hovering gently beside Soft Coral Fan
     ========================================================================== */
  let reefGroup: THREE.Group | null = null;
  let reefFlora: BenthicFloraRig | null = null;
  let reefClownfishes: AquaticModelInstance[] = [];
  let reefButterfly: AquaticModelInstance | null = null;
  let reefBlueTang: AquaticModelInstance | null = null;
  let reefSeahorse: AquaticModelInstance | null = null;

  const ensureReef = () => {
    if (reefGroup) return;
    reefGroup = new THREE.Group();
    root.add(reefGroup);

    reefFlora = createReefCoralAnemone(isMobile);
    reefGroup.add(reefFlora.group);
    disposers.push(() => reefFlora?.dispose());

    reefClownfishes = [0, 1].map((i) => {
      const rig = createAquaticModel({
        url: "/models/clownfish.glb",
        size: i === 0 ? 1.05 : 0.84,
        clipPattern: /swimming_normal|swim/i,
        animSpeed: 1.15 + i * 0.18,
        waterTint: "#1f6e7d",
        tintMix: 0.16,
        rimColor: "#fff1d4",
        rimStrength: 0.55,
        baseOpacity: 0.88,
        phase: i * 2.1,
      });
      reefGroup!.add(rig.group);
      disposers.push(() => rig.dispose());
      return rig;
    });

    reefButterfly = createAquaticModel({
      url: "/models/butterfly-fish.glb",
      size: 1.35,
      clipPattern: /swimming_normal|swim/i,
      animSpeed: 1.0,
      waterTint: "#1c6d7a",
      tintMix: 0.18,
      rimColor: "#fff5dc",
      rimStrength: 0.52,
      baseOpacity: 0.82,
      phase: 0.8,
    });
    reefGroup.add(reefButterfly.group);
    disposers.push(() => reefButterfly?.dispose());

    reefBlueTang = createAquaticModel({
      url: "/models/blue-tang.glb",
      size: 1.42,
      clipPattern: /swimming_normal|swim/i,
      animSpeed: 1.1,
      waterTint: "#1a687c",
      tintMix: 0.18,
      rimColor: "#e8f8fa",
      rimStrength: 0.55,
      baseOpacity: 0.84,
      phase: 2.6,
    });
    reefGroup.add(reefBlueTang.group);
    disposers.push(() => reefBlueTang?.dispose());

    reefSeahorse = createAquaticModel({
      url: "/models/seahorse.glb",
      size: 1.55,
      yawOffset: -Math.PI * 0.45,
      swimShaderMode: "seahorseHover",
      swimFreq: 2.2,
      swimAmp: 0.28,
      waterTint: "#b87442",
      tintMix: 0.22,
      rimColor: "#fff2d2",
      rimStrength: 0.56,
      baseOpacity: 0.86,
      phase: 1.1,
    });
    reefGroup.add(reefSeahorse.group);
    disposers.push(() => reefSeahorse?.dispose());
  };

  /* ==========================================================================
     4. `/projects/bai-2` (kelp -180m):
        Giant Kelp Forest (Lenis scroll sway) + Camouflaged Leafy Seadragon (Layer B 2.5D)
        + Fast Sweeping Sea Lion silhouette (.glb + spineWave shader)
     ========================================================================== */
  let kelpGroup: THREE.Group | null = null;
  let kelpForest: BenthicFloraRig | null = null;
  let leafySeadragon: AnatomicalCreatureInstance | null = null;
  let kelpSeaLion: AquaticModelInstance | null = null;

  const ensureKelp = () => {
    if (kelpGroup) return;
    kelpGroup = new THREE.Group();
    root.add(kelpGroup);

    kelpForest = createGiantKelpForest(isMobile);
    kelpGroup.add(kelpForest.group);
    disposers.push(() => kelpForest?.dispose());

    leafySeadragon = createAnatomicalCreature25D({
      species: "leafySeadragon",
      width: isMobile ? 3.2 : 4.4,
      height: isMobile ? 1.6 : 2.2,
      opacity: 0.92,
      fogColor: "#071a18",
      fogAmount: 0.10,
      glowColor: "#e6d89e",
      glowStrength: 0.24,
      phase: 0.5,
    });
    kelpGroup.add(leafySeadragon.mesh);
    disposers.push(() => leafySeadragon?.dispose());

    kelpSeaLion = createAquaticModel({
      url: "/models/sea-lion.glb",
      size: isMobile ? 2.4 : 3.4,
      yawOffset: 0,
      swimShaderMode: "spineWave",
      swimFreq: 3.1,
      swimAmp: 0.28,
      waterTint: "#1a564c",
      tintMix: 0.55,
      rimColor: "#a8ebd8",
      rimStrength: 0.85,
      baseOpacity: 0.72,
      phase: 1.3,
    });
    kelpGroup.add(kelpSeaLion.group);
    disposers.push(() => kelpSeaLion?.dispose());
  };

  /* ==========================================================================
     5. `/projects/bai-3` (twilight -450m):
        Bioluminescent Lanternfish School (.glb rigged + photophore shader)
        + Translucent Glass Squid (Layer B 2.5D)
        + Iridescent Rainbow Comb Jelly (Layer C GPU shader)
     ========================================================================== */
  let twilightGroup: THREE.Group | null = null;
  let lanternFishes: { rig: AquaticModelInstance; path: OrbitPathConfig }[] = [];
  let glassSquid: AnatomicalCreatureInstance | null = null;
  let combJellies: ProceduralBiolumInstance[] = [];

  const ensureTwilight = () => {
    if (twilightGroup) return;
    twilightGroup = new THREE.Group();
    root.add(twilightGroup);

    const lfCount = isMobile ? 3 : 6;
    lanternFishes = Array.from({ length: lfCount }, (_, i) => {
      const rig = createAquaticModel({
        url: "/models/cardinal-fish.glb",
        size: 0.92 + (i % 3) * 0.16,
        clipPattern: /swimming_normal|swim/i,
        animSpeed: 1.2 + (i % 3) * 0.15,
        waterTint: "#103252",
        tintMix: 0.52,
        rimColor: "#7de8f7",
        rimStrength: 0.85,
        bioColor: "#7ceeff",
        bioStrength: 0.92,
        baseOpacity: 0.86,
        phase: i * 1.15,
      });
      twilightGroup!.add(rig.group);
      disposers.push(() => rig.dispose());
      return {
        rig,
        path: {
          radiusX: 10.2 + (i % 3) * 2.1,
          radiusY: 1.5 + (i % 2) * 0.9,
          radiusZ: 3.6 + (i % 3) * 1.1,
          centerX: 0,
          centerY: (i - lfCount / 2) * 1.55,
          centerZ: -8.2 - (i % 3) * 1.4,
          speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.06),
          phase: (i / lfCount) * Math.PI * 2,
          verticalFreq: 1.8,
        },
      };
    });

    glassSquid = createAnatomicalCreature25D({
      species: "glassSquid",
      width: isMobile ? 3.2 : 4.6,
      height: isMobile ? 1.6 : 2.3,
      opacity: 0.9,
      fogColor: "#0a1c30",
      fogAmount: 0.14,
      glowColor: "#8ef0ff",
      glowStrength: 0.42,
      phase: 1.2,
    });
    twilightGroup.add(glassSquid.mesh);
    disposers.push(() => glassSquid?.dispose());

    const combConfigs = isMobile
      ? [{ basePos: new THREE.Vector3(-6.4, 2.2, -6.5), scale: 0.78, phase: 0.3 }]
      : [
          { basePos: new THREE.Vector3(-10.2, 2.5, -6.2), scale: 0.95, phase: 0.3 },
          { basePos: new THREE.Vector3(10.8, -2.4, -7.4), scale: 0.82, phase: 2.7 },
        ];
    combJellies = combConfigs.map((cfg) => {
      const cj = createCombJelly(cfg);
      twilightGroup!.add(cj.group);
      disposers.push(() => cj.dispose());
      return cj;
    });
  };

  /* ==========================================================================
     6. `/projects/bai-4` (current -750m):
        Patrolling Hammerhead Shark (.glb + spineWave shader) in distant deep mist
        + Synchronized Pelagic Boids School (handled in OceanCanvas)
        + Gentle Ear-Flapping Dumbo Octopus (Layer B 2.5D)
     ========================================================================== */
  let currentGroup: THREE.Group | null = null;
  let hammerhead: AquaticModelInstance | null = null;
  let dumboOctopus: AnatomicalCreatureInstance | null = null;

  const ensureCurrent = () => {
    if (currentGroup) return;
    currentGroup = new THREE.Group();
    root.add(currentGroup);

    hammerhead = createAquaticModel({
      url: "/models/hammerhead.glb",
      size: isMobile ? 3.6 : 5.2,
      yawOffset: 0,
      swimShaderMode: "spineWave",
      swimFreq: 2.2,
      swimAmp: 0.32,
      waterTint: "#12344e",
      tintMix: 0.72,
      rimColor: "#6fd4e4",
      rimStrength: 0.78,
      baseOpacity: 0.66,
      phase: 0.9,
    });
    currentGroup.add(hammerhead.group);
    disposers.push(() => hammerhead?.dispose());

    dumboOctopus = createAnatomicalCreature25D({
      species: "dumboOctopus",
      width: isMobile ? 2.4 : 3.2,
      height: isMobile ? 2.4 : 3.2,
      opacity: 0.88,
      fogColor: "#0b1a2d",
      fogAmount: 0.14,
      glowColor: "#f4c2b8",
      glowStrength: 0.22,
      phase: 0.4,
    });
    currentGroup.add(dumboOctopus.mesh);
    disposers.push(() => dumboOctopus?.dispose());
  };

  /* ==========================================================================
     7. `/projects/bai-5` (aurelia -1200m):
        Bioluminescent Aurelia Moon Jellyfish + Crown Jellyfish Atolla wyvillei
        + Undulating Giant Siphonophore Silk Colony
     ========================================================================== */
  let aureliaGroup: THREE.Group | null = null;
  let aureliaJellies: AureliaMedusaInstance[] = [];
  let siphonophores: ProceduralBiolumInstance[] = [];

  const ensureAurelia = () => {
    if (aureliaGroup) return;
    aureliaGroup = new THREE.Group();
    root.add(aureliaGroup);

    const configs = isMobile
      ? [
          { basePos: new THREE.Vector3(-6.2, 2.0, -5.8), scale: 0.76, phase: 0.2, speed: 1.05, variant: "aurelia" as const },
          { basePos: new THREE.Vector3(6.4, -1.6, -6.4), scale: 0.72, phase: 2.2, speed: 1.15, variant: "atolla" as const },
        ]
      : [
          { basePos: new THREE.Vector3(-9.6, 2.4, -5.6), scale: 0.98, phase: 0.2, speed: 1.04, variant: "aurelia" as const },
          { basePos: new THREE.Vector3(9.8, 0.8, -6.0), scale: 0.92, phase: 2.1, speed: 1.12, variant: "atolla" as const },
          { basePos: new THREE.Vector3(-8.4, -3.6, -8.4), scale: 0.76, phase: 4.0, speed: 0.96, variant: "aurelia" as const },
          { basePos: new THREE.Vector3(8.6, -4.0, -9.2), scale: 0.72, phase: 5.1, speed: 1.08, variant: "atolla" as const },
        ];

    aureliaJellies = configs.map((cfg) => {
      const m = createAureliaMedusa({ ...cfg, isMobile });
      aureliaGroup!.add(m.group);
      disposers.push(() => m.dispose());
      return m;
    });

    const siphConfigs = isMobile
      ? [{ basePos: new THREE.Vector3(0, 4.6, -9.5), length: 9.0, width: 0.95, phase: 0.5 }]
      : [
          { basePos: new THREE.Vector3(-2.0, 5.2, -9.2), length: 13.0, width: 1.15, phase: 0.5 },
          { basePos: new THREE.Vector3(3.5, -5.2, -10.8), length: 11.5, width: 0.95, phase: 3.2 },
        ];
    siphonophores = siphConfigs.map((cfg) => {
      const s = createSiphonophore(cfg);
      aureliaGroup!.add(s.group);
      disposers.push(() => s.dispose());
      return s;
    });
  };

  /* ==========================================================================
     8. `/projects/bai-6` (abyss -2400m):
        Monumental Humpback Whale (.glb rigged) gliding slowly in abyssal mist
        + Chambered Nautilus (Layer B 2.5D) revealing pearlescent shell stripes under cursor beam!
     ========================================================================== */
  let abyssGroup: THREE.Group | null = null;
  let abyssWhale: AquaticModelInstance | null = null;
  let abyssNautilus: AnatomicalCreatureInstance | null = null;

  const ensureAbyss = () => {
    if (abyssGroup) return;
    abyssGroup = new THREE.Group();
    root.add(abyssGroup);

    abyssWhale = createAquaticModel({
      url: "/models/whale.glb",
      size: isMobile ? 6.8 : 11.2,
      clipPattern: /swim/i,
      animSpeed: 0.44,
      waterTint: "#1c4a6b",
      tintMix: 0.52,
      rimColor: "#9ee8f8",
      rimStrength: 1.25,
      baseOpacity: 0.84,
      phase: 0.3,
    });
    abyssGroup.add(abyssWhale.group);
    disposers.push(() => abyssWhale?.dispose());

    abyssNautilus = createAnatomicalCreature25D({
      species: "nautilus",
      width: isMobile ? 2.5 : 3.5,
      height: isMobile ? 2.5 : 3.5,
      opacity: 0.94,
      fogColor: "#040b14",
      fogAmount: 0.12,
      glowColor: "#f0cb88",
      glowStrength: 0.32,
      spotlightReveal: true,
      phase: 0.6,
    });
    abyssGroup.add(abyssNautilus.mesh);
    disposers.push(() => abyssNautilus?.dispose());
  };

  /* ==========================================================================
     9. `/projects/bai-7` (vent -3800m):
        Hydrothermal Vent Dual Convection + Rising Minerals (kept in OceanCanvas)
        + Vampire Squid flaring glowing webbed cloak (Layer B 2.5D)
        + Abyssal Anglerfish with pulsing bioluminescent lure (.glb rigged)
        + Hydrothermal Tube Worms Riftia pachyptila (Layer C bottom edges)
     ========================================================================== */
  let ventBioGroup: THREE.Group | null = null;
  let vampireSquid: AnatomicalCreatureInstance | null = null;
  let abyssalAngler: AquaticModelInstance | null = null;
  let tubeWorms: BenthicFloraRig | null = null;

  const ensureVentBio = () => {
    if (ventBioGroup) return;
    ventBioGroup = new THREE.Group();
    root.add(ventBioGroup);

    tubeWorms = createHydrothermalTubeWorms(isMobile);
    ventBioGroup.add(tubeWorms.group);
    disposers.push(() => tubeWorms?.dispose());

    vampireSquid = createAnatomicalCreature25D({
      species: "vampireSquid",
      width: isMobile ? 2.8 : 3.9,
      height: isMobile ? 2.8 : 3.9,
      opacity: 0.92,
      fogColor: "#06101a",
      fogAmount: 0.1,
      glowColor: "#6beeff",
      glowStrength: 0.55,
      phase: 0.8,
    });
    ventBioGroup.add(vampireSquid.mesh);
    disposers.push(() => vampireSquid?.dispose());

    abyssalAngler = createAquaticModel({
      url: "/models/anglerfish.glb",
      size: isMobile ? 1.8 : 2.5,
      clipPattern: /swimming_normal|swim/i,
      animSpeed: 0.78,
      waterTint: "#2d1e1e",
      tintMix: 0.42,
      rimColor: "#e89a5c",
      rimStrength: 0.82,
      bioColor: "#ffd27a",
      bioStrength: 1.15,
      baseOpacity: 0.88,
      phase: 1.7,
    });
    ventBioGroup.add(abyssalAngler.group);
    disposers.push(() => abyssalAngler?.dispose());
  };

  /* ==========================================================================
     10. `/reflection` (ascent -3800m -> 0m):
         Scroll-driven Reverse-Depth Parade:
         Humpback Whale (0.00-0.42) -> Aurelia & Atolla Jellies (0.20-0.65)
         -> Giant Manta Ray (0.45-0.86) -> Green Sea Turtle & Bottlenose Dolphin (0.65-1.00)
     ========================================================================== */
  let ascentGroup: THREE.Group | null = null;
  let ascentWhale: AquaticModelInstance | null = null;
  let ascentJellies: AureliaMedusaInstance[] = [];
  let ascentManta: AquaticModelInstance | null = null;
  let ascentTurtle: AquaticModelInstance | null = null;
  let ascentDolphin: AquaticModelInstance | null = null;

  const ensureAscent = () => {
    if (ascentGroup) return;
    ascentGroup = new THREE.Group();
    root.add(ascentGroup);

    ascentWhale = createAquaticModel({
      url: "/models/whale.glb",
      size: isMobile ? 5.8 : 8.8,
      clipPattern: /swim/i,
      animSpeed: 0.46,
      waterTint: "#163a56",
      tintMix: 0.56,
      rimColor: "#9ee5f2",
      rimStrength: 0.88,
      baseOpacity: 0.74,
      phase: 0.2,
    });
    ascentGroup.add(ascentWhale.group);
    disposers.push(() => ascentWhale?.dispose());

    ascentJellies = [
      createAureliaMedusa({
        basePos: new THREE.Vector3(-9.4, 1.8, -6.6),
        scale: isMobile ? 0.68 : 0.86,
        phase: 0.4,
        speed: 1.0,
        isMobile,
        variant: "aurelia",
      }),
      createAureliaMedusa({
        basePos: new THREE.Vector3(9.6, -1.6, -7.2),
        scale: isMobile ? 0.62 : 0.78,
        phase: 2.5,
        speed: 1.1,
        isMobile,
        variant: "atolla",
      }),
    ];
    ascentJellies.forEach((j) => {
      ascentGroup!.add(j.group);
      disposers.push(() => j.dispose());
    });

    ascentManta = createAquaticModel({
      url: "/models/manta-ray.glb",
      size: isMobile ? 3.5 : 4.8,
      clipPattern: /swim/i,
      animSpeed: 0.76,
      waterTint: "#1f6176",
      tintMix: 0.42,
      rimColor: "#ffdca8",
      rimStrength: 0.78,
      baseOpacity: 0.82,
      phase: 1.1,
    });
    ascentGroup.add(ascentManta.group);
    disposers.push(() => ascentManta?.dispose());

    ascentTurtle = createAquaticModel({
      url: "/models/sea-turtle.glb",
      size: isMobile ? 2.0 : 2.7,
      swimShaderMode: "turtleFlippers",
      swimFreq: 2.2,
      swimAmp: 0.34,
      waterTint: "#1f6c72",
      tintMix: 0.28,
      rimColor: "#ffe9bc",
      rimStrength: 0.72,
      baseOpacity: 0.86,
      phase: 0.6,
    });
    ascentGroup.add(ascentTurtle.group);
    disposers.push(() => ascentTurtle?.dispose());

    ascentDolphin = createAquaticModel({
      url: "/models/dolphin.glb",
      size: isMobile ? 2.4 : 3.3,
      clipPattern: /swim/i,
      animSpeed: 1.12,
      waterTint: "#286e8a",
      tintMix: 0.45,
      rimColor: "#fff0d0",
      rimStrength: 0.75,
      baseOpacity: 0.74,
      phase: 2.2,
    });
    ascentGroup.add(ascentDolphin.group);
    disposers.push(() => ascentDolphin?.dispose());
  };

  /* ==========================================================================
     MASTER UPDATE LOOP
     ========================================================================== */
  const update = (args: EcosystemUpdateArgs) => {
    const {
      time,
      dt,
      biome,
      scrollProgress,
      scrollVelocity,
      pointer3D,
      fogColor,
      lightColor,
      isFull,
      aspect,
    } = args;

    // Lazy-init only the active biome when ecosystem is enabled
    if (isFull) {
      switch (biome) {
        case "surface":
          ensureSurface();
          break;
        case "atlas":
          ensureAtlas();
          break;
        case "reef":
          ensureReef();
          break;
        case "kelp":
          ensureKelp();
          break;
        case "twilight":
          ensureTwilight();
          break;
        case "current":
          ensureCurrent();
          break;
        case "aurelia":
          ensureAurelia();
          break;
        case "abyss":
          ensureAbyss();
          break;
        case "vent":
          ensureVentBio();
          break;
        case "ascent":
          ensureAscent();
          break;
      }
    }

    if (surfaceGroup) surfaceGroup.visible = isFull && biome === "surface";
    if (atlasGroup) atlasGroup.visible = isFull && biome === "atlas";
    if (reefGroup) reefGroup.visible = isFull && biome === "reef";
    if (kelpGroup) kelpGroup.visible = isFull && biome === "kelp";
    if (twilightGroup) twilightGroup.visible = isFull && biome === "twilight";
    if (currentGroup) currentGroup.visible = isFull && biome === "current";
    if (aureliaGroup) aureliaGroup.visible = isFull && biome === "aurelia";
    if (abyssGroup) abyssGroup.visible = isFull && biome === "abyss";
    if (ventBioGroup) ventBioGroup.visible = isFull && biome === "vent";
    if (ascentGroup) ascentGroup.visible = isFull && biome === "ascent";

    if (!isFull) return;

    // 1. `/` (surface)
    if (surfaceGroup?.visible && surfaceTurtle && surfaceTurtleCurve && surfaceDolphin) {
      // Start gliding gracefully across open lower-left -> lower-right water in natural horizontal 3/4 view!
      const turtleProg = (0.06 + time * 0.022) % 1;
      positionAlongCurve(surfaceTurtle, surfaceTurtleCurve, turtleProg, Math.sin(time * 0.55) * 0.12);
      surfaceTurtle.setOpacity(corridorOpacityFactor(surfaceTurtle.group.position.x, true, 0.88));
      surfaceTurtle.update(time, dt);

      const hwDolphin = halfWAtZ(-14.2, aspect);
      positionAlongOrbit(
        surfaceDolphin,
        {
          radiusX: hwDolphin * 0.72,
          radiusY: 1.1,
          radiusZ: 4.2,
          centerX: 0,
          centerY: 4.6,
          centerZ: -14.2,
          speed: -0.18,
          phase: 1.0,
          verticalFreq: 2.0,
          bankRoll: 0.16,
        },
        time
      );
      surfaceDolphin.setOpacity(corridorOpacityFactor(surfaceDolphin.group.position.x, true, 0.58));
      surfaceDolphin.update(time, dt);

      const hwJelly = halfWAtZ(-8.4, aspect);
      surfaceMoonJellies.forEach((j, idx) => {
        j.basePos.x = (idx === 0 ? -0.78 : 0.78) * hwJelly;
        j.basePos.y = idx === 0 ? 4.9 : -3.8;
        j.update(time, dt, pointer3D);
      });
    }

    // 2. `/projects` (atlas)
    if (atlasGroup?.visible) {
      const hwManta = halfWAtZ(-10.2, aspect);
      for (let i = 0; i < atlasMantas.length; i++) {
        const m = atlasMantas[i];
        m.path.radiusX = hwManta * (i === 0 ? 0.76 : 0.82);
        positionAlongOrbit(m.rig, m.path, time);
        m.rig.update(time, dt);
      }
      for (const t of atlasTunas) {
        const span = Math.max(24, halfWAtZ(t.offsetZ, aspect) * 2.2);
        const x = span * 0.5 - (((time * t.speed + t.phase) % span) + span) % span;
        const y = t.offsetY + Math.sin(time * 1.1 + t.phase) * 0.65;
        const z = t.offsetZ + Math.cos(time * 0.7 + t.phase) * 0.8;
        t.rig.group.position.set(x, y, z);
        t.rig.group.lookAt(x - 1.5, y + Math.cos(time * 1.1 + t.phase) * 0.15, z);
        t.rig.update(time, dt);
      }
      if (atlasSunfish) {
        const hwSun = halfWAtZ(-14.5, aspect);
        positionAlongOrbit(
          atlasSunfish,
          {
            radiusX: hwSun * 0.72,
            radiusY: 1.2,
            radiusZ: 3.5,
            centerX: 0,
            centerY: -1.8,
            centerZ: -14.5,
            speed: 0.085,
            phase: 0.45,
            verticalFreq: 1.2,
          },
          time
        );
        atlasSunfish.update(time, dt);
      }
    }

    // 3. `/projects/bai-1` (reef)
    if (reefGroup?.visible) {
      reefFlora?.update(time, scrollVelocity * 0.025, aspect);

      const hwReefNear = halfWAtZ(-5.4, aspect);
      // Pair of Clownfish bobbing joyfully around the bottom-left sea anemone
      reefClownfishes.forEach((cf, idx) => {
        const angle = time * (0.95 + idx * 0.18) + idx * Math.PI;
        const cx = -hwReefNear * 0.74;
        const cy = -3.4 + idx * 0.72;
        const cz = -5.2 - idx * 0.5;
        const x = cx + Math.cos(angle) * (1.15 - idx * 0.2);
        const y = cy + Math.sin(angle * 2.0) * 0.45;
        const z = cz + Math.sin(angle) * 0.65;
        const nx = cx + Math.cos(angle + 0.1) * (1.15 - idx * 0.2);
        const ny = cy + Math.sin((angle + 0.1) * 2.0) * 0.45;
        const nz = cz + Math.sin(angle + 0.1) * 0.65;
        cf.group.position.set(x, y, z);
        cf.group.lookAt(nx, ny, nz);
        cf.update(time, dt);
      });

      const hwReefMid = halfWAtZ(-8.8, aspect);
      if (reefButterfly) {
        positionAlongOrbit(
          reefButterfly,
          {
            radiusX: hwReefMid * 0.76,
            radiusY: 1.3,
            radiusZ: 3.2,
            centerX: 0,
            centerY: 4.4,
            centerZ: -8.8,
            speed: 0.22,
            phase: 0.55,
            verticalFreq: 1.6,
          },
          time
        );
        reefButterfly.setOpacity(0.88);
        reefButterfly.update(time, dt);
      }

      if (reefBlueTang) {
        positionAlongOrbit(
          reefBlueTang,
          {
            radiusX: hwReefMid * 0.78,
            radiusY: 1.1,
            radiusZ: 3.6,
            centerX: 0,
            centerY: 3.8,
            centerZ: -9.4,
            speed: 0.22,
            phase: 0.92,
            verticalFreq: 1.6,
          },
          time
        );
        reefBlueTang.setOpacity(0.90);
        reefBlueTang.update(time, dt);
      }

      if (reefSeahorse) {
        const sx = hwReefNear * 0.75;
        reefSeahorse.group.position.set(
          sx + Math.sin(time * 0.55) * 0.35,
          -2.6 + Math.sin(time * 1.15) * 0.6,
          -5.4
        );
        reefSeahorse.group.rotation.z = Math.sin(time * 0.7) * 0.08;
        reefSeahorse.group.rotation.y = Math.sin(time * 0.4) * 0.25;
        reefSeahorse.update(time, dt);
      }
    }

    // 4. `/projects/bai-2` (kelp)
    if (kelpGroup?.visible) {
      kelpForest?.update(time, scrollVelocity * 0.048, aspect);

      const hwKelp = halfWAtZ(-6.6, aspect);
      if (leafySeadragon) {
        const lx = hwKelp * 0.54 + Math.sin(time * 0.24) * 1.6;
        const ly = 3.85 + Math.cos(time * 0.35) * 0.75;
        leafySeadragon.mesh.position.set(lx, ly, -6.6);
        leafySeadragon.mesh.rotation.z = Math.sin(time * 0.35) * 0.07;
        leafySeadragon.mesh.rotation.y = Math.cos(time * 0.24) >= 0 ? 0.16 : Math.PI - 0.16;
        leafySeadragon.setOpacity(0.92);
        leafySeadragon.update(time, pointer3D, fogColor);
      }

      if (kelpSeaLion) {
        const hwSeal = halfWAtZ(-11.4, aspect);
        positionAlongOrbit(
          kelpSeaLion,
          {
            radiusX: hwSeal * 0.72,
            radiusY: 1.5,
            radiusZ: 4.2,
            centerX: 0,
            centerY: 4.5,
            centerZ: -11.4,
            speed: -0.32,
            phase: 1.15,
            verticalFreq: 1.8,
            bankRoll: 0.24,
          },
          time
        );
        kelpSeaLion.setOpacity(0.74);
        kelpSeaLion.update(time, dt);
      }
    }

    // 5. `/projects/bai-3` (twilight)
    if (twilightGroup?.visible) {
      const hwTw = halfWAtZ(-8.4, aspect);
      for (const lf of lanternFishes) {
        lf.path.radiusX = hwTw * 0.76;
        positionAlongOrbit(lf.rig, lf.path, time);
        lf.rig.update(time, dt);
      }

      const hwSquid = halfWAtZ(-6.8, aspect);
      if (glassSquid) {
        const gx = hwSquid * 0.58 + Math.sin(time * 0.24) * 1.3;
        const gy = 3.45 + Math.cos(time * 0.36) * 0.85;
        glassSquid.mesh.position.set(gx, gy, -6.8);
        glassSquid.mesh.rotation.z = Math.sin(time * 0.4) * 0.1 - 0.08;
        glassSquid.update(time, pointer3D, fogColor);
      }

      const hwComb = halfWAtZ(-6.4, aspect);
      combJellies.forEach((cj, idx) => {
        cj.basePos.x = (idx === 0 ? -0.70 : 0.72) * hwComb;
        cj.basePos.y = idx === 0 ? 3.1 : -2.6;
        cj.update(time, pointer3D);
      });
    }

    // 6. `/projects/bai-4` (current)
    if (currentGroup?.visible) {
      const hwShark = halfWAtZ(-13.2, aspect);
      if (hammerhead) {
        positionAlongOrbit(
          hammerhead,
          {
            radiusX: hwShark * 0.74,
            radiusY: 1.3,
            radiusZ: 5.0,
            centerX: 0,
            centerY: 3.6,
            centerZ: -13.2,
            speed: 0.16,
            phase: 0.78,
            verticalFreq: 1.2,
            bankRoll: 0.14,
          },
          time
        );
        hammerhead.update(time, dt);
      }

      const hwDumbo = halfWAtZ(-6.6, aspect);
      if (dumboOctopus) {
        const dx = -hwDumbo * 0.68 + Math.sin(time * 0.28) * 1.1;
        const dy = 3.55 + Math.cos(time * 0.44) * 0.85;
        dumboOctopus.mesh.position.set(dx, dy, -6.6);
        dumboOctopus.mesh.rotation.z = Math.sin(time * 0.4) * 0.14;
        dumboOctopus.update(time, pointer3D, fogColor);
      }
    }

    // 7. `/projects/bai-5` (aurelia)
    if (aureliaGroup?.visible) {
      const hwJ = halfWAtZ(-6.0, aspect);
      aureliaJellies.forEach((j, idx) => {
        j.group.renderOrder = 10 + idx;
        // Keep left Aurelia & right Atolla completely inside viewport on all aspect ratios!
        const side = idx % 2 === 0 ? -1 : 1;
        j.basePos.x = side * hwJ * (idx < 2 ? 0.72 : 0.66);
        j.basePos.y = idx === 0 ? 2.5 : idx === 1 ? 2.2 : -3.4;
        // Pass continuous time directly (never time * boost!) so hovering/clicking NEVER teleports jellyfish!
        j.update(time, dt, pointer3D);
      });
      for (const s of siphonophores) {
        s.update(time, pointer3D);
      }
    }

    // 8. `/projects/bai-6` (abyss)
    if (abyssGroup?.visible) {
      if (abyssWhale) {
        // Monumental slow glide right across the open upper abyssal corridor above the hero image!
        const hwWhale = halfWAtZ(-13.8, aspect);
        const span = Math.max(30, hwWhale * 2.4);
        const wx = (((time * 0.55 + span * 0.44) % span) - span * 0.5);
        const wy = 4.4 + Math.sin(time * 0.25) * 0.55;
        const wz = -13.8 + Math.cos(time * 0.15) * 1.2;
        abyssWhale.group.position.set(wx, wy, wz);
        abyssWhale.group.lookAt(wx + 2.0, wy + Math.cos(time * 0.25) * 0.1, wz);
        abyssWhale.setBiomeOptics(fogColor, lightColor);
        abyssWhale.update(time, dt);
      }

      if (abyssNautilus) {
        const hwNaut = halfWAtZ(-6.4, aspect);
        const nx = hwNaut * 0.68 + Math.sin(time * 0.22) * 0.9;
        const ny = 2.6 + Math.cos(time * 0.34) * 0.85;
        abyssNautilus.mesh.position.set(nx, ny, -6.4);
        abyssNautilus.mesh.rotation.z = Math.sin(time * 0.35) * 0.12;
        abyssNautilus.update(time, pointer3D, fogColor);
      }
    }

    // 9. `/projects/bai-7` (vent)
    if (ventBioGroup?.visible) {
      tubeWorms?.update(time, scrollVelocity * 0.02, aspect);

      const hwVent = halfWAtZ(-6.6, aspect);
      if (vampireSquid) {
        const vx = -hwVent * 0.64 + Math.sin(time * 0.28) * 1.1;
        const vy = 3.55 + Math.cos(time * 0.38) * 0.75;
        vampireSquid.mesh.position.set(vx, vy, -6.6);
        vampireSquid.mesh.rotation.z = Math.sin(time * 0.32) * 0.12;
        vampireSquid.update(time, pointer3D, fogColor);
      }

      if (abyssalAngler) {
        const hwAng = halfWAtZ(-7.2, aspect);
        positionAlongOrbit(
          abyssalAngler,
          {
            radiusX: 2.0,
            radiusY: 1.1,
            radiusZ: 1.8,
            centerX: hwAng * 0.64,
            centerY: 3.3,
            centerZ: -7.2,
            speed: -0.26,
            phase: 1.1,
            verticalFreq: 1.5,
          },
          time
        );
        abyssalAngler.update(time, dt);
      }
    }

    // 10. `/reflection` (ascent -3800m -> 0m): Reverse-Depth Parade driven by scrollProgress!
    if (ascentGroup?.visible) {
      const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);

      // Phase 1 (0.00 -> 0.45): Humpback Whale emerging from abyssal depth
      if (ascentWhale) {
        const wAlpha =
          THREE.MathUtils.smoothstep(p, 0.0, 0.06) *
          (1.0 - THREE.MathUtils.smoothstep(p, 0.30, 0.46));
        const wVis = p < 0.06 ? 0.72 : wAlpha * 0.76;
        ascentWhale.setOpacity(wVis);
        if (ascentWhale.group.visible) {
          const wx = -8.0 + ((time * 0.65) % 24) - 4.0;
          const wy = 2.0 + Math.sin(time * 0.3) * 0.7;
          ascentWhale.group.position.set(wx, wy, -14.5);
          ascentWhale.group.lookAt(wx + 2.0, wy + 0.15, -14.5);
          ascentWhale.update(time, dt);
        }
      }

      // Phase 2 (0.20 -> 0.68): Bioluminescent Aurelia & Atolla Jellies
      const jAlpha =
        THREE.MathUtils.smoothstep(p, 0.18, 0.30) *
        (1.0 - THREE.MathUtils.smoothstep(p, 0.56, 0.70));
      const hwAscJ = halfWAtZ(-6.8, aspect);
      ascentJellies.forEach((j, idx) => {
        j.basePos.x = (idx === 0 ? -0.72 : 0.72) * hwAscJ;
        j.setOpacity(jAlpha);
        if (j.group.visible) {
          j.update(time, dt, pointer3D);
        }
      });

      // Phase 3 (0.44 -> 0.88): Giant Manta Ray soaring toward sunlight
      if (ascentManta) {
        const mAlpha =
          THREE.MathUtils.smoothstep(p, 0.42, 0.55) *
          (1.0 - THREE.MathUtils.smoothstep(p, 0.78, 0.90));
        ascentManta.setOpacity(mAlpha * 0.84);
        if (ascentManta.group.visible) {
          positionAlongOrbit(
            ascentManta,
            {
              radiusX: 12.2,
              radiusY: 2.0,
              radiusZ: 4.5,
              centerX: 0,
              centerY: 1.6,
              centerZ: -9.8,
              speed: 0.21,
              phase: 0.7,
              verticalFreq: 1.5,
              bankRoll: 0.18,
            },
            time
          );
          ascentManta.update(time, dt);
        }
      }

      // Phase 4 (0.64 -> 1.00): Green Sea Turtle & Bottlenose Dolphin beneath Snell's Window!
      const sAlpha = THREE.MathUtils.smoothstep(p, 0.62, 0.78);
      if (ascentTurtle) {
        ascentTurtle.setOpacity(sAlpha * 0.88);
        if (ascentTurtle.group.visible) {
          positionAlongOrbit(
            ascentTurtle,
            {
              radiusX: 11.4,
              radiusY: 2.2,
              radiusZ: 3.6,
              centerX: 0,
              centerY: 1.8,
              centerZ: -8.8,
              speed: 0.18,
              phase: 0.4,
              verticalFreq: 1.4,
              bankRoll: 0.14,
            },
            time
          );
          ascentTurtle.update(time, dt);
        }
      }
      if (ascentDolphin) {
        ascentDolphin.setOpacity(sAlpha * 0.74);
        if (ascentDolphin.group.visible) {
          positionAlongOrbit(
            ascentDolphin,
            {
              radiusX: 14.5,
              radiusY: 1.8,
              radiusZ: 4.2,
              centerX: 0,
              centerY: 3.8,
              centerZ: -12.6,
              speed: -0.22,
              phase: 1.3,
              verticalFreq: 2.0,
              bankRoll: 0.18,
            },
            time
          );
          ascentDolphin.update(time, dt);
        }
      }
    }
  };

  const dispose = () => {
    disposers.forEach((fn) => fn());
    disposers.length = 0;
  };

  return { root, update, dispose };
}
