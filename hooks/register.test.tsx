import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { art, DRAWN } from './art'
import { ROWS } from './catalog'
import { ENGLISH_ROWS } from './catalog.en'
import { look, named, nameOf, search } from './search'

const BAND = {
  plugin: 'ui-pattern-hint',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 19 },
    view: {},
  },
} as const

const DROPDOWN = '누르면 아래로 펼쳐지는 메뉴 만들어줘'
const DROPDOWN_EN = 'add a menu that opens downward when you click it'
const ORDINARY = [
  '이 버그 고쳐줘',
  '테스트 돌려보고 커밋해줘',
  '로그인 버튼 색상을 파란색으로 바꿔줘',
  '이미지 업로드하면 500 에러가 나오는데 원인 찾아줘',
  '배포 스크립트가 어떻게 돌아가는지 설명해줘',
  'fix the bug in the login function',
  'when I click the save button nothing happens',
  "the popup doesn't close when I press escape",
  'the page crashes when I scroll to the bottom',
  'make the header text bigger',
]

type Kit = Parameters<TestBody>

// The box's own events are raised by a surface, so the typings offer no call for them.
type Box = Record<'edit' | 'change', (input: object) => Promise<unknown>>
const box = ($: Kit[0]) => $.prompt as unknown as Box

const start = ($: Kit[0], on: Kit[1], refusals = 0) => {
  const clock = mock.clock(on)
  const draft = { text: '', cursor: 0 }
  // The words the box underlines.
  const line = { text: '' }
  let refused = 0
  on('prompt.edit', (_, e) => {
    draft.text = e.text.slice(0, e.start) + e.inputText + e.text.slice(e.end)
    draft.cursor = draft.text.length

    return { ...draft }
  })
  on('prompt.change', (_, e) => ({ text: e.text }))
  on('prompt.read', () => ({ value: { ...draft } }))
  on('prompt.fill', (_, e) => {
    if (refused < refusals) {
      refused++

      return { isFilled: false }
    }
    draft.text = e.text
    draft.cursor = e.cursor ?? e.text.length

    return { isFilled: true }
  })
  on('prompt.paint', (_, e) => {
    line.text = e.decorations.map(({ start, end }) => draft.text.slice(start, end)).join('|')

    return { value: { ...draft, isPainted: true } }
  })

  const type = async (inputText: string, wait = 700) => {
    await box($).edit({ origin: { kind: 'composer' }, text: '', cursor: 0, start: 0, end: 0, inputText })
    await clock.advance(wait)
  }

  return { clock, draft, line, type }
}

for (const surface of ['desktop', 'vscode', 'mobile', 'terminal'] as const) {
  test(`a press puts the name where the description was: ${surface}`, async ($, on) => {
    const { draft, type } = start($, on)
    await type(DROPDOWN)

    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ key: 'pick-dropdown-menu' })).toBeDefined()
    if (surface !== 'terminal') {
      expect(await ui.find({ type: 'Svg' })).toBeDefined()
    }

    await ui.press({ key: 'pick-dropdown-menu' })
    expect(draft.text).toBe('드롭다운 메뉴(Dropdown Menu) 만들어줘')
    expect(await ui.find({ key: 'pick-dropdown-menu' })).toBe(undefined)
    await ui.unmount()
  })
}

for (const surface of ['desktop', 'vscode', 'mobile', 'terminal'] as const) {
  test(`an English description is answered in English: ${surface}`, async ($, on) => {
    const { draft, type } = start($, on)
    await type(DROPDOWN_EN)

    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ key: 'pick-dropdown-menu' })).toBeDefined()
    expect(JSON.stringify(await ui.drawn())).not.toMatch(/[가-힣]/)

    await ui.press({ key: 'pick-dropdown-menu' })
    expect(draft.text).toBe('add a Dropdown Menu')
    await ui.unmount()
  })
}

test('changing language redraws the same patterns', async ($, on) => {
  const { type } = start($, on)
  await type(DROPDOWN)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await type(DROPDOWN_EN)
  expect(JSON.stringify(await ui.drawn())).not.toMatch(/[가-힣]/)
  await ui.unmount()
})

test('cards wait until the writer stops, and leave once the writer goes on', async ($, on) => {
  const { clock, type } = start($, on)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const card = () => ui.find({ key: 'pick-dropdown-menu' })

  await type(DROPDOWN, 300)
  expect(await card()).toBe(undefined)
  await clock.advance(400)
  expect(await card()).toBeDefined()

  await type(`${DROPDOWN}. 그리고 로그인`, 250)
  expect(await card()).toBe(undefined)
  await type('누르면 아래로 펼쳐지는 메뉴를 헤더 오른쪽에 넣고 로그인 버튼은 파란색으로')
  expect(await card()).toBe(undefined)
  await ui.unmount()
})

test('what stood around the description is kept, particles and all', () => {
  const put = (draft: string) => {
    const hit = look(draft)?.hits[0]

    return hit && named(draft, draft.length, hit)?.text
  }

  expect(put('쇼핑몰 헤더에 누르면 아래로 펼쳐지는 메뉴를 만들어줘')).toBe('쇼핑몰 헤더에 드롭다운 메뉴(Dropdown Menu)를 만들어줘')
  expect(put('게시판 만들어줘. 버튼 누르면 밑으로 펼쳐지게 해줘')).toBe('게시판 만들어줘. 드롭다운 메뉴(Dropdown Menu)로 해줘')
  expect(put('[Pasted text #1 +29 lines] 누르면 아래로 펼쳐지는 메뉴를 만들어줘 [Image #2]')).toBe('[Pasted text #1 +29 lines] 드롭다운 메뉴(Dropdown Menu)를 만들어줘 [Image #2]')
  expect(put('화면 아래에서 올라오는 창이 있으면 좋겠어')).toBe('바텀시트(Bottom Sheet)가 있으면 좋겠어')
  expect(put('Build a landing page. I want photos that slide sideways one at a time with dots under them')).toBe('Build a landing page. I want a Carousel')
})

// The three examples of README.md and README.ko.md, word for word.
const EXAMPLES = [
  ['Add a menu that opens downward when you click it', 'Add a Dropdown Menu', 'dropdown-menu'],
  ['I need a panel that slides up from the bottom of the screen', 'I need a Bottom Sheet', 'bottom-sheet'],
  ['After saving, show a small message that pops up and disappears by itself', 'After saving, show a Toast', 'toast'],
  ['쇼핑몰 헤더에 누르면 아래로 펼쳐지는 메뉴를 만들어줘', '쇼핑몰 헤더에 드롭다운 메뉴(Dropdown Menu)를 만들어줘', 'dropdown-menu'],
  ['화면 아래에서 올라오는 창이 필요해', '바텀시트(Bottom Sheet)가 필요해', 'bottom-sheet'],
  ['저장하면 잠깐 떴다가 사라지는 알림을 띄워줘', '저장하면 토스트(Toast)를 띄워줘', 'toast'],
] as const

test('what is called by its icon is known, and only the icon makes way', () => {
  const says = {
    '댓글 옆에 점 세 개 버튼 달아줘': '댓글 옆에 드롭다운 메뉴(Dropdown Menu) 달아줘',
    '점 세 개 누르면 수정 삭제 나오게 해줘': '드롭다운 메뉴(Dropdown Menu) 누르면 수정 삭제 나오게 해줘',
    '헤더에 줄 세 개짜리 메뉴 버튼 넣어줘': '헤더에 햄버거 메뉴(Mobile Menu) 넣어줘',
    '알림 설정에 켜고 끄는 버튼 넣어줘': '알림 설정에 스위치(Switch) 넣어줘',
    'put a three dot icon at the end of every row': 'put a Dropdown Menu at the end of every row',
    'add the three-line button that opens a menu': 'add the Mobile Menu',
    'add a slidey on-off thing for notifications': 'add a Switch for notifications',
    // What comes after it, told as plainly, is the later one.
    '점 세 개 버튼 누르면 화면 아래에서 올라오는 창 나오게 해줘':
      '점 세 개 버튼 누르면 바텀시트(Bottom Sheet) 나오게 해줘',
  }
  for (const [said, put] of Object.entries(says)) {
    const [hit] = search(said)
    expect(hit && named(said, said.length, hit)?.text).toBe(put)
  }
})

test('three of something, or a thing to be changed, is no icon', () => {
  const others = [
    '이 줄 세 개 합쳐줘',
    '제목 밑에 설명 세 줄 넣어줘',
    '햄버거 사진을 왼쪽에 놓아줘',
    '점 세 개 버튼을 왼쪽으로 옮겨줘',
    '점 세 개 버튼이 안 눌려',
    'combine these three lines into one',
    'move the three dots button to the left',
    'add an on-off flag to the config file',
  ]
  for (const said of others) expect(search(said)).toEqual([])
})

test('the examples of the README work', () => {
  for (const [draft, becomes, slug] of EXAMPLES) {
    const hit = look(draft)?.hits[0]
    expect(hit?.slug).toBe(slug)
    expect(hit && named(draft, draft.length, hit)?.text).toBe(becomes)
    expect(DRAWN).toContain(slug)
  }
})

test('the caret stays where the writer was', () => {
  const draft = '누르면 아래로 펼쳐지는 메뉴를 만들어줘'
  const hit = look(draft)?.hits[0]
  const next = hit && named(draft, draft.length - 2, hit)

  expect(next?.text.slice(next.cursor)).toBe('어줘')
})

test('where typing is not reported the box is read instead', async ($, on) => {
  const { clock, draft } = start($, on)
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  const card = () => ui.find({ key: 'pick-dropdown-menu' })
  const put = async (text: string) => {
    Object.assign(draft, { text, cursor: text.length })
    await clock.advance(1200)
  }

  await put(DROPDOWN)
  expect(await card()).toBeDefined()
  await ui.press({ key: 'pick-dropdown-menu' })
  expect(draft.text).toBe('드롭다운 메뉴(Dropdown Menu) 만들어줘')
  await clock.advance(1200)
  expect(await card()).toBe(undefined)

  await put(`${DROPDOWN}.`)
  expect(await card()).toBeDefined()
  await put(`${DROPDOWN}. 그리고 로그인 버튼`)
  expect(await card()).toBe(undefined)

  await clock.advance(60_000)
  await put(DROPDOWN)
  await clock.advance(1200)
  expect(await card()).toBeDefined()
  await ui.unmount()
})

for (const surface of ['desktop', 'vscode', 'mobile', 'terminal'] as const) {
  test(`a press can be taken back, and another card chosen: ${surface}`, async ($, on) => {
    const { draft, line, type } = start($, on)
    await type(DROPDOWN)
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(line.text).toBe('누르면 아래로 펼쳐지는 메뉴')
    expect(JSON.stringify(await ui.drawn())).toContain('누르면 아래로 펼쳐지는 메뉴')

    await ui.press({ key: 'pick-dropdown-menu' })
    expect(line.text).toBe('')
    await ui.press({ key: 'undo' })
    expect(draft.text).toBe(DROPDOWN)
    expect(line.text).toBe('누르면 아래로 펼쳐지는 메뉴')

    await ui.press({ key: 'pick-mega-menu' })
    expect(draft.text).toBe('메가 메뉴(Mega Menu) 만들어줘')
    await ui.unmount()
  })
}

test('taking a press back keeps what was typed since', async ($, on) => {
  const { clock, draft, type } = start($, on)
  await type(DROPDOWN_EN)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'pick-dropdown-menu' })
  Object.assign(draft, { text: `${draft.text}, please`, cursor: draft.text.length + 8 })
  await ui.press({ key: 'undo' })
  expect(draft.text).toBe(`${DROPDOWN_EN}, please`)
  expect(draft.cursor).toBe(draft.text.length)

  await ui.press({ key: 'pick-dropdown-menu' })
  await clock.advance(11_000)
  expect(await ui.find({ key: 'undo' })).toBe(undefined)
  await ui.unmount()
})

test('the way back leaves once the writer goes on', async ($, on) => {
  const { draft, type } = start($, on)
  await type(DROPDOWN)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'pick-dropdown-menu' })
  expect(await ui.find({ key: 'undo' })).toBeDefined()
  await type(`${draft.text}. 그리고`, 250)
  expect(await ui.find({ key: 'undo' })).toBe(undefined)
  await ui.unmount()
})

test('a box that is not ready is asked again, and the cards stay where it never is', async ($, on) => {
  const { clock, draft, type } = start($, on, 3)
  await type(DROPDOWN)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const press = async () => {
    const pressed = ui.press({ key: 'pick-dropdown-menu' })
    await clock.advance(300)
    await pressed
  }

  await press()
  expect(draft.text).toBe(DROPDOWN)
  expect(await ui.find({ key: 'pick-dropdown-menu' })).toBeDefined()
  await press()
  expect(draft.text).toBe('드롭다운 메뉴(Dropdown Menu) 만들어줘')
  await ui.unmount()
})

test('ordinary requests show nothing', async ($, on) => {
  const { type } = start($, on)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  for (const request of ORDINARY) {
    await type(request)
    expect(await ui.find({ key: 'hush' })).toBe(undefined)
  }
  await ui.unmount()
})

test('hiding lasts until the box is cleared', async ($, on) => {
  const { type } = start($, on)
  await type(DROPDOWN)

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'hush' })
  await type(`${DROPDOWN} 빨리`)
  expect(await ui.find({ key: 'hush' })).toBe(undefined)

  await box($).change({ origin: { kind: 'clear' }, text: '', cursor: 0 })
  await type(DROPDOWN)
  expect(await ui.find({ key: 'pick-dropdown-menu' })).toBeDefined()
  await ui.unmount()
})

test('a narrow band shows fewer cards', async ($, on) => {
  const { type } = start($, on)
  await type(DROPDOWN)

  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, bodyColumns: 30 }, surface: 'desktop' })
  expect(await ui.find({ key: 'pick-dropdown-menu' })).toBeDefined()
  expect(await ui.find({ key: 'pick-speed-dial' })).toBe(undefined)
  await ui.unmount()
})

test('long words are quoted by both their ends', async ($, on) => {
  const { type } = start($, on)
  await type('I need a panel with rounded corners that slides up from the bottom of the screen')

  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, bodyColumns: 60 }, surface: 'terminal' })
  expect(JSON.stringify(await ui.drawn())).toMatch(/“a panel [^”]*…[^”]* screen”/)
  await ui.unmount()
})

test('a name that is in the draft brings up no cards', () => {
  for (const [slug, ko, en] of ROWS) {
    const hit = { slug, ko, en, summary: '' }
    expect(look(`${nameOf({ ...hit, language: 'ko' })} 만들어줘`)).toBe(undefined)
    expect(look(`please add a ${nameOf({ ...hit, language: 'en' })} to the page`)).toBe(undefined)
  }
})

test('every pattern has its English text', () => {
  expect(ENGLISH_ROWS.map(([slug]) => slug)).toEqual(ROWS.map(([slug]) => slug))
})

test('no Korean is left in an English drawing', () => {
  expect(DRAWN.filter(slug => /[가-힣]/.test(art(slug, 'en') ?? ''))).toEqual([])
})

test('drawings come to rest', () => {
  expect(DRAWN.filter(slug => art(slug, 'ko')?.includes('indefinite'))).toEqual([])
})

test('every drawing belongs to a pattern', () => {
  const slugs = new Set(ROWS.map(([slug]) => slug))
  expect(DRAWN.filter(slug => !slugs.has(slug))).toEqual([])
  expect(search('화면 아래에서 올라오는 창')[0]?.slug).toBe('bottom-sheet')
})
