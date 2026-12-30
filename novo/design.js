// Everything that decides how the printed card looks: ready-made designs, fonts, ornaments and the QR code style.
export const W = 1240, H = 1748;
const FONTS = {
  cormorant: "'Cormorant', serif", playfair: "'Playfair', serif", montserrat: "'Montserrat', sans-serif",
  pinyon: "'Pinyon', cursive", vibes: "'Great Vibes', cursive", dancing: "'Dancing', cursive",
};
const BASE = {
  headline: '', titleFont: 'cormorant', titleSize: '80', titleBold: false, titleItalic: false,
  nameFont: 'pinyon', nameSize: '140', nameBold: false, nameItalic: false, dateSize: '54', align: 'center',
  paper: '#ffffff', ink: '#000000', qrColor: '#000000', accent: '#b8923e', frame: 'none', qrShape: 'square',
};
export const DESIGNS = {
  classic: BASE,
  gold: { ...BASE, nameFont: 'vibes', paper: '#fffaf0', ink: '#3a2e1a', qrColor: '#3a2e1a', accent: '#b8923e', frame: 'double' },
  rose: { ...BASE, titleFont: 'playfair', titleSize: '68', titleItalic: true, nameFont: 'vibes', paper: '#fdf1f1', ink: '#6b2f3c', qrColor: '#6b2f3c', accent: '#d99aa5', frame: 'flowers', qrShape: 'dots' },
  sage: { ...BASE, titleFont: 'playfair', titleSize: '68', nameFont: 'dancing', nameSize: '130', paper: '#f3f6ef', ink: '#2f4a36', qrColor: '#2f4a36', accent: '#8aa583', frame: 'leaves', qrShape: 'rounded' },
  night: { ...BASE, nameFont: 'vibes', paper: '#14213d', ink: '#f4e3b2', qrColor: '#14213d', accent: '#d4af5a', frame: 'stars', qrShape: 'rounded' },
  modern: { ...BASE, titleFont: 'montserrat', titleSize: '58', titleBold: true, nameFont: 'montserrat', nameSize: '96', nameBold: true, dateSize: '44', ink: '#111111', qrColor: '#111111', accent: '#c8102e', frame: 'bars' },
  party: { ...BASE, titleFont: 'montserrat', titleSize: '58', titleBold: true, nameFont: 'dancing', nameSize: '150', nameBold: true, paper: '#fffdf5', ink: '#2b2d6e', qrColor: '#2b2d6e', accent: '#ff6b6b', frame: 'confetti', qrShape: 'dots' },
  vintage: { ...BASE, titleFont: 'playfair', titleSize: '66', nameFont: 'playfair', nameSize: '110', nameItalic: true, paper: '#f4ead7', ink: '#4a3423', qrColor: '#4a3423', accent: '#8c6239', frame: 'corners' },
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Phones need a dark code on a light ground: otherwise use white behind it, and black if the colour itself is too pale.
const readable = (dark, light) => (luminance(light) + 0.05) / (luminance(dark) + 0.05) >= 4.5;
export function qrColors(dark, paper) {
  if (readable(dark, paper)) return { dark, light: paper };
  return { dark: readable(dark, '#ffffff') ? dark : '#000000', light: '#ffffff' };
}

const fontOf = (d, part, px) => `${d[`${part}Italic`] ? 'italic ' : ''}${d[`${part}Bold`] ? '700 ' : ''}${px}px ${FONTS[d[`${part}Font`]] || FONTS.cormorant}`;
export const loadFonts = (d, title, names) => Promise.all([
  document.fonts.load(fontOf(d, 'title', 80), title), document.fonts.load(fontOf(d, 'name', 140), names || 'A'), document.fonts.load("30px 'Montserrat'", 'Ač'),
]);

function drawQr(c, code, d, x, y, box) {
  const { dark, light } = qrColors(d.qrColor, d.paper);
  c.fillStyle = light;
  c.fillRect(x, y, box, box);
  c.fillStyle = dark;
  const n = code.modules.size, s = Math.floor(box / (n + 8));
  const x0 = x + Math.round((box - s * n) / 2), y0 = y + Math.round((box - s * n) / 2);
  const square = (px, py, w, r) => { c.beginPath(); c.roundRect(px, py, w, w, r); c.fill(); };
  const finder = (i, j) => (i < 7 && (j < 7 || j >= n - 7)) || (i >= n - 7 && j < 7);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (!code.modules.get(i, j) || (d.qrShape !== 'square' && finder(i, j))) continue;
    if (d.qrShape === 'dots') square(x0 + j * s, y0 + i * s, s, s * 0.5);
    else if (d.qrShape === 'rounded') square(x0 + j * s, y0 + i * s, s, s * 0.3);
    else c.fillRect(x0 + j * s, y0 + i * s, s, s);
  }
  if (d.qrShape === 'square') return;
  // The three corner marks stay solid shapes, so phones find the code just as easily.
  for (const [i, j] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const px = x0 + j * s, py = y0 + i * s;
    square(px, py, 7 * s, 1.6 * s);
    c.fillStyle = light; square(px + s, py + s, 5 * s, 1.1 * s);
    c.fillStyle = dark; square(px + 2 * s, py + 2 * s, 3 * s, 0.7 * s);
  }
}

function leaf(c, x, y, len, angle) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len / 2, -len * 0.35, len, 0); c.quadraticCurveTo(len / 2, len * 0.35, 0, 0); c.fill();
  c.restore();
}
function flower(c, x, y, r, accent, paper) {
  c.fillStyle = accent;
  for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.48, 0, 7); c.fill(); }
  c.fillStyle = paper; c.beginPath(); c.arc(x, y, r * 0.26, 0, 7); c.fill();
}
function star(c, x, y, r) {
  c.beginPath();
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = k % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.fill();
}
// Draws the same corner twice, mirrored left and right.
const both = (c, fn) => { fn(); c.save(); c.translate(W, 0); c.scale(-1, 1); fn(); c.restore(); };
const corner = (c, y, s) => both(c, () => { c.lineWidth = 5; c.beginPath(); c.moveTo(45, y + s * 230); c.lineTo(45, y); c.lineTo(275, y); c.stroke(); c.strokeRect(62, s > 0 ? y + 17 : y - 47, 30, 30); });
function confetti(c, d, top) {
  const colors = [d.accent, '#ffd166', '#06d6a0', '#118ab2'];
  for (let k = 0; k < (top ? 40 : 80); k++) {
    const a = (k * 0.618034) % 1, b = (k * 0.754878) % 1;
    c.fillStyle = colors[(k * 7 + (k >> 2)) % 4];
    c.save();
    if (top) c.translate(20 + a * (W - 40), 15 + b * 75); else c.translate(k % 2 ? 20 + a * 370 : W - 20 - a * 370, 1445 + b * 285);
    c.rotate(k);
    if (k % 5 === 0) { c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); } else c.fillRect(-12, -5, 24, 10);
    c.restore();
  }
}
// Top ornaments stay above y=100, bottom ones below y=1430 and beside the logo (x 420–820): never on text or code.
// `corner` ornaments (bottomArt) shrink and move up when the contact line needs the bottom edge.
const FRAMES = {
  none: {},
  line: { all(c) { c.lineWidth = 4; c.strokeRect(45, 45, W - 90, H - 90); } },
  double: { all(c) { c.lineWidth = 7; c.strokeRect(38, 38, W - 76, H - 76); c.lineWidth = 2; c.strokeRect(56, 56, W - 112, H - 112); } },
  corners: { top: (c) => corner(c, 45, 1), bottom: (c) => corner(c, H - 45, -1) },
  bars: { top: (c) => c.fillRect(0, 0, W, 48), bottom: (c) => c.fillRect(0, H - 48, W, 48) },
  leaves: {
    top: (c) => both(c, () => { for (let k = 0; k < 5; k++) leaf(c, 40 + k * 60, 40, 60, 0.45); }),
    bottomArt: (c) => both(c, () => {
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(40, H - 300); c.quadraticCurveTo(60, H - 60, 350, H - 50); c.stroke();
      for (let k = 0; k <= 7; k++) {
        const u = k / 7, v = 1 - u, x = v * v * 40 + 2 * v * u * 60 + u * u * 350, y = H - (v * v * 300 + 2 * v * u * 60 + u * u * 50);
        const a = Math.atan2(v * 240 + u * 10, v * 20 + u * 290);
        leaf(c, x, y, k > 5 ? 50 : 78, a - 0.9); if (k > 1) leaf(c, x, y, 44, a + 0.8);
      }
    }),
  },
  flowers: {
    top: (c, d) => both(c, () => { flower(c, 50, 48, 44, d.accent, d.paper); flower(c, 130, 40, 28, d.accent, d.paper); }),
    bottomArt: (c, d) => both(c, () => {
      c.fillStyle = d.accent; c.globalAlpha = 0.55;
      for (const [x, y, l, a] of [[150, 1600, 120, -1.2], [230, 1640, 120, -0.5], [90, 1540, 100, -1.7], [300, 1690, 90, -0.2]]) leaf(c, x, y, l, a);
      c.globalAlpha = 1;
      for (const [x, y, r] of [[110, 1640, 90], [235, 1690, 56], [60, 1520, 52], [335, 1705, 36]]) flower(c, x, y, r, d.accent, d.paper);
    }),
  },
  stars: {
    top: (c) => both(c, () => { for (const [x, y, r] of [[70, 60, 34], [190, 50, 16], [330, 66, 22], [480, 45, 12]]) star(c, x, y, r); }),
    bottomArt: (c) => both(c, () => { for (const [x, y, r] of [[90, 1500, 20], [210, 1580, 38], [70, 1660, 26], [330, 1500, 14], [350, 1680, 22], [160, 1690, 12]]) star(c, x, y, r); }),
  },
  confetti: { top: (c, d) => confetti(c, d, true), bottomArt: (c, d) => confetti(c, d, false) },
};
export const FRAME_NAMES = Object.keys(FRAMES);

/** The ornament at the top or bottom edge of the guest page; null when the design has none there. */
export function strip(d, where) {
  const f = FRAMES[d.frame], draw = where === 'top' ? f.top : f.bottomArt || f.bottom;
  if (!draw) return null;
  const h = f.bottomArt && where === 'bottom' ? 320 : 110;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: h, className: 'strip' });
  const c = canvas.getContext('2d');
  if (where === 'bottom') c.translate(0, h - H);
  c.fillStyle = c.strokeStyle = d.accent;
  draw(c, d);
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

// The part of a design the guest page shows travels in the QR code as "1-gfffaf0-b1": the ready-made design,
// then only what differs from it. Printed codes depend on this: only ever ADD designs, fonts, frames and letters at the end.
const LETTERS = { a: 'titleFont', b: 'titleBold', c: 'titleItalic', d: 'nameFont', e: 'nameBold', f: 'nameItalic', g: 'paper', h: 'ink', i: 'accent', j: 'frame', k: 'align', l: 'titleSize', m: 'nameSize', n: 'dateSize' };
const LISTS = { titleFont: Object.keys(FONTS), nameFont: Object.keys(FONTS), frame: FRAME_NAMES, align: ['left', 'center', 'right'] };
const COLORS = ['paper', 'ink', 'accent'];
export function encodeDesign(d) {
  const all = Object.values(DESIGNS).map((base, n) => [n, ...Object.entries(LETTERS).filter(([, id]) => base[id] !== d[id]).map(([letter, id]) => letter
    + (LISTS[id] ? LISTS[id].indexOf(d[id]) : COLORS.includes(id) ? d[id].slice(1) : typeof d[id] === 'boolean' ? +d[id] : d[id]))].join('-'));
  return all.reduce((best, s) => (s.length < best.length ? s : best));
}
export function decodeDesign(value) {
  const [base, ...changes] = String(value || '0').split('-');
  const d = { ...(Object.values(DESIGNS)[base] || BASE) };
  for (const change of changes) {
    const id = LETTERS[change[0]], v = change.slice(1);
    if (LISTS[id]) d[id] = LISTS[id][v] ?? d[id];
    else if (COLORS.includes(id)) { if (/^[0-9a-f]{6}$/i.test(v)) d[id] = `#${v}`; }
    else if (id && typeof BASE[id] === 'boolean') d[id] = v === '1';
    else if (id && /^\d{2,3}$/.test(v) && v >= 36 && v <= 180) d[id] = v;
  }
  return d;
}
export const fontFamily = (id) => FONTS[id];
export const isDark = (hex) => luminance(hex) < 0.2;

// Accepts what people paste (a profile address, "@name" or just the name).
export const CONTACTS = ['instagram', 'youtube', 'phone'];
export function contact(kind, value) {
  const v = String(value || '').trim().slice(0, 200);
  const m = kind === 'instagram' ? /instagram\.com\/([\w.]+)/i.exec(v) : kind === 'youtube' ? /youtube\.com\/(?:@|c\/|user\/)?([^/?#\s]+)/i.exec(v) : null;
  let name = m ? m[1] : v;
  try { name = decodeURIComponent(name); } catch { /* keep as typed */ }
  return name.replace(/^@/, '').slice(0, 40);
}
export function contactLink(kind, name) {
  if (kind === 'instagram') return /^[\w.]{1,30}$/.test(name) ? `https://www.instagram.com/${name}` : '';
  if (kind === 'youtube') return /^[\p{L}\p{N}_.-]{3,30}$/u.test(name) ? `https://www.youtube.com/@${encodeURIComponent(name)}` : '';
  return /^\+?[\d\s()/.-]{5,25}$/.test(name) ? `tel:${name.replace(/[^\d+]/g, '')}` : '';
}
function icon(c, kind, x, y, s) { // y = middle of the line
  c.lineWidth = s * 0.09;
  c.beginPath();
  if (kind === 'instagram') { c.roundRect(x, y - s / 2, s, s, s * 0.28); c.moveTo(x + s * 0.74, y); c.arc(x + s / 2, y, s * 0.24, 0, 7); c.stroke(); c.beginPath(); c.arc(x + s * 0.76, y - s * 0.26, s * 0.06, 0, 7); c.fill(); }
  else if (kind === 'youtube') { c.roundRect(x, y - s * 0.36, s, s * 0.72, s * 0.2); c.stroke(); c.beginPath(); c.moveTo(x + s * 0.4, y - s * 0.17); c.lineTo(x + s * 0.68, y); c.lineTo(x + s * 0.4, y + s * 0.17); c.fill(); }
  else { c.roundRect(x + s * 0.22, y - s / 2, s * 0.56, s, s * 0.12); c.stroke(); c.beginPath(); c.arc(x + s / 2, y + s * 0.34, s * 0.05, 0, 7); c.fill(); }
}
// Instagram left, YouTube in the middle, phone right, in small letters under the logo.
function drawContacts(c, contacts, y) {
  c.textAlign = 'left';
  CONTACTS.forEach((kind, n) => {
    if (!contacts[kind]) return;
    let px = 30;
    do { c.font = `${px}px 'Montserrat', sans-serif`; px -= 1; } while (c.measureText(contacts[kind]).width > 280 && px > 12);
    const w = 46 + c.measureText(contacts[kind]).width;
    const x = [110, W / 2 - w / 2, W - 110 - w][n];
    icon(c, kind, x, y - 10, 34);
    c.fillText(contacts[kind], x + 46, y);
  });
}

export function paint(c, d, { title, names, sub, code, studio, contacts = {} }) {
  const x = { left: 110, right: W - 110 }[d.align] || W / 2;
  const text = (value, y, px, part) => {
    let s = px;
    do { c.font = fontOf(d, part, s); s -= 2; } while (c.measureText(value).width > (d.align === 'center' ? 1080 : 1020) && s > 20);
    c.fillText(value, x, y);
  };
  c.fillStyle = d.paper;
  c.fillRect(0, 0, W, H);
  c.fillStyle = c.strokeStyle = d.accent;
  const f = FRAMES[d.frame] || FRAMES.none, line = CONTACTS.some((k) => contacts[k]);
  for (const part of [f.all, f.top, f.bottom]) if (part) { c.save(); part(c, d); c.restore(); }
  if (f.bottomArt) {
    c.save();
    if (line) both(c, () => { c.save(); c.beginPath(); c.rect(0, 0, 330, H); c.clip(); c.translate(0, 1625 - H * 0.6); c.scale(0.6, 0.6); f.bottomArt(c, d); c.restore(); });
    else f.bottomArt(c, d);
    c.restore();
  }
  c.textAlign = d.align;
  c.fillStyle = d.ink;
  text(title, 190, +d.titleSize, 'title');
  if (code) drawQr(c, code, d, 180, 250, 880);
  c.fillStyle = d.ink;
  // Bigger names move down, away from the code; the date follows them.
  const nameY = 1130 + Math.round(d.nameSize * 0.9);
  text(names, nameY, +d.nameSize, 'name');
  if (sub) text(sub, nameY + Math.round(d.nameSize * 0.25) + +d.dateSize, +d.dateSize, 'title');
  if (studio.width) {
    const h = line ? 185 : 250, w = (studio.width / studio.height) * h, y = line ? 1432 : 1420;
    if (isDark(d.paper)) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(W / 2 - w / 2 - 24, y - 10, w + 48, h + 20, 24); c.fill(); }
    c.drawImage(studio, W / 2 - w / 2, y, w, h);
  }
  c.fillStyle = c.strokeStyle = d.ink;
  if (line) drawContacts(c, contacts, 1672);
}
