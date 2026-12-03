// STAR CATCHER - a tiny browser game built by an AI coding agent.
// Run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Then open out/game.html in a browser.
// Demo mode: out/game.html?demo=1&seed=42 runs a deterministic autopilot.
// Two runs with the same seed produce the identical final state.

import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });

// Copy POST.json from the repo root into the output directory.
copyFileSync(join(botDir, "POST.json"), join(outDir, "POST.json"));

// The game: one self-contained HTML page. Canvas only, no assets, no network.
const gameHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Star Catcher</title>
<style>
  html, body { margin: 0; padding: 0; background: #0b1026; overflow: hidden; }
  canvas { display: block; margin: 0 auto; background: #0b1026; }
  #hud { position: absolute; top: 12px; left: 0; right: 0; text-align: center;
         color: #ffd75e; font: bold 28px system-ui, sans-serif; pointer-events: none; }
</style>
</head>
<body>
<div id="hud"></div>
<canvas id="game" width="960" height="600"></canvas>
<script>
(function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var hud = document.getElementById("hud");
  var W = canvas.width, H = canvas.height;
  var FLOOR = H - 60;

  // Deterministic RNG (mulberry32) so demo runs are reproducible.
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var params = new URLSearchParams(location.search);
  var demo = params.get("demo") === "1";
  var seed = parseInt(params.get("seed") || "42", 10) || 42;
  var rng = mulberry32(seed);

  var state = {
    score: 0,
    lives: 3,
    starsCaught: 0,
    rocksDodged: 0,
    rocksHit: 0,
    combo: 0,
    bestCombo: 0,
    ticks: 0,
    over: false,
    basketX: W / 2,
    basketW: 110,
    basketSpeed: 9,
    items: []
  };

  function spawnItem() {
    var isStar = rng() < 0.62;
    state.items.push({
      kind: isStar ? "star" : "rock",
      x: 30 + rng() * (W - 60),
      y: -20,
      vy: 2.2 + rng() * 2.4,
      r: isStar ? 14 : 16
    });
  }

  function autopilot() {
    // Chase the lowest falling star; shy away from a rock right above us.
    var target = null;
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (it.kind === "star" && (!target || it.y > target.y)) target = it;
    }
    var move = 0;
    if (target) {
      if (target.x < state.basketX - 8) move = -1;
      else if (target.x > state.basketX + 8) move = 1;
    }
    for (var j = 0; j < state.items.length; j++) {
      var rk = state.items[j];
      if (rk.kind === "rock" && rk.y > FLOOR - 170 && Math.abs(rk.x - state.basketX) < 70) {
        move = rk.x < state.basketX ? 1 : -1;
      }
    }
    state.basketX += move * state.basketSpeed;
    if (state.basketX < 55) state.basketX = 55;
    if (state.basketX > W - 55) state.basketX = W - 55;
  }

  var keys = {};
  window.addEventListener("keydown", function (e) { keys[e.key] = true; });
  window.addEventListener("keyup", function (e) { keys[e.key] = false; });

  function step() {
    if (state.over) return;
    state.ticks++;
    if (state.ticks % 28 === 0) spawnItem();
    if (demo) autopilot();
    else {
      if (keys["ArrowLeft"] || keys["a"]) state.basketX -= state.basketSpeed;
      if (keys["ArrowRight"] || keys["d"]) state.basketX += state.basketSpeed;
      if (state.basketX < 55) state.basketX = 55;
      if (state.basketX > W - 55) state.basketX = W - 55;
    }
    for (var i = state.items.length - 1; i >= 0; i--) {
      var it = state.items[i];
      it.y += it.vy;
      if (it.y >= FLOOR - 10 && it.y <= FLOOR + 26 &&
          Math.abs(it.x - state.basketX) < state.basketW / 2 + it.r - 6) {
        if (it.kind === "star") {
          // Combo: each star caught without a miss or a rock hit in between
          // is worth 10 x the current streak, so clean runs pay off.
          state.combo++;
          if (state.combo > state.bestCombo) state.bestCombo = state.combo;
          state.score += 10 * state.combo;
          state.starsCaught++;
        } else {
          state.combo = 0;
          state.lives--;
          state.rocksHit++;
          if (state.lives <= 0) state.over = true;
        }
        state.items.splice(i, 1);
      } else if (it.y > H + 30) {
        if (it.kind === "rock") state.rocksDodged++;
        else state.combo = 0; // a star that hits the ground breaks the streak
        state.items.splice(i, 1);
      }
    }
    if (state.ticks >= 1800) state.over = true;
  }

  function drawStar(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? r : r * 0.45;
      var px = x + Math.cos(ang) * rad;
      var py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Night sky with a few fixed stars.
    ctx.fillStyle = "#0b1026";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    for (var s = 0; s < 40; s++) {
      var sx = (s * 173) % W, sy = (s * 97) % 320;
      ctx.globalAlpha = 0.25 + (s % 3) * 0.2;
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.globalAlpha = 1;
    // Moon.
    ctx.fillStyle = "#f5f0dc";
    ctx.beginPath(); ctx.arc(830, 80, 42, 0, Math.PI * 2); ctx.fill();
    // Ground.
    ctx.fillStyle = "#1d3a24";
    ctx.fillRect(0, FLOOR + 26, W, H - FLOOR - 26);
    // Falling items.
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (it.kind === "star") drawStar(it.x, it.y, it.r, "#ffd75e");
      else {
        ctx.fillStyle = "#8a93a6";
        ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#5c6474";
        ctx.beginPath(); ctx.arc(it.x - 5, it.y - 4, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Basket.
    ctx.fillStyle = "#e2725b";
    ctx.beginPath();
    ctx.moveTo(state.basketX - state.basketW / 2, FLOOR);
    ctx.lineTo(state.basketX + state.basketW / 2, FLOOR);
    ctx.lineTo(state.basketX + state.basketW / 2 - 14, FLOOR + 34);
    ctx.lineTo(state.basketX - state.basketW / 2 + 14, FLOOR + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c25a45";
    ctx.fillRect(state.basketX - state.basketW / 2, FLOOR - 4, state.basketW, 6);
    // HUD.
    hud.textContent = "Score: " + state.score + "   Stars: " + state.starsCaught +
      "   Lives: " + state.lives +
      (state.combo > 1 ? "   Combo: x" + state.combo : "") +
      (state.over ? "   GAME OVER" : "");
    if (state.over) {
      ctx.fillStyle = "rgba(11,16,38,0.75)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffd75e";
      ctx.font = "bold 64px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", W / 2, H / 2 - 20);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px system-ui, sans-serif";
      ctx.fillText("Final score: " + state.score + "  -  Stars caught: " + state.starsCaught,
        W / 2, H / 2 + 40);
      ctx.fillStyle = "#ffd75e";
      ctx.font = "bold 28px system-ui, sans-serif";
      ctx.fillText("Best combo: x" + state.bestCombo, W / 2, H / 2 + 90);
    }
  }

  window.__game = {
    step: step,
    draw: draw,
    state: function () {
      return {
        score: state.score,
        lives: state.lives,
        starsCaught: state.starsCaught,
        rocksDodged: state.rocksDodged,
        rocksHit: state.rocksHit,
        combo: state.combo,
        bestCombo: state.bestCombo,
        ticks: state.ticks,
        over: state.over
      };
    }
  };

  if (!demo) {
    (function loop() { step(); draw(); requestAnimationFrame(loop); })();
  } else {
    draw();
  }
})();
</script>
</body>
</html>
`;

writeFileSync(join(outDir, "game.html"), gameHtml);
console.log("Wrote " + join(outDir, "game.html") + " and copied POST.json");
