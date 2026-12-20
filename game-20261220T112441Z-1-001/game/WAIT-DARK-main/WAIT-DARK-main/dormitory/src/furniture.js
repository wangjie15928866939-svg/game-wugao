"use strict";
// 床褥使用细分圆角几何，褶皱参与法线计算
function cushion(folds) {
  const g = new T.BoxGeometry(1, 1, 1, folds ? 14 : 6, 5, folds ? 24 : 7),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      u = clamp(x, -0.39, 0.39),
      v = clamp(y, -0.08, 0.08),
      w = clamp(z, -0.42, 0.42);
    let k = Math.hypot((x - u) / 0.11, (y - v) / 0.42, (z - w) / 0.08);
    let h = v + (y - v) / k;
    if (folds)
      h +=
        Math.max(h + 0.35, 0) *
        (0.11 * Math.sin(x * 22 + z * 9) +
          0.18 * Math.sin(z * 36 + x * 9 + Math.sin(x * 19)) +
          0.12 * Math.cos(z * 18 - x * 7));
    p.setXYZ(i, u + (x - u) / k, h, w + (z - w) / k);
  }
  g.computeVertexNormals();
  return g;
}
const soft = cushion(false),
  wrinkled = cushion(true);
const bedMetal = C("4e6966"),
  pad = C("ccd8cf", 11),
  quilts = [C("5682ab", 5), C("9c5b52", 5), C("617657", 5), C("ded1af", 5), C("426284", 5)],
  locker = C("98aba2", 1),
  handle = C("e5dfc9"),
  doorPaint = C("537c77", 1);
function tube(x, z, along = true, y = 3.04, on = true) {
  let w = along ? 1.29 : 0.18,
    d = along ? 0.18 : 1.29;
  box(iron, x, y - 0.04, z, w, 0.08, d);
  box(white, x, y - 0.093, z, w * 0.96, 0.026, d * 0.96);
  rod(on ? lit : steel, x, y - 0.136, z, 0.031, 1.16, along ? 0 : pi / 2, along ? pi / 2 : 0);
  for (let i of sides)
    box(dark, x + (along ? 0.59 * i : 0), y - 0.133, z + (along ? 0 : 0.59 * i), 0.047, 0.064, 0.047);
  if (on)
    for (let i = -1; i <= 1; i++)
      halo(
        x + (along ? i * 0.39 : 0),
        y - 0.153,
        z + (along ? 0 : i * 0.39),
        1.36,
        1.06,
        C("629984", -2, 0.52),
        along ? pi / 2 : 0,
      );
}
function stool(x, z, h = 0.44) {
  box(wood, x, h - 0.025, z, 0.344, 0.05, 0.33);
  for (let i of sides)
    for (let j of sides) box(oak, x + i * 0.127, (h - 0.05) / 2, z + j * 0.119, 0.04, h - 0.05, 0.042);
  for (let i of sides) box(wood, x + i * 0.127, h * 0.4, z, 0.028, 0.029, 0.2);
  box(oak, x, h * 0.38, z, 0.23, 0.035, 0.032);
  shade(x, z, 0.65, 0.6);
  hit(x, z, 0.345, 0.33, "凳", 0, h);
}
function desk(x, z, w, d = 0.58, h = 0.77) {
  box(wood, x, h - 0.032, z, w, 0.064, d);
  box(oak, x, h - 0.11, z, w - 0.16, 0.095, d - 0.14);
  for (let i of sides)
    for (let j of sides)
      box(oak, x + i * (w / 2 - 0.073), (h - 0.064) / 2, z + j * (d / 2 - 0.075), 0.065, h - 0.064, 0.065);
  shade(x, z, w * 1.26, d * 1.76, 0.67);
  hit(x, z, w, d, "桌", 0, h);
}
function book(x, y, z, n = 3) {
  let colors = [red, doorPaint, brass, C("435f78")];
  for (let i = 0; i < n; i++) {
    let r = (R() - 0.5) * 0.28;
    box(colors[i % 4], x, y + 0.016, z, 0.19, 0.032, 0.251, r);
    box(white, x + 0.003, y + 0.016, z, 0.184, 0.026, 0.254, r);
    y += 0.032;
  }
}
function mug(x, y, z, c = white) {
  rod(c, x, y + 0.056, z, 0.046, 0.112);
  rod(dark, x, y + 0.112, z, 0.039, 0.003);
  geo(new T.TorusGeometry(0.031, 0.008, 5, 12), c, x + 0.05, y + 0.059, z, 1, 1, 1);
}
function flask(x, y, z, c) {
  rod(c, x, y + 0.138, z, 0.076, 0.276);
  rod(steel, x, y + 0.29, z, 0.062, 0.028);
  rod(c, x, y + 0.336, z, 0.046, 0.066);
  rod(black, x, y + 0.375, z, 0.04, 0.012);
  box(c, x + 0.087, y + 0.17, z, 0.019, 0.15, 0.017);
  for (let i of [0.09, 0.245]) box(c, x + 0.078, y + i, z, 0.039, 0.017, 0.017);
}
function bunk(num, b) {
  const mid = 2.56 + 2 * b,
    hero = num === 105 || num === 103;
  hit(-1.54, mid, 0.9, 2, "上下铺");
  shade(-1.54, mid, 1.65, 2.87, 0.86);
  for (let i of sides) {
    for (let x of [-1.963, -1.117]) {
      rod(bedMetal, x, 1.035, mid + i * 0.973, 0.027, 2.07);
      rod(dark, x, 0.041, mid + i * 0.973, 0.03, 0.082);
      orb(steel, x, 2.07, mid + i * 0.973, 0.027, 0.021, 0.027);
    }
    for (let y of [0.79, 1.96, 1.81]) box(bedMetal, -1.54, y, mid + i * 0.973, 0.848, 0.033, 0.038);
  }
  for (let l = 0; l < 2; l++) {
    let y = 0.4 + 1.16 * l;
    for (let x of [-1.955, -1.125]) box(bedMetal, x, y - 0.042, mid, 0.047, 0.084, 1.946);
    box(wood, -1.54, y - 0.024, mid, 0.784, 0.048, 1.908);
    geo(soft, pad, -1.54, y + 0.059, mid, 0.827, 0.118, 1.907);
    geo(soft, l ? white : C("d5d0b3", 11), -1.54, y + 0.19, mid - 0.721, 0.592, 0.144, 0.339, 0.053);
    let quilt = quilts[(num + 2 * b + l) % 5],
      loose = (num + b + l) % 3 === 0;
    if (loose) {
      geo(hero ? wrinkled : soft, quilt, -1.54, y + 0.218, mid + 0.22, 0.798, 0.2, 1.337);
    } else
      for (let j = 0; j < 3; j++)
        geo(soft, quilt, -1.54, y + 0.168 + j * 0.097, mid + 0.574, 0.675, 0.1, 0.588);
    if (hero) {
      let n = (
        num === 105
          ? [
              ["谢波", "王勇杰"],
              ["周海", ""],
              ["", ""],
            ]
          : [
              ["石宇寰", "流曜"],
              ["", ""],
              ["", ""],
            ]
      )[b][l];
      if (n) {
        box(steel, -1.094, y - 0.044, mid - 0.52, 0.016, 0.114, 0.267);
        decal(
          label(n, "#ede4c9", "#172126", 192, 72, HEI, false),
          -1.084,
          y - 0.044,
          mid - 0.52,
          0.25,
          0.097,
          1,
        );
      }
      for (let i of sides) orb(steel, -1.1, y - 0.049, mid + i * 0.863, 0.009, 0.012, 0.012);
    }
  }
  for (let y of [1.77, 1.966]) box(bedMetal, -1.11, y, mid - 0.25, 0.031, 0.034, 1.26);
  for (let t of [-0.87, -0.51, -0.13, 0.37]) box(bedMetal, -1.11, 1.772, mid + t, 0.03, 0.419, 0.03);
  for (let t of [0.46, 0.842]) {
    rod(bedMetal, -1.047, 0.794, mid + t, 0.02, 1.588);
    for (let y of [0.353, 1.52]) box(iron, -1.08, y, mid + t, 0.072, 0.039, 0.038);
  }
  for (let i = 0; i < 5; i++) rod(steel, -1.047, 0.272 + i * 0.296, mid + 0.651, 0.016, 0.375, pi / 2);
  hit(-1.049, mid + 0.65, 0.05, 0.42, "梯");
  if (hero || b == 1) {
    box(C("40404a"), -1.51, 0.138, mid + 0.32, 0.631, 0.276, 0.87);
    for (let i of sides) box(iron, -1.51, 0.14, mid + 0.32 + i * 0.27, 0.638, 0.28, 0.041);
    box(black, -1.182, 0.15, mid + 0.32, 0.023, 0.034, 0.18);
    let p = num % 2 ? C("b64539") : C("447b9a");
    geo(new T.CylinderGeometry(0.2, 0.147, 0.145, 16), p, -1.49, 0.0725, mid - 0.533, 1, 1, 1);
    rod(dark, -1.49, 0.146, mid - 0.533, 0.181, 0.003);
  }
  if (hero && b < 2)
    for (let i of sides) {
      let z = mid - 0.32 + i * 0.073;
      geo(soft, dark, -0.975, 0.016, z, 0.25, 0.032, 0.106);
      geo(soft, b ? red : doorPaint, -0.913, 0.045, z, 0.083, 0.057, 0.11);
    }
}
function lockers() {
  const z = 3.91;
  shade(1.715, z, 1, 2.49);
  hit(1.74, z, 0.5, 1.82, "柜");
  box(dark, 1.759, 1.018, z, 0.462, 1.836, 1.82);
  for (let i of sides)
    for (let j of sides) box(iron, 1.765 + i * 0.174, 0.05, z + j * 0.83, 0.077, 0.1, 0.076);
  box(steel, 1.747, 1.95, z, 0.486, 0.029, 1.838);
  for (let l = 0; l < 2; l++)
    for (let i = 0; i < 3; i++) {
      let zz = z + (i - 1) * 0.602 * sd,
        y = 1.476 - l * 0.912;
      box(locker, 1.508, y, zz, 0.04, 0.903, 0.589);
      for (let k = 0; k < 4; k++) {
        box(dark, 1.486, y + 0.201 - k * 0.033, zz, 0.007, 0.017, 0.33);
        box(steel, 1.479, y + 0.212 - k * 0.033, zz, 0.014, 0.009, 0.339);
      }
      for (let j of sides) box(iron, 1.482, y + j * 0.273, zz - 0.258 * sd, 0.019, 0.075, 0.017);
      box(iron, 1.48, y - 0.07, zz + 0.21 * sd, 0.025, 0.158, 0.047);
      rod(handle, 1.45, y - 0.041, zz + 0.21 * sd, 0.012, 0.087);
      for (let j of sides) box(steel, 1.466, y - 0.041 + j * 0.04, zz + 0.21 * sd, 0.037, 0.019, 0.021);
      geo(
        new T.TorusGeometry(0.021, 0.005, 5, 10),
        steel,
        1.442,
        y - 0.151,
        zz + 0.21 * sd,
        1,
        1,
        1,
        pi / 2,
      );
      box(brass, 1.441, y - 0.182, zz + 0.21 * sd, 0.031, 0.049, 0.057);
      decal(
        label(String(i + 3 * l + 1), "#f5edcf", "#192e3b", 96, 84),
        1.486,
        y + 0.323,
        zz,
        0.1,
        0.087,
        -1,
      );
    }
}
const blood = art("wall", 640, 256, () => {});
function setWallText(txt, opt = {}) {
  const [x, y, w, h] = blood;
  sg.save();
  sg.clearRect(x, y, w, h);
  sg.beginPath();
  sg.rect(x, y, w, h);
  sg.clip();
  sg.translate(x + (opt.x ?? 0.5) * w, y + (opt.y ?? 0.5) * h);
  sg.rotate(opt.rot ?? -0.06);
  sg.fillStyle = "#761d14";
  sg.font = "bold " + (opt.size || 74) + "px " + KAI;
  sg.textAlign = "center";
  sg.textBaseline = "middle";
  let lines = String(txt).split("\n");
  lines.forEach((s, i) => sg.fillText(s, 0, (i - (lines.length - 1) * 0.5) * 86, w * 0.94));
  sg.restore();
  titles.needsUpdate = true;
  invalidate();
}
function furnish(num) {
  for (let i = 0; i < 3; i++) bunk(num, i);
  lockers();
  desk(-0.568, 8.337, 2.166);
  for (let i = -1; i <= 1; i++) stool(-0.559 + i * 0.639, 7.84 - (i == 0 ? 0.07 : 0));
  tube(0, 4.93, false);
  box(white, 0.755, 1.27, 1.476, 0.098, 0.142, 0.032);
  box(steel, 0.755, 1.273, 1.498, 0.06, 0.072, 0.019);
  book(-1.279, 0.77, 8.196, 4);
  mug(0.29, 0.77, 8.33);
  flask(-1.134, 0.77, 8.43, red);
  if (num === 105 || num === 103) {
    decal(count, 1.981, 2.022, 7.19, 0.78, 0.536, -1, 1, -0.023);
    decal(table, 1.982, 1.996, 6.424, 0.407, 0.508, -1, 1, 0.045);
    if (num === 105) {
      decal(award, 1.98, 2.238, 3.934, 0.63, 0.444, -1);
      decal(blood, 1.984, 1.794, 5.5, 1.22, 0.488, -1);
      for (let j = 0; j < 3; j++)
        flat(
          card(["A♠", "K♣", "Q♦"][j], "#181621"),
          -1.69 + j * 0.128,
          1.681,
          2.46,
          0.065,
          0.104,
          0.4 - j * 0.3,
        );
      box(black, -1.25, 0.53, 2.043, 0.069, 0.023, 0.12, 0.18);
    }
    book(-0.862, 0.77, 8.431, 6);
    book(0.032, 0.77, 8.473, 3);
    mug(-0.56, 0.77, 8.425, C("5487a2"));
    box(white, -0.299, 0.776, 8.246, 0.36, 0.012, 0.218, -0.11);
    box(dark, -0.312, 0.787, 8.231, 0.135, 0.009, 0.012, 0.2);
    // 推拉窗边的素布窗帘、脸巾与晾衣杆
    rod(iron, -0.625, 2.568, 8.371, 0.019, 2.543, 0, pi / 2);
    for (let x of [-1.836, 0.571]) box(iron, x, 2.566, 8.512, 0.041, 0.043, 0.303);
    for (let i = 0; i < 15; i++) {
      let x = -1.812 + i * 0.031,
        z = 8.344 + 0.027 * Math.cos(i * 2.61),
        h = 1.419 + 0.04 * Math.sin(i * 0.76);
      box(
        i % 2 === 0 ? C("637f86", 5) : C("415b66", 5),
        x,
        2.53 - h / 2,
        z,
        0.042,
        h,
        0.052,
        0.3 * Math.cos(i * 2.61),
      );
      if (i % 3 === 0)
        geo(new T.TorusGeometry(0.041, 0.007, 6, 12), steel, x, 2.561, 8.369, 1, 1, 1, pi / 2);
    }
    rod(steel, 1.875, 1.596, 6.686, 0.012, 1.011, pi / 2);
    for (let z of [6.198, 7.169]) box(iron, 1.926, 1.595, z, 0.129, 0.028, 0.029);
    for (let i = 0; i < 2; i++) {
      let z = 6.417 + 0.456 * i;
      box(i ? C("a0aeb9", 11) : C("dcc6a6", 11), 1.871, 1.319, z, 0.053, 0.575, 0.333);
      for (let y of [1.09, 1.114]) box(i ? iron : red, 1.842, y, z, 0.007, 0.012, 0.333);
    }
    for (let i = 0; i < 7; i++) box(quilts[i % 5], -1.59 + i * 0.043, 0.936, 8.515, 0.042, 0.332, 0.198);
    for (let i = 0; i < 2; i++) flask(1.71, 0, 5.24 + i * 0.22, i ? doorPaint : red);
    hit(1.71, 5.35, 0.2, 0.46, "水壶");
    if (num === 103) {
      for (let [x, z] of [
        [0.76, 3.31],
        [1, 4.23],
        [0.48, 4.69],
      ])
        stool(x, z, 0.259);
      for (let i = 0; i < 12; i++) {
        let z = 3.67 + Math.floor(i / 4) * 0.142,
          x = 0.324 + (i % 4) * 0.157;
        flat(
          card(
            ["A♠", "3♥", "5♦", "K♣", "6♠", "9♥", "J♦", "7♣", "8♥", "Q♠", "2♦", "4♣"][i],
            [1, 2, 8, 10].includes(i) ? "#af2824" : "#141716",
          ),
          x,
          0.009,
          z,
          0.071,
          0.103,
          RS(-0.8, 0.8),
        );
      }
    }
  }
}
