# UI Pattern Hint

English | [한국어](README.ko.md)

Know what it looks like, but not what it is called? Describe it in the Claude Code prompt box, for example "a menu that opens downward when you click it", and the likely UI pattern names appear just above the box, many with a small moving drawing. Press one, and the name takes the place of your description. Changed your mind? Press **Undo**.

![Typing three descriptions in the VS Code panel. Cards appear above the prompt, and pressing one replaces the description with the pattern's name.](assets/demo.gif)

It understands English and Korean, and answers in the language you type.

## Three examples to try

Type one of these, stop for a moment, and press the first card.

| You type | You get |
| --- | --- |
| Add **a menu that opens downward when you click it** | Add **a Dropdown Menu** |
| I need **a panel that slides up from the bottom of the screen** | I need **a Bottom Sheet** |
| After saving, show **a small message that pops up and disappears by itself** | After saving, show **a Toast** |

## Install

It needs Claude Code 2.1.287 or later, and in VS Code the extension 2.1.299 or later.

At the prompt of Claude Code in a terminal:

```
/plugin install ui-pattern-hint --marketplace Null0RM/ui-pattern-hint
```

If it asks, answer `y` to add the marketplace and choose where to install it. The cards work right away, without a restart.

From a shell:

```
claude plugin install ui-pattern-hint --marketplace Null0RM/ui-pattern-hint
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `Null0RM/ui-pattern-hint`, then **Add plugin**.

To turn it off for a while: `claude plugin disable ui-pattern-hint` (and `enable` to bring it back). To remove it: `claude plugin uninstall ui-pattern-hint`

## How it behaves

- One to three cards appear when you pause while describing a piece of UI. They leave when you move on to something else.
- The line above the cards quotes the words that a press will replace. The terminal also underlines them in the prompt box.
- After a press, **Undo** puts your own words back. It stays for ten seconds, or until you type on.
- **Hide** keeps the cards away until you send that message.
- Drawings move for about ten seconds, then rest.
- Text and images you paste are neither searched nor replaced.
- It searches 481 patterns by name, alias and description. 81 of them have a drawing; the rest show a short description.

| Where | What you see |
| --- | --- |
| Desktop app | Cards with drawings. Press anywhere on a card. The × hides them. |
| VS Code | Cards with drawings. Press the name under the drawing, then click the prompt box once to type on. |
| Terminal | Names and descriptions, without drawings. Press `ctrl+x`, then `tab`, to reach the first one, `tab` for the next, and `enter` to choose. |

## What it reads, and what it sends

- It reads the text in the prompt box while you type, to find descriptions in it. Where VS Code does not report typing, it reads the box every 0.5 to 1.5 seconds instead.
- It changes the prompt box only when you press a card or **Undo**.
- When you send a message, it closes any open cards. The message itself goes through as you wrote it.
- It sends nothing anywhere. The search runs on your computer, with a list that comes with the plugin. It makes no network requests, runs no commands, and opens none of your files.
- It saves nothing after the session. During a session it keeps only the candidates on screen, the last text it read, and the words you last replaced, for **Undo**.

## Good to know

- Everyday patterns are found far more reliably than rare ones, and some descriptions are not recognized. A card can also appear now and then when you were not describing a pattern.
- In a long sentence, a few words next to the description can be replaced along with it, or a few of its own words can stay behind. The quoted line shows what will go, and **Undo** takes it back.

## Questions, bugs and security

- Questions, bugs and missing patterns: [open an issue](https://github.com/Null0RM/ui-pattern-hint/issues). For a missed or wrong pattern, the sentence you typed and the pattern you expected help most.
- Security problems: please [report them privately](https://github.com/Null0RM/ui-pattern-hint/security/advisories/new) instead of opening an issue.

## Development

```
claude --plugin-dir .
claude plugin test .
claude plugin validate .
```

## License and credits

[MIT](LICENSE). Pattern names, aliases and descriptions come from [UI Pattern Atlas](https://github.com/ydj515/ui-pattern-atlas) by ydj515, also under the MIT license ([copy](LICENSE-ui-pattern-atlas)). The drawings were made for this plugin.

This is an independent project. It is not made or endorsed by Anthropic.
