"use strict";
// 单位米。正立面朝 +Z，东为 +X。只在创建几何时镜像南北坐标。
const T = THREE,
  $ = (id) => document.getElementById(id),
  pi = Math.PI,
  canvas = $("gl"),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  }),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.035, 340),
  V = T.Vector3;
camera.rotation.order = "YXZ";
const half = 48.7,
  bay = 4.1,
  core = 3.6,
  cx = (k) => core + bay * (k + 0.5),
  sides = [-1, 1],
  rooms = [],
  doors = [],
  obstacles = [],
  groups = [],
  audit = [];
const plates = [];
const stairX = [-cx(7), 0, cx(7)],
  bathX = [-cx(10), -cx(3), cx(3), cx(10)],
  stalls = [];
function bayType(k, wing, s) {
  if (k === 10 || k === 3) return s === 1 ? "公共厕所" : "淋浴间";
  if (k === 7) return s === 1 ? "开水房" : wing > 0 ? "东楼梯" : "西楼梯";
  if (k === 0 && wing < 0) return s === 1 ? "自习室" : "宿管室";
  const ordinal = k - (k > 3 ? 1 : 0) - (k > 7 ? 1 : 0);
  return (wing > 0 ? 115 - 2 * ordinal : 115 + 2 * ordinal) + (s < 0);
}

const [tiles, tg] = cnv(2048, 2048),
  [signs, sg] = cnv(4096, 4096);
const tex = (c) => {
  let t = new T.CanvasTexture(c);
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return t;
};
const paint = tex(tiles),
  titles = tex(signs);
function fill(g, c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function line(g, c, w, ...p) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
function ellipse(g, c, x, y, w, h, a = 0) {
  g.beginPath();
  g.ellipse(x, y, w, h, a, 0, pi * 2);
  g.fillStyle = c;
  g.fill();
}
function noise(g, w, h, amount, fine) {
  let [c, p] = cnv(w, h),
    a = p.createImageData(w, h);
  for (let i = 0; i < a.data.length; i += 4) {
    let b = R() * 255;
    a.data[i] = a.data[i + 1] = a.data[i + 2] = b;
    a.data[i + 3] = 255;
  }
  p.putImageData(a, 0, 0);
  g.globalAlpha = amount;
  g.drawImage(c, 0, 0, 512, 512);
  g.globalAlpha = 1;
}
for (let i = 0; i < 16; i++) {
  const [c, g] = cnv(512, 512);
  fill(g, "#e6e6e6", 0, 0, 512, 512);
  if (i === 0 || i === 1 || i === 6 || i === 9 || i === 10 || i === 12) {
    noise(g, 9, 9, 0.22);
    noise(g, 54, 54, 0.11);
    if (i !== 6 && i !== 10) {
      for (let j = 0; j < 59; j++) {
        let x = R() * 512,
          y = R() * 510,
          l = R() * 56;
        for (let k = 0; k < 35; k++) fill(g, "#382d1914", x + RS(-13, 13), y + RS(-7, 7), R() * 6, R() * l);
      }
      for (let j = 0; j < 60; j++) {
        let x = R() * 512,
          y = R() * 512;
        for (let k = 0; k < 40; k++) {
          x += RS(-3, 3);
          y += RS(-3, 3);
          fill(g, i === 1 ? "#fffdd788" : "#47382940", x, y, RS(1, 4), RS(1, 4));
        }
      }
      for (let j = 0; j < 6; j++) {
        let x = R() * 512,
          y = R() * 512;
        for (let k = 0; k < 15; k++) {
          let u = x + RS(-6, 6),
            v = y + R() * 7;
          line(g, "#231b195f", 0.9, x, y, u, v);
          x = u;
          y = v;
        }
      }
    } else {
      noise(g, 160, 160, 0.32);
      noise(g, 512, 90, 0.33);
    }
    if (i === 9 || i === 12)
      for (let k = 0; k < 512; k += 32) {
        fill(g, "#17161350", 0, k, 512, 1.6);
        fill(g, "#17161350", k, 0, 1.6, 512);
      }
  } else if (i == 2 || i == 3) {
    noise(g, 28, 28, 0.16);
    let step = i == 2 ? 128 : 64;
    for (let a = 0; a < 512; a += step)
      for (let b = 0; b < 512; b += step) {
        fill(g, "rgba(15,20,20," + R() * 0.085 + ")", a, b, step, step);
        g.strokeStyle = "#575c54";
        g.lineWidth = 2;
        g.strokeRect(a, b, step, step);
        g.strokeStyle = "#ffffffd0";
        g.lineWidth = 1;
        g.strokeRect(a + 1.5, b + 1.5, step - 3, step - 3);
      }
    if (i == 2)
      for (let j = 0; j < 28000; j++) {
        fill(g, R() < 0.5 ? "#34251e64" : "#ffffffca", R() * 512, R() * 512, R() * 3, R() * 3);
      }
  } else if (i == 4) {
    for (let j = 0; j < 550; j++) {
      let y = R() * 512;
      g.strokeStyle = R() < 0.56 ? "#4a1b0e2e" : "#ffffdc22";
      g.lineWidth = RS(0.5, 3);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(194, y + RS(-20, 20), 340, y + RS(-13, 13), 512, y);
      g.stroke();
    }
  } else if (i == 5 || i === 11) {
    for (let a = 0; a < 512; a += 32)
      for (let b of [0, 1, 4, 13]) {
        let s = b === 4 ? 7 : 1;
        fill(g, "#28374965", a + b, 0, s, 512);
        fill(g, "#28374965", 0, a + b, 512, s);
      }
  } else if (i == 7 || i == 8 || i == 13) {
    let h = g.createRadialGradient(238, 135, 9, 250, 180, 390);
    h.addColorStop(0, "#fffef5");
    h.addColorStop(1, "#4f473c");
    fill(g, h, 0, 0, 512, 512);
    fill(g, "#ffffff", 130, 58, 238, 11);
    fill(g, "#19172788", 0, 385, 512, 127);
    for (let x of [0, 405])
      for (let j = 0; j < 110; j += 3) fill(g, "rgba(18,17,26," + RS(0.23, 0.73) + ")", x + j, 0, 3, 512);
    for (let j = 0; j < 12; j++) fill(g, "#14151b55", RS(100, 400), RS(285, 400), R() * 46, 140);
    noise(g, 64, 115, 0.11);
  } else {
    noise(g, 15, 20, 0.12);
    for (let j = 0; j < 250; j++) fill(g, "#31201919", R() * 512, R() * 512, 1, R() * 46);
  }
  noise(g, 512, 512, i === 0 || i === 1 || i === 6 ? 0.166 : 0.084);
  tg.drawImage(c, (i % 4) * 512, Math.floor(i / 4) * 512);
}
let ax = 4,
  ay = 4,
  row = 0;
const cache = new Map();
function art(id, w, h, fn) {
  if (cache.has(id)) return cache.get(id);
  if (ax + w + 5 > 4096) {
    ax = 4;
    ay += row + 8;
    row = 0;
  }
  if (ay + h > 4096) throw Error("图集空间不足 " + id);
  sg.save();
  sg.translate(ax, ay);
  sg.beginPath();
  sg.rect(0, 0, w, h);
  sg.clip();
  fn(sg, w, h);
  sg.restore();
  let a = [ax, ay, w, h];
  cache.set(id, a);
  ax += w + 8;
  row = Math.max(row, h);
  return a;
}
function oldArt(id, t) {
  let c = t.image;
  return art(id, c.width, c.height, (g) => g.drawImage(c, 0, 0));
}
const rules = oldArt("rules", blackboardTexture()),
  award = oldArt("award", posterAward()),
  table = oldArt("schedule", posterTimetable()),
  count = oldArt("count", posterCountdown()),
  calendar = oldArt("cal", calendarTexture());
function label(t, b = "#104988", ink = "#fffeec", w = 320, h = 128, font = HEI, border = true) {
  return art([t, b, ink, w, h, font, border].join("|"), w, h, (g, w, h) => {
    if (b) fill(g, b, 0, 0, w, h);
    if (border) {
      g.strokeStyle = ink;
      g.lineWidth = h * 0.025;
      g.strokeRect(h * 0.055, h * 0.055, w - h * 0.11, h * 0.89);
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = ink;
    g.font = "bold " + Math.round(h * (border ? 0.69 : 0.84)) + "px " + font;
    g.fillText(t, w / 2, h * 0.515, w - h * 0.28);
  });
}
const AC = art("ac", 256, 152, (g, w, h) => {
  fill(g, "#b9b7a7", 0, 0, w, h);
  ellipse(g, "#1c2326", 86, 76, 68, 68);
  for (let i = 6; i < 70; i += 5) {
    g.beginPath();
    g.arc(86, 76, i, 0, pi * 2);
    g.strokeStyle = "#a8aaa0";
    g.lineWidth = 2;
    g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    let a = (i * pi) / 3.5;
    line(g, "#afb0a5", 3, 86, 76, 86 + 68 * Math.sin(a), 76 + 68 * Math.cos(a));
  }
  ellipse(g, "#797972", 86, 76, 14, 14);
  fill(g, "#174573", 182, 24, 57, 12);
  for (let i = 0; i < 13; i++) fill(g, "#797970", 182, 58 + i * 6, 57, 2);
});
const card = (t, col) =>
  art(t, 96, 144, (g, w, h) => {
    fill(g, "#f7f0dc", 0, 0, w, h);
    g.fillStyle = col;
    g.font = "bold 30px serif";
    g.fillText(t[0], 7, 29);
    g.font = "62px serif";
    g.fillText(t[1], 16, 93);
  });
const cube = new T.BoxGeometry(),
  cylG = new T.CylinderGeometry(1, 1, 1, 10),
  plane = new T.PlaneGeometry(),
  sph = new T.SphereGeometry(1, 12, 8);
let ox = 0,
  sd = 1,
  zone = 0,
  buf,
  unit,
  part;
const C = (s, t = 14, k = 1) => {
  const n = parseInt(s, 16);
  return [((n >> 16) * k) / 255, (((n >> 8) & 255) * k) / 255, ((n & 255) * k) / 255, t];
};
const wall = C("eee4cd", 0),
  green = C("79a187", 1),
  skirt = C("3a5451"),
  dark = C("1f2729"),
  iron = C("526260"),
  steel = C("a0aeac"),
  white = C("f1eee1"),
  red = C("ba3929"),
  wood = C("ba8052", 4),
  oak = C("76452c", 4),
  brass = C("d5a559"),
  tile = C("deded5", 3),
  floor = C("acb3a9", 2),
  con = C("aeaaa0", 0),
  ext = C("d9cdb6", 9),
  brick = C("a84836", 12),
  black = C("10151c"),
  glass = C("77adc2", -3),
  lit = C("caffef", -2, 1.28),
  warm = C("ffbd6a", -2, 1.5);
function start(name, x = 0, s = 1, z = 0, kind = "base") {
  ox = x;
  sd = s;
  zone = z;
  part = kind;
  unit = new T.Group();
  unit.name = name;
  unit.userData = { x, s, kind };
  groups.push(unit);
  scene.add(unit);
  buf = new Map();
  return unit;
}
function finish() {
  for (let [key, q] of buf) {
    let g = new T.BufferGeometry();
    for (let [name, list, size] of [
      ["position", q.p, 3],
      ["normal", q.n, 3],
      ["uv", q.u, 2],
      ["tint", q.c, 3],
      ["params", q.b, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(list, size));
    g.setIndex(q.i);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    let m = new T.Mesh(g, mats[key]);
    m.matrixAutoUpdate = false;
    m.renderOrder = key === "shadow" ? 2 : key === "glass" ? 3 : key === "aura" ? 4 : 0;
    unit.add(m);
  }
  buf = null;
}
const m4 = new T.Matrix4(),
  nm = new T.Matrix3(),
  v3 = new V(),
  nv = new V(),
  qr = new T.Quaternion(),
  sc = new V(),
  eu = new T.Euler();
function geo(g, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0, a = null, key = "solid") {
  if (c[3] == -3) key = "glass";
  if (!buf.has(key)) buf.set(key, { p: [], n: [], u: [], c: [], b: [], i: [] });
  const q = buf.get(key),
    j = q.p.length / 3,
    attr = g.attributes;
  m4.compose(v3.set(ox + x, y, sd * z), qr.setFromEuler(eu.set(rx, ry, rz, "YXZ")), sc.set(w, h, d));
  nm.getNormalMatrix(m4);
  for (let i = 0; i < attr.position.count; i++) {
    v3.fromBufferAttribute(attr.position, i).applyMatrix4(m4);
    nv.fromBufferAttribute(attr.normal, i).applyMatrix3(nm).normalize();
    q.p.push(v3.x, v3.y, v3.z);
    q.n.push(nv.x, nv.y, nv.z);
    q.c.push(c[0], c[1], c[2]);
    q.b.push(c[3], zone, ox);
    let u = attr.uv.getX(i),
      v = attr.uv.getY(i);
    if (a) {
      u = (a[0] + 1 + (a[2] - 2) * u) / 4096;
      v = 1 - (a[1] + 1 + (a[3] - 2) * (1 - v)) / 4096;
    }
    q.u.push(u, v);
  }
  for (let i = 0; i < g.index.count; i++) q.i.push(j + g.index.array[i]);
}
function box(c, x, y, z, w, h, d, r = 0) {
  geo(cube, c, x, y, z, w, h, d, r);
}
function rod(c, x, y, z, r, h, rx = 0, rz = 0) {
  geo(cylG, c, x, y, z, r, h, r, 0, rx, rz);
}
function orb(c, x, y, z, w, h, d) {
  geo(sph, c, x, y, z, w, h, d);
}
function beam(c, x, y, z, X, Y, Z, r) {
  let a = new V(X - x, Y - y, (Z - z) * sd),
    l = a.length(),
    e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), a.normalize()),
      "YXZ",
    );
  geo(cylG, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, l, r, e.y, e.x, e.z);
}
function decal(a, x, y, z, w, h, face = 0, k = 1, tilt = 0) {
  let r = face === 0 ? (sd === 1 ? 0 : pi) : face === 2 ? (sd === 1 ? pi : 0) : (face * pi) / 2;
  geo(plane, [k, k, k, k > 1 ? -5 : -1], x, y, z, w, h, 1, r, 0, tilt, a, "print");
}
function flat(a, x, y, z, w, d, r = 0) {
  geo(plane, [1, 1, 1, -1], x, y, z, w, d, 1, r, -pi / 2, 0, a, "print");
}
function shade(x, z, w, d, str = 0.65, y = 0.006) {
  geo(plane, [str, 0, 0, -4], x, y, z, w, d, 1, 0, -pi / 2, 0, null, "shadow");
}
function halo(x, y, z, w, h, col, rot = 0) {
  geo(plane, col, x, y, z, w, h, 1, rot, 0, 0, null, "aura");
}
function hit(x, z, w, d, id = "", lo = 0, hi = 3) {
  obstacles.push({ x: ox + x, z: z * sd, w: w / 2, d: d / 2, id, lo, hi });
}
