# effect-ui-tanstack-hotkeys

The Effect UI counterpart of `@tanstack/react-hotkeys` 0.22.0: a minimal adapter over the framework-neutral `@tanstack/hotkeys` 0.24.0, for Effect UI applications that use TanStack Hotkeys.

| | |
| --- | --- |
| Derived from | `@tanstack/react-hotkeys` 0.22.0 (tag and commit in [UPSTREAM.md](UPSTREAM.md)) |
| Kind | **minimal adapter** (341 lines by `bun run loc`, binding the framework-neutral core `@tanstack/hotkeys`) |
| Tests | **upstream's own tests**, copied byte-identical into `upstream/` and ported into `test/`. Only what the test files import changes (see "How the tests run"). |
| Runs on | `effect` 4.2.1 (peer dependency). No React at run time. |

Commits end with the line `Generated with Claude Code`.

## Install

Nothing is published to npm. Install from the repository URL at a commit:

```sh
bun add github:danielterwiel/effect-ui-tanstack-hotkeys#<commit>
```

```ts
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { HotkeysProvider, UseHotkey } from "effect-ui-tanstack-hotkeys"

const Editor = Html.component({ name: "Editor", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, { key: "hotkeys", props: { scope: "editor" } }, () =>
      UseHotkey(h, { key: "save", props: { hotkey: "Mod+S", callback: () => save() } }, () => h.div.children("editor")))
})
```

A React hook becomes a call in a view: `useX(args)` is `UseX(h, { key, props: args }, (value) => ...)`, where the third argument, `view`, gets what the hook returned (nothing for `useHotkey` and `useHotkeys`). `HotkeysProvider(h, { key, props }, () => ...)` takes its children the same way. A call needs its own `key` when one view makes several. The callback of a hotkey runs outside any event of Effect UI, so it reaches the app the way any outside source does (send to the root, a store).

## Exposed surface

Everything `@tanstack/hotkeys` exports is re-exported as it is (`defineAppHotkeys`, `getHotkeyManager`, `getKeyStateTracker`, `HotkeyManager`, `AppHotkeysStore`, `detectPlatform`, `resolveModifier`, `normalizeHotkey`, `validateHotkey`, `formatForDisplay`, and the types, including the `Register` interface for `declare module "effect-ui-tanstack-hotkeys"`). The binding adds:

| Export | What it is | Upstream counterpart |
| --- | --- | --- |
| `HotkeysProvider` | headless provider: `scope`, `exclusive`, `enabled`, `appHotkeys`, `customHotkeys`, `onCustomHotkeysChange`, `defaultOptions`; nested providers inherit and merge | `HotkeysProvider` |
| `UseHotkey` | registers one chord, sequence or app hotkey | `useHotkey` |
| `UseHotkeys` | registers a list | `useHotkeys` |
| `UseAppHotkeys` | the effective app hotkeys by id | `useAppHotkeys` |
| `UseAppHotkeyList` | every app hotkey with its live status | `useAppHotkeyList` |
| `UseCustomHotkeys` | custom hotkeys and `setCustomHotkey`, `resetCustomHotkey`, `resetCustomHotkeys`, `findConflicts` | `useCustomHotkeys` |
| `UseFormatForDisplay` | `formatForDisplay` with the provider's platform | `useFormatForDisplay` |
| `UseHotkeyHint` | whether held modifiers reveal a shortcut | `useHotkeyHint` |
| `UseHotkeyRecorder` | the recorder's state and actions | `useHotkeyRecorder` |

A `target` option takes an element, `document`, `window` or a `{ current }` object, as upstream's ref does.

## What is missing

- Not exposed, because the client does not use them: `useHotkeyRegistrations`, `useHotkeyScopesState`, `useHeldKeys`, `useHeldKeyCodes`, `useKeyHold`. Their upstream tests (`stores`, `useKeyHold`, `useHotkeyRegistrations`, and one test of the skill graders that builds a cheat sheet from registrations) are `not-exposed` in [PARITY.md](PARITY.md). Each is a few lines over the same binding.
- Server rendering and hydration of `useFormatForDisplay` (3 tests, listed below).
- The proofs of Gate 3 to 5 are in the reports named under "Proof".

## Upstream tests that fail

1 test fails in this port. It runs on every `bun run test` and stays red: nothing is skipped and no test is changed to hide it. `known-failing.json` holds the list, and `bun run check` fails when the list and the run differ. Each entry is a debt, not a pass.

| Test file | Test | Class | Reason |
| --- | --- | --- | --- |
| `test/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › hydrates without a mismatch, then shows the client platform | not-yet-ported | A real difference: the adapter has no server snapshot of the platform, so it never warns once during server rendering, and Effect UI sends no state for a HotkeysProvider (it does not encode as JSON), so the client rebuilds the tree under the provider instead of hydrating it. The output is the same as the original's. |

## Known differences

- A hook is a call in a view (see "Install"), not a function call: `useHotkey` in a function body has no equivalent in Effect UI.
- Effects of a call run after the render pass that made them, the way React's effects run after commit, but in render order of the calls (parent first) where React runs children before parents. A hotkey set inside a click handler is registered before the next task; an oracle scenario and a native test cover it.
- No server snapshot of the platform: React's `useFormatForDisplay` warns once when it formats during server rendering and shows `linux` on the server; this adapter shows the detected platform and never warns. Effect UI also sends no state for a `HotkeysProvider` (it does not encode as JSON), so the client builds the tree under it fresh instead of hydrating it. The output is the same. The upstream test `hydrates without a mismatch` is listed above for this.
- The server tests of `useFormatForDisplay` run through a `renderToString` shim that renders into a detached DOM node, because `HtmlServer.renderToHtml` is asynchronous and the test calls `renderToString` synchronously.
- `UseHotkey`, `UseHotkeys` and the others take their arguments as `props`, and a callback in `props` is compared by reference like any prop.
- `view` is the third argument of every call, `HotkeysProvider` included, not a property of the options as in Effect UI's own component call `(h, { props, view })`. The adapters of this family share that call shape, chosen because TypeScript types a later argument after the options. A call with `view` inside the options does not compile. `test/native/view-inference.test-d.ts` (23 type tests, compiled against the source and against the built declarations) pins what `view` receives from each call, also when the props or the view come from a generic helper.

## How the tests run

The files under `test/react-hotkeys/tests/` are upstream's, with their import lines untouched. `react`, `@testing-library/react` and `../src/...` resolve to `test-support/` (a small hooks shim over the test harness, the same approach as the query adapter) and `test/react-hotkeys/src/`. A function component that calls a hook runs again inside a call of the port per hook. The test environment is happy-dom, as upstream's `@vitest-environment` lines ask; Node 26 needs `--no-experimental-webstorage` for its `localStorage`, set in `vitest.config.ts`.

## Proof

Every number below is written by a script in this repository; the command is in the report it names.

| Gate | Report | Command |
| --- | --- | --- |
| 1. Upstream tests, same premise | [PARITY.md](PARITY.md) | `bun run check` |
| 2. The React original as the oracle, in Chromium | [ORACLE.md](ORACLE.md) | `bun run oracle` |
| 3. Laws, models, mutants | [LAWS.md](LAWS.md), [GAPS.md](GAPS.md) | `bun run laws`, `bun run gap` |
| 4. Screenshots of both, same states | [evidence/SCREENS.md](evidence/SCREENS.md) | `bun run screens` |
| 5. Performance | [BENCH.md](BENCH.md) | `bun run bench` |

## Development

```sh
mise trust && mise install
bun install
bun run check
```

`bun run check` is typecheck, tests, parity and build. The test step runs every test and passes only when the failing tests are exactly the ones listed in `known-failing.json`; `bun run known-failing --write` rewrites the section "Upstream tests that fail" above from that file. `dist/` is committed, so a build must leave `git status` clean. [TEMPLATE.md](TEMPLATE.md) describes every script.

## Licence

MIT, as upstream. [LICENSE](LICENSE) keeps the upstream text and copyright line and adds the port's.

## Measured (this run, `effect` 4.2.1, Chromium 156.0.8078.4)

- Gate 1: 108 upstream tests: 96 ported, 12 `not-exposed`, 0 adapted, 0 not-applicable; 1 failing and listed (hydration of `useFormatForDisplay`). 99.7 % of lines unchanged from upstream.
- Gate 2: 10 hand-written scenarios and 25 generated sequences, 228 steps compared, 0 mismatches. A deliberately broken port gave 10 mismatches.
- Gate 3: 8 laws, 8 models (12 of 12 runs pass), 202 of 369 mutants killed (54.7 %) over all 8 source files. Survivors are mostly Schema declarations that Effect UI never reads and setup-error paths in `binding.ts` and the provider.
- Gate 4: 4 screenshot pairs, worst difference 0.00 %.
- Gate 5: first mount (provider and 100 registered hotkeys) 12.4 ms for the port against 10.9 ms for React (1.13x slower); 1,000 key events against 100 hotkeys, mount included, 98.4 ms against 99.1 ms; gzip of a minimal consumer 73.4 kB against 68.1 kB (1.08x larger, the Effect UI runtime included).
