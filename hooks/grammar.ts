import type { Language } from '../types'

// Where a description ends as a phrase, and how a name takes its place in the sentence.
// `words` are the words of the sentence, `to` the last one that says what the pattern is.
type Grammar = {
  /** Where a description may start: after words that say something else. */
  open: (words: readonly string[], breaks: Breaks) => Edge[]
  /** The last words a description that starts at `from` may have: before ones that say something else. */
  shut: (words: readonly string[], from: number, breaks: Breaks) => Edge[]
  /** Where the phrase that `from` stands in begins, no edge being there. */
  begin: (words: readonly string[], from: number) => number
  /** The last word of the phrase that `to` stands in. */
  close: (words: readonly string[], to: number) => number
  /** The name as the words from `from` to `to` would have it, and the words it replaces. */
  put: (words: readonly string[], from: number, to: number, name: string) => Put
}
/** Whether a comma, or a mark like it, stands after each word. */
type Breaks = readonly boolean[]
/**
 * A word, and the share of its likeness the description must keep to be cut there. After one
 * marked `isEnd` nothing more of a description comes; `isSaid`, the words the thing itself shows.
 */
export type Edge = { at: number; share: number; isEnd?: true; isSaid?: true }
export type Put = { from: number; to: number; text: string }

// How far past the last telling word a phrase is followed.
const REACH = 8

// What asks for the thing described: "해줘", "만들어줘", "있으면 좋겠어".
const REQUEST =
  /^(?:만들|넣어|넣고|추가|달아|깔아|붙여|띄워|필요|해줘|해주|해봐|해라|했으면|하고|하면|할|보여줘|보여주세|보여주면|구현|부탁|적용|있으면|있었으면|좋겠|주세요|줘|싶|해보|써보|되나|될까|가능|원해|원합|어떻게|써줘|쓰고)/
// Any verb said to the one who is asked: "정리해주세요", "붙여줘", "넣어주시고".
const ASKS = /(?:줘|줘요|주세요|주시고|주고|줄래|줄래요|주라|주십시오|주실래요|하자|할래|합시다|바람|바랍니다)[.,!?~]*$/
const MANNER = /^(?:느낌|효과|형식|방식|식|스타일|형태|디자인|모양|애니메이션|배치|구조|기능)(?=으로|로|을|를|이|은|는|$)/
const THING = /^(.*?(?:는|은|운|던|한|된|진|린|간|난|른|를|을|일|할|될|뜰|올|갈))?(거|것|걸|건|게|거를|것을|거로|걸로|것으로|거야|거요|거예요|것만|거만)$/
const NAMED = /(?:메뉴|버튼|창|목록|화면|알림|칸|카드|바|박스|막대|줄|표시|숫자|사진|글자|팝업|패널|판|띠|점|그림|아이콘|리스트|메시지|배너|영역|상자|탭|그래프|차트|시계|달력|단계|경로|안내|안내문|문구|기능|링|원|표|입력란|화살표|스위치|손잡이|미리보기|순서|계단|모양|배치|구조)(?=(?:은|는|이|가)$)/

const hasTail = (name: string) => {
  const last = name.replace(/\([^()]*\)$/, '').trim().at(-1) ?? ''
  const code = last.charCodeAt(0) - 0xac00

  return code >= 0 && code < 11172 ? code % 28 : 0
}

// The particle a name takes, in the form its last sound asks for.
const PARTICLE: Record<string, (tail: number) => string> = {
  object: tail => (tail ? '을' : '를'),
  subject: tail => (tail ? '이' : '가'),
  topic: tail => (tail ? '은' : '는'),
  as: tail => (tail && tail !== 8 ? '으로' : '로'),
  none: () => '',
}

// "맨 | 위에", "얇은 | 선이": what only makes sense with the word after it.
const TIGHT =
  /^(?:화면|맨|한|두|세|네|몇|여러|이|그|저|또|막|더|안|바로|계속|살짝|되게|엄청|아주)$|(?:얇|작|큰|많|동그란|네모난|조그만|빨간|까만|하얀)은?$/

const PARTICLE_OF: readonly (readonly [RegExp, string])[] = [
  [/(?:으로|로)$/, 'as'],
  [/처럼$/, 'as'],
  [/(?:을|를|걸)$/, 'object'],
  [/(?:은|는|건)$/, 'topic'],
  [/(?:이|가|게)$/, 'subject'],
]
const particleOf = (word: string) => PARTICLE_OF.find(([form]) => form.test(word))?.[1] ?? 'none'

// What a finger or a mouse does belongs to the look: "누르면 아래로 펼쳐지는 메뉴".
const GESTURE =
  /누르|누를|눌러|눌렀|클릭|^탭[하해]|터치|올리|올려|올렸|갖다|대면|댔을|스크롤|내리|내려|밀면|밀어|당기|당겨|끌면|끌어|드래그|스와이프|치면|칠때|넘기|넘겨|벌리|꾹|잡아|잡고|놓으/
const HAND = /^(?:마우스|커서|손가락|손|버튼|이거|이걸|그거|그걸|한번|한|번|엔터|단축키|cmd\+?k?|ctrl\+?k?|꾹|살짝|딱|길게|두|더블|쭉)[가-힣]{0,2}$|^(?:아래|밑|위|옆)(?:쪽)?(?:으로|로)$/
// "작은", "펼쳐지는" lead on to a noun, where "목록은", "이미지는" are what is spoken of.
const LEADS_ON =
  /(?:^(?:작|얇|많|같|높|낮|짧|좁|넓|밝|검|붉|굵|깊|옅|짙|좋|비슷|둥근|남|붙|조그맣|쪼그만)은$|[붙남닫찍잡묶높낮얇짧넓좁밝겹깔박]은$|(?:지|오|가|하|되|뜨|나|있|없|치|기|리|이|서|우|르|주|보|여|누|추|쓰|키|피|히|돌|다|크|차|튀|두|내|리)는$)/
const SPOKEN_OF =
  /(?:이미지|페이지|메시지|갤러리|카테고리|라이브러리|정보|후기|보기|이야기|스토리|히스토리|쿼리|구니|배너|하기|쓰기|일기|놀이|고리|거리|자리|머리|요리|관리|처리|정리|편지|공지|패키지|여기|저기|리뷰|순위|단위|가이드|카드|쿠키|재료|자료|동료|완료|피드|코드|모드|보드|키|지도|화면|메뉴|버튼|창)는$/
const NOUN_AFTER = /(?:에|에서|에는|에서는|의|로|으로|는|은|를|을|이|가|한|된|처럼|린|진)$/

// "묻는", "찾는": after a closed syllable it can only be a verb's.
const isTopic = (word: string) =>
  /[가-힣0-9a-z](?:은|는)$/i.test(word) && !(/는$/.test(word) && hasTail(word.slice(0, -1))) && (SPOKEN_OF.test(word) || !LEADS_ON.test(word))
// Where on a screen a thing is, rather than on which.
const POSITION = /^(?:위|아래|밑|옆|왼쪽|오른쪽|가운데|중앙|중간|모서리|구석|안|앞|뒤|끝|상단|하단|한쪽|양쪽|화면)(?:쪽)?에/
// A word that does something, so that the one before it belongs to it.
const DOES = /(?:(?<!화)면|(?<!에)서|고|며|게|던|다가|자|때|도록|거나|기|진|린|간|된|한|난)$/
const isPlace = (word: string, next = '', before = '') =>
  /[가-힣a-z0-9](?:에|에다|에다가|에서|쪽)(?:는|만|도)?$/i.test(word) &&
  !/^(?:한번|동시|밖|때문|나중|처음)에$/.test(word) &&
  !(/에서$/.test(word) && POSITION.test(word)) &&
  !LEADS_ON.test(before) &&
  !LEADS_ON.test(next) &&
  !(/^(?:있|떠|붙|올라|내려|나오|나와|튀어|밀려|들어|날아|고정)/.test(next)) &&
  !(DOES.test(next) && !GESTURE.test(next))
const isMoment = (word: string) =>
  /(?:(?<!화|장|측|표)면|때|때는|때만|때마다|동안|동안은|동안에는|중에|중에는|전에|전까지|후에|뒤에|나서|자마자|[가-힣]데|데요|거든|거든요|니까|라서|어서|아서|서요|말고)$/.test(word)
// "필터를 | 화면 아래에서 …": the object of what is asked, not of the word after it.
const isObject = (word: string, next = '') =>
  /[가-힣a-z0-9][을를]$/i.test(word) &&
  !LEADS_ON.test(next) &&
  !DOES.test(next) &&
  !GESTURE.test(next) &&
  !/^(?:카드|항목|버튼|아이콘|글자|글씨|화면|마우스|손가락|손|커서|이거|그거|줄|칸|점|손잡이)[을를]$/.test(word)

const TAIL = /들?(?:을|를|으로|로|이|가|은|는|에|도|처럼)$/
const isHead = (word: string) =>
  NAMED.test(word.replace(TAIL, '이')) || NAMED.test(`${word}이`) || THING.test(word) || MANNER.test(word) || /기능(?:을|이|으로)?$/.test(word)
// "뉴스 목록에 적용해주세요": from there on, only where it goes and the asking.
const isPut = (words: readonly string[], from: number) => {
  const at = words.findIndex((word, i) => i >= from && i < from + 6 && /(?:에|에도|에다|에다가|용으로)$/.test(word))
  const after = words[at + 1] ?? ''

  return at >= 0 && (REQUEST.test(after) || ASKS.test(after)) && !words.slice(from, at).some(word => DOES.test(word) || GESTURE.test(word))
}
// The words before it, up to where the sentence last divided, are more than a hand and a press.
const isPressOf = (words: readonly string[], since: number, at: number) =>
  words.slice(since, at).some(word => !HAND.test(word) && !GESTURE.test(word))

const korean: Grammar = {
  open: (words, breaks) => {
    const edges: Edge[] = []
    let since = 0
    let isPressed = false
    words.forEach((word, i) => {
      const next = words[i + 1]
      if (next === undefined) return

      const edge = (share: number) => {
        edges.push({ at: i + 1, share })
        since = i + 1
        isPressed = false
      }
      if (breaks[i] || /^(?:그리고|그리구)$/.test(word)) {
        edge(0.45)
      } else if (GESTURE.test(word)) {
        // "공지를 누르면 | 창이 뜨고", but "누르면 펼쳐지는" is all one look.
        if (isMoment(word) && isPressOf(words, since, i)) edge(0.5)
        else isPressed = true
      } else if (isPressed) {
        return
      } else if (isTopic(word) || isMoment(word) || isObject(word, next)) {
        edge(isObject(word, next) ? 0.4 : 0.3)
      } else if (isPlace(word, next, words[i - 1])) {
        edge(POSITION.test(word) && (i - since < 2 || /^(?:화면|맨|제일)$/.test(words[since] ?? '')) ? 0.5 : 0.35)
      } else if (/(?:부분|처럼)$/.test(word) || (/(?:이|가)$/.test(word) && i - since > 0 && !isHead(word) && !DOES.test(word))) {
        edge(i - since > 1 ? 0.5 : 0.7)
      }
    })

    return edges
  },
  shut: (words, from, breaks) =>
    words.flatMap((word, i) => {
      const next = words[i + 1]
      if (next === undefined || i <= from) return []
      if (breaks[i]) return [{ at: i, share: 0.75 }]
      if (ASKS.test(next) || REQUEST.test(next)) return [{ at: i, share: 0.6, isEnd: true }]
      // "… 나오는 짧은 설명 | 요금표에 붙여줘", "… 거 | 우리 게시판에도": where it goes, said after it.
      const isBare = !TAIL.test(word) && /(?:는|은|한|된|던|린|진|난|간|운)$/.test(words[i - 1] ?? '')
      if (isBare && isPut(words, i + 1)) return [{ at: i, share: 0.6, isEnd: true }]
      if (!isHead(word)) return []
      if (isBare && /^(?:좀|내|우리|저희|이|여기)$/.test(next)) return [{ at: i, share: 0.6, isEnd: true }]
      if (/^(.*(?:는|은|한|된|던|린|진|난|간|운))?(?:거|것)$/.test(word) && !/^(?:있|없|말고|같|처럼|아니|보다|누르|중)/.test(next)) return [{ at: i, share: 0.6, isEnd: true }]
      if (/^(?:하나|한|두|세|몇)|^(?:나오|뜨|보이|되|생기)게$/.test(next)) return [{ at: i, share: 0.6 }]
      // "창으로 | 필터를 보여줘", but "창이 뜨고", "버튼을 누르면" go on.
      const goesOn = LEADS_ON.test(next) || GESTURE.test(next)
      if (MANNER.test(word) && /(?:으로|로)$/.test(word)) return [{ at: i, share: 0.6 }]
      return /(?:으로|로|을|를)$/.test(word) && !goesOn && !DOES.test(next)
        ? [{ at: i, share: 0.8 }]
        : []
    }),
  begin: (words, from) => (TIGHT.test(words[from - 1] ?? '') ? from - 1 : from),
  close: (words, to) => {
    if (words.length - to < 5 && isHead(words.at(-1) ?? '')) return words.length - 1

    // An object with no verb of the description after it: "메뉴를 | 헤더 오른쪽에 넣고".
    const after = words[to + 1] ?? ''
    const isObject = /[가-힣][을를]$/.test(words[to] ?? '') || NAMED.test(words[to] ?? '')
    if (isObject && !/^(?:수|때|만큼|지|정도)$|(?:서|고|면|며|거나|도록|다가|게|는)$/.test(after)) return to
    if (isObject && REQUEST.test(after)) return to

    for (let i = to; i < Math.min(words.length, to + REACH); i++) {
      const word = words[i] ?? ''
      const next = words[i + 1]
      const isEnd =
        next === undefined ||
        ((REQUEST.test(next) || ASKS.test(next)) && !/고$/.test(word)) ||
        (THING.test(word) && !/^(?:있|없|말고)/.test(next)) ||
        MANNER.test(word) ||
        /(?:[가-힣]게|도록)$/.test(word)
      if (isEnd) return i
    }

    return to
  },
  put: (words, from, to, name) => {
    const last = words[to] ?? ''
    const next = words[to + 1] ?? ''
    const say = (kind: string, more = '') => ({
      from,
      to,
      text: `${name}${PARTICLE[kind]?.(hasTail(name)) ?? ''}${more}`,
    })

    const thing = THING.exec(last)?.[2]
    if (thing !== undefined) return say(particleOf(thing))

    const manner = MANNER.exec(last)
    if (manner !== null) return say(particleOf(last.slice(manner[0].length)))
    if (/(?:[가-힣]게|도록)$/.test(last)) return say('as')
    if (/고$/.test(last) && /^싶/.test(next)) return say('object', ' 넣고')
    if (/으?면$/.test(last) && /^좋/.test(next)) return say('subject', ' 있으면')

    const must = /(야)(됨|돼|돼요|된다|됩니다|함|해|해요|합니다)?$/.exec(last)
    if (must !== null) return say('subject', ` 있어야${must[2] ?? ''}`)
    if (/^(?:있으면|있었으면|필요)/.test(next)) return say('subject')
    if (NAMED.test(last)) return say(particleOf(last))
    if (/[가-힣](?:을|를|으로|로)$/.test(last) || (/처럼$/.test(last) && next !== '')) return say(particleOf(last))

    return say('none')
  },
}

const WHEN = /^(?:when|whenever|if|once|as|after) (?:(?:i|you|we|they|people|users?|someone|a|the|my) ?)*$/i
const LEADING = /^(?:a|an|the|some|something|this|that|these|those|one|kind|sort|of|like|little|small|thing|things|where|which)$/i

// What is asked for comes after one of these: "show the filters in | a panel that …".
const ASK =
  /^(?:add|adding|make|making|create|creating|build|building|show|shows|showing|display|displays|put|putting|use|using|need|needs|want|wants|have|has|give|include|implement|insert|render|me|us|as|into|do|open|opens|try|through|via|design|code|drop|place)$/i
const ASK_ONE = /^(?:in|like|be|is|get|gets|by|become|becomes|for|of|it's|its)$/i
const NOT_ASKED = /^(?:i|you|we|they|he|she|when|whenever|if|once|while|as|after|until|to|and|or|but|so|then|not|been|being|out|up|in|on|sure|it|them|me|us|soon|long|well|much)$/i
const HANGS = /^(?:that|which|where|who|when|whenever|while|once|if|until)$/i
// Said at the head of a clause, it ends the clause that led up to it: "before deleting it show | …".
const ORDERS = /^(?:show|display|put|use|add|give|open|make|insert|include|have|do)$/i
const LEADS = /^(?:when|whenever|if|once|while|as|after|before|until)$/i

// Where a thing is put, and what it is for: "… | on the home page", "… | for the filters".
const PLACED =
  /^(?:to|on|in|at|for|into|inside|onto|within|across|throughout) (?:(?:the|my|our|this|that|each|every|all|a|an) )?(?:[\w'-]+ ){0,3}?(?:pages?|homepage|header|footer|navbar|nav|dashboard|settings|profile|checkout|cart|app|site|website|section|form|table|list|sidebar|admin|blog|store|shop|panel|view|results?|products?|posts?|users?|customers?|people|faq|search|filters?|menu|toolbar|mobile|desktop|phones?|templates?)\b|^(?:on|in|for|to|across) (?:all|every|both|our|my) \w+$|^for (?:our|my) |^(?:on|in) the (?!whole|entire|full|same|phone)\w+ screens?\b/i
const DESCRIBED =
  /^(?:on|in|at|to|into) (?:the |each |one )?(?:side|top|bottom|left|right|middle|center|centre|corner|edge|end|front|back|screen)\b|^\w+ (?:the )?(?:top|bottom|side|left|right|middle|center|centre|corner|edge) of\b/i
// "when you click it" tells of the thing itself, "when the section comes into view" of another.
const ITSELF =
  /\b(?:it|its|them|they|one|itself|each)\b|^\w+ (?:you|i|we|users?|people|someone)(?:'re)? (?:still |start |get |go )?(?:click|tap|press|hover|scroll|drag|swipe|typ|hold|reach|near)\w*(?! (?:a|an|the|on|over|my|your|our)\b)|^until (?:you|they|it|i|we|people|users?|someone)\b/i
// Where it goes or whose it is, once the look is told: "under the box", "of everyone", but not "dots under them".
const APART =
  /^(?:(?:above|below|under|beside)(?:$| (?!(?:it|them|each|one|that|which|this)\b))|of(?: (?:every(?:one|body)|all|people|users|whoever|who)\b|$)|only (?:once|when|if|after|for|on)\b)/i
// "the bottom of …", "a row of …": what follows belongs to it.
const SPOT = /^(?:top|bottom|side|left|right|middle|center|centre|corner|edge|end|front|back|out|row|list|kind|sort|set|bunch|couple|line|stack|group|instead)s?$/i
// What goes on meanwhile is no part of a look, even where it is the thing's own: "while it loads".
const WHILE = /^while\b|^until (?:it|its|they|the)\b/i
// The look told on: "… type a word, press enter, and it turns into …", where "and make …" asks anew.
const TOLD_ON =
  /^(?:and |then |and then )*(?:it|they|you|that|lets?|one for each)\b|^and then\b|^after (?:a (?:few|couple|moment|while|second)|some|\w+ (?:sec|second|moment)s?)\b|^(?:but )(?:not|only)\b|^(?:and |then )+(?:the )?(?:\w+ ){1,2}?\w+[^s]s\b|, (?:and |then |and then )(?:it|they|you|the \w+ \w+s)\b/i

// The next few words as they were written, commas and all.
const textOf = (words: readonly string[], breaks: Breaks, from: number) =>
  words
    .slice(from, from + 8)
    .map((word, i) => (breaks[from + i] ? `${word},` : word))
    .join(' ')

const english: Grammar = {
  open: (words, breaks) => {
    const edges: Edge[] = []
    // Where a clause that leads up to the asking began: "When a user signs in show …".
    let led = LEADS.test(words[0] ?? '') ? 0 : -1
    let isLed = led === 0
    let isInside = isLed
    words.forEach((word, i) => {
      const next = (words[i + 1] ?? '').replace(/[^\w']/g, '')
      if (next === '') return

      const said = word.replace(/[^\w']/g, '')
      if (breaks[i] && !TOLD_ON.test(textOf(words, breaks, i + 1))) {
        const from = /^(?:and|so|but|then|or|with)$/i.test(next) ? i + 2 : i + 1
        edges.push({ at: from, share: 0.5 })
        isLed = LEADS.test(words[from] ?? '')
        led = isLed ? from : led
        isInside = isLed
      } else if (HANGS.test(said) && i !== led && !ASK.test(words[i - 1] ?? '')) {
        isInside = true
        isLed = false
      } else if (/^(?:i|we|you)(?:'d|'ll)?$/i.test(said) && /^(?:want|need|would|like|should|could|can)$/i.test(next)) {
        // "when zoomed out I want …": the asking starts here, comma or not.
        isInside = /^(?:you)$/i.test(said) || /^can$/i.test(next) ? isInside : false
      } else if (/^(?:you|they|users?|people)$/i.test(said) && i > 0 && !/^(?:should|must|needs?|wants?|will|would|could)$/i.test(next) && !/^(?:can|could|would|will|do|should|if|when|let|lets|help|want|and|so|or)$/i.test(words[i - 1] ?? '') && !breaks[i - 1]) {
        // "a small icon | you click to …"
        isInside = true
      } else if (
        !(/^to$/i.test(words[i - 1] ?? '') && !/^(?:want|need|like|going|try|trying|able|have)$/i.test(words[i - 2] ?? '')) &&
        (!isInside || (isLed && i > 1 && ORDERS.test(said) && !/^(?:the|a|an|to|my|your|i|you|we|they)$/i.test(words[i - 1] ?? ''))) &&
        ((/^up$/i.test(said) && /^(?:pop|bring|put|throw|set)$/i.test(words[i - 1] ?? '')) ||
          (ASK.test(said) && !NOT_ASKED.test(next) && !/^(?:it|them) to$/i.test(words.slice(Math.max(0, i - 2), i).join(' '))) ||
          (/^(?:want|need|like)$/i.test(said) && /^to$/i.test(next)) ||
          (/^(?:one|it|them|users?|people|everyone|customers?)$/i.test(said) && /^(?:a|an|some)$/i.test(next) && /\b(?:give|show|offer)s?\b/i.test(words.slice(Math.max(0, i - 3), i).join(' '))) ||
          (/^(?:want|need)$/i.test(said) && /^(?:it|them)$/i.test(next)) ||
          (ASK_ONE.test(said) && /^(?:a|an|some|one|those)$/i.test(next)))
      ) {
        edges.push({ at: i + 1, share: 0.4 })
        isInside = false
      }
    })

    return edges
  },
  shut: (words, from, breaks) =>
    words.flatMap((word, at) => {
      const next = (words[at + 1] ?? '').replace(/[^\w']/g, '')
      if (next === '' || at <= from) return []

      const phrase = textOf(words, breaks, at + 1)
      if (/^that(?: (?:says?|reads?)\b|$)/i.test(phrase)) return [{ at, share: 0.4, isEnd: true, isSaid: true }]
      if (TOLD_ON.test(phrase)) return []
      // ", show 9+ if there are more" asks for another thing.
      if (breaks[at]) return [{ at, share: ORDERS.test(next) ? 0.6 : 0.75 }]
      if (/^(?:saying|labell?ed|called|titled|named)$/i.test(next)) return [{ at, share: 0.4, isEnd: true, isSaid: true }]
      if (/^(?:pls|please|plz|thanks|thx)$/i.test(next)) return [{ at, share: 0.4, isEnd: true }]
      if ((LEADS.test(next) && !ITSELF.test(phrase)) || WHILE.test(phrase)) return [{ at, share: 0.5 }]
      if (PLACED.test(phrase) && !DESCRIBED.test(phrase)) return [{ at, share: 0.6, isEnd: true }]
      if (/^with (?:the|our|my)\b/i.test(phrase)) return [{ at, share: 0.45 }]
      // Nothing after it yet: "a panel that slides up | with".
      if (/^(?:with|to|in|on|at|from|by|for|and|so|where|that|which|when|while)(?: (?:the|a|an|my|our|it|i|you|all|every|each|this))?$/i.test(phrase) && !/^(?:be|is|are|stays?)$/i.test(word)) return [{ at, share: 0.9 }]
      if (/^with$/i.test(next)) return [{ at, share: 0.8 }]
      if (APART.test(phrase) && !(/^of$/i.test(phrase) && SPOT.test(word))) return [{ at, share: 0.6 }]

      return /^(?:for|and|so|but|because|instead|rather|plus)$/i.test(next) ? [{ at, share: 0.8 }] : []
    }),
  begin: (words, from) => {
    let start = from
    while (start > 0 && LEADING.test(words[start - 1] ?? '')) start--
    // "when I | tap the photo"
    const back = [3, 2, 1].find(back => back <= start && WHEN.test(`${words.slice(start - back, start).join(' ')} `))

    return start - (back ?? 0)
  },
  // What ends a phrase is an edge already.
  close: words => words.length - 1,
  put: (words, from, to, name) => {
    const said = words.slice(from, to + 1)
    const isKnown = /^the$/i.test(said[0] ?? '') && said.slice(1, 5).some(word => /^(?:that|which|where)$/i.test(word))
    const article = isKnown ? 'the ' : /[^s]s$/.test(name) ? '' : /^[aeiou]/i.test(name) ? 'an ' : 'a '
    const text = `${article}${name}`

    return { from, to, text: /^[A-Z][a-z]/.test(said[0] ?? '') && from === 0 ? text.replace(/^[a-z]/, c => c.toUpperCase()) : text }
  },
}

export const GRAMMAR: Record<Language, Grammar> = { ko: korean, en: english }
