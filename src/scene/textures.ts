import * as THREE from 'three';

export function createStarkSolutionsDecalTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Brushed cream-steel hull panel base
  ctx.fillStyle = '#c8c4b8';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle horizontal brushed streaks + ink diagonal hatching at bottom
  ctx.fillStyle = 'rgba(20, 20, 24, 0.06)';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 1024, 2);
  }
  ctx.strokeStyle = 'rgba(18, 18, 22, 0.24)';
  ctx.lineWidth = 3;
  for (let i = -512; i < 1536; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 390);
    ctx.lineTo(i + 140, 512);
    ctx.stroke();
  }

  // Hazard stripe header bar
  ctx.fillStyle = '#d98a2b';
  ctx.fillRect(0, 0, 1024, 72);
  ctx.fillStyle = '#18181c';
  for (let i = -80; i < 1100; i += 84) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 42, 0);
    ctx.lineTo(i + 12, 72);
    ctx.lineTo(i - 30, 72);
    ctx.closePath();
    ctx.fill();
  }

  // Bold ink border
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 476);

  // Corner rivets
  const rivets = [
    [52, 108],
    [972, 108],
    [52, 462],
    [972, 462],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#403e38';
    ctx.beginPath();
    ctx.arc(rx, ry, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Bold stenciled STARK SOLUTIONS branding
  ctx.fillStyle = '#141418';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 132px "Bricolage Grotesque", Impact, sans-serif';
  ctx.fillText('STARK', 512, 212);
  ctx.fillStyle = '#b93729';
  ctx.font = '800 90px "Bricolage Grotesque", Impact, sans-serif';
  ctx.fillText('SOLUTIONS', 512, 326);

  // Serial stamp
  ctx.fillStyle = '#2d2b28';
  ctx.font = '600 32px "IBM Plex Mono", monospace';
  ctx.fillText('ESCAPE POD  •  UNIT 07  •  838-B', 512, 434);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createEarthBadgeTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  anisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  // Offset comic drop shadow
  ctx.fillStyle = '#111114';
  ctx.fillRect(16, 16, 488, 134);

  // Parchment label card
  ctx.fillStyle = '#f2ead9';
  ctx.fillRect(6, 6, 488, 134);
  ctx.strokeStyle = '#111114';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 488, 134);

  // Accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(16, 16, 28, 114);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111114';
  ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
  ctx.fillText(title, 66, 60);

  ctx.fillStyle = '#4e483d';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.fillText(subtitle, 68, 108);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 118);
  grad.addColorStop(0, 'rgba(10, 10, 14, 0.72)');
  grad.addColorStop(0.55, 'rgba(10, 10, 14, 0.34)');
  grad.addColorStop(1, 'rgba(10, 10, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle halftone comic shadow ring
  ctx.fillStyle = 'rgba(10, 10, 14, 0.25)';
  for (let y = 16; y < 240; y += 16) {
    for (let x = 16; x < 240; x += 16) {
      const d = Math.hypot(x - 128, y - 128);
      if (d > 48 && d < 108) {
        const r = (1 - (d - 48) / 60) * 3.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createTvaDialTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e8d7b3';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d160e';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0 ? '#b83c2b' : '#1d160e';
    ctx.lineWidth = i % 3 === 0 ? 8 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.fillStyle = '#1d160e';
  ctx.textAlign = 'center';
  ctx.font = '800 30px "IBM Plex Mono", monospace';
  ctx.fillText('TVA', 128, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}
