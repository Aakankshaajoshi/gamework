// public/behavior-client.js

/* =====================================
   REAL Behaviour Tracking Engine v2
===================================== */

const CFG = {
  THRESHOLD: {
    adhd: 0.45,
    dyslexia: 0.48,
    motor: 0.50
  }
};

/* =========================
   RAW USER DATA
========================= */

const raw = {
  scrollEvents: 0,
  clickEvents: 0,
  rapidClicks: 0,
  lastClickTime: 0,
  mouseMoves: 0,
  mouseDistance: 0,
  lastMouseX: 0,
  lastMouseY: 0,
  keyCount: 0,
  backspaceCount: 0,
  startTime: Date.now()
};

/* =========================
   EVENT LISTENERS
========================= */

window.addEventListener("scroll", () => {
  raw.scrollEvents++;
});

document.addEventListener("click", () => {
  raw.clickEvents++;
  const now = Date.now();
  if (now - raw.lastClickTime < 400) {
    raw.rapidClicks++;
  }
  raw.lastClickTime = now;
});

document.addEventListener("mousemove", (e) => {
  raw.mouseMoves++;
  const dx = e.clientX - raw.lastMouseX;
  const dy = e.clientY - raw.lastMouseY;
  raw.mouseDistance += Math.sqrt(dx * dx + dy * dy);
  raw.lastMouseX = e.clientX;
  raw.lastMouseY = e.clientY;
});

document.addEventListener("keydown", (e) => {
  raw.keyCount++;
  if (e.key === "Backspace") raw.backspaceCount++;
});

/* =========================
   SCORING FUNCTIONS
========================= */

function clamp(v) {
  return Math.min(1, Math.max(0, v));
}

function computeScores() {
  const minutes = (Date.now() - raw.startTime) / 60000;

  const adhd =
    clamp(raw.scrollEvents / 200) * 0.25 +
    clamp(raw.rapidClicks / 20) * 0.25 +
    clamp(raw.mouseDistance / 50000) * 0.25 +
    clamp(raw.keyCount / 200) * 0.25;

  const dyslexia =
    clamp(raw.backspaceCount / 50) * 0.4 +
    clamp(raw.scrollEvents / 300) * 0.3 +
    clamp(minutes / 5) * 0.3;

  const motor =
    clamp(raw.mouseDistance / 80000) * 0.4 +
    clamp(raw.clickEvents / 150) * 0.3 +
    clamp(raw.keyCount / 300) * 0.3;

  return {
    adhd,
    dyslexia,
    motor
  };
}

/* =========================
   SMOOTHING SYSTEM
========================= */

const history = {
  adhd: [],
  dyslexia: [],
  motor: []
};

function smooth(arr, value) {
  arr.push(value);
  if (arr.length > 6) arr.shift();
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stable(arr, threshold) {
  if (arr.length < 4) return false;
  return arr.slice(-4).every(v => v >= threshold);
}

/* =========================
   APPLY MODES
========================= */

function applyModes(type) {
  if (type === "adhd") {
    document.body.classList.add("focusMode");
    document.getElementById("focusToggle").checked = true;
  }

  if (type === "dyslexia") {
    document.body.classList.add("dyslexia");
    document.getElementById("dyslexiaToggle").checked = true;
  }

  if (type === "motor") {
    document.body.classList.add("motorMode");
    document.getElementById("motorToggle").checked = true;
  }
}

/* =========================
   MAIN AI LOOP
========================= */

function runAI() {
  const scores = computeScores();

  const a = smooth(history.adhd, scores.adhd);
  const d = smooth(history.dyslexia, scores.dyslexia);
  const m = smooth(history.motor, scores.motor);

  const top = [
    { type: "adhd", value: a },
    { type: "dyslexia", value: d },
    { type: "motor", value: m }
  ].sort((x, y) => y.value - x.value)[0];

  const dominance = 0.08;

  const others = [a, d, m].filter(v => v !== top.value);
  const dominant = others.every(o => top.value - o > dominance);

  if (
    top.value >= CFG.THRESHOLD[top.type] &&
    stable(history[top.type], CFG.THRESHOLD[top.type]) &&
    dominant
  ) {
    applyModes(top.type);
  }

  console.log("AI Scores:", {
    ADHD: (a * 100).toFixed(1) + "%",
    Dyslexia: (d * 100).toFixed(1) + "%",
    Motor: (m * 100).toFixed(1) + "%"
  });
}

/* Run every 8 seconds */
setInterval(runAI, 8000);