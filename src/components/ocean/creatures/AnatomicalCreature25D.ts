import * as THREE from "three";

/**
 * Layer B — 2.5D Anatomical Oceanographic Shader Creatures
 * High-resolution biological natural-history canvas illustrations mapped onto
 * subdivided PlaneGeometry(w, h, 32, 16) driven by custom GLSL swimming/flapping
 * vertex shaders, depth-fog blending, bioluminescence & interactive cursor spotlight.
 */

export type AnatomicalSpeciesId =
  | "leafySeadragon"
  | "glassSquid"
  | "dumboOctopus"
  | "nautilus"
  | "vampireSquid";

export interface AnatomicalCreatureInstance {
  mesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
    uFogColor: { value: THREE.Color };
    uFogAmount: { value: number };
    uGlowColor: { value: THREE.Color };
    uGlowStrength: { value: number };
    uPointerWorld: { value: THREE.Vector3 };
    uSpotlightMode: { value: number };
    uPhase: { value: number };
  };
  update: (
    time: number,
    pointerWorld: THREE.Vector3 | null,
    fogColor?: THREE.Color
  ) => void;
  setOpacity: (alpha: number) => void;
  dispose: () => void;
}

const textureCache = new Map<AnatomicalSpeciesId, THREE.CanvasTexture>();

/* ============================================================================
   1. LEAFY SEADRAGON (Phycodurus eques) — 1024×512 Oceanographic Plate
   Head faces RIGHT (x ≈ 840), arched torso center, prehensile tail LEFT (x ≈ 120)
   ============================================================================ */
function paintLeafySeadragon(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // Helper to paint an organic translucent kelp-like dermal leaf appendage with central midrib
  const drawLeafFrond = (
    ox: number,
    oy: number,
    angle: number,
    len: number,
    spread: number,
    hueShift = 0
  ) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(angle);

    // Stem
    ctx.strokeStyle = "rgba(86, 128, 82, 0.85)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.4, -spread * 0.25, len * 0.85, 0);
    ctx.stroke();

    // Cluster of 3-4 undulating kelp-like leaflets along the stalk
    const lobeCount = 4;
    for (let i = 0; i < lobeCount; i++) {
      const t = 0.28 + (i / lobeCount) * 0.72;
      const lx = len * t;
      const side = i % 2 === 0 ? -1 : 1;
      const lLen = len * (0.42 - i * 0.04);
      const lWid = spread * (0.46 - i * 0.05);

      ctx.save();
      ctx.translate(lx * 0.78, side * spread * 0.12);
      ctx.rotate(side * (0.42 + i * 0.12));

      const grad = ctx.createLinearGradient(0, 0, lLen, 0);
      if (hueShift > 0.5) {
        grad.addColorStop(0, "rgba(74, 122, 82, 0.90)");
        grad.addColorStop(0.55, "rgba(136, 158, 86, 0.82)");
        grad.addColorStop(1, "rgba(202, 178, 96, 0.42)");
      } else {
        grad.addColorStop(0, "rgba(44, 102, 78, 0.92)");
        grad.addColorStop(0.55, "rgba(92, 146, 98, 0.82)");
        grad.addColorStop(1, "rgba(176, 192, 114, 0.40)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        lLen * 0.3,
        -lWid * 1.15,
        lLen * 0.78,
        -lWid * 0.65,
        lLen,
        0
      );
      ctx.bezierCurveTo(
        lLen * 0.75,
        lWid * 0.72,
        lLen * 0.28,
        lWid * 1.1,
        0,
        0
      );
      ctx.fill();

      // Delicate leaf midrib vein
      ctx.strokeStyle = "rgba(224, 214, 148, 0.48)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(lLen * 0.5, -lWid * 0.1, lLen * 0.88, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  // Back-layer dermal leafy appendages (creates rich 3D depth)
  drawLeafFrond(245, 255, -2.15, 115, 42, 0.2);
  drawLeafFrond(345, 212, -1.65, 140, 48, 0.7);
  drawLeafFrond(465, 195, -1.42, 158, 52, 0.3);
  drawLeafFrond(590, 215, -1.25, 142, 46, 0.8);
  drawLeafFrond(700, 212, -1.05, 112, 38, 0.4);
  drawLeafFrond(410, 295, 1.85, 130, 46, 0.6);
  drawLeafFrond(540, 310, 1.48, 148, 50, 0.2);
  drawLeafFrond(655, 286, 1.22, 115, 40, 0.9);
  drawLeafFrond(175, 286, 2.45, 92, 32, 0.4);

  // Main arched anatomical body silhouette (slender tail -> arched armored torso -> delicate neck -> long tubular snout)
  const bodyGrad = ctx.createLinearGradient(110, 210, 910, 270);
  bodyGrad.addColorStop(0, "rgba(54, 108, 78, 0.92)");
  bodyGrad.addColorStop(0.32, "rgba(86, 138, 86, 0.96)");
  bodyGrad.addColorStop(0.62, "rgba(154, 166, 88, 0.96)");
  bodyGrad.addColorStop(0.84, "rgba(196, 168, 94, 0.95)");
  bodyGrad.addColorStop(1, "rgba(168, 140, 78, 0.90)");

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  // Start at tail tip (left)
  ctx.moveTo(95, 278);
  // Upper dorsal curve (tail -> arched back -> S-neck -> head crown -> tubular snout)
  ctx.bezierCurveTo(185, 265, 265, 228, 365, 206);
  ctx.bezierCurveTo(465, 184, 560, 195, 635, 224);
  ctx.bezierCurveTo(685, 240, 718, 194, 760, 192); // arched neck & head crest
  ctx.bezierCurveTo(790, 190, 812, 214, 836, 224); // forehead down to snout
  ctx.lineTo(932, 232); // long slender tubular snout top
  ctx.quadraticCurveTo(942, 238, 932, 245); // trumpet mouth tip
  ctx.lineTo(834, 244); // snout underside
  // Lower ventral curve (jaw -> curved throat -> deep belly keel -> tapering tail)
  ctx.bezierCurveTo(800, 248, 772, 256, 742, 266);
  ctx.bezierCurveTo(695, 282, 650, 314, 565, 318);
  ctx.bezierCurveTo(465, 322, 365, 294, 255, 292);
  ctx.bezierCurveTo(185, 290, 135, 290, 95, 278);
  ctx.closePath();
  ctx.fill();

  // Translucent dorsal & pectoral flutter fins (almost invisible in nature)
  ctx.fillStyle = "rgba(218, 226, 176, 0.36)";
  ctx.beginPath();
  ctx.ellipse(395, 195, 36, 14, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(738, 224, 22, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Armored bony vertical banding stripes along torso & tail
  ctx.strokeStyle = "rgba(232, 216, 146, 0.42)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const x = 165 + t * 520;
    const topY = 205 + Math.sin(t * Math.PI) * -14 + (1 - t) * 42;
    const botY = 290 + Math.sin(t * Math.PI) * 26 - (1 - t) * 5;
    ctx.beginPath();
    ctx.moveTo(x, topY + 6);
    ctx.quadraticCurveTo(x + 8, (topY + botY) * 0.5, x - 2, botY - 6);
    ctx.stroke();
  }

  // Head crown spines & delicate eye
  ctx.fillStyle = "#162922";
  ctx.beginPath();
  ctx.arc(786, 222, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(222, 196, 110, 0.9)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 250, 225, 0.92)";
  ctx.beginPath();
  ctx.arc(789, 219, 3.0, 0, Math.PI * 2);
  ctx.fill();

  // Front-layer overlapping kelp-leaf appendages for dimensional parallax
  drawLeafFrond(515, 224, -1.68, 128, 44, 0.9);
  drawLeafFrond(460, 294, 1.65, 125, 42, 0.4);
  drawLeafFrond(295, 275, 2.1, 108, 36, 0.8);
}

/* ============================================================================
   2. GLASS SQUID (Cranchiidae) — 1024×512 Translucent Twilight Plate
   Mantle RIGHT (x ≈ 680), Head & large glowing eyes CENTER (x ≈ 420), Arms LEFT
   ============================================================================ */
function paintGlassSquid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // Trailing translucent tentacles & arms (extending left from head at x ≈ 410)
  const armSpecs = [
    { y0: 236, y1: 185, len: 310, w: 6.5, alpha: 0.55 },
    { y0: 244, y1: 215, len: 345, w: 7.5, alpha: 0.65 },
    { y0: 252, y1: 248, len: 375, w: 8.0, alpha: 0.72 },
    { y0: 260, y1: 278, len: 360, w: 7.5, alpha: 0.68 },
    { y0: 268, y1: 312, len: 320, w: 6.5, alpha: 0.56 },
    { y0: 274, y1: 344, len: 280, w: 5.0, alpha: 0.44 },
  ];
  for (const arm of armSpecs) {
    const grad = ctx.createLinearGradient(420, arm.y0, 420 - arm.len, arm.y1);
    grad.addColorStop(0, `rgba(150, 232, 245, ${arm.alpha})`);
    grad.addColorStop(0.55, `rgba(116, 204, 232, ${arm.alpha * 0.72})`);
    grad.addColorStop(1, "rgba(182, 238, 255, 0.08)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = arm.w;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(418, arm.y0);
    ctx.bezierCurveTo(
      320,
      arm.y0 + (arm.y1 - arm.y0) * 0.25,
      210,
      arm.y1 - (arm.y1 - arm.y0) * 0.2,
      418 - arm.len,
      arm.y1
    );
    ctx.stroke();

    // Subtle bioluminescent photophore dots along arms
    ctx.fillStyle = "rgba(185, 248, 255, 0.75)";
    for (let d = 1; d <= 5; d++) {
      const t = d / 6;
      const dx = 418 - arm.len * t;
      const dy = arm.y0 + (arm.y1 - arm.y0) * t;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Delicate heart-shaped translucent tail fins at rear-right of mantle (x ≈ 850-950)
  const finGrad = ctx.createRadialGradient(875, 256, 12, 885, 256, 105);
  finGrad.addColorStop(0, "rgba(166, 238, 250, 0.48)");
  finGrad.addColorStop(0.6, "rgba(118, 206, 236, 0.26)");
  finGrad.addColorStop(1, "rgba(100, 185, 224, 0.0)");
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(818, 256);
  ctx.bezierCurveTo(860, 148, 955, 162, 950, 256);
  ctx.bezierCurveTo(955, 350, 860, 364, 818, 256);
  ctx.fill();
  ctx.strokeStyle = "rgba(182, 244, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Glassy transparent cigar-teardrop mantle (x: 445 -> 890)
  const mantleGrad = ctx.createLinearGradient(450, 165, 450, 345);
  mantleGrad.addColorStop(0, "rgba(188, 246, 255, 0.56)");
  mantleGrad.addColorStop(0.22, "rgba(126, 212, 238, 0.16)");
  mantleGrad.addColorStop(0.5, "rgba(92, 174, 214, 0.08)");
  mantleGrad.addColorStop(0.78, "rgba(126, 212, 238, 0.18)");
  mantleGrad.addColorStop(1, "rgba(190, 246, 255, 0.52)");

  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.moveTo(458, 210);
  ctx.bezierCurveTo(565, 152, 748, 162, 886, 256);
  ctx.bezierCurveTo(748, 350, 565, 360, 458, 302);
  ctx.quadraticCurveTo(445, 256, 458, 210);
  ctx.closePath();
  ctx.fill();

  // Crisp luminous glass rim outline
  ctx.strokeStyle = "rgba(204, 248, 255, 0.72)";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Characteristic visible internal digestive organ (pearlescent amber-rose glowing spindle)
  const organGrad = ctx.createRadialGradient(635, 256, 8, 635, 256, 95);
  organGrad.addColorStop(0, "rgba(255, 224, 170, 0.92)");
  organGrad.addColorStop(0.45, "rgba(224, 156, 118, 0.62)");
  organGrad.addColorStop(1, "rgba(130, 200, 224, 0.0)");
  ctx.fillStyle = organGrad;
  ctx.beginPath();
  ctx.ellipse(635, 256, 72, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate translucent internal gladius spine line
  ctx.strokeStyle = "rgba(220, 250, 255, 0.44)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(470, 256);
  ctx.lineTo(868, 256);
  ctx.stroke();

  // Head & large expressive abyssal eyes with golden-cyan photophore crescents
  ctx.fillStyle = "rgba(140, 220, 242, 0.45)";
  ctx.beginPath();
  ctx.ellipse(434, 256, 36, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawEye = (ex: number, ey: number) => {
    // Photophore golden halo
    const glow = ctx.createRadialGradient(ex, ey, 4, ex, ey, 28);
    glow.addColorStop(0, "rgba(255, 224, 138, 0.9)");
    glow.addColorStop(0.55, "rgba(128, 236, 255, 0.45)");
    glow.addColorStop(1, "rgba(128, 236, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex, ey, 28, 0, Math.PI * 2);
    ctx.fill();

    // Deep glossy eyeball
    ctx.fillStyle = "#081420";
    ctx.beginPath();
    ctx.arc(ex, ey, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(250, 225, 156, 0.9)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Specular glint
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(ex + 4, ey - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(434, 228);
  drawEye(434, 284);
}

/* ============================================================================
   3. DUMBO OCTOPUS (Grimpoteuthis) — 768×768 Deep-Current Pearl-Rose Plate
   ============================================================================ */
function paintDumboOctopus(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.48;

  // Translucent ear-like lateral fins (left & right wings!)
  const drawEarFin = (dir: -1 | 1) => {
    ctx.save();
    ctx.translate(cx + dir * 102, cy - 62);
    const grad = ctx.createLinearGradient(0, 0, dir * 215, -35);
    grad.addColorStop(0, "rgba(232, 186, 178, 0.88)");
    grad.addColorStop(0.6, "rgba(244, 208, 198, 0.68)");
    grad.addColorStop(1, "rgba(252, 232, 228, 0.25)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.bezierCurveTo(dir * 75, -88, dir * 185, -72, dir * 218, -14);
    ctx.bezierCurveTo(dir * 204, 48, dir * 92, 58, 0, 26);
    ctx.closePath();
    ctx.fill();

    // Fine anatomical fin rays
    ctx.strokeStyle = "rgba(255, 236, 228, 0.45)";
    ctx.lineWidth = 1.6;
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(dir * 10, r * 6);
      ctx.quadraticCurveTo(dir * 105, r * 14 - 16, dir * 185, r * 18 - 8);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawEarFin(-1);
  drawEarFin(1);

  // Soft translucent bell-like mantle & flared webbed umbrella of 8 short arms
  const bodyGrad = ctx.createRadialGradient(cx, cy - 95, 25, cx, cy + 15, 240);
  bodyGrad.addColorStop(0, "rgba(252, 226, 214, 0.94)");
  bodyGrad.addColorStop(0.45, "rgba(226, 168, 158, 0.88)");
  bodyGrad.addColorStop(0.8, "rgba(182, 118, 128, 0.72)");
  bodyGrad.addColorStop(1, "rgba(132, 86, 112, 0.28)");

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  // Top dome
  ctx.moveTo(cx - 115, cy - 45);
  ctx.bezierCurveTo(cx - 120, cy - 210, cx + 120, cy - 210, cx + 115, cy - 45);
  // Flare out into webbed umbrella skirt
  ctx.bezierCurveTo(cx + 148, cy + 55, cx + 205, cy + 125, cx + 218, cy + 182);
  // Scalloped 7-bay webbed arm hemline
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const x0 = cx + 218 - (i / lobes) * 436;
    const x1 = cx + 218 - ((i + 1) / lobes) * 436;
    const xm = (x0 + x1) * 0.5;
    const dip = 22 + Math.sin((i + 0.5) * (Math.PI / lobes)) * 22;
    ctx.quadraticCurveTo(xm, cy + 152 + dip * 0.35, x1, cy + 184 + (i % 2 === 0 ? 18 : 4));
  }
  ctx.bezierCurveTo(cx - 205, cy + 125, cx - 148, cy + 55, cx - 115, cy - 45);
  ctx.closePath();
  ctx.fill();

  // Translucent pearlescent highlight along the upper mantle dome
  const domeRim = ctx.createRadialGradient(cx - 25, cy - 125, 10, cx, cy - 95, 125);
  domeRim.addColorStop(0, "rgba(255, 248, 242, 0.65)");
  domeRim.addColorStop(1, "rgba(255, 240, 232, 0.0)");
  ctx.fillStyle = domeRim;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 95, 92, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft rib lines of the 8 webbed arms radiating downward
  ctx.strokeStyle = "rgba(255, 224, 214, 0.42)";
  ctx.lineWidth = 3.2;
  for (let i = 0; i <= lobes; i++) {
    const t = i / lobes;
    const ax = cx - 210 + t * 420;
    ctx.beginPath();
    ctx.moveTo(cx + (t - 0.5) * 145, cy + 18);
    ctx.quadraticCurveTo(cx + (t - 0.5) * 290, cy + 105, ax, cy + 185);
    ctx.stroke();
  }

  // Gentle expressive deep-sea eyes
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 56;
    const ey = cy - 10;
    ctx.fillStyle = "#161a2a";
    ctx.beginPath();
    ctx.ellipse(ex, ey, 16, 18, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 210, 200, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 250, 246, 0.88)";
    ctx.beginPath();
    ctx.arc(ex - 4, ey - 5, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ============================================================================
   4. CHAMBERED NAUTILUS (Nautilus pompilius) — 768×768 Fibonacci Spiral Shell
   Designed to reveal intricate tiger-stripes dramatically under cursor spotlight
   ============================================================================ */
function paintNautilus(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.46;
  const cy = h * 0.46;

  // Graceful trailing sensory cirri (18 slender tentacles extending to the right-bottom)
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const startX = cx + 115 + Math.sin(t * 2.4) * 18;
    const startY = cy + 18 + t * 148;
    const len = 145 + Math.sin(i * 1.7) * 48;
    const droop = 22 + t * 56;
    const grad = ctx.createLinearGradient(startX, startY, startX + len, startY + droop);
    grad.addColorStop(0, "rgba(228, 198, 162, 0.92)");
    grad.addColorStop(0.65, "rgba(205, 168, 134, 0.72)");
    grad.addColorStop(1, "rgba(182, 146, 118, 0.12)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4.6 - t * 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(
      startX + len * 0.35,
      startY - 12 + Math.sin(i) * 18,
      startX + len * 0.72,
      startY + droop * 0.7,
      startX + len,
      startY + droop
    );
    ctx.stroke();
  }

  // Soft fleshy mottled hood & eye peeking out from shell aperture (right side)
  const hoodGrad = ctx.createLinearGradient(cx + 60, cy - 30, cx + 185, cy + 115);
  hoodGrad.addColorStop(0, "rgba(176, 108, 72, 0.96)");
  hoodGrad.addColorStop(0.6, "rgba(218, 168, 126, 0.94)");
  hoodGrad.addColorStop(1, "rgba(196, 138, 98, 0.90)");
  ctx.fillStyle = hoodGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 55, cy - 45);
  ctx.bezierCurveTo(cx + 150, cy - 38, cx + 215, cy + 20, cx + 188, cy + 72);
  ctx.bezierCurveTo(cx + 165, cy + 125, cx + 105, cy + 168, cx + 52, cy + 148);
  ctx.closePath();
  ctx.fill();

  // Characteristic pinhole eye
  ctx.fillStyle = "#f2e7d2";
  ctx.beginPath();
  ctx.arc(cx + 128, cy + 52, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181414";
  ctx.beginPath();
  ctx.arc(cx + 130, cy + 52, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Logarithmic Fibonacci Spiral Shell
  ctx.save();
  ctx.beginPath();
  const a = 24;
  const b = 0.275;
  const steps = 160;
  const thetaMax = Math.PI * 2.55;
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * thetaMax - 0.65;
    const r = a * Math.exp(b * (th + 0.65));
    const px = cx + Math.cos(th) * r;
    const py = cy + Math.sin(th) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  // Pearlescent mother-of-pearl shell body fill
  const shellGrad = ctx.createRadialGradient(cx - 25, cy - 35, 18, cx, cy, 245);
  shellGrad.addColorStop(0, "#fff8eb");
  shellGrad.addColorStop(0.45, "#f0dfc4");
  shellGrad.addColorStop(0.78, "#d4b58f");
  shellGrad.addColorStop(1, "#9a7652");
  ctx.fillStyle = shellGrad;
  ctx.fill();

  // Clip inside shell to paint curved chestnut tiger-stripes & translucent chamber septa!
  ctx.clip();

  for (let s = 0; s < 34; s++) {
    const th = (s / 33) * (Math.PI * 2.15) - 0.4;
    const rOuter = 260;
    const x1 = cx + Math.cos(th) * 20;
    const y1 = cy + Math.sin(th) * 20;
    const x2 = cx + Math.cos(th + 0.28) * rOuter;
    const y2 = cy + Math.sin(th + 0.28) * rOuter;
    const cpx = cx + Math.cos(th + 0.42) * (rOuter * 0.55);
    const cpy = cy + Math.sin(th + 0.42) * (rOuter * 0.55);

    const stripeGrad = ctx.createLinearGradient(x1, y1, x2, y2);
    stripeGrad.addColorStop(0, "rgba(112, 54, 30, 0.82)");
    stripeGrad.addColorStop(0.55, "rgba(154, 82, 46, 0.72)");
    stripeGrad.addColorStop(1, "rgba(176, 108, 62, 0.15)");
    ctx.strokeStyle = stripeGrad;
    ctx.lineWidth = s % 2 === 0 ? 11 : 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cpx, cpy, x2, y2);
    ctx.stroke();
  }

  // Golden-pearl inner spiral coil lines & umbilicus
  ctx.strokeStyle = "rgba(86, 48, 28, 0.65)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const th = (i / 140) * (Math.PI * 2.2) - 0.65;
    const r = a * Math.exp(b * (th + 0.65)) * 0.58;
    const px = cx + Math.cos(th) * r;
    const py = cy + Math.sin(th) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  // Outer shell rim pearl highlight
  ctx.strokeStyle = "rgba(255, 240, 212, 0.78)";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * thetaMax - 0.65;
    const r = a * Math.exp(b * (th + 0.65));
    const px = cx + Math.cos(th) * r;
    const py = cy + Math.sin(th) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/* ============================================================================
   5. VAMPIRE SQUID (Vampyroteuthis infernalis) — 768×768 Abyssal Vent Plate
   ============================================================================ */
function paintVampireSquid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.44;

  // Paddle-shaped ear fins high on the velvet dome
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + dir * 82, cy - 122);
    const finGrad = ctx.createLinearGradient(0, 0, dir * 185, -45);
    finGrad.addColorStop(0, "rgba(128, 36, 52, 0.94)");
    finGrad.addColorStop(0.65, "rgba(92, 24, 42, 0.85)");
    finGrad.addColorStop(1, "rgba(68, 22, 40, 0.35)");
    ctx.fillStyle = finGrad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(dir * 65, -72, dir * 165, -62, dir * 188, -14);
    ctx.bezierCurveTo(dir * 165, 38, dir * 68, 44, 0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 128, 92, 0.48)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Glowing fin-base bioluminescent photophore organ
    const pGlow = ctx.createRadialGradient(dir * 18, 2, 2, dir * 18, 2, 26);
    pGlow.addColorStop(0, "rgba(165, 248, 255, 0.98)");
    pGlow.addColorStop(0.45, "rgba(76, 198, 238, 0.55)");
    pGlow.addColorStop(1, "rgba(76, 198, 238, 0.0)");
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(dir * 18, 2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Deep velvety burgundy-obsidian dome & wide flared webbed cloak of 8 arms
  const cloakGrad = ctx.createRadialGradient(cx, cy - 85, 24, cx, cy + 65, 310);
  cloakGrad.addColorStop(0, "rgba(156, 48, 58, 0.96)");
  cloakGrad.addColorStop(0.38, "rgba(104, 28, 44, 0.94)");
  cloakGrad.addColorStop(0.72, "rgba(64, 18, 36, 0.90)");
  cloakGrad.addColorStop(1, "rgba(38, 12, 28, 0.72)");

  const armTips: [number, number][] = [
    [cx - 285, cy + 215],
    [cx - 205, cy + 286],
    [cx - 108, cy + 318],
    [cx - 22, cy + 332],
    [cx + 68, cy + 328],
    [cx + 158, cy + 298],
    [cx + 235, cy + 252],
    [cx + 285, cy + 198],
  ];

  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 104, cy - 85);
  ctx.bezierCurveTo(cx - 110, cy - 235, cx + 110, cy - 235, cx + 104, cy - 85);
  ctx.bezierCurveTo(cx + 152, cy + 25, cx + 235, cy + 112, armTips[7][0], armTips[7][1]);
  for (let i = armTips.length - 1; i > 0; i--) {
    const [x0, y0] = armTips[i];
    const [x1, y1] = armTips[i - 1];
    ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 38, x1, y1);
  }
  ctx.bezierCurveTo(cx - 235, cy + 112, cx - 152, cy + 25, cx - 104, cy - 85);
  ctx.closePath();
  ctx.fill();

  // Warm hydrothermal amber rim along mantle & cloak ribs + glowing sapphire arm tips
  for (let i = 0; i < armTips.length; i++) {
    const [tx, ty] = armTips[i];
    const startX = cx + ((i / (armTips.length - 1)) - 0.5) * 140;
    const startY = cy + 22;

    ctx.strokeStyle = "rgba(186, 78, 72, 0.56)";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo((startX + tx) * 0.5, (startY + ty) * 0.5 + 12, tx, ty);
    ctx.stroke();

    // Pale fleshy sensory cirri barbs along inner arms
    ctx.fillStyle = "rgba(235, 198, 178, 0.52)";
    for (let b = 2; b <= 6; b++) {
      const f = b / 7;
      const bx = startX + (tx - startX) * f;
      const by = startY + (ty - startY) * f;
      ctx.beginPath();
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Electric-cyan bioluminescent arm-tip photophore!
    const tipGlow = ctx.createRadialGradient(tx, ty, 2, tx, ty, 30);
    tipGlow.addColorStop(0, "rgba(195, 252, 255, 1.0)");
    tipGlow.addColorStop(0.38, "rgba(86, 214, 245, 0.72)");
    tipGlow.addColorStop(1, "rgba(62, 180, 232, 0.0)");
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(tx, ty, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Piercing sapphire-blue deep-sea eyes (distinctive trademark of Vampyroteuthis)
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 56;
    const ey = cy - 42;
    const eHalo = ctx.createRadialGradient(ex, ey, 4, ex, ey, 34);
    eHalo.addColorStop(0, "rgba(130, 224, 255, 0.95)");
    eHalo.addColorStop(0.5, "rgba(62, 152, 232, 0.45)");
    eHalo.addColorStop(1, "rgba(62, 152, 232, 0.0)");
    ctx.fillStyle = eHalo;
    ctx.beginPath();
    ctx.arc(ex, ey, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#195c8c";
    ctx.beginPath();
    ctx.arc(ex, ey, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#081220";
    ctx.beginPath();
    ctx.arc(ex, ey, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e6faff";
    ctx.beginPath();
    ctx.arc(ex - 4, ey - 4, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function getSpeciesTexture(species: AnatomicalSpeciesId): THREE.CanvasTexture {
  const existing = textureCache.get(species);
  if (existing) return existing;

  const isWide = species === "leafySeadragon" || species === "glassSquid";
  const canvas = document.createElement("canvas");
  canvas.width = isWide ? 1024 : 768;
  canvas.height = isWide ? 512 : 768;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    switch (species) {
      case "leafySeadragon":
        paintLeafySeadragon(ctx, canvas.width, canvas.height);
        break;
      case "glassSquid":
        paintGlassSquid(ctx, canvas.width, canvas.height);
        break;
      case "dumboOctopus":
        paintDumboOctopus(ctx, canvas.width, canvas.height);
        break;
      case "nautilus":
        paintNautilus(ctx, canvas.width, canvas.height);
        break;
      case "vampireSquid":
        paintVampireSquid(ctx, canvas.width, canvas.height);
        break;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textureCache.set(species, tex);
  return tex;
}

export function createAnatomicalCreature25D(options: {
  species: AnatomicalSpeciesId;
  width: number;
  height: number;
  opacity?: number;
  fogColor?: string;
  fogAmount?: number;
  glowColor?: string;
  glowStrength?: number;
  spotlightReveal?: boolean;
  phase?: number;
}): AnatomicalCreatureInstance {
  const {
    species,
    width,
    height,
    opacity = 0.88,
    fogColor = "#0a1d2e",
    fogAmount = 0.16,
    glowColor = "#7ce4f2",
    glowStrength = 0.22,
    spotlightReveal = false,
    phase = Math.random() * Math.PI * 2,
  } = options;

  const tex = getSpeciesTexture(species);
  const geo = new THREE.PlaneGeometry(width, height, 32, 16);

  const modeInt =
    species === "leafySeadragon"
      ? 0
      : species === "glassSquid"
        ? 1
        : species === "dumboOctopus"
          ? 2
          : species === "nautilus"
            ? 3
            : 4;

  const uniforms = {
    uMap: { value: tex },
    uTime: { value: 0 },
    uOpacity: { value: opacity },
    uFogColor: { value: new THREE.Color(fogColor) },
    uFogAmount: { value: fogAmount },
    uGlowColor: { value: new THREE.Color(glowColor) },
    uGlowStrength: { value: glowStrength },
    uPointerWorld: { value: new THREE.Vector3(999, 999, 0) },
    uSpotlightMode: { value: spotlightReveal ? 1.0 : 0.0 },
    uPhase: { value: phase },
    uMode: { value: modeInt },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      uniform float uMode;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWaveShade;

      void main() {
        vUv = uv;
        vec3 p = position;
        float shade = 0.0;

        if (uMode < 0.5) {
          // 0: Leafy Seadragon — head at uv.x ~ 0.82 stays stable, tail & dermal leaves ripple softly
          float tailMask = smoothstep(0.84, 0.06, uv.x);
          float frondMask = smoothstep(0.22, 0.5, abs(uv.y - 0.5));
          float wave = sin(uTime * 1.9 - uv.x * 6.2 + uPhase);
          p.z += wave * 0.24 * tailMask + sin(uTime * 2.8 + uv.x * 9.0 + uv.y * 5.0 + uPhase) * 0.10 * frondMask;
          p.y += cos(uTime * 1.6 - uv.x * 4.5 + uPhase) * 0.09 * tailMask;
          shade = wave * 0.14 * tailMask;
        } else if (uMode < 1.5) {
          // 1: Glass Squid — mantle breathes rhythmically (right), trailing arms undulate (left)
          float armMask = smoothstep(0.50, 0.05, uv.x);
          float mantleMask = smoothstep(0.42, 0.85, uv.x);
          float breathe = sin(uTime * 2.1 + uPhase);
          p.y *= 1.0 + breathe * 0.055 * mantleMask;
          float wave = sin(uTime * 2.6 + uv.x * 7.5 + uPhase);
          p.z += wave * 0.22 * armMask;
          p.y += sin(uTime * 2.2 + uv.x * 6.0 + uPhase) * 0.14 * armMask;
          shade = breathe * 0.12;
        } else if (uMode < 2.5) {
          // 2: Dumbo Octopus — ear fins (upper left/right) flap gracefully + skirt undulates
          float earRegion = smoothstep(0.16, 0.46, abs(uv.x - 0.5)) * smoothstep(0.45, 0.72, uv.y);
          float flap = sin(uTime * 2.4 + uPhase - abs(uv.x - 0.5) * 2.6);
          p.z += flap * 0.36 * earRegion;
          p.y += cos(uTime * 2.4 + uPhase) * 0.18 * earRegion;
          float skirt = smoothstep(0.42, 0.08, uv.y);
          p.z += sin(uTime * 1.9 + uv.x * 7.0 + uPhase) * 0.16 * skirt;
          shade = flap * 0.15 * earRegion;
        } else if (uMode < 3.5) {
          // 3: Chambered Nautilus — shell stays solid, right-side cirri tentacles wave gently
          float cirriMask = smoothstep(0.56, 0.94, uv.x) * smoothstep(0.58, 0.12, uv.y);
          float wave = sin(uTime * 2.2 - uv.x * 8.0 + uv.y * 5.0 + uPhase);
          p.z += wave * 0.18 * cirriMask;
          p.y += sin(uTime * 1.5 - uv.x * 5.5 + uPhase) * 0.08 * cirriMask;
          shade = wave * 0.08;
        } else {
          // 4: Vampire Squid — webbed cloak billows in/out + ear fins sweep smoothly
          float cloak = smoothstep(0.56, 0.05, uv.y);
          float billow = sin(uTime * 1.55 + uPhase - (1.0 - uv.y) * 2.6);
          p.z += billow * 0.34 * cloak * (0.4 + 0.6 * abs(uv.x - 0.5) * 2.0);
          p.x *= 1.0 + billow * 0.075 * cloak;
          float earMask = smoothstep(0.16, 0.45, abs(uv.x - 0.5)) * smoothstep(0.58, 0.85, uv.y);
          p.z += sin(uTime * 2.2 + uPhase) * 0.25 * earMask;
          shade = billow * 0.14;
        }

        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vWaveShade = shade;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uFogColor;
      uniform float uFogAmount;
      uniform vec3 uGlowColor;
      uniform float uGlowStrength;
      uniform vec3 uPointerWorld;
      uniform float uSpotlightMode;
      uniform float uPhase;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWaveShade;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.025) discard;

        // Subtle 3D shading across the flexing membrane
        vec3 col = tex.rgb * (1.0 + vWaveShade);

        // Bioluminescent shimmer on bright highlights
        float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        float pulse = 0.72 + 0.28 * sin(uTime * 2.4 + uPhase + vUv.x * 4.0);
        col += uGlowColor * smoothstep(0.58, 0.96, luma) * uGlowStrength * pulse;

        // Blend into underwater depth mist
        col = mix(col, uFogColor, clamp(uFogAmount, 0.0, 0.75));

        float alpha = tex.a * uOpacity;

        // Interactive abyssal submersible spotlight reveal (Chambered Nautilus on /projects/bai-6)
        if (uSpotlightMode > 0.5) {
          float distXY = length(vWorldPos.xy - uPointerWorld.xy);
          float beam = 1.0 - smoothstep(1.5, 7.4, distXY);
          // Ambient pearlescent whisper in abyssal darkness, then blazing tiger-stripe reveal under spotlight!
          float reveal = mix(0.42, 1.0, beam);
          col = mix(col * 0.58, tex.rgb * 1.22 + vec3(0.20, 0.15, 0.08) * beam, beam);
          alpha *= reveal;
        }

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  return {
    mesh,
    uniforms,
    update(time: number, pointerWorld: THREE.Vector3 | null, fogCol?: THREE.Color) {
      uniforms.uTime.value = time;
      if (fogCol) {
        uniforms.uFogColor.value.lerp(fogCol, 0.05);
      }
      if (pointerWorld) {
        uniforms.uPointerWorld.value.lerp(pointerWorld, 0.14);
      } else {
        // Gentle autonomous sonar sweep when cursor isn't active so Nautilus still occasionally reveals its pearlescent shell
        const sweepX = Math.sin(time * 0.45) * 9.5;
        const sweepY = Math.cos(time * 0.32) * 3.8;
        uniforms.uPointerWorld.value.lerp(
          new THREE.Vector3(sweepX, sweepY, mesh.position.z),
          0.04
        );
      }
    },
    setOpacity(alpha: number) {
      const clamped = THREE.MathUtils.clamp(alpha, 0, 1);
      uniforms.uOpacity.value = clamped;
      mesh.visible = clamped > 0.015;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
