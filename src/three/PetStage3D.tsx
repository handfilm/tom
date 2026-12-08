import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BathroomMode,
  DentalTool,
  EquippedItems,
  FoodId,
  RoomId,
  TomMood,
  TomZone,
  ToothState,
} from '../types/game';
import {
  applyEquippedWardrobe,
  applyTeethState,
  buildKittenAndSidekick,
  KittenRig,
  updateSidekickForRoom,
} from './buildKittenModel';
import { buildRoomEnvironments, RoomsRig } from './buildRoomEnvironments';
import { createTextSpriteTexture } from './proceduralTextures';

interface Particle3D {
  mesh: THREE.Object3D;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  baseScale: number;
}

export interface PetStage3DHandle {
  triggerDrumHit: (piece: 'bass' | 'snare' | 'tom' | 'cymbal') => void;
  triggerFireExplosion: () => void;
  triggerFoamBurst: (worldPos?: THREE.Vector3) => void;
}

interface PetStage3DProps {
  room: RoomId;
  mood: TomMood;
  mouthOpen: number;
  equipped: EquippedItems;
  teeth: ToothState[];
  bathroomMode: BathroomMode;
  dentalTool: DentalTool;
  isLightsOff: boolean;
  isSick: boolean;
  isFoodHovering: boolean;
  headSpinStars: boolean;
  sidekickHopping: boolean;
  onZoneTap: (zone: TomZone) => void;
  onDrumTap: (piece: 'bass' | 'snare' | 'tom' | 'cymbal') => void;
  onFoodTap3D: (foodId: FoodId) => void;
  onToothScrub: (toothIndex: number) => void;
  onToothSticker: (toothIndex: number) => void;
  onRoomAction: (action: string) => void;
  stageApiRef: React.MutableRefObject<PetStage3DHandle | null>;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.4, 0);

export const PetStage3D: React.FC<PetStage3DProps> = ({
  room,
  mood,
  mouthOpen,
  equipped,
  teeth,
  bathroomMode,
  dentalTool,
  isLightsOff,
  isSick,
  isFoodHovering,
  headSpinStars,
  sidekickHopping,
  onZoneTap,
  onDrumTap,
  onFoodTap3D,
  onToothScrub,
  onToothSticker,
  onRoomAction,
  stageApiRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    room,
    mood,
    mouthOpen,
    equipped,
    teeth,
    bathroomMode,
    dentalTool,
    isLightsOff,
    isSick,
    isFoodHovering,
    headSpinStars,
    sidekickHopping,
  });
  stateRef.current = {
    room,
    mood,
    mouthOpen,
    equipped,
    teeth,
    bathroomMode,
    dentalTool,
    isLightsOff,
    isSick,
    isFoodHovering,
    headSpinStars,
    sidekickHopping,
  };

  const callbacksRef = useRef({
    onZoneTap,
    onDrumTap,
    onFoodTap3D,
    onToothScrub,
    onToothSticker,
    onRoomAction,
  });
  callbacksRef.current = {
    onZoneTap,
    onDrumTap,
    onFoodTap3D,
    onToothScrub,
    onToothSticker,
    onRoomAction,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x60a5fa);
    scene.fog = new THREE.FogExp2(0x60a5fa, 0.02);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 2.15, 6.2);
    camera.lookAt(_currentLook);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xfde68a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
    keyLight.position.set(3.8, 6.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.95);
    rimLight.position.set(-4.2, 4.0, -4.5);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const rig: KittenRig = buildKittenAndSidekick(maxAniso);
    scene.add(rig.root);

    const roomsRig: RoomsRig = buildRoomEnvironments(maxAniso);
    Object.values(roomsRig.groups).forEach((g) => scene.add(g));

    // Particle Pool
    const particleGroup = new THREE.Group();
    scene.add(particleGroup);
    const activeParticles: Particle3D[] = [];
    const fireMatBright = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const fireMatAmber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const fireMatSmoke = new THREE.MeshBasicMaterial({ color: 0xd97706 });
    const foamMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      clearcoat: 1,
      transparent: true,
      opacity: 0.92,
    });
    const zzzTex = createTextSpriteTexture('Z', 'transparent', '#E0E7FF');
    const zzzMat = new THREE.SpriteMaterial({ map: zzzTex, transparent: true });

    const fireGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const foamGeo = new THREE.SphereGeometry(0.05, 10, 10);

    const drumTimers: Record<'bass' | 'snare' | 'tom' | 'cymbal', number> = {
      bass: 0,
      snare: 0,
      tom: 0,
      cymbal: 0,
    };
    let armSwingPhase = 0;

    stageApiRef.current = {
      triggerDrumHit: (piece) => {
        drumTimers[piece] = 1;
        armSwingPhase = 1;
      },
      triggerFireExplosion: () => {
        // Billowing cartoon yellow/amber/orange fire cloud shooting down-right (Screenshot 5)
        for (let i = 0; i < 30; i++) {
          const mat = i % 3 === 0 ? fireMatBright : i % 3 === 1 ? fireMatAmber : fireMatSmoke;
          const m = new THREE.Mesh(fireGeo, mat);
          m.position.set(
            0.12 + (Math.random() - 0.3) * 0.3,
            2.15 + (Math.random() - 0.5) * 0.25,
            0.78
          );
          const baseScale = 0.75 + Math.random() * 1.45;
          m.scale.setScalar(baseScale);
          particleGroup.add(m);
          activeParticles.push({
            mesh: m,
            vx: 0.8 + Math.random() * 2.1,
            vy: -1.1 + Math.random() * 0.9,
            vz: 1.6 + Math.random() * 1.8,
            life: 0,
            maxLife: 0.85 + Math.random() * 0.45,
            baseScale,
          });
        }
      },
      triggerFoamBurst: (worldPos) => {
        const origin = worldPos ?? new THREE.Vector3(0, 1.72, 0.88);
        for (let i = 0; i < 7; i++) {
          const m = new THREE.Mesh(foamGeo, foamMat);
          m.position.copy(origin).add(
            new THREE.Vector3(
              (Math.random() - 0.5) * 0.22,
              (Math.random() - 0.5) * 0.14,
              0.08
            )
          );
          particleGroup.add(m);
          activeParticles.push({
            mesh: m,
            vx: (Math.random() - 0.5) * 0.9,
            vy: 0.5 + Math.random() * 0.9,
            vz: 0.3 + Math.random() * 0.5,
            life: 0,
            maxLife: 0.5 + Math.random() * 0.28,
            baseScale: 1,
          });
        }
      },
    };

    let pointerXNorm = 0;
    let pointerYNorm = 0;
    let isPointerDown = false;
    let lastScrubTime = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerXNorm = _pointer.x;
      pointerYNorm = _pointer.y;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      updatePointer(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointer, camera);

      const cur = stateRef.current;

      if (cur.room === 'bathroom' && cur.bathroomMode === 'dental') {
        const toothHits = _raycaster.intersectObjects(
          rig.teeth.map((t) => t.mesh),
          false
        );
        if (toothHits.length > 0) {
          const toothIdx = toothHits[0].object.userData.toothIndex as number;
          if (cur.dentalTool === 'toothbrush') {
            callbacksRef.current.onToothScrub(toothIdx);
            stageApiRef.current?.triggerFoamBurst(toothHits[0].point);
          } else {
            callbacksRef.current.onToothSticker(toothIdx);
          }
          return;
        }
      }

      const allTargets = [...rig.interactiveMeshes, ...roomsRig.interactiveMeshes];
      const hits = _raycaster.intersectObjects(allTargets, false);
      if (hits.length > 0) {
        const obj = hits[0].object;
        if (obj.userData.drumPiece) {
          const piece = obj.userData.drumPiece as 'bass' | 'snare' | 'tom' | 'cymbal';
          stageApiRef.current?.triggerDrumHit(piece);
          callbacksRef.current.onDrumTap(piece);
          return;
        }
        if (obj.userData.foodId) {
          callbacksRef.current.onFoodTap3D(obj.userData.foodId as FoodId);
          return;
        }
        if (obj.userData.action) {
          callbacksRef.current.onRoomAction(obj.userData.action as string);
          return;
        }
        if (obj.userData.zone) {
          callbacksRef.current.onZoneTap(obj.userData.zone as TomZone);
          return;
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      const cur = stateRef.current;
      if (
        isPointerDown &&
        cur.room === 'bathroom' &&
        cur.bathroomMode === 'dental' &&
        cur.dentalTool === 'toothbrush'
      ) {
        const now = performance.now();
        if (now - lastScrubTime < 90) return;
        lastScrubTime = now;
        _raycaster.setFromCamera(_pointer, camera);
        const toothHits = _raycaster.intersectObjects(
          rig.teeth.map((t) => t.mesh),
          false
        );
        if (toothHits.length > 0) {
          const idx = toothHits[0].object.userData.toothIndex as number;
          callbacksRef.current.onToothScrub(idx);
          stageApiRef.current?.triggerFoamBurst(toothHits[0].point);
        }
      }
    };

    const handlePointerUp = () => {
      isPointerDown = false;
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let blinkTimer = 0;
    let zzzSpawnTimer = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const cur = stateRef.current;

      const isDental = cur.room === 'bathroom' && cur.bathroomMode === 'dental';
      const isDoctor = cur.room === 'bathroom' && cur.bathroomMode === 'doctor';
      const isNight = cur.room === 'bedroom' && cur.isLightsOff;

      // 1. Toggle room & mode visibility
      (Object.keys(roomsRig.groups) as RoomId[]).forEach((rKey) => {
        roomsRig.groups[rKey].visible = cur.room === rKey;
      });
      roomsRig.doctorGroup.visible = isDoctor;
      roomsRig.dentalPropsGroup.visible = isDental;

      updateSidekickForRoom(rig, cur.room);
      rig.sidekickGroup.visible = !isDental && !isDoctor;

      // Scene Sky/Backdrop color
      const targetBg =
        cur.room === 'playroom'
          ? 0x7dd3fc
          : cur.room === 'kitchen'
            ? 0x65b864
            : cur.room === 'bathroom'
              ? isDoctor
                ? 0x86efac
                : 0x38bdf8
              : cur.room === 'bedroom'
                ? isNight
                  ? 0x0f172a
                  : 0x6d28d9
                : 0x60a5fa;
      (scene.background as THREE.Color).lerp(new THREE.Color(targetBg), 0.08);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }

      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, isNight ? 0.34 : 1.8, 5, dt);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, isNight ? 0.28 : 0.9, 5, dt);
      roomsRig.lampShadeMat.emissiveIntensity = THREE.MathUtils.damp(
        roomsRig.lampShadeMat.emissiveIntensity,
        isNight ? 1.65 : 0.35,
        6,
        dt
      );

      // 2. Camera Framing (Macro Dental / Doctor Shelves / Playroom / Kitchen / Yard)
      if (isDental) {
        _camTargetPos.set(0, 1.54, 2.15);
        _camTargetLook.set(0, 1.44, 0.58);
      } else if (isDoctor) {
        _camTargetPos.set(0, 1.85, 5.4);
        _camTargetLook.set(0, 1.32, 0);
      } else if (cur.room === 'kitchen') {
        _camTargetPos.set(0.05, 2.2, 6.45);
        _camTargetLook.set(0.05, 1.15, 0.3);
      } else if (cur.room === 'playroom') {
        _camTargetPos.set(-0.08, 2.12, 6.75);
        _camTargetLook.set(-0.05, 1.18, 0.25);
      } else {
        _camTargetPos.set(0.05, 2.05, 6.2);
        _camTargetLook.set(0.05, 1.18, 0);
      }
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5.5, dt);
      _currentLook.lerp(_camTargetLook, 1 - Math.exp(-6 * dt));
      camera.lookAt(_currentLook);

      // Move 3D Dental Brush prop gently toward pointer when scrubbing
      if (isDental) {
        const targetBrushX = isPointerDown && cur.dentalTool === 'toothbrush'
          ? THREE.MathUtils.clamp(pointerXNorm * 0.45, -0.42, 0.36)
          : -0.34;
        const targetBrushY = isPointerDown && cur.dentalTool === 'toothbrush'
          ? 1.42 + pointerYNorm * 0.2
          : 1.38 + Math.sin(elapsed * 3) * 0.02;
        roomsRig.dentalBrushProp.position.x = THREE.MathUtils.damp(
          roomsRig.dentalBrushProp.position.x,
          targetBrushX,
          14,
          dt
        );
        roomsRig.dentalBrushProp.position.y = THREE.MathUtils.damp(
          roomsRig.dentalBrushProp.position.y,
          targetBrushY,
          14,
          dt
        );
      }

      // 3. Wardrobe & Teeth State
      applyEquippedWardrobe(rig, cur.equipped, cur.room);
      const isMouthOpenAction =
        isDental ||
        isDoctor ||
        cur.isFoodHovering ||
        (cur.mood === 'talking' && cur.mouthOpen > 0.1) ||
        cur.mood === 'spicy_fire' ||
        cur.mood === 'giggling' ||
        cur.mood === 'eating';

      rig.jawGroup.visible = isMouthOpenAction;
      rig.closedSmile.visible = !isMouthOpenAction;
      applyTeethState(rig, cur.teeth, isDental || isDoctor || cur.mood === 'eating' || cur.mood === 'spicy_fire');

      const inPlayroom = cur.room === 'playroom';
      rig.drumstickLeft.visible = inPlayroom;
      rig.drumstickRight.visible = inPlayroom;

      rig.spinningStars.visible = cur.headSpinStars;
      if (cur.headSpinStars) rig.spinningStars.rotation.y += dt * 4.2;
      // Only show thermometer/icepack in Doctor mode so nothing sticks out in Playroom!
      rig.icePack.visible = isDoctor && cur.isSick;
      rig.thermometer.visible = false;
      rig.sorePawGlow.visible = isDoctor;

      rig.headMaterial.color.setHex(
        cur.mood === 'spicy_fire' ? 0xfca5a5 : isDoctor && cur.isSick ? 0xd9e3cc : 0xffffff
      );

      // 4. Cat Idle, Jump (Spicy Chili!), Giggle & Doctor Pose
      const breath = Math.sin(elapsed * 2.5) * 0.018;
      let targetCatY = 0;
      let targetCatRotZ = 0;
      if (cur.mood === 'spicy_fire') {
        targetCatY = 0.55 + Math.abs(Math.sin(elapsed * 11)) * 0.55;
        targetCatRotZ = Math.sin(elapsed * 16) * 0.14;
      } else if (cur.mood === 'giggling') {
        targetCatY = Math.abs(Math.sin(elapsed * 14)) * 0.14;
        targetCatRotZ = Math.sin(elapsed * 16) * 0.08;
      } else if (cur.mood === 'sleeping') {
        targetCatY = -0.08;
        targetCatRotZ = -0.06;
      }

      rig.bodyGroup.position.y = THREE.MathUtils.damp(rig.bodyGroup.position.y, targetCatY, 10, dt);
      rig.bodyGroup.rotation.z = THREE.MathUtils.damp(rig.bodyGroup.rotation.z, targetCatRotZ, 10, dt);
      rig.bodyGroup.scale.y = 1 + breath;

      const targetHeadRotX =
        cur.mood === 'sleeping'
          ? 0.24
          : isDental || isDoctor
            ? -0.05
            : cur.mood === 'eating'
              ? 0.12
              : -pointerYNorm * 0.1;
      const targetHeadRotY =
        cur.mood === 'listening'
          ? 0.16
          : isDental || isDoctor
            ? 0
            : pointerXNorm * 0.2;
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, targetHeadRotX, 7, dt);
      rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, targetHeadRotY, 7, dt);

      rig.leftEye.rotation.y = THREE.MathUtils.damp(
        rig.leftEye.rotation.y,
        isDental ? 0 : pointerXNorm * 0.2,
        10,
        dt
      );
      rig.rightEye.rotation.y = THREE.MathUtils.damp(
        rig.rightEye.rotation.y,
        isDental ? 0 : pointerXNorm * 0.2,
        10,
        dt
      );

      blinkTimer += dt;
      const isBlink = (blinkTimer % 3.6) > 3.45;
      const eyesClosed =
        (isBlink && !isDental) || cur.mood === 'sleeping' || cur.mood === 'purring' || isDoctor;
      const targetLidRot = eyesClosed ? -0.04 : -Math.PI * 0.68;
      rig.leftEyelid.rotation.x = THREE.MathUtils.damp(rig.leftEyelid.rotation.x, targetLidRot, 18, dt);
      rig.rightEyelid.rotation.x = THREE.MathUtils.damp(rig.rightEyelid.rotation.x, targetLidRot, 18, dt);

      const earBase = cur.mood === 'listening' ? 0.14 : 0;
      rig.leftEar.rotation.z = 0.54 + earBase + Math.sin(elapsed * 2) * 0.025;
      rig.rightEar.rotation.z = -0.54 - earBase - Math.sin(elapsed * 2) * 0.025;
      const browLift = cur.mood === 'surprised' || cur.mood === 'spicy_fire' ? 0.06 : 0;
      rig.leftEyebrow.position.y = THREE.MathUtils.damp(rig.leftEyebrow.position.y, 0.28 + browLift, 12, dt);
      rig.rightEyebrow.position.y = THREE.MathUtils.damp(rig.rightEyebrow.position.y, 0.28 + browLift, 12, dt);

      const targetJaw = isDental
        ? 0.72
        : isDoctor
          ? 0.65
          : cur.isFoodHovering
            ? 0.58
            : cur.mood === 'talking'
              ? 0.12 + cur.mouthOpen * 0.55
              : cur.mood === 'spicy_fire'
                ? 0.66
                : cur.mood === 'giggling' || cur.mood === 'eating'
                  ? 0.28 + Math.abs(Math.sin(elapsed * 14)) * 0.22
                  : 0.0;
      rig.jawGroup.rotation.x = THREE.MathUtils.damp(rig.jawGroup.rotation.x, targetJaw, 16, dt);

      rig.tailSegments.forEach((seg, idx) => {
        seg.rotation.z = Math.sin(elapsed * 3.2 - idx * 0.55) * 0.22;
      });

      if (armSwingPhase > 0) {
        armSwingPhase = Math.max(0, armSwingPhase - dt * 4);
        rig.leftArm.rotation.x = -Math.sin(armSwingPhase * Math.PI) * 0.55;
        rig.rightArm.rotation.x = -Math.sin(armSwingPhase * Math.PI) * 0.55;
      } else if (isDoctor) {
        rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0.1, 8, dt);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -0.45, 8, dt);
        rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0.55, 8, dt);
      } else {
        const idleArmX = inPlayroom ? -0.15 : 0.12;
        rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, idleArmX, 8, dt);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, idleArmX, 8, dt);
        rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0, 8, dt);
      }

      // Sidekick Bounce
      const sidekickBaseY =
        cur.room === 'playroom'
          ? 0.94
          : cur.room === 'kitchen' || cur.room === 'bedroom'
            ? 0.54
            : 0.02;
      const sidekickBounce = cur.sidekickHopping
        ? Math.abs(Math.sin(elapsed * 14)) * 0.45
        : cur.mood === 'sleeping'
          ? 0
          : Math.abs(Math.sin(elapsed * 3.4)) * 0.06;
      rig.sidekickBody.position.y = sidekickBaseY + sidekickBounce;
      rig.sidekickBody.rotation.z = cur.sidekickHopping ? Math.sin(elapsed * 16) * 0.14 : 0;

      // Drum Kit Hit Bounces
      const dMap: Array<['bass' | 'snare' | 'tom' | 'cymbal', THREE.Group]> = [
        ['bass', roomsRig.drumPieces.bass],
        ['snare', roomsRig.drumPieces.snare],
        ['tom', roomsRig.drumPieces.tom],
        ['cymbal', roomsRig.drumPieces.cymbalL],
      ];
      dMap.forEach(([key, grp]) => {
        if (drumTimers[key] > 0) {
          drumTimers[key] = Math.max(0, drumTimers[key] - dt * 4.8);
          const s = 1 + Math.sin(drumTimers[key] * Math.PI) * 0.18;
          grp.scale.set(s, 1 / Math.sqrt(s), s);
          if (key === 'cymbal') {
            roomsRig.drumPieces.cymbalL.rotation.z = Math.sin(elapsed * 28) * 0.15 * drumTimers[key];
            roomsRig.drumPieces.cymbalR.rotation.z = -Math.sin(elapsed * 28) * 0.15 * drumTimers[key];
          }
        } else {
          grp.scale.set(1, 1, 1);
        }
      });

      if (cur.room === 'yard') {
        roomsRig.toyPlaneProp.rotation.x += dt * 14;
      }

      if (isNight) {
        zzzSpawnTimer += dt;
        if (zzzSpawnTimer > 1.25) {
          zzzSpawnTimer = 0;
          const sp = new THREE.Sprite(zzzMat);
          sp.position.set(0.4 + Math.random() * 0.3, 2.6, 0.3);
          sp.scale.setScalar(0.32);
          particleGroup.add(sp);
          activeParticles.push({
            mesh: sp,
            vx: 0.25,
            vy: 0.9,
            vz: 0,
            life: 0,
            maxLife: 1.8,
            baseScale: 0.35,
          });
        }
      }

      for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particleGroup.remove(p.mesh);
          activeParticles.splice(i, 1);
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const fade = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(Math.max(0.05, p.baseScale * fade));
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stageApiRef]);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />;
};
