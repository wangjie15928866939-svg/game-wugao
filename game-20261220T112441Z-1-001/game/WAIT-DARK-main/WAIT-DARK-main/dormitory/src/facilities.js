"use strict";
// 公共区域
function stairFront(name, center = false) {
  panels(-1.934, 1.38, 0.232, 0.16);
  const right = center ? 3.6 : 2.05;
  panels((right + 0.018) / 2, 1.38, right - 0.018, 0.16);
  for (let x of [-1.785, -0.015]) {
    box(iron, x, 1.18, 1.38, 0.066, 2.36, 0.212);
    hit(x, 1.38, 0.066, 0.212, "梯口");
  }
  box(wall, -0.9, 2.7, 1.38, 1.836, 0.68, 0.16);
  box(iron, -0.9, 2.333, 1.38, 1.836, 0.054, 0.212);
  box(iron, -0.9, 2.59, 1.254, 1.264, 0.38, 0.093);
  decal(label(name + " ↑", "#115848", "#edffe6", 384, 112), -0.9, 2.59, 1.204, 1.235, 0.35, 2, 1.025);
}
function middleStair() {
  start("中央楼梯", 0, -1, 6, "central");
  stairFront("中央楼梯", true);
  box(floor, 0.775, -0.092, 5.06, 5.65, 0.184, 7.2);
  box(wall, 2.825, 3.12, 5.06, 1.55, 0.16, 7.2);
  for (let i of sides) panels(i * 2.02, 5.06, 0.06, 7.2);
  box(ext, 2.825, 1.52, 8.76, 1.55, 3.04, 0.2);
  facade(0, false, true, false);
  stairs();
  finish();
  start("门厅标语", 0, -1, 1, "central");
  decal(label("禁止喧哗", "#efe4ce", "#a22a21", 512, 128, KAI), 1.79, 1.925, 1.294, 1.955, 0.489, 2);
  finish();
  // 门厅东墙，立柱之间。墙体内表面 x=3.478
  start("门厅任务栏", 0, 1, 5, "central");
  const z = 4.39;
  box(oak, 3.427, 1.58, z, 0.102, 1.78, 3.32);
  box(wood, 3.366, 1.58, z, 0.02, 1.712, 3.245);
  decal(taskArt, 3.353, 1.581, z, 3.158, 1.627, -1, 1.025);
  box(oak, 3.348, 0.682, z, 0.194, 0.067, 3.407);
  for (let [u, c] of [
    [-1.27, white],
    [-1.143, brass],
    [-0.96, white],
  ])
    rod(c, 3.302, 0.727, z + u, 0.011, 0.091, pi / 2);
  box(dark, 3.324, 0.74, z + 1.191, 0.091, 0.049, 0.234);
  box(wood, 3.324, 0.773, z + 1.191, 0.092, 0.017, 0.235);
  box(iron, 3.364, 2.647, z, 0.228, 0.102, 1.954);
  rod(lit, 3.296, 2.593, z, 0.022, 1.852, pi / 2);
  hit(3.357, z, 0.242, 3.409, "任务栏");
  finish();
}
function boilers() {
  let blue = C("466c78"),
    tank = C("aeb8b6");
  box(tile, 0, 1.011, 8.62, 3.944, 2.022, 0.076);
  for (let x of [-1.08, 1.08]) {
    box(iron, x, 0.397, 7.967, 1.432, 0.794, 0.822);
    box(tank, x, 1.38, 8.104, 1.433, 1.172, 0.551);
    box(blue, x, 1.694, 7.808, 1.384, 0.347, 0.058);
    decal(label("电热开水器", "#234150", "#fbf5df", 320, 84), x, 1.707, 7.775, 0.803, 0.212, 2);
    for (let i of sides) {
      let a = x + i * 0.39;
      rod(steel, a, 1.26, 7.683, 0.033, 0.304, pi / 2);
      rod(steel, a, 1.212, 7.546, 0.034, 0.124);
      box(red, a, 1.329, 7.595, 0.051, 0.105, 0.094);
      box(dark, a, 0.804, 7.738, 0.479, 0.021, 0.279);
      for (let j = -3; j <= 3; j++) box(steel, a + j * 0.054, 0.819, 7.739, 0.019, 0.009, 0.237);
    }
    hit(x, 7.967, 1.432, 0.822, "开水器");
  }
  for (let i of sides) {
    decal(label("小心烫伤", "#862e1e", "#fce5b9", 320, 96), i * 1.985, 1.893, 5.414, 1.197, 0.361, -i);
    box(wood, i * 1.708, 0.623, 5.147, 0.55, 0.076, 3.83);
    for (let z of [3.431, 5.124, 6.85]) box(iron, i * 1.708, 0.294, z, 0.473, 0.588, 0.098);
    hit(i * 1.708, 5.147, 0.55, 3.83, "水瓶架");
    for (let j = 0; j < 7; j++)
      flask(i * 1.677, 0.661, 3.579 + j * 0.433, [blue, red, green, steel][j % 4]);
  }
  tube(0, 5, false);
}
function buildStallDoor(d) {
  let o = start(d.num, d.x, d.s, 3, "stall"),
    X = 0.619,
    Z = d.z - 0.49;
  o.userData.item = d;
  box(doorPaint, X, 1.062, d.z, 0.045, 1.813, 0.992);
  for (let i of sides) {
    box(iron, X + i * 0.024, 1.055, d.z, 0.01, 1.678, 0.887);
    box(C("629184", 1), X + i * 0.031, 1.055, d.z, 0.01, 1.645, 0.859);
    for (let j = 0; j < 4; j++) box(skirt, X + i * 0.039, 0.416 + j * 0.052, d.z, 0.009, 0.018, 0.468);
    box(steel, X + i * 0.042, 1.068, d.z + 0.342, 0.021, 0.201, 0.094);
    orb(brass, X + i * 0.072, 1.068, d.z + 0.342, 0.034, 0.034, 0.034);
  }
  for (let y of [0.294, 1.003, 1.789]) rod(steel, X, y, Z, 0.03, 0.135);
  finish();
  for (let m of o.children) {
    m.geometry.translate(-d.x - X, 0, -Z * d.s);
    m.geometry.computeBoundingSphere();
    m.geometry.computeBoundingBox();
  }
  o.position.set(d.x + X, 0, Z * d.s);
  d.obj = o;
  setDoor(d, d.index === 2);
}
const taskKey = "wuhou.1f.blackboard.v2";
let tasks = [
  { text: "阅读正门外的《寝室规则》", done: false },
  { text: "到宿管室值班窗口报到", done: false },
  { text: "熄灯前回到 105 寝室", done: false },
];
function validTasks(a) {
  return (
    Array.isArray(a) &&
    a.length <= 4 &&
    a.every(
      (t) =>
        t &&
        typeof t.text === "string" &&
        t.text.trim().length &&
        t.text.length <= 22 &&
        typeof t.done === "boolean",
    )
  );
}
try {
  let saved = JSON.parse(localStorage.getItem(taskKey));
  if (validTasks(saved)) tasks = saved;
} catch {}
const taskArt = art("tasks", 1152, 594, drawBoard);
function drawBoard(g, w, h) {
  const seed = mulberry32(7212);
  let bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#213e34");
  bg.addColorStop(0.66, "#142b29");
  bg.addColorStop(1, "#1a302c");
  fill(g, bg, 0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    let x = seed() * w,
      y = seed() * h;
    line(g, "#edf3e307", 2 + seed() * 21, x, y, x + seed() * 256, y + seed() * 56 - 28);
  }
  for (let i = 0; i < 15000; i++) fill(g, "#f1eed715", seed() * w, seed() * h, 1.7, 1.5);
  g.textBaseline = "middle";
  g.fillStyle = "#f8edd1";
  g.font = "bold 64px " + KAI;
  g.fillText("宿 舍 任 务 栏", 56, 79);
  g.textAlign = "right";
  g.fillStyle = "#f2d385";
  g.font = "32px " + KAI;
  g.fillText("已完成   " + tasks.filter((t) => t.done).length + "  /  " + tasks.length, w - 55, 86);
  g.textAlign = "left";
  line(g, "#f5edd3cf", 3, 51, 142, w - 47, 139);
  line(g, "#f5edd387", 1, 51, 148, w - 47, 146);
  for (let i = 0; i < 4; i++) {
    let y = 205 + i * 93,
      t = tasks[i];
    line(g, "#ecf6d633", 1, 53, y + 44, w - 48, y + 43);
    if (!t) continue;
    let color = t.done ? "#97bfad" : "#faf1dc";
    line(g, color, 3, 68, y - 16, 104, y - 17, 105, y + 17, 68, y + 17, 67, y - 16);
    if (t.done) line(g, "#f4cd6f", 5, 72, y - 3, 87, y + 10, 117, y - 24);
    g.fillStyle = color;
    g.font = "42px " + KAI;
    g.fillText(t.text, 146, y + 2, w - 200);
  }
  g.textAlign = "right";
  g.font = "27px " + KAI;
  g.fillStyle = "#d1ded1";
  g.fillText("武侯高中 · 宿管办", w - 54, h - 34);
}
function saveTasks(a) {
  if (!validTasks(a)) return false;
  tasks = a.map((t) => ({ ...t }));
  try {
    localStorage.setItem(taskKey, JSON.stringify(tasks));
  } catch {}
  const [x, y, w, h] = taskArt;
  sg.save();
  sg.translate(x, y);
  sg.beginPath();
  sg.rect(0, 0, w, h);
  sg.clip();
  drawBoard(sg, w, h);
  sg.restore();
  titles.needsUpdate = true;
  invalidate();
  return true;
}
