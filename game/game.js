// Twin Harbor Market — game logic: levels, clicking, timer, hints, markers, overlays,
// confetti, keyboard play, and the ?shot= staged states used for screenshots.
import { FEATURES, LEVELS } from "./levels.js";
import { drawScene } from "./scene.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $("panel-left"), wrap: $("wrap-left"), side: 0 },
  { canvas: $("panel-right"), wrap: $("wrap-right"), side: 1 },
];
for (const p of panels) p.ctx = p.canvas.getContext("2d");
const fx = $("fx").getContext("2d");

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const game = {
  levelIndex: 0,
  pickedLevel: 0,
  found: new Set(),
  foundAt: new Map(),
  mistakes: 0,
  hints: 3,
  score: 0,
  timeLeft: 0,
  playing: false,
  over: false,
  hintPulse: null, // {id, until}
  wrongMarks: [], // {side, x, y, until}
  particles: [],
  message: "",
};

function level() { return LEVELS[game.levelIndex]; }

function panelState(side) {
  const state = {};
  if (side === 1) for (const id of level().diffs) state[id] = 1;
  return state;
}

function setMessage(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = kind;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function refreshHud() {
  const total = level().diffs.length;
  const found = game.found.size;
  $("level-name").textContent = level().name;
  $("counter").innerHTML =
    `Found ${found}/${total} · <span class="remain">${total - found} remaining</span>`;
  const dots = $("dots");
  dots.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const d = document.createElement("span");
    d.className = "dot" + (i < found ? " found" : "");
    d.textContent = i < found ? "✓" : "";
    dots.appendChild(d);
  }
  $("timer").textContent = fmtTime(game.timeLeft);
  $("timer").className = game.playing && game.timeLeft <= 20 ? "low" : "";
  $("score").textContent = game.score;
  $("hints-left").textContent = game.hints;
  $("hint-btn").disabled = !game.playing || game.hints <= 0;
  $("mistakes").textContent = game.mistakes ? `✗ ${game.mistakes} wrong` : "";
}

function drawMarker(ctx, f, now, foundTime) {
  const age = Math.min(1, (now - foundTime) / 350);
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const r = (f.r * 0.82 + 6) * pop;
  ctx.save();
  ctx.lineWidth = 9; ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = "#22c55e";
  ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke();
  const bx = f.x + r * 0.72, by = f.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#22c55e"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = "#fff"; ctx.stroke();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by + 0.5); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
  ctx.stroke();
  ctx.restore();
}

function drawPanels(now) {
  const t = now / 1000;
  for (const p of panels) {
    drawScene(p.ctx, level().theme, panelState(p.side), t);
    for (const id of game.found) {
      drawMarker(p.ctx, FEATURES[id], now, game.foundAt.get(id) || 0);
    }
    if (game.hintPulse && now < game.hintPulse.until) {
      const f = FEATURES[game.hintPulse.id];
      const phase = (now % 700) / 700;
      p.ctx.save();
      p.ctx.lineWidth = 6;
      p.ctx.strokeStyle = `rgba(255,209,102,${1 - phase})`;
      p.ctx.setLineDash([14, 10]);
      p.ctx.beginPath();
      p.ctx.arc(f.x, f.y, f.r * (0.55 + phase * 0.75), 0, Math.PI * 2);
      p.ctx.stroke();
      p.ctx.restore();
    }
    for (const m of game.wrongMarks) {
      if (m.side !== p.side || now > m.until) continue;
      const a = Math.min(1, (m.until - now) / 500);
      p.ctx.save();
      p.ctx.strokeStyle = `rgba(230,57,70,${a})`;
      p.ctx.lineWidth = 8; p.ctx.lineCap = "round";
      const s = 17;
      p.ctx.beginPath();
      p.ctx.moveTo(m.x - s, m.y - s); p.ctx.lineTo(m.x + s, m.y + s);
      p.ctx.moveTo(m.x + s, m.y - s); p.ctx.lineTo(m.x - s, m.y + s);
      p.ctx.stroke();
      p.ctx.restore();
    }
  }
}

const PANEL_ORIGINS = [{ x: 16, y: 12 }, { x: 644, y: 12 }];
const CONFETTI_COLORS = ["#e63946", "#ffd166", "#2ec4b6", "#ff8fa3", "#90e0a8", "#c77dff", "#4cc9f0"];

function burst(panelSide, x, y, count, spread = 4.2) {
  const o = PANEL_ORIGINS[panelSide];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 1 + Math.random() * spread;
    game.particles.push({
      x: o.x + x, y: o.y + y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.2,
      size: 4 + Math.random() * 7,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      life: 1, decay: 0.008 + Math.random() * 0.01, gravity: 0.14,
    });
  }
}

function confettiRain(count, alreadyFalling = false) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x: Math.random() * 1280,
      y: alreadyFalling ? Math.random() * 620 - 40 : -20 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 1.6, vy: 1.6 + Math.random() * 2.4,
      size: 6 + Math.random() * 8,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
      life: 1, decay: 0.0016, gravity: 0.012,
    });
  }
}

function drawFx() {
  fx.clearRect(0, 0, 1280, 800);
  game.particles = game.particles.filter((p) => p.life > 0 && p.y < 840);
  for (const p of game.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.rot += p.vr; p.life -= p.decay;
    fx.save();
    fx.translate(p.x, p.y); fx.rotate(p.rot);
    fx.globalAlpha = Math.max(0, Math.min(1, p.life));
    fx.fillStyle = p.color;
    fx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    fx.restore();
  }
}

function startLevel(index) {
  game.levelIndex = index;
  game.pickedLevel = index;
  game.found = new Set();
  game.foundAt = new Map();
  game.mistakes = 0;
  game.hints = 3;
  game.score = 0;
  game.timeLeft = level().seconds;
  game.playing = true;
  game.over = false;
  game.hintPulse = null;
  game.wrongMarks = [];
  $("overlay").classList.add("hidden");
  setMessage("Find all 7 differences between the two harbor scenes!");
  refreshHud();
}

function showOverlay({ emoji, title, text, stars = null, scoreLine = null, mainLabel }) {
  $("overlay-emoji").textContent = emoji;
  $("overlay-title").textContent = title;
  $("overlay-text").innerHTML = text;
  const starsEl = $("overlay-stars");
  starsEl.classList.toggle("hidden", stars === null);
  if (stars !== null) starsEl.textContent = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
  const scoreEl = $("overlay-score");
  scoreEl.classList.toggle("hidden", !scoreLine);
  if (scoreLine) scoreEl.textContent = scoreLine;
  $("overlay-main-btn").textContent = mainLabel;
  document.querySelectorAll(".level-btn").forEach((b) => {
    b.classList.toggle("selected", Number(b.dataset.level) === game.pickedLevel);
  });
  $("overlay").classList.remove("hidden");
}

function winLevel() {
  game.playing = false;
  game.over = true;
  const timeBonus = Math.ceil(game.timeLeft) * 5;
  game.score += timeBonus;
  const stars = game.mistakes === 0 && game.hints === 3 ? 3 : game.mistakes <= 3 ? 2 : 1;
  sfx.win();
  confettiRain(170);
  setMessage("All 7 differences found — harbor mastered!", "good");
  refreshHud();
  const last = game.levelIndex === LEVELS.length - 1;
  showOverlay({
    emoji: "🏆",
    title: "Harbor Master!",
    text: `You spotted all 7 differences in <b>${level().name.split("· ")[1]}</b><br>with ${fmtTime(game.timeLeft)} to spare.`,
    stars,
    scoreLine: `Score ${game.score} · time bonus +${timeBonus}`,
    mainLabel: last ? "▶ Play again from Level 1" : "Next level ▶",
  });
  game.pickedLevel = last ? 0 : game.levelIndex + 1;
  document.querySelectorAll(".level-btn").forEach((b) => {
    b.classList.toggle("selected", Number(b.dataset.level) === game.pickedLevel);
  });
}

function loseLevel() {
  game.playing = false;
  game.over = true;
  sfx.lose();
  setMessage("Time's up! The twin keeps its secrets… this time.", "bad");
  refreshHud();
  showOverlay({
    emoji: "⏰",
    title: "Time's Up!",
    text: `You found <b>${game.found.size} of 7</b> differences.<br>The harbor rewards a second look.`,
    scoreLine: `Score ${game.score}`,
    mainLabel: "↻ Try again",
  });
  game.pickedLevel = game.levelIndex;
}

function markFound(id, side) {
  game.found.add(id);
  game.foundAt.set(id, performance.now());
  game.score += 100;
  const f = FEATURES[id];
  burst(side, f.x, f.y, 26);
  sfx.found();
  const remaining = level().diffs.length - game.found.size;
  if (remaining === 0) {
    refreshHud();
    winLevel();
  } else {
    setMessage(`Found it — ${f.label}! ${remaining} to go.`, "good");
    refreshHud();
  }
}

function handleClick(side, x, y) {
  if (!game.playing) return;
  for (const id of level().diffs) {
    if (game.found.has(id)) continue;
    const f = FEATURES[id];
    if (Math.hypot(x - f.x, y - f.y) <= f.r + 8) {
      markFound(id, side);
      return;
    }
  }
  // already-found ring: gentle nudge, no penalty
  for (const id of game.found) {
    const f = FEATURES[id];
    if (Math.hypot(x - f.x, y - f.y) <= f.r + 8) {
      setMessage("Already marked — keep hunting!");
      return;
    }
  }
  game.mistakes++;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.score = Math.max(0, game.score - 25);
  game.wrongMarks.push({ side, x, y, until: performance.now() + 650 });
  const wrap = panels[side].wrap;
  wrap.classList.remove("shake");
  void wrap.offsetWidth;
  wrap.classList.add("shake");
  sfx.wrong();
  setMessage("No difference there — minus 5 seconds!", "bad");
  refreshHud();
  if (game.timeLeft <= 0) loseLevel();
}

function useHint() {
  if (!game.playing || game.hints <= 0) return;
  const remaining = level().diffs.filter((id) => !game.found.has(id));
  if (!remaining.length) return;
  const id = remaining[Math.floor(Math.random() * remaining.length)];
  game.hints--;
  game.score = Math.max(0, game.score - 50);
  game.hintPulse = { id, until: performance.now() + 2400 };
  sfx.hint();
  setMessage("The harbor gulls point at something…", "");
  refreshHud();
}

for (const p of panels) {
  p.canvas.addEventListener("pointerdown", (ev) => {
    const rect = p.canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (612 / rect.width);
    const y = (ev.clientY - rect.top) * (640 / rect.height);
    handleClick(p.side, x, y);
  });
}

$("hint-btn").addEventListener("click", useHint);
$("restart-btn").addEventListener("click", () => { sfx.click(); startLevel(game.levelIndex); });
$("sound-btn").addEventListener("click", (ev) => {
  ev.currentTarget.textContent = sfx.toggleMute() ? "🔇" : "🔊";
});
document.querySelectorAll(".level-btn").forEach((b) => {
  b.addEventListener("click", () => {
    game.pickedLevel = Number(b.dataset.level);
    document.querySelectorAll(".level-btn").forEach((x) =>
      x.classList.toggle("selected", x === b));
    sfx.click();
  });
});
$("overlay-main-btn").addEventListener("click", () => { sfx.click(); startLevel(game.pickedLevel); });

window.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "r" && (game.playing || game.over)) startLevel(game.levelIndex);
  else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
  else if (key === "enter" && !game.playing) startLevel(game.pickedLevel);
});

// ---- staged states for screenshots (?shot=start|play|end, &level=1..3) ----
function stageShot() {
  const lvl = Math.min(3, Math.max(1, Number(params.get("level") || 1))) - 1;
  startLevel(lvl);
  game.playing = false; // freeze the clock for the camera
  if (shotMode === "start") {
    showOverlay({
      emoji: "⚓",
      title: "Twin Harbor Market",
      text: "Two harbor scenes, seven sneaky differences.<br>" +
        "Click a difference on either picture to mark it.<br>" +
        "Wrong clicks cost 5 seconds — hints are precious!",
      mainLabel: "▶ Start hunting",
    });
  } else if (shotMode === "play" || shotMode === "end") {
    const preFound = shotMode === "play" ? level().diffs.slice(0, 3) : level().diffs;
    for (const id of preFound) {
      game.found.add(id);
      game.foundAt.set(id, performance.now() - 1000);
    }
    game.score = preFound.length * 100;
    game.timeLeft = shotMode === "play" ? 134 : 96;
    if (shotMode === "play") {
      setMessage(`Found it — ${FEATURES[preFound[2]].label}! 4 to go.`, "good");
      burst(1, FEATURES[preFound[2]].x, FEATURES[preFound[2]].y, 30);
      refreshHud();
      $("hint-btn").disabled = false; // staged mid-game: hint still available
    } else {
      game.score += Math.ceil(game.timeLeft) * 5;
      setMessage("All 7 differences found — harbor mastered!", "good");
      confettiRain(220, true);
      refreshHud();
      showOverlay({
        emoji: "🏆",
        title: "Harbor Master!",
        text: `You spotted all 7 differences in <b>${level().name.split("· ")[1]}</b><br>with ${fmtTime(game.timeLeft)} to spare.`,
        stars: 3,
        scoreLine: `Score ${game.score} · time bonus +${Math.ceil(game.timeLeft) * 5}`,
        mainLabel: lvl === 2 ? "▶ Play again from Level 1" : "Next level ▶",
      });
    }
  }
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (game.playing) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      refreshHud();
      loseLevel();
    } else if (Math.ceil(game.timeLeft) !== Math.ceil(game.timeLeft + dt)) {
      refreshHud();
    }
  }
  drawPanels(now);
  drawFx();
  requestAnimationFrame(frame);
}

if (shotMode) stageShot();
else {
  startLevel(0);
  game.playing = false;
  showOverlay({
    emoji: "⚓",
    title: "Twin Harbor Market",
    text: "Two harbor scenes, seven sneaky differences.<br>" +
      "Click a difference on either picture to mark it.<br>" +
      "Wrong clicks cost 5 seconds — hints are precious!",
    mainLabel: "▶ Start hunting",
  });
  refreshHud();
}
requestAnimationFrame(frame);

// small handle for automated playtests
window.__twinHarbor = { game, startLevel, handleClick, useHint, FEATURES, LEVELS };
