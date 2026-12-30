// Invitations: the same designs with names, text, date, time and place instead of (or together with) the QR code.
import { W, fontOf, drawQr, halo, couple, drawContacts, ground, calmStrip, isDark } from './design.js';
import { PHOTOS, photoImage, surround } from './photos.js';
import { heart } from './ornaments.js';

/** The rows of an invitation for a column with middle `cx` and width `w`. Each has a height and draws itself, both at scale `k`. */
export function inviteRows(c, { d, soft, cx, w }, { title, names, sub, invite, code }) {
  const x = { left: cx - w / 2, right: cx + w / 2 }[d.align] ?? cx;
  const write = (value, y, color) => { c.textAlign = d.align; c.fillStyle = color; if (soft) halo(c, d.paper, () => c.fillText(value, x, y)); c.fillText(value, x, y); };
  const fit = (value, px, part) => { let s = px; do { c.font = fontOf(d, part, s); s -= 1; } while (c.measureText(value).width > w && s > 16); return s + 1; };
  const line = (value, px, part) => ({ h: (k) => fit(value, px * k, part) * 1.12, draw: (y, k) => { const s = fit(value, px * k, part); write(value, y + s * 0.86, d[`${part}Color`]); } });
  // Text over several lines, evened out so that no single word is left over.
  const wrap = (value, px, part, most = 9) => {
    const lines = (s) => {
      c.font = fontOf(d, part, s);
      const split = (room) => value.split('\n').flatMap((row) => { const out = []; let l = ''; for (const word of row.trim().split(/\s+/)) { if (l && c.measureText(`${l} ${word}`).width > room) { out.push(l); l = word; } else l = l ? `${l} ${word}` : word; } return [...out, l]; });
      let best = split(w);
      for (let room = w - 10, next; room > w * 0.4 && (next = split(room)).length === best.length && next.every((l) => c.measureText(l).width <= room); room -= 10) best = next;
      return best;
    };
    const size = (k) => { let s = px * k; while (s > 16 && (lines(s).length > most || lines(s).some((l) => c.measureText(l).width > w))) s -= 1; return s; };
    return { h: (k) => { const s = size(k); return lines(s).length * s * 1.34; }, draw: (y, k) => { const s = size(k); lines(s).forEach((l, n) => write(l, y + s * (0.98 + n * 1.34), d[`${part}Color`])); } };
  };
  const caps = (v) => (d.noteCaps ? v.toLocaleUpperCase() : v);
  return {
    title: (f) => wrap(title, d.titleSize * f, 'title', 2),
    names: (f) => {
      const want = d.nameSize * f, words = names.split(/\s+/), joined = couple(names);
      const cut = !joined && words.length > 1 && fit(names, want, 'name') < want * 0.6; // one long name: first names above, last name below
      const pair = joined || (cut ? [words.slice(0, -1).join(' '), words.at(-1)] : null);
      if (!pair || fit(names, want, 'name') > want * 0.75) return { h: (k) => fit(names, want * k, 'name') * 1.3, draw: (y, k) => { const s = fit(names, want * k, 'name'); write(names, y + s * 0.95, d.nameColor); } };
      const both = (k) => Math.min(fit(pair[0], want * k, 'name'), fit(pair[1], want * k, 'name'));
      return { h: (k) => both(k) * (cut ? 2.35 : 2.95), draw: (y, k) => { const s = both(k); c.font = fontOf(d, 'name', s); write(pair[0], y + s * 0.88, d.nameColor); write(pair[1], y + s * (cut ? 1.98 : 2.55), d.nameColor); if (cut) return; c.font = fontOf(d, 'name', s * 0.5); write('&', y + s * 1.66, d.nameColor); } };
    },
    text: (f) => (d.noteText.trim() ? wrap(caps(d.noteText.trim()), d.noteSize * f, 'note') : null),
    date: (f) => (sub ? line(sub, d.dateSize * f, 'date') : null),
    details: (f) => [invite.time && line(invite.time, d.dateSize * 0.86 * f, 'date'), invite.place && wrap(invite.place, d.dateSize * 0.86 * f, 'date', 3), invite.reply && wrap(caps(invite.reply), d.noteSize * 0.94 * f, 'note', 2)].filter(Boolean),
    divider: () => ({ h: (k) => 34 * k, draw: (y, k) => { // a fine line with a heart
      const m = { left: x + 150, right: x - 150 }[d.align] ?? x, q = y + 15 * k;
      c.fillStyle = c.strokeStyle = d.nameColor; c.lineWidth = 2.5;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m + s * 36, q); c.lineTo(m + s * 150, q); c.stroke(); }
      heart(c, m, q, 13 * k, 0);
    } }),
    code: (px) => (code ? { h: (k) => px * Math.max(k, 0.9), draw: (y, k) => { const s = px * Math.max(k, 0.9); drawQr(c, code, d, { left: x, right: x - s }[d.align] ?? x - s / 2, y, s, 18); } } : null),
  };
}

// The wreath, a little smaller, so that the text has room below it.
function wreath(c, d, img, s) {
  const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(W * s), height: Math.round(1748 * s) }), p = sheet.getContext('2d');
  p.drawImage(img, 0, 0, sheet.width, sheet.height);
  p.globalCompositeOperation = 'destination-out';
  for (const [x0, y0, x1, y1] of [[0, 0, 70, 0], [sheet.width, 0, sheet.width - 70, 0], [0, 0, 0, 40], [0, sheet.height, 0, sheet.height - 300]]) { const g = p.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000f'); g.addColorStop(1, '#0000'); p.fillStyle = g; p.fillRect(0, 0, sheet.width, sheet.height); }
  c.fillStyle = d.paper; c.fillRect(0, 0, W, 1748); surround(c, img, W, 1748);
  c.drawImage(sheet, W * (1 - s) / 2, 40);
  if (+d.veil) { c.globalAlpha = d.veil / 100; c.fillRect(0, 0, W, 1748); c.globalAlpha = 1; }
}

/** Sets rows between two heights: smaller when there is little room, and with the white space shared out between them. */
export function stack(rows, top, end, most = 80) {
  const list = rows.filter(Boolean), least = 16;
  if (!list.length) return;
  const need = (k) => list.reduce((n, r) => n + r.h(k), 0);
  let k = 1;
  while (k > 0.45 && need(k) + least * (list.length - 1) > end - top) k -= 0.03;
  const gap = Math.max(0, Math.min(most, (end - top - need(k)) / Math.max(1, list.length - 1)));
  let y = top + Math.max(0, (end - top - need(k) - gap * (list.length - 1)) / 2);
  for (const r of list) { const h = r.h(k); r.draw(y, k); y += h + gap; }
}

export function paintInvite(c, d, { title, names, sub, code, studio, contacts, invite, f }) {
  const { box } = PHOTOS[d.photo] || {}, img = photoImage(d.photo), line = Object.values(contacts).some(Boolean);
  const content = { title, names, sub, invite, code }, rows = (cx, w) => inviteRows(c, { d, soft: !!img, cx, w }, content);
  const small = 0.8, seat = box && [W * (1 - small) / 2 + box.x * small, 40 + box.y * small, box.size * small];
  if (box && img && !invite.front) wreath(c, d, img, small); else ground(c, d, f, img, line);
  const logo = studio.width ? (box ? 105 : 130) : 0, foot = line ? 1625 : 1680;
  const end = logo ? foot - logo - 30 : line ? 1590 : f.all || f.bottom ? 1590 : 1630;
  if (box && invite.front) { // the outside of a card with more sides: the wreath in its full size
    const inside = rows(box.x + box.size / 2, box.size + 20);
    stack([inside.names(1.2), inside.date(1)], box.y + 10, box.y + box.size - (box.size > 520 ? 50 : 10), 40);
    stack([rows(W / 2, 1000).title(1.35)], 1290, end, 0);
  } else if (invite.front) {
    const r = rows(W / 2, img ? 800 : f.topH ? 820 : 940);
    stack([r.title(1.1), r.divider(), r.names(1.4), r.divider(), r.date(1.2)], f.topH ? 200 : 140, end, 120);
  } else if (box) {
    const all = rows(W / 2, 940);
    stack([rows(W / 2, 1000).title(0.92)], 30, 124);
    if (code) drawQr(c, code, d, ...seat, 24);
    else { const inside = rows(seat[0] + seat[2] / 2, seat[2] + 20); stack([inside.names(1), inside.date(0.9)], seat[1] + 10, seat[1] + seat[2] - (box.size > 520 ? 50 : 10), 36); }
    stack([...(code ? [all.names(0.85), all.text(1), all.date(0.95)] : [all.text(1.18)]), ...all.details(code ? 0.95 : 1.08)], 1112, end, 50);
  } else {
    const r = rows(W / 2, img ? 800 : f.topH ? 820 : 940), head = rows(W / 2, img ? 720 : f.inner || 1000);
    stack([head.title(1), r.names(1.15), r.divider(), r.text(1.18), r.date(1.08), ...r.details(1), r.code(370)], f.topH ? 165 : 140, end, 88);
  }
  if (line && img) calmStrip(c, d);
  if (logo) {
    const w = (studio.width / studio.height) * logo, y = foot - logo;
    if (isDark(d.paper) || (img && d.photo === 'own')) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(W / 2 - w / 2 - 20, y - 8, w + 40, logo + 16, 20); c.fill(); }
    c.drawImage(studio, W / 2 - w / 2, y, w, logo);
  }
  c.fillStyle = c.strokeStyle = d.ink;
  if (line) drawContacts(c, contacts, 1672, f.pad);
}
