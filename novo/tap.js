// Tap a text on the card to change it right there: its words, font, size and colour.
import { t } from './i18n.js';
import { asked } from './design.js';

const fontOfContext = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');

/** Notes in `found` where the texts, the logo and the QR code are painted on this context. */
export function watch(c, found, studio) {
  let part = 'contacts';
  const add = (name, x0, y0, x1, y1) => {
    const m = c.getTransform(), at = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    const box = [Math.min(...at.map((p) => p[0])), Math.min(...at.map((p) => p[1])), Math.max(...at.map((p) => p[0])), Math.max(...at.map((p) => p[1]))];
    const near = Math.min(box[3] - box[1], box[2] - box[0], 120) * 0.9; // lines and letters of one text belong together
    const old = found.find((r) => r.part === name && r.box[0] - near < box[2] && box[0] < r.box[2] + near && r.box[1] - near < box[3] && box[1] < r.box[3] + near);
    if (old) old.box = [Math.min(old.box[0], box[0]), Math.min(old.box[1], box[1]), Math.max(old.box[2], box[2]), Math.max(old.box[3], box[3])]; else found.push({ part: name, box });
  };
  Object.defineProperty(c, 'font', { configurable: true, get: () => fontOfContext.get.call(c), set: (value) => { part = value === asked.font ? asked.part : 'contacts'; fontOfContext.set.call(c, value); } });
  c.fillText = (value, x, y, ...more) => {
    CanvasRenderingContext2D.prototype.fillText.call(c, value, x, y, ...more);
    if (!String(value).trim()) return;
    const m = c.measureText(value);
    add(part, x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent);
  };
  c.drawImage = (img, ...at) => {
    CanvasRenderingContext2D.prototype.drawImage.call(c, img, ...at);
    if (img === studio) add('logo', at[0], at[1], at[0] + at[2], at[1] + at[3]);
  };
  c.mark = add;
}

const make = (tag, props = {}, ...children) => { const el = Object.assign(document.createElement(tag), props); el.append(...children); return el; };
const $ = (id) => document.getElementById(id);
const short = (key) => t(key).replace(/\s*[(,].*$/, '');

/** Opens everything around a field, brings it into view and marks it for a moment. */
function showField(id) {
  const el = $(id), part = el.closest('.part') || el.closest('label') || el;
  for (let up = el; up; up = up.parentElement) if (up.tagName === 'DETAILS') up.open = true;
  const fine = part.querySelector('.fine');
  if (fine) fine.open = true;
  part.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  part.classList.add('found');
  setTimeout(() => part.classList.remove('found'), 2500);
  el.focus({ preventScroll: true });
}

let openBox;
const close = () => { openBox?.remove(); openBox = null; };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
document.addEventListener('pointerdown', (e) => { if (openBox && !openBox.contains(e.target) && !e.target.closest('.tap')) close(); });

/**
 * Makes a canvas tappable. `found()` gives its texts, `texts` the field and label of each one, `prefix` starts the ids of
 * their settings, `shown(part)` is what stands there while the field is empty, `jump` leads to other fields.
 */
export function tappable(canvas, { found, texts, prefix = '', shown, jump }) {
  const mark = make('div', { className: 'tap-mark', hidden: true }), wrap = make('div', { className: 'tap' });
  canvas.replaceWith(wrap);
  wrap.append(canvas, mark);
  const place = (r) => {
    const k = canvas.clientWidth / canvas.width, left = canvas.offsetLeft + canvas.clientLeft, top = canvas.offsetTop + canvas.clientTop;
    return { left: left + r.box[0] * k - 5, top: top + r.box[1] * k - 4, width: (r.box[2] - r.box[0]) * k + 10, height: (r.box[3] - r.box[1]) * k + 8 };
  };
  const at = (e) => {
    const b = canvas.getBoundingClientRect(), k = canvas.width / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, reach = 14 * k; // a finger is wide
    const away = ({ box }) => Math.hypot(Math.max(box[0] - x, 0, x - box[2]), Math.max(box[1] - y, 0, y - box[3]));
    return found().map((r) => [away(r), (r.box[2] - r.box[0]) * (r.box[3] - r.box[1]), r]).filter(([d, , r]) => d < reach && (texts[r.part] || jump[r.part])).sort((a, b2) => a[0] - b2[0] || a[1] - b2[1])[0]?.[2];
  };
  const outline = (r) => { mark.hidden = !r; if (r) for (const [key, v] of Object.entries(place(r))) mark.style[key] = `${v}px`; canvas.style.cursor = r ? 'pointer' : ''; };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !openBox) outline(at(e)); });
  canvas.addEventListener('pointerleave', () => { if (!openBox) outline(null); });
  canvas.addEventListener('click', (e) => { const r = at(e); close(); outline(r); if (!r) return; if (texts[r.part]) edit(r.part, r); else showField(jump[r.part]); });

  let editing = '';
  function edit(part, r) {
    close();
    editing = part;
    const [label, id] = texts[part], field = $(id), key = (name) => $(`${prefix}${part}${name}`);
    const pass = (from, to) => from.addEventListener('input', () => { if (to.type === 'checkbox') to.checked = from.checked; else to.value = from.value; to.dispatchEvent(new Event('input', { bubbles: true })); });
    const copy = (from, name) => { const el = from.cloneNode(true); el.removeAttribute('id'); el.value = from.value; el.checked = from.checked; el.setAttribute('aria-label', name); pass(el, from); return el; };
    const input = make(field.tagName === 'TEXTAREA' ? 'textarea' : 'input', { value: field.value || shown?.(part) || '', maxLength: field.maxLength });
    if (input.tagName === 'INPUT') input.type = 'text';
    input.setAttribute('aria-label', short(label));
    pass(input, field);
    const check = (name) => make('label', { className: 'check' }, copy(key(name), t(name.toLowerCase())), make('span', { textContent: t(name.toLowerCase()) }));
    const more = make('button', { type: 'button', className: 'link', textContent: t('tapMore') }), done = make('button', { type: 'button', className: 'primary', textContent: t('tapDone') });
    openBox = make('div', { className: 'tap-box' }, make('span', { className: 'label', textContent: short(label) }), input,
      make('div', { className: 'tap-row' }, copy(key('Font'), t('font')), copy(key('Color'), t('color'))),
      make('label', {}, make('span', { className: 'label', textContent: t('size') }), copy(key('Size'), t('size'))),
      make('div', { className: 'checks' }, check('Bold'), check('Italic')), make('div', { className: 'tap-row' }, more, done));
    openBox.setAttribute('role', 'dialog');
    openBox.setAttribute('aria-label', short(label));
    done.addEventListener('click', () => { close(); outline(null); });
    more.addEventListener('click', () => { close(); outline(null); showField(id); });
    if (r) { const p = place(r); openBox.style.top = `${p.top + p.height + 8}px`; } else openBox.classList.add('below');
    wrap.append(openBox);
    outline(r);
    input.focus({ preventScroll: true });
    openBox.scrollIntoView({ block: 'nearest' });
  }
  return {
    edit: (part) => edit(part, found().find((r) => r.part === part)),
    /** After each painting the mark follows its text. */
    moved: () => { if (openBox && wrap.contains(openBox)) outline(found().find((r) => r.part === editing)); else outline(null); },
  };
}

/** Buttons that add one of the texts that are still empty. */
export function adders(place, list, edit) {
  const row = make('div', { className: 'adders' });
  for (const [part, label] of list) {
    const b = make('button', { type: 'button' }, '+ ', make('span'));
    b.dataset.part = part;
    b.addEventListener('click', () => edit(part));
    b.fill = () => { b.lastChild.textContent = short(label); };
    row.append(b);
  }
  place.after(row);
  return (used) => { for (const b of row.children) { b.fill(); b.hidden = used(b.dataset.part); } };
}
