// Builds the guest page address and a printable card with its QR code. Nothing is sent anywhere.
import { initI18n, t } from './i18n.js';
import { linkCode, isShareLink } from './common.js';
import { CATEGORIES, DESIGNS, FRAME_NAMES, CONTACTS, cardSize, contact, contactLink, encodeDesign, fontOf, isWide, loadFonts, paint, resolve } from './design.js';
import { PHOTOS, PHOTO_NAMES, setOwnPhoto } from './photos.js';
import { sheetLayout, sheetPdf, cardMm } from './sheet.js';
import { drawInvitation, initInvitation } from './invitation.js';
import { withOwn } from './invite.js';
import { FREE, copyPart, styleKeys, textPart } from './parts.js';
import { adders, tappable, watch } from './tap.js';

const $ = (id) => document.getElementById(id);
const studio = new Image();
studio.src = 'studio.png';
let url = '';
let drawing = 0;
let repaint = null; // paints the card as it is shown, for the download in another size

// The design fields of the form; a ready-made design fills all of them except these four.
const KEEP = ['headline', 'layout', 'noteKind', 'noteText'];
const FIELDS = Object.keys(resolve({}));
const readDesign = () => Object.fromEntries(FIELDS.map((id) => [id, $(id).type === 'checkbox' ? $(id).checked : $(id).value]));
function showDesign(design) {
  const d = resolve(design);
  for (const id of FIELDS) {
    const value = d[id];
    if ($(id).type === 'checkbox') $(id).checked = value; else $(id).value = value;
    if ($(id).tagName === 'SELECT' && !$(id).value) $(id).value = DESIGNS.classic[id]; // saved by an older version
  }
}
const saveDesign = () => { try { localStorage.setItem('design', JSON.stringify(readDesign())); } catch { /* private mode */ } };

// Asks pCloud whether the code is a working file request (an empty request uploads nothing).
const checked = new Map();
async function accepts(code) {
  if (!checked.has(code)) {
    checked.set(code, (async () => {
      for (const host of ['https://eapi.pcloud.com', 'https://api.pcloud.com']) {
        const { result } = await (await fetch(`${host}/uploadtolink?code=${encodeURIComponent(code)}`)).json();
        if (![2012, 7002, 7004].includes(result)) return true;
      }
      return false;
    })().catch(() => { checked.delete(code); return false; }));
  }
  return checked.get(code);
}

async function draw() {
  const seq = ++drawing;
  const code = linkCode($('link').value);
  const names = $('names').value.trim();
  const date = $('date').value.trim();
  const type = $('type').value;
  $('customField').hidden = type !== 'other';
  const custom = type === 'other' ? $('custom').value.trim() : '';
  const sub = [custom, date].filter(Boolean).join(' · ');
  const raw = $('link').value.trim();
  const accepted = code ? await accepts(code) : false;
  if (seq !== drawing) return;
  const wrong = !raw ? '' : isShareLink(raw) ? 'shareLink' : !code ? 'badLink' : !accepted ? 'refused' : '';
  $('problem').hidden = !wrong;
  $('problem').textContent = wrong ? t(wrong) : '';
  if ($('noteKind').value !== 'own') $('noteText').value = t(`note_${$('noteKind').value}`);
  const boxed = !!PHOTOS[$('photo').value].box; // the code sits inside a wreath: no room for the small text
  const ticket = !!PHOTOS[$('photo').value].ticket; // tickets are always wide
  $('layoutField').hidden = ticket;
  $('layout').querySelector('[value=text]').hidden = boxed;
  $('note').hidden = !ticket && $('layout').value !== 'wide' && (boxed || $('layout').value !== 'text');
  $('veilField').hidden = ticket || $('photo').value === 'none';
  const d = readDesign();
  const own = Object.fromEntries(FREE.map((part) => [part, $(`${part}Text`).value]));
  const styled = withOwn({ ...d, ...style });
  for (const key of styleKeys) { const el = $(key); if (el.type === 'checkbox') el.checked = styled[key]; else if (el !== document.activeElement) el.value = styled[key]; }
  const contacts = Object.fromEntries(CONTACTS.map((k) => [k, contact(k, $(k).value)]));
  // A contact is text, a code of its own, or both; a code needs a link made of what was typed.
  const codes = {};
  for (const k of CONTACTS) {
    const link = contactLink(k, contacts[k]), mode = $(`${k}Mode`).value;
    if (mode !== 'text' && link) codes[k] = Object.assign(window.QRCode.create(link, { errorCorrectionLevel: 'M' }), { bare: mode === 'qr' }); // bare: without the name under it
    $(`${k}State`).textContent = mode !== 'text' && contacts[k] && !link ? t('noCode') : '';
  }
  const logoScale = $('logoPct').value / 100, mm = +$('cardMm').value;
  $('logoPct').disabled = !$('logo').checked;
  $('logoPctOut').textContent = `${$('logoPct').value} %`;
  url = '';
  if (code && accepted && names && (type !== 'other' || custom)) {
    const u = new URL('./', document.baseURI);
    u.search = new URLSearchParams({ k: code, n: names, t: type, e: '1', ...(custom && { a: custom }), ...(date && { d: date }) });
    // What guests see in the same design; left out where nothing was changed, so the code stays easy to scan.
    const extra = { s: encodeDesign(d).replace(/^0$/, ''), h: d.headline.trim(), i: contacts.instagram, y: contacts.youtube, p: contacts.phone };
    for (const [key, value] of Object.entries(extra)) if (value) u.searchParams.set(key, value);
    url = u.href;
  }
  $('download').disabled = $('sheet').disabled = $('copy').disabled = !url;
  $('url').textContent = url;
  if (url) $('url').href = url; else $('url').removeAttribute('href');
  const title = d.headline.trim() || t(`headline_${type}`);
  await Promise.all([loadFonts(d, title + sub, names), ...FREE.map((part) => document.fonts.load(fontOf(styled, part, 40), own[part] || 'a')), studio.decode()]).catch(() => {});
  if (seq !== drawing) return;
  [$('card').width, $('card').height] = cardSize(d);
  $('card').classList.toggle('wide', isWide(d));
  const wide = isWide(d), fit = sheetLayout(mm, wide), [long, short] = [cardMm(mm)[1], mm].map(Math.floor);
  $('cardMmOut').textContent = `${wide ? long : short} × ${wide ? short : long} mm · A4: ${fit.cols * fit.rows}×`;
  $('sheet').textContent = t('sheetN', { n: fit.cols * fit.rows });
  const c = $('card').getContext('2d');
  const qr = url ? window.QRCode.create(url, { errorCorrectionLevel: 'M' }) : null;
  const logo = $('logo').checked, changed = !logo || Object.values(own).some((v) => v.trim());
  spots.length = 0;
  const content = { title, names, sub, code: qr, studio: logo ? studio : {}, contacts, codes, logoScale, ...(changed && { own }) };
  c.logoUsed = logoScale; c.smallMm = undefined;
  paint(c, styled, content);
  // Where the design has no room for so large a logo, the slider says what is really on the card.
  if (logo && c.logoUsed < logoScale - 0.005) $('logoPctOut').textContent += ` → ${Math.round(c.logoUsed * 100)} %`;
  const small = c.smallMm && (c.smallMm * mm) / 105;
  $('smallHint').hidden = !small || small >= 13;
  if (small) $('smallHint').textContent = t('smallCodes', { n: Math.round(small) });
  const test = (on) => { if (location.protocol !== 'https:') { on.fillStyle = '#c00'; on.textAlign = 'center'; on.font = '60px serif'; on.fillText(t('testCard'), $('card').width / 2, 80); } };
  repaint = (on) => { paint(on, styled, content); test(on); };
  tap.moved();
  offer((part) => !!own[part].trim());
  drawInvitation({ design: { ...d, ...style }, names, date, type, custom, url, contacts });
  test(c);
}

try { $('link').value = localStorage.getItem('link') || ''; } catch { /* private mode */ }
$('link').addEventListener('input', () => { try { localStorage.setItem('link', $('link').value); } catch { /* private mode */ } });
for (const frame of FRAME_NAMES) $('frame').append(new Option('', frame));
for (const photo of PHOTO_NAMES) $('photo').append(new Option('', photo));
let saved = {};
try { saved = JSON.parse(localStorage.getItem('design')) || {}; } catch { /* private mode or damaged */ }
if (saved.photo === 'own') saved.photo = 'none'; // the picture itself is not kept
showDesign(saved);
// "Colour of all text" also changes the single colours that were still the same as it.
let ink = $('ink').value;
$('ink').addEventListener('input', () => {
  for (const id of ['titleColor', 'nameColor', 'dateColor', 'noteColor']) if ($(id).value === ink) $(id).value = $('ink').value;
  ink = $('ink').value;
});
$('noteText').addEventListener('input', () => { $('noteKind').value = 'own'; });
$('noteKind').addEventListener('input', () => { if ($('noteKind').value !== 'own') $('noteCaps').checked = $('noteKind').value === 'short'; });
for (const id of FIELDS) $(id).addEventListener('input', () => { saveDesign(); draw(); });

// Free texts on the card with their own font, size and colour; they are printed only and do not make the code longer.
let style = {};
const note = document.getElementById('note'), LABELS = { top: 'freeTop', mid: 'freeCode', low: 'freeLow' };
$('free').replaceWith(...FREE.map((part) => textPart(copyPart(note, 'note', part), { part, id: `${part}Text`, label: LABELS[part], most: 120, sizes: [20, 90] })));
let kept = {};
try { kept = JSON.parse(localStorage.getItem('own')) || {}; } catch { /* private mode or damaged */ }
for (const part of FREE) $(`${part}Text`).value = kept[part] || '';
for (const key of styleKeys) if (kept.style && key in kept.style) style[key] = kept.style[key];
$('logo').checked = kept.logo !== false;
// How each contact is shown, and the two sizes: on the printed card only, never in the code guests scan.
const SIZES = ['cardMm', 'logoPct'], MODES = CONTACTS.map((k) => `${k}Mode`);
for (const id of SIZES) if (kept[id]) $(id).value = kept[id];
for (const k of CONTACTS) $(`${k}Mode`).value = kept[`${k}Mode`] || (kept[`${k}Qr`] ? 'both' : 'text'); // `…Qr` was saved by the ticks before
const keep = () => { try { localStorage.setItem('own', JSON.stringify({ ...Object.fromEntries(FREE.map((part) => [part, $(`${part}Text`).value])), style, logo: $('logo').checked, ...Object.fromEntries(SIZES.map((id) => [id, $(id).value])), ...Object.fromEntries(MODES.map((id) => [id, $(id).value])) })); } catch { /* private mode */ } draw(); };
for (const id of [...FREE.map((part) => `${part}Text`), 'logo', ...SIZES, ...MODES]) $(id).addEventListener('input', keep);
for (const key of styleKeys) $(key).addEventListener('input', () => { style[key] = $(key).type === 'checkbox' ? $(key).checked : $(key).value; keep(); });

// A tap on a text of the card opens its settings right there.
const spots = [];
watch($('card').getContext('2d'), spots, studio);
const tap = tappable($('card'), {
  found: () => spots, shown: (part) => (part === 'title' ? t(`headline_${$('type').value}`) : ''),
  texts: { title: ['partTitle', 'headline'], name: ['partName', 'names'], date: ['partDate', 'date'], note: ['partNote', 'noteText'], ...Object.fromEntries(FREE.map((part) => [part, [LABELS[part], `${part}Text`]])) },
  jump: { code: 'link', logo: 'logo', contacts: 'instagram' },
});
const offer = adders($('tapHint'), FREE.map((part) => [part, LABELS[part]]), tap.edit);

initInvitation(studio, save); // before the texts are translated

let before = $('photo').value;
$('photo').addEventListener('input', () => { if ($('photo').value === 'own') { $('ownPhoto').click(); $('photo').value = before; } else if (before === 'own') $('veil').value = '0'; before = $('photo').value; saveDesign(); draw(); });
$('ownPhoto').addEventListener('change', async () => {
  const [file] = $('ownPhoto').files;
  $('ownPhoto').value = '';
  if (!file) return;
  try { await setOwnPhoto(file); } catch { alert(t('ownPhotoBad')); return; }
  before = $('photo').value = 'own';
  if ($('veil').value === '0') $('veil').value = '30';
  saveDesign(); draw();
});
$('ownButton').addEventListener('click', () => $('ownPhoto').click());

let known = {};
try { known = JSON.parse(localStorage.getItem('contacts')) || {}; } catch { /* private mode or damaged */ }
for (const k of CONTACTS) {
  $(k).value = known[k] || '';
  $(k).addEventListener('input', () => { try { localStorage.setItem('contacts', JSON.stringify(Object.fromEntries(CONTACTS.map((id) => [id, $(id).value])))); } catch { /* private mode */ } draw(); });
}

// Small pictures of the ready-made designs, one occasion at a time; each is drawn when it is first shown.
const sample = window.QRCode.create('https://mustafi-studio.github.io/photo/', { errorCorrectionLevel: 'M' });
const pictures = new Map();
function picture(id) {
  if (pictures.has(id)) return pictures.get(id);
  const d = DESIGNS[id];
  const button = Object.assign(document.createElement('button'), { type: 'button' });
  const small = Object.assign(document.createElement('canvas'), { width: cardSize(d)[0] / 4, height: cardSize(d)[1] / 4 });
  const label = document.createElement('span');
  label.dataset.i18n = `design_${id}`;
  label.textContent = t(`design_${id}`);
  button.append(small, label);
  button.addEventListener('click', () => { showDesign({ ...d, ...Object.fromEntries(KEEP.map((k) => [k, $(k).value])) }); $('noteCaps').checked = $('noteKind').value === 'short'; ink = $('ink').value; before = $('photo').value; style = {}; saveDesign(); keep(); });
  Promise.all([loadFonts(resolve(d), 'Mustafi Studio', 'Ana & Adi'), studio.decode()]).catch(() => {}).then(() => {
    const c = small.getContext('2d');
    c.scale(0.25, 0.25);
    paint(c, d, { title: 'Mustafi Studio', names: 'Ana & Adi', sub: '', code: sample, studio });
  });
  pictures.set(id, button);
  return button;
}
function showCategory(category) {
  $('designs').replaceChildren(...CATEGORIES[category].map(picture));
  for (const el of $('designs').querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const b of $('categories').children) b.setAttribute('aria-pressed', b.dataset.category === category);
}
for (const category of Object.keys(CATEGORIES)) {
  const b = Object.assign(document.createElement('button'), { type: 'button' });
  b.dataset.category = category;
  b.dataset.i18n = ['all', 'real', 'ticket'].includes(category) ? `cat_${category}` : category;
  b.addEventListener('click', () => showCategory(category));
  $('categories').append(b);
}
$('type').addEventListener('input', () => showCategory($('type').value));
showCategory($('type').value);
for (const id of ['link', 'type', 'custom', 'names', 'date']) $(id).addEventListener('input', draw);
$('copy').addEventListener('click', async () => { await navigator.clipboard.writeText(url); $('copy').textContent = t('copied'); });
function save(blob, ending, start = 'qr') {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${start}-${$('names').value.replace(/[^\p{L}\p{N}]+/gu, '-')}${ending}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
// The card in 300 dpi for the chosen size, painted anew so that it stays sharp.
function printed() {
  const k = $('cardMm').value / 105;
  if (k === 1 || !repaint) return $('card');
  const big = Object.assign(document.createElement('canvas'), { width: Math.round($('card').width * k), height: Math.round($('card').height * k) }), on = big.getContext('2d');
  on.scale(k, k);
  repaint(on);
  return big;
}
$('download').addEventListener('click', () => printed().toBlob((blob) => save(blob, '.png')));
// One A4 page with the card as often as it fits in its true size, to print and cut.
$('sheet').addEventListener('click', () => { const card = printed(); card.toBlob(async (blob) => save(sheetPdf(new Uint8Array(await blob.arrayBuffer()), card.width, card.height, +$('cardMm').value), '-A4.pdf'), 'image/jpeg', 0.96); });
initI18n(() => { for (const o of document.querySelectorAll('#frame option, #i-frame option')) o.textContent = t(`frame_${o.value}`); for (const o of $('photo').options) o.textContent = t(PHOTOS[o.value] && ['none', 'own'].includes(o.value) ? `photo_${o.value}` : `design_${o.value}`); draw(); });
