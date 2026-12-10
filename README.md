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

This package re-exports the 56 names of the core's main entry, and its types, so an app imports from this package alone. The core keeps its registry in singletons, so a project must hold one copy of it. If your own code imports `@tanstack/hotkeys` by name, or you use its devtools, install exactly the versions that go with this package:

```sh
npm install @tanstack/hotkeys@0.24.0
```

```sh
npm install @tanstack/hotkeys-devtools@1.8.1
```

Without a version these two names install a second copy of the core, and nothing warns. Measured on 2026-12-10 with npm, and with bun for the first: `@tanstack/hotkeys` gave 0.47.0 at the root beside this package's 0.24.0, and `@tanstack/hotkeys-devtools` gave 1.14.5 with the core 0.47.0, again beside 0.24.0. With the exact versions there was one copy, 0.24.0, shared by all. "One copy of the core" below says what a second copy does; `npm ls @tanstack/hotkeys` shows whether there is one.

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
- The calls of an update register together once its flush is done: the view is in the document, its mounts have run and the calls that leave have let go of their hotkeys, as with React's effects. So the hotkeys of a page answer when its mount returns (two exceptions are below), and two screens that share a hotkey swap without a conflict. The order among the calls is that of the render (parent first), where React runs children before parents. After a plain `root.render`, without `flushSync`, the original registers later than this adapter: it missed keys pressed at once after the mount. One case is a microtask later than the flush: a page that has its own `Renderer.onFlush` callbacks and gets a hotkey in an update. The browser still gets no event in between (`test/native/early-window.test.ts`, `test/native/update-order.test.ts`).
- A second root that is mounted while an update of another root has drawn a new hotkey but is not finished, all in one task, gets its hotkeys a microtask after its mount returns; React's `flushSync` mount has them at once.
- A root that is mounted from inside a view of another root, in an update in which a call of that other root leaves, can register before the leaving call has let go: with `conflictBehavior: "error"` and the same hotkey it draws its `fallback`. Mounted from a `Mount` of that view it registers as it should.
- Two components at different depths that each get a hotkey in the same update register by depth (shallow first), not by their place in the page. With `"replace"` and one hotkey the deeper one wins, where in React the last one in the page does.
- Content that a component receives in a slot and places under its own `HotkeysProvider` does not see that provider: Effect UI looks it up where the content was written, React where it is placed.
- When one hotkey of a `UseHotkeys` list cannot be registered, the ones before it in the list are released too. In the original they stay registered and keep running their callbacks after the fallback is drawn (seen in Chromium).
- No server snapshot of the platform: React's `useFormatForDisplay` warns once when it formats during server rendering and shows `linux` on the server; this adapter shows the detected platform and never warns. Effect UI also sends no state for a `HotkeysProvider` (it does not encode as JSON), so the client builds the tree under it fresh instead of hydrating it. The output is the same. The upstream test `hydrates without a mismatch` fails for this and is listed under "Upstream tests that fail".
- `UseHotkey`, `UseHotkeys` and the others take their arguments as `props`, and a callback in `props` is compared by reference like any prop.

### When a view throws or a hotkey cannot be registered

What the options `fallback` and `onFailure` do when the view of a call throws (`test/native/failure.test.ts`), and when its registration does, for instance with `conflictBehavior: "error"` and a hotkey that is taken (`test/native/update-order.test.ts`):

| Options | One of the eight calls | `HotkeysProvider` |
| --- | --- | --- |
| neither | the error goes to the component that made the call; with nothing to catch it the whole root is left empty | the provider's own place is left empty, the rest of the page stays |
| `fallback: (failure) => …` | its view is drawn in the call's place, the rest of the page stays | the same |
| `onFailure: (failure) => message` | the owner gets the message once, the call's place is left empty, the rest of the page stays | the same |
| both | the fallback is drawn and the owner gets the message once | the same |

In every case Effect UI logs the failure, and a hotkey of the failed call is off. The failure stays with the call that caused it: of two siblings with one hotkey and `"error"` the first one works and the second one draws its fallback, and a call whose view throws in its first render does not hold up the hotkeys of the others. Where nothing catches the failure, the root is emptied a microtask later, where React throws out of `flushSync`.

### One copy of the core

`@tanstack/hotkeys` 0.24.0 is a dependency of this package, not a copy inside it as in sibling adapters, because of what a second copy of this core does. It was measured in a project outside the repository with this package built both ways, as it is and with the core bundled into `dist/index.js`, each beside `effect` 4.2.1 and `@tanstack/hotkeys-devtools` 1.8.1 (measured once, by hand, under jsdom; not part of `bun run check`):

1. **Run time.** The core keeps its registry in singletons: `HotkeyManager.getInstance()`, `KeyStateTracker.getInstance()`, and module state for recording and for the published app hotkeys. The devtools call `HotkeyManager.getInstance()` and `KeyStateTracker.getInstance()` of the `@tanstack/hotkeys` they peer on, and npm installs that peer by itself. With the core as a dependency there is one copy: after `UseHotkey` registered `Control+S`, that manager held 1 registration, `findHotkeyConflicts("Control+S")` found 1, and registering `Control+S` again with `conflictBehavior: "error"` threw. With the core inside the package there were two copies: the manager the devtools read held 0 registrations while this package's held 1, `findHotkeyConflicts` found 0, the second registration was accepted without an error, and one keydown ran both callbacks. Nothing warned. A `HotkeyRecorder` of the other copy still kept the hotkey from running while it recorded, in both builds.
2. **Types.** `HotkeyManager`, `KeyStateTracker`, `HotkeyRecorder` and `AppHotkeysStore` have private members, so two copies of their declarations are different types (TS2322 for each of the four, compiled with two copies of the published declarations). `Hotkey`, `AppHotkey`, `HotkeyCallback` and `HotkeyRegistrationView` are accepted across copies.
3. **What follows for you.** Keep one `@tanstack/hotkeys` 0.24.0 in the project. A second version beside it (a bare `npm install @tanstack/hotkeys`, or another library that asks for a different one) is two registries, as described in point 1: measured with 0.47.0 beside 0.24.0, the manager of the consumer's import held 0 registrations while this package's held 1, `conflictBehavior: "error"` did not throw, and one keydown ran both callbacks. `npm ls @tanstack/hotkeys` shows it.

Two more facts about a copy inside: the core's source imports a type from `@tanstack/store`, a package of another repository that upstream's build inlines, and the npm package of the core holds built files only, so carried source could be compared with the upstream repository but not with what npm serves.

## How it was verified

The adapter was checked against `@tanstack/react-hotkeys` 0.22.0 on React 19.2.8, with `effect` 4.2.1 and `@tanstack/hotkeys` 0.24.0, in Chromium 156.0.8078.4, in happy-dom and in jsdom. Every number below was measured in the [repository][repository] and is written by a script there into the report named beside it; none of those files is in the npm package.

| Check | Result | Report | Command | Clock |
| --- | --- | --- | --- | --- |
| Upstream's own tests of the React package: 108 tests in 16 files | 97 run from upstream's files, with only what the files import changed: 1 of them fails and is listed below, 2 are skipped by upstream's own condition, the others pass. 11 need an API that is not exposed. 0 adapted, 0 not applicable, 0 missing. 98.5% of the original lines are unchanged (2,571 of 2,611) | [PARITY.md][parity] | `bun run check` | Real; happy-dom where upstream's `@vitest-environment` line asks for it (10 of the 14 test files), jsdom otherwise |
| Tests written for this package: a hotkey set inside a click, a production mount, keys pressed at every moment between the mount and the first tasks after it (19), views that throw (10), a target that the view fills, the order of release and registration in an update and what a failed registration does (40), a call node placed twice (8), and 23 type tests of what `view` and the callbacks receive | 80 and 23: all pass, the type tests against the source and against the built declarations | none | `bun run check` | Real, in jsdom |
| The React original and the adapter side by side in Chromium, each in its own page, compared after the mount and after every step | 30 hand-written scenarios and 25 generated sequences, 352 steps compared, 0 mismatches. The two newest gave 2 mismatches before the fix they were written for, and an adapter broken on purpose gave 10 in an earlier run | [ORACLE.md][oracle] | `bun run oracle` | Real |
| Laws with independent models over generated histories, and mutants of the 8 source files against those laws | 8 laws with 8 models, 70 of 70 tests pass. Mutation score 59.3%: of 428 mutants the laws reject 254 and let 174 through | [LAWS.md][laws], [GAPS.md][gaps] | `bun run laws`, `bun run gap` | Real, in jsdom |
| Screenshots of both at the same 4 states, compared pixel by pixel | 4 pairs, worst difference 0.00% | [evidence/SCREENS.md][screens] | `bun run screens` | Real |
| Speed and bundle size of both, medians of 12 runs for each side | first mount (a provider and 100 registered hotkeys) 11.8 ms against 10.1 ms (1.17x, slower); 1,000 key events against 100 hotkeys, mount included, 93.8 ms against 92.5 ms (1.01x, slower); bundle of a minimal page 74,004 bytes gzip against 68,116 (1.09x, larger, the Effect UI runtime included) | [BENCH.md][bench] | `bun run bench` | Real |
| A consumer's install | `node_modules` holds 3 packages: this one, `effect` and `@tanstack/hotkeys` 0.24.0 | none | `npm install <tarball> effect@4.2.1` in an empty project, then the list of `node_modules` | none |
| The usage example of this file | compiles and runs against the built package (see "Usage"). The packed package was also installed with npm into an empty project, beside `effect` 4.2.1, and the example was run there from the README inside the package | none | `bun run check` | Real, in jsdom |

`bun run check` runs 542 tests in all: 539 pass, 1 is the listed failure, 2 are skipped by upstream's own condition.

### Which tests are whose

- `upstream/react-hotkeys/tests/` holds upstream's tests of the React package, byte for byte: 14 test files, and under `skills/` 2 more with the fixtures, solutions, graders and mistakes they import. The files under `test/react-hotkeys/tests/` are the same files with their import lines untouched. `react`, `@testing-library/react` and `../src/...` resolve to `test-support/` (a small hooks shim over the test harness) and `test/react-hotkeys/src/`: a function component that calls a hook runs again inside a call of the adapter per hook. The test environment is happy-dom where upstream's `@vitest-environment` line asks for it, jsdom otherwise; Node 26 needs `--no-experimental-webstorage` for its `localStorage`, set in `vitest.config.ts`.
- The 2 skipped tests are upstream's `it.runIf(submission)` in its two skill tasks: they grade a submission, and none is given.
- The server tests of `useFormatForDisplay` run through a `renderToString` shim that renders into a detached DOM node, because `HtmlServer.renderToHtml` is asynchronous and the test calls `renderToString` synchronously.
- `test/native/` holds this repository's own tests: `rebind.test.ts`, `early-window.test.ts`, `update-order.test.ts`, `failure.test.ts`, `target.test.ts`, `production.smoke.test.ts` and `view-inference.test-d.ts`. With the parts typed `unknown` the type tests give 36 errors, typed `any` 35. Types that hold the core's hotkey unions (tens of thousands of strings) are compared there with an identity helper of the test's own, because `expectTypeOf(…).toEqualTypeOf` did not finish on them in 40 s.
- `laws/hotkeys.oracle.test.ts` holds the laws (`@tanstack/oracles` 0.0.1).

### What the mutants leave out

`bun run gap` changes the 8 source files in 428 small ways and the laws reject 254 (59.3%). Of the 174 that pass, 136 survive, 27 are in code no law reaches and 11 fail at setup. They are listed in [GAPS.md][gaps]: mostly Schema declarations that Effect UI never reads and setup-error paths in `binding.ts` and the provider. The upstream tests, `test/native/` and the comparison in Chromium are not part of this score; the order of release and registration, the failure of a registration, a node placed twice and the line that lets `onFailure` work alone are covered by `test/native/`, not by the laws.

### What independent reviews found

The package was reviewed three times from a fresh clone, with scenarios of the review's own against both implementations in Chromium. The findings are fixed, except three of the last review that are listed. The first review:

- `onFailure` without a `fallback` was accepted by the types of the eight calls and never called. It is called now ("When a view throws").
- This file said the core is installed once. That holds for the exact versions only; "Install" gives them and says what the bare names install.
- A hotkey was registered one task after the mount (0.8 ms in Chromium), so a press before that did nothing and a sequence that began there did not complete.

A second review ran scenarios against the original, the code before that last fix and the code after it. The fix had moved the registration into the render pass, and that was too early:

- A call that took the place of another one with the same hotkey registered before the old one was released: a false warning by default, an empty page with `conflictBehavior: "error"`.
- A registration that threw emptied the page in place of drawing the call's `fallback`.
- A call whose view threw in its first render delayed the hotkeys of the calls after it by a task.

The calls now register when the flush is done. The second review's scenarios were run again in Chromium after that: 21 of them have a React side and 19 of those end as React does. The other two: a page with no fallback ends equally empty, and only React also reports an uncaught error; a target whose getter throws makes React's development build throw by itself, so there is nothing to compare. Most of these scenarios are now in `test/native/update-order.test.ts` and in the comparison (`oracle/cases.ts`).

A third review checked that version, with 400 generated sequences of updates among its scenarios, and found one more fault: a call node that a view places twice (one node in two slots, for example) drew the content of its last place in both, so a click on the first recorder showed up in the second. Each place now keeps its own content (`test/native/placed-twice.test.ts`, and two scenarios in `oracle/cases.ts`). Its three recorder scenarios were run again in Chromium and end as React does. Its other findings are the second root, the root mounted inside a view and the order by depth, listed under "Known differences".

### What is not proven

- No version of `effect` other than 4.2.1 was tried, and no version of `@tanstack/hotkeys` other than 0.24.0.
- Every browser check ran in Chromium only.
- Hydration: the one listed test fails. Server rendering was tried only through the shim described above.
- The measurements of "One copy of the core" were made once, by hand, and are not repeated by `bun run check`. The devtools panel itself was not run: its files import `HotkeyManager` and `KeyStateTracker` from `@tanstack/hotkeys` and call `getInstance()`, and the measurement made the same calls from the same installed copy. The build with the core inside was this package's source bundled with the published core's built files, not a carried copy of the core's source.
- The times of the bench move with the machine, which was busy. The version before the last fix gave 12.9 ms against 10.8 ms (1.19x) and 13.0 ms against 10.9 ms (1.18x) for first mount in two rounds; the round in the table is of this version. An earlier version, which registered a task after the mount and missed keys pressed before that, gave 1.12x and 1.13x in the same rounds. In a profile the difference is in the core's own comparison of the 100 hotkeys with each other, which takes about a millisecond longer inside the task of the mount than in a task of its own; why was not established. For the key events the two rounds gave 1.01x and 1.00x.
- The usage example is run in jsdom, not in a browser, with nothing stubbed. Its test presses Control+S until the hotkey answers, so it does not show how soon a hotkey works; `test/native/early-window.test.ts` does.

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

The adapter is the counterpart of [`@tanstack/react-hotkeys`](https://github.com/TanStack/hotkeys) 0.22.0 by Tanner Linsley and the TanStack contributors (tag `@tanstack/react-hotkeys@0.22.0`, commit `24f618ff48e83d4dabd039860ee41408326800aa`), over `@tanstack/hotkeys` 0.24.0, the core at the same commit, which is a dependency and not part of this package's files. Nothing of the React package's source is copied: the adapter follows what its hooks do, in 395 lines of its own (types and blank lines erased, `bun run loc`). Upstream's tests are copied into the repository, not into the package. [UPSTREAM.md][upstream] lists what was taken and how to check it. This package is not affiliated with TanStack or its authors, nor endorsed by them.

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
