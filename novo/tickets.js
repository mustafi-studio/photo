// The wide card that looks like an admission ticket: paper with a stub, a perforation and cut-out corners or sides.
import { mix } from './roses.js';
import { heart } from './ornaments.js';
import { photoImage } from './photos.js';

export const WW = 1748, WH = 1240; // A6 on its side
export const stubAt = (spec) => (spec.kind === 'notch' ? 1040 : 1085); // where the stub begins
const M = 44;

// The outline, `i` pixels further in. Cut-outs keep their centre, so inner lines run parallel to the edge.
function outline(c, kind, i, [x0, y0, x1, y1], stub) {
  const mid = (y0 + y1) / 2, r = kind === 'cut' ? 74 : 0, side = kind === 'notch' ? 78 : 0, n = 26;
  const bite = (x, y, radius, from, to) => { const o = Math.asin(i / (radius + i)); c.arc(x, y, radius + i, from - o, to + o, true); };
  const corner = (x, y, k) => {
    if (r) { bite(x, y, r, [Math.PI / 2, Math.PI, 1.5 * Math.PI, 0][k] , [0, Math.PI / 2, Math.PI, -Math.PI / 2][k]); return; }
    const q = Math.max(4, 20 - i / 2), sx = k === 0 || k === 3 ? 1 : -1, sy = k < 2 ? 1 : -1;
    c.arc(x + sx * (i + q), y + sy * (i + q), q, [Math.PI, 1.5 * Math.PI, 0, Math.PI / 2][k], [1.5 * Math.PI, 2 * Math.PI, Math.PI / 2, Math.PI][k]);
  };
  c.beginPath();
  corner(x0, y0, 0);
  if (stub && !i) c.arc(stub, y0, n, Math.PI, 0, true);
  corner(x1, y0, 1);
  if (side) bite(x1, mid, side, 1.5 * Math.PI, Math.PI / 2);
  corner(x1, y1, 2);
  if (stub && !i) c.arc(stub, y1, n, 0, Math.PI, true);
  corner(x0, y1, 3);
  if (side) bite(x0, mid, side, Math.PI / 2, -Math.PI / 2);
  c.closePath();
}

/** Draws the empty ticket. `size` is the canvas; without `stub` it is the plain front the guest page shows. */
export function drawTicket(c, d, spec, [w, h], stub) {
  const area = [M, M, w - M, h - M], paper = photoImage('paper'), art = photoImage(spec.art);
  if (stub) {
    c.fillStyle = spec.kind === 'pass' ? mix(d.accent, '#ffffff', 0.72) : d.accent; c.fillRect(0, 0, w, h);
    if (spec.kind === 'stripes') { c.fillStyle = mix(d.accent, '#ffffff', 0.86); for (let x = -h; x < w; x += 96) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 48, h); c.lineTo(x + 48 + h, 0); c.lineTo(x + h, 0); c.fill(); } }
  }
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 7; c.fillStyle = d.paper;
  outline(c, spec.kind, 0, area, stub); c.fill(); c.restore();
  c.save(); outline(c, spec.kind, 0, area, stub); c.clip();
  if (paper && !spec.clean) { c.globalCompositeOperation = 'multiply'; c.drawImage(paper, 0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
  if (spec.kind === 'pass') { c.fillStyle = d.accent; c.fillRect(0, M, w, stub ? 150 : 70); }
  if (art) {
    const s = 0.52, q = 620; // the bouquets from the corners of the picture
    c.drawImage(art, 0, 0, q, q, M, M, q * s, q * s);
    c.drawImage(art, art.width - q, art.height - q, q, q, w - M - q * s, h - M - q * s, q * s, q * s);
  }
  c.restore();
  c.strokeStyle = d.ink;
  if (spec.kind !== 'pass') {
    c.globalAlpha = 0.85; c.lineWidth = 5; outline(c, spec.kind, 20, area, stub); c.stroke();
    c.globalAlpha = 0.6; c.lineWidth = 2; outline(c, spec.kind, 31, area, stub); c.stroke(); c.globalAlpha = 1;
  }
  if (stub) {
    c.save(); c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash([0.1, 19]); c.globalAlpha = 0.7;
    c.beginPath(); c.moveTo(stub, M + 48); c.lineTo(stub, h - M - 40); c.stroke(); c.restore();
  }
}

/** The narrow strip on the left with the date running upwards; a film strip in the cinema design. */
export function drawEdge(c, d, spec, label, font) {
  const x = M + 46, y0 = M + 100, y1 = WH - M - 100, film = spec.kind === 'film', w = 92;
  c.save();
  if (film) {
    c.fillStyle = d.ink; c.fillRect(M + 31, M + 31, w + 18, WH - 2 * M - 62);
    c.fillStyle = d.paper; for (let y = M + 50; y < WH - M - 60; y += 44) for (const q of [M + 38, M + 31 + w - 5]) { c.beginPath(); c.roundRect(q, y, 16, 24, 4); c.fill(); }
  } else if (spec.kind === 'notch') { for (const [a, b] of [[M + 31, WH / 2 - 150], [WH / 2 + 150, WH - M - 31]]) { c.strokeStyle = d.ink; c.lineWidth = 2; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x + w, a); c.lineTo(x + w, b); c.stroke(); } } else { c.strokeStyle = d.ink; c.lineWidth = 2; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x + w, spec.kind === 'cut' ? y0 - 65 : spec.kind === 'pass' ? M + 190 : M + 31); c.lineTo(x + w, spec.kind === 'cut' ? y1 + 65 : WH - M - 31); c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = film ? d.paper : d.dateColor; c.textAlign = 'center'; c.textBaseline = 'middle';
  const put = (value, y, room) => { let px = 44; do { c.font = font(px); px -= 2; } while (c.measureText(value).width > room && px > 14); c.save(); c.translate(film ? M + 31 + w / 2 + 9 : x + w / 2 - 2, y); c.rotate(-Math.PI / 2); c.fillText(value, 0, 0); c.restore(); };
  if (spec.kind === 'notch') { if (!spec.art) put(label, 300, 290); put(label, WH - 300, 290); } else put(label, WH / 2, 820);
  c.restore();
}

export const star = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
export { heart };
