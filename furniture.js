/**
 * furniture.js
 * 3D 가구 프로시저럴 모델 생성 함수들
 */
import * as THREE from 'three';

export function createStudentDesk() {
  const group = new THREE.Group();
  group.name = '학생 책걸상';
  group.userData = { type: 'desk_student' };
  const legMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.2 });

  // 책상판
  group.add(mesh(new THREE.BoxGeometry(0.7, 0.04, 0.5), { color: 0xb45309, roughness: 0.5 }, 0, 0.73, 0));
  // 서랍
  group.add(mesh(new THREE.BoxGeometry(0.58, 0.08, 0.38), { color: 0x475569 }, 0, 0.65, 0));
  // 다리 4개
  legs(group, legMat, 0.3, 0.2, 0.35, 0.7);

  // 의자
  const chair = new THREE.Group();
  chair.position.set(0, 0, 0.45);
  chair.add(mesh(new THREE.BoxGeometry(0.38, 0.03, 0.38), { color: 0xd97706 }, 0, 0.42, 0));
  chair.add(mesh(new THREE.BoxGeometry(0.38, 0.18, 0.03), { color: 0xd97706 }, 0, 0.72, 0.17));
  legs(chair, legMat, 0.16, 0.16, 0.2, 0.4);
  group.add(chair);
  return group;
}

export function createTeacherDesk() {
  const group = new THREE.Group();
  group.name = '교사 교단/책상';
  group.userData = { type: 'desk_teacher' };
  group.add(mesh(new THREE.BoxGeometry(1.6, 0.74, 0.8), { color: 0x451a03, roughness: 0.4 }, 0, 0.37, 0));
  group.add(mesh(new THREE.BoxGeometry(1.68, 0.04, 0.86), { color: 0x78350f, roughness: 0.3 }, 0, 0.76, 0));

  const chair = new THREE.Group();
  chair.position.set(0, 0, -0.6);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 });
  chair.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04), baseMat, 0, 0.08, 0));
  chair.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3), baseMat, 0, 0.23, 0));
  chair.add(mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), { color: 0x0f172a }, 0, 0.42, 0));
  chair.add(mesh(new THREE.BoxGeometry(0.46, 0.5, 0.06), { color: 0x0f172a }, 0, 0.72, -0.21));
  group.add(chair);
  return group;
}

export function createBlackboard() {
  const group = new THREE.Group();
  group.name = '전자 칠판';
  group.userData = { type: 'blackboard' };
  group.add(mesh(new THREE.BoxGeometry(3.6, 1.6, 0.06), { color: 0x64748b, metalness: 0.9, roughness: 0.1 }, 0, 1.6, 0));
  group.add(mesh(new THREE.BoxGeometry(3.48, 1.48, 0.02), { color: 0x020617, roughness: 0.05, metalness: 0.9 }, 0, 1.6, 0.03));
  group.add(mesh(new THREE.BoxGeometry(3.44, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: 0x4f46e5 }), 0, 0.88, 0.04));
  return group;
}

export function createCabinet() {
  const group = new THREE.Group();
  group.name = '사물함 캐비닛';
  group.userData = { type: 'cabinet' };
  group.add(mesh(new THREE.BoxGeometry(1.2, 1.8, 0.45), { color: 0xd1d5db, roughness: 0.6 }, 0, 0.9, 0));
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x6b7280 });
  [-0.2, 0, 0.2].forEach(x => {
    group.add(mesh(new THREE.BoxGeometry(0.005, 1.76, 0.01), lineMat, x, 0.9, 0.226));
  });
  [0.45, 0.9, 1.35].forEach(y => {
    group.add(mesh(new THREE.BoxGeometry(1.16, 0.005, 0.01), lineMat, 0, y, 0.226));
  });
  return group;
}

export function createBookshelf() {
  const group = new THREE.Group();
  group.name = '도서 책장';
  group.userData = { type: 'bookshelf' };
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
  group.add(mesh(new THREE.BoxGeometry(1.4, 2.0, 0.38), woodMat, 0, 1.0, 0));
  [0.4, 0.8, 1.2, 1.6].forEach(h => {
    group.add(mesh(new THREE.BoxGeometry(1.3, 0.04, 0.34), woodMat, 0, h, 0.02));
  });
  const colors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899];
  [0.02, 0.42, 0.82, 1.22, 1.62].forEach(sy => {
    let cx = -0.58;
    while (cx < 0.55) {
      const bw = 0.02 + Math.random() * 0.03;
      const bh = 0.16 + Math.random() * 0.08;
      group.add(mesh(new THREE.BoxGeometry(bw, bh, 0.24), { color: colors[Math.floor(Math.random() * colors.length)], roughness: 0.6 }, cx + bw / 2, sy + bh / 2, 0.04));
      cx += bw + 0.01 + Math.random() * 0.02;
    }
  });
  return group;
}

export function createPlant() {
  const group = new THREE.Group();
  group.name = '실내 화분';
  group.userData = { type: 'plant' };
  group.add(mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.45, 12), { color: 0xd97706, roughness: 0.8 }, 0, 0.225, 0));
  group.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 12), { color: 0x451a03, roughness: 0.9 }, 0, 0.44, 0));
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });
  [[0,0.6,0],[0.15,0.45,0.1],[-0.15,0.5,-0.1],[-0.1,0.35,0.15],[0.12,0.32,-0.12]].forEach(p => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), leafMat);
    leaf.scale.set(1.2, 0.8, 1);
    leaf.position.set(p[0], 0.45 + p[1], p[2]);
    leaf.castShadow = true;
    group.add(leaf);
  });
  return group;
}

export function createScienceTable() {
  const group = new THREE.Group();
  group.name = '과학 실험대';
  group.userData = { type: 'science_table' };
  group.add(mesh(new THREE.BoxGeometry(2.0, 0.76, 1.0), { color: 0x334155, roughness: 0.5 }, 0, 0.38, 0));
  group.add(mesh(new THREE.BoxGeometry(2.04, 0.04, 1.04), { color: 0xf1f5f9, roughness: 0.2 }, 0, 0.78, 0));
  // 비커들
  const beakerMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.5, roughness: 0.1, transmission: 0.9 });
  group.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8), beakerMat, -0.6, 0.86, 0.2));
  group.add(mesh(new THREE.CylinderGeometry(0.02, 0.08, 0.14, 8), beakerMat, 0.6, 0.87, -0.2));
  return group;
}

export function createComputerDesk() {
  const group = new THREE.Group();
  group.name = '스마트 컴퓨터 데스크';
  group.userData = { type: 'computer_desk' };
  group.add(mesh(new THREE.BoxGeometry(1.2, 0.72, 0.7), { color: 0x1e293b, roughness: 0.6 }, 0, 0.36, 0));
  group.add(mesh(new THREE.BoxGeometry(1.24, 0.04, 0.74), { color: 0xd97706, roughness: 0.5 }, 0, 0.74, 0));
  // 모니터
  const mon = new THREE.Group();
  mon.position.set(0, 0.76, -0.15);
  mon.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18), { color: 0x0f172a }, 0, 0.09, 0));
  mon.add(mesh(new THREE.BoxGeometry(0.6, 0.36, 0.03), { color: 0x0f172a }, 0, 0.26, 0));
  mon.add(mesh(new THREE.BoxGeometry(0.57, 0.33, 0.01), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }), 0, 0.26, 0.015));
  group.add(mon);
  group.add(mesh(new THREE.BoxGeometry(0.4, 0.01, 0.15), { color: 0x334155 }, -0.05, 0.765, 0.14));
  return group;
}

export function createPrinter() {
  const group = new THREE.Group();
  group.name = '프린터기';
  group.userData = { type: 'printer' };
  group.add(mesh(new THREE.BoxGeometry(0.7, 0.35, 0.55), { color: 0xf8fafc, roughness: 0.5 }, 0, 0.175, 0));
  group.add(mesh(new THREE.BoxGeometry(0.64, 0.1, 0.48), { color: 0x1f2937, roughness: 0.4 }, 0, 0.33, -0.04));
  group.add(mesh(new THREE.BoxGeometry(0.45, 0.02, 0.28), { color: 0xe2e8f0, roughness: 0.3 }, 0, 0.26, 0.18));
  group.add(mesh(new THREE.BoxGeometry(0.14, 0.08, 0.02), { color: 0x111827, roughness: 0.4 }, -0.22, 0.24, 0.25));
  return group;
}

export function createWallAC() {
  const group = new THREE.Group();
  group.name = '벽걸이 에어컨';
  group.userData = { type: 'wall_ac' };
  group.add(mesh(new THREE.BoxGeometry(1.4, 0.3, 0.25), { color: 0xf8fafc, roughness: 0.5 }, 0, 0.15, 0));
  group.add(mesh(new THREE.BoxGeometry(1.3, 0.18, 0.02), { color: 0xcbd5e1, roughness: 0.4 }, 0, 0.15, 0.14));
  for (let x = -0.55; x <= 0.55; x += 0.22) {
    group.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), { color: 0x94a3b8, roughness: 0.6 }, x, 0.15, 0.13));
  }
  return group;
}

export function createNoticeBoard() {
  const group = new THREE.Group();
  group.name = '게시판';
  group.userData = { type: 'notice_board' };
  group.add(mesh(new THREE.BoxGeometry(1.0, 0.7, 0.06), { color: 0xf8fafc, roughness: 0.6 }, 0, 0.35, 0));
  group.add(mesh(new THREE.BoxGeometry(1.04, 0.74, 0.02), { color: 0x64748b, roughness: 0.5 }, 0, 0.35, -0.03));
  const pinColors = [0xef4444, 0x22c55e, 0x2563eb, 0xfacc15];
  pinColors.forEach((col, idx) => {
    group.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), { color: col, roughness: 0.4 }, -0.34 + idx * 0.22, 0.45, 0.02));
  });
  return group;
}

export function createTrashCan() {
  const group = new THREE.Group();
  group.name = '쓰레기통';
  group.userData = { type: 'trash_can' };
  group.add(mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.4, 16), { color: 0x475569, roughness: 0.6 }, 0, 0.2, 0));
  group.add(mesh(new THREE.TorusGeometry(0.27, 0.03, 12, 24), { color: 0x1e293b, roughness: 0.7 }, 0, 0.4, 0));
  return group;
}

export function createRefrigerator() {
  const group = new THREE.Group();
  group.name = '냉장고';
  group.userData = { type: 'refrigerator' };
  group.add(mesh(new THREE.BoxGeometry(0.8, 1.8, 0.7), { color: 0xe2e8f0, roughness: 0.5 }, 0, 0.9, 0));
  group.add(mesh(new THREE.BoxGeometry(0.76, 0.02, 0.04), { color: 0x94a3b8, roughness: 0.6 }, 0, 1.05, 0.36));
  group.add(mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), { color: 0x475569, roughness: 0.6 }, -0.27, 0.8, 0.36));
  group.add(mesh(new THREE.BoxGeometry(0.02, 0.4, 0.02), { color: 0x475569, roughness: 0.6 }, 0.27, 0.35, 0.36));
  return group;
}

export function createWallTV() {
  const group = new THREE.Group();
  group.name = '벽걸이 TV';
  group.userData = { type: 'wall_tv' };
  group.add(mesh(new THREE.BoxGeometry(1.2, 0.7, 0.05), { color: 0x1f2937, roughness: 0.3 }, 0, 0.35, 0));
  group.add(mesh(new THREE.BoxGeometry(1.08, 0.58, 0.01), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 }), 0, 0.35, 0.03));
  group.add(mesh(new THREE.BoxGeometry(0.18, 0.02, 0.02), { color: 0x475569, roughness: 0.6 }, 0, 0.1, 0));
  return group;
}

export function createSolarPanel() {
  const group = new THREE.Group();
  group.name = '태양광 패널';
  group.userData = { type: 'solar_panel' };
  const standMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2), standMat);
  legL.position.set(-0.7, 0.6, 0); legL.rotation.z = 0.2; legL.castShadow = true;
  group.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2), standMat);
  legR.position.set(0.7, 0.6, 0); legR.rotation.z = -0.2; legR.castShadow = true;
  group.add(legR);

  const pf = new THREE.Group();
  pf.position.set(0, 1.1, 0); pf.rotation.x = -0.4;
  pf.add(mesh(new THREE.BoxGeometry(1.8, 1.1, 0.05), { color: 0x334155, metalness: 0.8 }, 0, 0, 0));
  pf.add(mesh(new THREE.BoxGeometry(1.72, 1.02, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, metalness: 0.9, roughness: 0.1, transmission: 0.5 }), 0, 0, 0.03));
  const lm = new THREE.MeshBasicMaterial({ color: 0x60a5fa });
  for (let x = -0.6; x <= 0.6; x += 0.3) pf.add(mesh(new THREE.BoxGeometry(0.005, 1.0, 0.002), lm, x, 0, 0.036));
  for (let y = -0.4; y <= 0.4; y += 0.2) pf.add(mesh(new THREE.BoxGeometry(1.7, 0.005, 0.002), lm, 0, y, 0.036));
  group.add(pf);
  return group;
}

export function createSofa() {
  const group = new THREE.Group();
  group.name = '소파';
  group.userData = { type: 'sofa' };
  const mat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5 });
  group.add(mesh(new THREE.BoxGeometry(1.8, 0.5, 0.8), mat, 0, 0.25, 0)); // 좌석
  group.add(mesh(new THREE.BoxGeometry(1.8, 0.7, 0.1), mat, 0, 0.55, -0.35)); // 등받이
  group.add(mesh(new THREE.BoxGeometry(0.15, 0.55, 0.8), mat, -0.83, 0.28, 0)); // 팔걸이 L
  group.add(mesh(new THREE.BoxGeometry(0.15, 0.55, 0.8), mat, 0.83, 0.28, 0)); // 팔걸이 R
  return group;
}

export function createHealthBed() {
  const group = new THREE.Group();
  group.name = '보건실 침대';
  group.userData = { type: 'health_bed' };
  group.add(mesh(new THREE.BoxGeometry(1.9, 0.5, 0.85), { color: 0xf8fafc }, 0, 0.25, 0));
  group.add(mesh(new THREE.BoxGeometry(1.9, 0.08, 0.85), { color: 0xdbeafe }, 0, 0.54, 0)); // 시트
  group.add(mesh(new THREE.BoxGeometry(1.9, 0.4, 0.1), { color: 0xf0f9ff }, 0, 0.5, -0.38)); // 머리받침
  return group;
}

export function createPiano() {
  const group = new THREE.Group();
  group.name = '피아노';
  group.userData = { type: 'piano' };
  group.add(mesh(new THREE.BoxGeometry(1.4, 1.0, 0.6), { color: 0x0a0a0a, metalness: 0.3, roughness: 0.2 }, 0, 0.5, 0));
  group.add(mesh(new THREE.BoxGeometry(1.3, 0.04, 0.3), { color: 0xfafafa }, 0, 0.52, 0.16)); // 건반 뚜껑
  return group;
}

export function createArtTable() {
  const group = new THREE.Group();
  group.name = '미술 작업대';
  group.userData = { type: 'art_table' };
  group.add(mesh(new THREE.BoxGeometry(1.2, 0.76, 0.7), { color: 0x292524, roughness: 0.6 }, 0, 0.38, 0));
  group.add(mesh(new THREE.BoxGeometry(1.24, 0.04, 0.74), { color: 0x78716c, roughness: 0.4 }, 0, 0.76, 0));
  // 물감통
  [[-0.4, 0.8, 0.1],[0, 0.8, 0.1],[0.4, 0.8, 0.1]].forEach(p => {
    group.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8), { color: Math.random() > 0.5 ? 0xef4444 : 0x3b82f6 }, p[0], p[1], p[2]));
  });
  return group;
}

export function createMusicStand() {
  const group = new THREE.Group();
  group.name = '악보대';
  group.userData = { type: 'music_stand' };
  group.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0), { color: 0x334155, metalness: 0.8 }, 0, 0.5, 0));
  group.add(mesh(new THREE.BoxGeometry(0.4, 0.3, 0.02), { color: 0x1e293b }, 0, 1.0, 0.1));
  return group;
}

// ── 내부 헬퍼 함수 ─────────────────────────────────────
function mesh(geo, matOrProps, x = 0, y = 0, z = 0) {
  const mat = matOrProps instanceof THREE.Material
    ? matOrProps
    : new THREE.MeshStandardMaterial(matOrProps);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function legs(group, mat, ox, oz, cy, h) {
  [[ox,oz],[-ox,oz],[ox,-oz],[-ox,-oz]].forEach(p => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h), mat);
    leg.position.set(p[0], cy, p[1]);
    leg.castShadow = true;
    group.add(leg);
  });
}

// 가구 팩토리
export function createFurniture(type) {
  switch (type) {
    case 'desk_student':  return createStudentDesk();
    case 'desk_teacher':  return createTeacherDesk();
    case 'blackboard':    return createBlackboard();
    case 'cabinet':       return createCabinet();
    case 'bookshelf':     return createBookshelf();
    case 'plant':         return createPlant();
    case 'science_table': return createScienceTable();
    case 'computer_desk': return createComputerDesk();
    case 'printer':       return createPrinter();
    case 'wall_ac':       return createWallAC();
    case 'notice_board':  return createNoticeBoard();
    case 'trash_can':     return createTrashCan();
    case 'refrigerator':  return createRefrigerator();
    case 'wall_tv':       return createWallTV();
    case 'solar_panel':   return createSolarPanel();
    case 'sofa':          return createSofa();
    case 'health_bed':    return createHealthBed();
    case 'piano':         return createPiano();
    case 'art_table':     return createArtTable();
    case 'music_stand':   return createMusicStand();
    default: return null;
  }
}
