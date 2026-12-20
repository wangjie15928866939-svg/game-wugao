"use strict";
function panels(x, z, w, d, c = green) {
  for (let [y, h, m] of [
    [0.066, 0.132, skirt],
    [0.65, 1.036, c],
    [1.192, 0.048, skirt],
    [2.128, 1.824, wall],
  ])
    box(m, x, y, z, w, h, d);
  hit(x, z, w, d, "墙");
}
function frames(x, y, z, w, h, n, m, pane = glass) {
  for (let j = 0; j <= n; j++) box(iron, x + (w - 0.044) * (j / n - 0.5), y, z, 0.044, h, 0.096);
  for (let j = 0; j <= m; j++) box(steel, x, y + (h - 0.046) * (j / m - 0.5), z, w, 0.046, 0.097);
  if (pane) box(pane, x, y, z, w - 0.06, h - 0.06, 0.014);
}
function doorway(num, bath = false) {
  for (let i of sides) {
    panels(i * 1.29, 1.38, 1.52, 0.16);
    box(iron, i * 0.5025, 1.05, 1.38, 0.055, 2.1, 0.214);
    hit(i * 0.5025, 1.38, 0.055, 0.214, "门框");
  }
  box(wall, 0, 2.85, 1.38, 1.06, 0.38, 0.16);
  box(iron, 0, 2.127, 1.38, 1.06, 0.054, 0.215);
  frames(0, 2.407, 1.38, 1.06, 0.506, 2, 1, C("669592", 14));
  // 面朝寝室时的左侧随走廊南北两排翻转。
  const w = bath ? 0.96 : 0.516,
    h = bath ? 0.254 : 0.217,
    px = bath ? 0 : sd * 0.838,
    py = bath ? 2.31 : 2.187;
  const depth = bath ? 1.245 : 1.278;
  box(steel, px, py, depth, w + 0.021, h + 0.021, bath ? 0.061 : 0.044);
  decal(
    label(num + "", bath ? "#176058" : "#0c4583", "#ffffff", bath ? 384 : 256, 112),
    px,
    py,
    depth - (bath ? 0.033 : 0.024),
    w,
    h,
    2,
    1.075,
  );
  if (!bath) plates.push({ num, x: ox + px, y: py, z: sd * (depth - 0.024), normal: -sd });
}
function createDoor(r) {
  let o = start("门 " + r.num, r.x, r.s, 1, "door"),
    hinge = 0.45;
  box(doorPaint, 0, 1.049, 1.398, 0.948, 2.098, 0.045);
  for (let j of sides) {
    for (let y of [0.32, 1.018, 1.715]) {
      box(iron, 0, y, 1.398 + j * 0.024, 0.739, 0.514, 0.009);
      box(doorPaint, 0, y, 1.398 + j * 0.03, 0.699, 0.474, 0.011);
    }
    box(steel, -0.363, 1.015, 1.398 + j * 0.043, 0.081, 0.214, 0.022);
    orb(brass, -0.367, 1.043, 1.398 + j * 0.089, 0.035, 0.035, 0.035);
    box(steel, -0.312, 1.044, 1.398 + j * 0.101, 0.132, 0.026, 0.025);
    if (j > 0) for (let y of [0.29, 1.78]) rod(steel, hinge, y, 1.398, 0.019, 0.128);
  }
  if (r.num % 4 === 1)
    decal(label("文明寝室", "#ae3828", "#ffed9a", 256, 76), 0, 1.72, 1.36, 0.416, 0.124, 2);
  finish();
  for (let m of o.children) {
    m.geometry.translate(-r.x - hinge, 0, -1.398 * r.s);
    m.geometry.computeBoundingSphere();
    m.geometry.computeBoundingBox();
  }
  o.position.set(r.x + hinge, 0, 1.398 * r.s);
  r.obj = o;
  doors.push(r);
  setDoor(r, r.toilet || [103, 105, 106, 117, 130].includes(r.num));
}
function setDoor(r, open) {
  r.open = open;
  r.obj.rotation.y = open ? (r.s * pi) / 2 : 0;
}
function facade(k, bath, stair, study) {
  if (!bath && !stair && !study) {
    box(wall, 0, 2.755, 8.76, 4.1, 0.57, 0.2);
    for (let [x, w] of [
      [-1.86, 0.38],
      [0.514, 0.188],
      [1.83, 0.44],
    ]) {
      box(wall, x, 1.235, 8.76, w, 2.47, 0.2);
      hit(x, 8.76, w, 0.2, "外墙");
    }
    box(green, -0.625, 0.479, 8.76, 2.09, 0.958, 0.2);
    frames(-0.625, 1.714, 8.76, 2.09, 1.512, 3, 1);
    box(steel, -0.625, 2.126, 8.759, 2.09, 0.042, 0.125);
    box(con, -0.625, 0.947, 8.778, 2.17, 0.064, 0.298);
    hit(-0.625, 8.76, 2.09, 0.2, "窗");
    for (let x of [0.627, 1.59]) box(iron, x, 1.235, 8.756, 0.038, 2.47, 0.147);
    box(iron, 1.108, 2.432, 8.755, 1.004, 0.076, 0.172);
    frames(0.079, 1.21, 8.584, 1.02, 2.42, 1, 2);
    hit(0.079, 8.584, 1.02, 0.1, "推拉门");
    hit(1.59, 8.76, 0.038, 0.2, "窗框");
    hit(0.627, 8.76, 0.038, 0.2, "窗框");
    for (let i of sides) hit(i * 1.91, 9.465, 0.064, 1.21, "阳台");
    hit(0, 10.05, 3.82, 0.06, "护栏");
  } else {
    box(wall, 0, 0.516, 8.76, 4.1, 1.032, 0.2);
    box(wall, 0, 2.786, 8.76, 4.1, 0.508, 0.2);
    for (let i of sides) box(wall, i * 1.735, 1.782, 8.76, 0.63, 1.5, 0.2);
    frames(0, 1.782, 8.76, 2.84, 1.5, 4, 2, bath ? C("91a8a2") : glass);
    hit(0, 8.76, 4.1, 0.2, "外墙");
  }
}
function outside(k, isCommon, stair) {
  // 远景另绘窗面
  for (let f = 0; f < 6; f++) {
    let y = f * 3.2,
      n = R(),
      litWindow = n < 0.19 ? C("ffc376", 7, 1.07) : n < 0.41 ? C("a3e5df", 8, 0.92) : C("34485a", 13, 0.83);
    if (f > 0) {
      box(ext, 0, y + 1.545, 8.76, 4.1, 3.09, 0.2);
      box(con, 0, y + 3.145, 8.76, 4.1, 0.11, 0.2);
      let w = isCommon ? 2.88 : 3.23;
      box(litWindow, 0, y + 1.679, 8.873, w, 1.66, 0.027);
      for (let i = 0; i <= 4; i++) box(iron, w * (i / 4 - 0.5), y + 1.679, 8.921, 0.05, 1.676, 0.081);
      for (let j of [0.852, 2.065, 2.493]) box(iron, 0, y + j, 8.924, w, 0.048, 0.086);
      box(con, 0, y + 2.588, 9.013, w + 0.26, 0.11, 0.374);
      if (!isCommon) {
        box(litWindow, 1.205, y + 0.443, 8.874, 0.776, 0.768, 0.023);
        for (let i of [0.81, 1.61]) box(iron, i, y + 0.443, 8.921, 0.044, 0.789, 0.081);
      }
    }
    if (!isCommon) {
      box(con, 0, y - 0.102, 9.496, 3.897, 0.204, 1.273);
      box(steel, 0, y - 0.086, 10.145, 3.918, 0.134, 0.041);
      box(skirt, 0, y + 0.154, 10.014, 3.82, 0.308, 0.129);
      for (let h of [0.378, 0.959, 1.041]) box(iron, 0, y + h, 10.051, 3.884, 0.04, 0.045);
      for (let i = -8; i <= 8; i++) box(iron, i * 0.237, y + 0.673, 10.051, 0.027, 0.75, 0.032);
      for (let i of sides) {
        box(con, i * 1.91, y + 0.299, 9.466, 0.104, 0.598, 1.217);
        box(iron, i * 1.91, y + 1.041, 9.471, 0.044, 0.047, 1.16);
        for (let a = 0; a < 5; a++) box(iron, i * 1.91, y + 0.819, 9.014 + a * 0.246, 0.034, 0.451, 0.038);
      }
      if ((k + f) % 3 !== 1) {
        box(con, -1.143, y + 0.446, 9.086, 0.83, 0.514, 0.382);
        for (let x of [-1.45, -0.85]) {
          box(iron, x, y + 0.161, 9.075, 0.055, 0.057, 0.43);
          box(iron, x, y + 0.127, 8.881, 0.064, 0.244, 0.042);
        }
        decal(AC, -1.143, y + 0.446, 9.28, 0.828, 0.51);
      }
      if (f > 0 && R() < 0.43) {
        box(iron, 0, y + 2.249, 9.572, 3.81, 0.028, 0.028);
        for (let x of [-1.88, 1.88]) box(iron, x, y + 2.249, 9.22, 0.028, 0.024, 0.713);
        for (let i = 0; i < 3; i++) {
          let x = -1.18 + i * 0.643 + R() * 0.109,
            cloth = [red, steel, white, doorPaint, C("34445c")][Math.floor(R() * 5)];
          box(cloth, x, y + 1.859, 9.576, 0.45, 0.796, 0.042);
          if (i === 1) box(cloth, x, y + 2.123, 9.576, 0.617, 0.195, 0.043);
        }
      }
    } else {
      box(con, 0, y + 0.968, 8.972, 3.079, 0.096, 0.246);
    }
  }
  for (let i of [-1, 1]) box(ext, i * 1.993, 9.6, 9.21, 0.106, 19.2, 0.7);
  rod(iron, 2.046, 9.53, 9.686, 0.07, 19.95);
  for (let i = 0; i < 6; i++) {
    rod(steel, 2.046, 0.57 + i * 3.2, 9.686, 0.085, 0.085);
    box(iron, 2.046, 0.57 + i * 3.2, 9.581, 0.097, 0.066, 0.142);
  }
  box(ext, 0, 19.625, 8.76, 4.1, 0.85, 0.2);
  box(steel, 0, 20.081, 8.76, 4.1, 0.062, 0.284);
}
const mirrorArt = art("mirror", 384, 360, (g, w, h) => {
  let bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#789aa3");
  bg.addColorStop(0.16, "#bdd9d6");
  bg.addColorStop(0.17, "#6e9092");
  bg.addColorStop(1, "#405d64");
  fill(g, bg, 0, 0, w, h);
  for (let x of [16, 223, 349]) {
    fill(g, "#314f535c", x, 60, 13, 300);
    fill(g, "#dcf2ef94", x, 62, 3, 300);
  }
  for (let i = 0; i < 340; i++) fill(g, "#bfe0d731", R() * w, R() * h, 0.76, RS(4, 98));
  for (let i = 0; i < 1690; i++) ellipse(g, "#27272937", R() * w, R() * h, RS(0.2, 2), RS(0.3, 1.9));
});
function washroom(toilet) {
  const basin = C("bececb", 3),
    chrome = C("c2d7d3");
  for (let i of sides) box(tile, i * 1.976, 1.518, 5.06, 0.028, 3.036, 7.199);
  box(C("96aba9", 3), 0, 0.008, 5.06, 3.923, 0.016, 7.197);
  box(basin, -1.667, 0.381, 5.367, 0.491, 0.73, 5.628);
  box(basin, -1.624, 0.744, 5.367, 0.674, 0.13, 5.73);
  box(doorPaint, -1.612, 0.811, 5.367, 0.486, 0.01, 5.57);
  box(basin, -1.33, 0.854, 5.367, 0.092, 0.101, 5.73);
  for (let i of sides) box(basin, -1.643, 0.854, 5.367 + i * 2.827, 0.549, 0.101, 0.076);
  hit(-1.62, 5.367, 0.678, 5.73, "盥洗槽");
  for (let j = 0; j < 6; j++) {
    let z = 3.01 + j * 0.94;
    box(steel, -1.933, 1.662, z, 0.058, 0.874, 0.905);
    box(C("79a4ae", 14), -1.897, 1.66, z, 0.016, 0.799, 0.85);
    decal(mirrorArt, -1.886, 1.66, z, 0.828, 0.778, 1);
    rod(chrome, -1.807, 1.047, z, 0.024, 0.31, 0, pi / 2);
    rod(chrome, -1.659, 1.003, z, 0.024, 0.116);
    rod(steel, -1.761, 1.094, z, 0.014, 0.123);
    box(iron, -1.761, 1.149, z, 0.037, 0.018, 0.115);
    rod(iron, -1.785, 0.821, z, 0.047, 0.012);
  }
  for (let j = 0; j <= 4; j++) {
    let z = 2.197 + j * 1.541;
    box(doorPaint, 1.279, 1.106, z, 1.36, 1.94, 0.067);
    box(iron, 1.905, 0.076, z, 0.057, 0.122, 0.054);
    box(iron, 0.619, 1.088, z, 0.072, 2.144, 0.081);
    hit(1.279, z, 1.36, 0.081, "隔断");
  }
  for (let j = 0; j < 4; j++) {
    let z = 2.9675 + j * 1.541;
    box(steel, 0.62, 2.13, z, 0.057, 0.062, 1.541);
    box(doorPaint, 0.619, 1.054, z + 0.515, 0.062, 1.804, 0.43);
    hit(0.619, z + 0.515, 0.062, 0.43, "隔板");
    decal(label(j + 1 + "", "#155855", "#ffffff", 80, 80), 0.586, 1.63, z + 0.51, 0.136, 0.136, -1);
    stalls.push({
      x: ox,
      s: sd,
      z: z - 0.2165,
      index: j + 1,
      num: (toilet ? "厕位 " : "淋浴位 ") + (j + 1),
      stall: true,
    });
    if (toilet) {
      box(white, 1.238, 0.054, z, 0.785, 0.076, 0.494);
      orb(dark, 1.238, 0.089, z, 0.252, 0.009, 0.131);
      for (let dz of [-0.192, 0.192])
        for (let i = 0; i < 9; i++) box(steel, 0.988 + i * 0.065, 0.096, z + dz, 0.02, 0.008, 0.059);
      box(white, 1.852, 1.17, z, 0.212, 0.374, 0.455);
      rod(chrome, 1.776, 0.532, z, 0.035, 0.903);
      box(iron, 1.74, 1.205, z, 0.04, 0.046, 0.103);
      hit(1.828, z, 0.246, 0.457, "水箱");
    } else {
      rod(chrome, 1.882, 1.569, z, 0.018, 1.176);
      for (let y of [1.06, 1.86]) box(steel, 1.921, y, z, 0.096, 0.056, 0.05);
      rod(chrome, 1.677, 2.147, z, 0.021, 0.416, 0, pi / 2);
      rod(steel, 1.468, 2.095, z, 0.038, 0.125);
      rod(chrome, 1.468, 2.02, z, 0.108, 0.036);
      for (let i of sides)
        rod(i > 0 ? red : doorPaint, 1.822, 1.074, z + i * 0.082, 0.038, 0.106, 0, pi / 2);
      box(iron, 1.885, 1.061, z, 0.103, 0.068, 0.253);
      rod(dark, 1.608, 0.02, z, 0.071, 0.006);
    }
  }
  tube(-0.51, 4.93, false);
}
function stairs() {
  for (let f = 0; f < 5; f++) {
    const base = 3.2 * f;
    for (let j = 0; j < 2; j++) {
      let s = j === 0 ? 1 : -1,
        x = -0.945 * s,
        z = j === 0 ? 3.07 : 6.37,
        y = base + j * 1.6;
      for (let i = 0; i < 10; i++) {
        let Z = z + (i + 0.5) * 0.33 * s,
          Y = y + (i + 1) * 0.16;
        box(con, x, Y - 0.135, Z, 1.79, 0.27, 0.33);
        box(iron, x, Y + 0.002, Z - 0.134 * s, 1.756, 0.005, 0.032);
        for (let u of sides) rod(iron, x + u * 0.834, Y + 0.439, Z, 0.018, 0.878);
      }
      for (let u of sides)
        beam(iron, x + u * 0.834, y + 0.957, z, x + u * 0.834, y + 2.557, z + 3.3 * s, 0.037);
    }
    box(wall, 0, base + 3.12, 8.757, 4.1, 0.16, 0.203);
    box(con, 0, base + 1.509, 7.515, 3.976, 0.182, 2.29);
    box(con, 0, base + 3.109, 2.265, 3.976, 0.182, 1.61);
  }
  hit(0, 3.03, 3.96, 0.055, "楼梯边界");
  box(iron, -0.91, 2.452, 8.608, 0.92, 0.37, 0.109);
  decal(label("2F ↑", "#224957", "#ffffdf"), -0.91, 2.452, 8.547, 0.878, 0.336, 2, 1.04);
  for (let f = 0; f < 5; f++) {
    for (let x of [-0.56, 0.56])
      rod(iron, x, f * 3.2 + (f === 4 ? 5.423 : 4.61), 7.122, 0.01, f === 4 ? 1.639 : 0.028);
    box(iron, 0, f * 3.2 + 4.565, 7.122, 1.374, 0.073, 0.162);
    box(lit, 0, f * 3.2 + 4.523, 7.122, 1.26, 0.024, 0.109);
  }
}
function buildWing() {
  for (let wing of sides)
    for (let k = 0; k <= 10; k++)
      for (let s of sides) {
        const x = cx(k) * wing,
          num = bayType(k, wing, s),
          bath = k === 3 || k === 10,
          stair = k === 7 && s < 0,
          study = num === "自习室",
          special = k === 7 || study || num === "宿管室";
        if (num === "宿管室") {
          start("宿管外墙", x, s, 0, "facade");
          outside(k, true, false);
          finish();
          continue;
        }
        const r = { x, s, num, toilet: num === "公共厕所", shower: num === "淋浴间" };
        if (typeof num === "number") rooms.push(r);
        start("走廊 " + num, x, s, 1, "hall");
        if (stair) stairFront(num);
        else doorway(num, bath || special);
        finish();
        start("外墙 " + num, x, s, stair ? 6 : bath ? 3 : 2, "shell");
        box(floor, 0, -0.092, 5.06, 4.1, 0.184, 7.2);
        if (!stair) box(wall, 0, 3.12, 5.06, 4.1, 0.16, 7.2);
        for (let i of sides) panels(i * 2.02, 5.06, 0.06, 7.2);
        facade(k, bath, stair, study);
        finish();
        start("房间 " + num, x, s, stair ? 6 : bath ? 3 : 2, "room");
        unit.userData.room = r;

        if (stair) stairs();
        else if (num === "开水房") boilers();
        else if (study) {
          for (let z of [3.42, 5.227, 7.15]) {
            desk(0, z, 2.3);
            for (let i = -1; i <= 1; i++) stool(0.7 * i, z - 0.65);
          }
          tube(0, 5, false);
        } else if (bath) washroom(s > 0);
        else furnish(num);
        finish();
        if (typeof num === "number" || bath) createDoor(r);
        start("远窗 " + num, x, s, 0, "distant");
        box(
          C([103, 105, 117, 114, 126, 108].includes(num) ? "9dbfbb" : "465b67", 13),
          0,
          1.38,
          8.397,
          3.899,
          2.74,
          0.047,
        );
        finish();
        start("立面 " + num, x, s, 0, "facade");
        outside(k, bath || special, stair);
        finish();
      }
  for (let d of stalls) buildStallDoor(d);
}
function office() {
  start("宿管室", -4.1, -1, 4, "central");
  // 值班窗与独立房门
  panels(-2.852, 1.38, 1.496, 0.16);
  panels(0.272, 1.38, 0.656, 0.16);
  panels(1.8625, 1.38, 0.375, 0.16);
  box(green, -1.08, 0.455, 1.38, 2.048, 0.91, 0.16);
  hit(-1.08, 1.38, 2.048, 0.16, "窗口");
  box(wall, -1.08, 2.575, 1.38, 2.048, 0.93, 0.16);
  frames(-1.08, 1.51, 1.38, 2.048, 1.2, 2, 1, null);
  box(glass, -1.578, 1.512, 1.38, 0.965, 1.096, 0.022);
  box(oak, -1.08, 0.926, 1.38, 2.141, 0.062, 0.36);
  box(wall, 1.1375, 2.57, 1.38, 1.075, 0.94, 0.16);
  for (let x of [0.63, 1.645]) {
    box(iron, x, 1.05, 1.38, 0.06, 2.1, 0.19);
    hit(x, 1.38, 0.06, 0.19, "门框");
  }
  decal(label("宿管室", "#145a66"), 1.135, 2.379, 1.295, 0.748, 0.293, 2, 1.12);
  decal(label("值 班 窗 口", "#8d2c20", "#ffe8b4", 384, 96), -1.08, 2.352, 1.295, 1.208, 0.302, 2, 1.06);
  for (let x of [-3.539, 1.989]) panels(x, 5.06, 0.122, 7.2);
  box(wall, -0.775, 1.52, 8.76, 5.65, 3.04, 0.2);
  hit(-0.775, 8.76, 5.65, 0.2);
  box(floor, -0.775, -0.092, 5.06, 5.65, 0.184, 7.2);
  box(wall, -0.775, 3.12, 5.06, 5.65, 0.16, 7.2);
  desk(-0.923, 1.956, 2.638, 0.808, 0.811);
  for (let i = -1; i <= 1; i++) box(wood, -0.923 + i * 0.8, 0.594, 1.652, 0.778, 0.204, 0.04);
  book(-1.85, 0.811, 2.04, 4);
  book(-1.56, 0.811, 2.07, 2);
  mug(0.156, 0.811, 1.886);
  flask(-2.083, 0.811, 1.772, red);
  box(white, -0.393, 0.819, 2.043, 0.43, 0.016, 0.299, 0.067);
  box(black, -0.429, 0.834, 2.03, 0.16, 0.011, 0.014, 0.16);
  stool(-0.821, 2.865, 0.47);
  for (let i of sides) box(oak, -0.821 + i * 0.142, 0.738, 3.005, 0.048, 0.539, 0.048);
  for (let y of [0.728, 0.879, 0.989]) box(wood, -0.821, y, 3.005, 0.338, 0.071, 0.032);
  rod(iron, -1.151, 0.84, 2.154, 0.135, 0.058);
  rod(brass, -1.151, 1.076, 2.154, 0.021, 0.447);
  beam(brass, -1.151, 1.287, 2.154, -0.938, 1.428, 2.154, 0.021);
  geo(new T.CylinderGeometry(0.072, 0.193, 0.149, 24, 1, true), C("38735d"), -0.938, 1.36, 2.154, 1, 1, 1);
  orb(warm, -0.938, 1.289, 2.154, 0.111, 0.064, 0.111);
  halo(-0.938, 1.283, 2.154, 1.48, 1.27, C("fa9229", -2, 0.82));
  // 三十把黄铜钥匙
  box(oak, -3.419, 1.663, 3.765, 0.106, 1.136, 1.862);
  decal(label("寝室钥匙", "#442d20", "#ffde99", 320, 72), -3.361, 2.084, 3.765, 0.744, 0.167, 1);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 10; i++) {
      let y = 1.894 - j * 0.29,
        z = 2.972 + i * 0.176;
      decal(
        label(String(101 + j * 10 + i), "#e1cb92", "#3d2521", 104, 54, HEI, false),
        -3.362,
        y,
        z,
        0.134,
        0.067,
        1,
      );
      rod(steel, -3.327, y - 0.062, z, 0.011, 0.089, 0, pi / 2);
      geo(new T.TorusGeometry(0.028, 0.006, 5, 12), brass, -3.313, y - 0.096, z, 1, 1, 1, pi / 2);
      box(brass, -3.313, y - 0.16, z, 0.012, 0.089, 0.017);
      box(brass, -3.313, y - 0.196, z - 0.013, 0.014, 0.022, 0.027);
    }
  decal(calendar, -3.471, 1.774, 2.303, 0.646, 0.754, 1);
  box(oak, 0.79, 0.244, 7.964, 2.02, 0.488, 1.158);
  geo(soft, pad, 0.79, 0.56, 7.964, 2.012, 0.144, 1.15);
  geo(wrinkled, quilts[2], 0.451, 0.755, 7.964, 1.312, 0.246, 1.112);
  geo(soft, white, 1.509, 0.732, 7.964, 0.398, 0.2, 0.742);
  hit(0.79, 7.964, 2.02, 1.158, "值班床");
  shade(0.79, 7.964, 3.322, 1.976);
  for (let i = 0; i < 3; i++) {
    box(wood, -2.687 + i * 0.865, 1.068, 8.223, 0.852, 2.136, 0.762);
    box(oak, -2.687 + i * 0.865, 1.109, 7.817, 0.789, 1.917, 0.056);
    box(brass, -2.433 + i * 0.865, 1.109, 7.776, 0.044, 0.168, 0.03);
  }
  hit(-1.822, 8.223, 2.595, 0.862, "档案柜");
  finish();
}
function structure() {
  start("一楼长廊", 0, 1, 1, "hall");
  box(floor, 0, -0.092, 0, half * 2, 0.184, 2.92);
  box(wall, 0, 3.12, 0, half * 2, 0.16, 2.92);
  for (let i of sides) {
    box(ext, i * (half + 0.08), 1.52, 0, 0.16, 3.04, 17.727);
    box(iron, 0, 2.964, i * 1.138, half * 2, 0.11, 0.083);
    rod(steel, 0, 2.857, i * 1.087, 0.024, half * 2, 0, pi / 2);
    box(skirt, 0, 0.002, i * 1.063, half * 2, 0.004, 0.045);
    for (let k = 1; k <= 7; k++) {
      let x = i * k * 6.15;
      tube(x, 0, true, 3.04, k % 4 !== 3);
      box(con, x - 2.61, 2.907, 0, 0.185, 0.266, 2.6);
    }
    for (let k of [1, 4, 7, 10]) {
      let x = i * (cx(k) - 2.05);
      box(red, x, 0.389, i * 1.122, 0.549, 0.778, 0.296);
      hit(x, i * 1.122, 0.549, 0.296, "消防箱");
      box(iron, x, 0.704, i * 0.969, 0.257, 0.045, 0.017);
      decal(
        label("灭火器", "#b0261b", "#faead4", 256, 96),
        x,
        0.52,
        i * 0.971,
        0.434,
        0.163,
        i === 1 ? 2 : 0,
      );
    }
    for (let k of [1, 3, 5, 9]) {
      let x = i * (cx(k) - 1.51),
        s = k % 4 === 3 ? -i : i;
      let a =
        k === 3
          ? "熄灯后请保持安静"
          : k === 5
            ? "严禁使用大功率电器"
            : k === 1
              ? "爱护公物　节约用水"
              : "轻声慢步　禁止喧哗";
      decal(
        label(a, "#f0e5c9", "#962c22", 512, 112, HEI),
        x,
        1.781,
        s * 1.293,
        1.354,
        0.292,
        s === 1 ? 2 : 0,
      );
    }
    for (let x of [i * 9.8, i * 27.3]) {
      box(iron, x, 2.612, 0, 0.074, 0.249, 0.825);
      for (let j of sides)
        decal(
          label("安全出口", "#0d6743", "#caffe6", 384, 96),
          x + j * 0.039,
          2.612,
          0,
          0.767,
          0.205,
          j,
          1.19,
        );
      for (let z of [-0.268, 0.268]) rod(iron, x, 2.887, z, 0.009, 0.307);
    }
    panels(i * (half + 0.095), 0, 0.19, 2.92);
    decal(
      label("静", "#eadbbd", "#a0231b", 192, 192, KAI),
      i * (half - 0.007),
      1.772,
      0,
      0.604,
      0.604,
      -i,
      1.04,
    );
  }
  tube(0, 0);
  finish();
  start("门厅", 0, 1, 5, "central");
  for (let i of sides) {
    panels(i * 3.539, 5.06, 0.122, 7.2);
    panels(i * 2.53, 8.76, 2.14, 0.2);
    box(iron, i * 1.435, 1.28, 8.766, 0.052, 2.56, 0.268);
    frames(i * 1.185, 1.252, 8.768, 0.456, 2.49, 1, 3);
    hit(i * 1.188, 8.768, 0.462, 0.213, "侧窗");
    for (let z of [8.828, 9.734]) box(iron, i * 0.951, 1.224, z, 0.07, 2.448, 0.057);
    for (let y of [0.068, 0.435, 1.083, 2.413]) box(iron, i * 0.951, y, 9.279, 0.07, 0.074, 0.948);
    box(glass, i * 0.951, 1.238, 9.279, 0.023, 2.321, 0.847);
    box(skirt, i * 0.951, 0.244, 9.279, 0.076, 0.327, 0.843);
    rod(brass, i * 0.891, 1.073, 9.627, 0.021, 0.446);
    for (let y of [0.868, 1.273]) box(steel, i * 0.923, y, 9.627, 0.072, 0.023, 0.022);
    hit(i * 0.951, 9.279, 0.121, 0.967, "大门");
    for (let z of [2.03, 6.68]) {
      box(green, i * 2.897, 0.577, z, 0.385, 1.154, 0.385);
      box(wall, i * 2.897, 2.097, z, 0.385, 1.886, 0.385);
      hit(i * 2.897, z, 0.385, 0.385);
    }
    if (i < 0)
      decal(
        label("按时就寝", "#efe4ce", "#a22a21", 512, 128, KAI),
        i * 3.472,
        1.925,
        4.599,
        1.955,
        0.489,
        -i,
      );
  }
  box(floor, 0, -0.092, 5.06, 7.2, 0.184, 7.2);
  box(wall, 0, 3.12, 5.06, 7.2, 0.16, 7.2);
  box(wall, 0, 2.76, 8.76, 2.92, 0.56, 0.2);
  tube(0, 5.46);
  finish();
  office();
  middleStair();
  start("男生宿舍", 0, 1, 0, "entry");
  box(wood, -2.506, 1.583, 8.929, 1.943, 1.344, 0.121);
  decal(rules, -2.506, 1.583, 8.995, 1.87, 1.24);
  box(oak, -2.506, 0.89, 8.991, 1.983, 0.052, 0.151);
  box(white, -2.34, 0.929, 9.025, 0.093, 0.023, 0.024);
  decal(label("武侯高中", "#852f28", "#fbe6b4", 480, 128, KAI), 2.531, 1.816, 8.878, 1.589, 0.424, 0, 1.04);
  box(con, 0, 3.15, 10.111, 7.54, 0.271, 2.672);
  box(brick, 0, 3.062, 11.481, 7.65, 0.745, 0.161);
  decal(label("男 生 宿 舍", "#7b2119", "#ffe8aa", 896, 160, KAI), 0, 3.056, 11.574, 4.378, 0.692, 0, 1.07);
  for (let i of sides) {
    box(brick, i * 3.373, 1.507, 10.977, 0.37, 3.014, 0.37);
    hit(i * 3.373, 10.977, 0.37, 0.37, "柱");
    box(white, i * 3.373, 0.311, 10.977, 0.45, 0.622, 0.45);
    box(warm, i * 1.202, 2.985, 10.343, 1.012, 0.046, 0.15);
    halo(i * 1.202, 2.923, 10.342, 2.911, 1.684, C("faa654", -2, 0.52));
  }
  for (let i = 0; i < 3; i++) {
    let len = 3.005 + 0.393 * i;
    box(con, 0, -0.075 - i * 0.15, 8.86 + len / 2, 7.628, 0.15, len);
    box(steel, 0, -0.027 - i * 0.15, 8.866 + len, 7.635, 0.049, 0.016);
  }
  finish();
}
function upper() {
  start("上层与屋顶", 0, 1, 0, "upper");
  for (let f = 1; f < 6; f++) {
    let y = f * 3.2;
    // 后侧楼板逐段避开三座楼梯
    if (f > 1) {
      let left = -half;
      for (let stop of [...stairX, half + 2.05]) {
        const right = stop - 2.05;
        box(con, (right + left) / 2, y - 0.08, -5.06, right - left, 0.16, 7.2);
        left = stop + 2.05;
      }
    }
    for (let X of stairX) for (let j of sides) box(wall, X + j * 2.02, y + 1.6, -5.06, 0.06, 3.2, 7.2);
    if (f > 1) box(con, 0, y - 0.08, 3.6, half * 2, 0.16, 10.12);
    for (let i of sides) {
      box(ext, i * (half + 0.074), y + 1.6, 0, 0.148, 3.2, 17.72);
      for (let z of [-5.65, 5.65, 0]) {
        box(C("324858", 13), i * (half + 0.16), y + 1.64, z, 0.043, 1.62, 1.739);
        box(steel, i * (half + 0.204), y + 1.64, z, 0.048, 1.62, 0.058);
        box(steel, i * (half + 0.204), y + 1.877, z, 0.05, 0.05, 1.74);
      }
      for (let k = 0; k < 11; k++) {
        let x = i * cx(k);
        for (let s of sides) {
          if (!(k === 7 && s === -1)) box(wall, x, y + 1.6, s * 1.38, 4.1, 3.2, 0.16);
          if (s > 0 || (k !== 7 && k !== 7 + i)) box(con, x - 2.05, y + 1.6, s * 5.06, 0.12, 3.2, 7.2);
        }
      }
      box(brick, 0, y + 1.6, i * 8.758, 7.2, 3.2, 0.204);
      for (let j of sides) {
        let x = j * 2.186;
        box(C(f === 1 || f === 4 ? "9ed1c1" : "477380", 8), x, y + 1.562, i * 8.901, 1.814, 2.24, 0.091);
        for (let u of [-1, 0, 1]) box(iron, x + u * 0.907, y + 1.562, i * 8.991, 0.054, 2.34, 0.109);
        for (let h of [0.441, 1.082, 2.082, 2.702]) box(iron, x, y + h, i * 8.991, 1.82, 0.048, 0.108);
        box(con, x, y + 0.33, i * 9.049, 2.006, 0.162, 0.448);
      }
    }
  }
  box(con, 0, 19.12, 0, half * 2, 0.16, 17.32);
  for (let i of sides) {
    box(ext, i * (half + 0.064), 19.635, 0, 0.128, 0.87, 17.743);
    box(brick, 0, 20.015, i * 8.752, 7.2, 1.63, 0.216);
    box(con, 0, 20.934, i * 8.868, 7.641, 0.21, 0.547);
    for (let j of sides) box(con, j * 3.374, 11.723, i * 9.05, 0.37, 17.736, 0.445);
    for (let x of [-26.15, 26.15]) box(iron, x, 20.404, i * 8.744, 45.1, 0.033, 0.033);
    for (let x = -48; x <= 48; x += 4) rod(iron, x, 20.252, i * 8.744, 0.023, 0.304);
  }
  // 正立面保留素砖与窗间墙
  for (let x of stairX) {
    box(ext, x, 20.622, -5.06, 4.1, 2.844, 7.2);
    box(con, x, 22.162, -5.06, 4.573, 0.236, 7.582);
  }
  for (let x of [18, 21.45, -26]) {
    rod(iron, x, 19.54, 1, 1.334, 0.68);
    rod(steel, x, 21.112, 1, 1.407, 2.47);
    for (let i = 0; i < 6; i++) rod(iron, x, 19.964 + 0.45 * i, 1, 1.424, 0.074);
    rod(steel, x, 22.476, 1, 0.472, 0.26);
  }
  for (let x of [-47, 47]) {
    rod(iron, x, 21.92, 8.75, 0.035, 3.81);
    orb(C("ec382a", -2), x, 23.847, 8.75, 0.061, 0.07, 0.061);
    halo(x, 23.847, 8.75, 1.6, 1.6, C("d91108", -2, 0.69));
  }
  finish();
}
