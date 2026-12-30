// Sends files straight from the guest's phone into the owner's pCloud "file request" folder.
import { initI18n, t, size } from './i18n.js';
import { TYPES, ANLASS, linkCode, safe } from './common.js';
import { CONTACTS, contact, contactLink, border, decodeDesign, hasBorder, lineColor, fontFamily, isDark, strip } from './design.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const code = linkCode(params.get('k') || '');
const names = (params.get('n') || '').slice(0, 60);
const type = TYPES.includes(params.get('t')) ? params.get('t') : 'other';
const headline = (params.get('h') || '').trim().slice(0, 60);
const items = [];
const custom = (params.get('a') || '').slice(0, 40);
const date = (params.get('d') || '').slice(0, 40);
// pCloud accounts live in the EU or the US; the wrong one answers "invalid code" (2012).
let hosts = ['https://eapi.pcloud.com', 'https://api.pcloud.com'];
let running = false;
let problem = code ? '' : 'noLink';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// pCloud puts each upload into "Files from <names> on <date>". The program on the owner's Mac
// (sort.mjs) moves "Event …" uploads into that occasion's folder and all others to the top folder.
const label = names
  ? `Event ${safe([ANLASS[type] || custom, names, date].filter(Boolean).join(' '), 90)}`
  : 'ohne Namen';

// When the picture or video was taken, read from the file itself; null if it does not say.
async function takenAt(file) {
  const text = async (blob) => new TextDecoder('latin1').decode(await blob.arrayBuffer());
  try {
    if (/\.(jpe?g|heic|heif|png|dng|tiff?)$/i.test(file.name)) {
      const m = /(20\d\d):(0\d|1[0-2]):([0-3]\d) ([0-2]\d):([0-5]\d):[0-5]\d/.exec(await text(file.slice(0, 1 << 20)));
      return m ? new Date(m[1], m[2] - 1, m[3], m[4], m[5]) : null;
    }
    if (!/\.(mp4|mov|m4v|3gp)$/i.test(file.name)) return null;
    for (const part of [file.slice(0, 2 << 20), file.slice(-(4 << 20))]) {
      const buf = new DataView(await part.arrayBuffer());
      const at = (await text(part)).indexOf('mvhd');
      if (at < 0 || at + 16 > buf.byteLength) continue;
      const secs = buf.getUint8(at + 4) ? Number(buf.getBigUint64(at + 8)) : buf.getUint32(at + 8);
      const d = new Date(Date.UTC(1904, 0, 1) + secs * 1000);
      return d.getFullYear() >= 2000 ? d : null;
    }
  } catch { /* unreadable: use the upload time */ }
  return null;
}

// "29.12.2026 14-08 Amra.jpg": date and time taken (else now), then sender or "Gast".
async function stamp(file, guest) {
  const d = (await takenAt(file)) || new Date();
  const p = (n) => String(n).padStart(2, '0');
  const ext = /\.([a-z0-9]{1,8})$/i.exec(file.name)?.[1];
  const day = `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
  return `${day} ${p(d.getHours())}-${p(d.getMinutes())} ${guest || 'Gast'}` + (ext ? `.${ext}` : '');
}

function send(host, item, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('file', item.file, item.sendAs);
    const x = new XMLHttpRequest();
    x.open('POST', `${host}/uploadtolink?code=${encodeURIComponent(code)}&names=${encodeURIComponent(label)}&nopartial=1&renameifexists=1`);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onerror = () => reject({ result: -1 });
    x.onload = () => {
      let data;
      try { data = JSON.parse(x.responseText); } catch { return reject({ result: -1 }); }
      if (data.result === 0) resolve(); else reject(data);
    };
    x.send(form);
  });
}

// Ask first with an empty request, so a wrong region never costs a whole upload.
async function findHost() {
  for (const host of hosts) {
    const data = await (await fetch(`${host}/uploadtolink?code=${encodeURIComponent(code)}`)).json();
    if (data.result !== 2012) { hosts = [host]; return; }
  }
  throw { result: 2012 };
}

async function run() {
  if (running) return;
  running = true;
  let item;
  while ((item = items.find((i) => i.state === 'waiting'))) {
    for (let attempt = 1; ; attempt++) {
      try {
        if (hosts.length > 1) await findHost();
        item.sendAs ||= await stamp(item.file, item.guest);
        await send(hosts[0], item, (p) => { item.progress = p; item.state = 'sending'; render(item); });
        item.state = 'done';
        item.progress = 1;
        break;
      } catch (e) {
        const final = [2012, 7002, 7004, 7007, 7008, 2008].includes(e.result);
        if (!final && attempt < 4) { item.state = 'retrying'; render(item); await sleep(2000 * attempt); continue; }
        item.state = 'failed';
        item.error = [2012, 7002, 7004].includes(e.result) ? 'closed' : [7007, 7008, 2008].includes(e.result) ? 'e_storage_full' : 'e_generic';
        break;
      }
    }
    render(item);
  }
  running = false;
  summary();
}

function add(files) {
  for (const file of files) {
    const li = document.createElement('li');
    const icon = Object.assign(document.createElement('div'), { className: 'preview', textContent: file.name.split('.').pop().toUpperCase().slice(0, 4) });
    const bar = Object.assign(document.createElement('progress'), { max: 1, value: 0 });
    const state = Object.assign(document.createElement('div'), { className: 'state' });
    const mid = document.createElement('div');
    mid.append(Object.assign(document.createElement('div'), { className: 'name', textContent: file.name }), bar, state);
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'link' });
    const item = { file, li, bar, stateEl: state, btn, progress: 0, state: 'selected' };
    btn.addEventListener('click', () => {
      if (item.state === 'failed') { item.state = 'waiting'; render(item); run(); }
      else { items.splice(items.indexOf(item), 1); li.remove(); summary(); }
    });
    li.append(icon, mid, btn);
    $('queue').append(li);
    items.push(item);
    render(item);
  }
}

function render(item) {
  item.bar.value = item.progress;
  item.li.className = item.state;
  item.stateEl.textContent = {
    selected: size(item.file.size),
    waiting: `${t('waiting')} · ${size(item.file.size)}`,
    sending: `${Math.round(item.progress * 100)} % · ${size(item.file.size)}`,
    retrying: t('retrying'),
    done: `✓ ${t('done')}`,
    failed: item.error ? t(item.error) : '',
  }[item.state];
  item.btn.hidden = !['selected', 'failed'].includes(item.state);
  item.btn.textContent = item.state === 'failed' ? t('retry') : t('remove');
  summary();
}

function summary() {
  const count = (s) => items.filter((i) => i.state === s).length;
  const picked = count('selected'), done = count('done'), failed = count('failed');
  const busy = items.length > picked + done + failed;
  $('send').disabled = picked === 0;
  $('summary').textContent = items.length > picked
    ? t('progress', { done, total: items.length - picked }) + (failed && !busy ? ` · ${t('failedSome', { n: failed })}` : '') : '';
  $('thanks').hidden = busy || done === 0;
  $('thanksText').textContent = t('thanks', { n: done });
}

function renderPage() {
  document.title = names || 'Mustafi Studio';
  $('names').textContent = names;
  $('date').textContent = [type === 'other' ? custom : '', date].filter(Boolean).join(' · ');
  $('date').hidden = !$('date').textContent;
  $('headline').textContent = headline || t(`headline_${type}`);
  $('private').textContent = names ? t('private', { names: type === 'event' ? t('hosts') : names }) : '';
  $('problem').hidden = !problem;
  $('problem').textContent = problem ? t(problem) : '';
  $('form').hidden = !!problem;
  items.forEach(render);
}

// The design and contact line chosen on the card page. Cards without them look as before.
function applyDesign() {
  const s = params.get('s');
  if (s) {
    const d = decodeDesign(s), root = document.body;
    const style = (part) => `${d[`${part}Italic`] ? 'italic' : 'normal'} ${d[`${part}Bold`] ? 700 : 400}`;
    const vars = { paper: d.paper, ink: d.ink, accent: lineColor(d), align: d.align, 'title-font': fontFamily(d.titleFont), 'name-font': fontFamily(d.nameFont),
      'title-style': style('title'), 'date-style': style('date'), 'date-font': fontFamily(d.dateFont), border: border(d),
      'title-color': d.titleColor, 'name-color': d.nameColor, 'date-color': d.dateColor, 'name-style': style('name'), 'title-scale': d.titleSize / 80, 'name-scale': d.nameSize / 140, 'date-scale': d.dateSize / 54 };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(`--${k}`, v);
    root.classList.add('designed', `frame-${hasBorder(d) ? 'line' : d.frame}`);
    document.documentElement.style.background = d.paper;
    if (isDark(d.paper)) $('logo').classList.add('plate');
    const top = strip(d, 'top'), bottom = strip(d, 'bottom');
    if (top?.classList.contains('hero')) { // names and date stand inside the wreath
      const hero = Object.assign(document.createElement('div'), { className: 'hero-box' }), inside = document.createElement('div');
      $('names').before(hero);
      inside.append($('names'), $('date'));
      hero.append(top, inside);
    } else if (top) root.prepend(top);
    if (bottom) root.append(bottom);
  }
  for (const [kind, key] of CONTACTS.map((k, n) => [k, 'iyp'[n]])) {
    const name = contact(kind, params.get(key)), link = contactLink(kind, name);
    if (!name) continue;
    $(kind).lastElementChild.textContent = name;
    if (link) $(kind).href = link;
    if (link && kind !== 'phone') Object.assign($(kind), { target: '_blank', rel: 'noopener' });
    $(kind).hidden = $('contacts').hidden = false;
  }
}
applyDesign();

for (const [button, input] of [['choose', 'media'], ['chooseFiles', 'anyfile']]) {
  $(button).addEventListener('click', () => $(input).click());
  $(input).addEventListener('change', (e) => { add([...e.target.files]); e.target.value = ''; });
}
$('send').addEventListener('click', () => {
  const guest = safe($('name').value, 40);
  for (const i of items.filter((x) => x.state === 'selected')) {
    Object.assign(i, { guest, state: 'waiting' });
    render(i);
  }
  run();
});
window.addEventListener('beforeunload', (e) => { if (items.some((i) => !['done', 'failed'].includes(i.state))) e.preventDefault(); });
initI18n(renderPage);
