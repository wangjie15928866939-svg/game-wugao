"use strict";
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(20261220);
const R = () => rnd();
const RS = (a, b) => a + (b - a) * rnd();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Canvas 工具 ----------
function cnv(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}
let ANISO = 4;
function toTex(c, repX, repY) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repX || repY) t.repeat.set(repX || 1, repY || 1);
  t.anisotropy = ANISO;
  t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}
const HEI = '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
const KAI = '"STKaiti","KaiTi","Kaiti SC","Microsoft YaHei",serif';
function blackboardTexture() {
  const W = 900,
    Hh = 590,
    [c, g] = cnv(W, Hh);
  g.fillStyle = "#1c2a25";
  g.fillRect(0, 0, W, Hh);
  // 粉笔擦痕
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = "rgba(214,224,214," + (0.02 + R() * 0.05).toFixed(3) + ")";
    g.lineWidth = RS(4, 16);
    const x = R() * W,
      y = R() * Hh,
      l = RS(40, 200);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l, y + RS(-14, 14));
    g.stroke();
  }
  g.fillStyle = "#e8e6d8";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 56px " + KAI;
  g.fillText("寝 室 规 则", W / 2, 62);
  g.strokeStyle = "rgba(232,230,216,0.7)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(W / 2 - 150, 98);
  g.lineTo(W / 2 + 150, 98);
  g.stroke();
  const items = [
    "一、早上 7:05 必须离开寝室，违者扣两分。",
    "二、只有晚上 21:45 才允许回到寝室，其余时间进入寝室需要老师的假条。",
    "三、晚上 11 点熄灯，熄灯后不允许在寝室里说话和走动，未在床上者扣两分。",
    "四、高三生可以在熄灯后于自习室学习，结束后必须 2 分钟内返回自己寝室。",
  ];
  g.textAlign = "left";
  g.font = "30px " + KAI;
  let y = 150;
  const wrap = (txt, x, y0, maxW, lh) => {
    let line = "",
      yy = y0;
    for (const ch of txt) {
      if (g.measureText(line + ch).width > maxW) {
        g.fillText(line, x, yy);
        yy += lh;
        line = ch;
      } else line += ch;
    }
    if (line) {
      g.fillText(line, x, yy);
      yy += lh;
    }
    return yy;
  };
  for (const it of items) {
    y = wrap(it, 52, y, W - 104, 42) + 16;
  }
  // 右下角粉笔灰
  const rg = g.createRadialGradient(W * 0.9, Hh * 0.94, 0, W * 0.9, Hh * 0.94, 150);
  rg.addColorStop(0, "rgba(220,224,214,0.16)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, Hh);
  return toTex(c);
}

function posterCountdown() {
  const W = 256,
    Hh = 176,
    [c, g] = cnv(W, Hh);
  g.fillStyle = "#e9e2cf";
  g.fillRect(0, 0, W, Hh);
  g.fillStyle = "#a5261f";
  g.fillRect(0, 0, W, 34);
  g.fillStyle = "#f3ead8";
  g.font = "bold 20px " + HEI;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("高 考 倒 计 时", W / 2, 18);
  g.fillStyle = "#28251f";
  g.font = "bold 22px " + HEI;
  g.fillText("距离高考还有", W / 2, 62);
  g.fillStyle = "#b3261e";
  g.font = 'bold 68px "Arial Black",sans-serif';
  g.fillText("170", W / 2 - 12, 114);
  g.fillStyle = "#28251f";
  g.font = "bold 24px " + HEI;
  g.fillText("天", W / 2 + 66, 124);
  g.fillStyle = "rgba(60,50,40,0.14)";
  g.fillRect(0, Hh - 16, W, 16);
  return toTex(c);
}

function posterTimetable() {
  const W = 256,
    Hh = 320,
    [c, g] = cnv(W, Hh);
  g.fillStyle = "#e6e3d6";
  g.fillRect(0, 0, W, Hh);
  g.fillStyle = "#2c3b3a";
  g.fillRect(0, 0, W, 34);
  g.fillStyle = "#eef0e8";
  g.font = "bold 19px " + HEI;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("高三（1）班 课程表", W / 2, 18);
  const subs = ["语文", "数学", "英语", "物理", "化学", "生物", "数学", "英语"];
  g.strokeStyle = "#59615c";
  g.lineWidth = 1;
  g.font = "14px " + HEI;
  g.fillStyle = "#2e312e";
  const cols = 6,
    rows = 7,
    x0 = 12,
    y0 = 46,
    cw = (W - 24) / cols,
    rh = (Hh - 58) / rows;
  for (let r = 0; r <= rows; r++) {
    g.beginPath();
    g.moveTo(x0, y0 + r * rh);
    g.lineTo(x0 + cols * cw, y0 + r * rh);
    g.stroke();
  }
  for (let k = 0; k <= cols; k++) {
    g.beginPath();
    g.moveTo(x0 + k * cw, y0);
    g.lineTo(x0 + k * cw, y0 + rows * rh);
    g.stroke();
  }
  const days = ["", "一", "二", "三", "四", "五"];
  const grid = [
    ["", "一", "二", "三", "四", "五"],
    ["早读", "英语", "语文", "英语", "语文", "英语"],
    ["上午", "数学", "英语", "语文", "数学", "物理"],
    ["", "语文", "数学", "物理", "英语", "化学"],
    ["下午", "物理", "化学", "数学", "生物", "自习"],
    ["", "化学", "物理", "生物", "语文", "班会"],
    ["晚自习", "数学", "英语", "物理", "化学", "数学"],
  ];
  grid.forEach((row, r) =>
    row.forEach((t, k) => {
      g.fillText(t, x0 + k * cw + cw / 2, y0 + r * rh + rh / 2 + 1);
    }),
  );
  return toTex(c);
}

function posterAward() {
  const W = 256,
    Hh = 180,
    [c, g] = cnv(W, Hh);
  g.fillStyle = "#d9c489";
  g.fillRect(0, 0, W, Hh);
  g.strokeStyle = "#8f2a22";
  g.lineWidth = 5;
  g.strokeRect(8, 8, W - 16, Hh - 16);
  g.fillStyle = "#8f2a22";
  g.font = "bold 40px " + KAI;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("奖  状", W / 2, 44);
  g.fillStyle = "#3a2c20";
  g.font = "18px " + KAI;
  g.fillText("高三（1）班 105 寝室：", W / 2, 86);
  g.fillText("在文明寝室评比中表现突出，", W / 2, 112);
  g.fillText("特发此状，以资鼓励。", W / 2, 136);
  return toTex(c);
}

function calendarTexture() {
  const W = 256,
    Hh = 300,
    [c, g] = cnv(W, Hh);
  g.fillStyle = "#e8e4d8";
  g.fillRect(0, 0, W, Hh);
  g.fillStyle = "#8f2a22";
  g.fillRect(0, 0, W, 56);
  g.fillStyle = "#f4eddb";
  g.font = "bold 28px " + HEI;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("2008 年 12 月", W / 2, 29);
  g.fillStyle = "#b02a22";
  g.font = 'bold 92px "Arial Black",sans-serif';
  g.fillText("19", W / 2, 136);
  g.fillStyle = "#222";
  g.font = "bold 20px " + HEI;
  g.fillText("距高考还有 170 天", W / 2, 208);
  g.font = "15px " + HEI;
  g.fillStyle = "#555";
  g.fillText("武侯高级中学 · 高三年级组", W / 2, 242);
  g.strokeStyle = "#9a9a9a";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(20, 262);
  g.lineTo(W - 20, 262);
  g.stroke();
  g.font = "13px " + HEI;
  g.fillText("今日值班：宿管办", W / 2, 280);
  return toTex(c);
}
