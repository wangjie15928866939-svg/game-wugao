"use strict";
buildWing();
structure();
upper();
garden();
titles.needsUpdate = true;
// 走廊固定部分按材质合并。门扇单独保留以响应交互。
function mergeHall() {
  const nodes = groups.filter((g) => g.userData.kind === "hall"),
    byMaterial = new Map();
  for (let node of nodes) {
    for (let m of node.children) {
      if (!byMaterial.has(m.material)) byMaterial.set(m.material, []);
      byMaterial.get(m.material).push(m);
    }
    scene.remove(node);
    groups.splice(groups.indexOf(node), 1);
  }
  const hall = start("一楼走廊与门牌", 0, 1, 1, "hall");
  for (let [mat, ms] of byMaterial) {
    let g = new T.BufferGeometry();
    for (let attr of Object.keys(ms[0].geometry.attributes)) {
      let src = ms.map((m) => m.geometry.attributes[attr]),
        data = new Float32Array(src.reduce((a, b) => a + b.array.length, 0)),
        off = 0;
      for (let item of src) {
        data.set(item.array, off);
        off += item.array.length;
      }
      g.setAttribute(attr, new T.BufferAttribute(data, src[0].itemSize));
    }
    let idx = [],
      offset = 0;
    for (let m of ms) {
      for (let i of m.geometry.index.array) idx.push(i + offset);
      offset += m.geometry.attributes.position.count;
      m.geometry.dispose();
    }
    g.setIndex(idx);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    const o = new T.Mesh(g, mat);
    o.matrixAutoUpdate = false;
    o.renderOrder = ms[0].renderOrder;
    hall.add(o);
  }
  finish();
}
mergeHall();
const byNum = (n) => rooms.find((r) => r.num === n),
  x5 = byNum(105).x,
  x3 = byNum(103).x,
  end = cx(10);
const views = {
  exterior: ["整楼外观", [8, 6.1, 81], [0, 8.34, 1], 52],
  entrance: ["正门", [-2.37, 1.64, 17.57], [0, 1.81, 9.3], 55],
  corridor: ["一楼走廊", [x5 + 2.66, 1.55, 0.014], [x5 - 11, 1.35, 0], 68],
  r105: ["105 寝室", [x5 - 0.168, 1.56, 2.289], [x5 + 0.066, 1.24, 5.493], 74],
  r103: ["103 寝室", [x3 - 0.312, 1.55, 2.08], [x3 + 0.021, 0.84, 4.64], 77],
  guan: ["宿管室", [-2.671, 1.649, -4.853], [-5.498, 1.26, -2.262], 68],
  bath: ["公共卫浴", [end + 0.199, 1.641, 1.78], [end - 0.18, 1.22, 5.842], 78],
  stairs: ["中央楼梯", [-0.76, 1.535, -1.791], [-0.644, 1.941, -5.419], 75],
  tasks: ["任务黑板", [0.75, 1.65, 4.39], [3.353, 1.58, 4.39], 55],
  foyer: ["正门内厅", [-1.172, 1.62, 6.98], [1.87, 1.44, 2.662], 66],
  stairRow: ["东梯位置", [34.35, 1.58, 1.033], [34.35, 1.622, -1.43], 108],
  showerDoor: ["淋浴间入口", [end, 1.56, 0.81], [end, 1.49, -1.398], 76],
  room101: ["101 门牌", [byNum(101).x + 0.204, 1.57, -0.85], [byNum(101).x + 0.085, 1.39, 1.38], 67],
  toiletDoor: ["公共厕所入口", [end, 1.58, -0.83], [end, 1.429, 1.43], 76],
  bird: ["鸟瞰", [49, 58, 73], [0, 5, 0], 54],
  board: ["规则黑板", [-2.506, 1.613, 10.739], [-2.506, 1.583, 8.997], 49],
  pair: ["对门", [x5 - 1.865, 1.505, 0], [x5, 1.664, 0], 84],
  bunk: ["105 床铺", [x5 + 1.198, 1.42, 3.457], [x5 - 1.438, 1.132, 3.596], 70],
  locker: ["六人柜", [x5 - 0.69, 1.313, 3.854], [x5 + 1.604, 1.14, 3.934], 64],
  cards: ["103 牌局", [x3 - 0.434, 1.305, 3.06], [x3 + 0.59, 0.117, 3.965], 66],
  shower: ["东淋浴", [end - 0.11, 1.624, -1.77], [end + 0.148, 1.273, -5.569], 78],
  west: ["西厕所", [-end + 0.144, 1.6, 1.78], [-end, 1.146, 5.653], 76],
  westShower: ["西淋浴", [-end - 0.111, 1.6, -1.769], [-end, 1.12, -5.521], 76],
  cubicle: ["淋浴隔间", [end - 0.877, 1.64, -4.405], [end + 1.008, 1.296, -4.416], 77],
  wc: ["蹲位隔间", [end - 0.928, 1.489, 4.31], [end + 1.141, 0.921, 4.47], 73],
  lobby: ["值班窗", [-4.102, 1.581, 0.843], [-4.818, 1.578, -1.447], 73],
  officeBed: ["值班床", [-6.787, 1.61, -3.293], [-3.892, 1.178, -7.635], 64],
};
// 平面导览与场景共用开间数据
views.study = ["自习室", [-5.65, 1.68, 1.82], [-5.65, 1.052, 5.79], 76];
const map = $("map"),
  plan = $("plan");
function mapPoint(text, id, s, special) {
  const b = document.createElement("button");
  b.textContent = text;
  b.className =
    (s === 1 ? "south " : "") + (special ? "special " : "") + ([103, 105].includes(text) ? "key" : "");
  b.dataset.target = id;
  if (text.toString().includes("梯")) b.classList.add("stairs");
  b.onclick = () => {
    map.close();
    setView(id);
  };
  plan.appendChild(b);
}
for (let s of [-1, 1]) {
  for (let j = -11; j <= 11; j++) {
    if (j === 0) {
      mapPoint(s === 1 ? "门厅" : "中央梯", s === 1 ? "foyer" : "stairs", s, true);
      continue;
    }
    let k = Math.abs(j) - 1,
      wing = Math.sign(j),
      x = wing * cx(k),
      n = bayType(k, wing, s);
    if (typeof n === "number") {
      const id = "r" + n;
      if (!views[id])
        views[id] = [n + " 寝室", [x - 0.12, 1.584, 2.302 * s], [x + 0.033, 1.255, 5.58 * s], 74];
      mapPoint(n, id, s, false);
    } else if (k === 10 || k === 3) {
      const idx = bathX.indexOf(x),
        id =
          s > 0 ? ["west", "westIn", "eastIn", "bath"][idx] : ["westShower", "wsIn", "esIn", "shower"][idx];
      views[id] = [
        ["西翼尽头", "西翼中段", "东翼中段", "东翼尽头"][idx] + " · " + n,
        [x - 0.297, 1.607, 2.43 * s],
        [x + 0.041, 1.317, 5.7 * s],
        78,
      ];
      mapPoint(s === 1 ? "厕所" : "淋浴", id, s, true);
    } else if (k === 7) {
      let id = (wing > 0 ? "east" : "west") + (s === 1 ? "Water" : "Stair");
      views[id] =
        s > 0
          ? [(wing > 0 ? "东侧" : "西侧") + n, [x, 1.566, 2.083], [x, 1.2, 6.547], 68]
          : [n, [x - 0.744, 1.601, -1.945], [x - 0.589, 1.833, -5.248], 74];
      mapPoint(s === 1 ? "开水" : wing > 0 ? "东梯" : "西梯", id, s, true);
    } else mapPoint(s === 1 ? "自习" : "宿管", s === 1 ? "study" : "guan", s, true);
  }
  if (s === -1) {
    let lane = document.createElement("span");
    lane.innerHTML = "<i>← 西翼</i><i>一楼走廊　2.6 m</i><i>东翼 →</i>";
    plan.appendChild(lane);
  }
}
$("planBtn").onclick = () => {
  if (walking) return;
  if (map.open) {
    map.close();
    return;
  }
  map.showModal();
  const a = $("mapArea");
  a.scrollLeft = (a.scrollWidth - a.clientWidth) / 2;
  map.querySelector("p").textContent =
    a.scrollWidth > a.clientWidth
      ? "左右滑动查看两翼，点击房间进入预览"
      : "北侧双号 · 南侧单号　点击房间进入预览";
};
$("closeMap").onclick = () => map.close();
map.addEventListener("click", (e) => {
  if (e.target !== map) return;
  let b = map.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) map.close();
});

const controls = new T.OrbitControls(camera, canvas);
controls.minDistance = 0.19;
controls.maxDistance = 146;
controls.maxPolarAngle = pi * 0.517;
controls.zoomSpeed = 0.85;
const walkUI = $("walk"),
  hint = $("hint"),
  msg = $("msg"),
  quality = $("quality"),
  body = document.body;
let view = "exterior",
  walking = false,
  dirty = false,
  drag = false,
  pointer = null,
  autoScale = 1,
  timer = 0,
  last = 0,
  yaw = 0,
  pitch = 0,
  crouch = 0,
  joy = [0, 0],
  nearDoor = null;
const keys = new Set(),
  coarse = matchMedia("(pointer:coarse)").matches;
const mirror = new T.PerspectiveCamera(),
  rt = new T.WebGLRenderTarget(512, 320, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: true,
  });
function resize() {
  let w = innerWidth,
    h = innerHeight;
  camera.aspect = w / h;
  let d =
    quality.value === "low"
      ? 0.77
      : quality.value === "high"
        ? Math.min(2, devicePixelRatio * 1.35)
        : Math.min(1.38, devicePixelRatio) * autoScale;
  d = Math.min(
    d,
    Math.sqrt((quality.value === "high" ? 4400000 : quality.value === "low" ? 770000 : 1950000) / (w * h)),
  );
  renderer.setPixelRatio(d);
  renderer.setSize(w, h, false);
  camera.updateProjectionMatrix();
  invalidate();
}
function invalidate() {
  if (!dirty) {
    dirty = true;
    requestAnimationFrame(draw);
  }
}
function visibility() {
  let { x, y, z } = camera.position,
    a = Math.abs(z),
    indoor = y < 3.03 && y > 0 && a < 8.62 && Math.abs(x) < half;
  const forward = camera.getWorldDirection(new V()),
    backToHall = a > 1.56 && Math.sign(z) * forward.z > 0.88,
    deepRoom =
      a > 1.56 && !(z < 0 && x > -7.71 && x < 3.6) && Math.abs(x) > 3.61 && Math.abs(x) < half && indoor;
  const inStair = stairX.some((v) => Math.abs(x - v) < 2.05) && z < -1.43 && z > -8.66;
  for (let g of groups) {
    let { kind, x: X, s } = g.userData,
      d = Math.abs(X - x),
      side = z * s > 0;
    let show = true;
    if (kind === "upper") show = !indoor || inStair || a > 7.4 || stairX.some((v) => Math.abs(x - v) < 5.2);
    const nearSide = side && a < 18 && y < 5.5 && d < 7.1;
    if (kind === "shell")
      show = indoor
        ? deepRoom
          ? d < 2.1 && (side || !backToHall)
          : d < 6.2 || (a < 1.6 && d < 16)
        : side || a < 9.2;
    if (kind === "distant") show = !indoor && !nearSide && (side || a < 9.2);
    if (kind === "room") {
      let r = g.userData.room;
      show = indoor
        ? deepRoom
          ? d < 2.11 && (side || (!backToHall && (r.open || !r.obj)))
          : (d < 10.1 && (r.open || !r.obj)) || d < 2.11
        : nearSide;
    }
    if (kind === "stall") show = indoor ? (deepRoom ? d < 2.14 && side : d < 10.1) : nearSide;
    if (kind === "door")
      show = indoor ? (deepRoom ? d < 2.14 : a < 1.6 || d < 12) : d < 12 && y < 5 && a < 18;
    if (kind === "facade") show = indoor ? side && d < 5.8 : side || a < 9.1 || y > 17;
    if (kind === "hall") show = indoor ? !deepRoom || !backToHall || inStair : y < 5.7 && a < 18;
    if (kind === "central") show = !deepRoom || !backToHall;
    if (kind === "entry") show = !indoor || Math.abs(x) < 7;
    if (kind === "garden" || kind === "trees" || kind === "road")
      show = !indoor || a > 1.46 || Math.abs(x) < 4;
    g.visible = show;
  }
  return !indoor;
}
let stats = {};
function draw(t) {
  dirty = false;
  const dt = clamp((t - last) / 1000, 0.004, 0.065);
  last = t;
  if (walking && !mission.open) step(dt);
  if (quality.value === "auto" && (walking || drag) && dt > 0.036 && autoScale > 0.76 && t - timer > 420) {
    autoScale = 0.75;
    timer = t;
    resize();
  }
  let exterior = visibility(),
    p = camera.position;
  uni.hasReflection.value = 0;
  uni.reflectMap.value = null;
  let reflection =
    exterior &&
    p.y > -0.3 &&
    p.y < 25 &&
    Math.abs(p.z) > 10.6 &&
    quality.value !== "low" &&
    (!walking || quality.value === "high") &&
    (!drag || quality.value === "high");
  let calls = 0,
    triangles = 0;
  if (reflection) {
    let ground = groups.find((g) => g.userData.kind === "road");
    ground.visible = false;
    mirror.copy(camera);
    mirror.position.y = -0.9 - p.y;
    let dir = camera.getWorldDirection(new V());
    dir.y *= -1;
    mirror.lookAt(mirror.position.clone().add(dir));
    mirror.updateMatrixWorld();
    uni.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
    renderer.setRenderTarget(rt);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    calls = renderer.info.render.calls;
    triangles = renderer.info.render.triangles;
    ground.visible = true;
    uni.hasReflection.value = 1;
    uni.reflectMap.value = rt.texture;
  }
  renderer.render(scene, camera);
  stats = {
    calls: calls + renderer.info.render.calls,
    triangles: triangles + renderer.info.render.triangles,
    reflection,
  };
  $("wait").hidden = true;
  if (!walking && !drag && autoScale !== 1) {
    autoScale = 1;
    resize();
  }
  if (walking && (keys.size || joy[0] || joy[1] || Math.abs(crouch - (keys.has("KeyC") ? 1 : 0)) > 0.005))
    invalidate();
}
controls.addEventListener("change", invalidate);
function setView(id) {
  if (!views[id]) return;
  if (walking) stopWalk();
  let [name, pos, look, f] = views[id];
  view = id;
  let asp = innerWidth / innerHeight;
  camera.position.fromArray(pos);
  controls.target.fromArray(look);
  if (id === "exterior" || id === "bird") {
    let a = Math.min(1.94, asp);
    camera.position
      .sub(controls.target)
      .multiplyScalar(Math.max(1, 1.59 / a))
      .add(controls.target);
    if (asp < 1) {
      if (id === "exterior") {
        camera.position.set(3.7, 4.1, 59);
        f = 61;
      } else {
        camera.position.set(24, 69, 83);
        f = clamp((2 * Math.atan(0.45 / asp) * 180) / pi, 56, 106);
      }
    }
  } else if (asp < 1) f = Math.min(108, f + 28);
  if (id === "tasks" && asp < 1) camera.position.x = 3.353 - Math.min(6.16, 2.08 / asp);
  if (id === "board" && asp < 1) camera.position.z = 8.99 + 1.42 / asp;
  camera.fov = f;
  camera.updateProjectionMatrix();
  controls.update();
  for (let e of $("views").children) {
    let on = e.dataset.ids.split(" ").includes(id);
    e.classList.toggle("on", on);
    if (on) {
      e.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (e.dataset.ids.includes(" ")) e.title = "再次点击切换细节 · " + name;
    }
  }
  hint.textContent = coarse
    ? "拖动旋转 · 双指缩放平移 · 重按视角看细节"
    : "拖动旋转　·　滚轮缩放　·　右键平移　·　M 导览　·　H 隐藏界面";
  if (id === "tasks") hint.textContent = "再次点击任务黑板可编辑　·　探索时靠近按 E";
  else if (
    ["study", "eastWater", "westWater"].includes(id) ||
    (/^r1[0-3][0-9]$/.test(id) && !["r103", "r105"].includes(id))
  )
    hint.textContent = name + "　·　打开一楼导览切换房间";
  else if (id === "bird") hint.textContent = "夜景鸟瞰　·　再次点击回到楼前";
  else if (["stairs", "westStair", "eastStair"].includes(id))
    hint.textContent = name + "　·　再次点击切换楼梯　·　步行范围为一楼";
  else if (!["exterior", "bird"].includes(id)) hint.textContent = name + "　/　再次点击当前视角切换细节";
  invalidate();
}
for (let ids of [
  "exterior bird",
  "entrance foyer board",
  "tasks",
  "corridor pair room101",
  "r105 bunk locker",
  "r103 cards",
  "guan lobby officeBed",
  "bath wc toiletDoor showerDoor shower cubicle eastIn esIn westIn wsIn west westShower",
  "stairs eastStair westStair stairRow",
]) {
  const list = ids.split(" "),
    b = document.createElement("button");
  b.textContent = { stairs: "楼梯间", bath: "公共卫浴" }[list[0]] || views[list[0]][0];
  b.dataset.ids = ids;
  b.onclick = () =>
    view === "tasks" && ids === "tasks"
      ? editBoard()
      : setView(list[(list.indexOf(view) + 1) % list.length]);
  b.title = list.map((i) => views[i][0]).join(" / ");
  $("views").appendChild(b);
}
// 一楼圆柱体碰撞，含踏步高度、动态门扇与阳台边界
const radius = 0.212;
function blocked(x, z) {
  if (Math.abs(x) > 55 || Math.abs(z) > 32) return true;
  if (Math.abs(x) < half + 0.25 && Math.abs(z) < 9.06 && Math.abs(x) > half - 0.03) return true;
  if (
    Math.abs(z) > 8.82 &&
    Math.abs(z) < 9.21 &&
    Math.abs(x) > 3.6 &&
    Math.abs(x) < half + 0.15 &&
    !rooms.some((r) => z * r.s > 0 && Math.abs(x - r.x) < 1.99)
  )
    return true;
  for (let d of stalls) {
    let u = x - d.x,
      v = z * d.s - d.z;
    if (
      d.open
        ? Math.abs(v + 0.49) < radius + 0.063 && u > 0.6 - radius && u < 1.61 + radius
        : Math.abs(u - 0.619) < radius + 0.052 && Math.abs(v) < 0.498 + radius
    )
      return true;
  }
  for (let b of obstacles) {
    if (Math.abs(x - b.x) > b.w + radius || Math.abs(z - b.z) > b.d + radius) continue;
    if (Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w), Math.max(0, Math.abs(z - b.z) - b.d)) < radius)
      return true;
  }
  for (let r of doors) {
    let dx = x - r.x,
      dz = z * r.s;
    if (
      r.open
        ? Math.abs(dx - 0.45) < radius + 0.045 && dz > 1.374 - radius && dz < 2.322 + radius
        : Math.abs(dx) < 0.474 + radius && Math.abs(dz - 1.398) < radius + 0.04
    )
      return true;
  }
  return false;
}
function feet(x, z) {
  if (Math.abs(x) < 3.814 && z > 8.6 && z < 12.651) return z < 11.865 ? 0 : z < 12.258 ? -0.15 : -0.3;
  if (
    (Math.abs(z) <= 8.88 && Math.abs(x) <= half + 0.1) ||
    (Math.abs(z) < 10.14 && rooms.some((r) => Math.abs(x - r.x) < 1.99 && z * r.s > 0))
  )
    return 0;
  return -0.45;
}
function step(dt) {
  let p = camera.position;
  let f = +(keys.has("KeyW") || keys.has("ArrowUp")) - (keys.has("KeyS") || keys.has("ArrowDown")) - joy[1],
    r =
      +(keys.has("KeyD") || keys.has("ArrowRight")) - (keys.has("KeyA") || keys.has("ArrowLeft")) + joy[0];
  let walk =
      ((keys.has("ShiftLeft") || keys.has("ShiftRight") ? 4.64 : 2.47) *
        (keys.has("KeyC") ? 0.51 : 1) *
        dt) /
      Math.max(1, Math.hypot(f, r)),
    n = Math.ceil(walk / 0.057);
  for (let i = 0; i < n; i++) {
    let x = p.x + ((-Math.sin(yaw) * f + Math.cos(yaw) * r) * walk) / n,
      z = p.z + ((-Math.cos(yaw) * f - Math.sin(yaw) * r) * walk) / n;
    if (!blocked(x, p.z)) p.x = x;
    if (!blocked(p.x, z)) p.z = z;
  }
  crouch += ((keys.has("KeyC") ? 1 : 0) - crouch) * Math.min(1, dt * 14);
  p.y = feet(p.x, p.z) + 1.65 - crouch * 0.623;
  camera.rotation.set(pitch, yaw, 0, "YXZ");
  nearDoor = targetFor(p);
  msg.hidden = !nearDoor;
  $("action").textContent = nearDoor?.board ? "任务栏" : "开关门";
  if (nearDoor)
    msg.textContent =
      (coarse ? "" : "E　") +
      (nearDoor.board ? "查看任务栏" : (nearDoor.open ? "关门" : "开门") + " · " + nearDoor.num);
}
const mission = $("mission");
function editBoard() {
  if (mission.open || map.open) return;
  keys.clear();
  joy = [0, 0];
  pointer = null;
  let rows = $("taskRows");
  rows.replaceChildren();
  for (let i = 0; i < 4; i++) {
    let row = document.createElement("label"),
      check = document.createElement("input"),
      field = document.createElement("input");
    check.type = "checkbox";
    check.checked = !!tasks[i]?.done;
    check.setAttribute("aria-label", "任务 " + (i + 1) + " 已完成");
    field.type = "text";
    field.maxLength = 22;
    field.value = tasks[i]?.text || "";
    field.placeholder = "添加任务";
    field.setAttribute("aria-label", "任务 " + (i + 1));
    row.append(check, field);
    rows.append(row);
  }
  mission.showModal();
  if (document.pointerLockElement) document.exitPointerLock();
}
$("cancelTasks").onclick = () => mission.close();
$("taskForm").onsubmit = (e) => {
  e.preventDefault();
  let list = Array.from($("taskRows").children, (r) => ({
    text: r.lastChild.value.trim(),
    done: r.firstChild.checked,
  })).filter((t) => t.text);
  if (saveTasks(list)) mission.close();
};
mission.onclose = () => {
  if (walking && !coarse)
    try {
      canvas.requestPointerLock()?.catch(() => {});
    } catch {}
  invalidate();
};
function targetFor(p, angle = yaw) {
  const fx = -Math.sin(angle),
    fz = -Math.cos(angle);
  if (
    p.x > -0.05 &&
    p.x < 3.43 &&
    p.z > 2.43 &&
    p.z < 6.34 &&
    fx > 0.41 &&
    Math.abs(p.z + ((3.353 - p.x) * fz) / fx - 4.39) < 1.92
  )
    return { board: true };
  // 走廊内按朝向选中前方的门，避免按距离选到身后的对门。
  const depth = Math.abs(p.z);
  if (depth < 1.4) {
    const side = Math.sign(fz);
    if (Math.abs(fz) < 0.29) return;
    const aimedX = p.x + ((1.398 * side - p.z) * fx) / fz;
    return doors.find((r) => r.s === side && Math.abs(p.x - r.x) < 1.66 && Math.abs(aimedX - r.x) < 1.02);
  }
  const exit = doors.find((r) => p.z * r.s > 0 && depth < 3.54 && Math.abs(p.x - r.x) < 1.37);
  if (exit && fz * exit.s < -0.51 && Math.abs(p.x + ((exit.s * 1.398 - p.z) * fx) / fz - exit.x) < 1.28)
    return exit;
  // 隔间门内外都能操作。沿过道观察时优先考虑视线所指的隔间。
  let choice,
    score = -1;
  for (let d of stalls) {
    const dx = p.x - d.x,
      dz = p.z * d.s - d.z;
    if (dx < -1.15 || dx > 1.94 || Math.abs(dz) > 0.83) continue;
    const dot = ((0.619 - dx) * fx - dz * d.s * fz) / Math.max(0.06, Math.hypot(0.619 - dx, dz));
    if (dot > score && dot > 0.08) {
      choice = d;
      score = dot;
    }
  }
  return choice;
}
function doorAction() {
  if (!walking || mission.open) return;
  nearDoor = targetFor(camera.position);
  if (!nearDoor) return;
  let r = nearDoor,
    p = camera.position;
  if (r.board) {
    editBoard();
    return;
  }
  if (r.stall) {
    const u = p.x - r.x,
      v = p.z * r.s - (r.z - 0.49);
    if ((u > 0.35 && u < 0.87 && v > -0.23 && v < 1.24) || (u > 0.4 && u < 1.88 && Math.abs(v) < 0.29)) {
      msg.textContent = "请避开门扇";
      return;
    }
  } else if (p.z * r.s > 1.14 && p.z * r.s < 2.62 && Math.abs(p.x - r.x) < 0.71) {
    msg.textContent = "请先退到门扇外";
    return;
  }
  setDoor(r, !r.open);
  invalidate();
}
function startWalk() {
  let p = camera.position;
  if (
    ["exterior", "bird", "entrance", "board"].includes(view) ||
    blocked(p.x, p.z) ||
    p.y > 3.07 ||
    p.y < 0
  ) {
    p.set(0, 1.2, 15.23);
    camera.lookAt(0, 1.47, 8.6);
  }
  yaw = camera.rotation.y;
  pitch = camera.rotation.x;
  walking = true;
  controls.enabled = false;
  camera.fov = 74;
  camera.updateProjectionMatrix();
  body.classList.add("fp");
  body.classList.remove("hidden");
  $("walkLabel").textContent = "退出探索";
  hint.textContent = coarse
    ? "左侧移动 · 右侧拖动视角"
    : "WASD 移动　·　Shift 快走　·　C 下蹲　·　E 开关门　·　Esc 退出";
  step(0.01);
  if (document.activeElement?.blur) document.activeElement.blur();
  if (!coarse)
    try {
      canvas.requestPointerLock()?.catch(() => {});
    } catch {}
  invalidate();
}
function stopWalk() {
  walking = false;
  keys.clear();
  joy = [0, 0];
  if (document.pointerLockElement) document.exitPointerLock();
  body.classList.remove("fp");
  msg.hidden = true;
  controls.enabled = true;
  $("walkLabel").textContent = "实地探索";
}
walkUI.onclick = () => (walking ? setView(view) : startWalk());
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && walking && !mission.open) setView(view);
});
canvas.addEventListener("pointerdown", (e) => {
  pointer = [e.clientX, e.clientY, e.pointerId];
  drag = true;
  if (walking) canvas.setPointerCapture(e.pointerId);
});
function release(e) {
  if (!pointer || pointer[2] === e.pointerId) {
    pointer = null;
    drag = false;
    invalidate();
  }
}
window.addEventListener("pointerup", release);
window.addEventListener("pointercancel", release);
document.addEventListener("pointermove", (e) => {
  if (
    !walking ||
    mission.open ||
    (!document.pointerLockElement && (!pointer || pointer[2] !== e.pointerId)) ||
    e.target.closest?.("#move")
  )
    return;
  let x = document.pointerLockElement ? e.movementX : e.clientX - pointer[0],
    y = document.pointerLockElement ? e.movementY : e.clientY - pointer[1];
  pointer = [e.clientX, e.clientY, e.pointerId];
  yaw -= x * (coarse ? 0.005 : 0.0023);
  pitch = clamp(pitch - y * (coarse ? 0.005 : 0.0023), -1.51, 1.51);
  invalidate();
});
const stick = $("move");
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  let b = stick.getBoundingClientRect(),
    x = e.clientX - b.x - 56,
    y = e.clientY - b.y - 56,
    k = Math.max(36, Math.hypot(x, y));
  joy = [x / k, y / k];
  stick.firstChild.style.transform = "translate(" + joy[0] * 36 + "px," + joy[1] * 36 + "px)";
  invalidate();
};
stick.onlostpointercapture = () => {
  joy = [0, 0];
  stick.firstChild.style.transform = "";
};
$("action").onclick = doorAction;
$("light").onclick = () => {
  uni.boost.value = $("light").classList.toggle("on") ? 1.67 : 1;
  invalidate();
};
$("hide").onclick = $("restore").onclick = () => body.classList.toggle("hidden");
$("full").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
};
quality.onchange = resize;
window.onkeydown = (e) => {
  if (e.repeat || mission.open) return;
  if (!walking && view === "tasks" && e.code === "KeyE") {
    editBoard();
    return;
  }
  if (e.code === "KeyM") {
    $("planBtn").click();
    return;
  }
  if (map.open) return;
  if (e.code === "KeyL") $("light").click();
  if (e.code === "KeyF") $("full").click();
  if (e.code === "KeyH" && !walking) $("hide").click();
  if (walking) {
    if (e.code === "Escape") {
      setView(view);
      return;
    }
    if (e.code === "KeyE") {
      e.preventDefault();
      doorAction();
      return;
    }
    keys.add(e.code);
    invalidate();
  }
};
window.onkeyup = (e) => {
  keys.delete(e.code);
  invalidate();
};
window.onblur = () => {
  keys.clear();
  joy = [0, 0];
  invalidate();
};
window.onresize = () => {
  let portrait = camera.aspect < 1;
  resize();
  if (!walking && portrait !== camera.aspect < 1) setView(view);
};
resize();
setView("exterior");
window.__g = {
  renderer,
  camera,
  scene,
  rooms,
  doors,
  groups,
  views,
  plates,
  targetFor,
  stalls,
  stairX,
  bathX,
  saveTasks,
  get tasks() {
    return tasks.map((t) => ({ ...t }));
  },
  setView,
  controls,
  setWallText,
  obstacles,
  blocked,
  setDoor,
  byNum,
  get stats() {
    return stats;
  },
  get walk() {
    return walking;
  },
  invalidate,
  atlasHeight: ay + row,
};
