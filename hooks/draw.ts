// How the drawings are made: small looping SVG, 168 by 96. The base state of each
// is the open one, so a surface that plays no animation still shows the idea.

export const INK = '#1e293b'
export const LINE = '#cbd5e1'
export const SOFT = '#e2e8f0'
export const BLUE = '#3b82f6'
export const LOOP = 'dur="3.4s" repeatCount="indefinite"'
export const OPEN = '0;.28;.38;.84;.92;1'

export const WIDTH = 168
export const HEIGHT = 96

export const eased = (values: string) =>
  `calcMode="spline" keySplines="${values
    .split(';')
    .slice(1)
    .map(() => '.3 .7 .3 1')
    .join(';')}"`

export const anim = (name: string, values: string, times: string, extra = eased(values)) =>
  `<animate attributeName="${name}" values="${values}" keyTimes="${times}" ${LOOP} ${extra}/>`

export const move = (values: string, times: string, extra = eased(values)) =>
  `<animateTransform attributeName="transform" type="translate" values="${values}" keyTimes="${times}" ${LOOP} ${extra}/>`

export const rect = (x: number, y: number, w: number, h: number, fill = SOFT, rx = 3, inner = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}">${inner}</rect>`

export const panel = (x: number, y: number, w: number, h: number, rx = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fff" stroke="${LINE}"/>`

export const lines = (x: number, y: number, widths: number[], gap = 11, fill = LINE) =>
  widths.map((w, i) => rect(x, y + i * gap, w, 4, fill, 2)).join('')

export const text = (x: number, y: number, words: string, size = 10, fill = INK, more = '') =>
  `<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" fill="${fill}" ${more}>${words}</text>`

export const slide = (inner: string, from: string) =>
  `<g>${inner}${move(`${from};${from};0 0;0 0;${from};${from}`, OPEN)}</g>`

export const fade = (inner: string, top = '1') =>
  `<g opacity="${top}">${inner}${anim('opacity', `0;0;${top};${top};0;0`, OPEN)}</g>`

export const appear = (inner: string, from: string) => fade(slide(inner, from))

export const dim = (x: number, y: number, w: number, h: number) =>
  fade(rect(x, y, w, h, '#0f172a', 0), '.35')

export const pointer = (from: string, to: string) =>
  `<g transform="translate(${to})"><path d="M0 0v12l3.2-2.8 2.1 4.8 2.3-1-2.1-4.7h4.3z" fill="${INK}" stroke="#fff"/>${move(`${from};${to};${to};${from}`, '0;.22;.84;1')}</g>`

export const clip = (x: number, y: number, w: number, h: number, inner: string, rx = 0, id = 'c') =>
  `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`

export const phone = (inner: string) =>
  `${panel(54, 5, 60, 86, 8)}${clip(54.5, 5.5, 59, 85, inner, 7.5)}`

// One of `count` equal steps of the loop during which a drawing shows.
export const frame = (inner: string, index: number, count: number) => {
  const on = Array.from({ length: count }, (_, i) => (i === index ? 1 : 0)).join(';')
  const times = Array.from({ length: count }, (_, i) => (i / count).toFixed(3)).join(';')

  return `<g opacity="${index === count - 1 ? 1 : 0}">${inner}${anim('opacity', on, times, 'calcMode="discrete"')}</g>`
}

export const star = (x: number, fill: string) =>
  `<path transform="translate(${x} 36)" d="M11 0l3.2 7 7.6.8-5.7 5.1 1.6 7.5L11 16.6l-6.7 3.8 1.6-7.5L.2 7.8 7.8 7z" fill="${fill}"/>`

export const ROW = (y: number) => panel(24, y, 120, 17, 4) + lines(32, y + 6.5, [44])

// A path of three places, each a word, where it starts and how wide it is.
export const crumbs = (places: readonly (readonly [string, number, number])[]) => {
  const at = (pick: (place: readonly [string, number, number]) => number) =>
    [0, 0, 1, 1, 2, 2, 0].map(i => pick(places[i] ?? ['', 0, 0])).join(';')
  const times = '0;.25;.33;.58;.66;.94;1'

  return (
    places
      .map(([word, x, width], i) =>
        i === places.length - 1
          ? text(x, 34, word, 11, INK, 'font-weight="600"')
          : text(x, 34, word, 11, '#64748b') + text(x + width + 4, 34, '›', 11, LINE),
      )
      .join('') +
    rect(18, 40, 16, 2, BLUE, 1, anim('x', at(([, x]) => x - 2), times) + anim('width', at(([, , width]) => width + 4), times)) +
    lines(20, 56, [126, 104, 80], 12)
  )
}


export const PALE = '#bfdbfe'
export const RED = '#ef4444'

export const dot = (x: number, y: number, r: number, fill: string, inner = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}">${inner}</circle>`

export const stroke = (d: string, color = INK, width = 2, inner = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${inner}</path>`

/** Jumps from value to value, for what changes at once. */
export const jump = (name: string, values: string, times: string) =>
  anim(name, values, times, 'calcMode="discrete"')

/** Shows from a moment of the loop until near its end. */
export const from = (inner: string, start: number) =>
  `<g>${inner}${anim('opacity', '0;0;1;1;0', `0;${start.toFixed(2)};${(start + 0.05).toFixed(2)};.94;1`)}</g>`

/** The pointer along a path of places, the last of them its resting one. */
export const pointerAlong = (places: string, times: string) =>
  `<g transform="translate(${places.split(';').at(-2) ?? '0 0'})"><path d="M0 0v12l3.2-2.8 2.1 4.8 2.3-1-2.1-4.7h4.3z" fill="${INK}" stroke="#fff"/>${move(places, times)}</g>`

export const glass = (x: number, y: number, color = '#94a3b8') =>
  `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="${color}" stroke-width="1.6"/>` +
  stroke(`M${x + 2.6} ${y + 2.6}l2.6 2.6`, color, 1.6)
