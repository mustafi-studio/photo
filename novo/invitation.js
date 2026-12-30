// The optional invitation at the end of the card page: its own design, texts, preview and download.
import { t } from './i18n.js';
import { CATEGORIES, DESIGNS, cardSize, fontOf, isWide, loadFonts, paint, resolve } from './design.js';
import { PHOTOS } from './photos.js';
import { paintSide, sideCount, sideSize } from './sides.js';
import { layoutFor, printPdf } from './sheet.js';
import { OWN, withOwn } from './invite.js';
import { FREE, copyPart, textPart } from './parts.js';
import { adders, tappable } from './tap.js';

const $ = (id) => document.getElementById(id);
let studio, last;
let chosen = ''; // a ready-made design, or '' for the one of the card
let changes = {}; // what was changed by hand for the invitation
let edited = false; // its text was written by hand
let edited2 = false; // and the one inside the folded card
let job; // what is shown now, to paint it again in print size
let seq = 0;
let taps, offer;
const spots = [[], []]; // where the texts stand on both sides
const FIELDS = () => Object.keys(withOwn(resolve({}))).filter((id) => $(`i-${id}`) && id !== 'layout');

export function initInvitation(logo, save) {
  studio = logo;
  $('i-look').replaceWith(settings());
  for (const id of FIELDS()) $(`i-${id}`).addEventListener('input', () => {
    const el = $(`i-${id}`), value = el.type === 'checkbox' ? el.checked : el.value;
    if (id === 'ink') { const d = design(); for (const part of ['titleColor', 'nameColor', 'dateColor', 'noteColor', ...Object.keys(OWN).map((p) => `${p}Color`).filter((p) => p in changes)]) if (d[part] === d.ink) changes[part] = value; }
    changes[id] = value; show();
  });
  $('inviteText').addEventListener('input', () => { edited = true; });
  $('inviteSaying').addEventListener('input', () => { edited2 = true; });
  for (const id of ['inviteForm', 'inviteSize', 'inviteSaying', 'invitePlain', 'inviteTop', 'inviteMid', 'inviteLow', 'inviteContacts', 'inviteNames', 'inviteDate', 'inviteText', 'inviteTime', 'invitePlace', 'inviteReply', 'inviteQr', 'credit', 'i-layout']) $(id).addEventListener('input', show);
  taps = ['i-card', 'i-card2'].map((id, side) => tappable($(id), {
    found: () => spots[side], prefix: 'i-', texts: Object.fromEntries(Object.entries(TEXTS).map(([part, [label, field]]) => [part, [label, field === 'headline' ? 'i-headline' : field]])),
    shown: (part) => ({ title: job.title, name: job.names, date: last.date })[part] || '', jump: { code: 'link', logo: 'credit', contacts: 'inviteContacts' },
  }));
  offer = adders($('i-tapHint'), [...FREE, 'time', 'place', 'reply'].map((part) => [part, TEXTS[part][0]]), (part) => taps[0].edit(part));
  $('i-same').addEventListener('click', () => choose(''));
  for (const category of Object.keys(CATEGORIES)) {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.dataset.category = category;
    b.dataset.i18n = ['all', 'real', 'ticket'].includes(category) ? `cat_${category}` : category;
    b.addEventListener('click', () => gallery(category));
    $('i-categories').append(b);
  }
  $('invitation').addEventListener('toggle', () => { if ($('invitation').open) { if (!$('i-designs').children.length) gallery(last?.type || 'wedding'); show(); } });
  const name = (n) => `invitation-${job.size}${sideCount(job.form) > 1 ? (job.form === 'fold' ? ['-outside', '-inside'] : ['-front', '-back'])[n] : ''}`;
  const png = (n) => printSide(n).toBlob((blob) => save(blob, '.png', name(n)));
  $('i-download').addEventListener('click', () => png(0));
  $('i-download2').addEventListener('click', () => png(1));
  $('i-sheet').addEventListener('click', async () => {
    const { form, size, d } = job, pages = [];
    for (let n = 0; n < sideCount(form); n += 1) {
      const canvas = printSide(n), blob = await new Promise((done) => { canvas.toBlob(done, 'image/jpeg', 0.95); });
      pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height });
    }
    save(printPdf(pages, layoutFor(size, isWide(d), form === 'fold')), '.pdf', `invitation-${size}`);
  });
}

// The settings of the card once more, and every text of the invitation together with its own font, size and colour.
const TEXTS = {
  top: ['freeTop', 'inviteTop', 120], title: ['partTitle', 'headline', 60], name: ['partName', 'inviteNames', 60], mid: ['freeNames', 'inviteMid', 120], note: ['inviteTextLabel', 'inviteText', 260, true],
  date: ['partDate', 'inviteDate', 60], time: ['inviteTime', 'inviteTime', 40], place: ['invitePlace', 'invitePlace', 90], reply: ['inviteReply', 'inviteReply', 80], low: ['freeLow', 'inviteLow', 120], saying: ['inviteSaying', 'inviteSaying', 200, true],
};
const SIZES = { title: [30, 170], name: [50, 260], date: [24, 110], time: [20, 110], place: [20, 110] };
function settings() {
  const look = document.querySelector('details.design').cloneNode(true), parts = [...look.querySelectorAll('.part')], last = parts.at(-1), body = last.parentNode;
  const from = { title: parts[0], name: parts[1], date: parts[2], note: look.querySelector('#note') };
  const old = { ...from, ...Object.fromEntries(Object.entries(OWN).map(([part, [source]]) => [part, copyPart(from[source], source, part)])) };
  const texts = Object.entries(TEXTS).map(([part, [label, id, most, long]]) => textPart(old[part], { part, id, label, most, long, sizes: SIZES[part] || [20, 90] }, 'invite'));
  texts.at(-1).id = 'sayingField';
  body.replaceChildren(...texts, last);
  look.className = 'design texts'; look.open = true;
  look.querySelector('summary').dataset.i18n = 'inviteTexts';
  for (const el of look.querySelectorAll('[id]')) if (!el.id.startsWith('invite')) el.id = `i-${el.id}`;
  return look;
}

const design = () => withOwn({ ...resolve(chosen ? DESIGNS[chosen] : { ...last.design, headline: '' }), ...changes });

function choose(id) {
  chosen = id; changes = changes.headline ? { headline: changes.headline } : {};
  show();
}
function mark() {
  $('i-same').setAttribute('aria-pressed', !chosen);
  for (const b of $('i-designs').children) b.setAttribute('aria-pressed', b.dataset.design === chosen);
}

const pictures = new Map();
function picture(id) {
  if (pictures.has(id)) return pictures.get(id);
  const d = resolve(DESIGNS[id]), [w, h] = cardSize(d);
  const button = Object.assign(document.createElement('button'), { type: 'button' }), small = Object.assign(document.createElement('canvas'), { width: w / 4, height: h / 4 }), label = document.createElement('span');
  button.dataset.design = id;
  label.dataset.i18n = `design_${id}`;
  button.append(small, label);
  button.addEventListener('click', () => choose(id));
  Promise.all([loadFonts(d, 'Mustafi Studio', 'Ana & Adi'), studio.decode()]).catch(() => {}).then(() => {
    const c = small.getContext('2d');
    c.scale(0.25, 0.25);
    paint(c, d, { title: 'Mustafi Studio', names: 'Ana & Adi', sub: '31.12.2026', code: null, studio, invite: { time: '18:00', place: '', reply: '' } });
  });
  pictures.set(id, button);
  return button;
}
function gallery(category) {
  $('i-designs').replaceChildren(...CATEGORIES[category].map(picture));
  for (const el of $('i-designs').querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const b of $('i-categories').children) b.setAttribute('aria-pressed', b.dataset.category === category);
  mark();
}

// One side in 300 dpi for its size; phones allow no picture above 16 million points.
function printSide(n) {
  const [w, h] = sideSize(job.d, job.form), want = { A4: 2, A5: Math.SQRT2 }[job.size] || 1, k = Math.min(want, Math.sqrt(16e6 / (w * h)));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
  paintSide(canvas, k, job, n);
  return canvas;
}

/** Called whenever the card above changes. */
export function drawInvitation(card) { last = card; show(); }

async function show() {
  if (!last || !$('invitation').open) return;
  const n = ++seq, { type, custom, url, contacts } = last;
  const names = $('inviteNames').value.trim() || last.names, sub = [type === 'other' && custom, $('inviteDate').value.trim() || last.date].filter(Boolean).join(' · '), ready = names && (type !== 'other' || custom);
  $('inviteNames').placeholder = last.names; $('inviteDate').placeholder = last.date; $('i-headline').placeholder = t(`inv_title_${type}`);
  if (!edited) $('inviteText').value = t(`inv_text_${type}`);
  if (!edited2) $('inviteSaying').value = t('inviteSayingText');
  const d = { ...design(), layout: $('i-layout').value, noteText: $('inviteText').value };
  for (const id of FIELDS()) { const el = $(`i-${id}`); if (el.type === 'checkbox') el.checked = d[id]; else if (el !== document.activeElement) el.value = d[id]; }
  mark();
  $('i-layoutField').hidden = !!PHOTOS[d.photo].ticket;
  const withQr = $('inviteQr').checked, problem = !ready ? 'inviteNeedsName' : withQr && !url ? 'inviteNeedsLink' : '';
  $('i-problem').hidden = !problem;
  $('i-problem').textContent = problem ? t(problem) : '';
  const form = $('inviteForm').value, size = $('inviteSize').value, more = sideCount(form) > 1;
  $('i-sayingField').hidden = form !== 'fold'; $('i-plainField').hidden = !more;
  $('i-download').disabled = $('i-download2').disabled = $('i-sheet').disabled = !!problem;
  const title = (d.headline || '').trim() || t(`inv_title_${type}`), invite = { time: $('inviteTime').value.trim(), place: $('invitePlace').value.trim(), reply: $('inviteReply').value.trim() };
  const own = { top: $('inviteTop').value, mid: $('inviteMid').value, low: $('inviteLow').value };
  await Promise.all([loadFonts(d, title + sub, names), ...Object.keys(OWN).map((part) => document.fonts.load(fontOf(d, part, 40), invite[part] || own[part] || (part === 'saying' && $('inviteSaying').value) || 'a')), studio.decode()]).catch(() => {});
  if (n !== seq) return;
  const credit = $('credit').checked;
  job = { d, form, size, title, names, sub, invite, saying: $('inviteSaying').value, plain: $('invitePlain').checked, code: withQr && url ? window.QRCode.create(url, { errorCorrectionLevel: 'M' }) : null, studio: credit ? studio : {}, contacts: $('inviteContacts').checked ? contacts : {}, own };
  const [w, h] = sideSize(d, form);
  [$('i-card'), $('i-card2')].forEach((canvas, side) => {
    canvas.hidden = side >= sideCount(form);
    if (canvas.hidden) return;
    [canvas.width, canvas.height] = [w, h];
    canvas.classList.toggle('wide', w > h);
    spots[side].length = 0;
    paintSide(canvas, 1, job, side, true, spots[side]);
    taps[side].moved();
  });
  offer((part) => !!(own[part] ?? invite[part]).trim());
  const sides = form === 'fold' ? ['side_outside', 'side_inside'] : ['side_front', 'side_back'];
  $('i-name1').hidden = $('i-name2').hidden = $('i-download2').hidden = !more;
  $('i-name1').textContent = t(sides[0]); $('i-name2').textContent = t(sides[1]);
  $('i-download').textContent = more ? `${t(sides[0])} (PNG)` : t('inviteDownload'); $('i-download2').textContent = `${t(sides[1])} (PNG)`;
  const plan = layoutFor(size, isWide(d), form === 'fold');
  $('i-print').textContent = [plan.a3 ? t('printA3') : `${t('printCount')} ${plan.cols * plan.rows}.`, more && t(plan.flip === 'Long' ? 'printLong' : 'printShort'), form === 'fold' && t('printFold')].filter(Boolean).join(' ');
}
