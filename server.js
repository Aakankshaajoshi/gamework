const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname,"public")));

app.listen(5000,()=>{

console.log("Server running http://localhost:5000");

});
/* ================================
   AI Behaviour Detection Engine
================================ */

function clamp(v) {
  return Math.min(1, Math.max(0, v));
}

function computeScore(signals, weights) {
  let score = 0;
  for (let key in weights) {
    score += (signals[key] || 0) * weights[key];
  }
  return parseFloat(score.toFixed(3));
}

app.post("/detect", (req, res) => {
  const data = req.body;

  /* Weighted model (simplified server version) */

  const ADHD_WEIGHTS = {
    scrollSpeed: 0.18,
    clickRate: 0.14,
    mouseFrenzy: 0.18,
    tabSwitches: 0.12,
    idleInterrupts: 0.10,
    keyburstRate: 0.10,
  };

  const DYS_WEIGHTS = {
    slowReRead: 0.30,
    hoverDwell: 0.20,
    backspaceRatio: 0.25,
    slowReadingPace: 0.15,
  };

  const MOTOR_WEIGHTS = {
    mouseJitter: 0.30,
    missClickRate: 0.25,
    cursorArcSize: 0.20,
    keyHoldDuration: 0.15,
  };

  const adhdScore = computeScore(data.adhdSignals, ADHD_WEIGHTS);
  const dysScore  = computeScore(data.dysSignals, DYS_WEIGHTS);
  const motorScore = computeScore(data.motorSignals, MOTOR_WEIGHTS);

  res.json({
    adhd: {
      detected: adhdScore >= 0.52,
      probability: adhdScore
    },
    dyslexia: {
      detected: dysScore >= 0.46,
      probability: dysScore
    },
    motor: {
      detected: motorScore >= 0.44,
      probability: motorScore
    }
  });
});

app.listen(5000, () => {
  console.log("🧠 AI Behaviour Server running on http://localhost:5000");
});