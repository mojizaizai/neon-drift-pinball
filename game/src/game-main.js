// game-main.js — boots Neon Drift Pinball, runs the loop and wires every system together.
import { createWallSegments, createPopBumpers, createRolloverLanes, createDropTargets, RAMP_ENTRY, DRAIN, TABLE_WIDTH, TABLE_HEIGHT } from "./table-layout.js";
import { createBall, resetBallToPlunger, stepBallPhysics } from "./ball-physics.js";
import { createFlipperPair, updateFlipper, collideBallWithFlipper, bindFlipperKeys } from "./flipper-control.js";
import { createScoreState, awardBumperHit, awardSlingshot, awardRampShot, checkRolloverLanes, checkDropTargets, handleDrainedBall, restartGame, updatePopups } from "./scoring-rules.js";
import { createPlunger, startRampRide, updateRampRide } from "./plunger-launch.js";
import { renderScene } from "./neon-render.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
canvas.width = TABLE_WIDTH; canvas.height = TABLE_HEIGHT;

const walls = createWallSegments();
const bumpers = createPopBumpers();
const lanes = createRolloverLanes();
const targets = createDropTargets();
const flippers = createFlipperPair();
const ball = createBall();
const state = createScoreState();
const particles = [];
let launchedAtFullPower = false;

const plunger = createPlunger(ball, (power) => { launchedAtFullPower = power > 0.92; });
bindFlipperKeys(flippers, plunger);

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * TABLE_WIDTH;
  if (x > 560) { plunger.charging = true; return; }
  if (x < TABLE_WIDTH / 2) flippers[0].pressed = true; else flippers[1].pressed = true;
});
window.addEventListener("pointerup", () => {
  flippers[0].pressed = false; flippers[1].pressed = false;
  if (plunger.charging) plunger.release();
});
window.addEventListener("keydown", (event) => {
  if (event.code === "Enter" && state.gameOver) { restartGame(state, lanes, targets); resetBallToPlunger(ball); }
});

function spawnBumperSparks(x, y, color) {
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    particles.push({ x, y, vx: Math.cos(angle) * (90 + i * 9), vy: Math.sin(angle) * (90 + i * 9), life: 1, color });
  }
}

function handlePhysicsEvents(events) {
  for (const event of events) {
    if (event.type === "bumper") { awardBumperHit(state, event.bumper); spawnBumperSparks(event.x, event.y, event.bumper.color); }
    if (event.type === "slingshot") awardSlingshot(state, event.x, event.y);
  }
}

function checkRampEntry() {
  if (!ball.onRamp && !ball.inLane && Math.hypot(ball.x - RAMP_ENTRY.x, ball.y - RAMP_ENTRY.y) < RAMP_ENTRY.r + ball.r && ball.vy < 40) {
    startRampRide(ball);
  }
}

function checkDrain() {
  if (ball.y > DRAIN.y && ball.x > DRAIN.x1 - 90 && ball.x < DRAIN.x2 + 90 && !ball.inLane) {
    handleDrainedBall(state, lanes, targets);
    if (!state.gameOver) resetBallToPlunger(ball);
  } else if (ball.y > TABLE_HEIGHT + 30) {
    handleDrainedBall(state, lanes, targets);
    if (!state.gameOver) resetBallToPlunger(ball);
  }
}

// Deterministic scenes for the maker's screenshots: real renders of this same game.
function applyScreenshotScene() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  if (shot === "cover") {
    state.score = 128450; state.multiplier = 3; state.ballNumber = 2; state.ballsLeft = 2;
    state.message = "NEON RAMP ARMED — x3 MULTIPLIER!"; state.messageTimer = 99;
    ball.x = 262; ball.y = 318; ball.vx = 160; ball.vy = 120; ball.inLane = false;
    lanes[0].lit = true; lanes[1].lit = true;
    bumpers.forEach((b) => { b.flash = 0.9; });
    state.popups.push({ x: 330, y: 292, text: "+450 POP", life: 1, vy: 0 });
    spawnBumperSparks(330, 336, "#00e5ff");
  }
  if (shot === "bumpers") {
    state.score = 86400; state.multiplier = 2; state.ballNumber = 2;
    state.message = "POP BUMPER FRENZY!"; state.messageTimer = 99;
    ball.x = 252; ball.y = 352; ball.vx = 220; ball.vy = -60; ball.inLane = false;
    bumpers[0].flash = 1; bumpers[1].flash = 0.8; bumpers[2].flash = 0.6;
    state.popups.push({ x: 190, y: 316, text: "+300 POP", life: 1, vy: 0 }, { x: 448, y: 322, text: "+300 POP", life: 1, vy: 0 });
    spawnBumperSparks(185, 386, "#ff2d95"); spawnBumperSparks(455, 392, "#ffe600");
    flippers[0].pressed = true;
  }
  if (shot === "ramp") {
    state.score = 203750; state.multiplier = 5; state.ballNumber = 3; state.ballsLeft = 1;
    state.message = "TURBO RAMP +12,500!"; state.messageTimer = 99;
    ball.onRamp = true; ball.rampT = 0.52; ball.inLane = false;
    ball.x = 316; ball.y = 228;
    lanes.forEach((l) => { l.lit = true; });
    state.popups.push({ x: 320, y: 292, text: "+12,500 NEON RAMP!", life: 1, vy: 0 });
    flippers[1].pressed = true;
  }
  if (shot === "end") {
    state.score = 318900; state.multiplier = 1; state.gameOver = true; state.ballNumber = 3; state.ballsLeft = 0;
    state.message = ""; state.messageTimer = 0;
    ball.x = 596; ball.y = 884; ball.inLane = true;
    bumpers.forEach((b) => { b.flash = 0.5; });
  }
}
applyScreenshotScene();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000); lastTime = now;
  const isShotScene = new URLSearchParams(location.search).has("shot");
  if (!isShotScene) {
    plunger.update(dt);
    for (const flipper of flippers) updateFlipper(flipper, dt);
    const subSteps = 3, stepDt = dt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      const events = [];
      stepBallPhysics(ball, walls, bumpers, stepDt, events);
      handlePhysicsEvents(events);
      for (const flipper of flippers) collideBallWithFlipper(ball, flipper, events);
    }
    if (ball.onRamp) updateRampRide(ball, dt, () => awardRampShot(state));
    checkRampEntry();
    checkRolloverLanes(state, ball, lanes);
    checkDropTargets(state, ball, targets);
    checkDrain();
  } else {
    for (const flipper of flippers) updateFlipper(flipper, 0.05);
  }
  for (const bumper of bumpers) bumper.flash = Math.max(0, bumper.flash - dt * 2.4);
  for (const particle of particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt * 1.4; }
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
  updatePopups(state, dt);
  renderScene(ctx, { ball, bumpers, lanes, targets, flippers, state, plunger, particles }, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
