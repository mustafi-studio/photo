// Realistic pictures behind the card, made for Mustafi Studio in a 3D program (no photos of other people's work).
// Printed codes depend on the order: only ever ADD pictures at the end. "own" stays on the card page and is never sent.
const heart = { x: 370, y: 350, size: 500 }, circle = { x: 340, y: 410, size: 560 };
export const PHOTOS = {
  none: {}, own: {},
  realred: {}, blushroses: {}, whiteroses: {}, realpink: {}, heartwreath: { box: heart }, redheart: { box: heart },
  rosecircle: { box: circle }, whitecircle: { box: circle }, greencircle: { box: circle }, bluecircle: { box: circle },
  darkroses: {}, ringssilk: {}, lilaroses: {}, sunflowers: {}, balloonscolor: {}, balloonsgold: {}, balloonspink: {},
  gifts: {}, cupcakes: {}, goldcircle: { box: circle }, babyblue: {}, babyrose: {}, gradcap: {}, stringlights: {}, goldparty: {}, winterpine: {},
  mauveheart: { box: heart }, whiteheart: { box: heart }, bigrose: {}, redsilk: {}, ringsroses: {}, goldhoop: { box: circle },
  // wide admission tickets, drawn by tickets.js on a paper texture
  ticketblue: { ticket: { kind: 'cut' } },
  ticketred: { ticket: { kind: 'notch' } },
  ticketgreen: { ticket: { kind: 'cut' } },
  ticketfilm: { ticket: { kind: 'film' } },
  ticketgold: { ticket: { kind: 'cut', clean: true } },
  ticketroses: { ticket: { kind: 'cut', art: 'realpink' } },
  ticketwhite: { ticket: { kind: 'notch', art: 'whiteroses' } },
  ticketpass: { ticket: { kind: 'pass', clean: true } },
  ticketparty: { ticket: { kind: 'stripes' } },
  ticketshow: { ticket: { kind: 'notch', clean: true } },
};
export const PHOTO_NAMES = Object.keys(PHOTOS);
const images = new Map();

/** Loads a picture once; the drawing code then finds it with photoImage(). */
export async function loadPhoto(id) {
  const { ticket } = PHOTOS[id] || {};
  if (ticket) { await Promise.all(['paper', ticket.art].filter(Boolean).map(load)); return; }
  if (PHOTOS[id] && id !== 'none' && id !== 'own') await load(id);
}
async function load(id) {
  if (images.has(id)) return;
  const img = new Image();
  img.src = `photos/${id}.webp`;
  await img.decode();
  images.set(id, img);
}
export const photoImage = (id) => images.get(id);

/** Uses a picture from the photographer's own computer. It is only drawn here, never uploaded. */
export async function setOwnPhoto(file) {
  const img = new Image(), url = URL.createObjectURL(file);
  try { img.src = url; await img.decode(); images.set('own', img); } finally { URL.revokeObjectURL(url); }
}

/** Fills the area with the usual colour of the picture's empty lower edge, so that a smaller picture has no visible border. */
export function surround(c, img, w, h) {
  const n = 24, dot = Object.assign(document.createElement('canvas'), { width: n, height: n }), k = img.naturalWidth / 1240, p = dot.getContext('2d');
  p.drawImage(img, 0, 1000 * k, 240 * k, 600 * k, 0, 0, n, n);
  const { data } = p.getImageData(0, 0, n, n); // the middle value, so that single petals do not count
  const [r, g, b, a] = [0, 1, 2, 3].map((q) => data.filter((_, i) => i % 4 === q).sort()[n * n / 2]);
  if (a < 128) return; // cut-out pictures stand on the paper colour
  c.fillStyle = `rgb(${r},${g},${b})`; c.fillRect(0, 0, w, h);
}

/** Fills the area with the picture, without distorting it. */
export function cover(c, img, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}
