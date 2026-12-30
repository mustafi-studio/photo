// Ornaments for engagements, birthdays and other occasions. All are drawn for the left corner and mirrored by design.js.
import { mix } from './roses.js';
const TAU = Math.PI * 2;

export function heart(c, x, y, r, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.beginPath(); c.moveTo(0, r * 0.9);
  c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.85, -r * 1.1, 0, -r * 0.42); c.bezierCurveTo(r * 0.85, -r * 1.1, r * 1.5, -r * 0.1, 0, r * 0.9);
  c.fill(); c.restore();
}

export function balloon(c, x, y, r, color, sx, sy) { // sx, sy: where the string ends
  c.strokeStyle = mix(color, '#777777', 0.45); c.lineWidth = Math.max(1.5, r * 0.03);
  c.beginPath(); c.moveTo(x, y + r * 1.25); c.bezierCurveTo(x + r * 0.35, y + r * 1.9, sx - r * 0.3, sy - r, sx, sy); c.stroke();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.25);
  g.addColorStop(0, mix(color, '#ffffff', 0.75)); g.addColorStop(0.3, mix(color, '#ffffff', 0.18)); g.addColorStop(0.75, color); g.addColorStop(1, mix(color, '#000000', 0.28));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x, y + r * 1.16); c.bezierCurveTo(x - r * 0.7, y + r * 0.85, x - r, y + r * 0.35, x - r, y - r * 0.08);
  c.bezierCurveTo(x - r, y - r * 1.35, x + r, y - r * 1.35, x + r, y - r * 0.08); c.bezierCurveTo(x + r, y + r * 0.35, x + r * 0.7, y + r * 0.85, x, y + r * 1.16); c.fill();
  c.beginPath(); c.moveTo(x, y + r * 1.1); c.lineTo(x - r * 0.12, y + r * 1.29); c.lineTo(x + r * 0.12, y + r * 1.29); c.fill();
}

export function gift(c, x, y, w, h, color, ribbon) { // x, y: bottom left
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, mix(color, '#ffffff', 0.15)); g.addColorStop(1, mix(color, '#000000', 0.12));
  c.fillStyle = g; c.fillRect(x, y - h, w, h);
  c.fillStyle = mix(color, '#000000', 0.1); c.fillRect(x - w * 0.05, y - h * 1.02, w * 1.1, h * 0.2);
  c.fillStyle = ribbon; c.fillRect(x + w * 0.42, y - h * 1.02, w * 0.16, h * 1.02);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + w / 2, y - h); c.bezierCurveTo(x + w / 2 + s * w * 0.12, y - h * 1.45, x + w / 2 + s * w * 0.5, y - h * 1.4, x + w / 2 + s * w * 0.36, y - h * 1.08); c.closePath(); c.fill(); }
}

export function cloud(c, x, y, r, color) {
  c.fillStyle = color; c.beginPath();
  for (const [dx, dy, q] of [[0, 0, 0.62], [-0.72, 0.2, 0.42], [0.74, 0.18, 0.46], [0.36, -0.22, 0.5], [-0.36, -0.12, 0.46]]) { c.moveTo(x + dx * r + q * r, y + dy * r); c.arc(x + dx * r, y + dy * r, q * r, 0, TAU); }
  c.fill(); c.beginPath(); c.roundRect(x - r * 1.12, y + r * 0.12, r * 2.3, r * 0.5, r * 0.25); c.fill();
}

export function snowflake(c, x, y, r) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineWidth = Math.max(1.6, r * 0.07); c.beginPath();
  for (let k = 0; k < 6; k++) {
    const p = (l, a) => [Math.cos(a) * l, Math.sin(a) * l], a = (k * Math.PI) / 3 + 0.2;
    c.moveTo(0, 0); c.lineTo(...p(r, a));
    for (const u of [0.45, 0.7]) for (const s of [-1, 1]) { const [bx, by] = p(r * u, a), [ex, ey] = p(r * 0.27, a + s * 0.85); c.moveTo(bx, by); c.lineTo(bx + ex, by + ey); }
  }
  c.stroke(); c.restore();
}

export function cap(c, x, y, r, angle, color, tassel) { // graduation cap
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = mix(color, '#000000', 0.25); c.beginPath(); c.moveTo(-r * 0.55, 0); c.lineTo(-r * 0.55, r * 0.48); c.quadraticCurveTo(0, r * 0.82, r * 0.55, r * 0.48); c.lineTo(r * 0.55, 0); c.fill();
  c.fillStyle = color; c.beginPath(); c.moveTo(0, -r * 0.46); c.lineTo(r * 1.08, 0); c.lineTo(0, r * 0.46); c.lineTo(-r * 1.08, 0); c.fill();
  c.strokeStyle = c.fillStyle = tassel; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.82, r * 0.12); c.lineTo(r * 0.82, r * 0.62); c.stroke();
  c.beginPath(); c.moveTo(r * 0.82, r * 0.55); c.lineTo(r * 0.72, r * 0.95); c.lineTo(r * 0.92, r * 0.95); c.fill();
  c.restore();
}

export function cake(c, x, y, w, color) { // x: middle, y: bottom
  const tier = (tw, top, h, tone) => {
    c.fillStyle = tone; c.beginPath(); c.roundRect(x - tw / 2, y - top, tw, h, 8); c.fill();
    c.fillStyle = mix(tone, '#ffffff', 0.7); c.beginPath(); c.roundRect(x - tw / 2 - 4, y - top - 4, tw + 8, h * 0.26, 10); c.fill();
    const n = Math.round(tw / 26); for (let k = 0; k < n; k++) { c.beginPath(); c.arc(x - tw / 2 + (k + 0.5) * (tw / n), y - top + h * 0.22, tw / n / 2.1, 0, Math.PI); c.fill(); }
  };
  tier(w, w * 0.42, w * 0.42, color); tier(w * 0.66, w * 0.76, w * 0.34, mix(color, '#ffffff', 0.32));
  for (const [k, tone] of [[-1, '#ffb703'], [0, '#2ec4b6'], [1, '#8e7dff']]) {
    const px = x + k * w * 0.2; c.fillStyle = tone; c.fillRect(px - w * 0.022, y - w * 0.99, w * 0.044, w * 0.22);
    c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(px, y - w * 1.14); c.quadraticCurveTo(px + w * 0.06, y - w * 1.02, px, y - w); c.quadraticCurveTo(px - w * 0.06, y - w * 1.02, px, y - w * 1.14); c.fill();
  }
}

export function rings(c, x, y, r, gold) { // two joined rings, the left one with a stone
  c.lineWidth = r * 0.17;
  const ring = (cx, from, to) => { const g = c.createLinearGradient(cx - r, y - r, cx + r, y + r); g.addColorStop(0, mix(gold, '#ffffff', 0.5)); g.addColorStop(0.5, gold); g.addColorStop(1, mix(gold, '#3a2400', 0.35)); c.strokeStyle = g; c.beginPath(); c.arc(cx, y, r, from, to); c.stroke(); };
  ring(x - r * 0.62, 0, TAU); ring(x + r * 0.62, 0, TAU); ring(x - r * 0.62, -1.2, 0.2);
  const sx = x - r * 1.05, sy = y - r * 1.22, q = r * 0.42;
  c.fillStyle = '#dff1fb'; c.strokeStyle = '#8fb8cf'; c.lineWidth = r * 0.04;
  c.beginPath(); c.moveTo(sx - q, sy - q * 0.2); c.lineTo(sx - q * 0.55, sy - q * 0.75); c.lineTo(sx + q * 0.55, sy - q * 0.75); c.lineTo(sx + q, sy - q * 0.2); c.lineTo(sx, sy + q * 0.85); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(sx - q, sy - q * 0.2); c.lineTo(sx + q, sy - q * 0.2); c.moveTo(sx - q * 0.35, sy - q * 0.2); c.lineTo(sx, sy + q * 0.85); c.lineTo(sx + q * 0.35, sy - q * 0.2); c.stroke();
}
