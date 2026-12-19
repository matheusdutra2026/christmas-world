import { names } from "./data.js";
export const initial = () => ({
  type: 0,
  lights: 0,
  ribbon: 1,
  star: 0,
  lit: false,
  items: [
    [0, 143, 145],
    [1, 207, 189],
    [2, 108, 250],
    [3, 222, 282],
    [0, 158, 312],
    [4, 182, 225],
  ],
});
const colors = [
  "#ee394a",
  "#ffc556",
  "#5ebaff",
  "#fff5d5",
  "#e33451",
  "#c3f6ff",
  "#ffdc84",
  "#88ffff",
  "#fff1a2",
  "#ffa2bd",
  "#fca52e",
  "#90ffd6",
  "#ffac33",
  "#ffeb99",
  "#ed4057",
  "#82dfa9",
  "#aaeaff",
  "#77abff",
  "#ff858a",
];
const symbols = [
  "",
  "",
  "",
  "",
  "♥",
  "❄",
  "☾",
  "❖",
  "★",
  "✿",
  "♟",
  "♦",
  "☀",
  "✦",
  "⋈",
  "♠",
  "♦",
  "❅",
  "✧",
];
export function ornament(c, id, x, y, r = 15) {
  c.save();
  c.translate(x, y);
  c.fillStyle = "#ffcf71";
  c.fillRect(-3, -r - 3, 6, 6);
  c.shadowColor = "#061426";
  c.shadowBlur = 6;
  if (symbols[id]) {
    c.fillStyle = colors[id];
    c.font = "bold " + r * 2.15 + 'px "Segoe UI Symbol",sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (id === 18) {
      c.shadowColor = "#ffd579";
      c.shadowBlur = 24;
      c.fillStyle = "#ffdc79";
      c.fillRect(-9, -8, 18, 19);
      c.strokeStyle = "#922b34";
      c.lineWidth = 3;
      c.strokeRect(-9, -8, 18, 19);
      c.fillStyle = "#d43a38";
      c.beginPath();
      c.moveTo(-14, -8);
      c.lineTo(0, -17);
      c.lineTo(14, -8);
      c.fill();
      c.fillRect(-13, 11, 26, 4);
      dot(c, 0, 1, 5, "#fffbd6");
    } else if (id === 10) {
      c.beginPath();
      c.moveTo(-r, r * 0.6);
      c.bezierCurveTo(-r * 0.5, 0, -r, -r, 0, -r);
      c.bezierCurveTo(r, -r, r * 0.5, 0, r, r * 0.6);
      c.fill();
      dot(c, 0, r * 0.8, 3, "#ffd679");
    } else c.fillText(symbols[id], 0, 1);
  } else {
    let g = c.createRadialGradient(-5, -6, 1, 0, 0, r);
    g.addColorStop(0, "white");
    g.addColorStop(0.32, colors[id]);
    g.addColorStop(1, ["#88082a", "#a54209", "#133082", "#ad8050"][id]);
    dot(c, 0, 0, r, g);
  }
  c.restore();
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function swatch(id) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  ornament(c, id, 20, 21, 13);
  canvas.title = names[id];
  return canvas;
}
export function paint(canvas, t, selected = -1, cursor = null) {
  const c = canvas.getContext("2d");
  c.save();
  const scale = canvas.height / 400,
    width = canvas.width / scale,
    left = (360 - width) / 2;
  c.scale(scale, scale);
  c.translate(-left, 0);
  let seed = 42;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bg = c.createLinearGradient(0, 0, 0, 400);
  bg.addColorStop(0, "#071730");
  bg.addColorStop(1, "#39628a");
  c.fillStyle = bg;
  c.fillRect(left, 0, width, 400);
  for (let i = 0; i < 200; i++)
    dot(c, left + width * rand(), 400 * rand(), rand() * 1.5, "#fff9");
  dot(c, 165, 1305, 950, "#c2def1");
  dot(c, 270, 1364, 1000, "#f6f9ff");
  c.fillStyle = "#713d29";
  c.fillRect(165, 308, 30, 67);
  const palette = [
    ["#042b2a", "#095049", "#19715a", "#469778"],
    ["#133449", "#195569", "#508499", "#bfdde3"],
    ["#092320", "#16442c", "#598340", "#aec572"],
  ][t.type];
  // Camadas de galhos com agulhas determinísticas
  for (let i = 7; i >= 0; i--) {
    const w = (36 + i * 17) * (t.type === 2 ? 0.91 : 1),
      y = 48 + i * 33;
    for (let j = 0; j < 65; j++) {
      const a = (j % 2 ? 1 : -1) * (1 - j / 65),
        x = 180 + w * a,
        end = y + 64 + rand() * 12 - 14 * Math.abs(a);
      c.strokeStyle = palette[j % 2];
      c.lineWidth = 9;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(180, y - 5);
      c.lineTo(x, end);
      c.stroke();
      for (let k = 0; k < 22; k++) {
        let p = rand(),
          xx = 180 + (x - 180) * p,
          yy = y + (end - y) * p;
        c.strokeStyle = palette[Math.floor(rand() * 4)];
        c.lineWidth = 1 + rand() * 2;
        c.beginPath();
        c.moveTo(xx, yy);
        c.lineTo(xx + (rand() - 0.5) * 17 + a * 9, yy + rand() * 13);
        c.stroke();
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    let w = 36 + 24 * j,
      y = 96 + 50 * j;
    for (let x = -w; x <= w; x += 2) {
      const h = y + 17 * Math.cos((x / w) * 4 + j);
      if (t.ribbon)
        dot(c, 180 + x, h, 3, t.ribbon === 1 ? "#bd2439" : "#f8cd74");
      if ((x + w) % 14 === 0 && t.lights !== 2 && t.lit) {
        c.shadowColor = "#ffbb38";
        c.shadowBlur = 28;
        dot(
          c,
          180 + x,
          y + 18 - 13 * Math.cos((x / w) * 5),
          4,
          t.lights ? colors[((x + w) / 14) % 4] : "#fff6ac",
        );
        c.shadowBlur = 0;
      }
    }
  }
  c.shadowColor = "#ffbf42";
  c.shadowBlur = t.lit ? 55 : 16;
  c.fillStyle = ["#ffda71", "#fff", "#ff9e65"][t.star];
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 12 : 29;
    c.lineTo(180 + Math.sin(a) * r, 37 - Math.cos(a) * r);
  }
  c.fill();
  c.shadowBlur = 0;
  t.items.forEach(([id, x, y], i) => {
    ornament(c, id, x, y);
    if (i === selected) {
      c.strokeStyle = "white";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, 20, 0, 7);
      c.stroke();
    }
  });
  if (cursor) {
    c.strokeStyle = "#fff";
    c.strokeRect(cursor[0] - 10, cursor[1] - 10, 20, 20);
  }
  c.restore();
}
