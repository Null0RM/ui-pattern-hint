import type { Hit, Language } from '../types'
import { DRAWN } from './art'
import { ROWS } from './catalog'
import { ENGLISH_ROWS } from './catalog.en'
import * as english from './english'
import { GRAMMAR } from './grammar'
import { ICONS } from './icons'
import * as korean from './korean'

export type { Hit, Language } from '../types'

// What a word is worth to each pattern it speaks of, by the pattern's place in the list, and
// what it costs one it does not.
type Term = { worth: Map<number, number>; rarity: number }
type Index = { hits: Hit[]; terms: Map<string, Term>; rarest: number }

// Text by how much a match in it counts: names and aliases, the summary, the description.
type Source = { hit: Hit; texts: readonly [string, string, string] }

const RULES = { ko: korean, en: english }

// What a match counts for in each of a source's three texts.
const WEIGHTS = { ko: [3, 2.2, 1.5], en: [3, 2.5, 2] } as const

// The lowest score that shows anything, by how far the text reads as a description.
const FLOOR = { ko: [Infinity, 30, 22], en: [Infinity, 26, 22] } as const

const SOURCES: Record<Language, () => Source[]> = {
  ko: () =>
    ROWS.map(([slug, ko, en, aliases, summary, description]) => ({
      hit: { slug, ko, en, summary, language: 'ko' },
      texts: [
        `${ko} ${aliases.join(' ')} ${korean.COLLOQUIAL[slug] ?? ''}`,
        `${en} ${summary}`,
        description,
      ],
    })),
  en: () => {
    const names = new Map(ROWS.map(([slug, ko, en]) => [slug, { ko, en }]))

    return ENGLISH_ROWS.flatMap(([slug, aliases, summary, description]) => {
      const name = names.get(slug)

      return name === undefined
        ? []
        : [
            {
              hit: { slug, ...name, summary, language: 'en' as const },
              texts: [
                `${name.en} ${aliases.join(' ')} ${english.COLLOQUIAL[slug] ?? ''}`,
                summary,
                description,
              ] as const,
            },
          ]
    })
  },
}

// An index in the making: what the sources before `next` say.
type Draft = { sources: Source[]; weights: Map<string, Map<number, number>>; next: number }

const readInto = ({ sources, weights }: Draft, language: Language, doc: number) =>
  sources[doc]?.texts.forEach((text, i) => {
    for (const term of RULES[language].terms(text)) {
      const of = weights.get(term) ?? new Map<number, number>()
      weights.set(term, of.set(doc, Math.max(of.get(doc) ?? 0, WEIGHTS[language][i] ?? 0)))
    }
  })

const finish = ({ sources, weights }: Draft): Index => {
  const rarityOf = (count: number) => Math.log(1 + sources.length / (1 + count))

  return {
    hits: sources.map(({ hit }) => hit),
    terms: new Map(
      [...weights].map(([term, of]) => {
        const rarity = rarityOf(of.size)

        return [term, { rarity, worth: new Map([...of].map(([doc, weight]) => [doc, weight * rarity])) }]
      }),
    ),
    rarest: rarityOf(0),
  }
}

// Built the first time a language is typed, so a person who writes one pays for one.
const built = new Map<Language, Index>()
const drafts = new Map<Language, Draft>()

/**
 * Reads up to `count` more patterns into a language's index; `true` once it has them all.
 * Taken a few at a time, the work never holds up the keys.
 */
export const prepare = (language: Language, count: number): boolean => {
  if (built.has(language)) return true

  const draft = drafts.get(language) ?? { sources: SOURCES[language](), weights: new Map(), next: 0 }
  drafts.set(language, draft)
  const end = Math.min(draft.sources.length, draft.next + count)
  for (; draft.next < end; draft.next++) readInto(draft, language, draft.next)
  if (end < draft.sources.length) return false

  built.set(language, finish(draft))
  drafts.delete(language)

  return true
}

const index = (language: Language): Index => {
  prepare(language, Infinity)

  return built.get(language) ?? { hits: [], terms: new Map(), rarest: 0 }
}

export const languageOf = (text: string): Language => (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(text) ? 'ko' : 'en')

const NAMES = ROWS.map(([, , en]) => en)
  .sort((a, b) => b.length - a.length)
  .map(name => name.replace(/[^\w\s]/g, '\\$&'))
  .join('|')
const PICKED = new RegExp(`\\((?:${NAMES})\\)|(?<=[a-z,] )(?:${NAMES})(?!\\w)`, 'g')

/** How a pattern is named in the draft. The search skips what is before it. */
export const nameOf = ({ ko, en, language }: Hit) => (language === 'en' ? en : `${ko}(${en})`)

// What a word that says nothing about a pattern takes from its likeness, by its rarity: a
// phrase about something else besides is less of a description.
const IDLE = 0.2
// A word no pattern knows is a name, or a slip: it speaks against none in particular.
const UNKNOWN = 0.5

// Between two likely patterns, the one met every day: those that have a drawing.
const FAVOR = 1.2
const EVERYDAY = new Set(DRAWN)

type Ranked = { score: number; value: number; hit: Hit }

/** Patterns by how much of `text` tells of them: `score` what does, `value` less what does not. */
export const rank = (text: string, language = languageOf(text)): Ranked[] => {
  const wanted = [...new Set(RULES[language].terms(text))]
  if (wanted.length < 2) return []

  const { hits, terms, rarest } = index(language)
  const scores = new Float64Array(hits.length)
  const told = new Float64Array(hits.length)
  let all = 0
  for (const word of wanted) {
    const term = terms.get(word)
    all += term?.rarity ?? rarest * UNKNOWN
    term?.worth.forEach((worth, doc) => {
      scores[doc] = (scores[doc] ?? 0) + worth
      told[doc] = (told[doc] ?? 0) + term.rarity
    })
  }

  return hits
    .map((hit, doc) => ({
      hit,
      score: scores[doc] ?? 0,
      value: (scores[doc] ?? 0) * (EVERYDAY.has(hit.slug) ? FAVOR : 1) - IDLE * (all - (told[doc] ?? 0)),
    }))
    .sort((a, b) => b.value - a.value)
}

type Word = { start: number; end: number; isBroken: boolean }
/** Patterns a draft describes, and the change that puts one's name where its description is. */
export type Found = {
  hits: Hit[]
  score: number
  put: (hit: Hit) => { start: number; end: number; text: string }
}

const wordsIn = (draft: string, start: number, end: number): Word[] =>
  [...draft.slice(start, end).matchAll(/(\S*[^\s,.!?;:]|\S+)([,.!?;:]*)/g)].map(
    ({ index, 1: word = '', 2: marks = '' }) => ({
      start: start + index,
      end: start + index + word.length,
      isBroken: marks !== '',
    }),
  )

const scoreOf = (hit: Hit, text: string) =>
  rank(text, hit.language).find(ranked => ranked.hit === hit)?.score ?? 0

// Edges that are tried on each side, the nearest to the caret first.
const EDGES = 8

// What a description may lose at an end that divides nothing, and still be the same.
const LOOSE = 0.1
// How much likelier a wider reading has to be than the last thing described.
const WIDER = 1.5

// Words with something to say that may follow a description before it is behind the writer.
const TRAILING = 2
// The same, where what follows may still be of the description.
const RAMBLING = 3
// The same, where what follows is what the thing says: "a small message saying …".
const SAYING = 9

// `reached` is the last word read for it, and `room` how many telling words may follow `to`.
type Phrase = { from: number; to: number; reached: number; room: number; score: number; ranked: Ranked[] }

// The share at which an edge is one only where what follows it tells nothing of the pattern.
const FIRM = 0.7
// The share of its likeness that is as good as all of it.
const SAME = 0.95
// What each word of a part tells of the pattern where the part belongs to the description.
const TELLING = 4

// The words that say what a pattern is, without what the sentence says before and after them.
const phraseIn = (
  said: readonly string[],
  breaks: readonly boolean[],
  language: Language,
  named?: Hit,
): Phrase | undefined => {
  const { begin, close } = GRAMMAR[language]
  const { terms } = RULES[language]
  const last = said.length - 1
  const textOf = (from: number, to: number) => said.slice(from, to + 1).join(' ')
  const opens = GRAMMAR[language].open(said, breaks).filter(({ at }) => at <= last).slice(-EDGES).reverse()
  const shut = (from: number) => GRAMMAR[language].shut(said, from, breaks).slice(0, EDGES)
  const known = new Map<string, Ranked[]>()
  const read = (from: number, to: number) => {
    const text = textOf(from, to)
    const found = known.get(text) ?? rank(text, language).filter(({ hit }) => hit !== named)
    known.set(text, found)

    return found
  }
  const of = (hit: Hit, from: number, to: number) => read(from, to).find(ranked => ranked.hit === hit)
  // The best a phrase from there does: the sentence may have gone on after it.
  const reach = (from: number) => {
    const edges = shut(from)
    const till = (to: number) => ({ from, to, ranked: read(from, to) })
    const best = [last, ...edges.map(({ at }) => at)]
      .map(till)
      .reduce((best, phrase) => ((phrase.ranked[0]?.value ?? 0) > (best.ranked[0]?.value ?? 0) ? phrase : best))
    // Past its end the likeness is one of other words: "a menu that opens … | to the header".
    const end = edges.find(({ isEnd }) => isEnd)
    const ended = end && end.at < best.to ? till(end.at) : undefined

    return ended && (ended.ranked[0]?.value ?? 0) >= (end?.share ?? 1) * (best.ranked[0]?.value ?? 0) ? ended : best
  }

  let best: (ReturnType<typeof reach> & { share: number; score: number }) | undefined
  for (const { at, share } of [...opens, { at: 0, share: 0 }]) {
    const wider = reach(at)
    const [top, held] = [wider.ranked[0], best?.ranked[0]]
    if (top === undefined) continue
    if (best === undefined || held === undefined) {
      best = { ...wider, share, score: top.score }
    } else if (top.hit !== held.hit) {
      if (top.value > WIDER * held.value) best = { ...wider, share, score: top.score }
    } else if (held.value < best.share * top.value) {
      best = { ...wider, share, score: top.score }
    } else {
      best.score = Math.max(best.score, top.score)
    }
  }
  const hit = best?.ranked[0]?.hit
  if (best === undefined || hit === undefined) return undefined

  // The last edge that leaves the pattern as plain as it was.
  const { to: reached, from: widest } = best
  const all = of(hit, widest, reached)?.value ?? 0
  const opened =
    opens.find(({ at, share }) => at < reached && (of(hit, at, reached)?.value ?? 0) >= share * all)?.at ?? widest
  const whole = of(hit, opened, reached)?.value ?? 0
  const isTold = (from: number, to: number) => {
    const count = new Set(terms(textOf(from, to))).size

    return count > 0 && scoreOf(hit, textOf(from, to)) >= TELLING * count
  }
  const end = shut(opened).find(
    ({ at, share }) => (of(hit, opened, at)?.value ?? 0) >= share * whole && (share < FIRM || !isTold(at + 1, last) || (of(hit, opened, at)?.value ?? 0) >= SAME * whole),
  )

  // No word of its own divides it there: idle ones at the ends are left where they are.
  const to = end?.at ?? last
  const enough = scoreOf(hit, textOf(opened, to)) * (1 - LOOSE)
  let told = to
  while (told > opened && scoreOf(hit, textOf(opened, told - 1)) >= enough) told--
  let from = opened
  if (!opens.some(({ at }) => at === opened)) while (from < told && scoreOf(hit, textOf(from + 1, to)) >= enough) from++

  return {
    ranked: [...best.ranked.slice(0, 1), ...read(opened, reached).filter(ranked => ranked.hit !== hit)],
    score: best.score,
    from: from === opened ? from : begin(said, from),
    to: end === undefined ? close(said, told) : to,
    reached,
    room: end?.isSaid ? SAYING : end?.isEnd ? TRAILING : RAMBLING,
  }
}

// What each telling word of a description is worth at least. A long text about anything
// gathers a high score in the end, but a thin one.
const DENSITY = 3
// A second and a third card are worth their room only where they fit nearly as well.
const NEAR = 0.6

// Late in a message, or in one about a task, a look has to be this much plainer to be
// taken for one.
const ASIDE = 1.5
const PREAMBLE = 12

// Characters before the caret that are read, and pauses in them that are tried: typing
// costs the same however long the draft is.
const LONGEST = 500

// Fewer words than this say too little to interrupt anyone for.
const SHORTEST = 3

// A likeness added at the end, "…, 인스타처럼 해줘": part of no description, and kept.
const LIKENESS =
  /[,.!?]+\s+(?:(?:\S+ ){0,3}\S*(?:처럼|같이|느낌으로|느낌)(?: ?해\S*)?|(?:just |kinda )?(?:like|similar to) .*)$/

const isNamed = (hit: Hit | undefined, words: string) =>
  hit !== undefined && [hit.ko, hit.en].some(name => words.toLowerCase().includes(name.toLowerCase()))

const lookAt = (draft: string, start: number, end: number): Found | undefined => {
  const text = draft.slice(start, end)
  const language = languageOf(text)
  const { describing, isChore, isTask, terms } = RULES[language]
  const words = wordsIn(draft, start, start + (LIKENESS.exec(text)?.index ?? text.length))
  const said = words.map(word => draft.slice(word.start, word.end))
  if (said.length < SHORTEST) return undefined

  const breaks = words.map(({ isBroken }) => isBroken)
  const first = phraseIn(said, breaks, language)
  // A name said before the description is another thing: "in the sign-up form, show …".
  const phrase =
    first !== undefined && isNamed(first.ranked[0]?.hit, said.slice(0, first.from).join(' '))
      ? phraseIn(said, breaks, language, first.ranked[0]?.hit)
      : first
  const top = phrase?.ranked[0]
  if (phrase === undefined || top === undefined || isTask(text)) return undefined

  const { from, to, reached, room, ranked, score } = phrase
  // Whoever wrote the name needs no help with it.
  if (isNamed(top.hit, said.slice(from, to + 1).join(' '))) return undefined

  const read = said.slice(from, Math.max(reached, to) + 1).join(' ')
  const before = draft.slice(Math.max(0, start - LONGEST), start)
  const beside = [...said.slice(0, from), ...said.slice(to + 1)].join(' ')
  const isAside = isTask(before) || isChore(before) || isChore(beside) || before.split(/\s+/).length > PREAMBLE
  // A sign of a look that stands past the phrase is still one, of the plainer kind.
  const signs = Math.max(describing(read), Math.min(1, describing(said.slice(from).join(' '))))
  if (score < (FLOOR[language][signs] ?? Infinity) * (isAside ? ASIDE : 1)) return undefined
  if (said.slice(to + 1).filter(word => terms(word).length > 0).length > room) return undefined
  if (scoreOf(top.hit, read) < DENSITY * new Set(terms(read)).size) return undefined

  return {
    hits: ranked.slice(0, 3).filter(({ hit, score }) => hit === top.hit || score >= top.score * NEAR).map(({ hit }) => hit),
    score,
    put: picked => {
      const place = GRAMMAR[language].put(said, from, to, nameOf(picked))
      const [first, last] = [words[place.from]?.start ?? start, words[place.to]?.end ?? end]
      // A particle that suits the name as it is stays: "…메뉴|를" becomes "…(Dropdown Menu)|를".
      const particle = /(?<=\))[가-힣]+$/.exec(place.text)?.[0] ?? ''
      const kept = draft.slice(first, last).endsWith(particle) ? particle.length : 0

      return { start: first, end: last - kept, text: place.text.slice(0, place.text.length - kept) }
    },
  }
}

// Words with something to say that may follow an icon: mostly where it goes.
const PLACING = 5
// How much plainer than the least a description after the icon has to be to count instead:
// "… 버튼 누르면 화면 아래에서 올라오는 창" is, "… 버튼 누르면 옆에서 메뉴 나오게" is of the icon.
const BEYOND = 1.2

// What is called by how it is drawn, the last one said.
const iconAt = (draft: string, start: number, end: number): Found | undefined => {
  const text = draft.slice(start, end)
  const language = languageOf(text)
  const { isChange, isTask, terms } = RULES[language]
  const last = ICONS[language]
    .flatMap(([slug, said]) => [...text.matchAll(said)].map(match => ({ slug, at: start + match.index, said: match[0] })))
    .reduce<{ slug: string; at: number; said: string } | undefined>((a, b) => (a && a.at > b.at ? a : b), undefined)
  if (last === undefined || isTask(text) || isChange(text)) return undefined

  const hit = index(language).hits.find(({ slug }) => slug === last.slug)
  if (hit === undefined || isNamed(hit, text)) return undefined

  const till = last.at + last.said.length
  const later = lookAt(draft, till, end)
  if (later !== undefined && later.score > BEYOND * FLOOR[language][2]) return later
  if (terms(draft.slice(till, end)).length > PLACING) return undefined

  return {
    hits: [hit],
    score: Infinity,
    put: picked => {
      const said = last.said.split(' ')

      return { start: last.at, end: till, text: GRAMMAR[language].put(said, 0, said.length - 1, nameOf(picked)).text }
    },
  }
}

// Where a sentence ends, and where a thought in one may. "네이버처럼" on its own goes on
// with the sentence before it; what was pasted is nobody's description and is left alone; "헤더에 넣고" and "and make the …" end one request and begin
// another.
const SENTENCE = /\s*\[(?:Pasted text|Image|File|Attachment)[^\]\n]*\]\s*|(?<=[가-힣]에 (?:넣|달|붙이)고|(?:만들|추가하)고)(?=\s)|\s+and (?=(?:also |then )?(?:make|change|add|remove|set|put|move) (?:the|my|a|an)\b)|[.!?;]+(?=\s|$)(?!\s+(?:(?:\S+ ){0,3}\S*(?:처럼|같이|느낌으로|느낌)|(?:just |kinda )?(?:like|similar to) [^.!?;\n]*)[.!?]*\s*$)|\n+/g
const PAUSE = /,(?=\s|$)|(?<=\s)(?:그리고|그리구)(?=\s)/g

/**
 * What the draft describes where the caret is, `undefined` where that is no look, or one the
 * writer has gone on from. The sentence is read from its last pause back, so that of two
 * descriptions the later one counts.
 */
export const look = (draft: string, caret = draft.length): Found | undefined => {
  const first = Math.max(0, caret - LONGEST)
  const open = first === 0 ? 0 : first + draft.slice(first).search(/\s|$/)
  const breaks = [...draft.slice(open, caret + LONGEST).matchAll(SENTENCE)].map(m => ({
    at: open + m.index,
    next: open + m.index + m[0].length,
  }))
  const stop =
    breaks.find(({ at, next }) => at >= caret || draft.slice(next, caret).trim() === '')?.at ??
    Math.min(draft.length, caret + LONGEST)
  const pause = stop > caret ? draft.slice(caret, stop).search(PAUSE) : -1
  const end = pause < 0 ? stop : caret + pause
  const name = [...draft.slice(open, end).matchAll(PICKED)].at(-1)
  const start = Math.max(
    open,
    breaks.filter(({ next }) => next <= end).at(-1)?.next ?? 0,
    name === undefined ? 0 : open + name.index + name[0].length,
  )

  return iconAt(draft, start, end) ?? lookAt(draft, start, end)
}

/** Up to three patterns a draft describes, none when it reads as an ordinary request. */
export const search = (draft: string): Hit[] => look(draft)?.hits ?? []

/** The draft with `hit`'s name in the place of its description, what changed, and where the caret goes. */
export const named = (draft: string, caret: number, hit: Hit) => {
  const found = look(draft, caret)
  if (found === undefined) return undefined

  const { start, end, text: put } = found.put(hit)

  return {
    start,
    put,
    said: draft.slice(start, end),
    text: draft.slice(0, start) + put + draft.slice(end),
    cursor: caret >= end ? caret - end + start + put.length : start + put.length,
  }
}
