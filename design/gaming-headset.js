#!/usr/bin/env node
// Draws Chip's gaming headset for game mode (pack.json sprites.gamingHeadset) and its mic boom (sprites.micBoom).
//   node design/gaming-headset.js                 prints both
//   node design/gaming-headset.js --write         writes both sprites into phone/www/pack.json
//   node design/gaming-headset.js --skin <file>   writes a throwaway chip-skin/1 skin that wears the headset in its
//                                                 headphones slot, for `node laptop/skin.js check <file>`; add --with-mic
//                                                 to draw the boom into it too (preview only: it breaks the symmetry rule)
// Same method and geometry as design/headphones.js (read its notes): X, Y = px from the head's centre, the right half
// mirrored with both(), so the headset is left-right symmetric and column X = 0 holds only the band.
// Gaming style: a thick gunmetal band with an accent LED stripe over a black suspension strap, angular (chamfered)
// cups with an accent LED hexagon, black mesh cushions. The mic boom is its own small sprite, because the headset
// must stay symmetric (the ear-cup gap setting repeats or cuts its middle column); its anchor is the pivot on the
// cup, placed at MIC_PIVOT from the head's centre (moved out with the ear-cup gap).
// Palette (8 keys, 3 tones a material): O outline pupil (near black); gunmetal s lidBottom / S lid / h lidEdgeDark;
// m metal lidEdge; LED a main + A hi glint; c strap and cushions keyGap (dark grey: still visible on the black screen).
const fs = require("fs"), path = require("path");

const KEYS = { O: "pupil", s: "lidBottom", S: "lid", h: "lidEdgeDark", m: "lidEdge", a: "main", A: "hi", c: "keyGap" };

// ---------------------------------------------------------------- the headset
const CX = 63, TOP = 43, BOTTOM = 10;     // anchor = the head's centre; rows run from y = -43 to +10
const W = 2 * CX + 1, H = TOP + BOTTOM + 1;
const g = Array.from({ length: H }, () => Array(W).fill("."));
const put = (X, Y, c) => { const x = CX + X, y = TOP + Y; if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
const at = (X, Y) => (g[TOP + Y] || [])[CX + X];
const both = (X, Y, c) => { put(-X, Y, c); put(X, Y, c); };   // X >= 0, mirrored to the left

// band, 7 px thick on top: O outline, h sheen (top only), S gunmetal, a a 2-px LED stripe, S, s shadow, O
const YC = -8, OUT = [64, 35.5], IN = [58.5, 28.5];
const ell = (X, Y, [a, b]) => Math.hypot(X / a, (Y - YC) / b);
const depth = (X, Y) => { const o = ell(X, Y, OUT), i = ell(X, Y, IN); return (1 - o) / ((1 - o) + (i - 1)); };  // 0 outer .. 1 inner
const BAND_END = -20;
for (let Y = -TOP; Y <= BAND_END; Y++) for (let X = 0; X <= CX; X++) {
  if (ell(X, Y, OUT) > 1 || ell(X, Y, IN) < 1) continue;
  const d = depth(X, Y);
  both(X, Y, d < 0.14 || d > 0.86 ? "O" : d < 0.3 ? (Y < -28 ? "h" : "S") : d < 0.6 && Y < -24 ? "a" : d > 0.72 ? "s" : "S");
}

// suspension strap under the band: c fill, O outline (bottom and end column), s stitches
const PAD = [53.5, 24.5];
for (let Y = -TOP; Y <= -24; Y++) for (let X = 0; X <= 34; X++) {
  if (at(X, Y) !== "." || ell(X, Y, IN) >= 1 || ell(X, Y, PAD) < 1) continue;
  const edge = X === 34 || ell(X, Y + 1, PAD) < 1 && ell(X, Y, PAD) < 1.04;
  const mid = Math.abs(ell(X, Y, [56, 26.5]) - 1) < 0.022;
  both(X, Y, edge ? "O" : mid && X % 4 === 2 ? "s" : "c");
}
for (let Y = -TOP; Y <= -24; Y++) if (at(34, Y) === "c") both(34, Y, "O");

// sliders: metal bars from the band's ends to the yokes, notched every other pixel
for (let Y = BAND_END - 1; Y <= -15; Y++) for (let X = 57; X <= 60; X++) {
  if (at(X, Y) && at(X, Y) !== "." && at(X, Y) !== "O") continue;
  both(X, Y, X === 57 || X === 60 ? "O" : Y % 2 ? "m" : "h");
}
for (let X = 55; X <= 62; X++) { both(X, -14, X === 55 || X === 62 ? "O" : "m"); both(X, -13, X === 55 || X === 62 ? "O" : "h"); }

// ear cups: chamfered boxes (45-degree corners) for the angular gaming look
const CUP_T = -12, CUP_B = 10;
const inCham = (X, Y, x0, x1, t, b, ch) => {
  if (X < x0 || X > x1 || Y < t || Y > b) return false;
  const dx = Math.max(x0 + ch - X, X - (x1 - ch), 0), dy = Math.max(t + ch - Y, Y - (b - ch), 0);
  return dx + dy <= ch;
};
const edgeOf = (f, X, Y) => !f(X - 1, Y) || !f(X + 1, Y) || !f(X, Y - 1) || !f(X, Y + 1);
const cushion = (X, Y) => inCham(X, Y, 51, 56, CUP_T + 2, CUP_B - 2, 2);
for (let X = 51; X <= 56; X++) for (let Y = CUP_T; Y <= CUP_B; Y++) {   // mesh cushion against the face, with a crease
  if (!cushion(X, Y)) continue;
  both(X, Y, edgeOf(cushion, X, Y) ? "O" : X === 53 && Y > CUP_T + 4 && Y < CUP_B - 4 ? "s" : "c");
}
const shell = (X, Y) => inCham(X, Y, 55, 63, CUP_T, CUP_B, 3);
for (let X = 55; X <= 63; X++) for (let Y = CUP_T; Y <= CUP_B; Y++) {   // gunmetal shell: shadow on the face side and bottom, sheen outside
  if (!shell(X, Y)) continue;
  let c = edgeOf(shell, X, Y) ? "O" : "S";
  if (c === "S" && (X === 56 || Y >= CUP_B - 2)) c = "s";
  else if (c === "S" && X === 62 && Y < CUP_B - 4) c = "h";
  both(X, Y, c);
}
// LED hexagon on the cup, 5 x 7, with a 2-px glint
const BX = 59, BY = -2;
for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
  if (Math.abs(dy) === 3 && Math.abs(dx) > 1 || Math.abs(dy) === 2 && Math.abs(dx) > 2) continue;
  both(BX + dx, BY + dy, "a");
}
both(BX - 1, BY - 2, "A"); both(BX - 1, BY - 1, "A");

const headset = { keys: KEYS, anchor: [CX, TOP], glow: 0.3, frames: { on: g.map((r) => r.join("")) } };

// ---------------------------------------------------------------- the mic boom (Chip's left = the screen's right, X > 0)
// From a hinge under the cup, down the cup's side, then curving in toward the mouth; a foam capsule with an LED tip.
// It stays below the eyes (y > 16 wherever x < 54) and right of the mouth (x > 14).
const MIC_PIVOT = [58, 11];                 // the hinge, in px from the head's centre (at ear-cup gap 0)
const PATH = [[58, 11], [58, 17], [55, 21], [49, 24], [30, 25]];
const CAP = [24, 25], CAP_R = [5, 3.2];
const X0 = 17, X1 = 61, Y0 = 8, Y1 = 28;
const mw = X1 - X0 + 1, mh = Y1 - Y0 + 1;
const mg = Array.from({ length: mh }, () => Array(mw).fill("."));
const mput = (X, Y, c) => { if (X >= X0 && X <= X1 && Y >= Y0 && Y <= Y1) mg[Y - Y0][X - X0] = c; };
const segDist = (px, py, [ax, ay], [bx, by]) => {
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(px - ax - t * vx, py - ay - t * vy);
};
const pathDist = (X, Y) => Math.min(...PATH.slice(1).map((p, i) => segDist(X, Y, PATH[i], p)));
const boom = (X, Y) => pathDist(X, Y) <= 1.0;
const capsule = (X, Y) => Math.hypot((X - CAP[0]) / CAP_R[0], (Y - CAP[1]) / CAP_R[1]) <= 1;
const hinge = (X, Y) => Math.hypot(X - MIC_PIVOT[0], Y - MIC_PIVOT[1]) <= 2.3;
for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
  if (capsule(X, Y)) mput(X, Y, edgeOf(capsule, X, Y) ? "O" : X <= CAP[0] - 3 ? "a" : X <= CAP[0] - 2 ? "O" : Y < CAP[1] - 1 ? "s" : "c");
  else if (hinge(X, Y)) mput(X, Y, edgeOf(hinge, X, Y) ? "O" : Y < MIC_PIVOT[1] ? "m" : "h");
  else if (boom(X, Y)) mput(X, Y, !boom(X, Y - 1) ? "h" : !boom(X, Y + 1) ? "s" : "S");
  else if (pathDist(X, Y) <= 2.0) mput(X, Y, "O");
}
const mic = { keys: KEYS, anchor: [MIC_PIVOT[0] - X0, MIC_PIVOT[1] - Y0], glow: 0.2, frames: { on: mg.map((r) => r.join("")) } };

// ---------------------------------------------------------------- output
function withMic() {   // the headset with the boom drawn over it at gap 0, for a preview
  const rows = headset.frames.on.map((r) => r.split(""));
  mic.frames.on.forEach((r, y) => r.split("").forEach((c, x) => {
    const gx = CX + X0 + x, gy = TOP + Y0 + y;
    if (c === "." ) return;
    while (gy >= rows.length) rows.push(Array(W).fill("."));
    rows[gy][gx] = c;
  }));
  return { ...headset, frames: { on: rows.map((r) => r.join("")) } };
}
function prettyPack(pack) {   // the pack's own layout (merge_pack.js's pretty printer: sprite rows one per line)
  const src = fs.readFileSync(path.join(__dirname, "..", "laptop", "merge_pack.js"), "utf8");
  const body = src.slice(src.indexOf("function pretty("), src.indexOf("\n}\n", src.indexOf("function pretty(")) + 3);
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  return new Function("isObj", body + "; return pretty;")(isObj)(pack);
}
const argv = process.argv.slice(2);
if (argv.includes("--write")) {
  const file = path.join(__dirname, "..", "phone", "www", "pack.json"), pack = JSON.parse(fs.readFileSync(file, "utf8"));
  pack.sprites.gamingHeadset = headset;
  pack.sprites.micBoom = mic;
  const hp = pack.rig.findIndex((l) => l.id === "headphones");   // the headset replaces the headphones in game mode
  if (hp < 0) throw new Error("no headphones layer in the rig");
  pack.rig[hp].when = "music|game";
  // no rig layer of its own: player.js draws the boom inside the headphones layer (MIC_AT), so it adds no moving layer
  pack.rig = pack.rig.filter((l) => l.id !== "micBoom");
  fs.writeFileSync(file, prettyPack(pack));
  console.log("wrote", path.relative(process.cwd(), file), `gamingHeadset ${W}x${H}, micBoom ${mw}x${mh}`);
} else if (argv.includes("--skin")) {
  const out = argv[argv.indexOf("--skin") + 1];
  const eye = Array.from({ length: 14 }, () => "#".repeat(12));
  const skin = {
    format: "chip-skin/1", id: "test-gaming-headset", name: "Headset test", accent: "#2ee6f2", colors: {},
    sprites: {
      eyeL: { keys: { "#": "main" }, anchor: [6, 7], frames: { open: eye, half: [...Array(6).fill(".".repeat(12)), ...eye.slice(6)],
        shut: eye.map((r, i) => (i === 6 || i === 7 ? r : ".".repeat(12))) } },
      eyeR: { mirror: "eyeL" },
      pupil: { keys: { o: "pupil" }, anchor: [3, 3], frames: { S: ["......", "......", "..oo..", "..oo..", "......", "......"],
        M: ["......", ".oooo.", ".oooo.", ".oooo.", ".oooo.", "......"], L: Array(6).fill("oooooo") } },
      gamingHeadset: argv.includes("--with-mic") ? withMic() : headset,
    },
    eyes: { label: "Test", sprites: { eyeL: "eyeL", eyeR: "eyeR", pupilL: "pupil", pupilR: "pupil" }, shift: [2, 1], converge: 1,
      pupils: ["S", "M", "L"], pupilDefault: "M",
      frames: { open: { pupil: "auto", box: [4, 4, 7, 9] }, half: { pupil: "auto", box: [4, 9, 7, 10] }, shut: { pupil: null, shift: [5, 3] } } },
    headphones: "gamingHeadset",
  };
  fs.writeFileSync(out, JSON.stringify(skin));
  console.log("wrote", out);
} else console.log(headset.frames.on.join("\n") + "\n\nmicBoom (anchor " + mic.anchor + "):\n" + mic.frames.on.join("\n"));
