import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FLOORS, ROOM_TYPE_COLORS, BUILDING_CONFIG } from './floorData.js';
import { createFurniture } from './furniture.js';

let scene, camera, renderer, controls;
let labelsVisible = true;
let furnitureGroup, roomMeshes = [];
let selectedObject = null;
let selectedRoom = null;
let isDragging = false;
let pointerActive = false;
let dragPlane;
const offset = new THREE.Vector3();
const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
let currentFloor = '1';
let currentMode = 'orbit';
let viewLocked = false;
let orthoCamera = null;
let activeCamera = null;
let ambientLight = null;
const clock = new THREE.Clock();

// ── 씬 초기화 ──────────────────────────────────────────
export function init() {
  const container = document.getElementById('canvas-container');

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#090d16');
  scene.fog = new THREE.FogExp2('#090d16', 0.015);

  camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 500);
  camera.position.set(0, 35, 40);

  const aspect = innerWidth / innerHeight;
  const viewSize = 60;
  orthoCamera = new THREE.OrthographicCamera(
    -viewSize * aspect / 2,  viewSize * aspect / 2,
     viewSize / 2,           -viewSize / 2,
     0.1, 500
  );
  orthoCamera.position.set(0, 200, 0);
  orthoCamera.lookAt(0, 0, 0);
  activeCamera = camera;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI/2 - 0.05;
  controls.minDistance = 3;
  controls.maxDistance = 120;
  controls.enableRotate = false;
  controls.enablePan = false;
  controls.enableZoom = true;

  // 조명
  ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(20, 40, 20);
  dir.castShadow = true;
  dir.shadow.mapSize.set(2048,2048);
  dir.shadow.camera.near = 0.5;
  dir.shadow.camera.far = 200;
  const d = 50;
  Object.assign(dir.shadow.camera, {left:-d,right:d,top:d,bottom:-d});
  dir.shadow.bias = -0.0005;
  scene.add(dir);
  scene.add(new THREE.PointLight(0xffffff, 0.4, 60));

  scene.add(new THREE.GridHelper(200, 100, 0x334155, 0x1e293b));

  furnitureGroup = new THREE.Group();
  scene.add(furnitureGroup);

  // 드래그 평면
  const pg = new THREE.PlaneGeometry(500,500);
  pg.rotateX(-Math.PI/2);
  dragPlane = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({visible:false}));
  scene.add(dragPlane);

  // 이벤트
  window.addEventListener('resize', onResize);
  renderer.domElement.addEventListener('pointerdown', onPointerDown, true);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp, true);
  renderer.domElement.addEventListener('pointercancel', onPointerUp, true);
  renderer.domElement.addEventListener('pointerout', onPointerUp, true);
  window.addEventListener('keydown', onKeyDown);

  loadFloor(currentFloor);
  animate();
}

// ── 층 로드 ────────────────────────────────────────────
export function loadFloor(floorKey) {
  currentFloor = floorKey;
  // 기존 방 메시 제거
  roomMeshes.forEach(m => scene.remove(m));
  roomMeshes = [];
  clearFurniture();
  deselectObject();
  selectedRoom = null;

  const floorData = FLOORS[floorKey];
  const isRoof = floorData.isRoof;
  const wallH = isRoof ? 1.2 : BUILDING_CONFIG.wallHeight;

  floorData.rooms.forEach(room => {
    const cfg = ROOM_TYPE_COLORS[room.type] || ROOM_TYPE_COLORS.classroom;
    const group = new THREE.Group();
    group.userData = { roomId: room.id, room };

    // 바닥
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(room.w, room.d),
      new THREE.MeshStandardMaterial({ color: cfg.floor, roughness: 0.6 })
    );
    floor.rotation.x = -Math.PI/2;
    floor.receiveShadow = true;
    group.add(floor);

    if (!['stairs','toilet','solar','garden'].includes(room.type) && !room.hideStructure) {
      const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wall, roughness: 0.8, side: THREE.DoubleSide });
      if (room.doors || room.windows) {
        buildRoomWalls(group, room, wallH, wallMat);
        placeOpenings(group, room);
      } else {
        const hw = room.w/2, hd = room.d/2;
        addWall(group, room.w+0.4, wallH, 0.2, wallMat, 0, wallH/2, -hd-0.1);
        addWall(group, room.w+0.4, wallH, 0.2, wallMat, 0, wallH/2, hd+0.1);
        addWall(group, 0.2, wallH, room.d, wallMat, -hw-0.1, wallH/2, 0);
        addWall(group, 0.2, wallH, room.d, wallMat, hw+0.1, wallH/2, 0);
      }
    }

    // 방 이름 스프라이트
    const label = makeLabel(room.label, room.type);
    label.position.set(0, 0.05, 0);
    label.userData.isLabel = true;
    label.visible = labelsVisible;
    group.add(label);

    group.position.set(room.x, 0, room.z);
    scene.add(group);
    roomMeshes.push(group);
  });

  if (!isRoof) {
    addCorridorFloor(floorData.rooms);
  }
}

function addCorridorFloor(rooms) {
  if (!rooms.length) return;
  const xs = rooms.map(r => [r.x - r.w/2, r.x + r.w/2]).flat();
  const zs = rooms.map(r => [r.z - r.d/2, r.z + r.d/2]).flat();
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const w = maxX - minX, d = maxZ - minZ;
  const corridor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 })
  );
  corridor.rotation.x = -Math.PI / 2;
  corridor.position.set((minX + maxX) / 2, -0.01, (minZ + maxZ) / 2);
  corridor.receiveShadow = true;
  scene.add(corridor);
  roomMeshes.push(corridor);
}

function addWall(group, w, h, d, mat, x, y, z) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  wall.position.set(x, y, z);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);
}

// ── 개구부 있는 벽 (ExtrudeGeometry) ──────────────────
function buildWallWithOpenings(wallWidth, wallHeight, thickness, openings, material) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(wallWidth, 0);
  shape.lineTo(wallWidth, wallHeight);
  shape.lineTo(0, wallHeight);
  shape.closePath();

  openings.forEach(op => {
    const hole = new THREE.Path();
    const left = wallWidth / 2 + (op.offset || 0) - op.width / 2;
    const bottom = op.sillHeight ?? 0;
    hole.moveTo(left, bottom);
    hole.lineTo(left + op.width, bottom);
    hole.lineTo(left + op.width, bottom + op.height);
    hole.lineTo(left, bottom + op.height);
    hole.closePath();
    shape.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.isWall = true;
  return mesh;
}

function buildRoomWalls(group, room, wallH, wallMat) {
  const hw = room.w / 2, hd = room.d / 2, T = 0.2;

  const faces = {
    back:  { len: room.w, openings: [] },
    front: { len: room.w, openings: [] },
    left:  { len: room.d, openings: [] },
    right: { len: room.d, openings: [] },
  };

  (room.doors   || []).forEach(d => faces[d.wall]?.openings.push({ ...d, sillHeight: 0 }));
  (room.windows || []).forEach(w => faces[w.wall]?.openings.push(w));

  const configs = [
    { face: 'back',  ry: 0,             pos: [-hw,     0, -hd - T] },
    { face: 'front', ry: Math.PI,       pos: [ hw,     0,  hd + T] },
    { face: 'left',  ry: Math.PI / 2,   pos: [-hw - T, 0,  hd]    },
    { face: 'right', ry: -Math.PI / 2,  pos: [ hw + T, 0, -hd]    },
  ];

  configs.forEach(cfg => {
    const f = faces[cfg.face];
    const mesh = buildWallWithOpenings(f.len, wallH, T, f.openings, wallMat.clone());
    mesh.rotation.y = cfg.ry;
    mesh.position.set(...cfg.pos);
    group.add(mesh);
  });
}

function createDoorPanel(doorDef) {
  const pw = doorDef.width - 0.04;
  const ph = doorDef.height - 0.02;
  const geo = new THREE.BoxGeometry(pw, ph, 0.04);
  geo.translate(pw / 2, ph / 2, 0);
  const mesh = new THREE.Mesh(geo,
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 })
  );
  mesh.rotation.y = -0.26;
  mesh.userData.isDoor = true;
  return mesh;
}

function createWindow(winDef) {
  const group = new THREE.Group();
  const fw = winDef.width, fh = winDef.height, ft = 0.06, fb = 0.05;
  const cy = winDef.sillHeight + fh / 2;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.6, roughness: 0.3 });

  [cy + fh/2 - fb/2, cy - fh/2 + fb/2].forEach(y => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(fw, fb, ft), frameMat.clone());
    m.position.set(0, y, 0);
    group.add(m);
  });
  [-fw/2 + fb/2, fw/2 - fb/2].forEach(x => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(fb, fh, ft), frameMat.clone());
    m.position.set(x, cy, 0);
    group.add(m);
  });

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(fw - fb*2, fh - fb*2),
    new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55, roughness: 0.05, side: THREE.DoubleSide })
  );
  glass.position.set(0, cy, ft / 2 + 0.01);
  glass.userData.isGlass = true;
  group.add(glass);
  return group;
}

function placeOpenings(group, room) {
  const hd = room.d / 2;
  const hw = room.w / 2;
  const T = 0.2;

  (room.doors || []).forEach(d => {
    const panel = createDoorPanel(d);
    const ox = (d.offset || 0) - d.width / 2;
    if (d.wall === 'front') {
      panel.position.set(ox, 0, hd + T - 0.02);
    } else if (d.wall === 'back') {
      panel.position.set(-ox - (d.width - 0.04), 0, -hd - T + 0.02);
      panel.rotation.y = Math.PI - 0.26;
    } else if (d.wall === 'left') {
      panel.rotation.y = Math.PI / 2 - 0.26;
      panel.position.set(-hw - T + 0.02, 0, (d.offset || 0) - d.width / 2);
    } else if (d.wall === 'right') {
      panel.rotation.y = -Math.PI / 2 - 0.26;
      panel.position.set(hw + T - 0.02, 0, -(d.offset || 0) + d.width / 2);
    }
    group.add(panel);
  });

  (room.windows || []).forEach(w => {
    const win = createWindow(w);
    const off = w.offset || 0;
    if (w.wall === 'back') {
      win.position.set(off, 0, -hd - T/2);
    } else if (w.wall === 'front') {
      win.position.set(off, 0, hd + T/2);
      win.rotation.y = Math.PI;
    } else if (w.wall === 'left') {
      win.position.set(-hw - T/2, 0, off);
      win.rotation.y = Math.PI / 2;
    } else if (w.wall === 'right') {
      win.position.set(hw + T/2, 0, off);
      win.rotation.y = -Math.PI / 2;
    }
    group.add(win);
  });
}

function makeLabel(text, type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const cfg = ROOM_TYPE_COLORS[type] || ROOM_TYPE_COLORS.classroom;
  ctx.fillStyle = cfg.floor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(canvas);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(text.length * 0.6, 1.5, 1);
  return sp;
}

// ── 방 선택 및 가구 배치 ──────────────────────────────
export function enterRoom(room) {
  selectedRoom = room;
  controls.target.set(room.x, 0, room.z);
  if (currentMode === 'topdown') {
    orthoCamera.position.set(room.x, 200, room.z);
  } else {
    camera.position.set(room.x, 10, room.z + 10);
  }

  // 방 하이라이트
  roomMeshes.forEach(g => {
    if (g.userData.roomId === room.id) {
      g.children.forEach(c => {
        if (c.material && c.material.color) {
          c.userData.origColor = c.userData.origColor || c.material.color.getHex();
        }
      });
    }
  });

  updateRoomPanel(room);
}

export function spawnInRoom(type) {
  if (!selectedRoom) { alert('먼저 방을 클릭해서 선택해주세요!'); return; }
  const model = createFurniture(type);
  if (!model) return;
  // 방 내부 랜덤 위치
  const hw = selectedRoom.w/2 - 0.5;
  const hd = selectedRoom.d/2 - 0.5;
  model.position.set(
    selectedRoom.x + (Math.random()*2-1)*hw,
    0,
    selectedRoom.z + (Math.random()*2-1)*hd
  );
  furnitureGroup.add(model);
  selectObject(model);
}

export function spawnCustomImage(dataUrl, px = null, py = null, pz = null, ry = null, roomId = null) {
  const loader = new THREE.TextureLoader();
  loader.load(dataUrl, (texture) => {
    const aspect = texture.image.width / texture.image.height;
    const h = 1.5;
    const w = h * aspect;
    const d = 0.05; // 5cm 두께 부여 (3D 효과)
    
    const geo = new THREE.BoxGeometry(w, h, d);
    const sideMat = new THREE.MeshStandardMaterial({ color: '#dddddd' });
    const frontMat = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.05
    });
    
    // 육면체 매터리얼: 우, 좌, 상, 하, 앞, 뒤
    const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat];
    const mesh = new THREE.Mesh(geo, materials);
    mesh.position.y = h / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const group = new THREE.Group();
    group.name = '커스텀 이미지';
    group.userData = { type: 'custom_image', dataUrl: dataUrl };
    if (roomId) group.userData.roomId = roomId;
    else if (selectedRoom) group.userData.roomId = selectedRoom.id;
    group.add(mesh);

    if (px !== null && py !== null && pz !== null) {
      group.position.set(px, py, pz);
    } else if (selectedRoom) {
      const hw = selectedRoom.w/2 - 0.5;
      const hd = selectedRoom.d/2 - 0.5;
      group.position.set(
        selectedRoom.x + (Math.random()*2-1)*hw,
        0,
        selectedRoom.z + (Math.random()*2-1)*hd
      );
    }
    if (ry !== null) group.rotation.y = ry;

    furnitureGroup.add(group);
    if (px === null) selectObject(group);
  });
}

export function spawnCustomModel(url, name, px = null, py = null, pz = null, ry = null, roomId = null) {
  const loader = new GLTFLoader();
  loader.load(url, (gltf) => {
    const model = gltf.scene;

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 3) {
      const scale = 3 / maxDim;
      model.scale.setScalar(scale);
    }
    box.setFromObject(model);
    center.copy(box.getCenter(new THREE.Vector3()));

    model.position.x = -center.x;
    model.position.y = -box.min.y;
    model.position.z = -center.z;

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const group = new THREE.Group();
    group.name = name || '커스텀 3D 모델';
    group.userData = { type: 'custom_model', dataUrl: url };
    if (roomId) group.userData.roomId = roomId;
    else if (selectedRoom) group.userData.roomId = selectedRoom.id;
    group.add(model);

    if (px !== null && py !== null && pz !== null) {
      group.position.set(px, py, pz);
    } else if (selectedRoom) {
      group.position.set(selectedRoom.x, 0, selectedRoom.z);
    } else {
      group.position.set(0, 0, 0);
    }
    if (ry !== null) group.rotation.y = ry;

    furnitureGroup.add(group);
    if (px === null) selectObject(group);
  }, undefined, (error) => {
    console.error("Error loading 3D model:", error);
    alert("3D 모델을 불러오는 중 오류가 발생했습니다.");
  });
}

function clearFurniture() {
  while (furnitureGroup.children.length > 0) furnitureGroup.remove(furnitureGroup.children[0]);
}

// ── 가구 선택/해제 ────────────────────────────────────
function selectObject(obj) {
  deselectObject();
  selectedObject = obj;
  const box = new THREE.BoxHelper(obj, 0x818cf8);
  box.name = 'outline';
  obj.add(box);
  const panel = document.getElementById('selection-panel');
  if (panel) {
    panel.style.display = 'block';
    document.getElementById('selected-item-name').innerText = obj.name;
    document.getElementById('item-rotation').value = THREE.MathUtils.radToDeg(obj.rotation.y);
  }
}

export function deselectObject() {
  if (!selectedObject) return;
  const h = selectedObject.getObjectByName('outline');
  if (h) selectedObject.remove(h);
  selectedObject = null;
  const panel = document.getElementById('selection-panel');
  if (panel) panel.style.display = 'none';
}

export function deleteSelected() {
  if (!selectedObject) return;
  furnitureGroup.remove(selectedObject);
  deselectObject();
}

export function rotateSelected(deg) {
  if (selectedObject) {
    selectedObject.rotation.y = THREE.MathUtils.degToRad(deg);
    const h = selectedObject.getObjectByName('outline');
    if (h) { selectedObject.remove(h); const nb = new THREE.BoxHelper(selectedObject, 0x818cf8); nb.name='outline'; selectedObject.add(nb); }
  }
}

export function raiseSelected() {
  if (!selectedObject) return;
  selectedObject.position.y += 0.2;
  const h = selectedObject.getObjectByName('outline');
  if (h) { selectedObject.remove(h); const nb = new THREE.BoxHelper(selectedObject, 0x818cf8); nb.name='outline'; selectedObject.add(nb); }
}

export function lowerSelected() {
  if (!selectedObject) return;
  selectedObject.position.y = Math.max(0, selectedObject.position.y - 0.2);
  const h = selectedObject.getObjectByName('outline');
  if (h) { selectedObject.remove(h); const nb = new THREE.BoxHelper(selectedObject, 0x818cf8); nb.name='outline'; selectedObject.add(nb); }
}

// ── 마감재 변경 ───────────────────────────────────────
export function changeWallColor(hex) {
  if (!selectedRoom) return;
  const group = roomMeshes.find(g => g.userData.roomId === selectedRoom.id);
  if (!group) return;
  group.children.forEach(c => {
    if (c.isMesh && c.userData.isWall) c.material.color.set(hex);
    if (c.isMesh && !c.userData.isWall && !c.userData.isDoor && !c.userData.isGlass && c.geometry.type === 'BoxGeometry') c.material.color.set(hex);
  });
}

export function changeFloorColor(hex) {
  if (!selectedRoom) return;
  const group = roomMeshes.find(g => g.userData.roomId === selectedRoom.id);
  if (!group) return;
  group.children.forEach(c => {
    if (c.isMesh && c.geometry.type === 'PlaneGeometry') c.material.color.set(hex);
  });
}

// ── 포인터 이벤트 ─────────────────────────────────────
function onPointerDown(e) {
  if (viewLocked) return;

  mouse.x = (e.clientX/innerWidth)*2-1;
  mouse.y = -(e.clientY/innerHeight)*2+1;
  raycaster.setFromCamera(mouse, activeCamera);

  // 가구 클릭 먼저
  const fi = raycaster.intersectObjects(furnitureGroup.children, true);
  if (fi.length > 0) {
    let root = fi[0].object;
    while (root.parent && root.parent !== furnitureGroup) root = root.parent;
    selectObject(root);
    isDragging = true;
    pointerActive = true;
    if (controls) controls.enabled = false;
    const pi = raycaster.intersectObject(dragPlane);
    if (pi.length > 0) offset.copy(root.position).sub(pi[0].point);
    return;
  }

  // 방 클릭
  const ri = raycaster.intersectObjects(roomMeshes, true);
  if (ri.length > 0) {
    let root = ri[0].object;
    while (root.parent && root.parent.userData && !root.parent.userData.roomId && root.parent !== scene) root = root.parent;
    const g = root.parent;
    if (g && g.userData && g.userData.room) {
      enterRoom(g.userData.room);
      return;
    }
  }

  if (!viewLocked) {
    pointerActive = true;
    if (controls) {
      controls.enableRotate = currentMode === 'orbit';
      controls.enablePan = currentMode === 'topdown';
    }
  }
}

function onPointerMove(e) {
  if (!isDragging || !selectedObject) return;
  mouse.x = (e.clientX/innerWidth)*2-1;
  mouse.y = -(e.clientY/innerHeight)*2+1;
  raycaster.setFromCamera(mouse, activeCamera);
  const pi = raycaster.intersectObject(dragPlane);
  if (pi.length > 0) {
    const np = pi[0].point.clone().add(offset);
    // 방 경계 안으로 제한
    if (selectedRoom) {
      np.x = Math.max(selectedRoom.x - selectedRoom.w/2 + 0.3, Math.min(selectedRoom.x + selectedRoom.w/2 - 0.3, np.x));
      np.z = Math.max(selectedRoom.z - selectedRoom.d/2 + 0.3, Math.min(selectedRoom.z + selectedRoom.d/2 - 0.3, np.z));
    }
    selectedObject.position.set(np.x, 0, np.z);
    const h = selectedObject.getObjectByName('outline');
    if (h) { selectedObject.remove(h); const nb = new THREE.BoxHelper(selectedObject, 0x818cf8); nb.name='outline'; selectedObject.add(nb); }
  }
}

function onPointerUp() {
  isDragging = false;
  pointerActive = false;
  if (!viewLocked) {
    if (controls) {
      controls.enableRotate = false;
      controls.enablePan = false;
    }
    applyViewLockState();
  }
}

// ── 키보드 ────────────────────────────────────────────
function onKeyDown(e) {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    deleteSelected();
    return;
  }
  if (e.key === 'Escape') {
    deselectObject();
    selectedRoom = null;
    updateRoomPanel(null);
    return;
  }
  if (selectedObject) {
    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      raiseSelected();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      lowerSelected();
      return;
    }
  }
}

function applyViewLockState() {
  if (!controls) return;
  if (viewLocked) {
    controls.enabled = false;
    controls.enableRotate = false;
    controls.enablePan = false;
    return;
  }

  controls.enabled = true;
  controls.enableRotate = false;
  controls.enablePan = false;
  controls.enableZoom = true;
  if (currentMode === 'orbit') {
    controls.maxPolarAngle = Math.PI/2 - 0.05;
  } else if (currentMode === 'topdown') {
    controls.screenSpacePanning = false;
  }
}

function moveCameraToPoint(point) {
  if (currentMode === 'orbit') {
    const delta = new THREE.Vector3().subVectors(point, controls.target);
    controls.target.copy(point);
    camera.position.add(delta);
    controls.update();
  } else if (currentMode === 'topdown') {
    controls.target.copy(point);
    orthoCamera.position.set(point.x, orthoCamera.position.y, point.z);
    orthoCamera.lookAt(point.x, 0, point.z);
    controls.update();
  }
}

export function setViewLock(locked) {
  viewLocked = locked;
  applyViewLockState();
}

export function toggleViewLock() {
  viewLocked = !viewLocked;
  applyViewLockState();
  return viewLocked;
}

// ── 카메라 모드 전환 ──────────────────────────────────
export function setMode(mode) {
  currentMode = mode;
  if (mode === 'orbit') {
    scene.background = new THREE.Color('#090d16');
    scene.fog = new THREE.FogExp2('#090d16', 0.015);
    ambientLight.intensity = 0.5;
    renderer.shadowMap.enabled = true;
    controls.object = camera;
    controls.enableRotate = false;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI/2 - 0.05;
    activeCamera = camera;
    camera.position.set(0, 35, 40);
    controls.target.set(0, 0, 0);
    controls.update();
  } else if (mode === 'topdown') {
    scene.background = new THREE.Color('#f1f5f9');
    scene.fog = null;
    ambientLight.intensity = 1.8;
    renderer.shadowMap.enabled = false;
    orthoCamera.position.set(controls.target.x, 200, controls.target.z);
    orthoCamera.lookAt(controls.target.x, 0, controls.target.z);
    controls.object = orthoCamera;
    controls.enableRotate = false;
    controls.enablePan = false;
    controls.screenSpacePanning = true;
    activeCamera = orthoCamera;
    controls.update();
  }
  applyViewLockState();
}

// ── 저장/불러오기 ─────────────────────────────────────
export function saveLayout() {
  try {
    const data = furnitureGroup.children.map(c => ({
      type: c.userData.type,
      name: c.name,
      px: c.position.x, py: c.position.y, pz: c.position.z,
      ry: c.rotation.y,
      roomId: c.userData.roomId,
      dataUrl: c.userData.dataUrl
    }));
    localStorage.setItem(`jecheon_${currentFloor}`, JSON.stringify({ furniture: data }));
    alert(`${FLOORS[currentFloor].label} 인테리어 저장 완료!`);
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('저장 공간이 부족합니다. 커스텀 이미지가 너무 많거나 용량이 큽니다.');
    } else {
      alert('저장 중 오류가 발생했습니다.');
    }
  }
}

export function loadLayout() {
  const raw = localStorage.getItem(`jecheon_${currentFloor}`);
  if (!raw) { alert('저장된 데이터가 없습니다.'); return; }
  clearFurniture();
  deselectObject();
  const { furniture } = JSON.parse(raw);
  furniture.forEach(f => {
    if (f.type === 'custom_image' && f.dataUrl) {
      spawnCustomImage(f.dataUrl, f.px, f.py, f.pz, f.ry, f.roomId);
      return;
    }
    const m = createFurniture(f.type);
    if (!m) return;
    m.position.set(f.px, f.py, f.pz);
    m.rotation.y = f.ry;
    if (f.roomId) m.userData.roomId = f.roomId;
    furnitureGroup.add(m);
  });
  alert('불러오기 완료!');
}

export function toggleLabels() {
  labelsVisible = !labelsVisible;
  roomMeshes.forEach(g => {
    if (!g.children) return;
    g.children.forEach(c => {
      if (c.userData && c.userData.isLabel) c.visible = labelsVisible;
    });
  });
  return labelsVisible;
}

export function clearAll() {
  if (!confirm('이 층의 모든 가구를 초기화하시겠습니까?')) return;
  clearFurniture();
  deselectObject();
}

// ── UI 패널 업데이트 ──────────────────────────────────
function updateRoomPanel(room) {
  const panel = document.getElementById('room-info-panel');
  const title = document.getElementById('room-title');
  const desc = document.getElementById('room-desc');
  if (!panel) return;
  if (!room) {
    panel.style.display = 'none';
    return;
  }
  const cfg = ROOM_TYPE_COLORS[room.type] || ROOM_TYPE_COLORS.classroom;
  panel.style.display = 'block';
  title.innerText = `📍 ${room.label}`;
  desc.innerText = `종류: ${cfg.label} | 크기: ${room.w}m × ${room.d}m`;
}

// ── 렌더 루프 ─────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  clock.getDelta();
  controls.update();
  renderer.render(scene, activeCamera);
}

function onResize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  const aspect = innerWidth / innerHeight;
  const h = orthoCamera.top - orthoCamera.bottom;
  orthoCamera.left  = -h * aspect / 2;
  orthoCamera.right =  h * aspect / 2;
  orthoCamera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
