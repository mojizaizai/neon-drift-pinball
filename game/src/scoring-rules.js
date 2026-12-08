// scoring-rules.js — score, multiplier, rollover letters, balls and game-over rules.
export function createScoreState() {
  return {
    score: 0, multiplier: 1, ballsLeft: 3, ballNumber: 1,
    gameOver: false, message: "HOLD SPACE — LAUNCH!", messageTimer: 3,
    popups: [], rampCount: 0, bumperHits: 0,
  };
}

export function addScore(state, base, x, y, label) {
  const points = base * state.multiplier;
  state.score += points;
  state.popups.push({ x, y, text: `+${points.toLocaleString()} ${label}`, life: 1, vy: -46 });
  return points;
}

export function awardBumperHit(state, bumper) {
  state.bumperHits += 1;
  return addScore(state, 150, bumper.x, bumper.y - 44, "POP");
}

export function awardSlingshot(state, x, y) {
  return addScore(state, 50, x, y - 18, "");
}

export function awardRampShot(state) {
  state.rampCount += 1;
  const points = addScore(state, 2500, 300, 250, "NEON RAMP!");
  if (state.rampCount % 3 === 0) {
    state.multiplier = Math.min(10, state.multiplier + 1);
    state.message = `MULTIPLIER x${state.multiplier}!`;
    state.messageTimer = 2.2;
  }
  return points;
}

export function checkRolloverLanes(state, ball, lanes) {
  for (const lane of lanes) {
    if (!lane.lit && Math.hypot(ball.x - lane.x, ball.y - lane.y) < lane.r + ball.r) {
      lane.lit = true;
      addScore(state, 500, lane.x, lane.y - 30, lane.letter);
      if (lanes.every((l) => l.lit)) {
        state.multiplier = Math.min(10, state.multiplier + 1);
        lanes.forEach((l) => { l.lit = false; });
        state.message = `NEO COMPLETE — MULTIPLIER x${state.multiplier}`;
        state.messageTimer = 2.4;
      }
    }
  }
}

export function checkDropTargets(state, ball, targets) {
  for (const target of targets) {
    if (target.down) continue;
    if (ball.x + ball.r > target.x && ball.x - ball.r < target.x + target.w && ball.y > target.y && ball.y < target.y + target.h) {
      target.down = true;
      ball.vx = -Math.abs(ball.vx) * 0.7 - 160;
      addScore(state, 750, target.x - 30, target.y + 24, "TARGET");
      if (targets.every((t) => t.down)) {
        targets.forEach((t) => { t.down = false; });
        addScore(state, 3000, 430, 560, "TARGET BANK BONUS");
      }
    }
  }
}

export function handleDrainedBall(state, lanes, targets) {
  state.ballsLeft -= 1;
  state.ballNumber += 1;
  state.multiplier = 1;
  lanes.forEach((l) => { l.lit = false; });
  if (state.ballsLeft <= 0) {
    state.gameOver = true;
    state.message = "GAME OVER — PRESS ENTER";
    state.messageTimer = 99;
  } else {
    state.message = `BALL ${state.ballNumber} — LAUNCH!`;
    state.messageTimer = 2.2;
  }
}

export function restartGame(state, lanes, targets) {
  Object.assign(state, createScoreState());
  lanes.forEach((l) => { l.lit = false; });
  targets.forEach((t) => { t.down = false; });
}

export function updatePopups(state, dt) {
  for (const popup of state.popups) { popup.life -= dt * 0.9; popup.y += popup.vy * dt; }
  state.popups = state.popups.filter((p) => p.life > 0);
  if (state.messageTimer > 0 && state.messageTimer < 90) state.messageTimer -= dt;
}
