// Invitations with more than one side: a printed back, or a folded card with an outside and an inside.
import { FRAMES, cardSize, drawContacts, ground, calmStrip, isDark, isWide, paint, wideOrnaments, widePhoto } from './design.js';
import { PHOTOS, cover, photoImage, surround } from './photos.js';
import { drawTicket } from './tickets.js';
import { inviteRows, stack } from './invite.js';
import { watch } from './tap.js';

export const sideCount = (form) => (form === 'one' ? 1 : 2);
/** An opened card is twice as wide; a wide card is folded at its upper edge and so twice as high. */
export const sideSize = (d, form) => { const [w, h] = cardSize(d); return form !== 'fold' ? [w, h] : isWide(d) ? [w, h * 2] : [w * 2, h]; };

/** Paints side `n` of the invitation at scale `k`; `guide` shows where it is folded. */
export function paintSide(canvas, k, job, n, guide, found) {
  const c = canvas.getContext('2d'), { d, form } = job, [w, h] = cardSize(d), wide = isWide(d);
  const page = (x, y, turned, draw) => {
    const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), p = sheet.getContext('2d');
    p.scale(k, k);
    const seen = [];
    if (found) watch(p, seen, job.studio);
    draw(p);
    for (const { part, box: [a, b, e, f] } of seen) found.push({ part, box: turned ? [x + w - e, y + h - f, x + w - a, y + h - b] : [x + a, y + b, x + e, y + f] });
    c.save(); c.translate(x * k, y * k); if (turned) { c.translate(w * k, h * k); c.rotate(Math.PI); } c.drawImage(sheet, 0, 0, w * k, h * k); c.restore();
    sheet.width = 0; // frees the memory at once
  };
  const front = (p) => paint(p, { ...d, noteText: '' }, { ...job, code: null, studio: {}, contacts: {}, own: { ...job.own, low: '' }, invite: { front: true, ...(PHOTOS[d.photo].ticket && { time: job.invite.time, place: job.invite.place }) } });
  const whole = (p) => paint(p, d, job);
  if (form === 'one') { page(0, 0, false, whole); return; }
  if (form === 'back') { page(0, 0, false, n ? (p) => panel(p, job, 'back') : (p) => paint(p, d, { ...job, studio: {}, contacts: {} })); return; }
  if (form === 'two') { page(0, 0, false, n ? (p) => panel(p, job, 'text') : front); return; }
  const second = wide ? [0, h] : [w, 0];
  page(0, 0, wide && !n, (p) => panel(p, job, n ? 'saying' : 'back')); // the back of a wide card stands on its head until it is folded
  page(...second, false, n ? (p) => panel(p, job, 'inside') : front);
  if (guide) { c.strokeStyle = '#8888'; c.lineWidth = 3; c.setLineDash([14, 14]); c.beginPath(); c.moveTo(...second); c.lineTo(...(wide ? [w, h] : [w, h])); c.stroke(); c.setLineDash([]); }
}

// The paper of an inner page or a back: the same design, a wreath only as a pale shadow behind the text.
function paper(c, d, f, line, plain) {
  const [w, h] = cardSize(d), { box, ticket } = PHOTOS[d.photo], img = photoImage(d.photo);
  c.fillStyle = d.paper; c.fillRect(0, 0, w, h);
  if (ticket) { if (!plain) { c.fillStyle = d.accent; c.fillRect(0, 0, w, h); drawTicket(c, d, ticket, [w, h]); } return; }
  if (plain) return;
  if (box && img) {
    surround(c, img, w, h); c.globalAlpha = 0.2;
    if (isWide(d)) { // with soft sides
      const s = Object.assign(document.createElement('canvas'), { width: 1100, height: h }), p = s.getContext('2d');
      p.drawImage(img, 0, -80, 1100, 1551); p.globalCompositeOperation = 'destination-out';
      for (const [from, to] of [[0, 120], [1100, 980]]) { const g = p.createLinearGradient(from, 0, to, 0); g.addColorStop(0, '#000f'); g.addColorStop(1, '#0000'); p.fillStyle = g; p.fillRect(0, 0, 1100, h); }
      c.drawImage(s, w / 2 - 550, 0);
    } else cover(c, img, w, h);
    c.globalAlpha = +d.veil / 100; c.fillStyle = d.paper; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  } else if (!isWide(d)) ground(c, d, f, img, line);
  else {
    if (img) { widePhoto(c, img); c.globalAlpha = d.veil / 100; c.fillStyle = d.paper; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    c.fillStyle = c.strokeStyle = d.accent; wideOrnaments(c, d, f);
  }
}

function panel(c, job, part) {
  const { d, names, sub, invite, code, studio, contacts, saying, plain, own } = job, [w, h] = cardSize(d), wide = isWide(d), { box, ticket } = PHOTOS[d.photo];
  const f = FRAMES[d.frame] || FRAMES.none, img = plain ? null : photoImage(d.photo), foot = part === 'back' || part === 'text';
  const line = foot && Object.values(contacts).some(Boolean);
  paper(c, d, f, line, plain);
  const lined = !plain && (f.all || f.bottom), low = ticket ? h - 130 : wide ? (lined ? 1150 : 1178) : 1672; // where the contacts stand
  let end = ticket ? h - 170 : wide ? 1110 : lined ? 1590 : 1610;
  if (foot && studio.width) {
    const s = part === 'back' ? (wide ? 230 : 260) : wide ? 105 : 130, sw = (studio.width / studio.height) * s, y = part === 'back' ? (h - s) / 2 : low - (line ? 45 : 0) - s;
    if (isDark(d.paper) || (img && d.photo === 'own')) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w / 2 - sw / 2 - 22, y - 10, sw + 44, s + 20, 22); c.fill(); }
    c.drawImage(studio, w / 2 - sw / 2, y, sw, s);
    end = y - 30;
  }
  if (line) {
    if (img && !wide) calmStrip(c, d);
    else if (img && !ticket) { const g = c.createLinearGradient(0, 1105, 0, 1155); g.addColorStop(0, `${d.paper}00`); g.addColorStop(1, `${d.paper}e6`); c.fillStyle = g; c.fillRect(0, 1105, w, h - 1105); }
    c.fillStyle = c.strokeStyle = d.ink;
    drawContacts(c, contacts, low, ticket || (wide && lined) ? 230 : wide ? 120 : plain ? 110 : f.pad, w);
  }
  if (part === 'back') return;
  const top = ticket ? 150 : wide ? 150 : !plain && (f.topH || img) && !box ? 215 : 150, room = wide ? (ticket ? 1300 : 1120) : img && !box ? 800 : !plain && f.topH ? 820 : 940;
  const aside = wide && code && part === 'text'; // on a wide card the code stands beside the text
  const rows = (cx, width, text) => inviteRows(c, { d: { ...d, noteText: text }, soft: !!img || !!ticket?.art, cx, w: width }, { names, sub, invite, code, saying, own });
  const r = aside ? rows(w / 2 - 230, 760, d.noteText) : rows(w / 2, room, d.noteText);
  if (part === 'saying') { stack([r.saying(1.5), saying.trim() && r.divider(), r.code(wide ? 430 : 460)], top, end, 90); return; }
  stack([r.text(1.4), r.divider(), r.date(1.25), ...r.details(1.15), part === 'text' && !wide && r.code(400), r.low(1.15)], top, end, 80);
  if (aside) stack([rows(w / 2 + 400, 420, '').code(420)], top, end);
}
