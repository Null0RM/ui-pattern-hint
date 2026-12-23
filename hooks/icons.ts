import type { Language } from '../types'

// What people call by how it is drawn: "the three dots button", "점 세 개 버튼". These few words
// say all of it, so they are known as they stand and not by likeness, and they alone make way
// for the name. Three dots or lines are an icon only where something says so: "줄 세 개 버튼" is
// one, "이 줄 세 개 합쳐줘" is not.
type Icon = readonly [slug: string, said: RegExp]

// "작은", "그": in front of it, and gone with it.
const KO_BEFORE = '(?:(?:작은|조그만|조그마한|그|저|그런|세로로|가로로|위아래로) )*'
const KO_HAS = '(?:짜리|로 된| ?(?:그려진|그려져 있는|있는|찍힌|찍혀 있는|달린|모양|모양의))?'
const KO_HEAD = ' ?(?:메뉴 ?)?(?:버튼|단추|아이콘|메뉴)'
// "… 누르면 나오는 메뉴" says no more than the icon does; "… 누르면 수정 삭제 나오게" does.
const KO_OPENS =
  ' ?(?:을 |를 )?(?:누르면|눌렀을 ?때|클릭하면) (?:(?:메뉴|목록|선택지)(?:가|이)? )?(?:나오|뜨|열리|펼쳐지|보이)(?:는 (?:메뉴|목록|거|것)|게)'
const KO_END = '(?:을|를|이|가|은|는|으로|로|도|만)?(?![가-힣])'
const KO_PRESSED = '(?=(?:을|를)? ?(?:누르|눌러|눌렀|클릭))'
const drawnKo = (drawn: string) =>
  new RegExp(
    `(?<![가-힣])${KO_BEFORE}(?:${drawn})` +
      `(?:${KO_HAS}(?:${KO_HEAD})?${KO_OPENS}${KO_END}|${KO_HAS}${KO_HEAD}${KO_END}|${KO_PRESSED}(?:을|를)?)`,
    'g',
  )

const EN_BEFORE = '(?:(?:one of )?(?:a|an|the|this|that|those|these) )?(?:(?:little|small|tiny|simple) )*'
const EN_SMALL = '(?:(?:little|small|tiny|vertical|horizontal|stacked) )*'
const EN_HEAD = '(?:menu )?(?:button|icon|menu|thing|thingy)s?'
const EN_CLAUSE =
  '(?: (?:(?:that|which) (?:opens?|shows?|reveals?)|to (?:open|show)|you (?:click|tap|press)(?: on)? (?:for|to (?:see|open|get)))' +
  ' (?:(?:a|all|the|some|more|other|site|main|extra) )*(?:menu|options|nav|navigation|actions|links)\\b)'
// "Those three dots on each post that you click": where it is stands between, and stays.
const EN_PRESSED =
  '(?=(?: (?:in|at|on|next to) (?:the|each|every) (?:[a-z]+ ){1,3})? ?(?:(?:that |which )?you (?:can )?(?:click|tap|press)|(?:that|which) opens?|to open)\\b)'
const drawnEn = (drawn: string) =>
  new RegExp(
    `\\b${EN_BEFORE}(?:${drawn}[- ]${EN_HEAD}\\b${EN_CLAUSE}?|` +
      `(?:button|icon|menu) (?:with|of|made of) (?:the |those )?${drawn}\\b${EN_CLAUSE}?|` +
      `${drawn}\\b(?:${EN_CLAUSE}|${EN_PRESSED}))`,
    'gi',
  )

export const ICONS: Record<Language, readonly Icon[]> = {
  ko: [
    ['dropdown-menu', drawnKo('점 ?(?:세|3) ?개|점점점|쩜쩜쩜|땡땡땡')],
    ['mobile-menu', drawnKo('(?:가로 ?)?(?:줄|선|작대기|막대기) ?(?:세|3) ?개|(?:세|3) ?줄|삼선')],
    [
      'switch',
      /(?<![가-힣])(?:(?:누르면|밀면|눌러서) )?(?:동그라미가 )?(?:(?:옆으로|좌우로) )?(?:(?:밀리는|밀어서|미는|왔다갔다하는|왔다 갔다 하는) )?(?:켜고 ?끄는|[켰껐]다 ?[켰껐]다 ?(?:하는|되는|할 ?수 ?있는)|온 ?\/? ?오프(?: ?되는)?) ?(?:버튼|단추|거|것)(?:을|를|이|가|은|는|으로|로|도|만)?(?![가-힣])/g,
    ],
  ],
  en: [
    ['dropdown-menu', drawnEn(`(?:(?:three|3)[- ]${EN_SMALL}dots?|dot[- ]dot[- ]dot)`)],
    ['mobile-menu', drawnEn(`(?:three|3)[- ]${EN_SMALL}(?:lines?|stripes?|bars?)`)],
    [
      'switch',
      /\b(?:(?:one of )?(?:a|an|the|that|this|those|these) )?(?:(?:little|small|tiny|slid(?:e?y|ie|ing)) )*(?:on ?[-/ ] ?off (?:things?|buttons?|sliders?|knobs?)\b(?: that (?:slides?|flips?)(?: (?:left and right|sideways|over))?\b)?|(?:thing|button|slider|knob) (?:that slides to turn|(?:that )?you can (?:turn|flick|slide|flip)|to turn|you (?:turn|flick|slide|flip)) (?:it )?on (?:and|or) off\b)/gi,
    ],
  ],
}
