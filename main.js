import { init, loadFloor, spawnInRoom, spawnCustomImage, spawnCustomModel, setMode, deleteSelected, rotateSelected,
         changeWallColor, changeFloorColor, saveLayout, loadLayout, clearAll, toggleLabels } from './engine.js';
import { FLOORS, ROOM_TYPE_COLORS } from './floorData.js';

// ── DOM Ready ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  init();
  bindUI();
});

function bindUI() {
  // 층 전환 버튼
  document.querySelectorAll('.floor-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.floor-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadFloor(btn.dataset.floor);
      updateHint(`${FLOORS[btn.dataset.floor].label}이 로드되었습니다. 방을 클릭하여 선택하세요.`);
    });
  });

  // 가구 라이브러리
  document.querySelectorAll('.add-item-btn').forEach(btn => {
    btn.addEventListener('click', () => spawnInRoom(btn.dataset.type));
  });

  // 커스텀 이미지 추가
  const btnCustomImage = document.getElementById('btn-custom-image');
  const customImageInput = document.getElementById('custom-image-input');
  if (btnCustomImage && customImageInput) {
    btnCustomImage.addEventListener('click', () => {
      customImageInput.click();
    });
    customImageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 512;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = h * (maxDim / w); w = maxDim; }
            else { w = w * (maxDim / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/png');
          spawnCustomImage(dataUrl);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
  }
  
  // 커스텀 3D 모델 추가
  const btnCustomModel = document.getElementById('btn-custom-model');
  const customModelInput = document.getElementById('custom-model-input');
  if (btnCustomModel && customModelInput) {
    btnCustomModel.addEventListener('click', () => {
      customModelInput.click();
    });
    customModelInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      spawnCustomModel(url, file.name);
      e.target.value = '';
    });
  }

  // 카메라 모드
  document.getElementById('btn-orbit').addEventListener('click', () => {
    setMode('orbit');
    document.getElementById('btn-orbit').classList.add('active');
    document.getElementById('btn-topdown').classList.remove('active');
    document.getElementById('hud-mode-badge').innerText = '조감도';
    document.getElementById('hud-text-guide').innerText = '드래그: 회전 | 휠: 확대축소 | 방 클릭: 입장';
  });
  document.getElementById('btn-topdown').addEventListener('click', () => {
    setMode('topdown');
    document.getElementById('btn-topdown').classList.add('active');
    document.getElementById('btn-orbit').classList.remove('active');
    document.getElementById('hud-mode-badge').innerText = '2D 평면도';
    document.getElementById('hud-text-guide').innerText = '드래그: 이동 | 휠: 확대축소';
  });

  // 벽/바닥 마감재
  document.querySelectorAll('#wall-selector .material-circle').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#wall-selector .material-circle').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      changeWallColor(c.dataset.color);
    });
  });
  document.querySelectorAll('#floor-selector-textures .material-circle').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#floor-selector-textures .material-circle').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      changeFloorColor(c.dataset.color);
    });
  });

  // 회전 슬라이더
  document.getElementById('item-rotation').addEventListener('input', e => rotateSelected(Number(e.target.value)));
  document.getElementById('btn-delete-item').addEventListener('click', deleteSelected);

  // 방 이름 토글
  const btnLabels = document.getElementById('btn-toggle-labels');
  btnLabels.addEventListener('click', () => {
    const visible = toggleLabels();
    btnLabels.textContent = visible ? '🏷 방 이름 ON' : '🏷 방 이름 OFF';
    btnLabels.classList.toggle('active', visible);
  });

  // 저장/불러오기/초기화
  document.getElementById('btn-save').addEventListener('click', saveLayout);
  document.getElementById('btn-load').addEventListener('click', loadLayout);
  document.getElementById('btn-clear').addEventListener('click', clearAll);

  updateHint('층 버튼을 눌러 시작하세요. 방을 클릭하면 해당 공간을 편집할 수 있습니다.');
}

function updateHint(text) {
  const el = document.getElementById('hint-text');
  if (el) el.innerText = text;
}
