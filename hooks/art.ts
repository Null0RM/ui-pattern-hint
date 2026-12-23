import type { Language } from '../types'
import {
  INK,
  LINE,
  SOFT,
  BLUE,
  LOOP,
  OPEN,
  WIDTH,
  HEIGHT,
  anim,
  move,
  rect,
  panel,
  lines,
  text,
  slide,
  fade,
  appear,
  dim,
  pointer,
  clip,
  phone,
  frame,
  star,
  ROW,
  crumbs,
  PALE,
  RED,
  dot,
  stroke,
  jump,
  from,
  pointerAlong,
  glass,
} from './draw'

// One small drawing for each pattern that is described most often.
const BODY: Record<string, string> = {
  'dropdown-menu':
    rect(46, 10, 76, 19, INK, 5) + rect(56, 17.5, 38, 4, '#fff', 2) +
    '<path d="M106 17.5l4 4 4-4" fill="none" stroke="#fff" stroke-width="1.8"/>' +
    appear(panel(46, 33, 76, 52) + lines(56, 44, [48, 56, 36], 13), '0 -8') +
    pointer('142 80', '100 21'),
  'speed-dial':
    [58, 38, 18].map(y => appear(`<circle cx="134" cy="${y}" r="8" fill="#fff" stroke="${LINE}"/><circle cx="134" cy="${y}" r="3" fill="${BLUE}"/>${rect(92, y - 2, 30, 4, LINE, 2)}`, `0 ${78 - y}`)).join('') +
    `<circle cx="134" cy="80" r="11" fill="${INK}"/><path d="M134 75v10M129 80h10" stroke="#fff" stroke-width="2"/>` +
    lines(16, 18, [58, 48, 54, 36], 13) + pointer('70 70', '136 82'),
  fab:
    lines(16, 16, [90, 74, 84, 60, 78, 50], 12) +
    `<g><circle cx="140" cy="72" r="13" fill="${INK}"/><path d="M140 66v12M134 72h12" stroke="#fff" stroke-width="2"/>${move('0 0;0 -4;0 0', '0;.5;1')}</g>`,
  'modal-dialog':
    lines(16, 14, [70, 120, 104, 112, 90, 60], 13) + dim(0, 0, WIDTH, HEIGHT) +
    appear(panel(38, 20, 92, 56) + lines(48, 31, [40], 11, INK) + lines(48, 42, [70, 54], 8) + rect(82, 60, 38, 10, BLUE, 3), '0 10'),
  'bottom-sheet':
    phone(lines(62, 16, [30, 44, 38, 42, 28], 11) + dim(54, 5, 60, 86) + slide(rect(54, 48, 60, 50, '#fff', 8) + rect(76, 53, 16, 2.5, LINE, 1) + lines(62, 62, [40, 34, 38], 10), '0 48')),
  drawer:
    lines(16, 16, [90, 120, 104, 112, 70], 14) + dim(0, 0, WIDTH, HEIGHT) +
    slide(rect(-6, 0, 74, HEIGHT, '#fff', 6) + lines(12, 16, [30], 1, INK) + lines(12, 32, [44, 38, 46, 34], 13), '-72 0'),
  tooltip:
    lines(24, 60, [120, 96], 12) + `<circle cx="84" cy="48" r="7" fill="${SOFT}"/>` + text(82, 51.5, 'i', 9) +
    appear(rect(44, 12, 80, 22, INK, 5) + '<path d="M80 34l4 5 4-5z" fill="#1e293b"/>' + lines(53, 18, [60, 42], 7, '#fff'), '0 5') +
    pointer('134 86', '85 49'),
  popover:
    rect(18, 12, 50, 17, INK, 5) + rect(28, 18.5, 30, 4, '#fff', 2) +
    appear('<path d="M40 38l5-6 5 6z" fill="#cbd5e1"/>' + panel(18, 37, 104, 50) + lines(28, 47, [36], 1, INK) + lines(28, 57, [80, 64], 8) + rect(28, 74, 30, 8, BLUE, 3), '0 -6') +
    pointer('140 30', '46 21'),
  toast:
    lines(16, 14, [90, 120, 104, 70], 13) +
    appear(rect(34, 66, 100, 20, INK, 10) + `<circle cx="46" cy="76" r="4.5" fill="#22c55e"/>` + rect(56, 74, 62, 4, '#fff', 2), '0 16'),
  snackbar:
    lines(16, 14, [90, 120, 104, 70], 13) +
    appear(rect(16, 66, 136, 20, INK, 4) + rect(26, 74, 58, 4, '#fff', 2) + text(112, 79.5, '되돌리기', 8.5, '#93c5fd'), '0 24'),
  accordion:
    ROW(8) + fade(lines(32, 31, [96, 80], 9)) +
    `<g transform="translate(0 24)">${ROW(29) + ROW(50)}${move('0 0;0 0;0 24;0 24;0 0;0 0', OPEN)}</g>` +
    pointer('150 86', '128 17'),
  tabs:
    [22, 68, 114].map(x => rect(x, 14, 32, 4, INK, 2)).join('') + rect(14, 25, 140, 1, LINE, 0) +
    rect(18, 24, 40, 2.5, BLUE, 1, anim('x', '18;18;64;64;110;110;18', '0;.28;.36;.61;.69;.94;1')) +
    frame(lines(20, 38, [120, 96, 110, 60], 12), 0, 3) +
    frame([20, 66, 112].map(x => rect(x, 38, 38, 42, SOFT, 5)).join(''), 1, 3) +
    frame(rect(20, 38, 50, 42, SOFT, 5) + lines(80, 42, [66, 54, 60], 13), 2, 3),
  carousel:
    clip(20, 12, 128, 60, `<g>${[0, 1, 2, 3, 4].map(i => rect(44 + (i - 1) * 88, 12, 80, 60, i % 2 ? '#bfdbfe' : '#c7d2fe', 7)).join('')}${move('0 0;0 0;-88 0;-88 0;-176 0;-176 0;0 0', '0;.25;.36;.6;.71;.94;1')}</g>`, 6) +
    [72, 84, 96].map((x, i) => `<circle cx="${x}" cy="84" r="3" fill="${LINE}"/>${frame(`<circle cx="${x}" cy="84" r="3" fill="${INK}"/>`, i, 3)}`).join(''),
  skeleton:
    `<g>${`<circle cx="34" cy="30" r="13" fill="${LINE}"/>` + lines(56, 22, [84, 56], 13) + rect(20, 54, 128, 28, LINE, 5)}${anim('opacity', '1;.35;1;.35;1', '0;.25;.5;.75;1')}</g>`,
  spinner:
    `<circle cx="84" cy="48" r="18" fill="none" stroke="${SOFT}" stroke-width="5"/><path d="M84 30a18 18 0 0 1 18 18" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 84 48" to="360 84 48" dur=".9s" repeatCount="indefinite"/></path>`,
  switch:
    rect(56, 33, 56, 30, BLUE, 15, anim('fill', `${LINE};${LINE};${BLUE};${BLUE};${LINE};${LINE}`, OPEN)) +
    `<circle cx="97" cy="48" r="11.5" fill="#fff">${anim('cx', '71;71;97;97;71;71', OPEN)}</circle>` + pointer('140 84', '86 54'),
  'infinite-scroll':
    phone(`<g>${Array.from({ length: 11 }, (_, i) => rect(62, 13 + i * 18, 11, 11, '#bfdbfe', 3) + lines(78, 14 + i * 18, [28, 18], 6)).join('')}${move('0 0;0 -36;0 -36;0 -90;0 -90', '0;.3;.45;.8;1')}</g>`) +
    `<path d="M134 34v28M128 56l6 7 6-7" fill="none" stroke="${INK}" stroke-width="2.5"/>`,
  'mobile-menu':
    phone(lines(62, 34, [44, 36, 42, 30], 12) + slide(rect(54, 26, 60, 65, INK, 0) + lines(62, 36, [34, 28, 38, 24], 13, '#fff'), '0 -68') + rect(54, 5, 60, 21, '#fff', 0) + rect(54, 25.5, 60, 1, LINE, 0) + [11, 15, 19].map(y => rect(97, y, 11, 1.8, INK, 1)).join('')) +
    pointer('136 76', '103 17'),
  'count-up':
    ['0', '318', '742', '986', '1,024', '1,024', '1,024', '1,024'].map((n, i, all) => frame(text(84, 56, n, 30, INK, 'text-anchor="middle" font-weight="600"'), i, all.length)).join('') + rect(62, 70, 44, 4, LINE, 2),
  'context-menu':
    rect(26, 24, 36, 44, '#bfdbfe', 5) + lines(26, 76, [36]) +
    appear(panel(58, 38, 76, 50) + lines(68, 48, [48, 56, 38], 13), '0 -4') + pointer('140 14', '54 36') + fade(text(66, 30, '우클릭', 9, BLUE)),
  'masonry-grid':
    [[20, 8, 44], [20, 56, 32], [64, 8, 26], [64, 38, 50], [108, 8, 54], [108, 66, 22]].map(([x = 0, y = 0, h = 0], i) =>
      `<g>${rect(x, y, 40, h, ['#bfdbfe', '#c7d2fe', '#ddd6fe'][i % 3], 5)}${anim('opacity', '0;0;1;1;0', `0;${(0.04 + i * 0.06).toFixed(2)};${(0.12 + i * 0.06).toFixed(2)};.94;1`)}</g>`).join(''),
  breadcrumb: crumbs([['홈', 20, 12], ['신발', 48, 22], ['운동화', 86, 33]]),
  'progress-bar':
    rect(24, 44, 120, 10, SOFT, 5) + rect(24, 44, 84, 10, BLUE, 5, anim('width', '4;36;58;96;120;120', '0;.25;.4;.65;.85;1')) + lines(24, 28, [48], 1),
  'sticky-header':
    clip(14, 6, 140, 84, `<g>${rect(14, 6, 140, 26, '#c7d2fe', 0) + lines(24, 62, [110, 90, 116, 80, 104, 96, 70], 13)}${move('0 0;0 0;0 -58;0 -58;0 0', '0;.12;.6;.85;1')}</g><g transform="translate(0 0)">${rect(14, 6, 140, 18, INK, 0) + rect(24, 13, 34, 4, '#fff', 2) + rect(118, 13, 26, 4, '#fff', 2)}${move('0 26;0 26;0 0;0 0;0 0;0 26', '0;.12;.3;.6;.85;1')}</g>`, 6),
  'star-rating':
    [19, 46, 73, 100, 127].map((x, i) => star(x, SOFT) + `<g>${star(x, '#f59e0b')}${anim('opacity', '0;0;1;1;0', `0;${(0.1 + i * 0.1).toFixed(2)};${(0.13 + i * 0.1).toFixed(2)};.92;1`)}</g>`).join('') +
    `<g transform="translate(140 52)"><path d="M0 0v12l3.2-2.8 2.1 4.8 2.3-1-2.1-4.7h4.3z" fill="${INK}" stroke="#fff"/>${move('30 52;140 52;140 52;30 52', '0;.52;.9;1', '')}</g>`,
  lightbox:
    [16, 64, 112].map(x => rect(x, 28, 40, 40, x === 64 ? '#93c5fd' : SOFT, 5)).join('') + fade(rect(0, 0, WIDTH, HEIGHT, '#0f172a', 0), '.75') +
    rect(34, 12, 100, 72, '#93c5fd', 6, anim('x', '64;64;34;34;64;64', OPEN) + anim('y', '28;28;12;12;28;28', OPEN) + anim('width', '40;40;100;100;40;40', OPEN) + anim('height', '40;40;72;72;40;40', OPEN)) + pointer('140 86', '86 52'),
  'pull-to-refresh':
    phone(`<g>${`<path d="M84 -14a7 7 0 1 1-7 7" fill="none" stroke="${BLUE}" stroke-width="2.5"><animateTransform attributeName="transform" type="rotate" from="0 84 -7" to="360 84 -7" dur=".9s" repeatCount="indefinite"/></path>` + lines(62, 14, [44, 36, 42, 30, 38, 26], 13)}${move('0 0;0 26;0 26;0 0;0 0', '0;.3;.68;.8;1')}</g>`) +
    `<g transform="translate(130 52)"><circle r="7" fill="${INK}" opacity=".25"/>${move('130 28;130 62;130 62;130 28;130 28', '0;.3;.4;.6;1')}</g>`,
  'swipe-to-delete':
    [14, 38, 62].map(y => panel(20, y, 128, 20, 4) + lines(30, y + 8, [64])).join('') +
    clip(20, 38, 128, 20, rect(110, 38, 38, 20, '#ef4444', 0) + text(129, 51.5, '삭제', 9, '#fff', 'text-anchor="middle"') + slideBack(), 4),
  typewriter:
    clip(26, 34, 116, 26, `${text(28, 53, '안녕하세요!', 18, INK, 'font-weight="600"')}<g transform="translate(116 0)">${rect(26, 34, 130, 26, '#f8fafc', 0) + rect(28, 37, 2, 20, BLUE, 1)}${move('0 0;18 0;36 0;54 0;72 0;90 0;98 0;98 0', '0;.1;.2;.3;.4;.5;.6;1', 'calcMode="discrete"')}</g>`),
  marquee:
    rect(0, 34, WIDTH, 28, INK, 0) + `<g>${[0, 1, 2, 3].map(i => text(8 + i * 112, 52, '무료배송 이벤트 ·', 12.5, '#fff')).join('')}${move('0 0;-112 0', '0;1', '')}</g>`,
  'card-flip':
    `<g transform="translate(84 48)"><g>${rect(-28, -36, 56, 72, INK, 7) + text(0, 5, '?', 18, '#fff', 'text-anchor="middle"')}<animateTransform attributeName="transform" type="scale" values="1 1;1 1;0 1;0 1;1 1;1 1" keyTimes="0;.24;.34;.82;.92;1" ${LOOP}/></g><g>${rect(-28, -36, 56, 72, '#bfdbfe', 7) + lines(-18, -22, [36, 28, 32], 14, BLUE)}<animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 1;0 1;0 1" keyTimes="0;.34;.44;.72;.82;1" ${LOOP}/></g></g>`,
  'hover-card':
    rect(20, 66, 46, 5, BLUE, 2) + lines(20, 80, [120], 1) +
    appear(panel(20, 8, 108, 50) + dot(40, 28, 10, PALE) + lines(57, 21, [54, 38], 10) + rect(57, 42, 32, 8, BLUE, 4), '0 6') + pointer('144 84', '48 68'),
  'confirmation-dialog':
    lines(16, 14, [70, 120, 104, 112, 90, 60], 13) + dim(0, 0, WIDTH, HEIGHT) +
    appear(panel(32, 14, 104, 68) + dot(84, 31, 8, '#fee2e2') + rect(82.8, 26.5, 2.4, 6, RED, 1) + dot(84, 35.4, 1.4, RED) + lines(54, 47, [60], 1) + rect(42, 62, 40, 12, SOFT, 4) + rect(86, 62, 40, 12, RED, 4), '0 8'),
  'command-palette':
    lines(16, 14, [70, 120, 104, 112, 90, 60], 13) + dim(0, 0, WIDTH, HEIGHT) +
    appear(panel(26, 10, 116, 74) + glass(39, 23) + lines(50, 21, [46], 1, INK) + rect(26, 34, 116, 1, LINE, 0) + rect(31, 39, 106, 13, '#dbeafe', 3, jump('y', '39;39;53;67;39', '0;.42;.56;.7;1')) + lines(40, 43.5, [62, 48, 56], 14), '0 -6'),
  'alert-banner':
    lines(16, 38, [120, 136, 104, 90], 13) + slide(rect(0, 0, WIDTH, 24, BLUE, 0) + rect(14, 10, 90, 4, '#fff', 2) + stroke('M147 8.5l7 7M154 8.5l-7 7', '#fff', 1.8), '0 -26'),
  'progress-ring':
    `<circle cx="84" cy="48" r="29" fill="none" stroke="${SOFT}" stroke-width="8"/><circle cx="84" cy="48" r="29" fill="none" stroke="${BLUE}" stroke-width="8" stroke-linecap="round" stroke-dasharray="182.2" stroke-dashoffset="46" transform="rotate(-90 84 48)">${anim('stroke-dashoffset', '182;182;46;46;182', '0;.08;.7;.94;1')}</circle>` +
    text(84, 53, '75%', 14, INK, 'text-anchor="middle" font-weight="600"'),
  'top-loading-bar':
    panel(14, 8, 140, 80) + rect(14.5, 8.5, 139, 13, SOFT, 5) + dot(22, 15, 2, LINE) + dot(29, 15, 2, LINE) +
    rect(14.5, 21.5, 104, 3.5, BLUE, 0, anim('width', '4;50;72;139;139', '0;.25;.5;.8;1')) + lines(24, 36, [90, 120, 104, 70], 12),
  checkbox:
    [16, 40, 64].map((y, i) => `<rect x="34" y="${y}" width="16" height="16" rx="4" fill="#fff" stroke="${LINE}" stroke-width="1.5"/>` + lines(60, y + 6, [[72, 56, 64][i] ?? 60]) + (i === 1 ? '' : from(rect(34, y, 16, 16, BLUE, 4) + stroke(`M38 ${y + 8.5}l3 3.2 5.4-6.6`, '#fff', 2.2), 0.2 + i * 0.12))).join(''),
  'radio-group':
    [24, 48, 72].map((y, i) => `<circle cx="42" cy="${y}" r="8" fill="#fff" stroke="${LINE}" stroke-width="1.5"/>` + lines(60, y - 2, [[72, 56, 64][i] ?? 60]) + frame(`<circle cx="42" cy="${y}" r="8" fill="#fff" stroke="${BLUE}" stroke-width="2"/>` + dot(42, y, 4.2, BLUE), i, 3)).join(''),
  'segmented-control':
    rect(18, 32, 132, 32, SOFT, 9) + `<rect x="106" y="35" width="41" height="26" rx="7" fill="#fff" stroke="${LINE}">${anim('x', '21;21;63.5;63.5;106;106;21', '0;.25;.36;.6;.71;.94;1')}</rect>` + [30, 72.5, 115].map(x => rect(x, 46, 23, 4, INK, 2)).join(''),
  combobox:
    panel(24, 8, 120, 22) + rect(33, 17, 34, 4, INK, 2, anim('width', '0;0;18;34;34;0', '0;.12;.3;.45;.94;1')) + rect(70, 13, 1.6, 12, BLUE, 0, anim('x', '35;35;54;70;70;35', '0;.12;.3;.45;.94;1')) +
    panel(24, 34, 120, 54) + rect(29, 39, 110, 13, '#dbeafe', 3) + lines(34, 43.5, [64], 1, INK) +
    `<g opacity=".12">${lines(34, 57, [50, 76], 14)}${anim('opacity', '1;1;1;.12;.12;1', '0;.2;.3;.45;.94;1')}</g>`,
  'filter-chip':
    rect(16, 10, 40, 17, SOFT, 8.5) + rect(24, 16.5, 24, 4, '#94a3b8', 2) + rect(62, 10, 44, 17, BLUE, 8.5, anim('fill', `${SOFT};${SOFT};${BLUE};${BLUE};${SOFT};${SOFT}`, OPEN)) + rect(71, 16.5, 26, 4, '#fff', 2) + rect(112, 10, 40, 17, SOFT, 8.5) + rect(120, 16.5, 24, 4, '#94a3b8', 2) +
    [16, 51, 86, 121].map((x, i) => (i % 2 ? `<g opacity=".12">${rect(x, 40, 31, 44, PALE, 5)}${anim('opacity', '1;1;.12;.12;1;1', OPEN)}</g>` : rect(x, 40, 31, 44, PALE, 5))).join('') + pointer('150 88', '84 20'),
  slider:
    rect(24, 45, 120, 6, SOFT, 3) + rect(24, 45, 82, 6, BLUE, 3, anim('width', '26;26;100;100;82;82;26', '0;.12;.4;.5;.65;.92;1')) +
    `<circle cx="106" cy="48" r="10" fill="#fff" stroke="${BLUE}" stroke-width="3">${anim('cx', '50;50;124;124;106;106;50', '0;.12;.4;.5;.65;.92;1')}</circle>`,
  'range-slider':
    rect(24, 53, 120, 6, SOFT, 3) + rect(52, 53, 62, 6, BLUE, 3, anim('x', '24;24;52;52;52;24', '0;.12;.35;.6;.94;1') + anim('width', '120;120;92;92;62;120', '0;.12;.35;.45;.7;1')) +
    `<circle cx="52" cy="56" r="9" fill="#fff" stroke="${BLUE}" stroke-width="3">${anim('cx', '24;24;52;52;52;24', '0;.12;.35;.6;.94;1')}</circle><circle cx="114" cy="56" r="9" fill="#fff" stroke="${BLUE}" stroke-width="3">${anim('cx', '144;144;144;114;114;144', '0;.12;.45;.7;.94;1')}</circle>` + lines(24, 24, [40], 1, INK) + rect(116, 24, 28, 4, LINE, 2),
  'number-stepper':
    panel(30, 31, 108, 34, 9) + rect(62, 31.5, 1, 33, LINE, 0) + rect(105, 31.5, 1, 33, LINE, 0) + stroke('M41 48h11', INK, 2.4) + stroke('M116 48h11M121.500 42.5v11', INK, 2.4) +
    ['1', '2', '3'].map((n, i) => frame(text(84, 55, n, 20, INK, 'text-anchor="middle" font-weight="600"'), i, 3)).join('') + `<g transform="translate(124 52)"><path d="M0 0v12l3.2-2.8 2.1 4.8 2.3-1-2.1-4.7h4.3z" fill="${INK}" stroke="#fff"/></g>`,
  'date-picker':
    panel(34, 5, 100, 86) + lines(44, 14, [36], 1, INK) + stroke('M116 12.5l-3 3 3 3M122 12.5l3 3-3 3', '#94a3b8', 1.6) +
    Array.from({ length: 28 }, (_, i) => rect(43 + (i % 7) * 12.2, 28 + Math.floor(i / 7) * 15, 9, 9, SOFT, 2.5)).join('') + fade(rect(89.8, 56, 13, 13, BLUE, 4)) + pointer('146 86', '97 63'),
  'wheel-picker':
    panel(44, 5, 80, 86, 8) + rect(49, 37, 70, 22, '#dbeafe', 5) +
    clip(44, 6, 80, 84, `<g transform="translate(0 -44)">${['7', '8', '9', '10', '11', '12'].map((n, i) => text(84, 32 + i * 22, n, 15, INK, 'text-anchor="middle" font-weight="600"')).join('')}${move('0 0;0 0;0 -22;0 -22;0 -44;0 -44;0 0', '0;.12;.3;.45;.65;.92;1')}</g><rect x="44" y="6" width="80" height="26" fill="#fff" opacity=".7"/><rect x="44" y="64" width="80" height="26" fill="#fff" opacity=".7"/>`, 8),
  'file-upload':
    `<rect x="22" y="12" width="124" height="72" rx="9" fill="#fff" stroke="${BLUE}" stroke-width="2" stroke-dasharray="6 5">${anim('stroke', `${LINE};${LINE};${BLUE};${BLUE};${LINE};${LINE}`, OPEN)}</rect>` + lines(60, 72, [48], 1) +
    `<g>${panel(72, 24, 26, 34, 4) + lines(77, 33, [16, 16, 10], 7, PALE)}<path d="M94 50v12l3.200-2.8 2.1 4.8 2.3-1-2.1-4.7h4.300z" fill="${INK}" stroke="#fff"/>${move('72 34;72 34;0 0;0 0;72 34;72 34', '0;.1;.38;.88;.95;1')}</g>`,
  'image-cropper':
    rect(28, 8, 112, 80, PALE, 5) + dot(116, 26, 8, '#fde68a') + '<path d="M28 88l34-40 24 26 16-16 38 30z" fill="#93c5fd"/>' +
    `<rect x="54" y="26" width="56" height="50" fill="#fff" fill-opacity=".45" stroke="${INK}" stroke-width="2.5">${anim('x', '34;34;54;54;54;34', '0;.12;.4;.6;.92;1') + anim('y', '14;14;26;26;26;14', '0;.12;.4;.6;.92;1') + anim('width', '96;96;76;56;56;96', '0;.12;.4;.65;.92;1') + anim('height', '66;66;50;50;50;66', '0;.12;.4;.65;.92;1')}</rect>`,
  'otp-input':
    [0, 1, 2, 3, 4, 5].map(i => panel(11 + i * 25, 32, 21, 30, 5) + from(`<rect x="${11 + i * 25}" y="32" width="21" height="30" rx="5" fill="#fff" stroke="${BLUE}" stroke-width="1.5"/>` + text(21.5 + i * 25, 53, '402917'[i] ?? '', 16, INK, 'text-anchor="middle" font-weight="600"'), 0.08 + i * 0.1)).join(''),
  'floating-label':
    `<rect x="22" y="30" width="124" height="38" rx="7" fill="#fff" stroke="${BLUE}" stroke-width="2">${anim('stroke', `${LINE};${LINE};${BLUE};${BLUE};${LINE};${LINE}`, OPEN)}</rect>` + rect(30, 26, 42, 8, '#f8fafc', 0) +
    rect(34, 28, 34, 4, BLUE, 2, anim('y', '46;46;28;28;46;46', OPEN) + anim('width', '54;54;34;34;54;54', OPEN) + anim('fill', `${LINE};${LINE};${BLUE};${BLUE};${LINE};${LINE}`, OPEN)) + rect(34, 47, 62, 5, INK, 2, anim('width', '0;0;0;62;62;0;0', '0;.28;.42;.62;.84;.88;1')),
  'inline-validation':
    panel(22, 22, 124, 30) + lines(34, 35, [58], 1, INK) + fade(`<rect x="22" y="22" width="124" height="30" rx="6" fill="none" stroke="${RED}" stroke-width="2.5"/>` + dot(28, 66, 5, RED) + rect(27.1, 62.8, 1.8, 4, '#fff', 0.8) + dot(28, 69, 1, '#fff') + rect(38, 64, 84, 4.5, RED, 2)),
  'shake-on-error':
    `<g>${panel(26, 32, 116, 32, 7) + [44, 56, 68, 80].map(x => dot(x, 48, 3.2, INK)).join('') + fade(`<rect x="26" y="32" width="116" height="32" rx="7" fill="none" stroke="${RED}" stroke-width="2.5"/>`)}${move('0 0;0 0;-10 0;9 0;-7 0;5 0;0 0;0 0', '0;.3;.34;.39;.44;.49;.54;1', '')}</g>`,
  'bottom-tab-bar':
    phone([0, 1, 2].map(i => frame(i === 1 ? [59, 87].flatMap(x => [12, 42].map(y => rect(x, y, 22, 25, PALE, 3))).join('') : i ? dot(84, 26, 10, PALE) + lines(66, 46, [36, 30], 9) : lines(61, 14, [44, 36, 42, 30, 38], 11), i, 3)).join('') + rect(54, 72, 60, 20, '#fff', 0) + rect(54, 72, 60, 1, LINE, 0) + [65, 84, 103].map((x, i) => rect(x - 4, 77, 8, 8, LINE, 2.5) + frame(rect(x - 4.5, 76.5, 9, 9, BLUE, 2.5), i, 3)).join('')),
  'sidebar-navigation':
    rect(0, 0, 54, HEIGHT, INK, 0) + rect(6, 60, 42, 14, BLUE, 4, jump('y', '20;40;60;60', '0;.33;.66;1')) + lines(12, 25, [28, 24, 30], 20, '#fff') + [0, 1, 2].map(i => frame(i === 1 ? [66, 112].flatMap(x => [16, 52].map(y => rect(x, y, 40, 30, PALE, 4))).join('') : i ? rect(66, 16, 86, 32, PALE, 5) + lines(66, 58, [86, 60], 12) : lines(66, 18, [50, 86, 78, 84, 60], 13), i, 3)).join(''),
  'mega-menu':
    rect(0, 0, WIDTH, 20, '#fff', 0) + rect(0, 20, WIDTH, 1, LINE, 0) + [14, 50, 86].map(x => rect(x, 8, 24, 4, INK, 2)).join('') + lines(14, 36, [120, 136, 100, 80], 13) +
    appear(`<rect x="6" y="22" width="156" height="66" rx="5" fill="#fff" stroke="${LINE}"/>` + [16, 54, 92].map(x => rect(x, 32, 22, 4.5, INK, 2) + lines(x, 44, [28, 24, 28, 20], 9.5)).join('') + rect(128, 32, 26, 44, PALE, 4), '0 -6') + pointer('150 88', '60 10'),
  pagination:
    [0, 1, 2].map(i => frame(lines(24, 14, [[110, 90, 116, 76], [84, 118, 70, 104], [118, 76, 100, 112]][i] ?? [], 12), i, 3)).join('') +
    [1, 2, 3, 4, 5].map((n, i) => `<rect x="${25 + i * 25}" y="66" width="18" height="18" rx="5" fill="#fff" stroke="${LINE}"/>` + text(34 + i * 25, 79, `${n}`, 11, INK, 'text-anchor="middle"') + (i < 3 ? frame(rect(25 + i * 25, 66, 18, 18, BLUE, 5) + text(34 + i * 25, 79, `${n}`, 11, '#fff', 'text-anchor="middle"'), i, 3) : '')).join(''),
  'back-to-top':
    phone(`<g>${rect(60, 11, 48, 22, PALE, 3) + lines(60, 41, [44, 36, 46, 30, 42, 46, 34, 40, 44], 12)}${move('0 0;0 -64;0 -64;0 0;0 0', '0;.34;.62;.8;1')}</g>` + `<g>${dot(102, 78, 9, INK) + stroke('M102 82v-8M98.500 77l3.500-3.5 3.5 3.5', '#fff', 1.8)}</g>`) + pointerAlong('136 66;136 66;105 81;105 81;136 66;136 66', '0;.36;.54;.8;.92;1'),
  'table-of-contents':
    rect(14, 14, 2, 66, SOFT, 1) + rect(14, 58, 2.5, 16, BLUE, 1, anim('y', '14;14;36;36;58;58;14', '0;.22;.33;.55;.66;.94;1')) + [20, 42, 64].map((y, i) => rect(22, y, 30, 4, LINE, 2) + frame(rect(22, y, 30, 4, BLUE, 2), i, 3)).join('') +
    clip(66, 8, 90, 80, `<g transform="translate(0 -112)">${[0, 1, 2].map(i => rect(66, 14 + i * 56, 44, 6, INK, 2) + lines(66, 28 + i * 56, [86, 76, 82], 9)).join('')}${move('0 0;0 0;0 -56;0 -56;0 -112;0 -112;0 0', '0;.22;.33;.55;.66;.94;1')}</g>`),
  'read-more':
    lines(24, 14, [120, 108, 116], 12) + fade(lines(24, 50, [120, 100, 72], 12)) + rect(24, 84, 32, 5, BLUE, 2, anim('y', '51;51;84;84;51;51', OPEN)) + pointer('146 84', '44 54'),
  'tree-view':
    [[24, 10]].map(([x = 0, y = 0]) => `<path d="M${x} ${y + 2}h7l2 2.5h9v11H${x}z" fill="#93c5fd"/>` + lines(x + 25, y + 7, [50], 1, INK)).join('') + fade(rect(32, 28, 1.5, 40, LINE, 0) + [30, 47].map((y, i) => i ? `<path d="M42 ${y + 2}h7l2 2.5h9v11H42z" fill="#93c5fd"/>` + lines(67, y + 7, [44]) : panel(45, y, 11, 14, 2) + lines(67, y + 5, [56])).join('')) +
    `<g transform="translate(0 40)">${`<path d="M24 32h7l2 2.5h9v11H24z" fill="#93c5fd"/>` + lines(49, 37, [42], 1, INK)}${move('0 0;0 0;0 40;0 40;0 0;0 0', OPEN)}</g>` + pointer('146 84', '38 18'),
  'kanban-board':
    [10, 62, 114].map(x => rect(x, 8, 44, 80, SOFT, 6) + rect(x + 6, 14, 20, 4, '#94a3b8', 2)).join('') + panel(14, 24, 36, 18, 4) + panel(66, 24, 36, 18, 4) + panel(118, 24, 36, 18, 4) +
    `<g>${`<rect x="66" y="47" width="36" height="20" rx="4" fill="#fff" stroke="${BLUE}" stroke-width="1.8"/>` + rect(72, 55, 22, 4, PALE, 2)}<path d="M92 58v12l3.200-2.8 2.1 4.8 2.3-1-2.1-4.7h4.300z" fill="${INK}" stroke="#fff"/>${move('-52 0;-52 0;0 0;0 0;-52 0', '0;.2;.5;.92;1')}</g>`,
  timeline:
    rect(39, 14, 2, 70, LINE, 0) + [18, 46, 74].map((y, i) => dot(40, y, 6, '#fff') + dot(40, y, 4, LINE) + lines(56, y - 6, [[52, 44, 58][i] ?? 50], 1, LINE) + lines(56, y + 3, [[84, 70, 78][i] ?? 70]) + from(dot(40, y, 6, BLUE) + lines(56, y - 6, [[52, 44, 58][i] ?? 50], 1, INK), 0.12 + i * 0.18)).join(''),
  'bento-grid':
    [[12, 8, 66, 50], [82, 8, 34, 23], [120, 8, 36, 50], [82, 35, 34, 23], [12, 62, 34, 26], [50, 62, 106, 26]].map(([x = 0, y = 0, w = 0, h = 0], i) => from(rect(x, y, w, h, [PALE, '#ddd6fe', '#c7d2fe', '#fde68a', '#c7d2fe', PALE][i] ?? PALE, 6), 0.04 + i * 0.06)).join(''),
  'before-after-slider':
    rect(22, 8, 124, 80, '#cbd5e1', 5) + '<path d="M22 88l38-44 26 28 18-18 42 34z" fill="#94a3b8"/>' +
    `<clipPath id="half"><rect x="22" y="8" width="62" height="80">${anim('width', '62;100;24;62;62', '0;.3;.65;.9;1')}</rect></clipPath><g clip-path="url(#half)">${rect(22, 8, 124, 80, PALE, 5) + dot(46, 28, 9, '#fbbf24')}<path d="M22 88l38-44 26 28 18-18 42 34z" fill="#34d399"/></g>` +
    `<g transform="translate(84 0)">${rect(-1, 8, 2, 80, '#fff', 0) + dot(0, 48, 9, '#fff') + stroke('M-3 45l-3 3 3 3M3 45l3 3-3 3', INK, 1.6)}${move('84 0;122 0;46 0;84 0;84 0', '0;.3;.65;.9;1')}</g>`,
  stories:
    phone([0, 1, 2].map(i => frame(rect(54, 5, 60, 87, ['#fbcfe8', PALE, '#ddd6fe'][i] ?? PALE, 0) + dot(84, 50, [14, 18, 11][i] ?? 14, '#fff'), i, 3)).join('') + [0, 1, 2].map(i => rect(58.5 + i * 17.5, 11, 15.5, 3, 'rgba(255,255,255,.6)', 1.5) + rect(58.5 + i * 17.5, 11, 15.5, 3, INK, 1.5, `<animate attributeName="width" values="0;0;15.5;15.5" keyTimes="0;${(i / 3).toFixed(3)};${Math.min(0.999, (i + 1) / 3).toFixed(3)};1" ${LOOP}/>`)).join('') + dot(62, 21, 4, '#fff')),
  badge:
    rect(56, 24, 52, 52, PALE, 13) + stroke('M72 56h20M75 56v-9a7 7 0 0 1 14 0v9M80 61h4', INK, 2.6) + [1, 2, 3].map((n, i) => frame(dot(106, 27, 13, RED) + text(106, 32.5, `${n}`, 15, '#fff', 'text-anchor="middle" font-weight="600"'), i, 3)).join(''),
  'avatar-group':
    [0, 1, 2, 3].map(i => `<circle cx="${51 + i * 22}" cy="48" r="16" fill="${[PALE, '#fbcfe8', '#fde68a', INK][i]}" stroke="#f8fafc" stroke-width="3">${anim('cx', `${24 + i * 40};${24 + i * 40};${51 + i * 22};${51 + i * 22};${24 + i * 40}`, '0;.15;.4;.92;1')}</circle>`).join('') + `<g>${text(117, 52.5, '+3', 12, '#fff', 'text-anchor="middle" font-weight="600"')}${move('27 0;27 0;0 0;0 0;27 0', '0;.15;.4;.92;1')}</g>`,
  'drag-and-drop':
    `<rect x="14" y="24" width="58" height="48" rx="7" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="4 4"/><rect x="96" y="24" width="58" height="48" rx="7" fill="#eff6ff" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="5 4"/>` +
    `<g>${rect(102, 30, 46, 36, BLUE, 6) + rect(110, 46, 30, 4, '#fff', 2)}<path d="M132 54v13l3.500-3 2.3 5.2 2.5-1.1-2.3-5.1h4.700z" fill="${INK}" stroke="#fff"/>${move('-82 0;-82 0;-40 -14;0 0;0 0;-82 0', '0;.18;.34;.5;.92;1')}</g>`,
  'scroll-reveal':
    phone(`<g transform="translate(0 -30)">${rect(60, 12, 48, 18, SOFT, 3) + [36, 62, 88].map((y, i) => from(`<g>${rect(60, y, 48, 21, PALE, 4) + lines(66, y + 8.5, [28], 1, '#fff')}${move('0 12;0 12;0 0;0 0', `0;${(0.16 + i * 0.18).toFixed(2)};${(0.28 + i * 0.18).toFixed(2)};1`)}</g>`, 0.16 + i * 0.18)).join('')}${move('0 0;0 0;0 -30;0 -30;0 0', '0;.2;.6;.94;1')}</g>`) + stroke('M134 34v26M128.500 54.5l5.500 6 5.5-6', INK, 2.5),
  parallax:
    rect(0, 0, WIDTH, HEIGHT, '#dbeafe', 0) + `<g>${dot(122, 34, 13, '#fbbf24')}${move('0 0;0 -5;0 0', '0;.5;1')}</g>` + `<g><path d="M-10 130V66l44-34 40 32 34-24 70 34v56z" fill="#93c5fd"/>${move('0 4;0 -12;0 4', '0;.5;1')}</g>` + `<g><path d="M-10 170V92l50-26 46 24 48-30 50 30v80z" fill="${INK}"/>${move('0 14;0 -38;0 14', '0;.5;1')}</g>`,
  'sticky-action-bar':
    phone(`<g>${rect(60, 11, 48, 30, PALE, 4) + lines(60, 49, [44, 36, 46, 30, 42, 46, 34, 40], 11)}${move('0 0;0 0;0 -52;0 -52;0 0', '0;.12;.5;.7;1')}</g>` + rect(54, 69, 60, 23, '#fff', 0) + rect(54, 69, 60, 1, LINE, 0) + rect(60, 74, 48, 12, BLUE, 4) + rect(74, 78.5, 20, 3, '#fff', 1.5)) + stroke('M134 26v26M128.500 46.5l5.500 6 5.5-6', LINE, 2.5),
  ripple:
    clip(34, 26, 100, 44, rect(34, 26, 100, 44, BLUE, 10) + rect(62, 46, 44, 5, '#fff', 2) + `<circle cx="104" cy="54" r="34" fill="#fff" opacity=".32">${anim('r', '0;0;34;80;80', '0;.24;.4;.62;1') + anim('opacity', '.55;.55;.32;0;0', '0;.24;.4;.62;1')}</circle>`, 10) + pointer('146 86', '104 54'),
  confetti:
    dot(84, 50, 16, '#22c55e') + stroke('M76.500 50.5l5.500 5.8 10-12', '#fff', 3.2) +
    Array.from({ length: 18 }, (_, i) => `<g>${`<rect x="${(9 + i * 53) % 162}" y="${(11 + i * 37) % 88}" width="5" height="8" rx="1" fill="${[RED, BLUE, '#fbbf24', '#a78bfa', '#34d399'][i % 5]}" transform="rotate(${(i * 47) % 180} ${(9 + i * 53) % 162} ${(11 + i * 37) % 88})"/>`}${move(`0 -110;0 -110;0 0;0 ${30 + (i % 4) * 14};0 110`, `0;${(0.08 + (i % 5) * 0.03).toFixed(2)};.42;.75;1`, '')}</g>`).join(''),
  stepper:
    rect(27, 40, 114, 4, SOFT, 2) + rect(27, 40, 76, 4, BLUE, 2, anim('width', '0;0;38;38;76;76;0', '0;.15;.3;.45;.6;.94;1')) +
    [0, 1, 2, 3].map(i => `<circle cx="${27 + i * 38}" cy="42" r="10" fill="#fff" stroke="${LINE}" stroke-width="2"/>` + lines(17 + i * 38, 64, [20]) + (i < 3 ? from(dot(27 + i * 38, 42, 11, BLUE) + (i < 2 ? stroke(`M${22.5 + i * 38} 42.5l3.200 3.3 6-7`, '#fff', 2.2) : dot(27 + i * 38, 42, 4, '#fff')), 0.05 + i * 0.27) : '')).join(''),
  'coach-mark':
    lines(16, 16, [60, 96, 80], 13) + rect(112, 14, 40, 16, BLUE, 5) + lines(16, 60, [120, 100, 70], 12) +
    fade(`<path d="M0 0h168v96H0zM132 -1a23 23 0 1 0 .01 0z" fill="#0f172a" fill-rule="evenodd" opacity=".62"/><path d="M118 50l6-7 6 7z" fill="#fff"/>` + rect(48, 50, 104, 36, '#fff', 6) + lines(57, 58, [80, 58], 9) + rect(124, 73, 20, 7, BLUE, 2.5)),
  countdown:
    [14, 64, 114].map(x => rect(x, 26, 40, 44, INK, 7)).join('') + [59, 109].map(x => dot(x, 41, 2, INK) + dot(x, 55, 2, INK)).join('') + ['02', '15'].map((n, i) => text(34 + i * 50, 56, n, 22, '#fff', 'text-anchor="middle" font-weight="600"')).join('') +
    ['09', '08', '07', '06'].map((n, i) => frame(text(134, 56, n, 22, '#fff', 'text-anchor="middle" font-weight="600"'), i, 4)).join(''),
  'like-button':
    `<g transform="translate(66 48)">${stroke('M0 17C-24 2-19-17-8-17c5 0 8 5 8 5s3-5 8-5C19-17 24 2 0 17z', '#94a3b8', 2.5)}<g><path d="M0 17C-24 2-19-17-8-17c5 0 8 5 8 5s3-5 8-5C19-17 24 2 0 17z" fill="${RED}"/><animateTransform attributeName="transform" type="scale" values="0;0;1.3;1;1;0;0" keyTimes="0;.28;.36;.44;.88;.92;1" ${LOOP}/></g></g>` +
    ['12', '13'].map((n, i) => `<g opacity="${i}">${text(98, 56, n, 22, INK, 'font-weight="600"')}${jump('opacity', i ? '0;1;0' : '1;0;1', '0;.32;.92')}</g>`).join('') + pointer('146 88', '70 54'),
  'typing-indicator':
    dot(30, 62, 9, PALE) + rect(46, 28, 84, 40, SOFT, 18) + rect(46, 56, 14, 12, SOFT, 3) + [68, 88, 108].map((x, i) => dot(x, 48, 5, '#64748b', `<animate attributeName="cy" values="48;40;48;48" keyTimes="0;.2;.4;1" dur="1.2s" begin="${(i * 0.16).toFixed(2)}s" repeatCount="indefinite"/>`)).join(''),
  'scroll-progress':
    clip(14, 8, 140, 80, `<g>${rect(14, 8, 140, 84, '#fff', 0) + lines(26, 26, [70], 1, INK) + lines(26, 39, [112, 100, 116, 90, 108, 96, 116, 84, 104], 12)}${move('0 0;0 0;0 -58;0 -58;0 0', '0;.08;.75;.92;1')}</g>`, 6) + `<rect x="14" y="8" width="140" height="80" rx="6" fill="none" stroke="${LINE}"/>` + rect(14, 8, 140, 6, SOFT, 2) + rect(14, 8, 112, 6, BLUE, 2, anim('width', '6;6;140;140;6', '0;.08;.75;.92;1')),
  'search-suggestions':
    panel(22, 8, 124, 22, 11) + glass(35, 18) + rect(46, 17, 30, 4, INK, 2, anim('width', '0;0;14;30;30;0', '0;.1;.22;.34;.94;1')) +
    fade(panel(22, 34, 124, 54) + [43, 58, 73].map((y, i) => glass(35, y, LINE) + rect(46, y - 2, 30, 4, INK, 2) + rect(78, y - 2, [44, 30, 52][i] ?? 40, 4, LINE, 2)).join('')),
}

function slideBack() {
  return `<g transform="translate(-38 0)">${panel(20, 38, 128, 20, 4) + lines(30, 46, [64])}${move('0 0;0 0;-38 0;-38 0;0 0;0 0', OPEN)}</g>`
}

// What an English draft shows instead: a drawing of its own, or other words in the same one.
const ENGLISH_BODY: Record<string, string> = {
  breadcrumb: crumbs([['Home', 20, 31], ['Shoes', 63, 31], ['Sneakers', 106, 50]]),
}
const ENGLISH_WORDS: readonly (readonly [string, string])[] = [
  ['되돌리기', 'Undo'],
  ['우클릭', 'Right-click'],
  ['삭제', 'Delete'],
  ['안녕하세요!', 'Hello, you!'],
  ['무료배송 이벤트 ·', 'Free shipping ·'],
]

const inEnglish = (slug: string, body: string) =>
  ENGLISH_BODY[slug] ?? ENGLISH_WORDS.reduce((svg, [ko, en]) => svg.replaceAll(ko, en), body)

// Three turns, then at rest with the pattern open: a loop beside the draft pulls the eye.
const rested = (body: string) =>
  body.replaceAll('repeatCount="indefinite"', 'repeatDur="10.2s"')

/** The drawing of one pattern as a whole SVG document, `undefined` where none is drawn yet. */
export const art = (slug: string, language: Language): string | undefined => {
  const body = BODY[slug]

  return body === undefined
    ? undefined
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><clipPath id="stage"><rect width="${WIDTH}" height="${HEIGHT}" rx="8"/></clipPath><g clip-path="url(#stage)">${rect(0, 0, WIDTH, HEIGHT, '#f8fafc', 0)}${rested(language === 'en' ? inEnglish(slug, body) : body)}</g></svg>`
}

export const DRAWN: readonly string[] = Object.keys(BODY)
