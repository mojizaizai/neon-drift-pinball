// table-layout.js — geometry of the Neon Drift table: walls, lanes, bumpers, ramp and drain.
export const TABLE_WIDTH = 640;
export const TABLE_HEIGHT = 960;
export const BALL_RADIUS = 11;
export const LAUNCH_LANE_X = 596;

export function createWallSegments() {
  const walls = [];
  const add = (x1, y1, x2, y2, bounce = 0.35, label = "wall") => walls.push({ x1, y1, x2, y2, bounce, label });
  // Outer cabinet and the curved top arc, approximated with short segments.
  add(36, 920, 36, 220, 0.3, "left-wall");
  add(564, 860, 564, 220, 0.3, "lane-divider-top");
  add(628, 920, 628, 220, 0.3, "right-wall");
  for (let i = 0; i < 12; i++) {
    const a1 = Math.PI + (i / 12) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 12) * Math.PI;
    add(332 + Math.cos(a1) * 296, 220 + Math.sin(a1) * 150, 332 + Math.cos(a2) * 296, 220 + Math.sin(a2) * 150, 0.3, "top-arc");
  }
  // Launch lane floor guide and one-way entry flare.
  add(564, 220, 564, 120, 0.2, "lane-divider-tip");
  add(500, 96, 564, 120, 0.45, "launch-curve-guide");
  // Lower playfield funnels toward the flippers and the centre drain.
  add(36, 760, 150, 856, 0.25, "left-outlane-funnel");
  add(564, 760, 450, 856, 0.25, "right-outlane-funnel");
  add(150, 856, 218, 892, 0.2, "left-flipper-approach");
  add(450, 856, 382, 892, 0.2, "right-flipper-approach");
  // Outlane dividers create the two risky side drains beside the inlanes.
  add(118, 742, 118, 838, 0.3, "left-outlane-divider");
  add(482, 742, 482, 838, 0.3, "right-outlane-divider");
  // Slingshot triangles above each flipper.
  add(168, 700, 228, 748, 0.5, "left-slingshot");
  add(228, 748, 168, 764, 0.3, "left-slingshot-base");
  add(432, 700, 372, 748, 0.5, "right-slingshot");
  add(372, 748, 432, 764, 0.3, "right-slingshot-base");
  // Ramp guard rails on the upper left.
  add(64, 470, 150, 392, 0.3, "ramp-guard-low");
  add(150, 392, 250, 356, 0.3, "ramp-guard-high");
  return walls;
}

export function createPopBumpers() {
  return [
    { x: 185, y: 386, r: 34, color: "#ff2d95", flash: 0, label: "magenta-bumper" },
    { x: 330, y: 336, r: 36, color: "#00e5ff", flash: 0, label: "cyan-bumper" },
    { x: 455, y: 392, r: 34, color: "#ffe600", flash: 0, label: "yellow-bumper" },
  ];
}

export function createRolloverLanes() {
  return [
    { x: 176, y: 178, r: 20, letter: "N", lit: false },
    { x: 300, y: 152, r: 20, letter: "E", lit: false },
    { x: 424, y: 178, r: 20, letter: "O", lit: false },
  ];
}

export function createDropTargets() {
  return [
    { x: 516, y: 470, w: 14, h: 52, down: false, color: "#7cff4f", label: "target-a" },
    { x: 516, y: 540, w: 14, h: 52, down: false, color: "#ff9f1c", label: "target-b" },
    { x: 516, y: 610, w: 14, h: 52, down: false, color: "#c77dff", label: "target-c" },
  ];
}

export const RAMP_ENTRY = { x: 96, y: 452, r: 26 };
export const RAMP_PATH = [
  { x: 96, y: 452 }, { x: 118, y: 360 }, { x: 190, y: 282 },
  { x: 310, y: 238 }, { x: 430, y: 244 }, { x: 492, y: 286 },
];
export const RAMP_EXIT = { x: 492, y: 310 };
export const DRAIN = { x1: 252, x2: 348, y: 944 };
export const SKILL_SHOT = { x: 596, y: 120 };
