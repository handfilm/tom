import * as THREE from 'three';
import { EquippedItems, RoomId, ToothState, ToothStickerType } from '../types/game';
import {
  createBodyFurTexture,
  createContactShadowTexture,
  createEyeIrisTexture,
  createHeadFurTexture,
  createInnerEarTexture,
  createSmileShirtTexture,
  createStrawHatTexture,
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
  closedSmile: THREE.Mesh;
  bellyMesh: THREE.Mesh;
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
  wardrobe: {
    redSmileShirt: THREE.Group;
    strawHat: THREE.Group;
    crown: THREE.Group;
    sunglasses: THREE.Group;
    superheroCape: THREE.Group;
  };
  spinningStars: THREE.Group;
  icePack: THREE.Group;
  thermometer: THREE.Group;
  sorePawGlow: THREE.Mesh;
  headMaterial: THREE.MeshPhysicalMaterial;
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

  const headFurTex = createHeadFurTexture(maxAnisotropy);
  const bodyFurTex = createBodyFurTexture(maxAnisotropy);
  const innerEarTex = createInnerEarTexture();
  const irisTex = createEyeIrisTexture();
  const smileShirtTex = createSmileShirtTexture();
  const strawHatTex = createStrawHatTexture(maxAnisotropy);
  const contactTex = createContactShadowTexture();

  // Pixar-style dark charcoal-to-warm-grey plush fur
  const headMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: headFurTex,
    roughness: 0.68,
    metalness: 0.02,
    sheen: 0.65,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xbec4ce),
  });

  const bodyFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: bodyFurTex,
    roughness: 0.68,
    metalness: 0.02,
    sheen: 0.6,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0x9ca3af),
  });

  const plainGreyMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c616b,
    roughness: 0.7,
    sheen: 0.55,
    sheenColor: new THREE.Color(0x9ca3af),
  });

  const creamBellyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e3dc,
    roughness: 0.72,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xffffff),
  });

  const pawFurMat = new THREE.MeshPhysicalMaterial({
    color: 0x454952,
    roughness: 0.72,
  });

  const pinkNoseMat = new THREE.MeshPhysicalMaterial({
    color: 0xf47286,
    roughness: 0.22,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
  });

  const innerEarMat = new THREE.MeshStandardMaterial({
    map: innerEarTex,
    roughness: 0.7,
  });

  const darkStripeMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    roughness: 0.72,
  });

  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const irisMat = new THREE.MeshPhysicalMaterial({
    map: irisTex,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.12,
  });

  const mouthInsideMat = new THREE.MeshStandardMaterial({
    color: 0x6b101f,
    roughness: 0.6,
  });
  const tongueMat = new THREE.MeshPhysicalMaterial({
    color: 0xf47286,
    roughness: 0.35,
    clearcoat: 0.4,
  });

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(2.1, 2.1);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
  });
  const catShadow = new THREE.Mesh(shadowGeo, shadowMat);
  catShadow.rotation.x = -Math.PI / 2;
  catShadow.position.set(0, 0.02, 0);
  root.add(catShadow);

  // === BODY GROUP (Compact Toddler-Like Proportions) ===
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const torsoGeo = new THREE.SphereGeometry(0.47, 32, 28);
  torsoGeo.scale(0.94, 1.06, 0.88);
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyFurMat);
  torsoMesh.position.set(0, 0.7, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoMesh.userData.zone = 'belly';
  interactiveMeshes.push(torsoMesh);
  bodyGroup.add(torsoMesh);

  // Cream belly patch (automatically hidden when wearing Red Smile Shirt!)
  const bellyGeo = new THREE.SphereGeometry(0.35, 24, 20);
  bellyGeo.scale(0.9, 1.05, 0.56);
  const bellyMesh = new THREE.Mesh(bellyGeo, creamBellyMat);
  bellyMesh.position.set(0, 0.68, 0.22);
  bellyMesh.userData.zone = 'belly';
  interactiveMeshes.push(bellyMesh);
  bodyGroup.add(bellyMesh);

  // Bare Feet / Paws
  const makeBareFoot = (side: -1 | 1) => {
    const fg = new THREE.Group();
    fg.position.set(side * 0.22, 0.1, 0.12);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 16), pawFurMat);
    pad.scale.set(1.0, 0.58, 1.32);
    pad.castShadow = true;
    pad.userData.zone = 'paws';
    interactiveMeshes.push(pad);
    fg.add(pad);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), creamBellyMat);
      toe.position.set(t * 0.058, -0.02, 0.18 - Math.abs(t) * 0.02);
      toe.scale.set(0.9, 0.85, 1.15);
      fg.add(toe);
    }
    return fg;
  };
  bodyGroup.add(makeBareFoot(-1), makeBareFoot(1));

  // Arms + Drumsticks properly held in dark-grey paws (matching Image 2!)
  const armGeo = new THREE.CapsuleGeometry(0.105, 0.3, 10, 18);
  const handGeo = new THREE.SphereGeometry(0.125, 20, 16);
  const stickGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.72, 12);
  const stickMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.42 });
  const stickTipMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.25 });

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.43, 0.94, 0.08);
  const leftArmMesh = new THREE.Mesh(armGeo, plainGreyMat);
  leftArmMesh.position.set(-0.07, -0.14, 0.1);
  leftArmMesh.rotation.z = 0.42;
  leftArmMesh.rotation.x = -0.35;
  leftArmMesh.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, pawFurMat);
  leftHand.position.set(-0.15, -0.26, 0.22);
  const drumstickLeft = new THREE.Mesh(stickGeo, stickMat);
  drumstickLeft.position.set(-0.11, -0.05, 0.34);
  drumstickLeft.rotation.z = -0.36;
  drumstickLeft.rotation.x = 0.24;
  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), stickTipMat);
  tipL.position.y = 0.37;
  drumstickLeft.add(tipL);
  drumstickLeft.visible = false;
  leftArm.add(leftArmMesh, leftHand, drumstickLeft);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.43, 0.94, 0.08);
  const rightArmMesh = new THREE.Mesh(armGeo, plainGreyMat);
  rightArmMesh.position.set(0.07, -0.14, 0.1);
  rightArmMesh.rotation.z = -0.42;
  rightArmMesh.rotation.x = -0.35;
  rightArmMesh.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, pawFurMat);
  rightHand.position.set(0.15, -0.26, 0.22);
  const sorePawGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 16),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72 })
  );
  sorePawGlow.position.set(0.15, -0.26, 0.22);
  sorePawGlow.visible = false;

  const drumstickRight = new THREE.Mesh(stickGeo, stickMat);
  drumstickRight.position.set(0.11, -0.05, 0.34);
  drumstickRight.rotation.z = 0.36;
  drumstickRight.rotation.x = 0.24;
  const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), stickTipMat);
  tipR.position.y = 0.37;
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
      segGroup.position.set(0, 0.32, -0.42);
      segGroup.rotation.x = -0.35;
    } else {
      segGroup.position.set(0, 0.18, 0);
    }
    const segMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.088 - i * 0.01, 0.16, 8, 14),
      i % 2 === 1 ? darkStripeMat : plainGreyMat
    );
    segMesh.position.y = 0.09;
    segMesh.castShadow = true;
    segMesh.userData.zone = 'tail';
    interactiveMeshes.push(segMesh);
    segGroup.add(segMesh);
    parentTail.add(segGroup);
    tailSegments.push(segGroup);
    parentTail = segGroup;
  }

  // === HEAD GROUP (Wider, Slightly Squashed Oval Pixar Head matching Image 2) ===
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.54, 0.04);
  bodyGroup.add(headGroup);

  const headShapeHolder = new THREE.Group();
  headShapeHolder.scale.set(1.18, 0.9, 0.96);
  headGroup.add(headShapeHolder);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 44, 36), headMaterial);
  // Rotate -PI/2 so equirectangular face texture center u=0.5 faces +Z cleanly
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headMesh.userData.zone = 'head';
  interactiveMeshes.push(headMesh);
  headShapeHolder.add(headMesh);

  // Subtle plump lower cheeks blended in charcoal-grey
  const cheekGeo = new THREE.SphereGeometry(0.24, 24, 20);
  cheekGeo.scale(1.12, 0.84, 0.85);
  const cheekL = new THREE.Mesh(cheekGeo, plainGreyMat);
  cheekL.position.set(-0.48, -0.14, 0.34);
  const cheekR = new THREE.Mesh(cheekGeo, plainGreyMat);
  cheekR.position.set(0.48, -0.14, 0.34);
  headGroup.add(cheekL, cheekR);

  // Wide, Pointed, Slightly Outward-Tilted Sculpted Cat Ears (Image 2)
  const makeEar = (side: -1 | 1) => {
    const earG = new THREE.Group();
    earG.position.set(side * 0.56, 0.38, -0.02);
    earG.rotation.z = -side * 0.54;
    earG.rotation.y = side * 0.14;

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.44, 24), plainGreyMat);
    outer.position.y = 0.18;
    outer.scale.set(1.16, 1.0, 0.52);
    outer.castShadow = true;

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 20), innerEarMat);
    inner.position.set(0, 0.16, 0.068);
    inner.scale.set(1.05, 0.98, 0.38);

    earG.add(outer, inner);
    return earG;
  };
  const leftEar = makeEar(-1);
  const rightEar = makeEar(1);
  headGroup.add(leftEar, rightEar);

  // Large Almond-Shaped Emerald-Green Eyes with Crisp White Sclera & Lid Crease (Image 2)
  const makeEye = (side: -1 | 1) => {
    const eyeG = new THREE.Group();
    eyeG.position.set(side * 0.255, 0.075, 0.565);
    eyeG.rotation.z = side * 0.07;

    // White Almond Sclera
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.18, 28, 22), scleraMat);
    sclera.scale.set(1.14, 0.94, 0.55);
    eyeG.add(sclera);

    // Flat/Curved Front-Facing Iris Disc (1:1 UV match to createEyeIrisTexture, zero distortion!)
    const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.116, 32), irisMat);
    irisDisc.position.set(-side * 0.008, 0, 0.102);
    eyeG.add(irisDisc);

    // Glossy Clearcoat Cornea Dome
    const cornea = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
      corneaMat
    );
    cornea.rotation.x = Math.PI / 2;
    cornea.position.z = 0.015;
    eyeG.add(cornea);

    // Upper Eyelid Crease Shadow / Lash Rim
    const crease = new THREE.Mesh(
      new THREE.TorusGeometry(0.186, 0.014, 8, 22, Math.PI * 0.82),
      darkStripeMat
    );
    crease.position.set(0, 0.012, 0.042);
    crease.rotation.z = Math.PI * 0.09;
    crease.scale.set(1.1, 0.92, 0.8);
    eyeG.add(crease);

    // Blinking Eyelid Hood
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.188, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
      plainGreyMat
    );
    eyelid.scale.set(1.16, 0.96, 0.6);
    eyelid.rotation.x = -Math.PI * 0.68;
    eyeG.add(eyelid);

    return { eyeG, eyelid };
  };
  const leftEyeObj = makeEye(-1);
  const rightEyeObj = makeEye(1);
  headGroup.add(leftEyeObj.eyeG, rightEyeObj.eyeG);

  // Expressive Dark Eyebrows angled slightly inward (Image 2)
  const browGeo = new THREE.CapsuleGeometry(0.025, 0.145, 6, 12);
  const leftEyebrow = new THREE.Mesh(browGeo, darkStripeMat);
  leftEyebrow.position.set(-0.26, 0.28, 0.61);
  leftEyebrow.rotation.z = Math.PI / 2 - 0.14;
  const rightEyebrow = new THREE.Mesh(browGeo, darkStripeMat);
  rightEyebrow.position.set(0.26, 0.28, 0.61);
  rightEyebrow.rotation.z = Math.PI / 2 + 0.14;
  headGroup.add(leftEyebrow, rightEyebrow);

  // Rounded Plump Cream-Grey Muzzle Cheeks + Subtle Whisker Dimples (Image 2)
  const muzzleGeo = new THREE.SphereGeometry(0.175, 22, 18);
  muzzleGeo.scale(1.12, 0.78, 0.85);
  const muzzleL = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleL.position.set(-0.13, -0.15, 0.585);
  const muzzleR = new THREE.Mesh(muzzleGeo, creamBellyMat);
  muzzleR.position.set(0.13, -0.15, 0.585);
  headGroup.add(muzzleL, muzzleR);

  // Small Soft-Pink Triangular 3D Nose with Glossy Highlight
  const noseShape = new THREE.Shape();
  noseShape.moveTo(-0.08, 0.032);
  noseShape.quadraticCurveTo(0, 0.07, 0.08, 0.032);
  noseShape.quadraticCurveTo(0.042, -0.045, 0, -0.056);
  noseShape.quadraticCurveTo(-0.042, -0.045, -0.08, 0.032);
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  const noseMesh = new THREE.Mesh(noseGeo, pinkNoseMat);
  noseMesh.position.set(0, -0.055, 0.685);
  noseMesh.userData.zone = 'nose';
  interactiveMeshes.push(noseMesh);
  headGroup.add(noseMesh);

  // Subtle Natural Curved Smile (replaces protruding red clown mouth!)
  const smileGeo = new THREE.TorusGeometry(0.165, 0.011, 8, 24, Math.PI * 0.68);
  const closedSmile = new THREE.Mesh(smileGeo, darkStripeMat);
  closedSmile.position.set(0, -0.08, 0.62);
  closedSmile.rotation.z = Math.PI * 1.16;
  closedSmile.scale.set(1.1, 0.85, 0.6);
  headGroup.add(closedSmile);

  // Whisker Dimples & Delicate Whiskers
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const whiskerGeo = new THREE.CylinderGeometry(0.0055, 0.0035, 0.44, 8);
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const w = new THREE.Mesh(whiskerGeo, whiskerMat);
      w.position.set(side * 0.36, -0.15 + j * 0.05, 0.58);
      w.rotation.z = Math.PI / 2 + side * j * 0.14;
      w.rotation.y = side * 0.25;
      headGroup.add(w);
    }
  }

  // === ARTICULATED MOUTH INTERIOR (Only visible when mouth opens!) & 10 TEETH ===
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.21, 0.48);
  jawGroup.visible = false;
  headGroup.add(jawGroup);

  const mouthCavity = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), mouthInsideMat);
  mouthCavity.scale.set(1.16, 0.82, 0.68);
  mouthCavity.position.set(0, -0.04, 0.04);
  jawGroup.add(mouthCavity);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), tongueMat);
  tongue.scale.set(1.1, 0.42, 1.12);
  tongue.position.set(0, -0.1, 0.12);
  jawGroup.add(tongue);

  const toothGeo = new THREE.BoxGeometry(0.064, 0.082, 0.048);
  const stainGeo = new THREE.BoxGeometry(0.067, 0.085, 0.052);
  const stickerMaterials = {
    star: new THREE.MeshPhysicalMaterial({ color: 0x22c55e, roughness: 0.2, clearcoat: 1 }),
    heart: new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 1 }),
    gem: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.2, clearcoat: 1 }),
  };

  const teeth: ToothRig[] = [];
  for (let i = 0; i < 10; i++) {
    const isTop = i < 5;
    const col = i % 5;
    const offset = col - 2;
    const x = offset * 0.072;
    const y = isTop ? -0.18 : -0.06;
    const curveZ = -Math.abs(offset) * 0.022;
    const z = (isTop ? 0.66 : 0.2) + curveZ;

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
      s.position.set(0, 0, 0.03);
      toothMesh.add(s);
    });

    if (isTop) headGroup.add(toothMesh);
    else jawGroup.add(toothMesh);

    teeth.push({ index: i, mesh: toothMesh, stainMesh, toothMat, stickers });
  }

  // === 5 WARDROBE 3D ITEMS ===
  // 1. Signature Red Smile T-Shirt + Blue Shorts + Sneakers (Compact toddler fit!)
  const redSmileShirt = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ map: smileShirtTex, roughness: 0.52 });
  const shirtPlainMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const shirtTorso = new THREE.Mesh(new THREE.SphereGeometry(0.495, 28, 22), shirtMat);
  shirtTorso.scale.set(0.96, 0.94, 0.9);
  shirtTorso.position.set(0, 0.74, 0.01);
  shirtTorso.rotation.y = -Math.PI / 2;
  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 0.2, 16), shirtPlainMat);
  sleeveL.position.set(-0.46, 0.91, 0.08);
  sleeveL.rotation.z = 0.45;
  sleeveL.rotation.x = -0.25;
  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 0.2, 16), shirtPlainMat);
  sleeveR.position.set(0.46, 0.91, 0.08);
  sleeveR.rotation.z = -0.45;
  sleeveR.rotation.x = -0.25;

  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.72 });
  const shortsBand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.39, 0.24, 24), shortsMat);
  shortsBand.position.set(0, 0.38, 0.01);
  const legShortsL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.18, 18), shortsMat);
  legShortsL.position.set(-0.21, 0.24, 0.04);
  const legShortsR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.18, 18), shortsMat);
  legShortsR.position.set(0.21, 0.24, 0.04);

  const greenShoeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 });
  const whiteShoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  for (const s of [-1, 1]) {
    const shoeUpper = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), greenShoeMat);
    shoeUpper.scale.set(0.95, 0.6, 1.35);
    shoeUpper.position.set(s * 0.22, 0.11, 0.14);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.055, 18), whiteShoeMat);
    sole.scale.set(0.95, 1, 1.35);
    sole.position.set(s * 0.22, 0.035, 0.14);
    redSmileShirt.add(shoeUpper, sole);
  }
  redSmileShirt.add(shirtTorso, sleeveL, sleeveR, shortsBand, legShortsL, legShortsR);
  redSmileShirt.visible = false;
  bodyGroup.add(redSmileShirt);

  // 2. Detailed Woven Yellow Straw Farmer Hat + Red Ribbon (Image 2)
  const strawHat = new THREE.Group();
  const strawWovenMat = new THREE.MeshStandardMaterial({ map: strawHatTex, roughness: 0.82 });
  const strawTipMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.85 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.42 });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.14, 0.055, 36), strawWovenMat);
  brim.position.y = 0.49;
  brim.rotation.x = 0.06;
  // Natural frayed straw edge tufts around brim
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI * 2) / 20;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.25, 5), strawTipMat);
    tuft.position.set(Math.cos(a) * 1.1, 0.47, Math.sin(a) * 1.1);
    tuft.rotation.z = -Math.PI / 2;
    tuft.rotation.y = -a + (i % 2 === 0 ? 0.12 : -0.12);
    strawHat.add(tuft);
  }
  const crownTop = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.54, 0.36, 28), strawWovenMat);
  crownTop.position.y = 0.68;
  const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.55, 0.11, 28), ribbonMat);
  hatRibbon.position.y = 0.55;
  strawHat.add(brim, crownTop, hatRibbon);
  strawHat.position.set(0, 0.04, -0.02);
  strawHat.rotation.x = -0.12;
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
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.2, 24), goldMat);
  crownBase.position.y = 0.68;
  crown.add(crownBase);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 12), goldMat);
    spike.position.set(Math.cos(a) * 0.32, 0.84, Math.sin(a) * 0.32);
    crown.add(spike);
    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 12),
      new THREE.MeshPhysicalMaterial({
        color: i % 2 === 0 ? 0xf43f5e : 0x38bdf8,
        roughness: 0.1,
        clearcoat: 1,
      })
    );
    jewel.position.set(Math.cos(a) * 0.35, 0.69, Math.sin(a) * 0.35);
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
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.07), frameMat);
    frame.position.set(side * 0.26, 0.08, 0.74);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.08), lensMat);
    lens.position.set(side * 0.26, 0.08, 0.745);
    sunglasses.add(frame, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.06), frameMat);
  bridge.position.set(0, 0.13, 0.74);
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
  capeShape.moveTo(-0.38, 1.15);
  capeShape.lineTo(0.38, 1.15);
  capeShape.lineTo(0.75, 0.15);
  capeShape.quadraticCurveTo(0, 0.06, -0.75, 0.15);
  capeShape.closePath();
  const capeMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(capeShape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }),
    capeMat
  );
  capeMesh.position.set(0, 0, -0.44);
  capeMesh.rotation.x = 0.18;
  capeMesh.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 12, 24), capeMat);
  collar.rotation.x = Math.PI / 2 + 0.15;
  collar.position.set(0, 1.12, 0.02);
  superheroCape.add(capeMesh, collar);
  superheroCape.visible = false;
  bodyGroup.add(superheroCape);

  // === STATUS PROPS ===
  const spinningStars = new THREE.Group();
  spinningStars.position.set(0, 0.8, 0);
  const goldStarMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.18, clearcoat: 1 });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const star = makeStickerMesh('star', goldStarMat);
    star.visible = true;
    star.scale.setScalar(4.0);
    star.position.set(Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68);
    spinningStars.add(star);
  }
  spinningStars.visible = false;
  headGroup.add(spinningStars);

  const icePack = new THREE.Group();
  const packMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 20, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.25, clearcoat: 0.8 })
  );
  packMesh.scale.set(1.2, 0.45, 0.9);
  icePack.add(packMesh);
  icePack.position.set(0, 0.68, 0.05);
  icePack.visible = false;
  headGroup.add(icePack);

  const thermometer = new THREE.Group();
  const thermBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.45, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, clearcoat: 1, roughness: 0.1 })
  );
  const thermBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 })
  );
  thermBulb.position.y = 0.22;
  thermometer.add(thermBody, thermBulb);
  thermometer.position.set(0.22, -0.2, 0.72);
  thermometer.rotation.z = -Math.PI / 3;
  thermometer.rotation.x = Math.PI / 4;
  thermometer.visible = false;
  headGroup.add(thermometer);

  // === MINT-GREEN SIDEKICK PET ON LEFT PINK STOOL (Matching Image 2!) ===
  const sidekickGroup = new THREE.Group();
  sidekickGroup.position.set(-1.18, 0, 0.25);
  root.add(sidekickGroup);

  const stoolShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), shadowMat);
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
    color: 0x475569,
    metalness: 0.72,
    roughness: 0.26,
  });
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.14, 28), stoolTopMat);
  stoolTop.position.y = 0.86;
  stoolTop.castShadow = true;
  stoolTop.receiveShadow = true;
  stoolGroup.add(stoolTop);

  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.82, 18), stoolStemMat);
  stoolStem.position.y = 0.42;
  stoolStem.castShadow = true;
  stoolGroup.add(stoolStem);

  const sidekickBody = new THREE.Group();
  sidekickBody.position.y = 0.93;
  sidekickGroup.add(sidekickBody);

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    roughness: 0.35,
    clearcoat: 0.6,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xa7f3d0),
  });
  const buddyBean = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.32, 14, 24), mintMat);
  buddyBean.scale.set(1.04, 1.02, 0.95);
  buddyBean.position.y = 0.34;
  buddyBean.castShadow = true;
  buddyBean.userData.zone = 'sidekick';
  interactiveMeshes.push(buddyBean);
  sidekickBody.add(buddyBean);

  // Cute round mint ears with yellow inner cup
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), mintMat);
    ear.position.set(s * 0.19, 0.62, 0.02);
    const earIn = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.55 })
    );
    earIn.position.set(s * 0.19, 0.62, 0.06);
    sidekickBody.add(ear, earIn);
  }
  // Big expressive oval white eyes + dark pupils looking toward Tom
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  for (const s of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.084, 16, 14), scleraMat);
    sclera.scale.set(0.88, 1.24, 0.65);
    sclera.position.set(s * 0.085, 0.45, 0.215);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), pupilMat);
    pupil.position.set(s * 0.085 + 0.015, 0.45, 0.27);
    sidekickBody.add(sclera, pupil);
  }
  const buddySmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.008, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x064e3b })
  );
  buddySmile.position.set(0, 0.33, 0.245);
  buddySmile.rotation.z = Math.PI;
  sidekickBody.add(buddySmile);

  return {
    root,
    bodyGroup,
    headGroup,
    jawGroup,
    closedSmile,
    bellyMesh,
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
    // Left on pink-topped chrome stool fully inside frame (Image 2)
    rig.sidekickGroup.position.set(-1.16, 0, 0.25);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0xe11d48);
    rig.stoolTop.position.y = 0.88;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 1.05;
    rig.stoolStem.position.y = 0.44;
  } else if (room === 'kitchen') {
    rig.sidekickGroup.position.set(1.36, 0, 0.52);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0x7c3aed);
    rig.stoolTop.position.y = 0.48;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 0.52;
    rig.stoolStem.position.y = 0.24;
  } else if (room === 'bathroom') {
    rig.sidekickGroup.position.set(1.14, 0, 0.28);
    rig.stoolGroup.visible = false;
  } else if (room === 'yard') {
    rig.sidekickGroup.position.set(1.16, 0, 0.15);
    rig.stoolGroup.visible = false;
  } else {
    rig.sidekickGroup.position.set(1.32, 0, 0.22);
    rig.stoolGroup.visible = true;
    rig.stoolTopMat.color.setHex(0x9333ea);
    rig.stoolTop.position.y = 0.48;
    rig.stoolStem.visible = true;
    rig.stoolStem.scale.y = 0.52;
    rig.stoolStem.position.y = 0.24;
  }
}

export function applyEquippedWardrobe(
  rig: KittenRig,
  equipped: EquippedItems,
  room?: RoomId
) {
  // Always wear Red Smile T-shirt when equipped, and in Drum room auto-display Straw Farmer Hat unless Crown is worn!
  const wearingShirt = equipped.body === 'red_smile_shirt';
  const showStraw =
    equipped.hat === 'straw_hat' || (room === 'playroom' && equipped.hat === 'none');

  rig.wardrobe.strawHat.visible = showStraw;
  rig.wardrobe.crown.visible = equipped.hat === 'crown';
  rig.wardrobe.sunglasses.visible = equipped.eyewear === 'sunglasses';
  rig.wardrobe.redSmileShirt.visible = wearingShirt;
  rig.bellyMesh.visible = !wearingShirt;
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
