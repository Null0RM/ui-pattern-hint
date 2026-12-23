import { atom, read, update } from 'claude-code'
import type { EngineInterface, PromptFillArgs, Register, Timer } from 'claude-code'

import type { Band, Cards, Done, Hit, Language } from '../types'
import { art, DRAWN } from './art'
import { HEIGHT, WIDTH } from './draw'
import { languageOf, look, named, nameOf, prepare } from './search'

// A pause in typing before cards appear, and before ones no longer meant are taken away.
const APPEAR_MS = 600
const SETTLE_MS = 200
// How long the way back stays on offer after a press.
const DONE_MS = 10_000
// A box in the middle of a syllable takes no text; a moment later it does.
const RETRY_MS = 200
// Where typing is not reported, how often the box is read: while it changes, and at rest.
const GLANCE_MS = 500
const REST_MS = 1500
const GLANCES = 20
// Patterns read into the index at a time, the first time a language is typed.
const SLICE = 24
const CARD_CELLS = 16
// VS Code counts its band in wider cells than it sets a Box in.
const CARD_CELLS_VSCODE = 12.4
const TEXT_CELLS_VSCODE = 1.75
const CARD_WIDTH = 112
const CARD_HEIGHT = (CARD_WIDTH * HEIGHT) / WIDTH
// The same height in rows of text, for a pattern that has no drawing.
const CARD_ROWS = 3.6
// How wide a letter of a name is in a card's cells.
const NAME_CELLS = 0.8
// The words quoted above the cards, at most, and what stands beside them.
const QUOTE_CELLS = 48
const BESIDE_CELLS = 24
const BY_PERSON = new Set<string>(['composer', 'bridge', 'sdk', 'unclassified'])

const WORDS = {
  ko: {
    ask: (said: string) => `“${said}” 대신 넣을 이름`,
    done: (name: string) => `바꿨어요: ${name}`,
    close: '이번 메시지에서 숨기기',
    hide: '숨기기',
    undo: '되돌리기',
    missed: (name: string) => `입력칸에 넣지 못했어요. 이름은 ${name}입니다.`,
  },
  en: {
    ask: (said: string) => `Replace “${said}” with`,
    done: (name: string) => `Changed to ${name}`,
    close: 'Hide for this message',
    hide: 'Hide',
    undo: 'Undo',
    missed: (name: string) => `Couldn't change the prompt. The name is ${name}.`,
  },
}

const cellsOf = (text: string) =>
  [...text].reduce((cells, char) => cells + (/[ᄀ-ᇿ⺀-鿿가-힣＀-｠]/.test(char) ? 2 : 1), 0)

// Both ends of the words are kept: they show where a change would begin and stop.
const quoted = (said: string, cells: number) => {
  const text = said.replace(/\s+/g, ' ')
  if (cellsOf(text) <= cells) return text

  const words = text.split(' ')
  const [head, tail] = [[words[0] ?? ''], [words.at(-1) ?? '']]
  for (let i = 1, j = words.length - 2; i <= j; ) {
    const isHead = cellsOf(head.join(' ')) <= cellsOf(tail.join(' '))
    const word = words[isHead ? i : j] ?? ''
    if (cellsOf([...head, '…', ...tail, word].join(' ')) > cells) break
    if (isHead) {
      head.push(word)
      i++
    } else {
      tail.unshift(word)
      j--
    }
  }

  return `${head.join(' ')} … ${tail.join(' ')}`
}

const band = atom({ plugin: 'ui-pattern-hint', key: 'band' } as const, null)

const show = async ($: EngineInterface, next: Band) => {
  if (JSON.stringify(await read($, band)) !== JSON.stringify(next)) {
    await update($, band, () => next)
  }
}

// The words a press would change are underlined in the box, on the surfaces that can.
type Span = { start: number; end: number }
let span: Span | undefined
const lineUnder = ({ start, end }: Span) => ({ start, end, underline: true })

const mark = async ($: EngineInterface, text: string, next: Span | undefined) => {
  if (next === undefined && span === undefined) return

  span = next
  try {
    await $.prompt.paint(next === undefined ? { decorations: [] } : { text, decorations: [lineUnder(next)] })
  } catch {
    // An older app has no such call; the line above the cards quotes the words too.
  }
}

let pending: Timer | undefined
let leaving: Timer | undefined
let isHushed = false
// The draft as a press or its undoing left it: nobody has typed since.
let left: string | undefined
// Counts what the box went through, so that a look begun before the last of it is dropped.
let latest = 0

const clear = async ($: EngineInterface) => {
  latest++
  pending?.cancel()
  pending = undefined
  await mark($, '', undefined)
  await show($, null)
}

// The same patterns stay where they are while the words that describe them change.
const inPlace = (up: Band, next: Cards): Cards => {
  const isSame =
    up?.kind === 'cards' &&
    up.hits.length === next.hits.length &&
    next.hits.every(hit => up.hits.some(({ slug, language }) => slug === hit.slug && language === hit.language))

  return isSame ? { ...next, hits: up.hits } : next
}

// Cards that are up follow the draft at once, and leave as soon as the writer goes on;
// new ones wait until the writer has stopped to think.
const settle = async ($: EngineInterface, draft: string, caret: number) => {
  if (draft === left) return

  left = undefined
  const mine = latest
  while (!prepare(languageOf(draft), SLICE)) await $.clock.sleep(1)
  if (mine !== latest) return

  const found = look(draft, caret)
  const top = found?.hits[0]
  if (found === undefined || top === undefined) {
    await clear($)

    return
  }

  const up = await read($, band)
  const { start, end } = found.put(top)
  const cards = inPlace(up, { kind: 'cards', hits: found.hits, said: draft.slice(start, end) })
  const put = async () => {
    await show($, cards)
    await mark($, draft, { start, end })
  }

  if (up?.kind === 'cards') {
    await put()
  } else {
    pending = $.clock.after(APPEAR_MS - SETTLE_MS, () => void put())
  }
}

const queue = ($: EngineInterface, draft: string, caret: number) => {
  if (!isHushed) {
    latest++
    pending?.cancel()
    pending = $.clock.after(SETTLE_MS, () => void settle($, draft, caret))
  }
}

// VS Code draws the cards but does not say what is typed, so there the box is read
// instead, less often once nothing has changed for a while.
let isTold = false
let isWatching = false
let seen = ''
let quiet = 0

const glance = async ($: EngineInterface) => {
  if (isTold) {
    isWatching = false

    return
  }

  const box = await $.prompt.read()

  if (box.text === seen) {
    quiet++
  } else {
    seen = box.text
    quiet = 0
    isHushed = isHushed && seen !== ''
    queue($, seen, box.cursor)
  }

  $.clock.after(quiet < GLANCES ? GLANCE_MS : REST_MS, () => void glance($))
}

const watch = ($: EngineInterface) => {
  if (!isTold && !isWatching) {
    isWatching = true
    $.clock.after(GLANCE_MS, () => void glance($))
  }
}

// Puts `next` in the box, once more where the box was not ready for it.
const fill = async ($: EngineInterface, next: PromptFillArgs) => {
  left = next.mode === 'insert' ? undefined : next.text
  for (const wait of [0, RETRY_MS]) {
    if (wait > 0) await $.clock.sleep(wait)
    const { isFilled, text } = await $.prompt.fill(next)
    if (isFilled) {
      left = text === '' ? left : text

      return true
    }
  }
  left = undefined

  return false
}

// The name takes the place of the words that described it; the rest of the draft stays.
const pick = async ($: EngineInterface, hit: Hit, cards: Cards) => {
  const name = nameOf(hit)
  const box = await $.prompt.read()
  const next = named(box.text, box.cursor, hit)
  const isFilled = await fill(
    $,
    next === undefined
      ? { text: name, mode: 'insert' }
      : { text: next.text, cursor: next.cursor, mode: 'replace' },
  )

  if (!isFilled) {
    $.ui.toast(WORDS[hit.language].missed(name))

    return
  }

  await clear($)
  if (next !== undefined) {
    await show($, { kind: 'done', name, put: next.put, start: next.start, cards: { ...cards, said: next.said } })
    leaving?.cancel()
    leaving = $.clock.after(DONE_MS, async () => {
      if ((await read($, band))?.kind === 'done') await show($, null)
    })
  }
}

// The words come back where the name stands, whatever was typed around it since, and so do the cards.
const undo = async ($: EngineInterface, { put, start, cards }: Done) => {
  const { text, cursor } = await $.prompt.read()
  if (text.slice(start, start + put.length) !== put) {
    await show($, null)

    return
  }

  const [end, grown] = [start + put.length, cards.said.length - put.length]
  const before = text.slice(0, start) + cards.said + text.slice(end)
  const isFilled = await fill($, {
    text: before,
    cursor: cursor < end ? Math.min(cursor, start) : cursor + grown,
    mode: 'replace',
  })

  if (isFilled) {
    await show($, cards)
    await mark($, before, { start, end: end + grown })
  }
}

const hush = async ($: EngineInterface) => {
  isHushed = true
  await clear($)
}

export const register: Register = on => {
  // Typing never waits: the box is answered first and the search runs after a pause.
  on('prompt.edit', async ($, e, next) => {
    isTold = true
    const box = await next(e)
    queue($, box.text, box.cursor)
    // The line stays under the words while the writer types past them.
    span = span !== undefined && e.start >= span.end ? span : undefined

    return span === undefined ? box : { ...box, decorations: [...(box.decorations ?? []), lineUnder(span)] }
  })

  // What changed the box without an edit: dictation and undo are still the
  // person's words; a sent, recalled or filled-in draft is not a description.
  on('prompt.change', async ($, e, next) => {
    if (e.origin.kind === 'engine' || e.origin.kind === 'undo') {
      queue($, e.text, e.cursor)
    } else if (e.text !== left) {
      isHushed = isHushed && e.origin.kind !== 'clear'
      await clear($)
    }

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    if (BY_PERSON.has(e.origin.kind)) {
      isHushed = false
      await clear($)
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const drawn = await read($, band)

    if (e.surface === 'vscode') {
      watch($)
    }

    if (e.props.hasSurvey || drawn === null) {
      return next(e)
    }

    const columns = e.props.bodyColumns
    const { hits, said } = drawn.kind === 'cards' ? drawn : drawn.cards
    const language: Language = hits[0]?.language === 'en' ? 'en' : 'ko'
    const words = WORDS[language]
    const wide = columns === 0 ? Infinity : columns * (e.surface === 'vscode' ? TEXT_CELLS_VSCODE : 1)
    const ask = words.ask(quoted(said, Math.max(12, Math.min(QUOTE_CELLS, wide - BESIDE_CELLS))))

    if (drawn.kind === 'done') {
      const { Box, Button, Text } = $.ui.resolve(e)

      return (
        <Box gap={1} alignItems="center">
          <Text dimColor wrap="truncate-end">{words.done(drawn.name)}</Text>
          <Button key="undo" dimColor label={words.undo} onPress={() => undo($, drawn)} />
        </Box>
      )
    }

    // One quiet line each; the terminal draws its own control to fold the band away.
    if (e.surface === 'terminal') {
      const { Box, Button, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column">
          <Text dimColor wrap="truncate-end">{ask}</Text>
          {hits.map((hit, i) => (
            <Box gap={1}>
              <Button key={`pick-${hit.slug}`} autoFocus={i === 0 || undefined} label={language === 'en' ? hit.en : `${hit.ko} (${hit.en})`} onPress={() => pick($, hit, drawn)} />
              <Text dimColor wrap="truncate-end">{hit.summary}</Text>
            </Box>
          ))}
        </Box>
      )
    }

    const { Box, Button, Svg, Text } = $.ui.resolve(e)
    // A label is never broken into lines, so there a long name widens its card.
    const widthOf = (hit: Hit) =>
      e.surface === 'desktop' ? CARD_CELLS : Math.max(CARD_CELLS, Math.ceil(cellsOf(hit[language]) * NAME_CELLS) + 2)
    const room = columns === 0 ? Infinity : e.surface === 'vscode' ? (columns * CARD_CELLS) / CARD_CELLS_VSCODE : columns
    const shown = hits.filter(
      (_, i) => i === 0 || hits.slice(0, i + 1).reduce((sum, hit) => sum + widthOf(hit) + 1, 0) <= room + 1,
    )
    const isDrawn = shown.some(({ slug }) => DRAWN.includes(slug))
    const card = (hit: Hit) => {
      const source = art(hit.slug, language)

      return source === undefined ? (
        <Box height={isDrawn ? CARD_ROWS : undefined}>
          <Text dimColor size="caption" maxLines={3}>{hit.summary}</Text>
        </Box>
      ) : (
        <Svg source={source} alt={hit.summary} width={CARD_WIDTH} height={CARD_HEIGHT} />
      )
    }

    return (
      <Box flexDirection="column" gap="xs">
        <Box gap="sm" alignItems="center" justifyContent="space-between">
          <Text dimColor size="caption" wrap="truncate-end">{ask}</Text>
          <Button key="hush" role="dismiss" dimColor label={e.surface === 'desktop' ? words.close : words.hide} onPress={() => hush($)} />
        </Box>
        <Box gap="sm" alignItems="flex-start">
          {shown.map(hit =>
            e.surface === 'desktop' ? (
              <Button key={`pick-${hit.slug}`} plain label={hit[language]} onPress={() => pick($, hit, drawn)}>
                <Box flexDirection="column" width={CARD_CELLS}>
                  {card(hit)}
                  <Text maxLines={2}>{hit[language]}</Text>
                </Box>
              </Button>
            ) : (
              <Box flexDirection="column" gap="xs" width={widthOf(hit)}>
                {card(hit)}
                <Button key={`pick-${hit.slug}`} dimColor label={hit[language]} onPress={() => pick($, hit, drawn)} />
              </Box>
            ),
          )}
        </Box>
      </Box>
    )
  })
}
