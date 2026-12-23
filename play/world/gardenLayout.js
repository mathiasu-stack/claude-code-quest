// gardenLayout.js: where things stand in the Prompt Garden (metres, world
// coordinates; the lobby's front door is at x = 0, z = 11 and you walk out
// towards +z). Plain numbers, no three.js: play.js reads the colliders,
// surfaces.js the footsteps, garden.js everything else.

// The walled garden: the lobby's front wall (north), the Plan War Room's wall
// (west) and two clipped hedges. `inner` is as far as the player can walk;
// the strip between it and the hedge is planted, so nobody stands in a hedge.
export const GARDEN = {
  x0: -10.85, x1: 11.0, z0: 11.15, z1: 33.0,
  inner: { x0: -9.2, x1: 9.2, z1: 31.3 },
  hedge: { w: 0.8, h: 1.25 },
};

// Rows of stepping stones (screen-left is +x when you walk out of the door).
export const STONES = { z0: 16.7, dz: 1.75, dx: 1.95, w: 1.72, d: 1.15 };
export const stoneAt = (row, col, cols = 3) => ({ x: ((cols - 1) / 2 - col) * STONES.dx, z: STONES.z0 + row * STONES.dz });
// The player is "at the board" (panel open) inside this box.
export const PLAY_AREA = { x0: -4.3, x1: 5.2, z0: 13.4, z1: 25.6 };

export const BOARD = { x: 3.95, z: 14.7, rotY: Math.PI + 0.55 };
export const NOTICE = { x: -3.7, z: 24.3, rotY: Math.PI - 0.45 };
export const BELL = { x: 2.25, z: 24.2 };
export const HOME = [-2.5, 26.4];   // where Sprout waits
export const BENCH = { x: 6.0, z: 30.5, rotY: Math.PI };
export const SHED = { x: -7.7, z: 29.9, rotY: Math.PI };
export const BED_H = 0.3;   // raised beds: soil height
export const BEDS = {
  roses: { x: 5.4, z: 27.3, w: 3.2, d: 1.5 },
  tulips: { x: 0, z: 28.1, w: 3.2, d: 1.5 },
  herbs: { x: -5.2, z: 26.9, w: 3.2, d: 1.5 },
};

// Gravel: [x0, x1, z0, z1]
export const PATHS = [
  [-2.3, 2.3, 13.3, 15.5],
  [-3.15, 3.15, 15.5, 25.2],
  [-7.6, 7.6, 24.9, 25.9],
];

export function onStone(x, z, rows = 4) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 3; c++) {
      const s = stoneAt(r, c);
      if (Math.abs(x - s.x) < STONES.w / 2 && Math.abs(z - s.z) < STONES.d / 2) return { row: r, col: c };
    }
  }
  return null;
}

// Step sound outside: 'stone' on the stones and the gravel, else null (grass).
export function gardenFoot(x, z) {
  return PATHS.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d) ? 'stone' : null;
}

const box = (x, z, w, d) => ({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, floor: 1 });
// Everything that stops the player outside and is there from the start.
export function gardenColliders() {
  const g = GARDEN, i = g.inner, R = 0.3;
  return [
    { minX: g.x0 - 0.4, maxX: i.x0 - R, minZ: g.z0, maxZ: g.z1, floor: 1 },
    { minX: i.x1 + R, maxX: g.x1, minZ: g.z0, maxZ: g.z1, floor: 1 },
    { minX: g.x0, maxX: g.x1, minZ: i.z1 + R, maxZ: g.z1 + 0.2, floor: 1 },
    box(BOARD.x, BOARD.z, 1.0, 0.45), box(NOTICE.x, NOTICE.z, 1.1, 0.25), box(BELL.x, BELL.z + 0.02, 0.3, 0.3),
    box(BENCH.x, BENCH.z, 1.4, 0.6), box(SHED.x, SHED.z, 2.1, 2.4),
    ...Object.values(BEDS).map((b) => box(b.x, b.z, b.w, b.d)),
  ];
}
