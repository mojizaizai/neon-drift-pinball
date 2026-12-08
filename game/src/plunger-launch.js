// plunger-launch.js — spring plunger in the launch lane and the ramp ride.
import { RAMP_PATH } from "./table-layout.js";

export function createPlunger(ball, onLaunch) {
  return {
    power: 0, charging: false, ball,
    update(dt) {
      if (this.charging) this.power = Math.min(1, this.power + dt * 1.15);
    },
    release() {
      if (!this.charging) return;
      this.charging = false;
      if (this.ball.inLane && !this.ball.onRamp) {
        this.ball.vy = -(760 + this.power * 620);
        this.ball.vx = -12 * this.power;
        onLaunch(this.power);
      }
      this.power = 0;
    },
  };
}

export function startRampRide(ball) {
  ball.onRamp = true; ball.rampT = 0; ball.vx = 0; ball.vy = 0;
}

export function updateRampRide(ball, dt, onFinish) {
  ball.rampT += dt / 0.95;
  const segments = RAMP_PATH.length - 1;
  const scaled = Math.min(0.999, Math.max(0, ball.rampT)) * segments;
  const index = Math.floor(scaled), frac = scaled - index;
  const a = RAMP_PATH[index], b = RAMP_PATH[index + 1];
  ball.x = a.x + (b.x - a.x) * frac;
  ball.y = a.y + (b.y - a.y) * frac - Math.sin(frac * Math.PI) * 10;
  ball.trail.unshift({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.pop();
  if (ball.rampT >= 1) {
    ball.onRamp = false;
    ball.x = 492; ball.y = 312; ball.vx = -120; ball.vy = 190;
    onFinish();
  }
}
