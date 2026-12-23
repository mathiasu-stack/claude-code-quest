# Writing "Try it" practice exercises

Every lesson has a short practice in a simulated terminal, between the lesson text and the knowledge check.
The 2D lesson page and the 3D lesson window show the same component.

| File | What |
|---|---|
| `ui/practice.js`, `ui/practice.css` | the engine, the matcher and the look. You should not need to touch them. |
| `data/practice1.js` | ch01, ch05, ch06, ch12 (written, use it as the example) |
| `data/practice2.js` | ch11, ch03, ch02, ch04 |
| `data/practice3.js` | ch07, ch08, ch09, ch10 |
| `data/practice4.js` | ch13, ch14, ch15, ch16, ch17 |
| `scripts/audit/practice.cjs` | the check. Add your chapters to `REQUIRED_CHAPTERS`. |
| `scripts/audit/practice-phrases.cjs` | phrases real people would type, per step. Add yours. |

Practice is optional for the player and pays 5 PP once. Marks live in localStorage `ccq_practice`.

## What makes a good exercise

One small moment at work, 2 to 4 steps, under two minutes, about the lesson's **one main idea**. The player is an
office worker who has never programmed. They must **decide** something: which folder, which mode, what to leave out,
whether to accept a change. Follow the shape: situation, action, consequence, what it means.

## The schema

```js
P['ch06-l01'] = {
  title: 'Find the answer in the files',        // what the player gets done, not the topic
  takeaway: 'Ask to see the exact line. …',     // shown at the end, one or two sentences
  steps: [ /* 1 to 4 */ ],
};
```

Fields of every step:

| Field | Meaning |
|---|---|
| `kind` | `'command'`, `'prompt'`, `'choice'` or `'modes'` |
| `at` | `'shell'` (the ordinary terminal) or `'claude'` (inside Claude Code) |
| `say` | the situation above the terminal: a string, or a list of paragraphs |
| `screen` | terminal text printed when the step starts |
| `reply` | terminal text printed after the right answer |
| `good` | what we say after the right answer (choices use the option's own `say`) |
| `mode` | `'auto'`, `'manual'`, `'accept'` or `'plan'`: the status line inside Claude Code. Default manual. |
| `cwd` | folder shown in the shell prompt, relative to the home folder |
| `shell` | `'win'` or `'mac'` if the scene only makes sense on one. Otherwise the player's own switch decides. |
| `clear: true` | empties the screen first (a jump in time) |
| `busy: true` | Claude is still working: the status line says "esc to interrupt" |

In `say`, `good`, hints and feedback you can use `` `code` `` and `**bold**`. HTML is shown as text.
Terminal text is plain. A line with only `---` draws a rule. `      3 -old` and `      3 +new` become red and green.
`'@welcome'` is the start screen. `{{version}}`, `{{model}}` and `{{folder}}` come from `data/facts.js` and the shell
switch: **never type a version or a default model by hand**. `screen` and `reply` may be `{ win: '…', mac: '…' }`.

### `command`: a command, or a key

```js
{ kind: 'command', at: 'shell',
  accept: ['claude --continue', 'claude -c', /^claude --resume \S+$/],
  nearly: [{ match: [/^claude$/], say: 'That starts an empty conversation.', out: 'text the terminal prints' }],
  hint: '…', answer: 'claude --continue',
  pieces: ['claude', '--version', '--continue'], piecesAnswer: [0, 2] }
```

- `accept`: strings are compared after tidying up. The tidy form ignores extra spaces, capitals in words, quotes around
  one word, a copied prompt sign, `--flag=value`, a phone's long dash, `.\folder` and `./folder/`. **Options keep their
  capitals** (`-c` is not `-C`), like the real tool. A regular expression is tested against the tidy form (small letters).
- `nearly`: likely wrong answers with their own explanation. First match wins. Unplanned input gets a general reply:
  unknown program, unknown slash command with "did you mean", or what the real command they typed is for.
- `keys: [['esc', 'esc']]` accepts keys. The list holds alternatives, each a sequence of `esc`, `shift+tab`, `ctrl+c`.
  Keys also appear as buttons, so no `pieces` are needed. `wrongKeys: { 'ctrl+c': 'why not' }`. If only a key works,
  use `accept: []` and `answer: { keys: ['esc'] }`.

### `prompt`: a message in the player's own words

```js
{ kind: 'prompt', at: 'claude',
  needs: [{ label: 'which file', any: [/phone[- ]?list/i], missing: 'Name the file.', out: '● what a guess would do' }],
  avoid: [{ any: [/start over/i], say: 'Most of the draft is good. Change only the wrong part.' }],
  hint: '…', answer: '…', pieces: ['…'], piecesAnswer: [0, 2, 4] }
```

- `needs`: 2 to 4 ingredients. All must be found. `label` completes "Has:" or "Missing:". `missing` is shown when it is
  the first one absent. `out` (optional) prints what Claude might do without it. A consequence teaches more than a rule.
- `avoid`: things that spoil the message even if all ingredients are there. Checked first.
- Patterns: always `/i`, never `/g`. File names contain dots, so don't write `[^.]*`; use `.{0,80}`.

### `choice`: a decision

`ask`, and 2 to 4 `options`: `{ t: 'text', ok: true, say: 'why' }`. **Every** option needs a `say` that explains, also
the wrong ones. Options are shuffled. With `menu: true` they keep their order and look like a real Claude Code menu: use
the real wording. More than one option may be `ok`. Since options are shuffled and numbered, don't start them with
"Step 2" or "A)".

### `modes`: Shift+Tab

`start`, `target`, and `off: { auto: '…', … }` with a sentence for each mode that is not the target.

### Phones and keyboard

`pieces` is the same exercise by tapping: the pieces fill the line, and the same matcher checks it. Include at least one
piece that does not belong, and make sure "tap everything" fails (an `avoid` rule usually does that).

## Writing the terminal text truthfully

1. Make a scratch folder with the same files and run the worked answer for real:
   `claude -p "<the answer>" --model haiku --permission-mode acceptEdits`. Look at what comes back, then shorten it.
2. For screens and menus, open an interactive session and copy the words exactly. `data/practice1.js` has real examples
   of the trust question, an edit question, a plan, the rewind menu, an interrupt and the exit text.
3. For errors, make the error (`claude --last` gives `error: unknown option '--last'`).
4. Claims about behaviour: check <https://code.claude.com/docs>. A lesson's own text is not a source.
5. If you shorten a screen or explain it, say so in brackets: `(shortened)`, `(new window)`.
6. Commands must work in Windows PowerShell 5.1 and in bash. No `&&`.

## Do

1. Give the player a reason: who asks, what for, what goes wrong otherwise.
2. Put every fact they need in `say`. Never test memory of a file name.
3. Explain wrong answers by what would happen, not with "wrong".
4. Accept every answer that would work in the real tool, even if another one is nicer.
5. Read each text as someone who has never seen a terminal. Say "message", "folder", "change".

## Don't

1. Don't ask for the word you just printed ("type the command `/clear`").
2. Don't use developer examples: no functions, tests, branches, databases.
3. Don't put the answer in the hint. The audit refuses it.
4. Don't let a vague message pass because it has the right noun. Add a phrase for it to the phrases file.
5. Don't use em dashes, jokes at the player's cost, or real people and brands.

## Test one lesson

```bash
node scripts/audit/practice.cjs ch06-l01     # one lesson; without an id: everything
```

Then play it: open the game, and in the browser console
`App.navigate('lesson', { chapterId: 'ch06', lessonId: 'ch06-l01' })`. Do it once right, once wrong, once with nonsense,
once by keyboard only, and once at 390 px width with touch switched on.

## The audit rule

`practice.cjs` must exit 0 before a commit. For each lesson: an entry exists (7.1) and is complete (7.2); worked answers
and answer pieces pass (7.3); hints, nonsense and "tap everything" fail (7.4); texts and patterns follow the rules (7.5);
the phrases are judged as noted (7.6); the page loads the files (7.7). Write **at least two `pass` and two `fail` phrases
for every `prompt` step**, before you tune its patterns. If a fair answer from a player was refused, add it there first.
