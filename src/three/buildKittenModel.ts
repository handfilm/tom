import * as THREE from 'three';
import { EquippedItems, ToothState, ToothStickerType } from '../types/game';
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
  stickers: Record<Exclude<ToothStickerType, 'none'>, THREE.Mesh>;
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
  headMaterial: THREE.MeshPhysicalMaterial;
  // Sidekick
  sidekickGroup: THREE.Group;
  sidekickBody: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
}

function makeStickerMesh(
  type: Exclude<ToothStickerType, 'none'>,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  if (type === 'star') {
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.036 : 0.017;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
  } else if (type === 'heart') {
    shape.moveTo(0, -0.028);
    shape.bezierCurveTo(0.036, -0.004, 0.038, 0.03, 0.018, 0.032);
    shape.bezierCurveTo(0.006, 0.033, 0, 0.02, 0, 0.015);
    shape.bezierCurveTo(0, 0.02, -0.006, 0.033, -0.018, 0.032);
    shape.bezierCurveTo(-0.038, 0.03, -0.036, -0.004, 0, -0.028);
  } else {
    // Gem diamond
    shape.moveTo(0, 0.036);
    shape.lineTo(0.028, 0);
    shape.lineTo(0, -0.036);
    shape.lineTo(-0.028, 0);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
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

  // Pixar-style soft plush grey fur material
  const headMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    map: furTex,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.85,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xe2e8f0),
  });

  const bodyFurMat = headMaterial.clone();
  const creamBellyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf7f2,
    roughness: 0.72,
    sheen: 0.6,
    sheenColor: new THREE.Color(0xffffff),
  });
  const pinkNoseMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    roughness: 0.68,
  });
  const darkStripeMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.75,
  });
  const eyeGlossMat = new THREE.MeshPhysicalMaterial({
    map: irisTex,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const mouthInsideMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.55,
  });
  const tongueMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    roughness: 0.35,
    clearcoat: 0.4,
  });

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(2.4, 2.4);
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

  // Chubby rounded torso
  const torsoGeo = new THREE.SphereGeometry(0.68, 32, 28);
  torsoGeo.scale(1.0, 1.18, 0.92);
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyFurMat);
  torsoMesh.position.set(0, 0.88, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoMesh.userData.zone = 'belly';
  interactiveMeshes.push(torsoMesh);
  bodyGroup.add(torsoMesh);

  // Cream belly patch
  const bellyGeo = new THREE.SphereGeometry(0.52, 28, 24);
  bellyGeo.scale(0.95, 1.15, 0.65);
  const bellyMesh = new THREE.Mesh(bellyGeo, creamBellyMat);
  bellyMesh.position.set(0, 0.85, 0.31);
  bellyMesh.userData.zone = 'belly';
  interactiveMeshes.push(bellyMesh);
  bodyGroup.add(bellyMesh);

  // Feet / Paws
  const pawGeo = new THREE.SphereGeometry(0.24, 24, 20);
  pawGeo.scale(1.1, 0.62, 1.45);
  const leftFoot = new THREE.Mesh(pawGeo, creamBellyMat);
  leftFoot.position.set(-0.34, 0.14, 0.2);
  leftFoot.castShadow = true;
  leftFoot.userData.zone = 'paws';
  interactiveMeshes.push(leftFoot);

  const rightFoot = new THREE.Mesh(pawGeo, creamBellyMat);
  rightFoot.position.set(0.34, 0.14, 0.2);
  rightFoot.castShadow = true;
  rightFoot.userData.zone = 'paws';
  interactiveMeshes.push(rightFoot);
  bodyGroup.add(leftFoot, rightFoot);

  // Arms + Drumsticks
  const armGeo = new THREE.CapsuleGeometry(0.15, 0.42, 10, 18);
  const handGeo = new THREE.SphereGeometry(0.17, 20, 16);
  const stickGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.56, 12);
  const stickMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.4 });
  const stickTipMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.62, 1.24, 0.08);
  const leftArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  leftArmMesh.position.set(-0.08, -0.22, 0.06);
  leftArmMesh.rotation.z = 0.35;
  leftArmMesh.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, creamBellyMat);
  leftHand.position.set(-0.18, -0.45, 0.12);
  const drumstickLeft = new THREE.Mesh(stickGeo, stickMat);
  drumstickLeft.rotation.x = Math.PI / 2.2;
  drumstickLeft.position.set(-0.18, -0.44, 0.38);
  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), stickTipMat);
  tipL.position.y = 0.29;
  drumstickLeft.add(tipL);
  drumstickLeft.visible = false;
  leftArm.add(leftArmMesh, leftHand, drumstickLeft);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.62, 1.24, 0.08);
  const rightArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  rightArmMesh.position.set(0.08, -0.22, 0.06);
  rightArmMesh.rotation.z = -0.35;
  rightArmMesh.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, creamBellyMat);
  rightHand.position.set(0.18, -0.45, 0.12);
  const drumstickRight = new THREE.Mesh(stickGeo, stickMat);
  drumstickRight.rotation.x = Math.PI / 2.2;
  drumstickRight.position.set(0.18, -0.44, 0.38);
  const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), stickTipMat);
  tipR.position.y = 0.29;
  drumstickRight.add(tipR);
  drumstickRight.visible = false;
  rightArm.add(rightArmMesh, rightHand, drumstickRight);
  bodyGroup.add(leftArm, rightArm);

  // Articulated Swishing Tail
  const tailSegments: THREE.Group[] = [];
  let parentTail: THREE.Object3D = bodyGroup;
  for (let i = 0; i < 4; i++) {
    const segGroup = new THREE.Group();
    if (i === 0) {
      segGroup.position.set(0, 0.42, -0.58);
      segGroup.rotation.x = -0.3;
    } else {
      segGroup.position.set(0, 0.24, 0);
    }
    const segMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11 - i * 0.014, 0.22, 8, 14),
      i % 2 === 1 ? darkStripeMat : bodyFurMat
    );
    segMesh.position.y = 0.12;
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
  headGroup.position.set(0, 1.98, 0.04);
  bodyGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.76, 36, 32);
  headGeo.scale(1.12, 0.96, 1.0);
  const headMesh = new THREE.Mesh(headGeo, headMaterial);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headMesh.userData.zone = 'head';
  interactiveMeshes.push(headMesh);
  headGroup.add(headMesh);

  // Soft cheek puffs
  const cheekGeo = new THREE.SphereGeometry(0.32, 24, 20);
  cheekGeo.scale(1.15, 0.85, 0.9);
  const cheekL = new THREE.Mesh(cheekGeo, headMaterial);
  cheekL.position.set(-0.48, -0.16, 0.42);
  const cheekR = new THREE.Mesh(cheekGeo, headMaterial);
  cheekR.position.set(0.48, -0.16, 0.42);
  headGroup.add(cheekL, cheekR);

  // Forehead Tabby Stripes
  for (let i = -1; i <= 1; i++) {
    const stripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.16, 6, 10),
      darkStripeMat
    );
    stripe.position.set(i * 0.13, 0.56, 0.48 - Math.abs(i) * 0.04);
    stripe.rotation.x = 0.55;
    stripe.rotation.z = -i * 0.18;
    headGroup.add(stripe);
  }

  // Ears
  const makeEar = (side: -1 | 1) => {
    const earG = new THREE.Group();
    earG.position.set(side * 0.54, 0.54, -0.02);
    earG.rotation.z = -side * 0.34;
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.56, 20),
      headMaterial
    );
    outer.position.y = 0.22;
    outer.scale.set(1.0, 1.0, 0.65);
    outer.castShadow = true;
    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 0.4, 16),
      innerEarMat
    );
    inner.position.set(0, 0.19, 0.08);
    inner.scale.set(1.0, 1.0, 0.45);
    earG.add(outer, inner);
    return earG;
  };
  const leftEar = makeEar(-1);
  const rightEar = makeEar(1);
  headGroup.add(leftEar, rightEar);

  // Big Glossy Emerald-Green Eyes + Eyelids
  const makeEye = (side: -1 | 1) => {
    const eyeG = new THREE.Group();
    eyeG.position.set(side * 0.29, 0.12, 0.63);
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 24), eyeGlossMat);
    // Rotate sphere so UV center faces +Z toward camera
    eyeball.rotation.y = -Math.PI / 2;
    eyeball.scale.set(0.85, 1.08, 1.0);
    eyeG.add(eyeball);

    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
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
  leftEyebrow.position.set(-0.29, 0.39, 0.66);
  leftEyebrow.rotation.z = Math.PI / 2 + 0.12;
  const rightEyebrow = new THREE.Mesh(browGeo, darkStripeMat);
  rightEyebrow.position.set(0.29, 0.39, 0.66);
  rightEyebrow.rotation.z = Math.PI / 2 - 0.12;
  headGroup.add(leftEyebrow, rightEyebrow);

  // Plush Muzzle Puffs
  const muzzleGeo = new THREE.SphereGeometry(0.2, 22, 18);
  muzzleGeo.scale(1.1, 0.85, 0.9);
  const muzzleL = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleL.position.set(-0.15, -0.17, 0.66);
  const muzzleR = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleR.position.set(0.15, -0.17, 0.66);
  headGroup.add(muzzleL, muzzleR);

  // Soft Pink Triangular Nose (beveled ExtrudeGeometry)
  const noseShape = new THREE.Shape();
  noseShape.moveTo(-0.095, 0.04);
  noseShape.quadraticCurveTo(0, 0.085, 0.095, 0.04);
  noseShape.quadraticCurveTo(0.05, -0.06, 0, -0.07);
  noseShape.quadraticCurveTo(-0.05, -0.06, -0.095, 0.04);
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4,
  });
  const noseMesh = new THREE.Mesh(noseGeo, pinkNoseMat);
  noseMesh.position.set(0, -0.06, 0.76);
  noseMesh.userData.zone = 'nose';
  interactiveMeshes.push(noseMesh);
  headGroup.add(noseMesh);

  // Whiskers (3 per side)
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const whiskerGeo = new THREE.CylinderGeometry(0.008, 0.005, 0.56, 8);
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const w = new THREE.Mesh(whiskerGeo, whiskerMat);
      w.position.set(side * 0.44, -0.17 + j * 0.065, 0.66);
      w.rotation.z = Math.PI / 2 + side * j * 0.14;
      w.rotation.y = side * 0.25;
      headGroup.add(w);
    }
  }

  // === ARTICULATED MOUTH INTERIOR, TONGUE & 6 DENTAL TEETH ===
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.24, 0.56);
  headGroup.add(jawGroup);

  const mouthCavity = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 16),
    mouthInsideMat
  );
  mouthCavity.scale.set(1.1, 0.72, 0.7);
  mouthCavity.position.set(0, -0.04, 0.05);
  jawGroup.add(mouthCavity);

  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 14),
    tongueMat
  );
  tongue.scale.set(1.05, 0.42, 1.15);
  tongue.position.set(0, -0.1, 0.14);
  jawGroup.add(tongue);

  // 6 Individual 3D Teeth (Upper Row in Head + Lower Row in Jaw, interactive in Dental Mode)
  const toothGeo = new THREE.BoxGeometry(0.072, 0.085, 0.05);
  const stainGeo = new THREE.BoxGeometry(0.074, 0.086, 0.053);
  const stickerMaterials = {
    star: new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.2, clearcoat: 1 }),
    heart: new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 1 }),
    gem: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.2, clearcoat: 1 }),
  };

  const teeth: ToothRig[] = [];
  for (let i = 0; i < 6; i++) {
    const isTop = i < 3;
    const col = i % 3; // 0, 1, 2
    const x = (col - 1) * 0.085;
    const y = isTop ? -0.22 : -0.06;
    const z = isTop ? 0.74 - Math.abs(col - 1) * 0.025 : 0.2 - Math.abs(col - 1) * 0.025;

    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const toothMesh = new THREE.Mesh(toothGeo, toothMat);
    toothMesh.position.set(x, y, z);
    toothMesh.userData.toothIndex = i;
    interactiveMeshes.push(toothMesh);

    const stainMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.75,
      transparent: true,
      opacity: 0.85,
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

    teeth.push({ index: i, mesh: toothMesh, stainMesh, stickers });
  }

  // === 5 WARDROBE 3D ITEMS ===
  // 1. Red Smile T-Shirt
  const redSmileShirt = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ map: smileShirtTex, roughness: 0.55 });
  const shirtPlainMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 });
  const shirtTorso = new THREE.Mesh(new THREE.SphereGeometry(0.71, 28, 22), shirtMat);
  shirtTorso.scale.set(1.01, 0.92, 0.95);
  shirtTorso.position.set(0, 0.92, 0.01);
  // Rotate so front smile texture faces +Z
  shirtTorso.rotation.y = -Math.PI / 2;
  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 16), shirtPlainMat);
  sleeveL.position.set(-0.67, 1.15, 0.09);
  sleeveL.rotation.z = 0.45;
  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 16), shirtPlainMat);
  sleeveR.position.set(0.67, 1.15, 0.09);
  sleeveR.rotation.z = -0.45;
  redSmileShirt.add(shirtTorso, sleeveL, sleeveR);
  redSmileShirt.visible = false;
  bodyGroup.add(redSmileShirt);

  // 2. Straw Farmer Hat
  const strawHat = new THREE.Group();
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.12, 0.06, 32), strawMat);
  brim.position.y = 0.62;
  const crownTop = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.38, 28), strawMat);
  crownTop.position.y = 0.82;
  const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.57, 0.09, 28), ribbonMat);
  hatRibbon.position.y = 0.68;
  strawHat.add(brim, crownTop, hatRibbon);
  strawHat.position.set(0, 0.05, 0);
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
  capeShape.moveTo(-0.48, 1.48);
  capeShape.lineTo(0.48, 1.48);
  capeShape.lineTo(0.92, 0.18);
  capeShape.quadraticCurveTo(0, 0.08, -0.92, 0.18);
  capeShape.closePath();
  const capeMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(capeShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }),
    capeMat
  );
  capeMesh.position.set(0, 0, -0.58);
  capeMesh.rotation.x = 0.18;
  capeMesh.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.065, 12, 24), capeMat);
  collar.rotation.x = Math.PI / 2 + 0.15;
  collar.position.set(0, 1.44, 0.02);
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), goldMat);
  clasp.position.set(0, 1.42, 0.54);
  superheroCape.add(capeMesh, collar, clasp);
  superheroCape.visible = false;
  bodyGroup.add(superheroCape);

  // === STATUS PROPS (Spinning Stars, Ice Pack, Thermometer) ===
  const spinningStars = new THREE.Group();
  spinningStars.position.set(0, 0.92, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const star = makeStickerMesh('star', stickerMaterials.star);
    star.visible = true;
    star.scale.setScalar(4.2);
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

  // === MINT-GREEN HAMSTER SIDEKICK ON PURPLE STOOL ===
  const sidekickGroup = new THREE.Group();
  sidekickGroup.position.set(1.42, 0, 0.22);
  root.add(sidekickGroup);

  const stoolShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), shadowMat);
  stoolShadow.rotation.x = -Math.PI / 2;
  stoolShadow.position.y = 0.02;
  sidekickGroup.add(stoolShadow);

  // Purple Stool
  const stoolMat = new THREE.MeshPhysicalMaterial({
    color: 0x9333ea,
    roughness: 0.26,
    clearcoat: 0.85,
  });
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.14, 24), stoolMat);
  stoolTop.position.y = 0.52;
  stoolTop.castShadow = true;
  stoolTop.receiveShadow = true;
  sidekickGroup.add(stoolTop);

  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.48, 20), stoolMat);
  stoolStem.position.y = 0.25;
  stoolStem.castShadow = true;
  sidekickGroup.add(stoolStem);

  // Mint-green Bouncy Hamster Buddy
  const sidekickBody = new THREE.Group();
  sidekickBody.position.y = 0.59;
  sidekickGroup.add(sidekickBody);

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x4ade80,
    roughness: 0.36,
    clearcoat: 0.55,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xbbf7d0),
  });
  const buddySphere = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 22), mintMat);
  buddySphere.scale.set(1.05, 1.0, 0.96);
  buddySphere.position.y = 0.3;
  buddySphere.castShadow = true;
  buddySphere.userData.zone = 'sidekick';
  interactiveMeshes.push(buddySphere);
  sidekickBody.add(buddySphere);

  // Hamster Ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), mintMat);
    ear.position.set(s * 0.22, 0.58, 0.02);
    sidekickBody.add(ear);
  }
  // Hamster Glossy Eyes & Cheeks
  const buddyEyeMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, clearcoat: 1 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), buddyEyeMat);
    eye.position.set(s * 0.12, 0.36, 0.27);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), catchMat);
    dot.position.set(s * 0.11, 0.38, 0.32);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), pinkNoseMat);
    blush.scale.set(1.2, 0.7, 0.4);
    blush.position.set(s * 0.21, 0.25, 0.25);
    sidekickBody.add(eye, dot, blush);
  }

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
    headMaterial,
    sidekickGroup,
    sidekickBody,
    interactiveMeshes,
  };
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
    t.stickers.star.visible = st.sticker === 'star';
    t.stickers.heart.visible = st.sticker === 'heart';
    t.stickers.gem.visible = st.sticker === 'gem';
  }
}
