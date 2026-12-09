# @danielterwiel/effect-ui-tanstack-hotkeys

TanStack Hotkeys for Effect UI, the UI library that ships in the [`effect`](https://www.npmjs.com/package/effect) package as `effect/ui`: a minimal adapter that is the counterpart of `@tanstack/react-hotkeys` 0.22.0, with a provider and eight calls for keyboard shortcuts, sequences, scopes, app hotkeys and a shortcut recorder, over the framework-neutral [`@tanstack/hotkeys`](https://www.npmjs.com/package/@tanstack/hotkeys) 0.24.0, and with no React at run time.

> **Experimental.** Every export of `effect/ui` and `effect/ui/html` is marked `@stability experimental` in `effect` 4.2.1, and this package is built on them, so it is experimental too: a later `effect` may break it.
>
> It was tested with `effect` 4.2.1 and with no other version, so its peer dependency is exactly `4.2.1`. What you see when you add this package, without `effect@4.2.1` on the same line, to a project that has another `effect` (measured with npm 11.20.0 and bun 1.4.5, with `effect` 4.2.0 in the project):
>
> - npm, when the project's range for `effect` admits 4.2.1 (`^4.2.0`): it installs this package and moves `effect` to 4.2.1.
> - npm, when the project's range excludes 4.2.1 (an exact `4.2.0`): it stops with `ERESOLVE unable to resolve dependency tree` and names `peer effect@"4.2.1" from @danielterwiel/effect-ui-tanstack-hotkeys@0.1.0`. `--force` and `--legacy-peer-deps` install it anyway, against a version it was never run with.
> - bun, with an exact `4.2.0`: it installs this package without a warning and leaves `effect` at 4.2.0. Check the version yourself.

## Install

```sh
npm install @danielterwiel/effect-ui-tanstack-hotkeys effect@4.2.1
```

```sh
bun add @danielterwiel/effect-ui-tanstack-hotkeys effect@4.2.1
```

ESM only. Besides the `effect` peer, a consumer gets one other package: the dependency `@tanstack/hotkeys` 0.24.0, pinned exactly and used unchanged, which has no dependencies of its own. Measured: after the first line above in an empty project, `node_modules` holds 3 packages, this one, `effect` and `@tanstack/hotkeys`.

This package re-exports the 56 names of the core's main entry, and its types, so an app imports from this package alone. The core keeps its registry in singletons, and it is installed once: `@tanstack/hotkeys-devtools` (1.8.1 is the release whose peer is `@tanstack/hotkeys` 0.24.0) and your own code that imports `@tanstack/hotkeys` by name share that one copy with this package's calls. "One copy of the core" below has the measurement.

## Usage

```ts
import { Effect, Layer, Schema } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { HotkeysProvider, UseHotkey, UseHotkeyRecorder } from "@danielterwiel/effect-ui-tanstack-hotkeys"

const Editor = Html.component({ name: "Editor", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, { key: "hotkeys", props: {} }, () =>
      UseHotkey(h, { key: "save", props: { hotkey: "Control+S", callback: () => void (document.title = "Saved") } }, () =>
        UseHotkeyRecorder(h, { key: "recorder", props: { recordBy: "key", onRecord: () => {} } }, (recorder) =>
          h.div.children([
            h.button
              .on("click", () => {
                recorder.startRecording()
                return undefined
              })
              .children(recorder.isRecording ? "Press a shortcut" : "Record a shortcut"),
            h.output.children(recorder.recordedHotkey ?? "None recorded")
          ])
        )
      )
    )
})

const root = document.getElementById("root")
if (root !== null) {
  Effect.runFork(Layer.launch(BrowserHost.mount(Editor, {}, root)))
}
```

This is a whole entry file for a page that has an element with the id `root`. It shows a button "Record a shortcut" and "None recorded"; Control+S sets the page title to "Saved"; after a click the button reads "Press a shortcut", and the next Control+S is recorded and shown as "Mod+S" in place of "None recorded" without running the hotkey. "Mod" is the core's name for the platform's main modifier, which is Control in the test's jsdom; what a Mac shows was not tried.

The block above is tested as it stands: `scripts/readme-example.test.ts`, part of `bun run check`, reads it from this file, compiles it against the declarations the package ships, runs it against the built package imported by its name, presses the keys, clicks the button and reads the page.

A React hook becomes a call in a view: `useX(args)` is `UseX(h, { key, props: args }, (value) => ...)`, where the third argument, `view`, gets what the hook returned (nothing for `useHotkey` and `useHotkeys`). `HotkeysProvider(h, { key, props }, () => ...)` takes its children the same way. A call needs its own `key` when one view makes several. The callback of a hotkey runs outside any event of Effect UI, so it reaches the app the way any outside source does (send to the root, a store).

## Exposed surface

Everything the main entry of `@tanstack/hotkeys` exports is re-exported as it is: 56 values (`defineAppHotkeys`, `getHotkeyManager`, `getKeyStateTracker`, `HotkeyManager`, `HotkeyRecorder`, `detectPlatform`, `resolveModifier`, `normalizeHotkey`, `validateHotkey`, `formatForDisplay`, `findHotkeyConflicts` and the rest) and the types, including the `Register` interface for `declare module "@danielterwiel/effect-ui-tanstack-hotkeys"`. The adapter adds:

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
| types `Call`, `CallOptions`, `Shown`, and the props and result types of each call | types | the hooks' option and result types |

A `target` option takes an element, `document`, `window` or a `{ current }` object, as upstream's ref does.

Not exposed, on purpose: `useHotkeyRegistrations`, `useHotkeyScopesState`, `useHeldKeys`, `useHeldKeyCodes` and `useKeyHold`. The application this adapter was written for does not use them; each is a few lines over the same binding. 11 of upstream's 108 tests are about them; [PARITY.md][parity] names the API for each. The 10 values that only `@tanstack/hotkeys/adapter` exports (`activateHotkeysProviderScope`, `createHotkeyBindings`, `createStore`, `definedOptions`, `getHotkeysProviderScopeKey`, `getServerPlatformSnapshot`, `mergeHotkeysProviderDefaults`, `prepareHotkeyDefinitions`, `subscribePublishedAppHotkeys`, `withDefaults`) are for bindings like this one and are not re-exported.

## Known differences from @tanstack/react-hotkeys

- A hook is a call in a view (see "Usage"), not a function call: `useHotkey` in a function body has no equivalent in Effect UI.
- `view` is the third argument of every call, `HotkeysProvider` included, not a property of the options as in Effect UI's own component call `(h, { props, view })`. The adapters of this family share that call shape, chosen because TypeScript types a later argument after the options. A call with `view` inside the options does not compile.
- Effects of a call run after the render pass that made them, the way React's effects run after commit, but in render order of the calls (parent first) where React runs children before parents. A hotkey set inside a click handler is registered before the next task; a scenario of the comparison in Chromium and a test of this repository cover it. A hotkey of the first view answers a moment after the first paint: in the test of the usage example, a press in the same task as the first paint did nothing and the next, 10 ms later, ran the callback (12 to 17 ms after the paint in three runs, in jsdom).
- No server snapshot of the platform: React's `useFormatForDisplay` warns once when it formats during server rendering and shows `linux` on the server; this adapter shows the detected platform and never warns. Effect UI also sends no state for a `HotkeysProvider` (it does not encode as JSON), so the client builds the tree under it fresh instead of hydrating it. The output is the same. The upstream test `hydrates without a mismatch` fails for this and is listed under "Upstream tests that fail".
- `UseHotkey`, `UseHotkeys` and the others take their arguments as `props`, and a callback in `props` is compared by reference like any prop.

### One copy of the core

`@tanstack/hotkeys` 0.24.0 is a dependency of this package, not a copy inside it as in sibling adapters, because of what a second copy of this core does. It was measured in a project outside the repository with this package built both ways, as it is and with the core bundled into `dist/index.js`, each beside `effect` 4.2.1 and `@tanstack/hotkeys-devtools` 1.8.1 (measured once, by hand, under jsdom; not part of `bun run check`):

1. **Run time.** The core keeps its registry in singletons: `HotkeyManager.getInstance()`, `KeyStateTracker.getInstance()`, and module state for recording and for the published app hotkeys. The devtools call `HotkeyManager.getInstance()` and `KeyStateTracker.getInstance()` of the `@tanstack/hotkeys` they peer on, and npm installs that peer by itself. With the core as a dependency there is one copy: after `UseHotkey` registered `Control+S`, that manager held 1 registration, `findHotkeyConflicts("Control+S")` found 1, and registering `Control+S` again with `conflictBehavior: "error"` threw. With the core inside the package there were two copies: the manager the devtools read held 0 registrations while this package's held 1, `findHotkeyConflicts` found 0, the second registration was accepted without an error, and one keydown ran both callbacks. Nothing warned. A `HotkeyRecorder` of the other copy still kept the hotkey from running while it recorded, in both builds.
2. **Types.** `HotkeyManager`, `KeyStateTracker`, `HotkeyRecorder` and `AppHotkeysStore` have private members, so two copies of their declarations are different types (TS2322 for each of the four, compiled with two copies of the published declarations). `Hotkey`, `AppHotkey`, `HotkeyCallback` and `HotkeyRegistrationView` are accepted across copies.
3. **What follows for you.** Keep one `@tanstack/hotkeys` 0.24.0 in the project. A second version beside it (another library that asks for a different one) is two registries, as described in point 1; `npm ls @tanstack/hotkeys` shows it.

Two more facts about a copy inside: the core's source imports a type from `@tanstack/store`, a package of another repository that upstream's build inlines, and the npm package of the core holds built files only, so carried source could be compared with the upstream repository but not with what npm serves.

## How it was verified

The adapter was checked against `@tanstack/react-hotkeys` 0.22.0 on React 19.2.8, with `effect` 4.2.1 and `@tanstack/hotkeys` 0.24.0, in Chromium 156.0.8078.4, in happy-dom and in jsdom. Every number below was measured in the [repository][repository] and is written by a script there into the report named beside it; none of those files is in the npm package.

| Check | Result | Report | Command | Clock |
| --- | --- | --- | --- | --- |
| Upstream's own tests of the React package: 108 tests in 16 files | 97 run from upstream's files, with only what the files import changed: 1 of them fails and is listed below, 2 are skipped by upstream's own condition, the others pass. 11 need an API that is not exposed. 0 adapted, 0 not applicable, 0 missing. 98.5% of the original lines are unchanged (2,571 of 2,611) | [PARITY.md][parity] | `bun run check` | Real; happy-dom where upstream's `@vitest-environment` line asks for it (10 of the 14 test files), jsdom otherwise |
| Tests written for this package: a hotkey set inside a click, a production mount, and 23 type tests of what `view` and the callbacks receive | 2 and 23: all pass, the type tests against the source and against the built declarations | none | `bun run check` | Real, in jsdom |
| The React original and the adapter side by side in Chromium, each in its own page, compared after the mount and after every step | 10 hand-written scenarios and 25 generated sequences, 228 steps compared, 0 mismatches. An adapter broken on purpose gave 10 mismatches | [ORACLE.md][oracle] | `bun run oracle` | Real |
| Laws with independent models over generated histories, and mutants of the 8 source files against those laws | 8 laws with 8 models, 70 of 70 tests pass. Mutation score 55.2%: of 373 mutants the laws reject 206 and let 167 through | [LAWS.md][laws], [GAPS.md][gaps] | `bun run laws`, `bun run gap` | Real, in jsdom |
| Screenshots of both at the same 4 states, compared pixel by pixel | 4 pairs, worst difference 0.00% | [evidence/SCREENS.md][screens] | `bun run screens` | Real |
| Speed and bundle size of both, medians of 12 runs for each side | first mount (a provider and 100 registered hotkeys) 15.1 ms against 13.5 ms (1.12x, slower); 1,000 key events against 100 hotkeys, mount included, 104.1 ms against 108.5 ms (0.96x); bundle of a minimal page 73,404 bytes gzip against 68,116 (1.08x, larger, the Effect UI runtime included) | [BENCH.md][bench] | `bun run bench` | Real |
| A consumer's install | `node_modules` holds 3 packages: this one, `effect` and `@tanstack/hotkeys` 0.24.0 | none | `npm install <tarball> effect@4.2.1` in an empty project, then the list of `node_modules` | none |
| The usage example of this file | compiles and runs against the built package (see "Usage"). The packed package was also installed with npm into an empty project, beside `effect` 4.2.1, and the example was run there from the README inside the package | none | `bun run check` | Real, in jsdom |

`bun run check` runs 464 tests in all: 461 pass, 1 is the listed failure, 2 are skipped by upstream's own condition.

### Which tests are whose

- `upstream/react-hotkeys/tests/` holds upstream's tests of the React package, byte for byte: 14 test files, and under `skills/` 2 more with the fixtures, solutions, graders and mistakes they import. The files under `test/react-hotkeys/tests/` are the same files with their import lines untouched. `react`, `@testing-library/react` and `../src/...` resolve to `test-support/` (a small hooks shim over the test harness) and `test/react-hotkeys/src/`: a function component that calls a hook runs again inside a call of the adapter per hook. The test environment is happy-dom where upstream's `@vitest-environment` line asks for it, jsdom otherwise; Node 26 needs `--no-experimental-webstorage` for its `localStorage`, set in `vitest.config.ts`.
- The 2 skipped tests are upstream's `it.runIf(submission)` in its two skill tasks: they grade a submission, and none is given.
- The server tests of `useFormatForDisplay` run through a `renderToString` shim that renders into a detached DOM node, because `HtmlServer.renderToHtml` is asynchronous and the test calls `renderToString` synchronously.
- `test/native/` holds this repository's own tests: `rebind.test.ts`, `production.smoke.test.ts` and `view-inference.test-d.ts`. With the parts typed `unknown` the type tests give 36 errors, typed `any` 35. Types that hold the core's hotkey unions (tens of thousands of strings) are compared there with an identity helper of the test's own, because `expectTypeOf(…).toEqualTypeOf` did not finish on them in 40 s.
- `laws/hotkeys.oracle.test.ts` holds the laws (`@tanstack/oracles` 0.0.1).

### What the mutants leave out

`bun run gap` changes the 8 source files in 373 small ways and the laws reject 206 (55.2%). Of the 167 that pass, 139 survive, 18 are in code no law reaches and 10 fail at setup. They are listed in [GAPS.md][gaps]: mostly Schema declarations that Effect UI never reads and setup-error paths in `binding.ts` and the provider. The upstream tests and the comparison in Chromium are not part of this score.

### What is not proven

- No version of `effect` other than 4.2.1 was tried, and no version of `@tanstack/hotkeys` other than 0.24.0.
- Every browser check ran in Chromium only.
- Hydration: the one listed test fails. Server rendering was tried only through the shim described above.
- No second party examined this package.
- The measurements of "One copy of the core" were made once, by hand, and are not repeated by `bun run check`. The devtools panel itself was not run: its files import `HotkeyManager` and `KeyStateTracker` from `@tanstack/hotkeys` and call `getInstance()`, and the measurement made the same calls from the same installed copy. The build with the core inside was this package's source bundled with the published core's built files, not a carried copy of the core's source.
- The times of the bench move with the machine: the run before measured 12.4 ms against 10.9 ms (1.13x) for first mount and 98.4 ms against 99.1 ms for the key events, and a run while the machine was busy 23.2 ms against 19.4 ms (1.20x) and 219.0 ms against 203.0 ms (1.08x).
- The usage example is run in jsdom, not in a browser, with nothing stubbed. Its test presses Control+S until the hotkey answers, so it does not show how soon after the first paint a hotkey works; the figure under "Known differences" is from three runs.

### Running the checks

```sh
git clone https://github.com/danielterwiel/effect-ui-tanstack-hotkeys
cd effect-ui-tanstack-hotkeys
mise trust && mise install
bun install
bun run check
bun run check:browser
```

`bun run check` is typecheck, build, tests and parity; the build comes before the tests, so the test of the usage example runs against a fresh `dist/`. The test step runs every test and passes only when the failing tests are exactly the ones listed in `known-failing.json`; `bun run known-failing --write` rewrites the section "Upstream tests that fail" below from that file. `bun run check:browser` runs the comparison and the screenshots, one after the other, each in Chromium. `dist/` is committed, so a build must leave `git status` clean. [TEMPLATE.md][template] describes every script.

The browser checks serve on `127.0.0.1`: port 4710 the comparison, 4711 the screenshots, 4712 the bench.

## Upstream tests that fail

1 test fails in this port. It runs on every `bun run test` and stays red: nothing is skipped and no test is changed to hide it. `known-failing.json` holds the list, and `bun run check` fails when the list and the run differ. Each entry is a debt, not a pass.

| Test file | Test | Class | Reason |
| --- | --- | --- | --- |
| `test/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › hydrates without a mismatch, then shows the client platform | not-yet-ported | A real difference: the adapter has no server snapshot of the platform, so it never warns once during server rendering, and Effect UI sends no state for a HotkeysProvider (it does not encode as JSON), so the client rebuilds the tree under the provider instead of hydrating it. The output is the same as the original's. |

## Licence and attribution

MIT. [LICENSE](https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/LICENSE), which is in the package, keeps upstream's text and copyright line (Copyright (c) 2026 Tanner Linsley) and adds the adapter's (Copyright (c) 2026 danielterwiel).

The adapter is the counterpart of [`@tanstack/react-hotkeys`](https://github.com/TanStack/hotkeys) 0.22.0 by Tanner Linsley and the TanStack contributors (tag `@tanstack/react-hotkeys@0.22.0`, commit `24f618ff48e83d4dabd039860ee41408326800aa`), over `@tanstack/hotkeys` 0.24.0, the core at the same commit, which is a dependency and not part of this package's files. Nothing of the React package's source is copied: the adapter follows what its hooks do, in 341 lines of its own (types and blank lines erased, `bun run loc`). Upstream's tests are copied into the repository, not into the package. [UPSTREAM.md][upstream] lists what was taken and how to check it. This package is not affiliated with TanStack or its authors, nor endorsed by them.

Generated with Claude Code.

[repository]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys
[parity]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/PARITY.md
[oracle]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/ORACLE.md
[laws]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/LAWS.md
[gaps]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/GAPS.md
[screens]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/evidence/SCREENS.md
[bench]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/BENCH.md
[upstream]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/UPSTREAM.md
[template]: https://github.com/danielterwiel/effect-ui-tanstack-hotkeys/blob/main/TEMPLATE.md
