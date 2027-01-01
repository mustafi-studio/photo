// PDFs for printing: every card in its true size, as often as it fits on the sheet, with thin lines to cut along.
const MM = 72 / 25.4;
const SIZES = { A4: [210, 297], A5: [148.5, 210], A6: [105, 148.5], A7: [74.25, 105] }; // each is half of the one before

/** How a card is set on the sheet. `flip` is the edge to turn the paper over when both sides are printed. */
export function layoutFor(size, wide, fold) {
  let [w, h] = SIZES[size] || size; // a name, or [width, height] in mm
  if (wide) [w, h] = [h, w];
  if (fold && wide) h *= 2; else if (fold) w *= 2; // wide cards open upwards
  const a3 = Math.max(w, h) > 298, sheet = a3 ? [297, 420] : [210, 297];
  const grid = ([pw, ph]) => ({ pw, ph, cols: Math.floor(pw / w + 0.01), rows: Math.floor(ph / h + 0.01) });
  const [up, side] = [grid(sheet), grid([sheet[1], sheet[0]])], best = side.cols * side.rows > up.cols * up.rows ? side : up;
  return { ...best, w, h, a3, flip: (best.ph > best.pw) !== !!(fold && wide) ? 'Long' : 'Short' };
}

/** One page for each of `pages` ({ jpeg, width, height }), filled with copies of it. */
export function printPdf(pages, { pw, ph, w, h, cols, rows, flip }) {
  const encode = (s) => new TextEncoder().encode(s), parts = [], at = [], n = (x) => (x * MM).toFixed(3);
  let length = 0;
  const add = (...list) => { for (const x of list) { const b = typeof x === 'string' ? encode(x) : x; parts.push(b); length += b.length; } };
  const object = (...body) => { at.push(length); add(`${at.length} 0 obj\n`, ...body, '\nendobj\n'); };
  let draw = '', cut = '0.8 G 0.3 w ';
  for (let x = 0; x < cols; x += 1) for (let y = 0; y < rows; y += 1) draw += `q ${n(w)} 0 0 ${n(h)} ${n(x * w)} ${n(y * h)} cm /C Do Q\n`;
  for (let x = 1; x < cols + (cols * w < pw - 1 ? 1 : 0); x += 1) cut += `${n(x * w)} 0 m ${n(x * w)} ${n(ph)} l S `;
  for (let y = 1; y < rows + (rows * h < ph - 1 ? 1 : 0); y += 1) cut += `0 ${n(y * h)} m ${n(pw)} ${n(y * h)} l S `;
  add('%PDF-1.4\n');
  object(`<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None ${pages.length > 1 ? `/Duplex /DuplexFlip${flip}Edge ` : ''}>> >>`);
  object(`<< /Type /Pages /Kids [${pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  pages.forEach(({ jpeg, width, height }, k) => {
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(pw)} ${n(ph)}] /Resources << /XObject << /C ${4 + k * 3} 0 R >> >> /Contents ${5 + k * 3} 0 R >>`);
    object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream');
    object(`<< /Length ${(draw + cut).length} >>\nstream\n${draw}${cut}\nendstream`);
  });
  const start = length;
  add(`xref\n0 ${at.length + 1}\n0000000000 65535 f \n`, ...at.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`), `trailer\n<< /Size ${at.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

/** The size on paper of a QR card `mm` wide; 105 is A6, and the others keep its shape. */
export const cardMm = (mm) => [mm, Math.round(mm * 1485 / 105) / 10];
/** The card as often as it fits on one A4 page; `mm` is the width of the upright card. */
export const sheetLayout = (mm, wide) => layoutFor(mm === 105 ? 'A6' : cardMm(mm), wide);
export const sheetPdf = (jpeg, width, height, mm = 105) => printPdf([{ jpeg, width, height }], sheetLayout(mm, width > height));
