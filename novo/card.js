// Builds the guest page address and a printable card with its QR code. Nothing is sent anywhere.
import { initI18n, t } from './i18n.js';
import { linkCode, isShareLink } from './common.js';
import { W, H, DESIGNS, FRAME_NAMES, CONTACTS, contact, encodeDesign, loadFonts, paint } from './design.js';

const $ = (id) => document.getElementById(id);
const studio = new Image();
studio.src = 'studio.png';
let url = '';
let drawing = 0;

// The design fields of the form; a ready-made design fills all of them except the headline.
const FIELDS = Object.keys(DESIGNS.classic);
const readDesign = () => Object.fromEntries(FIELDS.map((id) => [id, $(id).type === 'checkbox' ? $(id).checked : $(id).value]));
function showDesign(d) {
  for (const id of FIELDS) {
    const value = d[id] ?? DESIGNS.classic[id];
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
  const d = readDesign();
  const contacts = Object.fromEntries(CONTACTS.map((k) => [k, contact(k, $(k).value)]));
  url = '';
  if (code && accepted && names && (type !== 'other' || custom)) {
    const u = new URL('./', location.href);
    u.search = new URLSearchParams({ k: code, n: names, t: type, e: '1', ...(custom && { a: custom }), ...(date && { d: date }) });
    // What guests see in the same design; left out where nothing was changed, so the code stays easy to scan.
    const extra = { s: encodeDesign(d).replace(/^0$/, ''), h: d.headline.trim(), i: contacts.instagram, y: contacts.youtube, p: contacts.phone };
    for (const [key, value] of Object.entries(extra)) if (value) u.searchParams.set(key, value);
    url = u.href;
  }
  $('download').disabled = $('copy').disabled = !url;
  $('url').textContent = url;
  if (url) $('url').href = url; else $('url').removeAttribute('href');
  const title = d.headline.trim() || t(`headline_${type}`);
  await Promise.all([loadFonts(d, title + sub, names), studio.decode()]).catch(() => {});
  if (seq !== drawing) return;
  const c = $('card').getContext('2d');
  const qr = url ? window.QRCode.create(url, { errorCorrectionLevel: 'M' }) : null;
  paint(c, d, { title, names, sub, code: qr, studio, contacts });
  if (location.protocol !== 'https:') { c.fillStyle = '#c00'; c.textAlign = 'center'; c.font = '60px serif'; c.fillText(t('testCard'), W / 2, 80); }
}

try { $('link').value = localStorage.getItem('link') || ''; } catch { /* private mode */ }
$('link').addEventListener('input', () => { try { localStorage.setItem('link', $('link').value); } catch { /* private mode */ } });
for (const frame of FRAME_NAMES) $('frame').append(new Option('', frame));
let saved = {};
try { saved = JSON.parse(localStorage.getItem('design')) || {}; } catch { /* private mode or damaged */ }
showDesign(saved);
for (const id of FIELDS) $(id).addEventListener('input', () => { saveDesign(); draw(); });

let known = {};
try { known = JSON.parse(localStorage.getItem('contacts')) || {}; } catch { /* private mode or damaged */ }
for (const k of CONTACTS) {
  $(k).value = known[k] || '';
  $(k).addEventListener('input', () => { try { localStorage.setItem('contacts', JSON.stringify(Object.fromEntries(CONTACTS.map((id) => [id, $(id).value])))); } catch { /* private mode */ } draw(); });
}

// Small pictures of the ready-made designs.
const sample = window.QRCode.create('https://mustafi-studio.github.io/photo/', { errorCorrectionLevel: 'M' });
for (const [id, d] of Object.entries(DESIGNS)) {
  const button = Object.assign(document.createElement('button'), { type: 'button' });
  const small = Object.assign(document.createElement('canvas'), { width: W / 4, height: H / 4 });
  const label = document.createElement('span');
  label.dataset.i18n = `design_${id}`;
  button.append(small, label);
  button.addEventListener('click', () => { showDesign({ ...d, headline: $('headline').value }); saveDesign(); draw(); });
  $('designs').append(button);
  Promise.all([loadFonts(d, 'Mustafi Studio', 'Ana & Adi'), studio.decode()]).catch(() => {}).then(() => {
    const c = small.getContext('2d');
    c.scale(0.25, 0.25);
    paint(c, d, { title: 'Mustafi Studio', names: 'Ana & Adi', sub: '', code: sample, studio });
  });
}
for (const id of ['link', 'type', 'custom', 'names', 'date']) $(id).addEventListener('input', draw);
$('copy').addEventListener('click', async () => { await navigator.clipboard.writeText(url); $('copy').textContent = t('copied'); });
$('download').addEventListener('click', () => $('card').toBlob((blob) => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `qr-${$('names').value.replace(/[^\p{L}\p{N}]+/gu, '-')}.png` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}));
initI18n(() => { for (const o of $('frame').options) o.textContent = t(`frame_${o.value}`); draw(); });
