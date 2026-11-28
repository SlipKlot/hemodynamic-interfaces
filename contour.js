import { cycle } from './scenes-heart.js';

// Landmark path on the LV cutaway, in the half-resolution artwork coordinates
// used by imageAnatomy. Cubic control points follow the base, free wall and apex.
const start = [139, 130];
const wall = [
  [149, 129, 154, 128, 162, 124],
  [176, 115, 191, 120, 202, 129],
  [224, 147, 235, 183, 239, 212],
  [243, 234, 246, 253, 235, 257],
  [224, 261, 205, 251, 192, 238],
  [175, 221, 163, 201, 149, 183],
  [135, 165, 130, 152, 134, 137],
  [135, 132, 136, 131, 139, 130],
];

function displacedX(x, y, volume) {
  // The LV raster uses a piecewise linear horizontal warp per pair of rows.
  // Sample that same map to keep the outline registered with the moving image.
  const row = 38 + 2 * Math.floor((y - 38) / 2);
  const dy = (row - 174) / 89;
  const offset = x - (176 + (row - 174) * .45);
  const distance = Math.abs(offset) / 74;
  if (Math.abs(dy) >= 1 || distance >= 1) return x;
  const weight = distance < .57 ? distance / .57 : (1 - distance) / .43;
  return x + Math.sign(offset) * weight * (volume - 105) * .31 * (1 - dy * dy);
}

function outline(c, volume) {
  c.beginPath();
  c.moveTo(displacedX(start[0], start[1], volume), start[1]);
  let [x0, y0] = start;
  for (const [x1, y1, x2, y2, x3, y3] of wall) {
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, s = 1 - t;
      const x = s ** 3 * x0 + 3*s*s*t*x1 + 3*s*t*t*x2 + t**3*x3;
      const y = s ** 3 * y0 + 3*s*s*t*y1 + 3*s*t*t*y2 + t**3*y3;
      c.lineTo(displacedX(x, y, volume), y);
    }
    x0 = x3;
    y0 = y3;
  }
  c.closePath();
}

export function drawLVContours(c, { t, u, referenceU = 0, w = 1000, h = 500 }) {
  const phase = ((t / .84) % 1 + 1) % 1;
  const volumeAt = load => cycle(2, Math.max(0, Math.min(1, load)), phase).v;
  c.save();
  c.scale(w / 1000, h / 500);
  c.translate(94, 54 - 38 * 1.52);
  c.scale(1.52, 1.52);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  outline(c, volumeAt(u));
  c.setLineDash([]);
  c.strokeStyle = '#301d16'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#ffd386'; c.lineWidth = 2.7; c.stroke();
  outline(c, volumeAt(referenceU));
  // Draw the narrower dashes last so both styles remain visible on coincidence.
  c.setLineDash([4.5, 4.5]);
  c.strokeStyle = '#22303a'; c.lineWidth = 2.25; c.stroke();
  c.strokeStyle = '#f3f8fb'; c.lineWidth = 1.35; c.stroke();
  c.restore();
}
