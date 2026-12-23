/* ============================================================
   3D 展馆 · 第一视角云游（青花瓷云游博物馆）
   - 模型内嵌在 museum_data.js（base64），three + GLTFLoader 内嵌在 three_bundle.js
     → 无论 http 服务还是直接 file:// 双击打开都能运行
   - 第一视角高度锁死：camera.position.y === EYE（地面 0.48m + 眼高 1.80m）
   - WASD/方向键移动，鼠标拖动/点击锁定转向，支持两厅（大厅、唐宋元厅）互相穿行
   ============================================================ */
/* 经典脚本：使用 three_bundle.js 暴露的 window.THREE / window.GLTFLoader */
const THREE = window.THREE;
const GLTFLoader = window.GLTFLoader;

/* ---------- 关键常量：第一视角眼高锁死 ---------- */
const FLOOR_Y = 0.48;      // 地面顶面（Blender z=0.48 → glTF y=0.48）
const EYE_HEIGHT = 1.80;   // 眼高 1.80m
const EYE = FLOOR_Y + EYE_HEIGHT;   // 相机所在高度，恒定不变 2.28m

/* ---------- 可行走范围（glTF 坐标：x=Blender x, z=-Blender y） ---------- */
const WALK_RECTS = [
  { x0: 55.3, x1: 104.6, z0: -78.6, z1: -17.6 },   // 大厅
  { x0: 1.0, x1: 53.7, z0: -38.9, z1: -17.6 },      // 唐宋元厅
  { x0: 52.9, x1: 56.0, z0: -31.5, z1: -22.9 }      // 东侧门洞（大厅↔唐宋元厅）
];
const BLOCK_RECTS = [
  { x0: 48.85, x1: 50.35, z0: -35.65, z1: -18.75 }  // 唐宋元入口介绍墙
];
const CIRCLES = [
  { x: 20.0, z: -35.5, r: 2.75 }, { x: 36.0, z: -20.5, r: 2.75 },                 // 两根圆柱
  { x: 16.5, z: -28.0, r: 3.3 }, { x: 27.5, z: -28.0, r: 3.3 }, { x: 38.5, z: -28.0, r: 3.3 } // 三座中央展柜
];

/* ---------- 机位 ---------- */
const VIEWS = {
  hall: { x: 80.0, z: -58.0, yaw: Math.PI },          // 大厅：面向北（+z）看中庭
  tsy: { x: 46.6, z: -27.2, yaw: Math.PI / 2 },        // 唐宋元厅：面向西看展厅
  gate: { x: 53.6, z: -27.2, yaw: Math.PI / 2 },       // 东门入口（介绍墙外）
};

const canvas = document.getElementById('stage');
const zoneEl = document.getElementById('zone');
const loadingEl = document.getElementById('loading');
const pctEl = document.getElementById('pct');
const barEl = document.querySelector('#loading .bar i');
const errEl = document.getElementById('err');

let renderer, scene, camera, clock;
let yaw = VIEWS.hall.yaw, pitch = 0;
let px = VIEWS.hall.x, pz = VIEWS.hall.z;
let model = null;
const keys = Object.create(null);
let dragging = false, lastX = 0, lastY = 0, dragDist = 0;

const clampPitch = () => { pitch = Math.max(-1.05, Math.min(1.05, pitch)); };

function inRect(x, z, r) { return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1; }
function walkable(x, z) { return WALK_RECTS.some(r => inRect(x, z, r)); }

/* 返回可行的新位置（含滑动&圆形避让），不可行返回 null */
function resolve(x, z) {
  if (!walkable(x, z)) return null;
  if (BLOCK_RECTS.some(r => inRect(x, z, r))) return null;
  let ax = x, az = z;
  for (const c of CIRCLES) {
    const dx = ax - c.x, dz = az - c.z, d = Math.hypot(dx, dz);
    if (d < c.r) {
      if (d < 1e-4) { ax += c.r; } else { ax = c.x + dx / d * c.r; az = c.z + dz / d * c.r; }
    }
  }
  if (!walkable(ax, az)) return null;
  if (BLOCK_RECTS.some(r => inRect(ax, az, r))) return null;
  return [ax, az];
}

function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1520);
  scene.fog = new THREE.Fog(0x0b1520, 120, 320);

  camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 500);
  camera.rotation.order = 'YXZ';
  camera.position.set(px, EYE, pz);
  camera.rotation.set(pitch, yaw, 0);

  /* 光：没有导出场景灯，用环境+两盏方向光模拟展陈照明（颜色/强度可在后续由配色同学调） */
  scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x33404a, 1.35));
  scene.add(new THREE.AmbientLight(0xffffff, 0.22));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.1);
  key.position.set(30, 40, -70);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbfd9ff, 0.85);
  fill.position.set(95, 32, -24);
  scene.add(fill);

  clock = new THREE.Clock();

  /* 加载内嵌模型（base64 → ArrayBuffer → GLTFLoader.parse） */
  function showErr(msg) {
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = msg; }
    console.error(msg);
  }
  function b64ToBuffer(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }
  const b64 = window.__MUSEUM_GLB_B64 || '';
  if (!b64) { showErr('未找到模型数据 museum_data.js'); }
  else {
    if (pctEl) pctEl.textContent = '解码中…';
    if (barEl) barEl.style.width = '45%';
    setTimeout(() => {
      let buf;
      try { buf = b64ToBuffer(b64); } catch (e) { showErr('模型解码失败：' + (e && e.message ? e.message : e)); return; }
      if (pctEl) pctEl.textContent = '载入中…';
      if (barEl) barEl.style.width = '80%';
      const loader = new GLTFLoader();
      loader.parse(buf, '', (gltf) => {
        model = gltf.scene;
        const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        model.traverse((o) => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (!m) continue;
            if (m.transparent) { m.depthWrite = false; }
            if (m.map) m.map.anisotropy = maxAniso;
          }
        });
        scene.add(model);
        if (pctEl) pctEl.textContent = '100%';
        if (barEl) barEl.style.width = '100%';
        loadingEl.classList.add('hide');
        animate();
      }, (e) => showErr('模型解析失败：' + (e && e.message ? e.message : e)));
    }, 40);
  }

  window.addEventListener('resize', onResize);
  onResize();
  bindControls();
}

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function bindControls() {
  /* 点击画布 → 锁定鼠标视角；按住拖动 → 也可转向（兼容不支持锁定/触屏） */
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (document.pointerLockElement === canvas) return;
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragDist += Math.abs(dx) + Math.abs(dy);
    yaw -= dx * 0.0032; pitch -= dy * 0.0032; clampPitch();
  });
  const endDrag = (e) => {
    if (dragging && dragDist < 5 && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
      try { canvas.requestPointerLock(); } catch (_) {}
    }
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas) {
      yaw -= e.movementX * 0.0024; pitch -= e.movementY * 0.0024; clampPitch();
    }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'r') jump('hall');
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  /* 机位按钮 */
  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => jump(btn.dataset.jump));
  });

  /* 触屏方向键 */
  document.querySelectorAll('[data-move]').forEach((btn) => {
    const k = btn.dataset.move;
    const on = (e) => { e.preventDefault(); keys[k] = true; };
    const off = (e) => { e.preventDefault(); keys[k] = false; };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointercancel', off);
    btn.addEventListener('pointerleave', off);
  });
}

function jump(name) {
  if (name === 'full') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
    return;
  }
  const v = VIEWS[name] || VIEWS.hall;
  px = v.x; pz = v.z; yaw = v.yaw; pitch = 0;
  if (document.pointerLockElement) document.exitPointerLock && document.exitPointerLock();
  if (camera) { camera.position.set(px, EYE, pz); camera.rotation.set(pitch, yaw, 0); }
}

function updateZone() {
  if (!zoneEl) return;
  let name;
  if (px < 54) name = '唐宋元厅';
  else name = '大厅 · 中庭';
  if (zoneEl.textContent !== name) zoneEl.textContent = name;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  /* 移动 */
  let mf = 0, mr = 0;
  if (keys['w'] || keys['arrowup']) mf += 1;
  if (keys['s'] || keys['arrowdown']) mf -= 1;
  if (keys['a'] || keys['arrowleft']) mr -= 1;
  if (keys['d'] || keys['arrowright']) mr += 1;

  if (mf || mr) {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let vx = fx * mf + rx * mr, vz = fz * mf + rz * mr;
    const len = Math.hypot(vx, vz) || 1;
    vx /= len; vz /= len;
    const run = (keys['shift'] || keys['shiftleft'] || keys['shiftright']) ? 2.0 : 1.0;
    const sp = 3.6 * run * dt;
    const nx = px + vx * sp, nz = pz + vz * sp;
    let r = resolve(nx, nz) || resolve(nx, pz) || resolve(px, nz);
    if (r) { px = r[0]; pz = r[1]; }
  }

  /* 第一视角高度锁死 —— 每帧强制相机 y = EYE，不做任何上下浮动 */
  camera.position.set(px, EYE, pz);
  camera.rotation.set(pitch, yaw, 0);

  if (model) renderer.render(scene, camera);
  updateZone();
}

if (canvas) setup(); else console.error('missing #stage canvas');
