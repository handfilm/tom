import * as THREE from 'three';
import { EquippedItems, RoomId, ToothState, ToothStickerType } from '../types/game';
import {
  createContactShadowTexture,
  createEyeIrisTexture,
  createForeheadFurTexture,
  createSmileShirtTexture,
} from './proceduralTextures';

export interface ToothRig {
  index: number;
  mesh: THREE.Mesh;
  stainMesh: THREE.Mesh;
  toothMat: THREE.MeshPhysicalMaterial;
  stickers: Record<Exclude<ToothStickerType, 'none' | 'gold_tooth'>, THREE.Mesh>;
}

export interface KittenRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  leftEar: THREE.Group;
  rightEar: THREE.Group;
  leftEyebrow: THREE.Mesh;
  rightEyebrow: THREE.Mesh;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  drumstickLeft: THREE.Mesh;
  drumstickRight: THREE.Mesh;
  tailSegments: THREE.Group[];
  teeth: ToothRig[];
  // Wardrobe meshes
  wardrobe: {
    redSmileShirt: THREE.Group;
    strawHat: THREE.Group;
    crown: THREE.Group;
    sunglasses: THREE.Group;
    superheroCape: THREE.Group;
  };
  // Status overlays
  spinningStars: THREE.Group;
  icePack: THREE.Group;
  thermometer: THREE.Group;
  sorePawGlow: THREE.Mesh;
  headMaterial: THREE.MeshPhysicalMaterial;
  // Sidekick + Stool
  sidekickGroup: THREE.Group;
  sidekickBody: THREE.Group;
  stoolGroup: THREE.Group;
  stoolTopMat: THREE.MeshPhysicalMaterial;
  stoolStem: THREE.Mesh;
  stoolTop: THREE.Mesh;
  interactiveMeshes: THREE.Object3D[];
}

function makeStickerMesh(
  type: Exclude<ToothStickerType, 'none' | 'gold_tooth'>,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  if (type === 'star') {
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.032 : 0.015;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
  } else if (type === 'heart') {
    shape.moveTo(0, -0.025);
    shape.bezierCurveTo(0.032, -0.003, 0.034, 0.028, 0.016, 0.03);
    shape.bezierCurveTo(0.005, 0.031, 0, 0.018, 0, 0.014);
    shape.bezierCurveTo(0, 0.018, -0.005, 0.031, -0.016, 0.03);
    shape.bezierCurveTo(-0.034, 0.028, -0.032, -0.003, 0, -0.025);
  } else {
    shape.moveTo(0, 0.032);
    shape.lineTo(0.026, 0);
    shape.lineTo(0, -0.032);
    shape.lineTo(-0.026, 0);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  return mesh;
}

export function buildKittenAndSidekick(maxAnisotropy: number): KittenRig {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];

  const furTex = createForeheadFurTexture(maxAnisotropy);
  const irisTex = createEyeIrisTexture();
  const smileShirtTex = createSmileShirtTexture();
  const contactTex = createContactShadowTexture();

  // Warm charcoal plush grey fur matching reference Tom
  const headMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x7b828c,
    map: furTex,
    roughness: 0.65,
    metalness: 0.02,
    sheen: 0.75,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xcbd5e1),
  });

  const bodyFurMat = headMaterial.clone();
  const creamBellyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f1ea,
    roughness: 0.72,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xffffff),
  });
  const pinkNoseMat = new THREE.MeshPhysicalMaterial({
    color: 0xf47286,
    roughness: 0.3,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    roughness: 0.68,
  });
  const darkStripeMat = new THREE.MeshStandardMaterial({
    color: 0x3b414b,
    roughness: 0.75,
  });
  const eyeGlossMat = new THREE.MeshPhysicalMaterial({
    map: irisTex,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const mouthInsideMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.55,
  });
  const tongueMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    roughness: 0.35,
    clearcoat: 0.4,
  });

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
  });
  const catShadow = new THREE.Mesh(shadowGeo, shadowMat);
  catShadow.rotation.x = -Math.PI / 2;
  catShadow.position.set(0, 0.02, 0);
  root.add(catShadow);

  // === BODY GROUP ===
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Compact chubby torso matching Tom's cute proportions
  const torsoGeo = new THREE.SphereGeometry(0.62, 32, 28);
  torsoGeo.scale(0.96, 1.15, 0.9);
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyFurMat);
  torsoMesh.position.set(0, 0.84, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoMesh.userData.zone = 'belly';
  interactiveMeshes.push(torsoMesh);
  bodyGroup.add(torsoMesh);

  // Soft Cream Belly Patch
  const bellyGeo = new THREE.SphereGeometry(0.46, 28, 24);
  bellyGeo.scale(0.92, 1.1, 0.6);
  const bellyMesh = new THREE.Mesh(bellyGeo, creamBellyMat);
  bellyMesh.position.set(0, 0.82, 0.29);
  bellyMesh.userData.zone = 'belly';
  interactiveMeshes.push(bellyMesh);
  bodyGroup.add(bellyMesh);

  // Feet / Paws with 3 sculpted toes
  const makeBareFoot = (side: -1 | 1) => {
    const fg = new THREE.Group();
    fg.position.set(side * 0.28, 0.12, 0.16);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 18), bodyFurMat);
    pad.scale.set(1.0, 0.58, 1.35);
    pad.castShadow = true;
    pad.userData.zone = 'paws';
    interactiveMeshes.push(pad);
    fg.add(pad);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), creamBellyMat);
      toe.position.set(t * 0.075, -0.02, 0.23 - Math.abs(t) * 0.025);
      toe.scale.set(0.9, 0.85, 1.2);
      fg.add(toe);
    }
    return fg;
  };
  bodyGroup.add(makeBareFoot(-1), makeBareFoot(1));

  // Arms + Drumsticks
  const armGeo = new THREE.CapsuleGeometry(0.135, 0.4, 10, 18);
  const handGeo = new THREE.SphereGeometry(0.155, 20, 16);
  const stickGeo = new THREE.CylinderGeometry(0.016, 0.024, 0.62, 12);
  const stickMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.4 });
  const stickTipMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.56, 1.18, 0.06);
  const leftArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  leftArmMesh.position.set(-0.08, -0.2, 0.06);
  leftArmMesh.rotation.z = 0.35;
  leftArmMesh.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, creamBellyMat);
  leftHand.position.set(-0.17, -0.42, 0.12);
  const drumstickLeft = new THREE.Mesh(stickGeo, stickMat);
  drumstickLeft.rotation.x = Math.PI / 2.25;
  drumstickLeft.position.set(-0.17, -0.4, 0.42);
  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), stickTipMat);
  tipL.position.y = 0.32;
  drumstickLeft.add(tipL);
  drumstickLeft.visible = false;
  leftArm.add(leftArmMesh, leftHand, drumstickLeft);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.56, 1.18, 0.06);
  const rightArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  rightArmMesh.position.set(0.08, -0.2, 0.06);
  rightArmMesh.rotation.z = -0.35;
  rightArmMesh.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, creamBellyMat);
  rightHand.position.set(0.17, -0.42, 0.12);
  // Glowing Sore Red Paw (Doctor mode!)
  const sorePawGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 18, 16),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72 })
  );
  sorePawGlow.position.set(0.17, -0.42, 0.12);
  sorePawGlow.visible = false;

  const drumstickRight = new THREE.Mesh(stickGeo, stickMat);
  drumstickRight.rotation.x = Math.PI / 2.25;
  drumstickRight.position.set(0.17, -0.4, 0.42);
  const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), stickTipMat);
  tipR.position.y = 0.32;
  drumstickRight.add(tipR);
  drumstickRight.visible = false;
  rightArm.add(rightArmMesh, rightHand, sorePawGlow, drumstickRight);
  bodyGroup.add(leftArm, rightArm);

  // Articulated Striped Swishing Tail
  const tailSegments: THREE.Group[] = [];
  let parentTail: THREE.Object3D = bodyGroup;
  for (let i = 0; i < 4; i++) {
    const segGroup = new THREE.Group();
    if (i === 0) {
      segGroup.position.set(0, 0.38, -0.52);
      segGroup.rotation.x = -0.35;
    } else {
      segGroup.position.set(0, 0.22, 0);
    }
    const segMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.105 - i * 0.012, 0.2, 8, 14),
      i % 2 === 1 ? darkStripeMat : bodyFurMat
    );
    segMesh.position.y = 0.11;
    segMesh.castShadow = true;
    segMesh.userData.zone = 'tail';
    interactiveMeshes.push(segMesh);
    segGroup.add(segMesh);
    parentTail.add(segGroup);
    tailSegments.push(segGroup);
    parentTail = segGroup;
  }

  // === HEAD GROUP (Oversized Rounded Pixar Head) ===
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.9, 0.04);
  bodyGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.76, 36, 32);
  headGeo.scale(1.13, 0.94, 0.98);
  const headMesh = new THREE.Mesh(headGeo, headMaterial);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headMesh.userData.zone = 'head';
  interactiveMeshes.push(headMesh);
  headGroup.add(headMesh);

  // Plump rounded cheek puffs
  const cheekGeo = new THREE.SphereGeometry(0.34, 24, 20);
  cheekGeo.scale(1.18, 0.85, 0.92);
  const cheekL = new THREE.Mesh(cheekGeo, headMaterial);
  cheekL.position.set(-0.48, -0.15, 0.42);
  const cheekR = new THREE.Mesh(cheekGeo, headMaterial);
  cheekR.position.set(0.48, -0.15, 0.42);
  headGroup.add(cheekL, cheekR);

  // Forehead Tabby Stripes
  for (let i = -1; i <= 1; i++) {
    const stripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.14, 6, 10),
      darkStripeMat
    );
    stripe.position.set(i * 0.12, 0.56, 0.47 - Math.abs(i) * 0.04);
    stripe.rotation.x = 0.55;
    stripe.rotation.z = -i * 0.16;
    headGroup.add(stripe);
  }

  // Expressive Cat Ears (slightly angled outward like screenshots)
  const makeEar = (side: -1 | 1) => {
    const earG = new THREE.Group();
    earG.position.set(side * 0.56, 0.52, -0.02);
    earG.rotation.z = -side * 0.42;
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.52, 20),
      headMaterial
    );
    outer.position.y = 0.2;
    outer.scale.set(1.05, 1.0, 0.62);
    outer.castShadow = true;
    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 0.36, 16),
      innerEarMat
    );
    inner.position.set(0, 0.17, 0.075);
    inner.scale.set(1.0, 1.0, 0.42);
    earG.add(outer, inner);
    return earG;
  };
  const leftEar = makeEar(-1);
  const rightEar = makeEar(1);
  headGroup.add(leftEar, rightEar);

  // Big Glossy Emerald-Green Eyes + Eyelids
  const makeEye = (side: -1 | 1) => {
    const eyeG = new THREE.Group();
    eyeG.position.set(side * 0.29, 0.12, 0.62);
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.215, 28, 24), eyeGlossMat);
    eyeball.rotation.y = -Math.PI / 2;
    eyeball.scale.set(0.86, 1.08, 1.0);
    eyeG.add(eyeball);

    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.224, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
      headMaterial
    );
    eyelid.scale.set(1.02, 1.08, 0.9);
    eyelid.rotation.x = -Math.PI * 0.65;
    eyeG.add(eyelid);
    return { eyeG, eyelid };
  };
  const leftEyeObj = makeEye(-1);
  const rightEyeObj = makeEye(1);
  headGroup.add(leftEyeObj.eyeG, rightEyeObj.eyeG);

  // Expressive Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.032, 0.16, 6, 12);
  const leftEyebrow = new THREE.Mesh(browGeo, darkStripeMat);
  leftEyebrow.position.set(-0.29, 0.38, 0.66);
  leftEyebrow.rotation.z = Math.PI / 2 + 0.12;
  const rightEyebrow = new THREE.Mesh(browGeo, darkStripeMat);
  rightEyebrow.position.set(0.29, 0.38, 0.66);
  rightEyebrow.rotation.z = Math.PI / 2 - 0.12;
  headGroup.add(leftEyebrow, rightEyebrow);

  // Plush Cream Muzzle Puffs
  const muzzleGeo = new THREE.SphereGeometry(0.21, 22, 18);
  muzzleGeo.scale(1.15, 0.82, 0.88);
  const muzzleL = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleL.position.set(-0.15, -0.15, 0.65);
  const muzzleR = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleR.position.set(0.15, -0.15, 0.65);
  headGroup.add(muzzleL, muzzleR);

  // Soft Pink Triangular Nose
  const noseShape = new THREE.Shape();
  noseShape.moveTo(-0.095, 0.04);
  noseShape.quadraticCurveTo(0, 0.085, 0.095, 0.04);
  noseShape.quadraticCurveTo(0.05, -0.055, 0, -0.068);
  noseShape.quadraticCurveTo(-0.05, -0.055, -0.095, 0.04);
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4,
  });
  const noseMesh = new THREE.Mesh(noseGeo, pinkNoseMat);
  noseMesh.position.set(0, -0.04, 0.75);
  noseMesh.userData.zone = 'nose';
  interactiveMeshes.push(noseMesh);
  headGroup.add(noseMesh);

  // Whiskers (2-3 delicate whiskers per side)
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const whiskerGeo = new THREE.CylinderGeometry(0.007, 0.004, 0.54, 8);
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const w = new THREE.Mesh(whiskerGeo, whiskerMat);
      w.position.set(side * 0.44, -0.16 + j * 0.06, 0.64);
      w.rotation.z = Math.PI / 2 + side * j * 0.14;
      w.rotation.y = side * 0.25;
      headGroup.add(w);
    }
  }

  // === ARTICULATED MOUTH INTERIOR, TONGUE & 10 DENTAL TEETH ===
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.23, 0.54);
  headGroup.add(jawGroup);

  const mouthCavity = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 22, 18),
    mouthInsideMat
  );
  mouthCavity.scale.set(1.22, 0.85, 0.72);
  mouthCavity.position.set(0, -0.04, 0.05);
  jawGroup.add(mouthCavity);

  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 14),
    tongueMat
  );
  tongue.scale.set(1.12, 0.42, 1.18);
  tongue.position.set(0, -0.11, 0.14);
  jawGroup.add(tongue);

  // 10 Individual 3D Teeth (5 Upper Row in Head + 5 Lower Row in Jaw)
  const toothGeo = new THREE.BoxGeometry(0.068, 0.088, 0.052);
  const stainGeo = new THREE.BoxGeometry(0.071, 0.09, 0.056);
  const stickerMaterials = {
    star: new THREE.MeshPhysicalMaterial({ color: 0x22c55e, roughness: 0.2, clearcoat: 1 }),
    heart: new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 1 }),
    gem: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.2, clearcoat: 1 }),
  };

  const teeth: ToothRig[] = [];
  for (let i = 0; i < 10; i++) {
    const isTop = i < 5;
    const col = i % 5; // 0..4
    const offset = col - 2; // -2, -1, 0, +1, +2
    const x = offset * 0.076;
    const y = isTop ? -0.19 : -0.065;
    const curveZ = -Math.abs(offset) * 0.024;
    const z = (isTop ? 0.74 : 0.22) + curveZ;

    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
    });
    const toothMesh = new THREE.Mesh(toothGeo, toothMat);
    toothMesh.position.set(x, y, z);
    toothMesh.rotation.y = offset * 0.16;
    toothMesh.userData.toothIndex = i;
    interactiveMeshes.push(toothMesh);

    const stainMat = new THREE.MeshStandardMaterial({
      color: 0xca8a04,
      roughness: 0.8,
      transparent: true,
      opacity: 0.88,
    });
    const stainMesh = new THREE.Mesh(stainGeo, stainMat);
    stainMesh.position.set(0, 0, 0.002);
    toothMesh.add(stainMesh);

    const stickers = {
      star: makeStickerMesh('star', stickerMaterials.star),
      heart: makeStickerMesh('heart', stickerMaterials.heart),
      gem: makeStickerMesh('gem', stickerMaterials.gem),
    };
    Object.values(stickers).forEach((s) => {
      s.position.set(0, 0, 0.032);
      toothMesh.add(s);
    });

    if (isTop) {
      headGroup.add(toothMesh);
    } else {
      jawGroup.add(toothMesh);
    }

    teeth.push({ index: i, mesh: toothMesh, stainMesh, toothMat, stickers });
  }

  // === 5 WARDROBE 3D ITEMS ===
  // 1. Red Smile T-Shirt + Blue Denim Shorts + Green/White Sneakers (matching Screenshots 1, 3, 5, 6)
  const redSmileShirt = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ map: smileShirtTex, roughness: 0.55 });
  const shirtPlainMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const shirtTorso = new THREE.Mesh(new THREE.SphereGeometry(0.65, 28, 22), shirtMat);
  shirtTorso.scale.set(0.98, 0.94, 0.93);
  shirtTorso.position.set(0, 0.88, 0.01);
  shirtTorso.rotation.y = -Math.PI / 2;
  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.24, 16), shirtPlainMat);
  sleeveL.position.set(-0.62, 1.09, 0.08);
  sleeveL.rotation.z = 0.45;
  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.24, 16), shirtPlainMat);
  sleeveR.position.set(0.62, 1.09, 0.08);
  sleeveR.rotation.z = -0.45;

  // Blue Denim Shorts
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.72 });
  const shortsBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.28, 24), shortsMat);
  shortsBand.position.set(0, 0.46, 0.01);
  const legShortsL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 18), shortsMat);
  legShortsL.position.set(-0.27, 0.3, 0.04);
  const legShortsR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 18), shortsMat);
  legShortsR.position.set(0.27, 0.3, 0.04);

  // Green & White Sneakers
  const greenShoeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 });
  const whiteShoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  for (const s of [-1, 1]) {
    const shoeUpper = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), greenShoeMat);
    shoeUpper.scale.set(0.95, 0.6, 1.38);
    shoeUpper.position.set(s * 0.28, 0.14, 0.18);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.07, 18), whiteShoeMat);
    sole.scale.set(0.95, 1, 1.38);
    sole.position.set(s * 0.28, 0.045, 0.18);
    redSmileShirt.add(shoeUpper, sole);
  }
  redSmileShirt.add(shirtTorso, sleeveL, sleeveR, shortsBand, legShortsL, legShortsR);
  redSmileShirt.visible = false;
  bodyGroup.add(redSmileShirt);

  // 2. Wide Jagged Straw Farmer Hat (matching Screenshots 1 & 5)
  const strawHat = new THREE.Group();
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 });
  const strawLightMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.82 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, 0.06, 32), strawLightMat);
  brim.position.y = 0.62;
  // Straw fringe tufts around brim
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), strawMat);
    tuft.position.set(Math.cos(a) * 1.12, 0.6, Math.sin(a) * 1.12);
    tuft.rotation.z = -Math.PI / 2;
    tuft.rotation.y = -a;
    strawHat.add(tuft);
  }
  const crownTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.4, 28), strawLightMat);
  crownTop.position.y = 0.82;
  const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.57, 0.11, 28), ribbonMat);
  hatRibbon.position.y = 0.68;
  strawHat.add(brim, crownTop, hatRibbon);
  strawHat.position.set(0, 0.04, 0);
  strawHat.visible = false;
  headGroup.add(strawHat);

  // 3. Royal Crown
  const crown = new THREE.Group();
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 0.8,
  });
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.22, 24), goldMat);
  crownBase.position.y = 0.78;
  crown.add(crownBase);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 12), goldMat);
    spike.position.set(Math.cos(a) * 0.36, 0.96, Math.sin(a) * 0.36);
    crown.add(spike);

    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshPhysicalMaterial({
        color: i % 2 === 0 ? 0xf43f5e : 0x38bdf8,
        roughness: 0.1,
        clearcoat: 1,
      })
    );
    jewel.position.set(Math.cos(a) * 0.39, 0.79, Math.sin(a) * 0.39);
    crown.add(jewel);
  }
  crown.visible = false;
  headGroup.add(crown);

  // 4. Cool Sunglasses
  const sunglasses = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.18, clearcoat: 1 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.06,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  for (const side of [-1, 1]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.08), frameMat);
    frame.position.set(side * 0.3, 0.12, 0.84);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.09), lensMat);
    lens.position.set(side * 0.3, 0.12, 0.845);
    sunglasses.add(frame, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.07), frameMat);
  bridge.position.set(0, 0.18, 0.84);
  sunglasses.add(bridge);
  sunglasses.visible = false;
  headGroup.add(sunglasses);

  // 5. Superhero Cape
  const superheroCape = new THREE.Group();
  const capeMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    sheen: 0.6,
    side: THREE.DoubleSide,
  });
  const capeShape = new THREE.Shape();
  capeShape.moveTo(-0.46, 1.44);
  capeShape.lineTo(0.46, 1.44);
  capeShape.lineTo(0.9, 0.18);
  capeShape.quadraticCurveTo(0, 0.08, -0.9, 0.18);
  capeShape.closePath();
  const capeMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(capeShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }),
    capeMat
  );
  capeMesh.position.set(0, 0, -0.56);
  capeMesh.rotation.x = 0.18;
  capeMesh.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 12, 24), capeMat);
  collar.rotation.x = Math.PI / 2 + 0.15;
  collar.position.set(0, 1.4, 0.02);
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), goldMat);
  clasp.position.set(0, 1.38, 0.52);
  superheroCape.add(capeMesh, collar, clasp);
  superheroCape.visible = false;
  bodyGroup.add(superheroCape);

  // === STATUS PROPS (Spinning Stars, Ice Pack, Thermometer) ===
  const spinningStars = new THREE.Group();
  spinningStars.position.set(0, 0.92, 0);
  const goldStarMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.18, clearcoat: 1 });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const star = makeStickerMesh('star', goldStarMat);
    star.visible = true;
    star.scale.setScalar(4.4);
    star.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
    spinningStars.add(star);
  }
  spinningStars.visible = false;
  headGroup.add(spinningStars);

  const icePack = new THREE.Group();
  const packMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.25, clearcoat: 0.8 })
  );
  packMesh.scale.set(1.2, 0.45, 0.9);
  icePack.add(packMesh);
  icePack.position.set(0, 0.78, 0.05);
  icePack.visible = false;
  headGroup.add(icePack);

  const thermometer = new THREE.Group();
  const thermBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.52, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, clearcoat: 1, roughness: 0.1 })
  );
  const thermBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 })
  );
  thermBulb.position.y = 0.26;
  thermometer.add(thermBody, thermBulb);
  thermometer.position.set(0.24, -0.22, 0.82);
  thermometer.rotation.z = -Math.PI / 3;
  thermometer.rotation.x = Math.PI / 4;
  thermometer.visible = false;
  headGroup.add(thermometer);

  // === MINT-GREEN PLUMP BEAN HAMSTER ON DYNAMIC STOOL (Screenshots 1, 2, 5, 6) ===
  const sidekickGroup = new THREE.Group();
  sidekickGroup.position.set(-1.35, 0, 0.22);
  root.add(sidekickGroup);

  const stoolShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), shadowMat);
  stoolShadow.rotation.x = -Math.PI / 2;
  stoolShadow.position.y = 0.02;
  sidekickGroup.add(stoolShadow);

  const stoolGroup = new THREE.Group();
  sidekickGroup.add(stoolGroup);

  const stoolTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.25,
    clearcoat: 0.9,
  });
  const stoolStemMat = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    metalness: 0.7,
    roughness: 0.25,
  });
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.38, 0.14, 24), stoolTopMat);
  stoolTop.position.y = 0.85;
  stoolTop.castShadow = true;
  stoolTop.receiveShadow = true;
  stoolGroup.add(stoolTop);

  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.82, 18), stoolStemMat);
  stoolStem.position.y = 0.42;
  stoolStem.castShadow = true;
  stoolGroup.add(stoolStem);

  const sidekickBody = new THREE.Group();
  sidekickBody.position.y = 0.92;
  sidekickGroup.add(sidekickBody);

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x22c55e,
    roughness: 0.38,
    clearcoat: 0.55,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xbbf7d0),
  });
  // Plump rounded tall bean capsule body matching Screenshots 1, 2, 5
  const buddyBean = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.28, 12, 22), mintMat);
  buddyBean.scale.set(1.06, 1.05, 0.95);
  buddyBean.position.y = 0.33;
  buddyBean.castShadow = true;
  buddyBean.userData.zone = 'sidekick';
  interactiveMeshes.push(buddyBean);
  sidekickBody.add(buddyBean);

  // Cute ears with dark mint inner
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), mintMat);
    ear.position.set(s * 0.2, 0.62, 0.02);
    const earIn = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.6 })
    );
    earIn.position.set(s * 0.2, 0.62, 0.06);
    sidekickBody.add(ear, earIn);
  }
  // Big white sclera oval eyes + black pupils + cute little grin
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  for (const s of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), scleraMat);
    sclera.scale.set(0.85, 1.18, 0.65);
    sclera.position.set(s * 0.095, 0.45, 0.22);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), pupilMat);
    pupil.position.set(s * 0.088, 0.45, 0.275);
    sidekickBody.add(sclera, pupil);
  }
  const buddyMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x991b1b })
  );
  buddyMouth.scale.set(1.2, 0.7, 0.5);
  buddyMouth.position.set(0, 0.31, 0.245);
  sidekickBody.add(buddyMouth);

  return {
    root,
    bodyGroup,
    headGroup,
    jawGroup,
    leftEar,
    rightEar,
    leftEyebrow,
    rightEyebrow,
    leftEye: leftEyeObj.eyeG,
    rightEye: rightEyeObj.eyeG,
    leftEyelid: leftEyeObj.eyelid,
    rightEyelid: rightEyeObj.eyelid,
    leftArm,
    rightArm,
    drumstickLeft,
    drumstickRight,
    tailSegments,
    teeth,
    wardrobe: {
      redSmileShirt,
      strawHat,
      crown,
      sunglasses,
      superheroCape,
    },
    spinningStars,
    icePack,
    thermometer,
    sorePawGlow,
    headMaterial,
    sidekickGroup,
    sidekickBody,
    stoolGroup,
    stoolTopMat,
    stoolStem,
    stoolTop,
    interactiveMeshes,
  };
}

export function updateSidekickForRoom(rig: KittenRig, room: RoomId) {
  if (room === 'playroom') {
    // Left on tall pink-topped chrome stool (Screenshot 1)
    rig.sidekickGroup.position.set(-1.38, 0, 0.32);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0xe11d48);
    rig.stoolTop.position.y = 0.88;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 1.05;
    rig.stoolStem.position.y = 0.44;
  } else if (room === 'kitchen') {
    // Right on short glossy purple round stool (Screenshot 5)
    rig.sidekickGroup.position.set(1.42, 0, 0.52);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0x7c3aed);
    rig.stoolTop.position.y = 0.48;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 0.52;
    rig.stoolStem.position.y = 0.24;
  } else if (room === 'bathroom') {
    // Standing right on the purple bathmat (Screenshot 2)
    rig.sidekickGroup.position.set(1.18, 0, 0.28);
    rig.stoolGroup.visible = false;
  } else if (room === 'yard') {
    // Cute small buddy on grass right of Tom (Screenshot 6)
    rig.sidekickGroup.position.set(1.22, 0, 0.15);
    rig.stoolGroup.visible = false;
  } else {
    rig.sidekickGroup.position.set(1.38, 0, 0.22);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0x9333ea);
    rig.stoolTop.position.y = 0.48;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 0.52;
    rig.stoolStem.position.y = 0.24;
  }
}

export function applyEquippedWardrobe(rig: KittenRig, equipped: EquippedItems) {
  rig.wardrobe.strawHat.visible = equipped.hat === 'straw_hat';
  rig.wardrobe.crown.visible = equipped.hat === 'crown';
  rig.wardrobe.sunglasses.visible = equipped.eyewear === 'sunglasses';
  rig.wardrobe.redSmileShirt.visible = equipped.body === 'red_smile_shirt';
  rig.wardrobe.superheroCape.visible = equipped.body === 'superhero_cape';
}

export function applyTeethState(rig: KittenRig, teethState: ToothState[], showTeeth: boolean) {
  for (const t of rig.teeth) {
    const st = teethState[t.index];
    t.mesh.visible = showTeeth;
    if (!st) continue;
    t.stainMesh.visible = st.stain > 0.08;
    (t.stainMesh.material as THREE.MeshStandardMaterial).opacity = st.stain * 0.88;
    if (st.sticker === 'gold_tooth') {
      t.toothMat.color.setHex(0xfacc15);
      t.toothMat.metalness = 0.85;
      t.toothMat.roughness = 0.18;
    } else {
      t.toothMat.color.setHex(0xffffff);
      t.toothMat.metalness = 0.0;
      t.toothMat.roughness = 0.12;
    }
    t.stickers.star.visible = st.sticker === 'star';
    t.stickers.heart.visible = st.sticker === 'heart';
    t.stickers.gem.visible = st.sticker === 'gem';
  }
}
