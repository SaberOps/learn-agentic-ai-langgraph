// Shared by the build (lesson diagrams) and the browser (graph builder).
export const NODE_W = 140;
export const NODE_H = 48;

// Point where the line from a box's centre to (tx, ty) leaves the box.
export function clip(x, y, tx, ty, gap = 0) {
  const dx = tx - x;
  const dy = ty - y;
  if (!dx && !dy) return [x, y];
  const s = Math.min(
    dx ? (NODE_W / 2 + gap) / Math.abs(dx) : Infinity,
    dy ? (NODE_H / 2 + gap) / Math.abs(dy) : Infinity,
  );
  return [x + dx * s, y + dy * s];
}

// Quadratic curve between two boxes. bend > 0 curves to the left of travel.
export function edgePath(a, b, bend = 0) {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const cx = (a.x + b.x) / 2 + ((b.y - a.y) / len) * bend * 45;
  const cy = (a.y + b.y) / 2 - ((b.x - a.x) / len) * bend * 45;
  const [x1, y1] = clip(a.x, a.y, cx, cy);
  const [x2, y2] = clip(b.x, b.y, cx, cy, 7);
  const r = (n) => Math.round(n * 10) / 10;
  return {
    d: `M${r(x1)} ${r(y1)}Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}`,
    mid: [r((x1 + 2 * cx + x2) / 4), r((y1 + 2 * cy + y2) / 4)],
  };
}
