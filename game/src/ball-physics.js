// ball-physics.js — weighted ball simulation: gravity, segment and circle collisions.
export const GRAVITY = 980;
const MAX_SPEED = 1250;

export function createBall() {
  return { x: 596, y: 884, vx: 0, vy: 0, r: 11, inLane: true, onRamp: false, rampT: 0, trail: [] };
}

export function resetBallToPlunger(ball) {
  ball.x = 596; ball.y = 884; ball.vx = 0; ball.vy = 0;
  ball.inLane = true; ball.onRamp = false; ball.rampT = 0; ball.trail.length = 0;
}

function clampSpeed(ball) {
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > MAX_SPEED) { ball.vx = (ball.vx / speed) * MAX_SPEED; ball.vy = (ball.vy / speed) * MAX_SPEED; }
}

export function collideBallWithSegment(ball, seg, events) {
  const dx = seg.x2 - seg.x1, dy = seg.y2 - seg.y1;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((ball.x - seg.x1) * dx + (ball.y - seg.y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const px = seg.x1 + dx * t, py = seg.y1 + dy * t;
  const ox = ball.x - px, oy = ball.y - py;
  const dist = Math.hypot(ox, oy);
  if (dist === 0 || dist >= ball.r) return;
  const nx = ox / dist, ny = oy / dist;
  ball.x = px + nx * ball.r; ball.y = py + ny * ball.r;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + seg.bounce) * vn * nx;
    ball.vy -= (1 + seg.bounce) * vn * ny;
    ball.vx *= 0.985; ball.vy *= 0.985;
    if (seg.label.includes("slingshot") && vn < -120) events.push({ type: "slingshot", x: px, y: py });
  }
}

export function collideBallWithBumper(ball, bumper, events) {
  const ox = ball.x - bumper.x, oy = ball.y - bumper.y;
  const dist = Math.hypot(ox, oy), min = ball.r + bumper.r;
  if (dist === 0 || dist >= min) return;
  const nx = ox / dist, ny = oy / dist;
  ball.x = bumper.x + nx * min; ball.y = bumper.y + ny * min;
  const kick = 560;
  ball.vx = nx * kick + ball.vx * 0.25;
  ball.vy = ny * kick + ball.vy * 0.25;
  bumper.flash = 1;
  events.push({ type: "bumper", x: bumper.x, y: bumper.y, bumper });
}

export function stepBallPhysics(ball, walls, bumpers, dt, events) {
  if (ball.onRamp) return;
  ball.vy += GRAVITY * dt;
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  ball.vx *= 0.999; ball.vy *= 0.999;
  clampSpeed(ball);
  for (const wall of walls) collideBallWithSegment(ball, wall, events);
  for (const bumper of bumpers) collideBallWithBumper(ball, bumper, events);
  ball.trail.unshift({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.pop();
  if (ball.x < 570) ball.inLane = false;
}
