// Draws roses, leaves and bouquets for the card and the guest page.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Mixes two colours; amount 0 = a, 1 = b. */
export const mix = (a, b, amount) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`; };
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shadow = (c, color, blur) => { const m = c.getTransform(); c.shadowColor = color; c.shadowBlur = blur * Math.hypot(m.a, m.b); };

function petal(c, l, w) {
  c.beginPath();
  c.moveTo(0, l * 0.05);
  c.bezierCurveTo(-w * 1.05, l * 0.12, -w * 1.25, l * 0.98, -w * 0.3, l);
  c.quadraticCurveTo(w * 0.05, l * 0.93, w * 0.32, l * 1.01);
  c.bezierCurveTo(w * 1.25, l * 0.96, w * 1.05, l * 0.12, 0, l * 0.05);
}
// Rings of petals from the outside in: [petals, length, width].
const RINGS = [[6, 1, 0.6], [5, 0.86, 0.56], [5, 0.7, 0.48], [4, 0.55, 0.42], [3, 0.4, 0.33], [3, 0.27, 0.23]];

export function rose(c, x, y, r, color, seed = 1, outline = '') {
  const rnd = random(seed * 7919 + 13);
  const deep = mix(color, '#1a0008', 0.62), dark = mix(color, '#2a0010', 0.32), light = mix(color, '#ffffff', 0.34);
  c.save(); c.translate(x, y); c.rotate(rnd() * 6.28);
  RINGS.forEach(([n, len, wid], ring) => {
    const turn = ring * 0.62 + rnd() * 0.3;
    for (let k = 0; k < n; k++) {
      const l = r * len * (0.94 + rnd() * 0.12), w = r * wid * (0.94 + rnd() * 0.12);
      c.save(); c.rotate(turn + (k * 2 * Math.PI) / n);
      petal(c, l, w);
      if (outline) { c.fillStyle = color; c.fill(); c.strokeStyle = outline; c.lineWidth = 2.6; c.stroke(); } else {
        const g = c.createRadialGradient(0, 0, l * 0.1, 0, l * 0.1, l);
        g.addColorStop(0, deep); g.addColorStop(0.5, dark); g.addColorStop(0.82, color); g.addColorStop(1, light);
        shadow(c, mix(color, '#14000a', 0.72), r * 0.09);
        c.fillStyle = g; c.fill();
        c.shadowColor = 'transparent';
        c.strokeStyle = mix(color, '#ffffff', 0.5); c.globalAlpha = 0.45; c.lineWidth = Math.max(1, r * 0.012); c.stroke(); c.globalAlpha = 1;
      }
      c.restore();
    }
  });
  // The closed heart of the flower: a small spiral.
  c.beginPath();
  for (let a = 0; a < 9.5; a += 0.2) { const q = r * 0.017 * a; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  c.strokeStyle = outline || deep; c.lineWidth = outline ? 2.2 : r * 0.035; c.lineCap = 'round'; c.stroke();
  c.restore();
}

export function leaf(c, x, y, l, angle, color, outline = '') {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 0.2, -l * 0.36, l * 0.68, -l * 0.3, l, 0); c.bezierCurveTo(l * 0.68, l * 0.3, l * 0.2, l * 0.36, 0, 0);
  if (outline) { c.fillStyle = color; c.fill(); c.strokeStyle = outline; c.lineWidth = 2.4; c.stroke(); } else {
    const g = c.createLinearGradient(0, -l * 0.28, 0, l * 0.28);
    g.addColorStop(0, mix(color, '#ffffff', 0.22)); g.addColorStop(0.49, color); g.addColorStop(0.51, mix(color, '#07140a', 0.32)); g.addColorStop(1, mix(color, '#07140a', 0.12));
    shadow(c, 'rgba(0,0,0,.28)', l * 0.06); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = mix(color, '#ffffff', 0.35); c.lineWidth = Math.max(0.8, l * 0.011);
  }
  c.beginPath(); c.moveTo(l * 0.02, 0); c.lineTo(l * 0.94, 0);
  for (let k = 1; k < 5; k++) for (const s of [-1, 1]) { c.moveTo(l * 0.17 * k, 0); c.lineTo(l * (0.17 * k + 0.12), s * l * 0.15); }
  c.globalAlpha = outline ? 0.7 : 0.5; c.stroke();
  c.restore();
}

export function bud(c, x, y, r, angle, color, green, outline = '') {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.strokeStyle = outline || green; c.lineWidth = outline ? 2.4 : r * 0.13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.2, -r * 1.2, 0, -r * 1.7); c.stroke();
  c.translate(0, -r * 1.6);
  for (const [t, w] of [[-0.3, 0.5], [0.3, 0.5], [0, 0.46]]) {
    c.save(); c.rotate(Math.PI + t); petal(c, r * 1.35, r * w);
    if (outline) { c.fillStyle = color; c.fill(); c.stroke(); } else {
      const g = c.createLinearGradient(-r * 0.6, 0, r * 0.6, r); g.addColorStop(0, mix(color, '#1a0008', 0.4)); g.addColorStop(1, mix(color, '#ffffff', 0.25));
      shadow(c, mix(color, '#14000a', 0.7), r * 0.08); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
    }
    c.restore();
  }
  for (const t of [-0.95, 0, 0.95]) leaf(c, 0, r * 0.1, r * 0.85, -Math.PI / 2 + t, outline ? color : green, outline);
  c.restore();
}

/** A eucalyptus twig: round, silvery leaves in pairs along a curved stem. */
export function twig(c, x, y, l, angle, bend, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const at = (u) => [u * l, bend * l * u * u];
  c.strokeStyle = mix(color, '#3b2f20', 0.35); c.lineWidth = Math.max(1.5, l * 0.012);
  c.beginPath(); c.moveTo(0, 0); for (let u = 0.1; u <= 1.001; u += 0.1) c.lineTo(...at(u)); c.stroke();
  for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) {
    const u = k / 8, [px, py] = at(u), q = l * 0.105 * (1.15 - u * 0.6);
    c.save(); c.translate(px, py); c.rotate(Math.atan(2 * bend * u) + s * (1.05 - u * 0.5));
    const tone = mix(color, k % 3 ? '#ffffff' : '#20301f', k % 3 ? 0.08 * (k % 4) : 0.12);
    const g = c.createLinearGradient(0, -q, q * 2, q); g.addColorStop(0, mix(tone, '#ffffff', 0.3)); g.addColorStop(1, tone);
    shadow(c, 'rgba(20,40,20,.25)', q * 0.18); c.fillStyle = g;
    c.beginPath(); c.ellipse(q * 1.05, 0, q, q * 0.74, 0, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(0.6, q * 0.05); c.beginPath(); c.moveTo(q * 0.1, 0); c.lineTo(q * 1.8, 0); c.stroke();
    c.restore();
  }
  c.restore();
}
