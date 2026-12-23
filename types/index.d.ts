export type Language = 'ko' | 'en'
export type Hit = { slug: string; ko: string; en: string; summary: string; language: Language }

/** Cards on offer, and the words of the draft that a press puts a name in the place of. */
export type Cards = { kind: 'cards'; hits: Hit[]; said: string }
/** What the last press did: `put` stands at `start` where the words of `cards` stood. */
export type Done = { kind: 'done'; name: string; put: string; start: number; cards: Cards }
export type Band = Cards | Done | null

declare module 'claude-code' {
  interface PluginState {
    'ui-pattern-hint': { band: Band }
  }
}
