// Everything that decides how the printed card looks: ready-made designs, fonts, ornaments and the QR code style.
import { mix, rose, leaf as roseLeaf, bud, twig } from './roses.js';
import { heart, balloon, gift, cloud, snowflake, cap, cake, rings } from './ornaments.js';
import { paintInvite, paintOwn, inviteRows, stack } from './invite.js';
import { WW, WH, stubAt, drawTicket, drawEdge, star as fiveStar } from './tickets.js';
import { PHOTOS, PHOTO_NAMES, cover, surround, loadPhoto, photoImage } from './photos.js';

export const W = 1240, H = 1748;
const FONTS = {
  cormorant: "'Cormorant', serif", playfair: "'Playfair', serif", montserrat: "'Montserrat', sans-serif",
  pinyon: "'Pinyon', cursive", vibes: "'Great Vibes', cursive", dancing: "'Dancing', cursive",
  cinzel: "'Cinzel', serif", marcellus: "'Marcellus', serif", josefin: "'Josefin', sans-serif",
  allura: "'Allura', cursive", alex: "'Alex Brush', cursive", parisienne: "'Parisienne', cursive",
  oswald: "'Oswald', sans-serif", abril: "'Abril Fatface', serif",
};
const BASE = {
  headline: '', titleFont: 'cormorant', titleSize: '80', titleBold: false, titleItalic: false,
  nameFont: 'pinyon', nameSize: '140', nameBold: false, nameItalic: false, dateSize: '54', align: 'center',
  paper: '#ffffff', ink: '#000000', qrColor: '#000000', accent: '#b8923e', frame: 'none', qrShape: 'square', photo: 'none', veil: '0',
  layout: 'classic', noteKind: 'explain', noteText: '', noteFont: 'cormorant', noteSize: '38', noteBold: false, noteItalic: false, noteCaps: false,
};
// Unless a design says otherwise, these follow another field. Older cards do not mention them at all.
const FOLLOW = { dateFont: 'titleFont', dateBold: 'titleBold', dateItalic: 'titleItalic', titleColor: 'ink', nameColor: 'ink', dateColor: 'ink', noteColor: 'ink' };
/** Fills in every field, so that each text has a font, size and colour of its own. */
export const resolve = (d) => {
  const full = { ...BASE, ...d };
  for (const [id, source] of Object.entries(FOLLOW)) full[id] ??= full[source];
  return full;
};
export const DESIGNS = {
  classic: BASE,
  gold: { ...BASE, nameFont: 'vibes', paper: '#fffaf0', ink: '#3a2e1a', qrColor: '#3a2e1a', accent: '#b8923e', frame: 'double' },
  rose: { ...BASE, titleFont: 'playfair', titleSize: '68', titleItalic: true, nameFont: 'vibes', paper: '#fdf1f1', ink: '#6b2f3c', qrColor: '#6b2f3c', accent: '#d99aa5', frame: 'flowers', qrShape: 'dots' },
  sage: { ...BASE, titleFont: 'playfair', titleSize: '68', nameFont: 'dancing', nameSize: '130', paper: '#f3f6ef', ink: '#2f4a36', qrColor: '#2f4a36', accent: '#8aa583', frame: 'leaves', qrShape: 'rounded' },
  night: { ...BASE, nameFont: 'vibes', paper: '#14213d', ink: '#f4e3b2', qrColor: '#14213d', accent: '#d4af5a', frame: 'stars', qrShape: 'rounded' },
  modern: { ...BASE, titleFont: 'montserrat', titleSize: '58', titleBold: true, nameFont: 'montserrat', nameSize: '96', nameBold: true, dateSize: '44', ink: '#111111', qrColor: '#111111', accent: '#c8102e', frame: 'bars' },
  party: { ...BASE, titleFont: 'montserrat', titleSize: '58', titleBold: true, nameFont: 'dancing', nameSize: '150', nameBold: true, paper: '#fffdf5', ink: '#2b2d6e', qrColor: '#2b2d6e', accent: '#ff6b6b', frame: 'confetti', qrShape: 'dots' },
  vintage: { ...BASE, titleFont: 'playfair', titleSize: '66', nameFont: 'playfair', nameSize: '110', nameItalic: true, paper: '#f4ead7', ink: '#4a3423', qrColor: '#4a3423', accent: '#8c6239', frame: 'corners' },
  redroses: { ...BASE, titleFont: 'cormorant', titleSize: '64', titleItalic: true, nameFont: 'allura', nameSize: '150', dateFont: 'cormorant', dateItalic: false, dateSize: '48', ink: '#2e1a1c', nameColor: '#9e1026', qrColor: '#2e1a1c', accent: '#b3122a', frame: 'roses' },
  blush: { ...BASE, titleFont: 'marcellus', titleSize: '54', nameFont: 'alex', nameSize: '150', dateSize: '44', paper: '#fffaf8', ink: '#5c3d38', nameColor: '#a8636a', qrColor: '#5c3d38', accent: '#e8aeb2', frame: 'roseframe', qrShape: 'rounded', noteFont: 'marcellus', noteSize: '34' },
  eucalyptus: { ...BASE, titleFont: 'cormorant', titleSize: '66', nameFont: 'parisienne', nameSize: '130', dateSize: '48', paper: '#fbf8f1', ink: '#3d4a3b', qrColor: '#33402f', accent: '#f7efe3', frame: 'eucalyptus' },
  bordeaux: { ...BASE, titleFont: 'cinzel', titleSize: '50', nameFont: 'allura', nameSize: '150', dateSize: '42', paper: '#1f1013', ink: '#ecd9b4', nameColor: '#e0b868', qrColor: '#3a0f1a', accent: '#8c1c2f', frame: 'roseframe' },
  lineart: { ...BASE, titleFont: 'josefin', titleSize: '50', nameFont: 'pinyon', nameSize: '140', dateSize: '42', ink: '#2b2b2b', qrColor: '#2b2b2b', accent: '#4a4a4a', frame: 'linerose', noteFont: 'josefin', noteSize: '34' },
  pure: { ...BASE, titleFont: 'josefin', titleSize: '46', nameFont: 'marcellus', nameSize: '104', dateSize: '38', ink: '#222222', dateColor: '#777777', qrColor: '#222222', noteFont: 'josefin', noteSize: '32', noteColor: '#666666' },
  luxury: { ...BASE, titleFont: 'cinzel', titleSize: '50', nameFont: 'cinzel', nameSize: '96', dateSize: '42', paper: '#0f0f10', ink: '#e8d5a3', nameColor: '#d9b45f', qrColor: '#0f0f10', accent: '#c9a24d', frame: 'deco' },
  geometric: { ...BASE, titleFont: 'marcellus', titleSize: '54', nameFont: 'alex', nameSize: '146', dateSize: '44', paper: '#fffdf9', ink: '#38332b', qrColor: '#38332b', accent: '#c2a15a', frame: 'geometric', noteFont: 'marcellus', noteSize: '34' },
  // engagement
  rings: { ...BASE, titleFont: 'cormorant', titleSize: '66', nameFont: 'vibes', nameSize: '146', dateSize: '48', paper: '#fffdf8', ink: '#40362a', nameColor: '#a37a2c', qrColor: '#40362a', accent: '#c9a24d', frame: 'rings' },
  hearts: { ...BASE, titleFont: 'playfair', titleSize: '58', nameFont: 'dancing', nameSize: '136', dateSize: '44', paper: '#fff7f7', ink: '#5a1f2b', nameColor: '#c2334d', qrColor: '#5a1f2b', accent: '#e0526b', frame: 'hearts', qrShape: 'dots' },
  lilac: { ...BASE, titleFont: 'marcellus', titleSize: '54', nameFont: 'parisienne', nameSize: '128', dateSize: '44', paper: '#fbf8fd', ink: '#46385a', nameColor: '#7d5fa3', qrColor: '#46385a', accent: '#b79ad6', frame: 'roses', noteFont: 'marcellus', noteSize: '34' },
  champagne: { ...BASE, titleFont: 'cinzel', titleSize: '48', nameFont: 'alex', nameSize: '150', dateSize: '42', paper: '#fbf5e9', ink: '#54452c', nameColor: '#a07a34', qrColor: '#54452c', accent: '#d8b46a', frame: 'bubbles', qrShape: 'rounded' },
  blueroses: { ...BASE, titleFont: 'cormorant', titleSize: '66', nameFont: 'allura', nameSize: '150', dateSize: '48', paper: '#f8fafc', ink: '#2c3e50', nameColor: '#48698a', qrColor: '#2c3e50', accent: '#8fadc8', frame: 'roseframe' },
  // birthday
  balloons: { ...BASE, titleFont: 'montserrat', titleSize: '50', titleBold: true, nameFont: 'dancing', nameSize: '150', nameBold: true, dateSize: '44', ink: '#24304f', nameColor: '#e63956', qrColor: '#24304f', accent: '#e63956', frame: 'balloons', qrShape: 'rounded' },
  pastel: { ...BASE, titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '144', dateSize: '42', paper: '#fff9f5', ink: '#5b4a63', nameColor: '#c96f94', qrColor: '#5b4a63', accent: '#f4a9c0', frame: 'softballoons', qrShape: 'dots', noteFont: 'josefin', noteSize: '34' },
  goldballoons: { ...BASE, titleFont: 'cinzel', titleSize: '48', nameFont: 'vibes', nameSize: '146', dateSize: '42', paper: '#121212', ink: '#efdcae', nameColor: '#e2bd68', qrColor: '#121212', accent: '#c9a24d', frame: 'softballoons' },
  bunting: { ...BASE, titleFont: 'marcellus', titleSize: '56', nameFont: 'parisienne', nameSize: '132', dateSize: '44', paper: '#fffcf4', ink: '#274754', nameColor: '#d9593d', qrColor: '#274754', accent: '#e76f51', frame: 'bunting' },
  disco: { ...BASE, titleFont: 'montserrat', titleSize: '52', titleBold: true, nameFont: 'montserrat', nameSize: '98', nameBold: true, dateSize: '42', paper: '#1c1140', ink: '#ffffff', nameColor: '#ff7ad9', qrColor: '#1c1140', accent: '#ff4fc3', frame: 'confetti', qrShape: 'dots' },
  coral: { ...BASE, titleFont: 'playfair', titleSize: '58', titleItalic: true, nameFont: 'dancing', nameSize: '138', dateItalic: false, dateSize: '44', paper: '#fffaf4', ink: '#5a3626', nameColor: '#dd6a4a', qrColor: '#5a3626', accent: '#f0866a', frame: 'roses' },
  cake: { ...BASE, titleFont: 'josefin', titleSize: '54', titleBold: true, nameFont: 'alex', nameSize: '152', dateSize: '42', paper: '#fff6fa', ink: '#4a2b4d', nameColor: '#c43d83', qrColor: '#4a2b4d', accent: '#f08ab4', frame: 'cake', qrShape: 'rounded', noteFont: 'josefin', noteSize: '34' },
  // other occasions
  baby: { ...BASE, titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '140', dateSize: '42', paper: '#f3f9fd', ink: '#3b5468', nameColor: '#5a93b8', qrColor: '#3b5468', accent: '#a9d0e6', frame: 'clouds', qrShape: 'dots', noteFont: 'josefin', noteSize: '34' },
  graduation: { ...BASE, titleFont: 'marcellus', titleSize: '56', nameFont: 'cinzel', nameSize: '94', dateSize: '44', paper: '#fbfaf6', ink: '#1f2a44', qrColor: '#1f2a44', accent: '#c9a24d', frame: 'caps' },
  corporate: { ...BASE, titleFont: 'montserrat', titleSize: '48', titleBold: true, nameFont: 'montserrat', nameSize: '92', nameBold: true, dateSize: '40', ink: '#14304f', qrColor: '#14304f', accent: '#1f6fb2', frame: 'angles', noteFont: 'montserrat', noteSize: '30' },
  winter: { ...BASE, titleFont: 'cormorant', titleSize: '66', nameFont: 'allura', nameSize: '150', dateSize: '48', paper: '#12314a', ink: '#eaf4fb', qrColor: '#12314a', accent: '#a8d4ee', frame: 'snow' },
  silver: { ...BASE, titleFont: 'cinzel', titleSize: '48', nameFont: 'vibes', nameSize: '146', dateSize: '42', paper: '#f7f8fa', ink: '#3a4149', nameColor: '#6b7683', qrColor: '#3a4149', accent: '#a5afba', frame: 'geometric' },
  ruby: { ...BASE, titleFont: 'cormorant', titleSize: '66', nameFont: 'alex', nameSize: '150', dateSize: '48', paper: '#5c0f1f', ink: '#f6dfc0', nameColor: '#f0c877', qrColor: '#5c0f1f', accent: '#e0b05a', frame: 'hearts' },
  babypink: { ...BASE, titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '140', dateSize: '42', paper: '#fef6f8', ink: '#6a4252', nameColor: '#cf7291', qrColor: '#6a4252', accent: '#f3c0cf', frame: 'clouds', qrShape: 'dots', noteFont: 'josefin', noteSize: '34' },
  moon: { ...BASE, titleFont: 'marcellus', titleSize: '56', nameFont: 'parisienne', nameSize: '132', dateSize: '44', paper: '#22335a', ink: '#f7ecd0', nameColor: '#f3d690', qrColor: '#141f3d', accent: '#f2cf7a', frame: 'moon' },
  gradblack: { ...BASE, titleFont: 'cinzel', titleSize: '48', nameFont: 'cinzel', nameSize: '94', dateSize: '42', paper: '#131313', ink: '#efdcae', nameColor: '#e2bd68', qrColor: '#131313', accent: '#c9a24d', frame: 'caps' },
  lights: { ...BASE, titleFont: 'josefin', titleSize: '54', nameFont: 'alex', nameSize: '150', dateSize: '44', paper: '#1d2430', ink: '#f8ecd2', nameColor: '#ffd98a', qrColor: '#1d2430', accent: '#ffc65c', frame: 'lights', noteFont: 'josefin', noteSize: '34' },
  gala: { ...BASE, titleFont: 'cinzel', titleSize: '48', nameFont: 'marcellus', nameSize: '104', dateSize: '42', paper: '#0d0d10', ink: '#f1e3c0', nameColor: '#e6c36f', qrColor: '#0d0d10', accent: '#d0a54c', frame: 'bubbles' },
  garden: { ...BASE, titleFont: 'marcellus', titleSize: '56', nameFont: 'allura', nameSize: '150', dateSize: '44', paper: '#fbf7ee', ink: '#3c4a3a', nameColor: '#b0752a', qrColor: '#3c4a3a', accent: '#efa93a', frame: 'lights' },
  // with a realistic picture
  realred: { ...BASE, photo: 'realred', titleFont: 'cormorant', titleSize: '68', nameFont: 'alex', nameSize: '152', dateSize: '48', paper: '#f5f2ef', ink: '#3a1216', nameColor: '#a30f1f', accent: '#c9a24d', qrColor: '#2b0f12' },
  blushroses: { ...BASE, photo: 'blushroses', titleFont: 'marcellus', titleSize: '54', nameFont: 'allura', nameSize: '152', dateSize: '44', paper: '#f8f1ea', ink: '#5a3f38', nameColor: '#a8655c', accent: '#cf9a90', qrColor: '#4a332d' },
  whiteroses: { ...BASE, photo: 'whiteroses', titleFont: 'cormorant', titleSize: '68', nameFont: 'vibes', nameSize: '146', dateSize: '48', paper: '#e7ede4', ink: '#34463a', nameColor: '#34463a', accent: '#9db8a6', qrColor: '#2c3d32' },
  realpink: { ...BASE, photo: 'realpink', titleFont: 'playfair', titleSize: '56', nameFont: 'allura', nameSize: '152', dateSize: '44', paper: '#fff5f6', ink: '#6a3444', nameColor: '#c0557a', accent: '#e58aa4', qrColor: '#54283a' },
  heartwreath: { ...BASE, photo: 'heartwreath', titleFont: 'marcellus', titleSize: '52', nameFont: 'alex', nameSize: '126', dateSize: '44', paper: '#f8f3ee', ink: '#5b4038', nameColor: '#b88a3a', accent: '#e39aae', qrColor: '#4a332d' },
  redheart: { ...BASE, photo: 'redheart', titleFont: 'cormorant', titleSize: '64', nameFont: 'vibes', nameSize: '122', dateSize: '48', paper: '#f6f3f0', ink: '#4a1218', nameColor: '#a30f1f', accent: '#a30f1f', qrColor: '#330d12' },
  rosecircle: { ...BASE, photo: 'rosecircle', titleFont: 'cormorant', titleSize: '64', nameFont: 'allura', nameSize: '128', dateSize: '48', paper: '#f9f2ea', ink: '#5c4034', nameColor: '#b8763f', accent: '#e2a184', qrColor: '#4a332a' },
  whitecircle: { ...BASE, photo: 'whitecircle', titleFont: 'cormorant', titleSize: '64', nameFont: 'pinyon', nameSize: '126', dateSize: '48', paper: '#dce6de', ink: '#2f4436', nameColor: '#2f4436', accent: '#8fae9b', qrColor: '#2a3d30' },
  greencircle: { ...BASE, photo: 'greencircle', titleFont: 'marcellus', titleSize: '52', nameFont: 'vibes', nameSize: '122', dateSize: '44', paper: '#f3ede5', ink: '#2f4a34', nameColor: '#2f4a34', accent: '#86a68c', qrColor: '#2a4230' },
  bluecircle: { ...BASE, photo: 'bluecircle', titleFont: 'cormorant', titleSize: '64', nameFont: 'allura', nameSize: '128', dateSize: '48', paper: '#f1f6fb', ink: '#2c4159', nameColor: '#456f9c', accent: '#8fb0d0', qrColor: '#263a50' },
  darkroses: { ...BASE, photo: 'darkroses', titleFont: 'cinzel', titleSize: '48', nameFont: 'alex', nameSize: '152', dateSize: '42', paper: '#0e0b0b', ink: '#f0dcb0', nameColor: '#e2bd68', accent: '#c9a24d', qrColor: '#1a0c0e' },
  ringssilk: { ...BASE, photo: 'ringssilk', titleFont: 'cormorant', titleSize: '68', nameFont: 'vibes', nameSize: '146', dateSize: '48', paper: '#f9e6df', ink: '#5c3a36', nameColor: '#a9695e', accent: '#d9a08f', qrColor: '#4a2e2b' },
  lilaroses: { ...BASE, photo: 'lilaroses', titleFont: 'marcellus', titleSize: '54', nameFont: 'parisienne', nameSize: '130', dateSize: '44', paper: '#f5f0ef', ink: '#46385a', nameColor: '#7d5fa3', accent: '#b79ad6', qrColor: '#3b2f4c' },
  sunflowers: { ...BASE, photo: 'sunflowers', titleFont: 'marcellus', titleSize: '56', nameFont: 'dancing', nameSize: '142', dateSize: '46', paper: '#6e4a30', ink: '#fff1d6', nameColor: '#ffd77a', accent: '#ffcf5c', qrColor: '#2e1c10' },
  balloonscolor: { ...BASE, photo: 'balloonscolor', titleFont: 'montserrat', titleSize: '50', nameFont: 'dancing', nameSize: '150', dateSize: '44', paper: '#faf7f3', ink: '#24304f', nameColor: '#d3203c', accent: '#5a49d6', qrColor: '#24304f', noteFont: 'josefin', noteSize: '34', nameBold: true, titleBold: true },
  balloonsgold: { ...BASE, photo: 'balloonsgold', titleFont: 'cinzel', titleSize: '48', nameFont: 'vibes', nameSize: '146', dateSize: '42', paper: '#0b0b0d', ink: '#f3e3bb', nameColor: '#e8c36c', accent: '#d0a54c', qrColor: '#121212' },
  balloonspink: { ...BASE, photo: 'balloonspink', titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '144', dateSize: '42', paper: '#fbf2ee', ink: '#6a3a4a', nameColor: '#c5607f', accent: '#f0ae98', qrColor: '#553040', noteFont: 'josefin', noteSize: '34' },
  gifts: { ...BASE, photo: 'gifts', titleFont: 'montserrat', titleSize: '50', nameFont: 'dancing', nameSize: '148', dateSize: '44', paper: '#faf5ee', ink: '#234a4a', nameColor: '#b8283a', accent: '#1f7a78', qrColor: '#1f3f40', noteFont: 'josefin', noteSize: '34', nameBold: true, titleBold: true },
  cupcakes: { ...BASE, photo: 'cupcakes', titleFont: 'josefin', titleSize: '54', nameFont: 'alex', nameSize: '152', dateSize: '42', paper: '#faf5f1', ink: '#5a3140', nameColor: '#cf4f78', accent: '#a9d8d2', qrColor: '#4a2836', noteFont: 'josefin', noteSize: '34' },
  goldcircle: { ...BASE, photo: 'goldcircle', titleFont: 'cinzel', titleSize: '46', nameFont: 'alex', nameSize: '128', dateSize: '42', paper: '#f9f2e6', ink: '#54422a', nameColor: '#a07a34', accent: '#d8b46a', qrColor: '#463722' },
  babyblue: { ...BASE, photo: 'babyblue', titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '140', dateSize: '42', paper: '#dce8f0', ink: '#33506a', nameColor: '#3f7ba8', accent: '#7fb0d2', qrColor: '#2f4a60', noteFont: 'josefin', noteSize: '34' },
  babyrose: { ...BASE, photo: 'babyrose', titleFont: 'josefin', titleSize: '52', nameFont: 'dancing', nameSize: '140', dateSize: '42', paper: '#f8e4e6', ink: '#6a4252', nameColor: '#cf5f82', accent: '#eba6b4', qrColor: '#5a3846', noteFont: 'josefin', noteSize: '34' },
  gradcap: { ...BASE, photo: 'gradcap', titleFont: 'marcellus', titleSize: '56', nameFont: 'cinzel', nameSize: '94', dateSize: '44', paper: '#6b4a33', ink: '#fff3dc', nameColor: '#ffd98a', accent: '#e8c36c', qrColor: '#24170d' },
  stringlights: { ...BASE, photo: 'stringlights', titleFont: 'josefin', titleSize: '54', nameFont: 'alex', nameSize: '150', dateSize: '44', paper: '#4f331d', ink: '#fff0d2', nameColor: '#ffd98a', accent: '#ffc65c', qrColor: '#24160b', noteFont: 'josefin', noteSize: '34' },
  goldparty: { ...BASE, photo: 'goldparty', titleFont: 'cinzel', titleSize: '48', nameFont: 'marcellus', nameSize: '104', dateSize: '42', paper: '#0c0a0a', ink: '#f1e3c0', nameColor: '#e6c36f', accent: '#d0a54c', qrColor: '#121010' },
  winterpine: { ...BASE, photo: 'winterpine', titleFont: 'cormorant', titleSize: '68', nameFont: 'allura', nameSize: '150', dateSize: '48', paper: '#f4f4f1', ink: '#1f3d2c', nameColor: '#a01522', accent: '#c9a24d', qrColor: '#1c3628' },
  mauveheart: { ...BASE, photo: 'mauveheart', titleFont: 'josefin', titleSize: '52', nameFont: 'vibes', nameSize: '130', dateSize: '44', paper: '#9b6a7c', ink: '#fff4f2', nameColor: '#ffffff', accent: '#f3cdd6', qrColor: '#3f2430' },
  whiteheart: { ...BASE, photo: 'whiteheart', titleFont: 'cormorant', titleSize: '64', nameFont: 'allura', nameSize: '128', dateSize: '48', paper: '#dfe7e0', ink: '#2f4436', nameColor: '#2f4436', accent: '#8fae9b', qrColor: '#2a3d30' },
  bigrose: { ...BASE, photo: 'bigrose', titleFont: 'marcellus', titleSize: '54', nameFont: 'alex', nameSize: '148', dateSize: '44', paper: '#f6f3f1', ink: '#5a3a38', nameColor: '#b0655f', accent: '#d79a90', qrColor: '#4a2f2d' },
  redsilk: { ...BASE, photo: 'redsilk', titleFont: 'cinzel', titleSize: '48', nameFont: 'vibes', nameSize: '142', dateSize: '42', paper: '#6d0712', ink: '#fbe6c4', nameColor: '#f0cd84', accent: '#d9aa52', qrColor: '#2a0508' },
  ringsroses: { ...BASE, photo: 'ringsroses', titleFont: 'cormorant', titleSize: '68', nameFont: 'pinyon', nameSize: '134', dateSize: '48', paper: '#f3eee8', ink: '#4c4037', nameColor: '#8f6f3e', accent: '#c9a86a', qrColor: '#3d332c' },
  goldhoop: { ...BASE, photo: 'goldhoop', titleFont: 'marcellus', titleSize: '52', nameFont: 'allura', nameSize: '128', dateSize: '44', paper: '#f7efe8', ink: '#5c4034', nameColor: '#b8763f', accent: '#dba985', qrColor: '#4a332a' },
  // admission tickets, always wide
  ticketblue: { ...BASE, photo: 'ticketblue', titleFont: 'oswald', titleSize: '58', titleBold: true, nameFont: 'abril', nameSize: '118', dateSize: '50', paper: '#ead9b0', ink: '#2a2118', nameColor: '#1d3a6b', accent: '#1d3a6b', qrColor: '#2a2118', noteFont: 'josefin', noteSize: '30' },
  ticketred: { ...BASE, photo: 'ticketred', titleFont: 'oswald', titleSize: '58', titleBold: true, nameFont: 'abril', nameSize: '118', dateSize: '50', paper: '#ead9b0', ink: '#2a1c18', nameColor: '#2a1c18', accent: '#8f1220', qrColor: '#2a1c18', noteFont: 'josefin', noteSize: '30' },
  ticketgreen: { ...BASE, photo: 'ticketgreen', titleFont: 'playfair', titleSize: '54', titleBold: true, nameFont: 'vibes', nameSize: '150', dateSize: '48', paper: '#efe3c6', ink: '#23301f', nameColor: '#2f4a2c', accent: '#2f4a36', qrColor: '#23301f', noteFont: 'cormorant', noteSize: '36' },
  ticketfilm: { ...BASE, photo: 'ticketfilm', titleFont: 'oswald', titleSize: '60', titleBold: true, nameFont: 'dancing', nameSize: '140', dateSize: '50', paper: '#e8d8b4', ink: '#1d1a18', nameColor: '#1d1a18', accent: '#3a3430', qrColor: '#1d1a18', noteFont: 'josefin', noteSize: '30' },
  ticketgold: { ...BASE, photo: 'ticketgold', titleFont: 'cinzel', titleSize: '50', titleBold: false, nameFont: 'vibes', nameSize: '146', dateSize: '44', paper: '#121113', ink: '#ecd9a6', nameColor: '#e3bf6b', accent: '#b38a3c', qrColor: '#121113', noteFont: 'cormorant', noteSize: '36' },
  ticketroses: { ...BASE, photo: 'ticketroses', titleFont: 'playfair', titleSize: '52', titleBold: false, nameFont: 'allura', nameSize: '156', dateSize: '46', paper: '#faefe6', ink: '#5b353c', nameColor: '#b04e6c', accent: '#d59aa8', qrColor: '#4b2a31', noteFont: 'cormorant', noteSize: '36' },
  ticketwhite: { ...BASE, photo: 'ticketwhite', titleFont: 'cormorant', titleSize: '62', titleBold: false, nameFont: 'pinyon', nameSize: '136', dateSize: '48', paper: '#f6f0e2', ink: '#38402f', nameColor: '#6d5a2c', accent: '#8d9f86', qrColor: '#30382a', noteFont: 'cormorant', noteSize: '36' },
  ticketpass: { ...BASE, photo: 'ticketpass', titleFont: 'montserrat', titleSize: '48', titleBold: true, nameFont: 'montserrat', nameSize: '92', dateSize: '44', paper: '#ffffff', ink: '#17324f', nameColor: '#17324f', accent: '#1f6fb2', qrColor: '#17324f', noteFont: 'montserrat', noteSize: '26' },
  ticketparty: { ...BASE, photo: 'ticketparty', titleFont: 'oswald', titleSize: '60', titleBold: true, nameFont: 'dancing', nameSize: '150', dateSize: '50', paper: '#fff1cf', ink: '#35205c', nameColor: '#d8264a', accent: '#d8264a', qrColor: '#35205c', noteFont: 'josefin', noteSize: '30' },
  ticketshow: { ...BASE, photo: 'ticketshow', titleFont: 'abril', titleSize: '56', titleBold: false, nameFont: 'abril', nameSize: '118', dateSize: '48', paper: '#4a0d18', ink: '#f6dfae', nameColor: '#ffd98a', accent: '#c79a45', qrColor: '#330810', noteFont: 'josefin', noteSize: '30' },
};
/** Which designs the card page offers for which occasion. */
export const CATEGORIES = {
  wedding: ['mauveheart', 'realred', 'blushroses', 'whiteroses', 'heartwreath', 'rosecircle', 'greencircle', 'bigrose', 'ringsroses', 'darkroses', 'classic', 'gold', 'redroses', 'eucalyptus', 'bordeaux', 'lineart', 'luxury', 'geometric', 'ticketblue', 'ticketroses'],
  engagement: ['ringssilk', 'redheart', 'mauveheart', 'ringsroses', 'redsilk', 'goldhoop', 'bigrose', 'heartwreath', 'realpink', 'whitecircle', 'rings', 'hearts', 'blush', 'lilac', 'blueroses', 'champagne', 'rose', 'night', 'ticketwhite', 'ticketgold'],
  birthday: ['balloonscolor', 'balloonsgold', 'balloonspink', 'gifts', 'cupcakes', 'sunflowers', 'goldparty', 'stringlights', 'lilaroses', 'realpink', 'balloons', 'cake', 'party', 'bunting', 'pastel', 'goldballoons', 'disco', 'coral', 'ticketparty', 'ticketfilm'],
  anniversary: ['goldcircle', 'redsilk', 'redheart', 'goldhoop', 'bluecircle', 'darkroses', 'realred', 'whiteheart', 'goldparty', 'ringssilk', 'silver', 'ruby', 'gold', 'champagne', 'rings', 'bordeaux', 'blueroses', 'night', 'ticketred', 'ticketgold'],
  baby: ['babyblue', 'babyrose', 'balloonspink', 'balloonscolor', 'cupcakes', 'bluecircle', 'realpink', 'whitecircle', 'blushroses', 'gifts', 'baby', 'babypink', 'moon', 'pastel', 'balloons', 'hearts', 'sage', 'cake', 'ticketroses', 'ticketparty'],
  graduation: ['gradcap', 'balloonsgold', 'goldparty', 'stringlights', 'balloonscolor', 'gifts', 'greencircle', 'goldcircle', 'sunflowers', 'lilaroses', 'graduation', 'gradblack', 'goldballoons', 'luxury', 'corporate', 'pure', 'party', 'silver', 'ticketgreen', 'ticketpass'],
  event: ['stringlights', 'goldparty', 'greencircle', 'balloonsgold', 'winterpine', 'sunflowers', 'goldhoop', 'darkroses', 'whiteroses', 'balloonscolor', 'lights', 'gala', 'garden', 'corporate', 'modern', 'disco', 'luxury', 'winter', 'ticketshow', 'ticketfilm'],
  other: ['winterpine', 'sunflowers', 'bluecircle', 'lilaroses', 'goldhoop', 'whiteheart', 'whitecircle', 'rosecircle', 'stringlights', 'gifts', 'pure', 'vintage', 'sage', 'winter', 'coral', 'lineart', 'geometric', 'garden', 'ticketpass', 'ticketwhite'],
  real: Object.keys(DESIGNS).filter((id) => DESIGNS[id].photo !== 'none' && !PHOTOS[DESIGNS[id].photo].ticket),
  ticket: Object.keys(DESIGNS).filter((id) => PHOTOS[DESIGNS[id].photo].ticket),
  all: Object.keys(DESIGNS), // every design can be used for every occasion
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Phones need a dark code on a light ground: otherwise use white behind it, and black if the colour itself is too pale.
const readable = (dark, light, ratio = 4.5) => (luminance(light) + 0.05) / (luminance(dark) + 0.05) >= ratio;
export function qrColors(dark, paper) {
  if (readable(dark, paper)) return { dark, light: paper };
  return { dark: readable(dark, '#ffffff') ? dark : '#000000', light: '#ffffff' };
}

export const asked = {}; // the last font and whose it was, see tap.js
export const fontOf = (d, part, px) => { asked.part = part; asked.font = `${d[`${part}Italic`] ? 'italic ' : ''}${d[`${part}Bold`] ? '700 ' : ''}${px}px ${FONTS[d[`${part}Font`]] || FONTS.cormorant}`; return asked.font; };
export const loadFonts = (d, title, names) => Promise.all([
  loadPhoto(d.photo),
  document.fonts.load(fontOf(d, 'title', 80), title), document.fonts.load(fontOf(d, 'date', 54), title), document.fonts.load(fontOf(d, 'note', 40), d.noteText || 'a'), document.fonts.load(fontOf(d, 'name', 140), names || 'A'), document.fonts.load("30px 'Montserrat'", 'Ač'),
]);

export function drawQr(c, code, d, x, y, box, r = 0, plain = false, margin = 8) { // margin: light modules around the code, both sides together
  c.mark?.('code', x, y, x + box, y + box);
  const { dark, light } = qrColors(d.qrColor, d.paper);
  c.fillStyle = light;
  if (plain && light === d.paper) { /* the ticket's own paper is light enough */ } else if (r) { c.beginPath(); c.roundRect(x, y, box, box, r); c.fill(); } else c.fillRect(x, y, box, box);
  c.fillStyle = dark;
  const n = code.modules.size, s = Math.floor(box / (n + margin));
  const x0 = x + Math.round((box - s * n) / 2), y0 = y + Math.round((box - s * n) / 2);
  const square = (px, py, w, r) => { c.beginPath(); c.roundRect(px, py, w, w, r); c.fill(); };
  const finder = (i, j) => (i < 7 && (j < 7 || j >= n - 7)) || (i >= n - 7 && j < 7);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (!code.modules.get(i, j) || (d.qrShape !== 'square' && finder(i, j))) continue;
    if (d.qrShape === 'dots') square(x0 + j * s, y0 + i * s, s, s * 0.5);
    else if (d.qrShape === 'rounded') square(x0 + j * s, y0 + i * s, s, s * 0.3);
    else c.fillRect(x0 + j * s, y0 + i * s, s, s);
  }
  if (d.qrShape === 'square') return;
  // The three corner marks stay solid shapes, so phones find the code just as easily.
  for (const [i, j] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const px = x0 + j * s, py = y0 + i * s;
    square(px, py, 7 * s, 1.6 * s);
    c.fillStyle = light; square(px + s, py + s, 5 * s, 1.1 * s);
    c.fillStyle = dark; square(px + 2 * s, py + 2 * s, 3 * s, 0.7 * s);
  }
}

function leaf(c, x, y, len, angle) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len / 2, -len * 0.35, len, 0); c.quadraticCurveTo(len / 2, len * 0.35, 0, 0); c.fill();
  c.restore();
}
function flower(c, x, y, r, accent, paper) {
  c.fillStyle = accent;
  for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.48, 0, 7); c.fill(); }
  c.fillStyle = paper; c.beginPath(); c.arc(x, y, r * 0.26, 0, 7); c.fill();
}
function star(c, x, y, r) {
  c.beginPath();
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = k % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.fill();
}
// Draws the same corner twice, mirrored left and right.
const both = (c, fn) => { fn(); c.save(); c.translate(W, 0); c.scale(-1, 1); fn(); c.restore(); };
const corner = (c, y, s) => both(c, () => { c.lineWidth = 5; c.beginPath(); c.moveTo(45, y + s * 230); c.lineTo(45, y); c.lineTo(275, y); c.stroke(); c.strokeRect(62, s > 0 ? y + 17 : y - 47, 30, 30); });
function confetti(c, d, top) {
  const colors = [d.accent, '#ffd166', '#06d6a0', '#118ab2'];
  for (let k = 0; k < (top ? 40 : 80); k++) {
    const a = (k * 0.618034) % 1, b = (k * 0.754878) % 1;
    c.fillStyle = colors[(k * 7 + (k >> 2)) % 4];
    c.save();
    if (top) c.translate(20 + a * (W - 40), 15 + b * 75); else c.translate(k % 2 ? 20 + a * 370 : W - 20 - a * 370, 1445 + b * 285);
    c.rotate(k);
    if (k % 5 === 0) { c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); } else c.fillRect(-12, -5, 24, 10);
    c.restore();
  }
}
function scatter(c, d, list) {
  list.forEach(([x, y, r, a], n) => { c.fillStyle = [d.accent, mix(d.accent, '#ffffff', 0.35), mix(d.accent, '#ffffff', 0.62)][n % 3]; heart(c, x, y, r, a); });
}
function bulb(c, d, x, y) {
  const g = c.createRadialGradient(x, y + 24, 2, x, y + 24, 44);
  g.addColorStop(0, d.accent); g.addColorStop(1, `${d.accent}00`);
  c.globalAlpha = 0.45; c.fillStyle = g; c.fillRect(x - 44, y - 20, 88, 88); c.globalAlpha = 1;
  c.fillStyle = mix(d.ink, d.paper, 0.3); c.fillRect(x - 5, y - 2, 10, 11);
  c.fillStyle = mix(d.accent, '#ffffff', 0.35); c.beginPath(); c.arc(x, y + 21, 13, 0, 7); c.fill();
}
function bubbles(c, d, top) {
  for (let k = 0; k < (top ? 46 : 80); k++) {
    const a = (k * 0.618034) % 1, b = (k * 0.754878) % 1, r = 5 + ((k * 7) % 11) * (k % 6 ? 1.2 : 3);
    const x = top ? a * W : k % 2 ? 15 + a * a * 370 : W - 15 - a * a * 370, y = top ? 8 + b * 60 : H - 12 - b * b * 280;
    c.globalAlpha = 0.25 + (k % 5) * 0.13; c.fillStyle = k % 3 ? d.accent : mix(d.accent, '#ffffff', 0.45);
    c.beginPath(); c.arc(x, y, Math.min(r, top ? 26 : 38), 0, 7); c.fill();
    if (k % 4 === 0) { c.globalAlpha = 0.8; c.lineWidth = 2; c.strokeStyle = d.accent; c.stroke(); }
  }
}
function balloonFrame(colors) {
  const put = (c, d, list) => both(c, () => { const p = colors(d); list.forEach(([x, y, r, n, sx, sy]) => balloon(c, x, y, r, p[n], sx, sy)); });
  return {
    top: (c, d) => put(c, d, [[182, 66, 44, 1, 92, 250], [52, 172, 42, 2, 88, 255], [90, 78, 62, 0, 90, 258]]),
    bottomArt: (c, d) => put(c, d, [[330, H - 130, 40, 4, 170, H - 8], [60, H - 215, 48, 3, 160, H - 8], [235, H - 190, 58, 1, 165, H - 8], [70, H - 95, 46, 2, 158, H - 8], [150, H - 165, 70, 0, 162, H - 8]]),
    topH: 262, inner: 800,
  };
}
const GOLD = '#c2a05a', GREEN = '#3f6b45', SILVER = '#8fa58d';
// Bouquets in all four corners. `side` runs down the edge beside the code and is only drawn on the card.
function bouquet(kind) {
  const line = kind === 'line';
  const flower = (c, d, x, y, r, seed) => rose(c, x, y, r, line ? d.paper : d.accent, seed, line ? d.accent : '');
  const green = (c, d, x, y, l, a) => { if (kind === 'green') twig(c, x, y, l * 1.7, a, 0.16, SILVER); else roseLeaf(c, x, y, l, a, line ? d.paper : GREEN, line ? d.accent : ''); };
  const small = (c, d, x, y, r, a) => bud(c, x, y, r, a, line ? d.paper : d.accent, GREEN, line ? d.accent : '');
  const pale = (d) => ({ ...d, accent: line ? d.accent : mix(d.accent, '#ffffff', 0.3) });
  return {
    top: (c, d) => both(c, () => {
      if (kind === 'green') { twig(c, 150, 50, 240, 0.02, -0.05, SILVER); twig(c, 110, 100, 165, 0.62, 0.1, SILVER); twig(c, 50, 160, 150, 1.25, 0.1, SILVER); } else {
        green(c, d, 175, 55, 120, 0.12); green(c, d, 150, 95, 105, 0.6); green(c, d, 50, 170, 85, 1.35); green(c, d, 85, 150, 90, 0.95);
      }
      if (kind !== 'green') small(c, d, 215, 70, 24, 1.75);
      flower(c, d, 72, 68, 96, 3); flower(c, pale(d), 178, 44, 50, 5); flower(c, pale(d), 46, 178, 46, 8);
    }),
    side: (c, d) => both(c, () => {
      if (kind === 'green') { twig(c, 38, 180, 290, 1.5, -0.06, SILVER); return; }
      green(c, d, 40, 235, 80, 1.2); green(c, d, 30, 262, 74, 1.75); small(c, d, 48, 268, 21, 3.05);
    }),
    bottomArt: (c, d) => both(c, () => {
      green(c, d, 190, H - 170, 120, -0.75); green(c, d, 70, H - 230, 120, -1.45); green(c, d, 130, H - 215, 110, -1.1); green(c, d, 275, H - 62, 105, -0.12); green(c, d, 255, H - 100, 100, -0.45);
      if (kind !== 'green') { small(c, d, 170, H - 200, 28, 0.55); small(c, d, 300, H - 90, 25, 1.2); }
      flower(c, pale(d), 60, H - 205, 62, 11); flower(c, pale(d), 238, H - 62, 60, 14); flower(c, d, 108, H - 100, 118, 21);
    }),
  };
}
function deco(c, y, s) {
  both(c, () => {
    c.lineWidth = 6; c.beginPath(); c.moveTo(40, y + s * 110); c.lineTo(40, y); c.lineTo(W / 2, y); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(58, y + s * 110); c.lineTo(58, y + s * 18); c.lineTo(W / 2, y + s * 18); c.stroke();
    for (const r of [34, 50, 66, 82]) { c.beginPath(); c.arc(58, y + s * 18, r, s > 0 ? 0 : -Math.PI / 2, s > 0 ? Math.PI / 2 : 0); c.stroke(); }
    for (let k = 1; k < 6; k++) { const a = s * (k * Math.PI) / 12; c.beginPath(); c.moveTo(58 + Math.cos(a) * 34, y + s * 18 + Math.sin(a) * 34); c.lineTo(58 + Math.cos(a) * 82, y + s * 18 + Math.sin(a) * 82); c.stroke(); }
  });
  c.save(); c.translate(W / 2, y + s * 9); c.rotate(Math.PI / 4); c.fillRect(-14, -14, 28, 28); c.restore();
}
function prism(c, y, s) {
  const path = (...p) => { c.beginPath(); p.forEach(([x, q]) => c.lineTo(x, y + s * q)); c.stroke(); };
  both(c, () => {
    c.lineWidth = 3;
    path([W / 2, 44], [250, 44], [44, 210], [44, 300]);
    path([250, 44], [130, 44], [44, 116], [44, 210]);
    c.lineWidth = 1.8;
    path([130, 44], [165, 112], [44, 116]); path([165, 112], [250, 44]); path([165, 112], [44, 210]); path([246, 62], [62, 214], [62, 262]);
  });
}
// Top ornaments stay above y=100, bottom ones below y=1430 and beside the logo (x 420–820): never on text or code.
// `corner` ornaments (bottomArt) shrink and move up when the contact line needs the bottom edge.
export const FRAMES = {
  none: {},
  line: { all(c) { c.lineWidth = 4; c.strokeRect(45, 45, W - 90, H - 90); } },
  double: { all(c) { c.lineWidth = 7; c.strokeRect(38, 38, W - 76, H - 76); c.lineWidth = 2; c.strokeRect(56, 56, W - 112, H - 112); } },
  corners: { top: (c) => corner(c, 45, 1), bottom: (c) => corner(c, H - 45, -1) },
  bars: { top: (c) => c.fillRect(0, 0, W, 48), bottom: (c) => c.fillRect(0, H - 48, W, 48) },
  leaves: {
    top: (c) => both(c, () => { for (let k = 0; k < 5; k++) leaf(c, 40 + k * 60, 40, 60, 0.45); }),
    bottomArt: (c) => both(c, () => {
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(40, H - 300); c.quadraticCurveTo(60, H - 60, 350, H - 50); c.stroke();
      for (let k = 0; k <= 7; k++) {
        const u = k / 7, v = 1 - u, x = v * v * 40 + 2 * v * u * 60 + u * u * 350, y = H - (v * v * 300 + 2 * v * u * 60 + u * u * 50);
        const a = Math.atan2(v * 240 + u * 10, v * 20 + u * 290);
        leaf(c, x, y, k > 5 ? 50 : 78, a - 0.9); if (k > 1) leaf(c, x, y, 44, a + 0.8);
      }
    }),
  },
  flowers: {
    top: (c, d) => both(c, () => { flower(c, 50, 48, 44, d.accent, d.paper); flower(c, 130, 40, 28, d.accent, d.paper); }),
    bottomArt: (c, d) => both(c, () => {
      c.fillStyle = d.accent; c.globalAlpha = 0.55;
      for (const [x, y, l, a] of [[150, 1600, 120, -1.2], [230, 1640, 120, -0.5], [90, 1540, 100, -1.7], [300, 1690, 90, -0.2]]) leaf(c, x, y, l, a);
      c.globalAlpha = 1;
      for (const [x, y, r] of [[110, 1640, 90], [235, 1690, 56], [60, 1520, 52], [335, 1705, 36]]) flower(c, x, y, r, d.accent, d.paper);
    }),
  },
  stars: {
    top: (c) => both(c, () => { for (const [x, y, r] of [[70, 60, 34], [190, 50, 16], [330, 66, 22], [480, 45, 12]]) star(c, x, y, r); }),
    bottomArt: (c) => both(c, () => { for (const [x, y, r] of [[90, 1500, 20], [210, 1580, 38], [70, 1660, 26], [330, 1500, 14], [350, 1680, 22], [160, 1690, 12]]) star(c, x, y, r); }),
  },
  confetti: { top: (c, d) => confetti(c, d, true), bottomArt: (c, d) => confetti(c, d, false) },
  roses: { ...bouquet('rose'), topH: 260, inner: 800 },
  roseframe: { ...bouquet('rose'), topH: 260, inner: 800, border: GOLD, all(c) { c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(40, 40, W - 80, H - 80); } },
  eucalyptus: { ...bouquet('green'), topH: 260, inner: 800 },
  linerose: { ...bouquet('line'), topH: 260, inner: 800 },
  deco: { top: (c) => deco(c, 40, 1), bottom: (c) => deco(c, H - 40, -1), side(c) { for (const x of [40, 58]) { c.lineWidth = x === 40 ? 6 : 2; for (const q of [x, W - x]) { c.beginPath(); c.moveTo(q, 150); c.lineTo(q, H - 150); c.stroke(); } } }, topH: 160, inner: 900, pad: 160 },
  geometric: { top: (c) => prism(c, 0, 1), bottom: (c) => prism(c, H, -1), side(c) { c.lineWidth = 3; for (const x of [44, W - 44]) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, H - 300); c.stroke(); } }, topH: 310, inner: 860, pad: 235 },
  rings: {
    top: (c, d) => {
      both(c, () => { c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2 - 100, 64); c.bezierCurveTo(430, 30, 330, 96, 220, 60); c.stroke(); c.fillStyle = d.accent; for (const [x, y, a] of [[430, 56, -2.4], [390, 62, 2.5], [340, 68, -2.5], [290, 70, 2.6]]) leaf(c, x, y, 34, a); heart(c, 200, 58, 13); });
      rings(c, W / 2, 66, 32, d.accent);
    },
    bottomArt: (c, d) => both(c, () => { c.lineWidth = 3; c.beginPath(); c.moveTo(50, H - 270); c.bezierCurveTo(30, H - 90, 160, H - 40, 370, H - 60); c.stroke(); for (const [x, y, l, a] of [[46, H - 210, 60, -0.9], [62, H - 150, 66, -2.3], [66, H - 145, 70, -0.6], [110, H - 95, 74, -0.9], [120, H - 88, 50, 0.9], [190, H - 65, 70, -0.7], [270, H - 58, 60, -0.6]]) leaf(c, x, y, l, a); heart(c, 390, H - 62, 15); heart(c, 52, H - 292, 15); }),
  },
  hearts: {
    top: (c, d) => both(c, () => scatter(c, d, [[62, 62, 40, -0.3], [150, 45, 24, 0.2], [225, 72, 15, -0.2], [300, 38, 18, 0.3], [400, 60, 11, 0], [500, 36, 14, -0.2]])),
    side: (c, d) => both(c, () => scatter(c, d, [[52, 170, 24, 0.25], [95, 245, 12, -0.2], [48, 330, 15, 0.1], [84, 450, 9, 0.3]])),
    bottomArt: (c, d) => both(c, () => scatter(c, d, [[105, H - 95, 74, -0.25], [235, H - 65, 42, 0.25], [70, H - 215, 34, 0.2], [185, H - 175, 24, -0.2], [325, H - 90, 22, -0.1], [120, H - 275, 14, 0], [285, H - 160, 13, 0.3], [385, H - 45, 14, 0.1]])),
  },
  bubbles: { top: (c, d) => bubbles(c, d, true), bottomArt: (c, d) => bubbles(c, d, false) },
  balloons: balloonFrame((d) => [d.accent, '#ffb703', '#2ec4b6', '#7b6cf6', '#ff8fab']),
  softballoons: balloonFrame((d) => [d.accent, mix(d.accent, '#ffffff', 0.45), mix(d.accent, '#7a86c8', 0.35), mix(d.accent, '#ffffff', 0.2), mix(d.accent, '#000000', 0.12)]),
  bunting: {
    top: (c, d) => both(c, () => {
      const colors = [d.accent, '#e9c46a', '#2a9d8f', '#f4a261'], at = (u) => [u * W / 2, 12 + 4 * 34 * ((u * 2) % 1) * (1 - ((u * 2) % 1))];
      c.lineWidth = 3; c.strokeStyle = mix(d.ink, d.paper, 0.35); c.beginPath(); for (let u = 0; u <= 1; u += 0.02) c.lineTo(...at(Math.min(u, 0.9999))); c.stroke();
      for (let k = 0; k < 10; k++) { const [x, y] = at((k + 0.5) / 10); c.fillStyle = colors[k % 4]; c.beginPath(); c.moveTo(x - 23, y - 2); c.lineTo(x + 23, y - 2); c.lineTo(x, y + 46); c.fill(); }
    }),
    bottomArt: (c, d) => both(c, () => { gift(c, 45, H - 40, 150, 130, d.accent, '#fff3d6'); gift(c, 180, H - 40, 120, 90, '#2a9d8f', '#e9c46a'); gift(c, 95, H - 172, 88, 66, '#e9c46a', d.accent); gift(c, 305, H - 40, 70, 58, '#f4a261', '#ffffff'); }),
  },
  cake: { top: (c, d) => confetti(c, d, true), bottomArt: (c, d) => both(c, () => { cake(c, 165, H - 45, 210, d.accent); c.fillStyle = mix(d.accent, '#ffffff', 0.3); heart(c, 330, H - 80, 22, 0.2); heart(c, 375, H - 140, 13, -0.2); heart(c, 40, H - 250, 15, -0.2); }) },
  clouds: {
    top: (c, d) => both(c, () => { cloud(c, 95, 62, 62, mix(d.accent, '#ffffff', 0.25)); cloud(c, 235, 42, 34, d.accent); c.fillStyle = '#f2cf7a'; star(c, 330, 60, 18); star(c, 430, 40, 12); star(c, 520, 66, 15); }),
    side: (c) => both(c, () => { c.fillStyle = '#f2cf7a'; star(c, 60, 200, 20); star(c, 110, 280, 11); star(c, 50, 370, 14); }),
    bottomArt: (c, d) => both(c, () => { c.fillStyle = '#f2cf7a'; star(c, 80, H - 265, 24); star(c, 220, H - 235, 14); star(c, 350, H - 190, 16); cloud(c, 260, H - 85, 82, d.accent); cloud(c, 105, H - 110, 105, mix(d.accent, '#ffffff', 0.3)); }),
  },
  caps: {
    top: (c, d) => both(c, () => { cap(c, 95, 62, 62, -0.25, d.ink, d.accent); c.fillStyle = d.accent; star(c, 210, 45, 20); star(c, 290, 72, 12); star(c, 400, 42, 14); }),
    bottomArt: (c, d) => both(c, () => { cap(c, 130, H - 150, 98, -0.18, d.ink, d.accent); cap(c, 300, H - 85, 56, 0.2, mix(d.ink, d.paper, 0.2), d.accent); c.fillStyle = d.accent; star(c, 60, H - 265, 18); star(c, 260, H - 220, 24); star(c, 370, H - 170, 13); star(c, 70, H - 45, 14); }),
  },
  moon: {
    top: (c, d) => both(c, () => { c.fillStyle = d.accent; for (const [x, y, r] of [[70, 60, 26], [165, 40, 13], [255, 72, 18], [360, 38, 14], [470, 66, 11], [560, 40, 17]]) star(c, x, y, r); }),
    side: (c, d) => both(c, () => { c.fillStyle = d.accent; star(c, 60, 210, 18); star(c, 115, 300, 11); star(c, 50, 400, 14); }),
    bottomArt: (c, d) => both(c, () => {
      c.fillStyle = d.accent; c.beginPath(); c.arc(150, H - 185, 95, 0.55, 5.1); c.arc(185, H - 205, 82, 4.75, 0.75, true); c.fill();
      star(c, 235, H - 215, 26); star(c, 300, H - 160, 15); star(c, 60, H - 295, 15);
      cloud(c, 250, H - 75, 72, mix(d.paper, '#ffffff', 0.35)); cloud(c, 100, H - 70, 80, mix(d.paper, '#ffffff', 0.5));
    }),
  },
  lights: {
    top: (c, d) => both(c, () => {
      const at = (u) => { const v = (u * 2) % 1; return [u * W / 2, 10 + 220 * v * (1 - v)]; };
      c.lineWidth = 3; c.strokeStyle = mix(d.ink, d.paper, 0.4); c.beginPath(); for (let k = 0; k < 100; k++) c.lineTo(...at(k / 100)); c.lineTo(W / 2, 10); c.stroke();
      for (let k = 0; k < 10; k++) bulb(c, d, ...at((k + 0.5) / 10));
    }),
    bottomArt: (c, d) => bubbles(c, d, false),
  },
  angles: {
    top: (c, d) => { c.fillStyle = d.accent; c.beginPath(); c.moveTo(0, 0); c.lineTo(520, 0); c.lineTo(0, 100); c.fill(); c.fillStyle = d.ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 0); c.lineTo(0, 58); c.fill(); },
    bottom: (c, d) => { c.fillStyle = d.accent; c.beginPath(); c.moveTo(W, H); c.lineTo(W - 640, H); c.lineTo(W, H - 60); c.fill(); c.fillStyle = d.ink; c.beginPath(); c.moveTo(W, H); c.lineTo(W - 360, H); c.lineTo(W, H - 34); c.fill(); },
  },
  snow: {
    top: (c) => both(c, () => { for (const [x, y, r] of [[78, 70, 54], [185, 48, 28], [280, 74, 18], [380, 40, 24], [480, 70, 13], [560, 36, 16]]) snowflake(c, x, y, r); }),
    side: (c) => both(c, () => { for (const [x, y, r] of [[60, 190, 26], [115, 265, 13], [55, 350, 18], [95, 480, 12], [50, 620, 15]]) snowflake(c, x, y, r); }),
    bottomArt: (c) => both(c, () => { for (const [x, y, r] of [[110, H - 120, 88], [260, H - 80, 48], [75, H - 262, 30], [225, H - 205, 26], [345, H - 165, 20], [370, H - 60, 24], [180, H - 285, 12]]) snowflake(c, x, y, r); }),
  },
};
export const FRAME_NAMES = Object.keys(FRAMES);

/** The ornament at the top or bottom edge of the guest page; null when the design has none there. */
export function strip(d, where) {
  if (PHOTOS[d.photo]?.box) return where === 'top' ? photoPart(d, 90, 1290, 'hero') : null;
  if (PHOTOS[d.photo]?.ticket) return where === 'top' ? ticketPart(d) : null;
  if (d.photo !== 'none' && d.photo !== 'own') return where === 'top' ? photoPart(d, 0, 430, 'strip tall') : photoPart(d, 1170, 470, 'strip');
  const f = FRAMES[d.frame], draw = where === 'top' ? f.top : f.bottomArt || f.bottom;
  if (!draw) return null;
  const h = where === 'top' ? f.topH || 110 : f.bottomArt ? 320 : f.topH || 110;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: h, className: where === 'top' && f.topH > 200 ? 'strip tall' : 'strip' });
  const c = canvas.getContext('2d');
  if (where === 'bottom') c.translate(0, h - H);
  c.fillStyle = c.strokeStyle = d.accent;
  draw(c, d);
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

// The front of the ticket; the guest page writes names and date on it.
function ticketPart(d) {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: 640, className: 'hero ticket' });
  canvas.setAttribute('aria-hidden', 'true');
  loadPhoto(d.photo).catch(() => {}).then(() => drawTicket(canvas.getContext('2d'), d, PHOTOS[d.photo].ticket, [W, 640]));
  return canvas;
}

// A piece of the realistic picture that fades into the page colour. The place is kept free until it has loaded.
function photoPart(d, y, h, className) {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: h, className });
  canvas.setAttribute('aria-hidden', 'true');
  loadPhoto(d.photo).then(() => {
    const c = canvas.getContext('2d');
    c.translate(0, -y); cover(c, photoImage(d.photo), W, H); c.translate(0, y);
    c.globalCompositeOperation = 'destination-out';
    const fade = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000f'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
    if (y > 0) fade(0, 0, 0, className === 'hero' ? 60 : 150);
    if (y < 1000) fade(0, h, 0, h - (className === 'hero' ? 60 : 150));
    if (innerWidth > 560) { fade(0, 0, 70, 0); fade(W, 0, W - 70, 0); }
  }).catch(() => {});
  return canvas;
}

// The part of a design the guest page shows travels in the QR code as "1-gfffaf0-b1": the ready-made design,
// then only what differs from it. Printed codes depend on this: only ever ADD designs, fonts, frames and letters at the end.
const LETTERS = { a: 'titleFont', b: 'titleBold', c: 'titleItalic', d: 'nameFont', e: 'nameBold', f: 'nameItalic', g: 'paper', h: 'ink', i: 'accent', j: 'frame', k: 'align', l: 'titleSize', m: 'nameSize', n: 'dateSize',
  o: 'dateFont', p: 'dateBold', q: 'dateItalic', r: 'titleColor', s: 'nameColor', t: 'dateColor', u: 'photo' };
const LISTS = { titleFont: Object.keys(FONTS), nameFont: Object.keys(FONTS), dateFont: Object.keys(FONTS), frame: FRAME_NAMES, photo: PHOTO_NAMES, align: ['left', 'center', 'right'] };
const COLORS = ['paper', 'ink', 'accent', 'titleColor', 'nameColor', 'dateColor'];
const FLAGS = ['titleBold', 'titleItalic', 'nameBold', 'nameItalic', 'dateBold', 'dateItalic'];
export function encodeDesign(design) {
  const d = design.photo === 'own' ? { ...design, photo: 'none' } : design; // the own picture never leaves the card page
  const all = Object.values(DESIGNS).map((base, n) => [n, ...Object.entries(LETTERS).filter(([, id]) => (base[id] ?? d[FOLLOW[id]]) !== d[id]).map(([letter, id]) => letter
    + (LISTS[id] ? LISTS[id].indexOf(d[id]) : COLORS.includes(id) ? d[id].slice(1) : typeof d[id] === 'boolean' ? +d[id] : d[id]))].join('-'));
  return all.reduce((best, s) => (s.length < best.length ? s : best));
}
export function decodeDesign(value) {
  const [base, ...changes] = String(value || '0').split('-');
  const d = { ...(Object.values(DESIGNS)[base] || BASE) };
  for (const change of changes) {
    const id = LETTERS[change[0]], v = change.slice(1);
    if (LISTS[id]) d[id] = LISTS[id][v] ?? d[id];
    else if (COLORS.includes(id)) { if (/^[0-9a-f]{6}$/i.test(v)) d[id] = `#${v}`; }
    else if (FLAGS.includes(id)) d[id] = v === '1';
    else if (id && /^\d{2,3}$/.test(v) && v >= 36 && v <= 180) d[id] = v;
  }
  return resolve(d);
}
// The accent colour for lines on the guest page; the text colour where the accent would hardly show on the paper.
export const lineColor = (d) => (readable(d.accent, d.paper, 1.5) || readable(d.paper, d.accent, 1.5) ? d.accent : mix(d.ink, d.paper, 0.4));
export const border = (d) => FRAMES[d.frame].border || d.accent;
export const hasBorder = (d) => !!FRAMES[d.frame].border;
export const fontFamily = (id) => FONTS[id];
export const isDark = (hex) => luminance(hex) < 0.2;

// Accepts what people paste (a profile address, "@name" or just the name).
export const CONTACTS = ['instagram', 'youtube', 'phone'];
export function contact(kind, value) {
  const v = String(value || '').trim().slice(0, 200);
  const m = kind === 'instagram' ? /instagram\.com\/([\w.]+)/i.exec(v) : kind === 'youtube' ? /youtube\.com\/(?:@|c\/|user\/)?([^/?#\s]+)/i.exec(v) : null;
  let name = m ? m[1] : v;
  try { name = decodeURIComponent(name); } catch { /* keep as typed */ }
  return name.replace(/^@/, '').slice(0, 40);
}
export function contactLink(kind, name) {
  if (kind === 'instagram') return /^[\w.]{1,30}$/.test(name) ? `https://www.instagram.com/${name}` : '';
  if (kind === 'youtube') return /^[\p{L}\p{N}_.-]{3,30}$/u.test(name) ? `https://www.youtube.com/@${encodeURIComponent(name)}` : '';
  return /^\+?[\d\s()/.-]{5,25}$/.test(name) ? `tel:${name.replace(/[^\d+]/g, '')}` : '';
}
function icon(c, kind, x, y, s) { // y = middle of the line
  c.lineWidth = s * 0.09;
  c.beginPath();
  if (kind === 'instagram') { c.roundRect(x, y - s / 2, s, s, s * 0.28); c.moveTo(x + s * 0.74, y); c.arc(x + s / 2, y, s * 0.24, 0, 7); c.stroke(); c.beginPath(); c.arc(x + s * 0.76, y - s * 0.26, s * 0.06, 0, 7); c.fill(); }
  else if (kind === 'youtube') { c.roundRect(x, y - s * 0.36, s, s * 0.72, s * 0.2); c.stroke(); c.beginPath(); c.moveTo(x + s * 0.4, y - s * 0.17); c.lineTo(x + s * 0.68, y); c.lineTo(x + s * 0.4, y + s * 0.17); c.fill(); }
  else { c.roundRect(x + s * 0.22, y - s / 2, s * 0.56, s, s * 0.12); c.stroke(); c.beginPath(); c.arc(x + s / 2, y + s * 0.34, s * 0.05, 0, 7); c.fill(); }
}
// Instagram left, YouTube in the middle, phone right, in small letters under the logo.
export function drawContacts(c, contacts, y, pad = 110, width = W, left = 0) {
  c.textAlign = 'left';
  CONTACTS.forEach((kind, n) => {
    if (!contacts[kind]) return;
    let px = 30;
    do { c.font = `${px}px 'Montserrat', sans-serif`; px -= 1; } while (c.measureText(contacts[kind]).width > (width - 2 * pad) / 3 - 60 && px > 12);
    const w = 46 + c.measureText(contacts[kind]).width;
    const x = [left + pad, left + width / 2 - w / 2, left + width - pad - w][n];
    icon(c, kind, x, y - 10, 34);
    c.fillText(contacts[kind], x + 46, y);
  });
}

// Splits the small text into at most four lines, using a wider column or smaller letters only when it must.
function noteLines(c, d, width, height) {
  const value = d.noteCaps ? d.noteText.toLocaleUpperCase() : d.noteText;
  for (let px = +d.noteSize; ; px -= 1) {
    c.font = fontOf(d, 'note', px);
    const gap = d.noteCaps ? px * 0.14 : 0;
    const measure = (s) => c.measureText(s).width + gap * Math.max(0, [...s].length - 1);
    const split = (w) => {
      const lines = [];
      for (const row of value.split('\n').map((r) => r.trim()).filter(Boolean)) {
        let line = '';
        for (const word of row.split(/\s+/)) {
          if (line && measure(`${line} ${word}`) > w) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
        }
        lines.push(line);
      }
      return lines;
    };
    for (let w of [Math.min(760, width), width]) {
      let lines = split(w);
      const fits = lines.length <= 4 && lines.every((l) => measure(l) <= w) && px * (1 + 1.42 * (lines.length - 1)) <= height;
      if (!fits && !(px <= 22 && w === width)) continue;
      if (w < width && lines.length > 1 && !lines.at(-1).includes(' ')) continue; // a single word left over: go wider
      // Even out the lines, so that no single word is left over at the end.
      for (let next; w > 300 && (next = split(w - 10)).length === lines.length && next.every((l) => measure(l) <= w - 10); w -= 10) lines = next;
      return { lines: lines.slice(0, 6), px, gap, measure };
    }
  }
}

// A soft glow in the paper colour keeps text readable where it touches the picture.
export function halo(c, color, draw) {
  c.save(); c.shadowColor = color; c.shadowBlur = 26 * Math.max(1, c.getTransform().a); for (let k = 0; k < 4; k++) draw(); c.restore();
}

/** Wide cards: every ticket, and any other design when that model is chosen. */
export const isWide = (d) => d.layout === 'wide' || !!PHOTOS[d.photo]?.ticket;
export const cardSize = (d) => (isWide(d) ? [WW, WH] : [W, H]);

// "Ana & Adi" in two halves, so that wide cards can set a heart between them or use two lines.
export const couple = (names) => { const p = names.split(/\s+(?:&|\+|und|and|i|dhe|et|♥|❤)\s+/i); return p.length === 2 && p[0] && p[1] ? p : null; };

// The ornaments of an upright card, moved into the corners of a wide one.
export function wideOrnaments(c, d, f) {
  const sheet = Object.assign(document.createElement('canvas'), { width: W, height: H }), s = sheet.getContext('2d');
  const layer = (parts, draw) => { s.clearRect(0, 0, W, H); s.fillStyle = s.strokeStyle = d.accent; for (const part of parts) if (part) { s.save(); part(s, d); s.restore(); } draw(); };
  if (f.all || f.bottom || f.border) {
    // Lines around the edge: the corners stay as they are, the straight pieces between them grow.
    layer([f.all, f.side, f.top, f.bottom], () => {
      const X = [[0, 560, 0, 560], [560, 8, 560, WW - 1120], [W - 560, 560, WW - 560, 560]], Y = [[0, 560, 0, 560], [860, 8, 560, WH - 1120], [H - 560, 560, WH - 560, 560]];
      for (const [sx, sw, x, w] of X) for (const [sy, sh, y, h] of Y) if (w && h) c.drawImage(sheet, sx, sy, sw, sh, x, y, w, h);
    });
  } else if (f.topH) layer([f.top, f.side], () => { c.drawImage(sheet, 0, 0, 600, 600, 0, 0, 480, 480); c.drawImage(sheet, W - 600, 0, 600, 600, WW - 480, 0, 480, 480); });
  else if (f.top) layer([f.top], () => c.drawImage(sheet, 0, 0, W, 120, 0, 0, WW, 169));
  if (f.bottomArt) layer([f.bottomArt], () => { c.drawImage(sheet, 0, H - 400, 400, 400, 0, WH - 372, 260, 260); c.drawImage(sheet, W - 400, H - 400, 400, 400, WW - 260, WH - 372, 260, 260); });
}
// The four corners of an upright picture around the calm middle of the same picture.
export function widePhoto(c, img) {
  cover(c, img, WW, WH);
  const q = 620, z = 470, k = img.naturalWidth / W; // a little smaller, so they stay clear of the text
  for (const right of [0, 1]) for (const low of [0, 1]) {
    const piece = Object.assign(document.createElement('canvas'), { width: q, height: q }), p = piece.getContext('2d');
    p.drawImage(img, right ? img.naturalWidth - q * k : 0, low ? img.naturalHeight - q * k : 0, q * k, q * k, 0, 0, q, q);
    p.globalCompositeOperation = 'destination-out';
    for (const [x0, y0, x1, y1] of [[right ? 0 : q, 0, right ? 170 : q - 170, 0], [0, low ? 0 : q, 0, low ? 170 : q - 170]]) { const g = p.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000f'); g.addColorStop(1, '#0000'); p.fillStyle = g; p.fillRect(0, 0, q, q); }
    c.drawImage(piece, right ? WW - z : 0, low ? WH - z : 0, z, z);
  }
}

function paintWide(c, d, { title, names, sub, code, studio, contacts, invite, own, codes = {}, logoScale = 1 }) {
  const { box, ticket } = PHOTOS[d.photo] || {}, img = photoImage(d.photo), f = FRAMES[d.frame] || FRAMES.none;
  const line = CONTACTS.some((k) => contacts[k]), pass = ticket?.kind === 'pass';
  const social = hasCodes(codes), inColumn = social && (pass || (!!box && !!img)); // small codes stand under the big one; in the text column beside a wreath or on a pass, where its place is taken
  let col = img && !box ? [165, 945] : [100, 900], qr = [1010, 270, 630], top = 110, end = line ? 1105 : 1150; // the text column, the code and the height for the text
  c.fillStyle = d.paper; c.fillRect(0, 0, WW, WH);
  if (ticket) {
    const stub = stubAt(ticket);
    drawTicket(c, d, ticket, [WW, WH], stub);
    drawEdge(c, d, ticket, sub || title.toLocaleUpperCase(), (px) => fontOf(d, 'date', px));
    col = [ticket.kind === 'notch' ? 215 : 200, stub - 35]; qr = [ticket.kind === 'notch' ? 1059 : 1119, pass ? 340 : ticket.art ? 255 : 310, 520]; top = pass ? 62 : 105; end = 1140;
  } else if (box && img) { // the wreath with its code moves to the right
    const s = 0.86, x = WW - W * s, sheet = Object.assign(document.createElement('canvas'), { width: Math.ceil(W * s), height: WH }), p = sheet.getContext('2d');
    p.drawImage(img, 0, -20, W * s, H * s); p.globalCompositeOperation = 'destination-out';
    const g = p.createLinearGradient(0, 0, 90, 0); g.addColorStop(0, '#000f'); g.addColorStop(1, '#0000'); p.fillStyle = g; p.fillRect(0, 0, 90, WH);
    surround(c, img, WW, WH); c.drawImage(sheet, x, 0); qr = [x + box.x * s, box.y * s - 20, box.size * s]; col = [70, 690];
  } else if (img) widePhoto(c, img);
  if (img && +d.veil) { c.globalAlpha = d.veil / 100; c.fillStyle = d.paper; c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; }
  if (!ticket) { c.fillStyle = c.strokeStyle = d.accent; wideOrnaments(c, d, f); if (f.top && !f.topH && !f.bottom) top = 158; }
  const bare = invite && !code; // an invitation without a code: its place is free for the names or the details
  if (bare && !ticket && !box) col = img ? [300, 1448] : [330, 1418];
  if (inColumn) end = 880;
  const width = col[1] - col[0], cx = (col[0] + col[1]) / 2, soft = img || ticket?.art;
  const fit = (value, px, part, w = width) => { let s = px; do { c.font = fontOf(d, part, s); s -= 2; } while (c.measureText(value).width > w && s > 20); return s + 2; };
  const write = (value, px, part, y, x = cx, align = 'center', w = width) => {
    fit(value, px, part, w); c.textAlign = align; c.fillStyle = d[`${part}Color`];
    if (soft) halo(c, d.paper, () => c.fillText(value, x, y));
    c.fillText(value, x, y);
  };
  if (social && ticket && !pass) qr = [qr[0] + 30, qr[1], 460]; // a little smaller, so that long names still fit above the small codes
  if (code) drawQr(c, code, d, ...qr, img || ticket ? 26 : 0, !!ticket);
  if (bare && (ticket || box)) {
    const place = { d, soft, cx: qr[0] + qr[2] / 2, w: ticket ? 470 : box.size * 0.86 + 20 }, row = inviteRows(c, place, { names, sub, invite });
    if (ticket) stack([row.date(1.25), ...row.details(1.1)], pass ? 300 : 330, 1000, 70);
    else stack([row.names(1), row.date(1)], qr[1] + 10, qr[1] + qr[2] - (box.size > 520 ? 60 : 10), 36);
  }
  if (ticket) {
    const sx = qr[0] + qr[2] / 2;
    const parts = couple(names), low = qr[1] + qr[2] + 95; // long names of a couple use two lines here
    if (bare) { /* the details stand here */ } else if (parts && fit(names, 74, 'name', 460) < 46) parts.forEach((n, k) => write(n, 50, 'name', low - 22 + k * 58, sx, 'center', ticket.art ? 400 : 460));
    else write(names, 74, 'name', low, sx, 'center', 460);
    if (pass) { c.fillStyle = '#ffffff'; c.textAlign = 'center'; let px = 44; do { c.font = fontOf(d, 'title', px); px -= 2; } while (c.measureText(sub || title).width > 500); c.fillText(sub || title, sx, 137); } else { c.fillStyle = d.nameColor; const q = qr[1] - 85; heart(c, sx, q, 34, 0); for (const k of [-1, 1]) { c.fillStyle = d.ink; fiveStar(c, sx + k * 85, q + 3, 17); fiveStar(c, sx + k * 140, q + 3, 11); } }
  }
  // Everything in the text column is a row with a height; the white space left over is shared out between the rows.
  const rows = [], head = ticket ? title.toLocaleUpperCase() : title;
  const ts = fit(head, Math.min(+d.titleSize, invite ? 130 : 84), 'title', ticket ? width - 90 : width);
  if (pass) rows.push([88, (y) => { c.fillStyle = '#ffffff'; fit(head, ts, 'title', width - 60); c.textAlign = 'center'; c.fillText(head, cx, 137); }]);
  else if (ticket) rows.push([ts * 1.75, (y) => { // a dark ribbon with cut ends
    const h = ts * 1.75, a = col[0] + 6, b = col[1] - 6;
    c.fillStyle = d.titleColor; c.beginPath(); for (const [x, q] of [[a, 0], [b, 0], [b - 26, h / 2], [b, h], [a, h], [a + 26, h / 2]]) c.lineTo(x, y + q); c.fill();
    fit(head, ts, 'title', width - 90); c.textAlign = 'center'; c.fillStyle = d.paper; c.fillText(head, cx, y + h / 2 + ts * 0.36);
  }]);
  else rows.push([ts, (y) => write(head, ts, 'title', y + ts * 0.82)]);
  const free = inviteRows(c, { d, soft, cx, w: width }, { own }), add = (row, at = rows.length) => { if (row) rows.splice(at, 0, [row.h(1), (y) => row.draw(y, 1)]); };
  add(free.top(1), pass ? 1 : 0);
  const pair = couple(names), want = Math.min(+d.nameSize, invite ? 240 : 170);
  const inWreath = bare && box; // names and date already stand inside the wreath
  const both1 = pair && ticket ? `${pair[0]} MM ${pair[1]}` : names, one = fit(both1, want, 'name');
  if (inWreath) { /* nothing here */ } else if (pair && one < want * 0.72) {
    const two = Math.min(ticket ? (invite ? 100 : 118) : want, fit(pair[0], want, 'name'), fit(pair[1], want, 'name'));
    rows.push([two * 3, (y) => { write(pair[0], two, 'name', y + two * 0.86); c.fillStyle = d.accent; if (ticket) heart(c, cx, y + two * 1.36, two * 0.2, 0); else write('&', two * 0.6, 'name', y + two * 1.56); write(pair[1], two, 'name', y + two * 2.58); }]);
  } else if (pair && ticket) {
    rows.push([one * 1.3, (y) => { c.font = fontOf(d, 'name', one); const a = c.measureText(pair[0]).width, b = c.measureText(pair[1]).width, gap = one * 1.15, x = cx - (a + b + gap) / 2, q = y + one * 0.95;
      write(pair[0], one, 'name', q, x, 'left'); write(pair[1], one, 'name', q, x + a + gap, 'left'); c.fillStyle = d.accent; heart(c, x + a + gap / 2, q - one * 0.3, one * 0.3, 0); }]);
  } else rows.push([one * 1.3, (y) => write(names, one, 'name', y + one * 0.95)]);
  if (own?.mid?.trim() && code && !invite && !ticket && !box) stack([inviteRows(c, { d, soft, cx: qr[0] + qr[2] / 2, w: qr[2] }, { own }).mid(1)], qr[1] + qr[2] + 30, 1090); // under the code
  else add(free.mid(1));
  const ds = Math.min(+d.dateSize, invite ? 110 : 84);
  let later = null; // an invitation names the date after its text
  const date = invite ? { push: (row) => { later = row; } } : rows;
  if (inWreath) { /* nothing here */ } else if (sub && ticket) date.push([ds * 1.5, (y) => { // the date between two double lines
    fit(sub, ds, 'date', width - 260); const w = c.measureText(sub).width / 2 + 34; c.strokeStyle = d.ink;
    for (const [dy, lw] of [[-5, 4], [5, 1.5]]) { c.lineWidth = lw; for (const [a, b] of [[col[0] + 10, cx - w], [cx + w, col[1] - 10]]) { c.beginPath(); c.moveTo(a, y + ds * 0.75 + dy); c.lineTo(b, y + ds * 0.75 + dy); c.stroke(); } }
    write(sub, ds, 'date', y + ds * 1.08, cx, 'center', width - 260);
  }]); else if (sub) date.push([ds, (y) => write(sub, ds, 'date', y + ds * 0.8)]);
  if (d.noteText.trim()) {
    const note = noteLines(c, d, width - 40, (invite && ticket ? 130 : 190) * (invite ? Math.max(1, d.noteSize / 48) : 1)), step = note.px * 1.4;
    rows.push([note.px + step * (note.lines.length - 1), (y) => { note.lines.forEach((l, n) => { c.font = fontOf(d, 'note', note.px); c.fillStyle = d.noteColor; c.textAlign = 'left'; let x = cx - note.measure(l) / 2; const q = y + note.px * 0.85 + n * step;
      if (!note.gap) { if (soft) halo(c, d.paper, () => c.fillText(l, x, q)); c.fillText(l, x, q); } else for (const ch of l) { c.fillText(ch, x, q); x += c.measureText(ch).width + note.gap; } }); }]);
  }
  if (later) rows.push(later);
  if (invite && !invite.front && !(bare && ticket)) for (const x of inviteRows(c, { d, soft, cx, w: width }, { invite }).details(0.92)) rows.push([x.h(1), (y) => x.draw(y, 1)]);
  add(free.low(1));
  if (studio.width) {
    const h = (invite ? 110 : ticket ? 135 : 165) * logoScale, w = (studio.width / studio.height) * h;
    rows.push([h + 16, (y) => { if (isDark(d.paper) || (img && d.photo === 'own')) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(cx - w / 2 - 22, y - 2, w + 44, h + 20, 22); c.fill(); } c.drawImage(studio, cx - w / 2, y + 8, w, h); }, logoScale > 1]);
  }
  if (line && ticket && !social) rows.push([34, (y) => { c.fillStyle = c.strokeStyle = d.ink; drawContacts(c, contacts, y + 26, 8, width, col[0]); }]);
  if (invite || own || logoScale > 1 || inColumn) { // large letters chosen by hand: everything becomes smaller together until it fits
    const kept = (row, n) => (pass && !n) || !!row[2]; // a logo made larger on purpose keeps its size
    const fixed = rows.reduce((sum, row, n) => sum + (kept(row, n) ? row[0] : 0), 0), need = rows.reduce((n, [h]) => n + h, 0) - fixed, room = end - top - fixed - 12 * (rows.length - 1);
    if (need > room) for (const row of rows.filter((r, n) => !kept(r, n))) {
      const [h, draw] = row, s = room / need;
      row[0] = h * s; row[1] = (y) => { c.save(); c.translate(cx * (1 - s), y); c.scale(s, s); draw(0); c.restore(); };
    }
  }
  const gap = Math.max(12, (end - top - rows.reduce((n, [h]) => n + h, 0)) / Math.max(1, rows.length - 1)), g = Math.min(gap, 92);
  let y = pass ? top : top + Math.max(0, (end - top - rows.reduce((n, [h]) => n + h, 0) - g * (rows.length - 1)) / 2);
  for (const [h, draw] of rows) { draw(y); y += h + g; }
  if (social) {
    const lined = !ticket && (f.all || f.bottom);
    if (inColumn) drawSocial(c, d, contacts, codes, col[0], width, pass ? 1130 : 1140, 190);
    else if (ticket) { const mid = qr[0] + qr[2] / 2; drawSocial(c, d, contacts, codes, mid - 265, 530, 1130, 170); }
    else drawSocial(c, d, contacts, codes, lined ? 990 : 1000, lined ? 540 : 660, lined ? 1150 : 1178, lined ? 170 : 200);
  } else if (line && !ticket) {
    if (img) { const q = c.createLinearGradient(0, 1105, 0, 1155); q.addColorStop(0, `${d.paper}00`); q.addColorStop(1, `${d.paper}e6`); c.fillStyle = q; c.fillRect(0, 1105, WW, WH - 1105); }
    c.fillStyle = c.strokeStyle = d.ink; const lined = f.all || f.bottom; drawContacts(c, contacts, lined ? 1150 : 1178, lined ? 230 : 120, WW);
  }
}

export function paint(c, design, content) {
  const d = resolve(design);
  if (isWide(d)) paintWide(c, d, { contacts: {}, ...content }); else if (content.invite) paintInvite(c, d, { contacts: {}, ...content, f: FRAMES[d.frame] || FRAMES.none }); else if (content.own || (PHOTOS[d.photo]?.box && (hasCodes(content.codes) || content.logoScale > 1))) paintOwn(c, d, { contacts: {}, own: {}, ...content, f: FRAMES[d.frame] || FRAMES.none, withNote: d.layout === 'text' && !PHOTOS[d.photo]?.box && !!d.noteText.trim() }); else paintUpright(c, d, content);
}
export function calmStrip(c, d) { // under the contacts
  const g = c.createLinearGradient(0, 1600, 0, 1652);
  g.addColorStop(0, `${d.paper}00`); g.addColorStop(1, `${d.paper}e6`);
  c.fillStyle = g; c.fillRect(0, 1600, W, H - 1600);
}
/** Paper, picture and ornaments of an upright card. */
export function ground(c, d, f, img, line) {
  c.fillStyle = d.paper;
  c.fillRect(0, 0, W, H);
  if (img) { cover(c, img, W, H); c.globalAlpha = d.veil / 100; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  c.fillStyle = c.strokeStyle = d.accent;
  for (const part of [f.all, f.side, f.top, f.bottom]) if (part) { c.save(); part(c, d); c.restore(); }
  if (f.bottomArt) {
    c.save();
    if (line) both(c, () => { c.save(); c.beginPath(); c.rect(0, 0, 330, H); c.clip(); c.translate(0, 1625 - H * 0.6); c.scale(0.6, 0.6); f.bottomArt(c, d); c.restore(); });
    else f.bottomArt(c, d);
    c.restore();
  }
}
const PX_MM = 1240 / 105; // the card is 105 mm wide
/** The main code never gets finer than this many pixels a module (0.34 mm at A6): a larger logo stops there. */
export const finest = (code) => (code ? 4 * (code.modules.size + 8) : 0);
// A contact chosen as a code gets its own small one above its name or sign; the others stay plain text in their place.
const SOCIAL_BASE = 1672, SOCIAL_SIZE = 222;
export const SOCIAL_TOP = SOCIAL_BASE - 40 - SOCIAL_SIZE; // the baseline of the names, the codes above
export function drawSocial(c, d, contacts, codes, left, width, base = SOCIAL_BASE, size = SOCIAL_SIZE) {
  const slot = width / 3, mark = c.mark;
  c.textAlign = 'left';
  CONTACTS.forEach((kind, n) => {
    if (!contacts[kind]) return;
    const mid = left + slot * (n + 0.5);
    let px = 30;
    do { c.font = `${px}px 'Montserrat', sans-serif`; px -= 1; } while (c.measureText(contacts[kind]).width > slot - 60 && px > 12);
    const bare = codes[kind]?.bare, x = mid - (bare ? 17 : (46 + c.measureText(contacts[kind]).width) / 2);
    c.fillStyle = c.strokeStyle = d.ink;
    icon(c, kind, x, base - 10, 34); // a code without its name keeps the little sign, so that guests know which is which
    if (!bare) c.fillText(contacts[kind], x + 46, base);
    if (!codes[kind]) return;
    c.mark = undefined; // a tap here leads to the contacts, not to the link of the guest page
    drawQr(c, codes[kind], d, mid - size / 2, base - 40 - size, size, 14, false, 4);
    const m = codes[kind].modules.size;
    c.smallMm = Math.min(c.smallMm ?? 99, (m * Math.floor(size / (m + 4))) / PX_MM); // how wide the smallest one prints at A6
    c.mark = mark;
    mark?.('contacts', mid - size / 2, base - 40 - size, mid + size / 2, base - 40);
  });
}
const hasCodes = (codes) => Object.keys(codes || {}).length > 0;

function paintUpright(c, design, { title, names, sub, code, studio, contacts = {}, codes = {}, logoScale = 1 }) {
  const d = resolve(design), box = PHOTOS[d.photo]?.box, img = photoImage(d.photo);
  if (box) for (const [id, max] of [['titleSize', 70], ['nameSize', 130], ['dateSize', 50]]) d[id] = String(Math.min(d[id], max));
  const f = FRAMES[d.frame] || FRAMES.none, line = CONTACTS.some((k) => contacts[k]);
  const text = (value, y, px, part, width = d.align === 'center' ? 1080 : 1020) => {
    let s = px;
    do { c.font = fontOf(d, part, s); s -= 2; } while (c.measureText(value).width > width && s > 20);
    c.textAlign = d.align;
    c.fillStyle = d[`${part}Color`];
    if (img) halo(c, d.paper, () => c.fillText(value, { left: W / 2 - width / 2, right: W / 2 + width / 2 }[d.align] || W / 2, y));
    c.fillText(value, { left: W / 2 - width / 2, right: W / 2 + width / 2 }[d.align] || W / 2, y);
  };
  ground(c, d, f, img, line);
  text(title, box ? 92 : 190, +d.titleSize, 'title', img && !box ? Math.min(f.inner || 1080, 720) : f.inner);
  const withNote = d.layout === 'text' && !box;
  const qrBox = box ? [box.x, box.y, box.size] : withNote ? [290, 235, 660] : img ? [200, 250, 840] : [180, 250, 880];
  // The logo keeps its place; where it grows or small codes stand below it, what is above gives way.
  const social = hasCodes(codes), h0 = box ? 145 : line ? 185 : 250, y0 = box ? 1480 : line ? 1432 : 1420;
  const place = (h) => { const y = social ? SOCIAL_TOP - 12 - h : logoScale > 1 ? y0 + h0 - h : y0 + (h0 - h) / 2; return [y, social || logoScale > 1 ? Math.max(0, y0 - y) : 0]; };
  let logoH = h0 * logoScale, [logoY, lift] = place(logoH);
  const over = code && studio.width ? lift - Math.max(0, qrBox[2] - finest(code)) : 0;
  if (over > 0) { logoH = Math.max(Math.min(logoH, h0 * 0.7), logoH - over); [logoY, lift] = place(logoH); }
  c.logoUsed = logoH / h0;
  const limit = 1405 - lift;
  if (lift) { qrBox[0] += lift / 2; qrBox[2] -= lift; }
  if (code) drawQr(c, code, d, ...qrBox, img ? 28 : 0);
  // The date starts below the deepest letter of the names (the j of a script font hangs low).
  let px = +d.nameSize;
  do { c.font = fontOf(d, 'name', px); px -= 2; } while (c.measureText(names).width > (img && !box ? 940 : d.align === 'center' ? 1080 : 1020) && px > 20);
  const drop = Math.round(Math.max(d.nameSize * 0.25 + +d.dateSize, c.measureText(names).actualBoundingBoxDescent + 14 + d.dateSize * 0.75));
  // Bigger names move down, away from the code; the date follows them.
  let nameY = 1130 + Math.max(112, Math.round(d.nameSize * 0.9));
  if (sub) nameY = Math.max(1225, Math.min(nameY, 1405 - drop));
  nameY -= lift;
  if (box) nameY = sub ? Math.min(1345, 1440 - drop) : 1370; // below the wreath; the logo is a little smaller there
  if (withNote) {
    const below = d.nameSize * 0.9 + (sub ? drop : d.nameSize * 0.25);
    const top = 905 - lift, note = noteLines(c, d, 980, limit - top - below), step = note.px * 1.42;
    const tall = note.lines.length ? note.px + step * (note.lines.length - 1) : 0;
    const free = Math.max(0, limit - top - tall - below); // shared out as white space around the small text
    const noteY = top + free * 0.3 + note.px;
    c.font = fontOf(d, 'note', note.px); c.fillStyle = d.noteColor; c.textAlign = 'left';
    note.lines.forEach((l, n) => {
      const w = note.measure(l);
      let x = { left: 130, right: W - 130 - w }[d.align] ?? W / 2 - w / 2;
      if (!note.gap) c.fillText(l, x, noteY + n * step);
      else for (const ch of l) { c.fillText(ch, x, noteY + n * step); x += c.measureText(ch).width + note.gap; }
    });
    nameY = Math.round(top + free * 0.65 + tall + d.nameSize * 0.9);
  }
  text(names, nameY, +d.nameSize, 'name', img && !box ? 940 : undefined);
  if (sub) text(sub, nameY + drop, +d.dateSize, 'date');
  if (line && img) calmStrip(c, d);
  if (studio.width) {
    const h = logoH, w = (studio.width / studio.height) * h, y = logoY;
    if (isDark(d.paper) || (img && d.photo === 'own')) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(W / 2 - w / 2 - 24, y - 10, w + 48, h + 20, 24); c.fill(); }
    c.drawImage(studio, W / 2 - w / 2, y, w, h);
  }
  c.fillStyle = c.strokeStyle = d.ink;
  if (social) drawSocial(c, d, contacts, codes, f.pad || 110, W - 2 * (f.pad || 110));
  else if (line) drawContacts(c, contacts, 1672, f.pad);
}
