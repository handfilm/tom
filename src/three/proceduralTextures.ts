import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createEyeIrisTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;

  // Bright glossy sclera
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 256);

  // Vivid emerald-lime iris gradient matching reference Tom
  const irisGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 108);
  irisGrad.addColorStop(0, '#D9F99D');
  irisGrad.addColorStop(0.42, '#4ADE80');
  irisGrad.addColorStop(0.78, '#16A34A');
  irisGrad.addColorStop(1, '#052E16');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.fill();

  // Radial iris striations
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 48; i++) {
    ctx.rotate((Math.PI * 2) / 48);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(236,253,245,0.28)' : 'rgba(5,46,22,0.22)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(46, 0);
    ctx.lineTo(102, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Deep pupil
  ctx.fillStyle = '#070B12';
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Pixar catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - 30, cy - 32, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 28, cy + 28, 9.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSmileShirtTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 0, 256, 256);

  // Cream collar trim band at top
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(0, 0, 256, 20);

  // Cream/White outlined wink-smile badge matching Screenshot 1, 3, 6
  ctx.strokeStyle = '#FEF2F2';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 132, 54, 0, Math.PI * 2);
  ctx.stroke();

  // Wink eye & open eye
  ctx.fillStyle = '#FEF2F2';
  ctx.beginPath();
  ctx.arc(110, 118, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FEF2F2';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(146, 120, 10, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Big smile arc
  ctx.beginPath();
  ctx.arc(128, 134, 28, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createForeheadFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // Richer warm charcoal-grey tabby shading matching reference screenshots
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#787E87');
  grad.addColorStop(0.5, '#666D77');
  grad.addColorStop(1, '#505660');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 750; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.12)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3.5, y + 7);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTileFloorTexture(
  colorA: string,
  colorB: string,
  repeats = 6,
  maxAnisotropy = 4,
  groutColor = 'rgba(255,255,255,0.28)'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = colorB;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = groutColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeats, repeats);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDrumBuntingTexture(
  bodyColor: string,
  triColorA: string,
  triColorB: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = bodyColor;
  ctx.fillRect(0, 0, 512, 128);

  const count = 16;
  const w = 512 / count;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? triColorA : triColorB;
    ctx.beginPath();
    ctx.moveTo(i * w, 0);
    ctx.lineTo((i + 1) * w, 0);
    ctx.lineTo(i * w + w / 2, 56);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createKitchenWindowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(0.7, '#BAE6FD');
  sky.addColorStop(1, '#4ADE80');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  // Fluffy cloud
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(65, 62, 22, 0, Math.PI * 2);
  ctx.arc(92, 56, 26, 0, Math.PI * 2);
  ctx.arc(118, 64, 20, 0, Math.PI * 2);
  ctx.fill();

  // Green tree on right
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(195, 118, 48, 0, Math.PI * 2);
  ctx.arc(225, 138, 36, 0, Math.PI * 2);
  ctx.fill();

  // Cozy neighbor house with red roof on left
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(28, 170, 90, 62);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(18, 172);
  ctx.lineTo(73, 132);
  ctx.lineTo(128, 172);
  ctx.closePath();
  ctx.fill();

  // Lawn
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(0, 218, 256, 38);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createXrayTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 128, 128);

  // Blue ribs
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(64, 110);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const y = 26 + i * 16;
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.quadraticCurveTo(64, y - 6, 96, y);
    ctx.stroke();
  }

  // Glowing red stomach
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.ellipse(72, 78, 15, 22, 0.35, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCheckerTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const sz = 32;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#FFFFFF' : '#0F172A';
      ctx.fillRect(x * sz, y * sz, sz, sz);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBlueTowelTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#60A5FA';
  for (let i = 0; i < 128; i += 24) {
    ctx.fillRect(i, 0, 12, 128);
    ctx.fillRect(0, i, 128, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTextSpriteTexture(
  text: string,
  bgColor: string,
  textColor = '#FFFFFF'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  if (bgColor !== 'transparent') {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = textColor;
  ctx.font = 'bold 64px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
