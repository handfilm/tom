import * as THREE from 'three';
import { RoomId } from '../types/game';
import { createTileFloorTexture } from './proceduralTextures';

export interface RoomsRig {
  groups: Record<RoomId, THREE.Group>;
  drumPieces: {
    bass: THREE.Group;
    snare: THREE.Group;
    tom: THREE.Group;
    cymbalL: THREE.Group;
    cymbalR: THREE.Group;
  };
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

  // =========================================================
  // 1. PLAYROOM & MUSIC ROOM (Blue/Purple Court + 3D Drum Kit)
  // =========================================================
  const playShell = makeIndoorRoomShell(
    0x6366f1,
    createTileFloorTexture('#3B82F6', '#60A5FA', 10, maxAnisotropy),
    0x7c3aed
  );
  groups.playroom.add(playShell);

  // Court arc markings on floor
  const courtRing = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 2.66, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  courtRing.rotation.x = -Math.PI / 2;
  courtRing.position.y = 0.03;
  groups.playroom.add(courtRing);

  // 3D Drum Kit positioned ergonomically in front/sides so Tom stands behind it holding sticks!
  const drumKit = new THREE.Group();
  drumKit.position.set(-0.25, 0, 1.15);
  groups.playroom.add(drumKit);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.16,
  });
  const drumHeadMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.55 });
  const redShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    roughness: 0.25,
    clearcoat: 0.9,
  });
  const goldCymbalMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.5,
  });

  // Bass Drum
  const bass = new THREE.Group();
  bass.position.set(0, 0.44, 0.12);
  const bassShell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.44, 28), redShellMat);
  bassShell.rotation.x = Math.PI / 2;
  bassShell.castShadow = true;
  const bassFront = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), drumHeadMat);
  bassFront.position.z = 0.225;
  const bassRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 12, 28), chromeMat);
  bassRim.position.z = 0.22;
  bass.add(bassShell, bassFront, bassRim);
  bass.traverse((o) => {
    o.userData.drumPiece = 'bass';
  });
  interactiveMeshes.push(bassShell, bassFront);
  drumKit.add(bass);

  // Snare Drum (Left)
  const snare = new THREE.Group();
  snare.position.set(-0.68, 0.62, 0.02);
  const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.6, 12), chromeMat);
  snareStand.position.y = -0.32;
  const snareBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 24), chromeMat);
  snareBody.castShadow = true;
  const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.23, 24), drumHeadMat);
  snareHead.rotation.x = -Math.PI / 2;
  snareHead.position.y = 0.082;
  snare.add(snareStand, snareBody, snareHead);
  snare.traverse((o) => {
    o.userData.drumPiece = 'snare';
  });
  interactiveMeshes.push(snareBody, snareHead);
  drumKit.add(snare);

  // Floor Tom (Right)
  const tom = new THREE.Group();
  tom.position.set(0.68, 0.56, 0.02);
  const tomStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.52, 12), chromeMat);
  tomStand.position.y = -0.28;
  const tomBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.28, 24), redShellMat);
  tomBody.castShadow = true;
  const tomHead = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), drumHeadMat);
  tomHead.rotation.x = -Math.PI / 2;
  tomHead.position.y = 0.142;
  tom.add(tomStand, tomBody, tomHead);
  tom.traverse((o) => {
    o.userData.drumPiece = 'tom';
  });
  interactiveMeshes.push(tomBody, tomHead);
  drumKit.add(tom);

  // Shiny Gold Cymbals (Left & Right)
  const makeCymbal = (x: number, y: number, side: 'L' | 'R') => {
    const cg = new THREE.Group();
    cg.position.set(x, y, -0.05);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, y, 10), chromeMat);
    pole.position.y = -y / 2;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.02, 28), goldCymbalMat);
    disc.rotation.z = side === 'L' ? 0.18 : -0.18;
    disc.castShadow = true;
    disc.userData.drumPiece = 'cymbal';
    cg.add(pole, disc);
    interactiveMeshes.push(disc);
    drumKit.add(cg);
    return cg;
  };
  const cymbalL = makeCymbal(-0.88, 1.08, 'L');
  const cymbalR = makeCymbal(0.88, 1.08, 'R');

  // =========================================================
  // 2. KITCHEN (Green/Cream + Counter Blender + Blue Dining Table + 3 Plates)
  // =========================================================
  const kitShell = makeIndoorRoomShell(
    0xa7f3d0,
    createTileFloorTexture('#FEF3C7', '#FDE68A', 10, maxAnisotropy)
  );
  groups.kitchen.add(kitShell);

  // Back Kitchen Counter + 3D Blender
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.2, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.45 })
  );
  counter.position.set(-1.6, 0.6, -2.1);
  counter.castShadow = true;
  counter.receiveShadow = true;
  groups.kitchen.add(counter);

  const blender = new THREE.Group();
  blender.position.set(-1.4, 1.2, -1.9);
  const bBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.24, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.25, clearcoat: 0.8 })
  );
  bBase.position.y = 0.12;
  const bJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.13, 0.44, 20),
    new THREE.MeshPhysicalMaterial({ color: 0x86efac, roughness: 0.12, transparent: true, opacity: 0.82 })
  );
  bJar.position.y = 0.45;
  const bLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  bLid.position.y = 0.7;
  blender.add(bBase, bJar, bLid);
  groups.kitchen.add(blender);

  // Round Blue-Clothed Dining Table in front of Tom
  const table = new THREE.Group();
  table.position.set(0, 0, 1.48);
  groups.kitchen.add(table);

  const tableCloth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.24, 0.72, 32),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.78 })
  );
  tableCloth.position.y = 0.36;
  tableCloth.castShadow = true;
  tableCloth.receiveShadow = true;
  const tableRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.04, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.65 })
  );
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.y = 0.72;
  table.add(tableCloth, tableRim);

  // 3 White Plates with 3D Food Items
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 0.9 });
  const platePositions: Array<[number, number, string]> = [
    [-0.64, 0.12, 'macaron'],
    [0.0, 0.24, 'burger'],
    [0.64, 0.12, 'chili'],
  ];
  platePositions.forEach(([px, pz, foodId]) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.04, 24), plateMat);
    plate.position.set(px, 0.74, pz);
    plate.receiveShadow = true;
    plate.userData.foodId = foodId;
    interactiveMeshes.push(plate);
    table.add(plate);
  });

  // Plate 1: 3D Blue Macaron
  const macaron = new THREE.Group();
  macaron.position.set(-0.64, 0.81, 0.12);
  const macShellMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
  const macTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), macShellMat);
  macTop.scale.set(1, 0.48, 1);
  macTop.position.y = 0.05;
  const macCream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.5 })
  );
  const macBot = macTop.clone();
  macBot.position.y = -0.04;
  macaron.add(macTop, macCream, macBot);
  macaron.traverse((o) => (o.userData.foodId = 'macaron'));
  interactiveMeshes.push(macTop);
  table.add(macaron);

  // Plate 2: 3D Burger
  const burger = new THREE.Group();
  burger.position.set(0, 0.8, 0.24);
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
  const bunTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
  bunTop.position.y = 0.05;
  const patty = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
  );
  patty.position.y = 0.01;
  const lettuce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
  );
  lettuce.position.y = 0.04;
  const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.05, 18), bunMat);
  bunBot.position.y = -0.03;
  burger.add(bunTop, patty, lettuce, bunBot);
  burger.traverse((o) => (o.userData.foodId = 'burger'));
  interactiveMeshes.push(bunTop);
  table.add(burger);

  // Plate 3: 3D Red Chili Pepper
  const chili = new THREE.Group();
  chili.position.set(0.64, 0.82, 0.12);
  const chiliCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.04, 0),
    new THREE.Vector3(0, -0.01, 0),
    new THREE.Vector3(0.12, 0.05, 0),
  ]);
  const chiliBody = new THREE.Mesh(
    new THREE.TubeGeometry(chiliCurve, 16, 0.052, 12, false),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.2, clearcoat: 0.9 })
  );
  const chiliStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.02, 0.08, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
  );
  chiliStem.position.set(-0.12, 0.08, 0);
  chiliStem.rotation.z = 0.6;
  chili.add(chiliBody, chiliStem);
  chili.traverse((o) => (o.userData.foodId = 'chili'));
  interactiveMeshes.push(chiliBody);
  table.add(chili);

  // =========================================================
  // 3. BATHROOM & DOCTOR CARE
  // =========================================================
  const bathShell = makeIndoorRoomShell(
    0x7dd3fc,
    createTileFloorTexture('#E0F2FE', '#BAE6FD', 12, maxAnisotropy),
    0x9333ea
  );
  groups.bathroom.add(bathShell);

  // White 3D Bathtub (Left)
  const tub = new THREE.Group();
  tub.position.set(-2.35, 0, -0.85);
  tub.rotation.y = 0.45;
  const tubOuter = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.75, 1.4, 12, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 0.9 })
  );
  tubOuter.rotation.z = Math.PI / 2;
  tubOuter.scale.set(0.7, 1, 0.95);
  tubOuter.position.y = 0.55;
  tubOuter.castShadow = true;
  tub.add(tubOuter);
  groups.bathroom.add(tub);

  // 3D Toilet (Right)
  const toilet = new THREE.Group();
  toilet.position.set(2.3, 0, -0.95);
  toilet.rotation.y = -0.45;
  const porcMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 0.95 });
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 20), porcMat);
  tBase.position.y = 0.22;
  const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.28, 20), porcMat);
  tBowl.position.y = 0.52;
  const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.3), porcMat);
  tTank.position.set(0, 0.85, -0.22);
  toilet.add(tBase, tBowl, tTank);
  groups.bathroom.add(toilet);

  // Round Bubble Mirror (Back Wall)
  const mirror = new THREE.Group();
  mirror.position.set(0, 2.75, -2.8);
  const mFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.1, 14, 32),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.2, clearcoat: 0.8 })
  );
  const mGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, metalness: 0.85, roughness: 0.08 })
  );
  mirror.add(mFrame, mGlass);
  groups.bathroom.add(mirror);

  // Green-Cross First-Aid Bag + Rainbow Electric Toothbrush on side stand
  const careStand = new THREE.Group();
  careStand.position.set(-1.55, 0, 1.0);
  const standPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 0.72, 20),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  standPedestal.position.y = 0.36;
  standPedestal.castShadow = true;
  careStand.add(standPedestal);

  // First-Aid Bag
  const medBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.24),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 0.5 })
  );
  medBag.position.set(-0.1, 0.88, 0);
  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.2, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x10b981 })
  );
  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.07, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x10b981 })
  );
  medBag.add(crossV, crossH);
  medBag.userData.action = 'open_doctor';
  interactiveMeshes.push(medBag);
  careStand.add(medBag);

  // Rainbow Electric Toothbrush
  const brush = new THREE.Group();
  brush.position.set(0.22, 0.96, 0.05);
  brush.rotation.z = -0.22;
  const brushHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.045, 0.45, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 0.8 })
  );
  const brushHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.14, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
  );
  brushHead.position.set(0, 0.26, 0.03);
  brush.add(brushHandle, brushHead);
  brush.userData.action = 'open_dental';
  interactiveMeshes.push(brushHandle, brushHead);
  careStand.add(brush);
  groups.bathroom.add(careStand);

  // =========================================================
  // 4. BEDROOM (Cozy Bed + Interactive Bedside Lamp)
  // =========================================================
  const bedShell = makeIndoorRoomShell(0x4c1d95, 0x6d28d9, 0xa78bfa);
  groups.bedroom.add(bedShell);

  // Cozy Bedside Table & Interactive Lamp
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
  // 5. BACKYARD & MINI-GAMES HUB (Grass + Picket Fence + Oak Tree + Trophy + Toy Plane)
  // =========================================================
  const grassMat = new THREE.MeshStandardMaterial({
    map: createTileFloorTexture('#4ADE80', '#22C55E', 14, maxAnisotropy),
    roughness: 0.88,
  });
  const grassGround = new THREE.Mesh(new THREE.CircleGeometry(28, 48), grassMat);
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.receiveShadow = true;
  groups.yard.add(grassGround);

  // White Picket Fence Perimeter (InstancedMesh!)
  const fencePostGeo = new THREE.BoxGeometry(0.24, 1.15, 0.08);
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  const postCount = 26;
  const fencePosts = new THREE.InstancedMesh(fencePostGeo, fenceMat, postCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < postCount; i++) {
    const angle = -Math.PI * 0.85 + (i / (postCount - 1)) * Math.PI * 0.7;
    const r = 6.2;
    dummy.position.set(Math.sin(angle) * r, 0.57, -Math.cos(angle) * r + 1.2);
    dummy.rotation.set(0, -angle, 0);
    dummy.updateMatrix();
    fencePosts.setMatrixAt(i, dummy.matrix);
  }
  fencePosts.instanceMatrix.needsUpdate = true;
  fencePosts.computeBoundingSphere();
  groups.yard.add(fencePosts);

  // Big Oak Tree (Back Left)
  const oakTree = new THREE.Group();
  oakTree.position.set(-3.2, 0, -2.5);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.58, 2.8, 16),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
  const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 22, 18), leafMat);
  canopy1.position.set(0, 3.2, 0);
  canopy1.castShadow = true;
  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 16), leafMat);
  canopy2.position.set(0.95, 2.75, 0.35);
  const canopy3 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 16), leafMat);
  canopy3.position.set(-0.9, 2.85, 0.25);
  oakTree.add(trunk, canopy1, canopy2, canopy3);
  groups.yard.add(oakTree);

  // Gold 1st-Place Trophy Podium (Left Front -> Germ Blaster)
  const podium = new THREE.Group();
  podium.position.set(-1.6, 0, 1.15);
  const podBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.55, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 })
  );
  podBase.position.y = 0.275;
  podBase.castShadow = true;
  const trophyCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.12, 0.4, 20),
    goldCymbalMat
  );
  trophyCup.position.y = 0.78;
  trophyCup.userData.action = 'open_germ_blaster';
  podBase.userData.action = 'open_germ_blaster';
  interactiveMeshes.push(trophyCup, podBase);
  podium.add(podBase, trophyCup);
  groups.yard.add(podium);

  // Red/Blue Propeller Toy Airplane (Right Front -> Sky Plane Race)
  const toyPlaneGroup = new THREE.Group();
  toyPlaneGroup.position.set(1.55, 0.55, 1.35);
  toyPlaneGroup.rotation.y = -0.55;
  const planeFuselage = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.52, 10, 18),
    redShellMat
  );
  planeFuselage.rotation.z = Math.PI / 2;
  planeFuselage.castShadow = true;
  const planeWing = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.04, 0.85),
    new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.25, clearcoat: 0.8 })
  );
  const planeTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.2, 0.05),
    new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.25, clearcoat: 0.8 })
  );
  planeTail.position.set(-0.34, 0.14, 0);
  const toyPlaneProp = new THREE.Group();
  toyPlaneProp.position.set(0.45, 0, 0);
  const propBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.05), goldCymbalMat);
  toyPlaneProp.add(propBlade);
  toyPlaneGroup.add(planeFuselage, planeWing, planeTail, toyPlaneProp);
  toyPlaneGroup.traverse((o) => (o.userData.action = 'open_sky_plane'));
  interactiveMeshes.push(planeFuselage, planeWing);
  groups.yard.add(toyPlaneGroup);

  return {
    groups,
    drumPieces: { bass, snare, tom, cymbalL, cymbalR },
    lampShadeMat,
    toyPlaneProp,
    toyPlaneGroup,
    interactiveMeshes,
  };
}
