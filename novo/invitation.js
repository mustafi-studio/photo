// The optional invitation at the end of the card page: its own design, texts, preview and download.
import { t } from './i18n.js';
import { CATEGORIES, DESIGNS, cardSize, isWide, loadFonts, paint, resolve } from './design.js';
import { PHOTOS } from './photos.js';
import { paintSide, sideCount, sideSize } from './sides.js';
import { layoutFor, printPdf } from './sheet.js';

const $ = (id) => document.getElementById(id);
let studio, last;
let chosen = ''; // a ready-made design, or '' for the one of the card
let changes = {}; // what was changed by hand for the invitation
let edited = false; // its text was written by hand
let edited2 = false; // and the one inside the folded card
let job; // what is shown now, to paint it again in print size
let seq = 0;
const FIELDS = () => Object.keys(resolve({})).filter((id) => $(`i-${id}`) && id !== 'layout');

export function initInvitation(logo, save) {
  studio = logo;
  // The same settings as for the card, once more for the invitation.
  const look = document.querySelector('details.design').cloneNode(true);
  for (const id of ['noteKind', 'noteText']) (look.querySelector(`#${id}`).closest('label') || look.querySelector(`#${id}`)).remove();
  for (const el of look.querySelectorAll('[id]')) el.id = `i-${el.id}`;
  look.querySelector('#i-note').hidden = false;
  $('i-look').replaceWith(look);
  for (const id of FIELDS()) $(`i-${id}`).addEventListener('input', () => {
    const el = $(`i-${id}`), value = el.type === 'checkbox' ? el.checked : el.value;
    if (id === 'ink') { const d = design(); for (const part of ['titleColor', 'nameColor', 'dateColor', 'noteColor']) if (d[part] === d.ink) changes[part] = value; }
    changes[id] = value; show();
  });
  $('inviteText').addEventListener('input', () => { edited = true; });
  $('inviteSaying').addEventListener('input', () => { edited2 = true; });
  for (const id of ['inviteForm', 'inviteSize', 'inviteSaying', 'invitePlain', 'inviteText', 'inviteTime', 'invitePlace', 'inviteReply', 'inviteQr', 'credit', 'i-layout']) $(id).addEventListener('input', show);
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

const design = () => ({ ...resolve(chosen ? DESIGNS[chosen] : { ...last.design, headline: '' }), ...changes });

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
  const n = ++seq, { names, sub, type, ready, url, contacts } = last;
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
  await Promise.all([loadFonts(d, title + sub + Object.values(invite).join(''), names), studio.decode()]).catch(() => {});
  if (n !== seq) return;
  const credit = $('credit').checked;
  job = { d, form, size, title, names, sub, invite, saying: $('inviteSaying').value, plain: $('invitePlain').checked, code: withQr && url ? window.QRCode.create(url, { errorCorrectionLevel: 'M' }) : null, studio: credit ? studio : {}, contacts: credit ? contacts : {} };
  const [w, h] = sideSize(d, form);
  [$('i-card'), $('i-card2')].forEach((canvas, side) => {
    canvas.hidden = side >= sideCount(form);
    if (canvas.hidden) return;
    [canvas.width, canvas.height] = [w, h];
    canvas.classList.toggle('wide', w > h);
    paintSide(canvas, 1, job, side, true);
  });
  const sides = form === 'fold' ? ['side_outside', 'side_inside'] : ['side_front', 'side_back'];
  $('i-name1').hidden = $('i-name2').hidden = $('i-download2').hidden = !more;
  $('i-name1').textContent = t(sides[0]); $('i-name2').textContent = t(sides[1]);
  $('i-download').textContent = more ? `${t(sides[0])} (PNG)` : t('inviteDownload'); $('i-download2').textContent = `${t(sides[1])} (PNG)`;
  const plan = layoutFor(size, isWide(d), form === 'fold');
  $('i-print').textContent = [plan.a3 ? t('printA3') : `${t('printCount')} ${plan.cols * plan.rows}.`, more && t(plan.flip === 'Long' ? 'printLong' : 'printShort'), form === 'fold' && t('printFold')].filter(Boolean).join(' ');
}
