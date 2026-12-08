// neon-render.js — neon arcade rendering: glowing table, lit bumpers, HUD and score popups.
import { TABLE_WIDTH, TABLE_HEIGHT, RAMP_PATH, DRAIN } from "./table-layout.js";
import { flipperTip } from "./flipper-control.js";

function glowCircle(ctx, x, y, r, color, flash) {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 18 + flash * 34;
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.15, x, y, r);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.35, color); grad.addColorStop(1, "#141428");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTableArt(ctx, time) {
  const bg = ctx.createLinearGradient(0, 0, 0, TABLE_HEIGHT);
  bg.addColorStop(0, "#12052e"); bg.addColorStop(0.5, "#0b1038"); bg.addColorStop(1, "#050514");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  // Cabinet frame.
  ctx.save(); ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 22;
  ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(28, 58, 584, 878, 120); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#ff2d95"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(40, 70, 560, 854, 108); ctx.stroke();
  // Starfield and speed stripes fill the playfield so no area reads empty.
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 42; i++) {
    const x = 60 + ((i * 137) % 480), y = 110 + ((i * 211) % 760);
    ctx.globalAlpha = 0.25 + ((i * 7) % 10) / 18; ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 10;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(90 + i * 22, 860); ctx.lineTo(300, 430); ctx.stroke(); }
  ctx.restore();
  // Centre artwork.
  ctx.save(); ctx.translate(300, 505); ctx.rotate(-0.06);
  ctx.font = "900 54px Arial"; ctx.textAlign = "center";
  ctx.shadowColor = "#ff2d95"; ctx.shadowBlur = 24; ctx.fillStyle = "#ff71ce";
  ctx.fillText("NEON", 0, -12); ctx.fillStyle = "#6ef3ff"; ctx.fillText("DRIFT", 0, 44);
  ctx.font = "700 17px Arial"; ctx.fillStyle = "#ffe600"; ctx.fillText("★ TURBO RAMP 2500 ★", 0, 76);
  ctx.restore();
  // Animated chevrons point at the ramp.
  ctx.fillStyle = `rgba(124,255,79,${0.55 + Math.sin(time * 5) * 0.3})`;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(76 + i * 6, 500 + i * 4); ctx.lineTo(112, 470); ctx.lineTo(116, 506); ctx.fill(); }
}

function drawRamp(ctx) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = "#7cff4f"; ctx.shadowBlur = 18;
  ctx.strokeStyle = "#173d1d"; ctx.lineWidth = 30;
  ctx.beginPath(); RAMP_PATH.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = "#7cff4f"; ctx.lineWidth = 5;
  ctx.beginPath(); RAMP_PATH.forEach((p, i) => i ? ctx.lineTo(p.x, p.y - 13) : ctx.moveTo(p.x, p.y - 13)); ctx.stroke();
  ctx.strokeStyle = "#d8ffb0"; ctx.lineWidth = 3;
  ctx.beginPath(); RAMP_PATH.forEach((p, i) => i ? ctx.lineTo(p.x, p.y + 13) : ctx.moveTo(p.x, p.y + 13)); ctx.stroke();
  ctx.fillStyle = "#7cff4f"; ctx.font = "900 18px Arial"; ctx.textAlign = "center";
  ctx.fillText("RAMP → 2500", 306, 214);
  ctx.restore();
}

function drawHud(ctx, state, plunger) {
  ctx.save();
  ctx.fillStyle = "rgba(3,3,18,.92)"; ctx.fillRect(0, 0, TABLE_WIDTH, 58);
  ctx.font = "900 30px Arial"; ctx.textAlign = "left"; ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 12;
  ctx.fillText(`SCORE ${state.score.toLocaleString()}`, 18, 40);
  ctx.shadowBlur = 0; ctx.font = "900 21px Arial"; ctx.textAlign = "right";
  ctx.fillStyle = "#ffe600"; ctx.fillText(`x${state.multiplier} MULT`, 622, 26);
  ctx.fillStyle = "#ff71ce"; ctx.font = "800 17px Arial";
  ctx.fillText(`BALL ${Math.min(3, state.ballNumber)}/3  ●`.repeat(1), 622, 49);
  ctx.restore();
  if (state.messageTimer > 0) {
    ctx.save(); ctx.font = "900 25px Arial"; ctx.textAlign = "center";
    ctx.shadowColor = "#ffe600"; ctx.shadowBlur = 16; ctx.fillStyle = "#fff176";
    ctx.fillText(state.message, 300, 632); ctx.restore();
  }
  // Plunger power meter in the lane.
  ctx.fillStyle = "#1b1b33"; ctx.fillRect(580, 700, 32, 150);
  ctx.fillStyle = "#ff2d95"; ctx.fillRect(580, 850 - plunger.power * 150, 32, plunger.power * 150);
  ctx.save(); ctx.translate(600, 690); ctx.rotate(0); ctx.font = "800 13px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("PWR", 0, 0); ctx.restore();
}

export function renderScene(ctx, world, time) {
  const { ball, bumpers, lanes, targets, flippers, state, plunger, particles } = world;
  drawTableArt(ctx, time);
  drawRamp(ctx);
  // Launch lane.
  ctx.fillStyle = "rgba(0,229,255,.10)"; ctx.fillRect(570, 84, 52, 838);
  ctx.fillStyle = "#cfd8dc"; ctx.fillRect(578, 892, 36, 12);
  ctx.fillStyle = "#ff2d95"; ctx.fillRect(584, 904 + (1 - plunger.power) * -18, 24, 22);
  // Rollover lanes NEO.
  for (const lane of lanes) {
    ctx.save(); ctx.shadowColor = lane.lit ? "#ffe600" : "#335"; ctx.shadowBlur = lane.lit ? 22 : 4;
    ctx.fillStyle = lane.lit ? "#ffe600" : "#20264d"; ctx.beginPath(); ctx.arc(lane.x, lane.y, lane.r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = lane.lit ? "#111" : "#fff"; ctx.font = "900 22px Arial"; ctx.textAlign = "center"; ctx.fillText(lane.letter, lane.x, lane.y + 8); ctx.restore();
  }
  for (const bumper of bumpers) glowCircle(ctx, bumper.x, bumper.y, bumper.r, bumper.color, bumper.flash);
  // Drop targets.
  for (const target of targets) {
    if (target.down) continue;
    ctx.save(); ctx.shadowColor = target.color; ctx.shadowBlur = 14; ctx.fillStyle = target.color;
    ctx.fillRect(target.x, target.y, target.w, target.h); ctx.restore();
  }
  // Guides, outlanes and drain labels.
  ctx.strokeStyle = "#8e9aaf"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(118, 742); ctx.lineTo(118, 838); ctx.moveTo(482, 742); ctx.lineTo(482, 838); ctx.stroke();
  ctx.font = "900 16px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#ff5252";
  ctx.fillText("▼ DRAIN ▼", 300, 936);
  ctx.fillStyle = "#7cff4f"; ctx.fillText("INLANE", 168, 724); ctx.fillText("INLANE", 432, 724);
  ctx.fillStyle = "#ff9f1c"; ctx.fillText("OUTLANE", 76, 724); ctx.fillText("OUTLANE", 524, 724);
  // Slingshots.
  ctx.fillStyle = "#5e35b1";
  ctx.beginPath(); ctx.moveTo(168, 700); ctx.lineTo(228, 748); ctx.lineTo(168, 764); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(432, 700); ctx.lineTo(372, 748); ctx.lineTo(432, 764); ctx.closePath(); ctx.fill();
  // Particles from bumper hits.
  for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 5, 5); }
  ctx.globalAlpha = 1;
  // Flippers.
  for (const flipper of flippers) {
    const tip = flipperTip(flipper);
    ctx.save(); ctx.shadowColor = "#ffea00"; ctx.shadowBlur = 16; ctx.strokeStyle = "#fff59d"; ctx.lineWidth = 17; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(flipper.x, flipper.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = "#ff2d95"; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }
  // Ball with motion trail.
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    const t = ball.trail[i]; ctx.globalAlpha = 0.05 + (ball.trail.length - i) * 0.012;
    ctx.fillStyle = "#b3e5fc"; ctx.beginPath(); ctx.arc(t.x, t.y, ball.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const ballGrad = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 2, ball.x, ball.y, ball.r + 3);
  ballGrad.addColorStop(0, "#ffffff"); ballGrad.addColorStop(0.55, "#cfd8dc"); ballGrad.addColorStop(1, "#607d8b");
  ctx.save(); ctx.shadowColor = "#fff"; ctx.shadowBlur = 14; ctx.fillStyle = ballGrad;
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // Score popups float above the action.
  ctx.textAlign = "center";
  for (const popup of state.popups) {
    ctx.save(); ctx.globalAlpha = Math.max(0, popup.life); ctx.font = "900 24px Arial";
    ctx.shadowColor = "#ffe600"; ctx.shadowBlur = 12; ctx.fillStyle = "#fff176"; ctx.fillText(popup.text, popup.x, popup.y); ctx.restore();
  }
  if (state.gameOver) {
    ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(50, 380, 500, 190);
    ctx.font = "900 48px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#ff71ce"; ctx.fillText("GAME OVER", 300, 452);
    ctx.font = "900 30px Arial"; ctx.fillStyle = "#fff"; ctx.fillText(`FINAL ${state.score.toLocaleString()}`, 300, 502);
    ctx.font = "700 19px Arial"; ctx.fillStyle = "#ffe600"; ctx.fillText("PRESS ENTER TO PLAY AGAIN", 300, 540);
  }
  drawHud(ctx, state, plunger);
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "700 14px Arial"; ctx.textAlign = "center";
  ctx.fillText("←/Z LEFT FLIPPER    →// RIGHT FLIPPER    HOLD ↓/SPACE TO LAUNCH", 300, 956);
  void DRAIN;
}
