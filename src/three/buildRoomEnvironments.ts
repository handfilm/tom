import * as THREE from 'three';
import { RoomId } from '../types/game';
import {
  createBlueTowelTexture,
  createCheckerTexture,
  createDrumBuntingTexture,
  createKitchenWindowTexture,
  createTileFloorTexture,
  createXrayTexture,
} from './proceduralTextures';

export interface RoomsRig {
  groups: Record<RoomId, THREE.Group>;
  drumPieces: {
    bass: THREE.Group;
    snare: THREE.Group;
    tom: THREE.Group;
    cymbalL: THREE.Group;
    cymbalR: THREE.Group;
  };
  doctorGroup: THREE.Group;
  dentalPropsGroup: THREE.Group;
  dentalBrushProp: THREE.Group;
  lampShadeMat: THREE.MeshStandardMaterial;
  toyPlaneProp: THREE.Group;
  toyPlaneGroup: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
}

export function buildRoomEnvironments(maxAnisotropy: number): RoomsRig {
  const interactiveMeshes: THREE.Object3D[] = [];

  const groups: Record<RoomId, THREE.Group> = {
    playroom: new THREE.Group(),
    kitchen: new THREE.Group(),
    bathroom: new THREE.Group(),
    bedroom: new THREE.Group(),
    yard: new THREE.Group(),
  };

  const makeIndoorRoomShell = (
    wallColor: number,
    floorTexOrColor: THREE.Texture | number,
    rugColor?: number
  ) => {
    const shell = new THREE.Group();
    const floorMat =
      typeof floorTexOrColor === 'number'
        ? new THREE.MeshStandardMaterial({ color: floorTexOrColor, roughness: 0.72 })
        : new THREE.MeshStandardMaterial({ map: floorTexOrColor, roughness: 0.55 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    shell.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 0.85,
      side: THREE.BackSide,
    });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 10, 36, 1, true), wallMat);
    wall.position.y = 4.9;
    shell.add(wall);

    if (rugColor !== undefined) {
      const rug = new THREE.Mesh(
        new THREE.CylinderGeometry(2.3, 2.35, 0.04, 36),
        new THREE.MeshStandardMaterial({ color: rugColor, roughness: 0.9 })
      );
      rug.position.y = 0.025;
      rug.receiveShadow = true;
      shell.add(rug);
    }
    return shell;
  };

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.16,
  });
  const drumHeadMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });
  const goldCymbalMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.5,
  });

  // =========================================================
  // 1. PLAYROOM & MUSIC (Screenshot 1: Purple Court, Blue Netted Goal, Picket Fence, Castle Horizon, Bunting Drum Kit)
  // =========================================================
  const playFloor = new THREE.Mesh(
    new THREE.CircleGeometry(15, 48),
    new THREE.MeshStandardMaterial({ color: 0x8b7ec8, roughness: 0.78 })
  );
  playFloor.rotation.x = -Math.PI / 2;
  playFloor.receiveShadow = true;
  groups.playroom.add(playFloor);

  // White Court Line Circle
  const courtRing = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.27, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  courtRing.rotation.x = -Math.PI / 2;
  courtRing.position.y = 0.025;
  groups.playroom.add(courtRing);

  // Grass band behind fence
  const playGrass = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 })
  );
  playGrass.rotation.x = -Math.PI / 2;
  playGrass.position.y = 0.015;
  groups.playroom.add(playGrass);

  // Soft pastel lavender mountain & castle spire silhouette in distance
  const hillMat = new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.55 });
  const castleHill = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.8, 12), hillMat);
  castleHill.position.set(2.9, 1.4, -7.8);
  const castleTower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.5, 10), hillMat);
  castleTower.position.set(2.9, 3.1, -7.8);
  groups.playroom.add(castleHill, castleTower);

  // White Picket Fence behind goal
  const picketGeo = new THREE.BoxGeometry(0.24, 1.05, 0.07);
  const picketMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const playFence = new THREE.InstancedMesh(picketGeo, picketMat, 22);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    dummy.position.set(-4.4 + i * 0.42, 0.52, -3.5);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    playFence.setMatrixAt(i, dummy.matrix);
  }
  playFence.instanceMatrix.needsUpdate = true;
  groups.playroom.add(playFence);

  // Bright Blue Netted Goal Frame behind Tom
  const goalGroup = new THREE.Group();
  goalGroup.position.set(0, 0, -2.05);
  const goalBlueMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.75, 14), goalBlueMat);
  postL.position.set(-2.35, 1.375, 0);
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.75, 14), goalBlueMat);
  postR.position.set(2.35, 1.375, 0);
  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.86, 14), goalBlueMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 2.75, 0);
  goalGroup.add(postL, postR, crossBar);

  // Diamond criss-cross white net bars
  const netMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 });
  const netStrandGeo = new THREE.CylinderGeometry(0.018, 0.018, 3.2, 6);
  const netMesh = new THREE.InstancedMesh(netStrandGeo, netMat, 28);
  let netIdx = 0;
  for (let i = 0; i < 14; i++) {
    const x = -2.1 + i * 0.32;
    dummy.position.set(x, 1.4, -0.2);
    dummy.rotation.set(0, 0, 0.48);
    dummy.updateMatrix();
    netMesh.setMatrixAt(netIdx++, dummy.matrix);

    dummy.rotation.set(0, 0, -0.48);
    dummy.updateMatrix();
    netMesh.setMatrixAt(netIdx++, dummy.matrix);
  }
  netMesh.instanceMatrix.needsUpdate = true;
  goalGroup.add(netMesh);
  groups.playroom.add(goalGroup);

  // Colorful Screenshot-Exact 3D Drum Kit
  const drumKit = new THREE.Group();
  drumKit.position.set(0, 0, 1.3);
  groups.playroom.add(drumKit);

  const bassBuntingMat = new THREE.MeshPhysicalMaterial({
    map: createDrumBuntingTexture('#DC2626', '#FACC15', '#EF4444'),
    roughness: 0.28,
    clearcoat: 0.75,
  });
  const purpleRimMat = new THREE.MeshPhysicalMaterial({ color: 0x6d28d9, roughness: 0.25, clearcoat: 0.8 });

  // Bass Drum (Center, sized so Tom's Red Smile Tee sits proudly above it)
  const bass = new THREE.Group();
  bass.position.set(0, 0.42, 0.14);
  bass.scale.setScalar(0.86);
  const bassShell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.46, 28), bassBuntingMat);
  bassShell.rotation.x = Math.PI / 2;
  bassShell.castShadow = true;
  const bassFront = new THREE.Mesh(new THREE.CircleGeometry(0.44, 28), drumHeadMat);
  bassFront.position.z = 0.235;
  const bassRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 12, 28), purpleRimMat);
  bassRim.position.z = 0.23;
  // Chrome legs
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 10), chromeMat);
    leg.position.set(s * 0.38, -0.34, 0.1);
    leg.rotation.z = -s * 0.42;
    bass.add(leg);
  }
  bass.add(bassShell, bassFront, bassRim);
  bass.traverse((o) => {
    o.userData.drumPiece = 'bass';
  });
  interactiveMeshes.push(bassShell, bassFront);
  drumKit.add(bass);

  // Purple & Orange-Triangle Floor Tom (Left)
  const tomBuntingMat = new THREE.MeshPhysicalMaterial({
    map: createDrumBuntingTexture('#5B21B6', '#F97316', '#FACC15'),
    roughness: 0.28,
    clearcoat: 0.75,
  });
  const tom = new THREE.Group();
  tom.position.set(-0.82, 0.52, 0.12);
  const tomBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 24), tomBuntingMat);
  tomBody.castShadow = true;
  const tomHead = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), drumHeadMat);
  tomHead.rotation.x = -Math.PI / 2;
  tomHead.position.y = 0.225;
  const tomRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 10, 24), chromeMat);
  tomRim.rotation.x = Math.PI / 2;
  tomRim.position.y = 0.22;
  for (const lx of [-0.22, 0.22]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.48, 10), chromeMat);
    leg.position.set(lx, -0.26, 0.14);
    tom.add(leg);
  }
  tom.add(tomBody, tomHead, tomRim);
  tom.traverse((o) => {
    o.userData.drumPiece = 'tom';
  });
  interactiveMeshes.push(tomBody, tomHead);
  drumKit.add(tom);

  // Green & Yellow-Triangle Snare Drum on Tripod (Right)
  const snareBuntingMat = new THREE.MeshPhysicalMaterial({
    map: createDrumBuntingTexture('#16A34A', '#FACC15', '#F97316'),
    roughness: 0.28,
    clearcoat: 0.75,
  });
  const snare = new THREE.Group();
  snare.position.set(0.8, 0.66, 0.12);
  snare.rotation.z = 0.22;
  const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.66, 12), chromeMat);
  snareStand.position.y = -0.35;
  const snareBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 24), snareBuntingMat);
  snareBody.castShadow = true;
  const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), drumHeadMat);
  snareHead.rotation.x = -Math.PI / 2;
  snareHead.position.y = 0.105;
  const snareRim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 10, 24), chromeMat);
  snareRim.rotation.x = Math.PI / 2;
  snareRim.position.y = 0.1;
  snare.add(snareStand, snareBody, snareHead, snareRim);
  snare.traverse((o) => {
    o.userData.drumPiece = 'snare';
  });
  interactiveMeshes.push(snareBody, snareHead);
  drumKit.add(snare);

  // Shiny Gold Cymbals (Left & Right)
  const makeCymbal = (x: number, y: number, side: 'L' | 'R') => {
    const cg = new THREE.Group();
    cg.position.set(x, y, -0.05);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, y, 10), chromeMat);
    pole.position.y = -y / 2;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.022, 28), goldCymbalMat);
    disc.rotation.z = side === 'L' ? -0.22 : 0.12;
    disc.castShadow = true;
    disc.userData.drumPiece = 'cymbal';
    cg.add(pole, disc);
    interactiveMeshes.push(disc);
    drumKit.add(cg);
    return cg;
  };
  const cymbalL = makeCymbal(-0.98, 1.18, 'L');
  const cymbalR = makeCymbal(0.95, 1.24, 'R');

  // =========================================================
  // 2. KITCHEN (Screenshot 5: Green Wall, Sunny House Window, Cream Cabinets, Red Counter, Blender, Oven w/ Towel, White Fridge, Teal Floor, Blue Table w/ Macaron, Chili, Kiwi)
  // =========================================================
  const kitShell = makeIndoorRoomShell(
    0x5bb85d,
    createTileFloorTexture('#2DD4BF', '#14B8A6', 12, maxAnisotropy, 'rgba(255,255,255,0.4)')
  );
  groups.kitchen.add(kitShell);

  // Sunny Window (Back Left)
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.35, 2.65, -2.7);
  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.55, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
  );
  const winPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.3),
    new THREE.MeshBasicMaterial({ map: createKitchenWindowTexture() })
  );
  winPane.position.z = 0.07;
  const winMuntinV = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.32, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
  );
  winMuntinV.position.z = 0.075;
  const winMuntinH = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.06, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
  );
  winMuntinH.position.z = 0.075;
  winGroup.add(winFrame, winPane, winMuntinV, winMuntinH);
  groups.kitchen.add(winGroup);

  // Warm Cabinets + Red Countertop
  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.15, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 })
  );
  cabBody.position.set(-1.35, 0.58, -2.35);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  const redCounterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.52, 0.12, 0.98),
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.25, clearcoat: 0.7 })
  );
  redCounterTop.position.set(-1.35, 1.18, -2.34);
  groups.kitchen.add(cabBody, redCounterTop);

  // Cream Oven Door + Blue Checkered Towel
  const ovenDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
  );
  ovenDoor.position.set(-1.75, 0.56, -1.89);
  const ovenWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.38),
    new THREE.MeshPhysicalMaterial({ color: 0x64748b, roughness: 0.15, metalness: 0.4 })
  );
  ovenWindow.position.set(-1.75, 0.55, -1.84);
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.42, 0.04),
    new THREE.MeshStandardMaterial({ map: createBlueTowelTexture(), roughness: 0.85 })
  );
  towel.position.set(-1.85, 0.62, -1.81);
  groups.kitchen.add(ovenDoor, ovenWindow, towel);

  // Blender on Red Countertop
  const blender = new THREE.Group();
  blender.position.set(-1.65, 1.24, -2.15);
  const bBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.24, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.22, clearcoat: 0.8 })
  );
  bBase.position.y = 0.12;
  const bJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.14, 0.46, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.1, transparent: true, opacity: 0.78 })
  );
  bJar.position.y = 0.46;
  const bLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.21, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  bLid.position.y = 0.72;
  blender.add(bBase, bJar, bLid);
  groups.kitchen.add(blender);

  // Tall White Double-Door Fridge (Back Right)
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 3.2, 1.15),
    new THREE.MeshPhysicalMaterial({ color: 0xfafaf9, roughness: 0.25, clearcoat: 0.6 })
  );
  fridge.position.set(1.9, 1.6, -2.25);
  fridge.castShadow = true;
  const fridgeSeam = new THREE.Mesh(
    new THREE.BoxGeometry(1.47, 0.03, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })
  );
  fridgeSeam.position.set(1.9, 2.05, -1.67);
  groups.kitchen.add(fridge, fridgeSeam);

  // Round Light-Blue Tablecloth Dining Table in Front
  const table = new THREE.Group();
  table.position.set(0, 0, 1.52);
  groups.kitchen.add(table);

  const tableCloth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.24, 1.32, 0.7, 32),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.78 })
  );
  tableCloth.position.y = 0.35;
  tableCloth.castShadow = true;
  tableCloth.receiveShadow = true;
  const tableRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.24, 0.04, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xbfdbfe, roughness: 0.65 })
  );
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.y = 0.7;
  table.add(tableCloth, tableRim);

  // 3 White Plates: Blue/Mint Macaron, Red Chili Pepper, Kiwi Half (Screenshot 5)
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 0.9 });
  const platePositions: Array<[number, number, string]> = [
    [-0.68, 0.12, 'macaron'],
    [0.0, 0.22, 'chili'],
    [0.68, 0.12, 'kiwi'],
  ];
  platePositions.forEach(([px, pz, foodId]) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.04, 24), plateMat);
    plate.position.set(px, 0.72, pz);
    plate.receiveShadow = true;
    plate.userData.foodId = foodId;
    interactiveMeshes.push(plate);
    table.add(plate);
  });

  // Plate 1: 3D Mint-Blue Macaron
  const macaron = new THREE.Group();
  macaron.position.set(-0.68, 0.79, 0.12);
  const macShellMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.4 });
  const macTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), macShellMat);
  macTop.scale.set(1, 0.45, 1);
  macTop.position.y = 0.045;
  const macCream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.035, 18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 })
  );
  const macBot = macTop.clone();
  macBot.position.y = -0.04;
  macaron.add(macTop, macCream, macBot);
  macaron.traverse((o) => (o.userData.foodId = 'macaron'));
  interactiveMeshes.push(macTop);
  table.add(macaron);

  // Plate 2: Big 3D Red Chili Pepper
  const chili = new THREE.Group();
  chili.position.set(0, 0.81, 0.22);
  const chiliCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.06, 0),
    new THREE.Vector3(0, -0.015, 0),
    new THREE.Vector3(0.16, 0.07, 0),
  ]);
  const chiliBody = new THREE.Mesh(
    new THREE.TubeGeometry(chiliCurve, 18, 0.062, 14, false),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.18, clearcoat: 0.95 })
  );
  const chiliStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.022, 0.09, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
  );
  chiliStem.position.set(-0.16, 0.1, 0);
  chiliStem.rotation.z = 0.6;
  chili.add(chiliBody, chiliStem);
  chili.traverse((o) => (o.userData.foodId = 'chili'));
  interactiveMeshes.push(chiliBody);
  table.add(chili);

  // Plate 3: 3D Kiwi Half
  const kiwi = new THREE.Group();
  kiwi.position.set(0.68, 0.82, 0.12);
  kiwi.rotation.z = -0.35;
  kiwi.rotation.x = 0.3;
  const kiwiSkin = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 14, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  const kiwiFlesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.138, 18),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.35 })
  );
  kiwiFlesh.rotation.x = -Math.PI / 2;
  const kiwiCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.045, 14),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.4 })
  );
  kiwiCore.rotation.x = -Math.PI / 2;
  kiwiCore.position.y = 0.002;
  kiwi.add(kiwiSkin, kiwiFlesh, kiwiCore);
  kiwi.traverse((o) => (o.userData.foodId = 'kiwi'));
  interactiveMeshes.push(kiwiSkin, kiwiFlesh);
  table.add(kiwi);

  // =========================================================
  // 3. BATHROOM + DENTAL PROPS + DOCTOR CABINET SHELVES (Screenshots 2, 3, 7)
  // =========================================================
  const bathShell = makeIndoorRoomShell(
    0x38bdf8,
    createTileFloorTexture('#F97316', '#EA580C', 11, maxAnisotropy, 'rgba(255,237,213,0.45)'),
    0xa855f7
  );
  groups.bathroom.add(bathShell);

  // White Tile Wainscot ring along bathroom lower wall
  const wainscot = new THREE.Mesh(
    new THREE.CylinderGeometry(11.9, 11.9, 3.2, 36, 1, true),
    new THREE.MeshStandardMaterial({
      map: createTileFloorTexture('#F8FAFC', '#F1F5F9', 16, maxAnisotropy, 'rgba(148,163,184,0.45)'),
      roughness: 0.45,
      side: THREE.BackSide,
    })
  );
  wainscot.position.y = 1.6;
  groups.bathroom.add(wainscot);

  // White & Lime-Green Bubble Bathtub (Left)
  const tub = new THREE.Group();
  tub.position.set(-2.3, 0, -0.65);
  tub.rotation.y = 0.55;
  const tubWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 0.92 });
  const tubOuter = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.35, 12, 20), tubWhiteMat);
  tubOuter.rotation.z = Math.PI / 2;
  tubOuter.scale.set(0.7, 1, 0.95);
  tubOuter.position.y = 0.55;
  tubOuter.castShadow = true;
  const tubStripe = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.76, 1.36, 12, 20),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.3 })
  );
  tubStripe.rotation.z = Math.PI / 2;
  tubStripe.scale.set(0.16, 1, 0.97);
  tubStripe.position.y = 0.78;
  tub.add(tubOuter, tubStripe);
  // Foamy bubble spheres in tub
  const foamMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.2, clearcoat: 0.8 });
  for (let b = 0; b < 9; b++) {
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (b % 3) * 0.05, 12, 12), foamMat);
    bub.position.set(-0.55 + b * 0.14, 0.92 + (b % 2) * 0.06, ((b % 3) - 1) * 0.18);
    tub.add(bub);
  }
  groups.bathroom.add(tub);

  // White Toilet (Right) with Purple Base
  const toilet = new THREE.Group();
  toilet.position.set(2.35, 0, -0.95);
  toilet.rotation.y = -0.45;
  const tBaseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.35, 0.1, 20),
    new THREE.MeshStandardMaterial({ color: 0x818cf8, roughness: 0.4 })
  );
  tBaseRing.position.y = 0.05;
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.4, 20), tubWhiteMat);
  tBase.position.y = 0.25;
  const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.28, 20), tubWhiteMat);
  tBowl.position.y = 0.54;
  const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.28), tubWhiteMat);
  tTank.position.set(0, 0.95, -0.22);
  toilet.add(tBaseRing, tBase, tBowl, tTank);
  groups.bathroom.add(toilet);

  // Blue Bubble-Cluster Mirror (Back Wall)
  const mirror = new THREE.Group();
  mirror.position.set(-0.95, 2.55, -2.6);
  const mirrorRingMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.2, clearcoat: 0.8 });
  const mGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x60a5fa, metalness: 0.45, roughness: 0.1 });
  const mainCircle = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.11, 14, 32), mirrorRingMat);
  const mainGlass = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), mGlassMat);
  mirror.add(mainCircle, mainGlass);
  const bubbleOffsets: Array<[number, number, number]> = [
    [-0.78, -0.58, 0.22],
    [0.72, 0.48, 0.18],
    [0.52, 0.72, 0.12],
  ];
  bubbleOffsets.forEach(([bx, by, br]) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(br, 0.06, 10, 20), mirrorRingMat);
    rim.position.set(bx, by, 0);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(br, 20), mGlassMat);
    gl.position.set(bx, by, 0.01);
    mirror.add(rim, gl);
  });
  groups.bathroom.add(mirror);

  // Green-Cross First-Aid Bag on Purple Bathmat (Left Front -> Doctor Mode)
  const medBag = new THREE.Group();
  medBag.position.set(-1.18, 0.22, 0.65);
  medBag.rotation.y = 0.25;
  const bagBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.4, 0.3),
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.25, clearcoat: 0.6 })
  );
  bagBody.castShadow = true;
  const bagGreenTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.36, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 })
  );
  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.22, 0.33),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.33),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  const bagHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.03, 10, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd })
  );
  bagHandle.position.y = 0.2;
  medBag.add(bagGreenTrim, bagBody, crossV, crossH, bagHandle);
  medBag.traverse((o) => (o.userData.action = 'open_doctor'));
  interactiveMeshes.push(bagBody);
  groups.bathroom.add(medBag);

  // Rainbow Electric Toothbrush on Right Counter (Screenshot 2 -> Dental Mode)
  const brushCounter = new THREE.Group();
  brushCounter.position.set(1.55, 0, 1.32);
  const counterBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.52, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.45 })
  );
  counterBox.position.y = 0.26;
  const brush = new THREE.Group();
  brush.position.set(-0.08, 0.75, 0);
  const brushHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.068, 0.46, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xec4899, roughness: 0.2, clearcoat: 0.85 })
  );
  const brushNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  brushNeck.position.y = 0.3;
  const brushHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.11, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xfacc15 })
  );
  brushHead.position.set(-0.02, 0.42, 0.02);
  brush.add(brushHandle, brushNeck, brushHead);
  brush.traverse((o) => (o.userData.action = 'open_dental'));
  interactiveMeshes.push(brushHandle, brushHead);
  brushCounter.add(counterBox, brush);
  groups.bathroom.add(brushCounter);

  // --- DOCTOR CABINET SHELVES OVERLAY (Screenshot 3) ---
  const doctorGroup = new THREE.Group();
  doctorGroup.visible = false;
  groups.bathroom.add(doctorGroup);

  const docFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({
      map: createTileFloorTexture('#BFDBFE', '#93C5FD', 12, maxAnisotropy, 'rgba(255,255,255,0.5)'),
      roughness: 0.35,
    })
  );
  docFloor.rotation.x = -Math.PI / 2;
  docFloor.position.y = 0.04;
  doctorGroup.add(docFloor);

  // White side shelves with pink shelf pegs
  const shelfWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.35 });
  const pinkPegMat = new THREE.MeshPhysicalMaterial({ color: 0xec4899, roughness: 0.2, clearcoat: 0.8 });

  const makeShelfUnit = (x: number, y: number) => {
    const sg = new THREE.Group();
    sg.position.set(x, y, 0.2);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.65), shelfWhiteMat);
    const pegL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 8, 10), pinkPegMat);
    pegL.rotation.x = Math.PI / 2;
    pegL.position.set(-0.38, 0, 0.3);
    const pegR = pegL.clone();
    pegR.position.set(0.38, 0, 0.3);
    sg.add(board, pegL, pegR);
    doctorGroup.add(sg);
    return sg;
  };

  // Top-Left Shelf: X-ray + Purple Flask
  const shelfTL = makeShelfUnit(-1.42, 2.35);
  const xrayBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.56, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  xrayBoard.position.set(-0.12, 0.34, 0);
  const xrayScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.44),
    new THREE.MeshBasicMaterial({ map: createXrayTexture() })
  );
  xrayScreen.position.set(-0.12, 0.34, 0.045);
  const flask = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.42, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xc084fc, roughness: 0.15, clearcoat: 0.9 })
  );
  flask.position.set(0.3, 0.25, 0.12);
  flask.userData.action = 'doctor_medicine';
  xrayBoard.userData.action = 'doctor_medicine';
  interactiveMeshes.push(flask, xrayBoard);
  shelfTL.add(xrayBoard, xrayScreen, flask);

  // Bottom-Left Shelf: Striped Blue Bandage Cast with Yellow Star
  const shelfBL = makeShelfUnit(-1.42, 1.35);
  const bandage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.52, 18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 })
  );
  bandage.position.set(0, 0.35, 0.08);
  bandage.rotation.z = -0.35;
  bandage.userData.action = 'doctor_ice';
  interactiveMeshes.push(bandage);
  shelfBL.add(bandage);

  // Top-Right Shelf: Chattering Teeth Model + Blue Waterpik
  const shelfTR = makeShelfUnit(1.42, 2.35);
  const demoTeeth = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.075, 10, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e })
  );
  demoTeeth.position.set(-0.18, 0.22, 0.05);
  const waterpik = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.48, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.2, clearcoat: 0.8 })
  );
  waterpik.position.set(0.22, 0.32, 0.1);
  waterpik.rotation.z = 0.2;
  waterpik.userData.action = 'open_dental';
  interactiveMeshes.push(waterpik);
  shelfTR.add(demoTeeth, waterpik);

  // Bottom-Right Shelf: Yellow Tissue Box + Digital Thermometer
  const shelfBR = makeShelfUnit(1.42, 1.35);
  const tissueBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.26, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  tissueBox.position.set(0.05, 0.2, 0);
  const docTherm = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.12, 0.12),
    new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.25, clearcoat: 0.7 })
  );
  docTherm.position.set(-0.08, 0.16, 0.22);
  docTherm.userData.action = 'doctor_thermometer';
  tissueBox.userData.action = 'doctor_thermometer';
  interactiveMeshes.push(docTherm, tissueBox);
  shelfBR.add(tissueBox, docTherm);

  // --- DENTAL MODE 3D FLOATING BRUSH & SUCTION NOZZLE (Screenshot 7) ---
  const dentalPropsGroup = new THREE.Group();
  dentalPropsGroup.visible = false;
  groups.bathroom.add(dentalPropsGroup);

  const dentalBrushProp = new THREE.Group();
  dentalBrushProp.position.set(-0.36, 1.48, 1.28);
  dentalBrushProp.rotation.z = -0.18;
  const dbBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.055, 0.38, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 0.9 })
  );
  const dbNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.025, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xfecdd3 })
  );
  dbNeck.position.y = 0.26;
  const dbHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  dbHead.rotation.x = Math.PI / 2;
  dbHead.position.set(0.03, 0.34, 0.03);
  dentalBrushProp.add(dbBody, dbNeck, dbHead);

  const suctionNozzle = new THREE.Group();
  suctionNozzle.position.set(-0.02, 1.32, 1.32);
  const sucBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.24, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.2, clearcoat: 0.8 })
  );
  const sucTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.018, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9 })
  );
  sucTip.position.y = 0.18;
  suctionNozzle.add(sucBody, sucTip);

  dentalPropsGroup.add(dentalBrushProp, suctionNozzle);

  // =========================================================
  // 4. BEDROOM (Cozy Purple Room + Interactive Bedside Lamp)
  // =========================================================
  const bedShell = makeIndoorRoomShell(0x4c1d95, 0x6d28d9, 0xa78bfa);
  groups.bedroom.add(bedShell);

  const nightStand = new THREE.Group();
  nightStand.position.set(-1.55, 0, 0.55);
  const nsBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.82, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xf5f3ff, roughness: 0.55 })
  );
  nsBody.position.y = 0.41;
  nsBody.castShadow = true;
  nightStand.add(nsBody);

  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.22, 18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.4, roughness: 0.3 })
  );
  lampBase.position.y = 0.93;
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xfbbf24),
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.34, 0.38, 24),
    lampShadeMat
  );
  lampShade.position.y = 1.24;
  lampShade.userData.action = 'toggle_lamp';
  lampBase.userData.action = 'toggle_lamp';
  interactiveMeshes.push(lampShade, lampBase);
  nightStand.add(lampBase, lampShade);
  groups.bedroom.add(nightStand);

  // =========================================================
  // 5. BACKYARD & MINI-GAMES HUB (Screenshot 6: Grass, Stepping Stones, Oak Tree, Picnic Table, Grill, Blue Chest + Pickaxe/Helmet, Asphalt Runway + 1-2-3 Podium + Checkered Flag, Orange Flame Plane)
  // =========================================================
  const grassMat = new THREE.MeshStandardMaterial({
    map: createTileFloorTexture('#65A30D', '#4D7C0F', 14, maxAnisotropy, 'rgba(255,255,255,0.06)'),
    roughness: 0.9,
  });
  const grassGround = new THREE.Mesh(new THREE.CircleGeometry(28, 48), grassMat);
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.receiveShadow = true;
  groups.yard.add(grassGround);

  // Stepping Stones
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  [
    [-1.4, 0.8],
    [-0.7, 0.5],
    [-1.1, -0.35],
    [-0.45, -0.7],
  ].forEach(([sx, sz]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.05, 16), stoneMat);
    st.scale.set(1.3, 1, 0.85);
    st.position.set(sx, 0.025, sz);
    groups.yard.add(st);
  });

  // White Picket Fence behind yard
  const yardFence = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 1.15, 0.08), picketMat, 26);
  for (let i = 0; i < 26; i++) {
    const angle = -Math.PI * 0.82 + (i / 25) * Math.PI * 0.65;
    const r = 6.2;
    dummy.position.set(Math.sin(angle) * r, 0.57, -Math.cos(angle) * r + 1.0);
    dummy.rotation.set(0, -angle, 0);
    dummy.updateMatrix();
    yardFence.setMatrixAt(i, dummy.matrix);
  }
  yardFence.instanceMatrix.needsUpdate = true;
  groups.yard.add(yardFence);

  // Big Oak Tree
  const oakTree = new THREE.Group();
  oakTree.position.set(-0.35, 0, -4.3);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.65, 3.0, 16),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
  const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(1.75, 22, 18), leafMat);
  canopy1.position.set(0, 3.45, 0);
  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 16), leafMat);
  canopy2.position.set(1.15, 2.95, 0.35);
  const canopy3 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 16), leafMat);
  canopy3.position.set(-1.1, 2.95, 0.25);
  oakTree.add(trunk, canopy1, canopy2, canopy3);
  groups.yard.add(oakTree);

  // Outdoor Blue-Clothed Picnic Table + Purple Stools + BBQ Grill (Back Left)
  const patio = new THREE.Group();
  patio.position.set(-1.55, 0, -2.05);
  const patioTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.9, 0.58, 24),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.7 })
  );
  patioTable.position.y = 0.29;
  patio.add(patioTable);
  for (const [px, pz] of [
    [-0.95, 0.3],
    [0.9, -0.25],
    [0.15, 0.92],
  ]) {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.4 })
    );
    stool.position.set(px, 0.18, pz);
    patio.add(stool);
  }
  const bbqCounter = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.75, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
  );
  bbqCounter.position.set(-1.4, 0.375, -0.55);
  const bbqTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.1, 0.64),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
  );
  bbqTop.position.set(-1.4, 0.78, -0.55);
  patio.add(bbqCounter, bbqTop);
  groups.yard.add(patio);

  // Blue Treasure Chest with Pink Lock + Yellow Helmet + Pickaxe (Front Left -> Germ Blaster)
  const chestGroup = new THREE.Group();
  chestGroup.position.set(-1.35, 0, 1.55);
  chestGroup.rotation.y = 0.35;
  const chestBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.45, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
  );
  chestBox.position.y = 0.225;
  const chestLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.12, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 })
  );
  chestLid.position.y = 0.48;
  const chestLock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
  );
  chestLock.position.set(0, 0.56, 0.18);
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.25, clearcoat: 0.8 })
  );
  helmet.position.set(0.45, 0.02, 0.42);
  chestGroup.add(chestBox, chestLid, chestLock, helmet);
  chestGroup.traverse((o) => (o.userData.action = 'open_germ_blaster'));
  interactiveMeshes.push(chestBox, chestLid, helmet);
  groups.yard.add(chestGroup);

  // Dark Asphalt Runway (Right Side)
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 9.0),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(2.05, 0.02, 0.2);
  groups.yard.add(runway);
  for (let d = -3.2; d <= 3.6; d += 0.95) {
    const dash = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.45),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(2.05, 0.03, d);
    groups.yard.add(dash);
  }

  // Colorful 1-2-3 Trophy Podium + Checkered Racing Flag (Back Right -> Germ Blaster)
  const podium = new THREE.Group();
  podium.position.set(1.85, 0, -1.65);
  const p2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.52, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  p2.position.set(-0.5, 0.26, 0);
  const p1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.82, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  p1.position.set(0, 0.41, 0);
  const p3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.36, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  p3.position.set(0.5, 0.18, 0);
  const trophyCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.11, 0.42, 20),
    goldCymbalMat
  );
  trophyCup.position.set(0, 1.04, 0);
  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x78350f })
  );
  flagPole.position.set(-0.68, 0.9, -0.35);
  const checkerFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.56),
    new THREE.MeshBasicMaterial({ map: createCheckerTexture(), side: THREE.DoubleSide })
  );
  checkerFlag.position.set(-0.25, 1.52, -0.35);
  podium.add(p2, p1, p3, trophyCup, flagPole, checkerFlag);
  podium.traverse((o) => (o.userData.action = 'open_germ_blaster'));
  interactiveMeshes.push(p1, trophyCup);
  groups.yard.add(podium);

  // Orange & Red Flame-Striped Toy Airplane (Right Front -> Sky Plane Race)
  const toyPlaneGroup = new THREE.Group();
  toyPlaneGroup.position.set(1.55, 0.62, 1.48);
  toyPlaneGroup.rotation.y = -0.62;
  const orangePlaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xf97316,
    roughness: 0.22,
    clearcoat: 0.85,
  });
  const redStripeMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    roughness: 0.25,
    clearcoat: 0.8,
  });
  const planeFuselage = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.21, 0.62, 10, 18),
    orangePlaneMat
  );
  planeFuselage.rotation.z = Math.PI / 2;
  planeFuselage.castShadow = true;
  const planeWing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.05), orangePlaneMat);
  const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.055, 0.25), redStripeMat);
  const planeTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.06), redStripeMat);
  planeTail.position.set(-0.38, 0.18, 0);
  const toyPlaneProp = new THREE.Group();
  toyPlaneProp.position.set(0.5, 0, 0);
  const propBlade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.48, 0.06), goldCymbalMat);
  toyPlaneProp.add(propBlade);
  toyPlaneGroup.add(planeFuselage, planeWing, wingTip, planeTail, toyPlaneProp);
  toyPlaneGroup.traverse((o) => (o.userData.action = 'open_sky_plane'));
  interactiveMeshes.push(planeFuselage, planeWing);
  groups.yard.add(toyPlaneGroup);

  return {
    groups,
    drumPieces: { bass, snare, tom, cymbalL, cymbalR },
    doctorGroup,
    dentalPropsGroup,
    dentalBrushProp,
    lampShadeMat,
    toyPlaneProp,
    toyPlaneGroup,
    interactiveMeshes,
  };
}
