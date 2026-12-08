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
    HotkeysProvider(h, {
      key: "hotkeys",
      props: { scope: "editor" },
      view: () =>
        UseHotkey(h, {
          key: "save",
          props: { hotkey: "Mod+S", callback: () => save() },
          view: () => h.div.children("editor")
        })
    })
})
```

A React hook becomes a call in a view: `useX(args)` is `UseX(h, { key, props: args, view: (value) => ... })`, where `view` gets what the hook returned (nothing for `useHotkey` and `useHotkeys`). A call needs its own `key` when one view makes several. The callback of a hotkey runs outside any event of Effect UI, so it reaches the app the way any outside source does (send to the root, a store).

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

3 tests fail in this port. They run on every `bun run test` and stay red: nothing is skipped and no test is changed to hide it. `known-failing.json` holds the list, and `bun run check` fails when the list and the run differ. Each entry is a debt, not a pass.

| Test file | Test | Class | Reason |
| --- | --- | --- | --- |
| `test/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › server renders with the provider platform mac | no-equivalent-in-effect-ui | The port is a client-side binding and the test renders the React element with react-dom/server, which has no counterpart in the test shim; a server snapshot of the platform is not part of the Effect UI binding. |
| `test/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › server renders with the provider platform windows | no-equivalent-in-effect-ui | The port is a client-side binding and the test renders the React element with react-dom/server, which has no counterpart in the test shim; a server snapshot of the platform is not part of the Effect UI binding. |
| `test/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › hydrates without a mismatch, then shows the client platform | not-yet-ported | The test needs a server render of the hook, a one-time warning from the server platform snapshot and a hydrating render with onRecoverableError, none of which the binding or the test shim provides yet. |

## Known differences

- A hook is a call in a view (see "Install"), not a function call: `useHotkey` in a function body has no equivalent in Effect UI.
- Effects of a call run after the render pass that made them, the way React's effects run after commit, but in render order of the calls (parent first) where React runs children before parents. No upstream test or oracle scenario depends on it.
- `UseHotkey`, `UseHotkeys` and the others take their arguments as `props`, and a callback in `props` is compared by reference like any prop.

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

REPLACE: remove a row whose gate this repository does not have, and say why under "What is missing".

## Development

```sh
mise trust && mise install
bun install
bun run check
```

`bun run check` is typecheck, tests, parity and build. The test step runs every test and passes only when the failing tests are exactly the ones listed in `known-failing.json`; `bun run known-failing --write` rewrites the section "Upstream tests that fail" above from that file. `dist/` is committed, so a build must leave `git status` clean. [TEMPLATE.md](TEMPLATE.md) describes every script.

## Licence

REPLACE: the upstream licence name. [LICENSE](LICENSE) keeps the upstream text and copyright line and adds the port's. REPLACE for Apache-2.0: say here that the files were changed, and keep `NOTICE`.

## Measured (this run, `effect` 4.2.1, Chromium 156.0.8078.4)

- Gate 1: 108 upstream tests: 96 ported, 12 `not-exposed`, 0 adapted, 0 not-applicable; 3 failing and listed (server rendering of `useFormatForDisplay`). 99.7 % of lines unchanged from upstream.
- Gate 2: 9 hand-written scenarios and 25 generated sequences, 225 steps compared, 0 mismatches. A deliberately broken port gave 10 mismatches.
- Gate 3: 4 laws, 4 models, 162 of 319 mutants killed (50.8 %). Many survivors are Schema declarations that Effect UI never reads, and code that no law reaches yet (`UseAppHotkeyList` status, the provider's `customHotkeys` and `platform` paths, hint and recorder are covered only by upstream tests and the oracle).
- Gate 4: 4 screenshot pairs, worst difference 0.00 %.
- Gate 5: first mount (provider and 100 registered hotkeys) 12.4 ms for the port against 10.9 ms for React (1.13x slower); 1,000 key events against 100 hotkeys, mount included, 98.4 ms against 99.1 ms; gzip of a minimal consumer 73.4 kB against 68.1 kB (1.08x larger, the Effect UI runtime included).
