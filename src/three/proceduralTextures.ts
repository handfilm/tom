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

  // Transparent / deep rim for domed iris cap
  ctx.fillStyle = '#052E16';
  ctx.fillRect(0, 0, 256, 256);

  // Vivid emerald-green radial gradient matching Image 2
  const irisGrad = ctx.createRadialGradient(cx, cy, 38, cx, cy, 124);
  irisGrad.addColorStop(0, '#BEF264');
  irisGrad.addColorStop(0.32, '#4ADE80');
  irisGrad.addColorStop(0.72, '#16A34A');
  irisGrad.addColorStop(0.92, '#14532D');
  irisGrad.addColorStop(1, '#052E16');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 124, 0, Math.PI * 2);
  ctx.fill();

  // Delicate radial iris fibers
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 56; i++) {
    ctx.rotate((Math.PI * 2) / 56);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(236,253,245,0.28)' : 'rgba(5,46,22,0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(56, 0);
    ctx.lineTo(118, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp glossy black pupil (proportional to Image 2)
  ctx.fillStyle = '#070B12';
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();

  // Multi-point Pixar white specular catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - 28, cy - 30, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 28, cy + 26, 8.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeadFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  // Equirectangular head map: center u=0.5 faces +Z when mesh.rotation.y = -Math.PI/2
  const [canvas, ctx] = makeCanvas(512, 512);

  // Dark charcoal-grey to warm-grey radial shading (matching Image 2)
  const baseGrad = ctx.createRadialGradient(256, 240, 40, 256, 256, 280);
  baseGrad.addColorStop(0, '#787E87');
  baseGrad.addColorStop(0.45, '#5C616B');
  baseGrad.addColorStop(0.85, '#434750');
  baseGrad.addColorStop(1, '#34373E');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle lighter forehead & cheek highlights
  const browGlow = ctx.createRadialGradient(256, 195, 10, 256, 195, 95);
  browGlow.addColorStop(0, 'rgba(175, 180, 190, 0.42)');
  browGlow.addColorStop(1, 'rgba(175, 180, 190, 0)');
  ctx.fillStyle = browGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Soft-blended cream-grey muzzle halo around mouth/nose region
  const muzzleGrad = ctx.createRadialGradient(256, 308, 12, 256, 312, 82);
  muzzleGrad.addColorStop(0, 'rgba(229, 224, 216, 0.88)');
  muzzleGrad.addColorStop(0.55, 'rgba(195, 192, 188, 0.48)');
  muzzleGrad.addColorStop(1, 'rgba(120, 125, 134, 0)');
  ctx.fillStyle = muzzleGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Ambient occlusion shadow around eye sockets & under chin
  for (const ex of [212, 300]) {
    const eyeAo = ctx.createRadialGradient(ex, 242, 12, ex, 242, 46);
    eyeAo.addColorStop(0, 'rgba(20, 24, 32, 0.36)');
    eyeAo.addColorStop(1, 'rgba(20, 24, 32, 0)');
    ctx.fillStyle = eyeAo;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Three soft-blended dark-grey tabby stripes on forehead (Image 2)
  ctx.save();
  ctx.filter = 'blur(3.5px)';
  ctx.fillStyle = 'rgba(38, 41, 48, 0.72)';
  [
    { x: 232, y: 158, r: -0.18, h: 30 },
    { x: 256, y: 152, r: 0, h: 34 },
    { x: 280, y: 158, r: 0.18, h: 30 },
  ].forEach((s) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.r);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.5, s.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Tactile soft fur brush strokes
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.09)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 8);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBodyFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 140);
  grad.addColorStop(0, '#727780');
  grad.addColorStop(0.65, '#525760');
  grad.addColorStop(1, '#3D4149');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.09)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y + 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createInnerEarTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#D48A92');
  grad.addColorStop(0.55, '#F2B8BF');
  grad.addColorStop(1, '#8B7D82');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStrawHatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, 256, 256);

  // Woven straw basketweave pattern matching Image 2
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? '#FDE047' : '#EAB308';
    ctx.fillRect(0, y, 256, 5);
    for (let x = (y % 16 === 0 ? 0 : 10); x < 256; x += 20) {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.25)';
      ctx.fillRect(x, y, 10, 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSmileShirtTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  // Equirectangular map: u=0.5 (x=256) faces +Z when shirtTorso.rotation.y = -Math.PI/2
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#DC2626');
  grad.addColorStop(0.7, '#B91C1C');
  grad.addColorStop(1, '#991B1B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft cream collar trim
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(0, 0, 512, 18);

  // Crisp White Circular Smiley Graphic on Chest (matching Image 2!)
  const cx = 256;
  const cy = 128;
  ctx.strokeStyle = '#FEF2F2';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.stroke();

  // Left eye dot
  ctx.fillStyle = '#FEF2F2';
  ctx.beginPath();
  ctx.arc(cx - 16, cy - 12, 6, 0, Math.PI * 2);
  ctx.fill();

  // Right wink
  ctx.strokeStyle = '#FEF2F2';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx + 16, cy - 10, 9, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Happy smile curve
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 24, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(0.7, '#BAE6FD');
  sky.addColorStop(1, '#4ADE80');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(65, 62, 22, 0, Math.PI * 2);
  ctx.arc(92, 56, 26, 0, Math.PI * 2);
  ctx.arc(118, 64, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(195, 118, 48, 0, Math.PI * 2);
  ctx.arc(225, 138, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(28, 170, 90, 62);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(18, 172);
  ctx.lineTo(73, 132);
  ctx.lineTo(128, 172);
  ctx.closePath();
  ctx.fill();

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
