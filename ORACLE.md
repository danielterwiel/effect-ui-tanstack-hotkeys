# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **PASS**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 10 |
| Scenarios generated (sequences run, shrinking included) | 25 |
| Steps compared | 228 |
| Mismatches | 0 |

## What is compared

Tags, every attribute (`role`, `aria-*`, `data-*` and the rest), text, the value and checked state of form controls, which element has focus, every callback with its arguments in order, the return value of every command, and uncaught errors.

- `class`: not compared
- `style`: not compared
- Generated ids are numbered by first appearance when they match: `:r[0-9a-z]+:`, `«r[0-9a-z]+»`, `_r_[0-9a-z]+_`

### Not compared

| What | Reason | Set by |
| --- | --- | --- |
| elements matching `head, script, style, link, template, noscript` | not rendered content | the kit |

## Hand-written scenarios

| Scenario | Subject | Clock | Steps | Steps compared | Result |
| --- | --- | --- | --- | --- | --- |
| app hotkeys fire their callbacks | `board` | real | 4 | 4 | equal |
| a sequence needs both steps | `board` | real | 6 | 6 | equal |
| a disabled hotkey stays quiet | `board` | real | 5 | 5 | equal |
| useHotkeys registers several | `board` | real | 3 | 3 | equal |
| an exclusive scope suspends the others | `board` | real | 7 | 7 | equal |
| a custom hotkey moves the registration | `board` | real | 6 | 6 | equal |
| a hotkey set from a click works at once | `board` | real | 3 | 3 | equal |
| the recorder records a chord | `board` | real | 5 | 5 | equal |
| the recorder can be cancelled | `board` | real | 3 | 3 | equal |
| a recorded hotkey rebinds an app hotkey | `board` | real | 4 | 4 | equal |

## Generated scenarios

Sequences are drawn with fast-check from the steps the repository lists. A failing sequence is shrunk to the shortest one that still differs.

| Scenario | Subject | Clock | Seed | Sequences asked | Sequences run | Longest | Steps compared | Shrinks | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| random keys and clicks | `board` | real | 20261208 | 25 | 25 | 12 | 182 | 0 | equal |
