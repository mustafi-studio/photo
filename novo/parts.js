// One text in the form, together with its own font, size and colour.
import { OWN } from './invite.js';

const make = (tag, props) => Object.assign(document.createElement(tag), props);

/** A copy of the settings of one text (`source`, a fieldset made for `from`) for another text. */
export function copyPart(source, from, part) {
  const copy = source.cloneNode(true);
  for (const el of copy.querySelectorAll('[id]')) el.id = el.id.replace(from, part);
  return copy;
}

/** A fieldset with the field for the text on top and its settings folded below it. */
export function textPart(old, { part, id, label, most, long, sizes }, prefix = '') {
  const box = make('fieldset', { className: 'part' }), legend = make('legend', { id: `${prefix}label-${part}` }), more = make('details', { className: 'fine' }), summary = make('summary', {});
  legend.dataset.i18n = label; summary.dataset.i18n = 'fontRow';
  const input = make(long ? 'textarea' : 'input', { id, maxLength: most });
  if (!long) input.type = 'text';
  input.setAttribute('aria-labelledby', legend.id);
  const size = old.querySelector('[type=range]');
  if (sizes) [size.min, size.max, size.step] = [...sizes, 1];
  more.append(summary, old.querySelector('.row3'), old.querySelector('.checks'));
  box.append(legend, input, more);
  return box;
}

/** The three free texts, in the order they stand on the card. */
export const FREE = ['top', 'mid', 'low'];
export const styleKeys = FREE.flatMap((part) => ['Font', 'Size', 'Color', 'Bold', 'Italic', 'Caps'].map((key) => part + key));
export const PARTS = Object.keys(OWN);
