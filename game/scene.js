// Twin Harbor Market — the illustrated harbor scene, drawn entirely in code.
// drawScene(ctx, theme, state, t): theme is "day" | "sunset" | "night", state maps each
// feature id (see levels.js) to variant 0 (original) or 1 (twin), t is seconds for the
// gentle water/lantern motion. Both panels call this with different states.

const THEMES = {
  day: {
    sky: ["#4db2f0", "#aee3ff", "#e8fbff"], sea: ["#17a2b8", "#0b6e8c"], hill: "#69b96f",
    hillFar: "#9ad29a", dock: "#a97c50", dockDark: "#8a6238", roof: "#e4572e",
    walls: ["#ffe8c9", "#ffd6a5", "#caffbf", "#ffc6ff"], window: "#2b5d7a", windowLit: "#ffd166",
    cloud: "#ffffff", silhouette: "#2b5d7a",
  },
  sunset: {
    sky: ["#5b4b8a", "#e56b6f", "#ffb36b"], sea: ["#355c7d", "#1d3557"], hill: "#5d7a5e",
    hillFar: "#8a7a8e", dock: "#8a5a44", dockDark: "#6e4634", roof: "#9d2c4a",
    walls: ["#f2c6a0", "#e8a87c", "#d9a05b", "#c97b84"], window: "#3a2b4a", windowLit: "#ffe29a",
    cloud: "#ffd9c0", silhouette: "#33244a",
  },
  night: {
    sky: ["#071633", "#12305e", "#1d4a7a"], sea: ["#0a2e4f", "#061e36"], hill: "#1d4038",
    hillFar: "#27555c", dock: "#5e4630", dockDark: "#46331f", roof: "#5e2b3a",
    walls: ["#33507a", "#2b4470", "#3a5a7a", "#463a6e"], window: "#16283f", windowLit: "#ffd166",
    cloud: "#33507a", silhouette: "#0d1f33",
  },
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 5, 19], [8, -11, 20], [-12, -8, 17]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, x - 44 * s, y - 2 * s, 90 * s, 20 * s, 10 * s); ctx.fill();
}

function drawBird(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3.4 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
}

function drawSunOrMoon(ctx, theme, variant) {
  const x = 88, y = 84;
  if (theme === "night") {
    circ(ctx, x, y, 40, "#f4f1de");
    circ(ctx, x - 14, y - 8, 7, "#ddd6b8"); circ(ctx, x + 12, y + 14, 5, "#ddd6b8");
    circ(ctx, x + 16, y - 16, 4, "#ddd6b8");
    ctx.strokeStyle = "rgba(244,241,222,.35)"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(x, y, 48, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  const core = theme === "sunset" ? "#ff9e4f" : "#ffd93d";
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = theme === "sunset" ? "rgba(255,140,66,.55)" : "rgba(255,217,61,.5)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    poly(ctx, [[46, -7], [66, 0], [46, 7]], ctx.fillStyle);
  }
  ctx.restore();
  circ(ctx, x, y, 42, core);
  circ(ctx, x, y, 42, null);
  ctx.strokeStyle = "#f4845f"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.stroke();
  if (variant === 1) {
    // sunglasses + grin
    rr(ctx, x - 34, y - 14, 30, 20, 8); ctx.fillStyle = "#173a5e"; ctx.fill();
    rr(ctx, x + 4, y - 14, 30, 20, 8); ctx.fill();
    line(ctx, x - 4, y - 8, x + 4, y - 8, "#173a5e", 5);
    line(ctx, x - 34, y - 10, x - 42, y - 14, "#173a5e", 4);
    line(ctx, x + 34, y - 10, x + 42, y - 14, "#173a5e", 4);
    ctx.strokeStyle = "#b3541e"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y + 8, 16, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    circ(ctx, x - 26, y + 14, 6, "rgba(244,132,95,.75)");
    circ(ctx, x + 26, y + 14, 6, "rgba(244,132,95,.75)");
  } else {
    circ(ctx, x - 14, y - 6, 4.5, "#7a4a12"); circ(ctx, x + 14, y - 6, 4.5, "#7a4a12");
    ctx.strokeStyle = "#b3541e"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y + 6, 14, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    circ(ctx, x - 26, y + 10, 6, "rgba(244,132,95,.6)");
    circ(ctx, x + 26, y + 10, 6, "rgba(244,132,95,.6)");
  }
}

function drawLighthouse(ctx, theme, variant) {
  const x = 522, base = 330, top = 168;
  poly(ctx, [[x - 52, base], [x + 58, base], [x + 30, base - 34], [x - 26, base - 34]],
    theme === "night" ? "#1d4038" : "#69b96f");
  const bandA = variant === 1 ? "#0a9396" : "#e63946";
  for (let i = 0; i < 4; i++) {
    const y0 = base - 30 - i * 30, w0 = 25 - i * 2.4, w1 = 25 - (i + 1) * 2.4;
    poly(ctx, [[x - w0, y0], [x + w0, y0], [x + w1, y0 - 30], [x - w1, y0 - 30]],
      i % 2 === 0 ? bandA : "#fff8e7");
  }
  rr(ctx, x - 19, top - 4, 38, 26, 4); ctx.fillStyle = "#173a5e"; ctx.fill();
  circ(ctx, x, top + 9, 9, "#ffe29a");
  if (theme !== "day") {
    const grad = ctx.createRadialGradient(x, top + 9, 4, x, top + 9, 90);
    grad.addColorStop(0, "rgba(255,226,154,.55)"); grad.addColorStop(1, "rgba(255,226,154,0)");
    circ(ctx, x, top + 9, 90, grad);
  }
  poly(ctx, [[x - 24, top - 4], [x + 24, top - 4], [x, top - 30]], "#e63946");
  rr(ctx, x - 7, base - 52, 14, 22, 6); ctx.fillStyle = "#173a5e"; ctx.fill();
}

function drawBuilding(ctx, pal, x, w, top, wall, seed, litWindows) {
  const base = 342;
  rr(ctx, x, top, w, base - top, 5); ctx.fillStyle = wall; ctx.fill();
  poly(ctx, [[x - 7, top + 4], [x + w + 7, top + 4], [x + w / 2, top - 34]], pal.roof);
  const rand = rng(seed);
  const cols = Math.max(2, Math.floor(w / 34));
  for (let rI = 0; rI < 3; rI++) {
    for (let cI = 0; cI < cols; cI++) {
      const wx = x + 12 + cI * ((w - 20) / cols), wy = top + 18 + rI * 38;
      if (wy + 24 > base - 8) continue;
      const lit = litWindows && rand() > 0.35;
      rr(ctx, wx, wy, 20, 24, 4);
      ctx.fillStyle = lit ? pal.windowLit : pal.window; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2; ctx.stroke();
      line(ctx, wx + 10, wy + 2, wx + 10, wy + 22, "rgba(255,255,255,.5)", 2);
    }
  }
}

function drawClockTower(ctx, pal, variant) {
  const x = 196, top = 138, base = 342;
  rr(ctx, x - 34, top + 44, 68, base - top - 44, 6); ctx.fillStyle = "#f7d6a0"; ctx.fill();
  poly(ctx, [[x - 42, top + 48], [x + 42, top + 48], [x, top - 6]], "#0a9396");
  circ(ctx, x, top + 44, 5, "#ffd166");
  circ(ctx, x, 182, 33, "#fff8e7");
  ctx.strokeStyle = "#173a5e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, 182, 33, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, x + Math.sin(a) * 26, 182 - Math.cos(a) * 26,
      x + Math.sin(a) * 30, 182 - Math.cos(a) * 30, "#173a5e", i % 3 === 0 ? 4 : 2);
  }
  const [hh, mm] = variant === 1 ? [4, 40] : [10, 10];
  const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2;
  const ma = mm / 60 * Math.PI * 2;
  line(ctx, x, 182, x + Math.sin(ha) * 17, 182 - Math.cos(ha) * 17, "#173a5e", 6);
  line(ctx, x, 182, x + Math.sin(ma) * 25, 182 - Math.cos(ma) * 25, "#e63946", 4);
  circ(ctx, x, 182, 4.5, "#173a5e");
  for (const wy of [238, 272]) {
    rr(ctx, x - 9, wy, 18, 24, 8); ctx.fillStyle = "#2b5d7a"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.stroke();
  }
  rr(ctx, x - 13, base - 46, 26, 46, 12); ctx.fillStyle = "#7a4a2b"; ctx.fill();
  circ(ctx, x + 7, base - 24, 3, "#ffd166");
  void pal;
}

const LANTERN_COLORS = ["#e63946", "#ffd166", "#2ec4b6", "#ff8fa3", "#f4845f", "#90e0a8", "#c77dff"];

function drawLanternString(ctx, theme, variant, t) {
  const x0 = 18, x1 = 594, yTop = 96, sag = 52;
  ctx.strokeStyle = theme === "night" ? "rgba(255,255,255,.55)" : "rgba(23,58,94,.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, x = x0 + (x1 - x0) * u;
    const y = yTop + Math.sin(u * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    if (variant === 1 && i === 3) continue; // the missing middle lantern
    const u = (i + 0.5) / 7;
    const x = x0 + (x1 - x0) * u;
    const y = yTop + Math.sin(u * Math.PI) * sag + Math.sin(t * 1.6 + i) * 1.6;
    line(ctx, x, y, x, y + 10, "rgba(23,58,94,.6)", 2);
    const color = LANTERN_COLORS[i];
    if (theme !== "day") {
      const grad = ctx.createRadialGradient(x, y + 26, 3, x, y + 26, 34);
      grad.addColorStop(0, "rgba(255,226,154,.5)"); grad.addColorStop(1, "rgba(255,226,154,0)");
      circ(ctx, x, y + 26, 34, grad);
    }
    ctx.beginPath(); ctx.ellipse(x, y + 26, 15, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.ellipse(x + dx * 0.55, y + 26, 6, 16, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rr(ctx, x - 7, y + 7, 14, 6, 2); ctx.fillStyle = "#7a4a2b"; ctx.fill();
    rr(ctx, x - 7, y + 40, 14, 6, 2); ctx.fill();
    line(ctx, x, y + 46, x, y + 56, color, 3);
  }
}

function drawAwning(ctx, cx, y, w, colorA) {
  const stripes = 7, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = cx - w / 2 + i * sw;
    ctx.fillStyle = i % 2 === 0 ? colorA : "#fff8e7";
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + sw, y); ctx.lineTo(x + sw + 5, y + 30);
    ctx.arc(x + sw / 2 + 2, y + 30, sw / 2, 0, Math.PI, false);
    ctx.lineTo(x - 5, y + 30);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, y, w, 4);
}

function drawFruitPile(ctx, cx, cy, color, leaf) {
  const rows = [[-34, 0], [-12, 0], [12, 0], [34, 0], [-23, -17], [0, -17], [23, -17], [-11, -33], [12, -33], [0, -48]];
  for (const [dx, dy] of rows) {
    circ(ctx, cx + dx, cy + dy, 13, color);
    circ(ctx, cx + dx - 4, cy + dy - 5, 4, "rgba(255,255,255,.45)");
    poly(ctx, [[cx + dx, cy + dy - 12], [cx + dx + 9, cy + dy - 19], [cx + dx + 3, cy + dy - 9]], leaf);
  }
}

function drawStall(ctx, pal, cx, awningColor, kind, state) {
  const topY = 348, counterY = 446;
  line(ctx, cx - 78, topY + 26, cx - 78, counterY + 26, "#7a4a2b", 7);
  line(ctx, cx + 78, topY + 26, cx + 78, counterY + 26, "#7a4a2b", 7);
  rr(ctx, cx - 84, topY + 30, 168, counterY - topY - 18, 8);
  ctx.fillStyle = "rgba(255,248,231,.92)"; ctx.fill();
  drawAwning(ctx, cx, topY, 188, awningColor);
  // goods
  if (kind === "fruit") {
    drawFruitPile(ctx, cx - 42, counterY - 6, "#e63946", "#2a9d4a");
    const twin = state.fruitColor === 1 && cx > 400;
    drawFruitPile(ctx, cx + 44, counterY - 6, twin ? "#8ac926" : "#ff9e2c", "#2a9d4a");
  } else if (kind === "fish") {
    for (let i = 0; i < 3; i++) {
      const fx = cx - 48 + i * 48, fy = counterY - 22 - (i % 2) * 8;
      ctx.beginPath(); ctx.ellipse(fx, fy, 24, 11, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = ["#4cc9f0", "#90e0a8", "#ffb3c1"][i]; ctx.fill();
      poly(ctx, [[fx - 22, fy], [fx - 36, fy - 12], [fx - 36, fy + 12]], "#2b7a9e");
      circ(ctx, fx + 14, fy - 3, 3.2, "#173a5e");
      ctx.strokeStyle = "rgba(23,58,94,.4)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fx + 4, fy, 8, -1.1, 1.1); ctx.stroke();
    }
  } else {
    // jars and bottles
    const jarColors = ["#c77dff", "#ff8fa3", "#ffd166", "#2ec4b6", "#f4845f"];
    jarColors.forEach((c, i) => {
      const jx = cx - 58 + i * 29;
      rr(ctx, jx - 11, counterY - 38, 22, 34, 7); ctx.fillStyle = c; ctx.fill();
      rr(ctx, jx - 7, counterY - 46, 14, 9, 3); ctx.fillStyle = "#7a4a2b"; ctx.fill();
      rr(ctx, jx - 7, counterY - 26, 5, 16, 2); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill();
    });
  }
  // counter
  rr(ctx, cx - 88, counterY, 176, 16, 5); ctx.fillStyle = pal.dockDark; ctx.fill();
  rr(ctx, cx - 88, counterY + 14, 176, 30, 5); ctx.fillStyle = pal.dock; ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) line(ctx, cx - 88 + i * 35, counterY + 16, cx - 88 + i * 35, counterY + 42, "rgba(0,0,0,.18)", 2);
  if (kind === "fish") {
    // price sign hanging on the counter front — the signNumber feature
    line(ctx, cx - 34, counterY + 2, cx - 34, counterY + 14, "#5e3d24", 3);
    line(ctx, cx + 34, counterY + 2, cx + 34, counterY + 14, "#5e3d24", 3);
    rr(ctx, cx - 56, counterY + 12, 112, 38, 9);
    ctx.fillStyle = "#173a5e"; ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = "#ffe29a";
    ctx.font = "900 27px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(state.signNumber === 1 ? "FISH 8" : "FISH 5", cx, counterY + 32);
  }
}

function drawCrate(ctx, x, y, s) {
  rr(ctx, x, y, s, s, 4); ctx.fillStyle = "#c98f4e"; ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3.5; ctx.stroke();
  line(ctx, x + 3, y + 3, x + s - 3, y + s - 3, "#8a5a2b", 3.5);
  line(ctx, x + s - 3, y + 3, x + 3, y + s - 3, "#8a5a2b", 3.5);
}

function drawCat(ctx, variant) {
  const x = 548, y = 486;
  const fur = variant === 1 ? "#8d99ae" : "#f4845f";
  const dark = variant === 1 ? "#5c677d" : "#c75b39";
  ctx.strokeStyle = fur; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 16, y - 6);
  ctx.quadraticCurveTo(x + 38, y - 16, x + 34, y - 44); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 35, y - 34); ctx.lineTo(x + 34, y - 44); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 16, 21, 19, 0, 0, Math.PI * 2); ctx.fillStyle = fur; ctx.fill();
  circ(ctx, x - 4, y - 42, 15, fur);
  poly(ctx, [[x - 17, y - 50], [x - 14, y - 66], [x - 4, y - 54]], fur);
  poly(ctx, [[x + 2, y - 54], [x + 9, y - 66], [x + 12, y - 49]], fur);
  poly(ctx, [[x - 14, y - 52], [x - 13, y - 61], [x - 7, y - 54]], "#ffb3c1");
  poly(ctx, [[x + 4, y - 54], [x + 8, y - 61], [x + 10, y - 52]], "#ffb3c1");
  circ(ctx, x - 9, y - 44, 2.6, "#173a5e"); circ(ctx, x + 2, y - 44, 2.6, "#173a5e");
  poly(ctx, [[x - 5, y - 38], [x - 1, y - 38], [x - 3, y - 34]], "#e63946");
  ctx.strokeStyle = dark; ctx.lineWidth = 3;
  for (const dx of [-12, -2, 8]) line(ctx, x + dx, y - 30, x + dx, y - 20, dark, 3.5);
  ctx.beginPath(); ctx.ellipse(x - 12, y + 1, 10, 5, 0, 0, Math.PI * 2); ctx.fillStyle = fur; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 8, y + 1, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBoat(ctx, cx, cy, scale, opts) {
  const bob = Math.sin(opts.t * 1.4 + cx) * 2.5;
  ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(scale, scale);
  // mast + sail
  line(ctx, 0, -6, 0, -118, "#7a4a2b", 6);
  poly(ctx, [[4, -114], [4, -18], [58, -18]], opts.sail);
  ctx.strokeStyle = "rgba(0,0,0,.14)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(4, -114); ctx.lineTo(4, -18); ctx.lineTo(58, -18); ctx.closePath(); ctx.stroke();
  poly(ctx, [[-4, -104], [-4, -18], [-42, -18]], opts.sail2);
  // flag
  if (opts.flagStripes) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#e63946", "#fff8e7", "#2a9d8f"][i];
      ctx.fillRect(2, -132 + i * 7, 34 - i * 4, 7);
    }
  } else {
    poly(ctx, [[2, -132], [40, -121], [2, -110]], "#e63946");
  }
  // hull
  poly(ctx, [[-72, -8], [76, -8], [54, 30], [-48, 30]], opts.hull);
  poly(ctx, [[-72, -8], [76, -8], [68, 6], [-64, 6]], opts.stripe);
  ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-72, -8); ctx.lineTo(76, -8); ctx.lineTo(54, 30); ctx.lineTo(-48, 30); ctx.closePath(); ctx.stroke();
  for (const dx of [-36, -6, 24]) circ(ctx, dx, 17, 6.5, "#ffe29a");
  // sailor hat on the stern
  ctx.beginPath(); ctx.ellipse(-56, -14, 13, 5, 0, 0, Math.PI * 2); ctx.fillStyle = "#ffd166"; ctx.fill();
  ctx.beginPath(); ctx.arc(-56, -15, 8, Math.PI, 0); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, theme, state, t) {
  const pal = THEMES[theme];
  const W = 612, H = 640;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, pal.sky[0]); sky.addColorStop(0.6, pal.sky[1]); sky.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (theme === "night") {
    const rand = rng(42);
    for (let i = 0; i < 90; i++) {
      const sx = rand() * W, sy = rand() * 300, sr = rand() * 1.9 + 0.6;
      circ(ctx, sx, sy, sr, `rgba(255,255,255,${0.35 + rand() * 0.6})`);
    }
  }
  drawSunOrMoon(ctx, theme, state.sunGlasses || 0);
  if (state.cloudPuff !== 1) drawCloud(ctx, 336, 62, 1, pal.cloud);
  drawCloud(ctx, 196, 116, 0.72, pal.cloud);
  drawCloud(ctx, 516, 150, 0.6, pal.cloud);
  const birdCount = state.birds === 1 ? 2 : 3;
  drawBird(ctx, 442, 66, 1, pal.silhouette);
  drawBird(ctx, 486, 88, 0.8, pal.silhouette);
  if (birdCount === 3) drawBird(ctx, 516, 56, 0.9, pal.silhouette);

  // far hills + lighthouse
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 238, 260, 300);
  ctx.quadraticCurveTo(400, 356, 612, 282);
  ctx.lineTo(612, 360); ctx.lineTo(0, 360); ctx.closePath();
  ctx.fillStyle = pal.hillFar; ctx.fill();
  drawLighthouse(ctx, theme, state.lighthouseBand || 0);

  // buildings row
  const lit = theme !== "day";
  drawBuilding(ctx, pal, 8, 104, 216, pal.walls[0], 7, lit);
  drawBuilding(ctx, pal, 252, 118, 228, pal.walls[1], 13, lit);
  drawBuilding(ctx, pal, 382, 104, 210, pal.walls[2], 21, lit);
  drawBuilding(ctx, pal, 492, 96, 244, pal.walls[3], 31, lit);
  drawClockTower(ctx, pal, state.clock || 0);
  // the one window that can go dark (windowLit feature, left building)
  rr(ctx, 76, 254, 20, 24, 4);
  ctx.fillStyle = state.windowLit === 1 ? pal.window : pal.windowLit; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.5; ctx.stroke();
  line(ctx, 86, 256, 86, 276, "rgba(255,255,255,.55)", 2);
  // shop sign (teaSign feature)
  rr(ctx, 452, 296, 96, 40, 10); ctx.fillStyle = "#0a9396"; ctx.fill();
  ctx.strokeStyle = "#fff8e7"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#fff8e7";
  ctx.font = "900 26px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(state.teaSign === 1 ? "🥧 PIE" : "🍵 TEA", 500, 317);

  drawLanternString(ctx, theme, state.lanternGap || 0, t);

  // balloon tied to the middle stall pole
  if (state.balloon !== 1) {
    const bx = 408, by = 284 + Math.sin(t * 1.8) * 3;
    ctx.strokeStyle = "rgba(23,58,94,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, by + 34);
    ctx.quadraticCurveTo(bx - 8, by + 62, 392, 392); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx, by, 27, 33, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e63946"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx - 9, by - 12, 8, 13, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
    poly(ctx, [[bx - 5, by + 32], [bx + 5, by + 32], [bx, by + 42]], "#b02334");
  }

  // stalls
  drawStall(ctx, pal, 110, state.awningColor === 1 ? "#0a9396" : "#e63946", "jars", state);
  drawStall(ctx, pal, 306, "#f4845f", "fish", state);
  drawStall(ctx, pal, 502, "#7b5ea7", "fruit", state);

  // dock
  ctx.fillStyle = pal.dock; ctx.fillRect(0, 486, W, 34);
  ctx.fillStyle = pal.dockDark; ctx.fillRect(0, 486, W, 7);
  ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 2.5;
  for (let x = 30; x < W; x += 52) line(ctx, x, 490, x - 8, 518, "rgba(0,0,0,.22)", 2.5);
  for (const px of [40, 200, 360, 520]) {
    rr(ctx, px, 512, 16, 34, 4); ctx.fillStyle = pal.dockDark; ctx.fill();
  }
  // crates (crateCount feature) + barrels
  drawCrate(ctx, 26, 442, 46);
  drawCrate(ctx, 74, 452, 38);
  if (state.crateCount !== 1) drawCrate(ctx, 40, 402, 40);
  for (const bx of [196, 228]) {
    rr(ctx, bx, 446, 30, 42, 9); ctx.fillStyle = "#9c6644"; ctx.fill();
    ctx.strokeStyle = "#5e3d24"; ctx.lineWidth = 3;
    line(ctx, bx + 2, 458, bx + 28, 458, "#5e3d24", 3.5);
    line(ctx, bx + 2, 476, bx + 28, 476, "#5e3d24", 3.5);
  }
  // starfish (starfish feature)
  if (state.starfish !== 1) {
    ctx.save(); ctx.translate(216, 500); ctx.rotate(0.5);
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 19 : 8;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    circ(ctx, 0, 0, 3.5, "#e63946");
    ctx.restore();
  }
  drawCat(ctx, state.cat || 0);

  // water
  const sea = ctx.createLinearGradient(0, 520, 0, H);
  sea.addColorStop(0, pal.sea[0]); sea.addColorStop(1, pal.sea[1]);
  ctx.fillStyle = sea; ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  const rand = rng(99);
  for (let i = 0; i < 26; i++) {
    const wx = rand() * (W - 60) + 10, wy = 534 + rand() * 92, wl = 22 + rand() * 30;
    const off = Math.sin(t * 2 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.arc(wx + off, wy, wl / 2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  if (theme !== "day") {
    ctx.fillStyle = theme === "night" ? "rgba(244,241,222,.28)" : "rgba(255,180,107,.4)";
    for (let i = 0; i < 9; i++) {
      const ry = 532 + i * 12, rw = 26 + i * 9 + Math.sin(t * 3 + i) * 6;
      rr(ctx, 88 - rw / 2, ry, rw, 5, 3); ctx.fill();
    }
  }

  // boats
  drawBoat(ctx, 150, 592, 0.92, {
    t, sail: state.sailColor === 1 ? "#ffd93d" : "#fff8e7", sail2: "#ffe3a3",
    hull: "#2a9d8f", stripe: "#e63946", flagStripes: true,
  });
  drawBoat(ctx, 460, 600, 1.02, {
    t: t + 2, sail: "#cdeac0", sail2: "#a8d8a8",
    hull: "#7b5ea7", stripe: state.hullStripe === 1 ? "#2a9d8f" : "#e63946",
    flagStripes: state.flagPattern !== 1,
  });
  // buoy
  const buoyY = 612 + Math.sin(t * 2.2) * 3;
  poly(ctx, [[316, buoyY - 22], [336, buoyY + 8], [296, buoyY + 8]], "#e63946");
  rr(ctx, 300, buoyY - 8, 32, 9, 4); ctx.fillStyle = "#fff8e7"; ctx.fill();
  circ(ctx, 316, buoyY - 26, 6, "#ffd166");
}
