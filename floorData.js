/**
 * 제천고 그린스마트스쿨 [주2동] 평면도 기반 방 배치 데이터
 * 실제 설계도 스케일: 1/200 기준 → Three.js 단위(m)로 변환
 * 
 * 각 방: { id, label, type, x, z, w, d }
 *   - x, z: 방 중심 위치 (m)
 *   - w: 가로 너비 (m)
 *   - d: 세로 깊이 (m)
 */

export const BUILDING_CONFIG = {
  name: '제천고 그린스마트스쿨 주2동',
  wallHeight: 3.2,
  wallColor: '#ededed',
  gridScale: 0.001, // mm → m
};

// ─────────────────────────────────────────────────────
// 지상 1층: [주2동] 지상1층 평면도 기반 정밀 반영
// 도면 그리드 X1~X12, 총 폭 64,000mm = 64m
// 좌표 기준: 건물 중심 = (0,0), Z축 남(+)북(-)
// ─────────────────────────────────────────────────────
// 남측 교실(z≈5~8): 복도=북쪽(-Z)=back, 외벽=남쪽(+Z)=front
const CLASSROOM_DOOR = [{ wall: 'back',  offset: 1.5, width: 0.9, height: 2.1 }];
const CLASSROOM_WIN  = [{ wall: 'front', offset: 0,   width: 5.4, height: 1.5, sillHeight: 0.9 }];
// 북측 행정실(z≈-3.8): 복도=남쪽(+Z)=front, 외벽=북쪽(-Z)=back
const OFFICE_DOOR    = [{ wall: 'front', offset: 0,   width: 0.9, height: 2.1 }];
const OFFICE_WIN     = [{ wall: 'back',  offset: 0,   width: 4.5, height: 1.5, sillHeight: 0.9 }];

export const floor1Rooms = [
  // ──────────────────────────────────────────────────
  // 설계도 (주2동) 지상1층 평면도 기반 실측 배치
  // X축: 서(-32) ←→ 동(+32), Z축: 북(-15) ←→ 남(+22)
  // 출처: 설계도.pdf page1 픽셀 분석 (scale 0.0504m/px)
  // ──────────────────────────────────────────────────

  // ── 북측 관리·설비 구역 (z ≈ -14 ~ -8) ─────────────
  { id: 'f1_print',       label: '인쇄실',         type: 'prep',        x: -23,  z: -11, w: 5.4, d: 4.5,
    doors: OFFICE_DOOR, windows: [] },
  { id: 'f1_worker_rest', label: '근로자 휴게실',  type: 'lounge',      x: -17,  z: -11, w: 5.4, d: 4.5,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },
  { id: 'f1_mgmt',        label: '관리실',         type: 'office',      x: -10,  z: -12, w: 6.6, d: 5.4,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },
  { id: 'f1_stairs1',     label: '계단실#1',       type: 'stairs',      x: -3,   z: -12, w: 5.4, d: 8.1 },
  { id: 'f1_elevator',    label: '엘리베이터',     type: 'stairs',      x:  2,   z: -11, w: 2.7, d: 2.7 },
  { id: 'f1_makerspace',  label: '메이커스페이스', type: 'smart_class', x:  8,   z: -10, w: 8.1, d: 7.5,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },
  { id: 'f1_toilet_dis',  label: '장애인화장실',   type: 'toilet',      x: 16,   z: -13, w: 5.4, d: 3.6 },
  { id: 'f1_vestibule3',  label: '방풍실#3',       type: 'lobby',       x: 27,   z: -13, w: 5.4, d: 4.5,
    doors: [{ wall: 'back', offset: 0, width: 1.8, height: 2.4 }], windows: [] },

  // ── 중앙-북 지원 구역 (z ≈ -8 ~ -1) ────────────────
  { id: 'f1_computer',    label: '전산실',         type: 'computer',    x: -24,  z: -5,  w: 8.1, d: 7.5,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },
  { id: 'f1_documents',   label: '문서실',         type: 'office',      x: -16,  z: -5,  w: 7.5, d: 7.5,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },
  { id: 'f1_parents',     label: '학부모실',       type: 'office',      x: -8,   z: -5,  w: 7.5, d: 7.5,
    doors: OFFICE_DOOR, windows: OFFICE_WIN },

  // ── 중앙 현관·홀 구역 (z ≈ -2 ~ +6) ────────────────
  { id: 'f1_community',   label: '커뮤니티홀',     type: 'lobby',       x:  1,   z: +2,  w: 10.5, d: 7.5,
    doors: [{ wall: 'back', offset: 0, width: 1.8, height: 2.4 },
            { wall: 'front', offset: 0, width: 1.8, height: 2.4 }], windows: [] },
  { id: 'f1_lobby',       label: '로비',           type: 'lobby',       x: +11,  z: +2,  w: 7.5, d: 7.5,
    doors: [{ wall: 'front', offset: 0, width: 1.8, height: 2.4 }], windows: [] },
  { id: 'f1_vestibule1',  label: '방풍실#1',       type: 'lobby',       x: +18,  z: +2,  w: 5.4, d: 4.5,
    doors: [{ wall: 'right', offset: 0, width: 1.8, height: 2.4 }], windows: [] },
  { id: 'f1_cleaning',    label: '청소도구실',     type: 'prep',        x: +24,  z: +1,  w: 3.6, d: 3.6 },
  { id: 'f1_stairs2',     label: '계단실#2',       type: 'stairs',      x: +27,  z:  0,  w: 5.4, d: 7.5 },

  // ── 남측 행정 구역 (z ≈ +7 ~ +15) ──────────────────
  // 북쪽벽(back,-Z) = 복도 → 출입문, 남쪽벽(front,+Z) = 외벽 → 창문
  { id: 'f1_counseling',  label: '상담실',         type: 'office',      x: -26,  z: +11, w: 5.4, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 3.6, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_studio',      label: '스튜디오',       type: 'smart_class', x: -20,  z: +11, w: 5.4, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 3.6, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_broadcast',   label: '방송실',         type: 'office',      x: -14,  z: +11, w: 5.1, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }], windows: [] },
  { id: 'f1_edusupport',  label: '교무지원센터',   type: 'office',      x: -5,   z: +11, w: 10.5, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 1.8, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 7.5, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_principal',   label: '교장실',         type: 'office',      x: +3,   z: +11, w: 6.6, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 4.5, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_admin',       label: '행정실',         type: 'office',      x: +10,  z: +11, w: 7.5, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 1.8, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 5.4, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_health',      label: '보건실',         type: 'health',      x: +18,  z: +11, w: 9.0, d: 7.5,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 5.4, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_av_storage',  label: '시청각실 창고',  type: 'prep',        x: +27,  z: +9,  w: 7.5, d: 8.1,
    doors: [{ wall: 'left',  offset: 0, width: 0.9, height: 2.1 }], windows: [] },

  // ── 남측 연장: 주출입구 구역 (z ≈ +16 ~ +23) ────────
  { id: 'f1_vestibule2',  label: '방풍실#2',       type: 'lobby',       x: -5,   z: +19, w: 8.1, d: 5.0,
    doors: [{ wall: 'front', offset: 0, width: 1.8, height: 2.4 }], windows: [] },
  { id: 'f1_meeting',     label: '회의실',         type: 'office',      x: +5,   z: +19, w: 7.5, d: 5.0,
    doors: [{ wall: 'back',  offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'front', offset: 0, width: 4.5, height: 1.5, sillHeight: 0.9 }] },

  // ── 북서측 특별실 날개 ──────────────────────────────
  { id: 'f1_special_1',   label: '특별교실',       type: 'classroom',   x: -33.5, z: 2.0, w: 4.5, d: 11.7,
    doors: [{ wall: 'right', offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'left', offset: 0, width: 6.0, height: 1.5, sillHeight: 0.9 }] },
  { id: 'f1_storage',     label: '창고',           type: 'prep',        x: -33.5, z: -5.8, w: 4.5, d: 5.7,
    doors: [{ wall: 'right', offset: 0, width: 0.9, height: 2.1 }], windows: [] },
  { id: 'f1_kitchen',     label: '조리실',         type: 'prep',        x: -33.5, z: -13.5, w: 4.5, d: 9.0,
    doors: [{ wall: 'right', offset: 0, width: 0.9, height: 2.1 }],
    windows: [{ wall: 'left', offset: 0, width: 5.0, height: 1.5, sillHeight: 0.9 }] },

  // ── 화장실 (북동 구역) ────────────────────────────────
  { id: 'f1_toilet_m',    label: '남자화장실',     type: 'toilet',      x: +22,  z: -5,  w: 3.6, d: 3.6 },
  { id: 'f1_toilet_f',    label: '여자화장실',     type: 'toilet',      x: +26,  z: -5,  w: 3.6, d: 3.6 },
];

// ─────────────────────────────────────────────────────
// 지상 2층: 설계도 기반 평면도 전면 수정 반영
// ─────────────────────────────────────────────────────
export const floor2Rooms = [
  // 남측 열 (z = 9, d = 7.5)
  { id: 'f2_r1', label: '자유교실#1',    type: 'classroom',   x: -30.6, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r2', label: '공용교실#1',    type: 'classroom',   x: -22.5, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r3', label: '공용교실#2',    type: 'classroom',   x: -14.4, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r4', label: '공용교실#3',    type: 'classroom',   x: -6.3,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r5', label: '교사연구실#1',  type: 'office',      x: 0,     z: 9, w: 4.5, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r6', label: '영어과교실#1',  type: 'smart_class', x: 6.3,   z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r7', label: '영어과교실#2',  type: 'smart_class', x: 14.4,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r8', label: '영어과교실#3',  type: 'smart_class', x: 22.5,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f2_r9', label: '제2외국어교실', type: 'smart_class', x: 30.6,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },

  // 중앙 열 (z = 0, d = 7.5)
  { id: 'f2_m1', label: '커먼스러닝허브', type: 'lounge',      x: -18.45, z: 0, w: 16.2, d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f2_m2', label: '열린 도서관',   type: 'lounge',      x: 6.3,   z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f2_m3', label: '상담실',        type: 'office',      x: 14.4,  z: 0, w: 8.1,  d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f2_m4', label: 'IB 홈베이스',   type: 'smart_class', x: 22.5,  z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f2_m5', label: '장애인화장실(남)', type: 'toilet',  x: 28.5,  z: 0, w: 3.9,  d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f2_m6', label: '방송실',        type: 'office',      x: 32.55, z: -1.5, w: 4.2, d: 4.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f2_m7', label: '창고',          type: 'prep',        x: 32.55, z: 2.25, w: 4.2, d: 3.0, doors: OFFICE_DOOR, windows: [] },

  // 북측 열 (z = -9, d = 7.5)
  { id: 'f2_n1', label: '복도',          type: 'lobby',       x: -22.5, z: -9, w: 8.1, d: 7.5, doors: [], windows: [] },
  { id: 'f2_n2', label: '계단실#1',      type: 'stairs',      x: -10.0, z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f2_n3', label: 'EV/PS',         type: 'stairs',      x: -4.6,  z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f2_n4', label: '커뮤니티 스탭', type: 'lounge',      x: 6.3,   z: -9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f2_n5', label: '학생화장실(남)', type: 'toilet',     x: 14.4,  z: -9, w: 8.1, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f2_n6', label: '계단실#2',      type: 'stairs',      x: 22.5,  z: -9, w: 8.1, d: 7.5, doors: [], windows: [] },
];

// ─────────────────────────────────────────────────────
// 지상 3층: 설계도 기반 평면도 전면 수정 반영
// ─────────────────────────────────────────────────────
export const floor3Rooms = [
  // 남측 열 (z = 9, d = 7.5)
  { id: 'f3_r2', label: '수학과교실#1',  type: 'smart_class', x: -22.5, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r3', label: '수학과교실#2',  type: 'smart_class', x: -14.4, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r4', label: '수학과교실#3',  type: 'smart_class', x: -6.3,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r5', label: '교사연구실#2',  type: 'office',      x: 0,     z: 9, w: 4.5, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r6', label: '사회과교실#1',  type: 'classroom',   x: 6.3,   z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r7', label: '사회과교실#2',  type: 'classroom',   x: 14.4,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r8', label: '공용교실#4',    type: 'classroom',   x: 22.5,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r9', label: '공용교실#5',    type: 'classroom',   x: 30.6,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f3_r10',label: '자유교실#2',    type: 'classroom',   x: 38.7,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },

  // 중앙 열 (z = 0, d = 7.5)
  { id: 'f3_m1', label: '커먼스러닝허브', type: 'lounge',      x: -18.45, z: 0, w: 16.2, d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f3_m2', label: '러닝허브',      type: 'lounge',      x: 6.3,   z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f3_m3', label: 'IB 홈베이스',   type: 'smart_class', x: 14.4,  z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f3_m4', label: '장애인화장실(남)', type: 'toilet',  x: 22.5,  z: 0, w: 8.1,  d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_m5', label: '협의회실',      type: 'office',      x: 38.7,  z: 0, w: 8.1,  d: 7.5, doors: OFFICE_DOOR, windows: [] },

  // 북측 열 (z = -9, d = 7.5)
  { id: 'f3_n1', label: '복도',          type: 'lobby',       x: -22.5, z: -9, w: 8.1, d: 7.5, doors: [], windows: [] },
  { id: 'f3_n2', label: '계단실#1',      type: 'stairs',      x: -10.0, z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f3_n3', label: 'EV/PS',         type: 'stairs',      x: -4.6,  z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f3_n4', label: '교사휴게실(남)', type: 'lounge',     x: 0.9,   z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_n5', label: '상담실',        type: 'office',      x: 6.3,   z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_n6', label: '교사샤워실(남)', type: 'toilet',     x: 11.7,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_n7', label: '교사화장실(남)', type: 'toilet',     x: 17.1,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_n8', label: '학생화장실(남)', type: 'toilet',     x: 22.5,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f3_n9', label: '계단실#2',      type: 'stairs',      x: 27.9,  z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
];

// ─────────────────────────────────────────────────────
// 지상 4층: 설계도 기반 평면도 전면 수정 반영
// ─────────────────────────────────────────────────────
export const floor4Rooms = [
  // 남측 열 (z = 9, d = 7.5)
  { id: 'f4_r2', label: '국어과교실#1',  type: 'classroom',   x: -22.5, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r3', label: '국어과교실#2',  type: 'classroom',   x: -14.4, z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r4', label: '국어과교실#3',  type: 'classroom',   x: -6.3,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r5', label: '교사연구실#3',  type: 'office',      x: 0,     z: 9, w: 4.5, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r6', label: '사회과교실#3',  type: 'classroom',   x: 6.3,   z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r7', label: '사회과교실#4',  type: 'classroom',   x: 14.4,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r8', label: '공용교실#6',    type: 'classroom',   x: 22.5,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },
  { id: 'f4_r9', label: '공용교실#7',    type: 'classroom',   x: 30.6,  z: 9, w: 8.1, d: 7.5, doors: CLASSROOM_DOOR, windows: CLASSROOM_WIN },

  // 중앙 열 (z = 0, d = 7.5)
  { id: 'f4_m1', label: '커먼스러닝허브', type: 'lounge',      x: -18.45, z: 0, w: 16.2, d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f4_m2', label: '러닝허브',      type: 'lounge',      x: 6.3,   z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f4_m3', label: 'IB 홈베이스',   type: 'smart_class', x: 14.4,  z: 0, w: 8.1,  d: 7.5, doors: CLASSROOM_DOOR, windows: [] },
  { id: 'f4_m4', label: '장애인화장실(남)', type: 'toilet',  x: 22.5,  z: 0, w: 8.1,  d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_m5', label: '교재연구실',    type: 'office',      x: 38.7,  z: 0, w: 8.1,  d: 7.5, doors: OFFICE_DOOR, windows: [] },

  // 북측 열 (z = -9, d = 7.5)
  { id: 'f4_n1', label: '복도',          type: 'lobby',       x: -22.5, z: -9, w: 8.1, d: 7.5, doors: [], windows: [] },
  { id: 'f4_n2', label: '계단실#1',      type: 'stairs',      x: -10.0, z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f4_n3', label: 'EV/PS',         type: 'stairs',      x: -4.6,  z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
  { id: 'f4_n4', label: '교사휴게실(여)', type: 'lounge',     x: 0.9,   z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_n5', label: '상담실',        type: 'office',      x: 6.3,   z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_n6', label: '교사샤워실(여)', type: 'toilet',     x: 11.7,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_n7', label: '교사화장실(여)', type: 'toilet',     x: 17.1,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_n8', label: '학생화장실(남)', type: 'toilet',     x: 22.5,  z: -9, w: 5.4, d: 7.5, doors: OFFICE_DOOR, windows: [] },
  { id: 'f4_n9', label: '계단실#2',      type: 'stairs',      x: 27.9,  z: -9, w: 5.4, d: 7.5, doors: [], windows: [] },
];

// ─────────────────────────────────────────────────────
// 층별 데이터 맵
// ─────────────────────────────────────────────────────
export const FLOORS = {
  '1': { label: '지상 1층',  rooms: floor1Rooms,  isRoof: false },
  '2': { label: '지상 2층',  rooms: floor2Rooms,  isRoof: false },
  '3': { label: '지상 3층',  rooms: floor3Rooms,  isRoof: false },
  '4': { label: '지상 4층',  rooms: floor4Rooms,  isRoof: false },
};

// ─────────────────────────────────────────────────────
// 방 타입별 기본 색상 (탑뷰 미니맵 + 3D 바닥 색)
// ─────────────────────────────────────────────────────
export const ROOM_TYPE_COLORS = {
  classroom:   { floor: '#c8a96e', wall: '#ededed', label: '교실'       },
  smart_class: { floor: '#7ec8e3', wall: '#e0f2fe', label: '스마트교실' },
  computer:    { floor: '#7ec8c8', wall: '#e0f2fe', label: '컴퓨터실'   },
  science:     { floor: '#a8c8a8', wall: '#f0fdf4', label: '과학실'     },
  music:       { floor: '#e0a8c8', wall: '#fdf4ff', label: '음악실'     },
  art:         { floor: '#e0c8a8', wall: '#fff7ed', label: '미술실'     },
  office:      { floor: '#b8b8c8', wall: '#f3f4f6', label: '교무실/사무실' },
  lobby:       { floor: '#d8d8d8', wall: '#f8f8f8', label: '현관/로비'  },
  health:      { floor: '#a8e0a8', wall: '#f0fdf4', label: '보건실'     },
  stairs:      { floor: '#888888', wall: '#cccccc', label: '계단실'     },
  toilet:      { floor: '#c8e8f0', wall: '#e0f7fa', label: '화장실'     },
  auditorium:  { floor: '#d8a8a8', wall: '#fff0f0', label: '다목적실'   },
  lounge:      { floor: '#f0d8a8', wall: '#fffbeb', label: '휴게실'     },
  prep:        { floor: '#c8c8a8', wall: '#f5f5e8', label: '준비실'     },
  solar:       { floor: '#404040', wall: '#606060', label: '태양광 구역' },
  garden:      { floor: '#4a8c4a', wall: '#558855', label: '옥상 정원'  },
};

// ─────────────────────────────────────────────────────
// 방 타입별 기본 추천 가구 목록
// ─────────────────────────────────────────────────────
export const ROOM_DEFAULT_FURNITURE = {
  classroom:   ['blackboard', 'desk_teacher', 'desk_student', 'cabinet', 'plant'],
  smart_class: ['blackboard', 'computer_desk', 'desk_teacher', 'bookshelf'],
  computer:    ['blackboard', 'computer_desk', 'computer_desk', 'computer_desk'],
  science:     ['blackboard', 'science_table', 'cabinet', 'plant'],
  music:       ['blackboard', 'piano', 'music_stand', 'cabinet'],
  art:         ['blackboard', 'art_table', 'cabinet', 'plant'],
  office:      ['desk_teacher', 'bookshelf', 'cabinet', 'plant'],
  lobby:       ['sofa', 'plant', 'plant'],
  health:      ['health_bed', 'cabinet', 'plant'],
  lounge:      ['sofa', 'sofa', 'plant', 'plant'],
  garden:      ['plant', 'plant', 'plant', 'solar_panel'],
  solar:       ['solar_panel', 'solar_panel', 'solar_panel'],
};
