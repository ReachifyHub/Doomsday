import * as THREE from 'three';

/**
 * Procedural Franco-Belgian / dark-history comic illustration texture generators.
 * Produces crisp hand-inked linework, cross-hatched shadows, expressive eyes,
 * sculpted brows, facial hair, scars, armor engravings, and tailored fabric weaves
 * so every 3D character matches the viral reference-video graphic-novel aesthetic.
 */

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, anisotropy = 4): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawHatchBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  step = 11,
  angle = 0.72,
  alpha = 0.24,
  lineWidth = 2.2,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = `rgba(18, 16, 16, ${alpha})`;
  ctx.lineWidth = lineWidth;
  const diag = w + h;
  const dx = Math.cos(angle) * diag;
  const dy = Math.sin(angle) * diag;
  for (let i = -diag; i < diag * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(x + i, y - 40);
    ctx.lineTo(x + i + dx * 0.45, y - 40 + dy * 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

export interface ComicFaceSpec {
  skin: string;
  shade: string;
  hair: string;
  eyeColor: string;
  browThickness?: number;
  expression?: 'smirk' | 'grim' | 'stern' | 'shock' | 'warm' | 'serene';
  beard?: 'none' | 'goatee' | 'full_thor' | 'stubble';
  scar?: boolean;
  lipstick?: boolean;
  rocky?: boolean;
  templesSilver?: boolean;
  freckles?: boolean;
  underEyeBags?: boolean;
}

/**
 * Generates a high-detail 512x640 illustrated comic face map designed to sit
 * cleanly on the sculpted elongated front face of each character's head.
 */
export function createComicFaceTexture(spec: ComicFaceSpec, anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);

  // Base warm skin / rocky stone fill with soft painted volumetric studio shading
  const skinGrad = ctx.createRadialGradient(256, 250, 40, 256, 320, 340);
  skinGrad.addColorStop(0, spec.skin);
  skinGrad.addColorStop(0.72, spec.skin);
  skinGrad.addColorStop(1, spec.shade);
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 512, 640);

  // Soft warm cheekbone / nose-tip tonal warmth (clean, never muddy!)
  if (!spec.rocky) {
    ctx.save();
    for (const [bx, by] of [[148, 345], [364, 345], [256, 378]]) {
      const blush = ctx.createRadialGradient(bx, by, 4, bx, by, 68);
      blush.addColorStop(0, 'rgba(196, 108, 86, 0.16)');
      blush.addColorStop(1, 'rgba(196, 108, 86, 0)');
      ctx.fillStyle = blush;
      ctx.fillRect(bx - 70, by - 70, 140, 140);
    }
    ctx.restore();
  }

  // Ultra-subtle delicate ink hatching strictly along outer jaw/under-chin rim
  drawHatchBlock(ctx, 0, 180, 42, 340, 10, 0.78, 0.12, 1.4);
  drawHatchBlock(ctx, 470, 180, 42, 340, 10, -0.78, 0.12, 1.4);
  drawHatchBlock(ctx, 160, 560, 192, 72, 10, 0.5, 0.12, 1.4);

  if (spec.rocky) {
    // Bold Jack Kirby / First Steps Thing stone-plate cracks & craggy brow!
    ctx.strokeStyle = '#331e10';
    ctx.lineWidth = 7;
    const cracks = [
      [[0, 168], [105, 198], [148, 286], [88, 392], [0, 425]],
      [[512, 152], [398, 192], [364, 304], [420, 412], [512, 438]],
      [[148, 286], [224, 326], [296, 322], [364, 304]],
      [[192, 32], [254, 128], [322, 42]],
      [[112, 108], [210, 148], [318, 138], [412, 98]],
      [[185, 510], [256, 474], [332, 516]],
    ];
    for (const poly of cracks) {
      ctx.beginPath();
      poly.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    }
    // Deep recessed stony brow ridge plate
    ctx.fillStyle = '#995729';
    ctx.fillRect(48, 178, 416, 46);
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 178, 416, 46);
  }

  // Fuller stylized hairline sweep + sideburns so faces NEVER look receding/bald
  if (!spec.rocky) {
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(512, 0);
    ctx.lineTo(512, 260);
    ctx.lineTo(476, 255); // right sideburn
    ctx.lineTo(466, 172);
    ctx.quadraticCurveTo(400, 134, 318, 154);
    ctx.quadraticCurveTo(256, 126, 188, 158);
    ctx.quadraticCurveTo(106, 132, 46, 172);
    ctx.lineTo(36, 255); // left sideburn
    ctx.lineTo(0, 260);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Signature Reed Richards silver-white temples
    if (spec.templesSilver) {
      ctx.fillStyle = '#edf0f4';
      ctx.beginPath();
      ctx.ellipse(30, 198, 28, 56, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(482, 198, 28, 56, -0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hand-inked hair strand waves & highlight flicks
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 4;
    for (let x = 58; x < 460; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.quadraticCurveTo(x + 22, 74, x - 4, 138);
      ctx.stroke();
    }
  }

  // Forehead expression creases
  ctx.strokeStyle = 'rgba(25, 19, 16, 0.45)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(165, 162);
  ctx.quadraticCurveTo(256, spec.expression === 'shock' ? 148 : 172, 347, 162);
  ctx.stroke();
  if (spec.expression === 'grim' || spec.expression === 'shock' || spec.expression === 'stern') {
    ctx.beginPath();
    ctx.moveTo(192, 186);
    ctx.quadraticCurveTo(256, 178, 320, 186);
    ctx.stroke();
  }

  // Expressive arched eyebrows
  const browTilt =
    spec.expression === 'grim' || spec.expression === 'stern'
      ? 16
      : spec.expression === 'shock'
        ? -14
        : spec.expression === 'smirk'
          ? 8
          : 2;
  ctx.strokeStyle = spec.rocky ? '#2b1a10' : spec.hair;
  ctx.lineWidth = spec.browThickness ?? 15;
  ctx.lineCap = 'round';

  // Left brow
  ctx.beginPath();
  ctx.moveTo(104, 240 - browTilt * 0.4);
  ctx.quadraticCurveTo(162, 210 - (spec.expression === 'smirk' ? 12 : 0), 220, 232 + browTilt);
  ctx.stroke();
  // Right brow
  ctx.beginPath();
  ctx.moveTo(408, 240 - browTilt * 0.4);
  ctx.quadraticCurveTo(350, 212 + (spec.expression === 'smirk' ? 6 : 0), 292, 232 + browTilt);
  ctx.stroke();

  // Detailed layered almond comic eyes with limbal ring & dual catchlights
  const drawEye = (cx: number, cy: number, flip: number) => {
    const wide = spec.expression === 'shock' ? 1.24 : 1.0;
    const h = 25 * wide;
    // Soft warm lid shading above eye socket
    const lidGrad = ctx.createRadialGradient(cx, cy - 8, 6, cx, cy - 8, 56);
    lidGrad.addColorStop(0, 'rgba(38, 22, 16, 0.16)');
    lidGrad.addColorStop(1, 'rgba(38, 22, 16, 0)');
    ctx.fillStyle = lidGrad;
    ctx.fillRect(cx - 58, cy - 48, 116, 80);

    // Sclera white almond shape with subtle top-shadow gradient
    const scleraGrad = ctx.createLinearGradient(cx, cy - h, cx, cy + h);
    scleraGrad.addColorStop(0, '#ddd6cb');
    scleraGrad.addColorStop(0.32, '#fbf8f2');
    scleraGrad.addColorStop(1, '#f3ede3');
    ctx.fillStyle = scleraGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy + 3);
    ctx.quadraticCurveTo(cx, cy - h * 1.22, cx + 48, cy + 3);
    ctx.quadraticCurveTo(cx, cy + h * 0.92, cx - 48, cy + 3);
    ctx.closePath();
    ctx.fill();

    // Iris with limbal ring + lower glow + pupil + dual crisp specular catchlights
    ctx.save();
    ctx.clip();
    const irisR = spec.expression === 'shock' ? 14 : 20;
    const irisGrad = ctx.createRadialGradient(cx, cy + 4, 2, cx, cy + 1, irisR);
    irisGrad.addColorStop(0, spec.eyeColor);
    irisGrad.addColorStop(0.76, spec.eyeColor);
    irisGrad.addColorStop(1, '#121216');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(cx, cy + 1, irisR, 0, Math.PI * 2);
    ctx.fill();
    // Subtle lower iris bounce highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(cx + flip * 2, cy + 8, irisR * 0.45, 0, Math.PI);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#0c0d10';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, irisR * 0.46, 0, Math.PI * 2);
    ctx.fill();
    // Dual catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 6, cy + 5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Clean crisp upper lash ink line & subtle lower line
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - 49, cy + 4);
    ctx.quadraticCurveTo(cx, cy - h * 1.24, cx + 49, cy + 4);
    ctx.stroke();

    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy + 8);
    ctx.quadraticCurveTo(cx, cy + h * 0.98, cx + 42, cy + 8);
    ctx.stroke();

    // Upper lid fold
    ctx.strokeStyle = 'rgba(20, 16, 14, 0.58)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy - h * 0.85);
    ctx.quadraticCurveTo(cx, cy - h * 1.55, cx + 40, cy - h * 0.85);
    ctx.stroke();

    // Under-eye fatigue crease lines (matches Mr. Smirk intensity!)
    if (spec.underEyeBags) {
      ctx.strokeStyle = 'rgba(25, 18, 16, 0.48)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy + 32);
      ctx.quadraticCurveTo(cx, cy + 44, cx + 34, cy + 32);
      ctx.stroke();
    }
  };
  drawEye(162, 278, 1);
  drawEye(350, 278, -1);

  // Soft painted nose bridge contour & clean nostrils
  const noseSideGrad = ctx.createLinearGradient(246, 280, 294, 280);
  noseSideGrad.addColorStop(0, 'rgba(32, 20, 14, 0.16)');
  noseSideGrad.addColorStop(1, 'rgba(32, 20, 14, 0)');
  ctx.fillStyle = noseSideGrad;
  ctx.fillRect(246, 280, 48, 108);

  ctx.strokeStyle = 'rgba(24, 18, 16, 0.85)';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(240, 268);
  ctx.lineTo(234, 386);
  ctx.quadraticCurveTo(256, 404, 282, 388);
  ctx.stroke();
  // Nostrils
  ctx.fillStyle = '#1a1412';
  ctx.beginPath();
  ctx.ellipse(234, 392, 8.5, 4.5, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(278, 392, 8.5, 4.5, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Cheekbone laugh/tension lines
  ctx.strokeStyle = 'rgba(28, 20, 16, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(192, 378);
  ctx.quadraticCurveTo(156, 422, 160, 468);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(320, 378);
  ctx.quadraticCurveTo(356, 422, 352, 468);
  ctx.stroke();

  if (spec.freckles) {
    ctx.fillStyle = 'rgba(130, 74, 48, 0.45)';
    for (const [fx, fy] of [
      [148, 342],
      [168, 352],
      [188, 338],
      [324, 340],
      [348, 354],
      [364, 340],
    ]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Facial hair (RDJ sculpted tapered Tony/Doom goatee, Reed trimmed beard, Thor rugged full beard)
  if (spec.beard === 'goatee') {
    ctx.fillStyle = spec.hair;
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 2.6;
    // Sleek angled Tony Stark mustache arching down around lip corners
    ctx.beginPath();
    ctx.moveTo(182, 456);
    ctx.quadraticCurveTo(256, 416, 330, 456);
    ctx.lineTo(318, 464);
    ctx.quadraticCurveTo(256, 434, 194, 464);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tapered chin soul patch + sculpted goatee
    ctx.beginPath();
    ctx.moveTo(222, 502);
    ctx.quadraticCurveTo(256, 512, 290, 502);
    ctx.lineTo(278, 566);
    ctx.quadraticCurveTo(256, 580, 234, 566);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.beard === 'full_thor') {
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.moveTo(64, 385);
    ctx.quadraticCurveTo(78, 540, 256, 610);
    ctx.quadraticCurveTo(434, 540, 448, 385);
    ctx.lineTo(418, 385);
    ctx.quadraticCurveTo(380, 445, 318, 440);
    ctx.quadraticCurveTo(256, 424, 194, 440);
    ctx.quadraticCurveTo(132, 445, 94, 385);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a120d';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Hair texture lines in beard
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.16)';
    ctx.lineWidth = 3;
    for (let x = 110; x < 405; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 450);
      ctx.lineTo(x + (256 - x) * 0.15, 565);
      ctx.stroke();
    }
  } else if (spec.beard === 'stubble') {
    drawHatchBlock(ctx, 98, 418, 316, 175, 9, 0.35, 0.32, 1.8);
    drawHatchBlock(ctx, 118, 435, 276, 145, 11, -0.4, 0.22, 1.5);
  }

  // Expressive mouth / smirk / grimacing teeth!
  const my = 472;
  if (spec.lipstick) {
    ctx.fillStyle = '#a82c2a';
    ctx.beginPath();
    ctx.moveTo(204, my);
    ctx.quadraticCurveTo(256, my - 18, 308, my);
    ctx.quadraticCurveTo(256, my + 24, 204, my);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#141214';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (spec.expression === 'smirk') {
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(192, my + 6);
    ctx.quadraticCurveTo(260, my + 12, 326, my - 16);
    ctx.stroke();
    // Cheek smirk dimple
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(328, my - 26);
    ctx.lineTo(334, my - 8);
    ctx.stroke();
  } else if (spec.expression === 'shock' || spec.expression === 'grim') {
    // Crisp Mr. Smirk clenched comic teeth (clean ivory smile-grimace with delicate dividers)
    ctx.fillStyle = '#fcf8ef';
    ctx.beginPath();
    ctx.moveTo(192, my - 2);
    ctx.quadraticCurveTo(256, my - 22, 320, my - 2);
    ctx.quadraticCurveTo(256, my + 24, 192, my - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Delicate clean teeth dividers
    ctx.strokeStyle = 'rgba(18, 18, 22, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(198, my + 1);
    ctx.lineTo(314, my + 1);
    for (let tx = 220; tx < 302; tx += 22) {
      ctx.moveTo(tx, my - 11);
      ctx.lineTo(tx, my + 12);
    }
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(202, my + 2);
    ctx.quadraticCurveTo(256, spec.expression === 'warm' ? my + 16 : my - 4, 310, my + 2);
    ctx.stroke();
  }

  // Chin cleft ink line (just like Mr. Smirk!)
  ctx.strokeStyle = 'rgba(22, 18, 16, 0.55)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(234, 524);
  ctx.quadraticCurveTo(256, 532, 278, 524);
  ctx.stroke();

  // Jagged organic blast burn scar arcing over right temple/cheek/eye when unmasked
  if (spec.scar) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Subtle dark crimson scorch halo
    ctx.strokeStyle = 'rgba(115, 28, 20, 0.42)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(316, 152);
    ctx.lineTo(334, 210);
    ctx.lineTo(356, 268);
    ctx.lineTo(342, 342);
    ctx.lineTo(362, 412);
    ctx.stroke();

    // Sharp inked scar seam
    ctx.strokeStyle = '#47120e';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Branching healed tissue hash lines
    ctx.strokeStyle = 'rgba(180, 68, 50, 0.85)';
    ctx.lineWidth = 2.6;
    for (const [x1, y1, x2, y2] of [
      [314, 198, 352, 204],
      [334, 240, 376, 232],
      [336, 306, 374, 314],
      [326, 354, 366, 348],
      [340, 392, 382, 404],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return finalizeTexture(canvas, anisotropy);
}

/**
 * Generates Doctor Doom's chiseled riveted metallic mask texture (with subtle
 * engraved Latverian border runes matching Avengers: Doomsday prop styling).
 */
export function createDoomMaskTexture(gold = false, anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  if (gold) {
    grad.addColorStop(0, '#a6833c');
    grad.addColorStop(0.45, '#f2dfa8');
    grad.addColorStop(0.55, '#fff0c4');
    grad.addColorStop(1, '#9c7834');
  } else {
    grad.addColorStop(0, '#5a626b');
    grad.addColorStop(0.45, '#b6bec7');
    grad.addColorStop(0.55, '#ced5dd');
    grad.addColorStop(1, '#4c545c');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  // Diagonal comic steel cross-hatch along cheeks
  drawHatchBlock(ctx, 0, 120, 110, 460, 10, 0.72, 0.34, 2.2);
  drawHatchBlock(ctx, 402, 120, 110, 460, 10, -0.72, 0.34, 2.2);

  // Heavy inked outer rim + Latverian border engravings
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 476, 604);
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 428, 556);

  // Chiseled menacing brow ridge V
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(64, 212);
  ctx.lineTo(256, 258);
  ctx.lineTo(448, 212);
  ctx.stroke();

  // Sharp brooding eye slits with glowing faint glint
  for (const [cx, tilt] of [
    [156, 0.16],
    [356, -0.16],
  ]) {
    ctx.save();
    ctx.translate(cx, 282);
    ctx.rotate(tilt);
    ctx.fillStyle = '#0c0d10';
    ctx.beginPath();
    ctx.moveTo(-64, -18);
    ctx.lineTo(64, -8);
    ctx.lineTo(54, 22);
    ctx.lineTo(-56, 16);
    ctx.closePath();
    ctx.fill();
    // Sharp eyes peeking inside mask slits!
    ctx.fillStyle = gold ? '#ffe9a8' : '#e0e6ed';
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sculpted angular nose bridge
  ctx.fillStyle = 'rgba(20, 22, 26, 0.25)';
  ctx.beginPath();
  ctx.moveTo(256, 258);
  ctx.lineTo(222, 405);
  ctx.lineTo(256, 418);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(256, 258);
  ctx.lineTo(220, 408);
  ctx.lineTo(292, 408);
  ctx.lineTo(256, 258);
  ctx.stroke();

  // Chiseled angled cheek plate crease lines framing the mask jaw
  ctx.strokeStyle = 'rgba(18, 18, 22, 0.65)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(58, 305);
  ctx.lineTo(126, 446);
  ctx.moveTo(454, 305);
  ctx.lineTo(386, 446);
  ctx.stroke();

  // Riveted angular mouth grille vents (classic fierce Doom frown plate)
  ctx.fillStyle = '#2d3238';
  ctx.beginPath();
  ctx.moveTo(116, 448);
  ctx.lineTo(396, 448);
  ctx.lineTo(368, 566);
  ctx.lineTo(144, 566);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 9;
  ctx.stroke();

  ctx.fillStyle = '#0d0e11';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(156 + i * 31, 466, 13, 82);
  }

  // Corner metal rivets
  for (const [rx, ry] of [
    [68, 72],
    [444, 72],
    [68, 568],
    [444, 568],
    [68, 340],
    [444, 340],
  ]) {
    ctx.fillStyle = '#1d2026';
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, anisotropy);
}

/**
 * Generates tailored retro-60s Fantastic Four knit uniform chest textures
 * (complete with bold white collar framing and crisp encircled "4" emblem).
 */
export function createFFSuitTexture(
  blueHex = '#2a6b9e',
  hasLabCoat = false,
  anisotropy = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = blueHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle sweater-knit vertical lines (First Steps movie aesthetic!)
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 3;
  for (let x = 0; x < 512; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  drawHatchBlock(ctx, 0, 340, 512, 172, 14, 0.72, 0.16, 2);

  // Bold white shoulder yoke / collar block
  ctx.fillStyle = '#f2eee4';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#121215';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.stroke();

  if (hasLabCoat) {
    // Open white Doomsday scientific over-jacket lapels framing the blue suit
    ctx.fillStyle = '#f0ece1';
    ctx.fillRect(0, 0, 138, 512);
    ctx.fillRect(374, 0, 138, 512);
    ctx.strokeStyle = '#121215';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(138, 0);
    ctx.lineTo(138, 512);
    ctx.moveTo(374, 0);
    ctx.lineTo(374, 512);
    ctx.stroke();
  }

  // Iconic encircled "4" chest badge
  ctx.fillStyle = '#f2eee4';
  ctx.beginPath();
  ctx.arc(256, 248, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#121215';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = blueHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 104px "Bricolage Grotesque", sans-serif';
  ctx.fillText('4', 256, 254);

  return finalizeTexture(canvas, anisotropy);
}

/**
 * Generates engraved Latverian Doom chestplate + tunic belt textures.
 */
export function createDoomArmorTexture(goldMode = false, anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = goldMode ? '#ece6d8' : '#737c85';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical woodcut armor shading (echoes Mr. Smirk pinstripe suit texture!)
  ctx.strokeStyle = goldMode ? 'rgba(130, 102, 46, 0.22)' : 'rgba(20, 24, 30, 0.26)';
  ctx.lineWidth = 4;
  for (let x = 24; x < 512; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Ornate engraved chestplate seams & Latverian diagonal plates
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 9;
  ctx.strokeRect(18, 18, 476, 476);

  ctx.strokeStyle = goldMode ? '#c99b3b' : '#242930';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(56, 80);
  ctx.lineTo(256, 170);
  ctx.lineTo(456, 80);
  ctx.stroke();

  // Center cloak tabard drape strip
  ctx.fillStyle = goldMode ? '#f7f4ec' : '#1b4a36';
  ctx.fillRect(198, 128, 116, 384);
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 8;
  ctx.strokeRect(198, 128, 116, 384);

  // Gold embroidered runes/trim on tabard
  ctx.strokeStyle = '#d4a342';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(222, 148);
  ctx.lineTo(222, 500);
  ctx.moveTo(290, 148);
  ctx.lineTo(290, 500);
  ctx.stroke();

  // Heavy chunky utility belt plate at waist (updated Doomsday film detail!)
  ctx.fillStyle = goldMode ? '#9c7834' : '#3d2c20';
  ctx.fillRect(0, 412, 512, 76);
  ctx.fillStyle = goldMode ? '#e6ba53' : '#9aa3ad';
  ctx.fillRect(204, 404, 104, 92);
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 9;
  ctx.strokeRect(204, 404, 104, 92);

  return finalizeTexture(canvas, anisotropy);
}

/**
 * Generates Thor's sleeveless black/gold Asgardian armor chest texture with 6 discs.
 */
export function createThorArmorTexture(anisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#20242c';
  ctx.fillRect(0, 0, 512, 512);
  drawHatchBlock(ctx, 0, 0, 512, 512, 16, 0.72, 0.18, 2);

  // Gold diagonal harness lines (Doomsday grounded black/gold palette!)
  ctx.strokeStyle = '#c99b44';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(256, 320);
  ctx.lineTo(442, 0);
  ctx.stroke();

  // 6 signature circular armor chest discs
  const pts = [
    [138, 128],
    [374, 128],
    [164, 268],
    [348, 268],
    [186, 404],
    [326, 404],
  ];
  for (const [cx, cy] of pts) {
    ctx.fillStyle = '#c9d0d8';
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = '#d4a342';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finalizeTexture(canvas, anisotropy);
}
