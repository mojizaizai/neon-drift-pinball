// flipper-control.js — snappy flippers driven by keyboard and pointer input.
export function createFlipper(pivotX, pivotY, side) {
  const rest = side === "left" ? 0.52 : Math.PI - 0.52;
  const up = side === "left" ? -0.62 : Math.PI + 0.62;
  return { x: pivotX, y: pivotY, side, length: 74, angle: rest, restAngle: rest, upAngle: up, pressed: false, speed: 0 };
}

export function createFlipperPair() {
  return [createFlipper(232, 896, "left"), createFlipper(368, 896, "right")];
}

export function flipperTip(flipper) {
  return { x: flipper.x + Math.cos(flipper.angle) * flipper.length, y: flipper.y + Math.sin(flipper.angle) * flipper.length };
}

export function updateFlipper(flipper, dt) {
  const target = flipper.pressed ? flipper.upAngle : flipper.restAngle;
  const before = flipper.angle;
  const rate = flipper.pressed ? 26 : 15;
  const diff = target - flipper.angle;
  flipper.angle += Math.max(-rate * dt, Math.min(rate * dt, diff));
  flipper.speed = dt > 0 ? (flipper.angle - before) / dt : 0;
}

export function collideBallWithFlipper(ball, flipper, events) {
  const tip = flipperTip(flipper);
  const dx = tip.x - flipper.x, dy = tip.y - flipper.y;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((ball.x - flipper.x) * dx + (ball.y - flipper.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const px = flipper.x + dx * t, py = flipper.y + dy * t;
  const ox = ball.x - px, oy = ball.y - py;
  const dist = Math.hypot(ox, oy), min = ball.r + 7;
  if (dist === 0 || dist >= min) return;
  const nx = ox / dist, ny = oy / dist;
  ball.x = px + nx * min; ball.y = py + ny * min;
  // Surface velocity from the flipper's angular sweep gives the shot its power.
  const rx = px - flipper.x, ry = py - flipper.y;
  const surfVx = -flipper.speed * ry, surfVy = flipper.speed * rx;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 60) {
    ball.vx -= 1.65 * vn * nx; ball.vy -= 1.65 * vn * ny;
    ball.vx += surfVx * 0.85; ball.vy += surfVy * 0.85;
    if (flipper.pressed && Math.abs(flipper.speed) > 3) {
      ball.vy -= 260; ball.vx += flipper.side === "left" ? 90 : -90;
      events.push({ type: "flip", x: px, y: py });
    }
  }
}

export function bindFlipperKeys(flippers, plunger) {
  const left = flippers[0], right = flippers[1];
  const down = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "ArrowLeft" || e.code === "KeyZ") left.pressed = true;
    if (e.code === "ArrowRight" || e.code === "Slash") right.pressed = true;
    if (e.code === "ArrowDown" || e.code === "Space") plunger.charging = true;
  };
  const up = (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyZ") left.pressed = false;
    if (e.code === "ArrowRight" || e.code === "Slash") right.pressed = false;
    if (e.code === "ArrowDown" || e.code === "Space") plunger.release();
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  return { down, up };
}
