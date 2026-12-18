// Gera os sprites pixel art (SVG, grade 32x32, fundo transparente) dos personagens, em public/personagens.
// Feitos à mão em código a partir das imagens de referência: o Gemini de imagem estava sem cota (plano gratuito).
// Uso: node scripts/gerar-sprites.mjs
import fs from "node:fs";

const N = 32;
const OUT = "#2a2140";
const mk = () => Array.from({ length: N }, () => Array(N).fill(null));
const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

function painter(g) {
  const px = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (inb(x, y)) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { x = Math.floor(x); y = Math.floor(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const ell = (cx, cy, rx, ry, c, clip) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && (!clip || clip(x, y))) px(x, y, c);
    }
  };
  const glyph = (x, y, rows, c) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === "x") px(x + i, y + j, c); }));
  return { px, rect, ell, glyph };
}

const Z = ["xxx", "..x", ".x.", "x..", "xxx"];
const Z2 = ["xx", ".x", "xx"];
const SPARK = [".x.", "xxx", ".x."];

function extras(p, pose) {
  if (pose === "dormindo") { p.glyph(26, 4, Z, "#e9e2ff"); p.glyph(29, 0, Z2, "#e9e2ff"); }
  if (pose === "acordado") { p.glyph(2, 5, SPARK, "#ffd95a"); p.glyph(28, 9, SPARK, "#ffd95a"); p.glyph(3, 17, [".x.", "xxx", ".x."], "#fff1a8"); }
}

const CHARS = {
  louva(p, pose) {
    const G = "#78c46a", GD = "#4f9a4d", SH = "#383848", SH2 = "#4a4a5c";
    p.ell(16, 33, 11.5, 11, SH, (x, y) => y >= 22 && y < N);
    p.rect(12, 24, 8, 2, SH2);
    p.rect(14, 19, 4, 4, GD);
    for (let y = 6; y <= 19; y++) { const hw = Math.round(8.5 - (y - 6) * 0.5); p.rect(16 - hw, y, hw * 2, 1, G); }
    p.rect(9, 8, 1, 3, GD); p.rect(22, 8, 1, 3, GD);
    for (let k = 0; k < 6; k++) { p.px(12 - k, 5 - k, G); p.px(19 + k, 5 - k, G); }
    p.rect(6, 0, 2, 1, G); p.rect(24, 0, 2, 1, G);
    const eye = (cx) => {
      if (pose === "dormindo") { p.rect(cx - 3, 10, 6, 1, "#1b1b26"); p.rect(cx - 2, 11, 4, 1, GD); return; }
      p.ell(cx, 10, 3.4, 2.8, "#14141c");
      p.px(cx - 1, 9, "#fff"); if (pose === "acordado") p.px(cx + 1, 11, "#9fd8ff");
    };
    eye(11.5); eye(20.5);
    if (pose === "acordado") { p.rect(15, 15, 2, 2, "#2a1020"); p.px(15, 16, "#e8788a"); } else p.rect(15, 15, 2, 1, "#2a3a2a");
    p.px(14, 14, GD); p.px(17, 14, GD);
  },
  sapo(p, pose) {
    const G = "#7bb86a", GD = "#4f8f4f", BELLY = "#bfe3a0", TUX = "#26263a";
    p.ell(16, 33.5, 12, 11.5, TUX, (x, y) => y >= 23 && y < N);
    p.glyph(13, 23, ["xxxxxx", ".xxxx.", ".xxxx.", "..xx..", "..xx..", "..xx.."].concat(["...x..", "...x.."]), "#f4f4f8");
    p.rect(13, 22, 3, 3, "#d65a6e"); p.rect(16, 22, 3, 3, "#d65a6e"); p.rect(15, 22, 2, 3, "#a8374c");
    p.rect(12, 22, 1, 3, "#d65a6e"); p.rect(19, 22, 1, 3, "#d65a6e");
    p.ell(16, 14.5, 10.5, 7.5, G);
    p.ell(16, 18, 6.5, 3, BELLY, (x, y) => y >= 17);
    p.ell(10.5, 7.5, 3.6, 3.4, G); p.ell(21.5, 7.5, 3.6, 3.4, G);
    const eye = (cx) => {
      if (pose === "dormindo") { p.rect(cx - 2, 8, 5, 1, "#1b1b26"); return; }
      p.ell(cx, 7.5, 2.4, 2.4, "#fff"); p.rect(cx - 1, 7, 2, 2, "#14141c"); p.px(cx - 1, 6, "#fff");
    };
    eye(10.5); eye(21.5);
    p.px(14, 13, GD); p.px(18, 13, GD);
    if (pose === "acordado") { p.rect(10, 16, 12, 3, "#3a1a26"); p.rect(14, 18, 4, 1, "#e8788a"); }
    else { p.rect(9, 17, 14, 1, "#2f4a35"); p.px(8, 16, "#2f4a35"); p.px(23, 16, "#2f4a35"); }
  },
  lagarto(p, pose) {
    const T = "#55aaa6", TD = "#3b807f", NAVY = "#2f3b63", SK = "#14141c";
    p.ell(16, 33.5, 11.5, 11.5, NAVY, (x, y) => y >= 22 && y < N);
    p.glyph(13, 22, ["xxxxxx", ".xxxx.", "..xx..", "..xx.."], "#f0f0f6");
    p.rect(15, 24, 2, 7, "#c9663a"); p.rect(15, 22, 2, 2, "#a64d29");
    p.rect(14, 19, 4, 4, TD);
    p.ell(16, 12.5, 8, 8, T);
    p.rect(10, 18, 12, 1, T);
    [[11, 4], [16, 3], [21, 4]].forEach(([x, y]) => { p.rect(x - 1, y, 3, 2, TD); p.px(x, y - 1, TD); });
    p.px(11, 6, TD); p.px(21, 6, TD);
    p.rect(8, 9, 7, 4, SK); p.rect(17, 9, 7, 4, SK); p.rect(15, 9, 2, 1, SK); p.rect(7, 9, 1, 1, SK); p.rect(24, 9, 1, 1, SK);
    if (pose === "dormindo") { p.rect(9, 11, 5, 1, "#3d3d52"); p.rect(18, 11, 5, 1, "#3d3d52"); }
    else { p.px(9, 10, "#7a8bb0"); p.px(10, 10, "#7a8bb0"); p.px(18, 10, "#7a8bb0"); p.px(19, 10, "#7a8bb0"); if (pose === "acordado") { p.px(11, 9, "#fff"); p.px(21, 9, "#fff"); } }
    p.px(14, 15, TD); p.px(17, 15, TD);
    if (pose === "acordado") { p.rect(12, 17, 8, 2, "#3a1a26"); p.px(13, 17, "#fff"); p.px(18, 17, "#fff"); }
    else { p.rect(12, 17, 8, 1, "#2a4a4a"); p.px(11, 16, "#2a4a4a"); p.px(20, 16, "#2a4a4a"); }
  },
  tartaruga(p, pose) {
    const O = "#9cab63", OD = "#738246", SHELL = "#4f7f4a", SHL = "#6fa066", CL = "#30303f", BR = "#6b4a2f";
    p.ell(16, 28, 14.5, 10, SHELL, (x, y) => y >= 19);
    [[5, 24], [10, 21], [22, 21], [27, 24]].forEach(([x, y]) => { p.rect(x, y, 3, 2, SHL); });
    p.ell(16, 33.5, 10.5, 11.5, CL, (x, y) => y >= 23 && y < N);
    p.rect(13, 22, 6, 3, OD);
    p.ell(16, 12.5, 7.5, 7.5, O);
    p.rect(9, 7, 14, 1, O); p.rect(9, 8, 1, 1, OD); p.rect(22, 8, 1, 1, OD);
    const eye = (cx) => {
      if (pose === "dormindo") { p.rect(cx - 1, 11, 3, 1, "#1b1b26"); return; }
      p.rect(cx - 1, 10, 3, 3, "#14141c"); p.px(cx - 1, 10, "#fff");
    };
    eye(12.5); eye(19.5);
    p.rect(11, 9, 4, 1, BR); p.rect(18, 9, 4, 1, BR);
    p.ell(16, 17, 6.5, 5, BR, (x, y) => y >= 15);
    p.rect(11, 15, 10, 1, BR); p.rect(12, 21, 8, 1, BR);
    p.rect(13, 14, 6, 1, OD);
    if (pose === "acordado") { p.rect(14, 17, 4, 2, "#2a1010"); p.px(15, 18, "#e8788a"); }
    else p.rect(14, 18, 4, 1, "#3a2615");
  }
};

function outline(g) {
  const o = g.map(r => r.slice());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x]) {
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inb(x + dx, y + dy) && g[y + dy][x + dx] && g[y + dy][x + dx] !== "#e9e2ff" && g[y + dy][x + dx] !== "#ffd95a" && g[y + dy][x + dx] !== "#fff1a8")) o[y][x] = OUT;
  }
  return o;
}

function svg(g) {
  const rects = [];
  for (let y = 0; y < N; y++) {
    let x = 0;
    while (x < N) {
      const c = g[y][x];
      if (!c) { x++; continue; }
      let w = 1; while (x + w < N && g[y][x + w] === c) w++;
      rects.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`);
      x += w;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${rects.join("")}</svg>\n`;
}

fs.mkdirSync("public/personagens", { recursive: true });
for (const [id, draw] of Object.entries(CHARS)) for (const pose of ["idle", "dormindo", "acordado"]) {
  const g = mk(); const p = painter(g);
  draw(p, pose);
  const flat = outline(g); const pf = painter(flat);
  extras(pf, pose);
  fs.writeFileSync(`public/personagens/${id}-${pose}.svg`, svg(flat));
}
console.log("sprites gerados");
