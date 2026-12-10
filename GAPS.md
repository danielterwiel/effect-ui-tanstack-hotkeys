# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 8, models 8, mutants 254/428 = 59.3%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/binding.ts`, `src/HotkeysProvider.ts`, `src/useHotkeys.ts`, `src/useHotkey.ts`, `src/useAppHotkeys.ts`, `src/useFormatForDisplay.ts`, `src/useHotkeyHint.ts`, `src/useHotkeyRecorder.ts` |
| Mutants | 428 |
| Killed by a law | 254 |
| Gaps | 174 |
| Score | 59.3% |
| Gaps: setup-error | 11 |
| Gaps: survived | 136 |
| Gaps: unreached | 27 |

## Baseline

| Oracle file | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| `laws/hotkeys.oracle.test.ts` | 70 | 0 | 0 |

## Gaps

| Mutant | Where | Class | Change | Detail |
| --- | --- | --- | --- | --- |
| `binding.ts:M1` | `src/binding.ts:8` in `anyOf` | setup-error | `Schema.declare((_input: unknown): _input is A => true)` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `binding.ts:M2` | `src/binding.ts:8` in `anyOf` | unreached | `true` to `false` (bool-flip) |  |
| `binding.ts:M3` | `src/binding.ts:11` in `byReference` | survived | `typeof value === "object" && value !== null` to `true` (if-true) |  |
| `binding.ts:M4` | `src/binding.ts:11` in `byReference` | survived | `typeof value === "object" && value !== null` to `false` (if-false) |  |
| `binding.ts:M5` | `src/binding.ts:11` in `byReference` | survived | `&&` to `\|\|` (binary-swap) |  |
| `binding.ts:M6` | `src/binding.ts:11` in `byReference` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M7` | `src/binding.ts:11` in `byReference` | survived | `!==` to `===` (binary-swap) |  |
| `binding.ts:M8` | `src/binding.ts:11` in `byReference` | survived | `Equal.byReferenceUnsafe(value)` to `;` (delete-call) |  |
| `binding.ts:M10` | `src/binding.ts:16` in `rethrow` | unreached | `Cause.squash(failure.cause)` to `undefined` (value-undefined) |  |
| `binding.ts:M12` | `src/binding.ts:37` in `sameAll` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M13` | `src/binding.ts:37` in `sameAll` | survived | `a.every((value, index) => Object.is(value, b[index]))` to `undefined` (value-undefined) |  |
| `binding.ts:M14` | `src/binding.ts:37` in `sameAll` | survived | `Object.is(value, b[index])` to `undefined` (value-undefined) |  |
| `binding.ts:M19` | `src/binding.ts:40` in `isDue` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M21` | `src/binding.ts:40` in `isDue` | survived | `sameAll(slot.deps, deps)` to `undefined` (value-undefined) |  |
| `binding.ts:M26` | `src/binding.ts:69` in `Cell.check` | survived | `Object.is(state, watch.state)` to `false` (if-false) |  |
| `binding.ts:M27` | `src/binding.ts:69` in `Cell.check` | survived | `Object.is(state, watch.state)` to `undefined` (value-undefined) |  |
| `binding.ts:M28` | `src/binding.ts:71` in `Cell.check` | survived | `!Object.is(watch.select(state), watch.seen)` to `true` (if-true) |  |
| `binding.ts:M31` | `src/binding.ts:71` in `Cell.check` | survived | `Object.is(watch.select(state), watch.seen)` to `undefined` (value-undefined) |  |
| `binding.ts:M32` | `src/binding.ts:71` in `Cell.check` | survived | `watch.select(state)` to `undefined` (value-undefined) |  |
| `binding.ts:M34` | `src/binding.ts:72` in `Cell.check` | survived | `?.` to `.` (optional-chain) |  |
| `binding.ts:M40` | `src/binding.ts:86` in `Cell.select` | survived | `state` to `(nothing)` (field-drop) |  |
| `binding.ts:M41` | `src/binding.ts:86` in `Cell.select` | survived | `seen` to `(nothing)` (field-drop) |  |
| `binding.ts:M45` | `src/binding.ts:91` in `Cell.effect` | survived | `deps` to `(nothing)` (field-drop) |  |
| `binding.ts:M46` | `src/binding.ts:95` in `Cell.release` | survived | `this.watches.map((watch) => watch.store)` to `undefined` (value-undefined) |  |
| `binding.ts:M47` | `src/binding.ts:97` in `Cell.release` | survived | `!stores.has(store)` to `true` (if-true) |  |
| `binding.ts:M48` | `src/binding.ts:97` in `Cell.release` | survived | `!stores.has(store)` to `false` (if-false) |  |
| `binding.ts:M49` | `src/binding.ts:97` in `Cell.release` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M50` | `src/binding.ts:97` in `Cell.release` | survived | `stores.has(store)` to `undefined` (value-undefined) |  |
| `binding.ts:M51` | `src/binding.ts:98` in `Cell.release` | unreached | `off()` to `;` (delete-call) |  |
| `binding.ts:M52` | `src/binding.ts:99` in `Cell.release` | unreached | `this.subscribed.delete(store)` to `;` (delete-call) |  |
| `binding.ts:M58` | `src/binding.ts:109` in `Cell.register` | survived | `!this.subscribed.has(store)` to `true` (if-true) |  |
| `binding.ts:M61` | `src/binding.ts:109` in `Cell.register` | survived | `this.subscribed.has(store)` to `undefined` (value-undefined) |  |
| `binding.ts:M64` | `src/binding.ts:112` in `Cell.register` | survived | `isDue(this.slots[index], work)` to `true` (if-true) |  |
| `binding.ts:M67` | `src/binding.ts:112` in `Cell.register` | survived | `deps: work.deps` to `(nothing)` (field-drop) |  |
| `binding.ts:M70` | `src/binding.ts:114` in `Cell.register` | survived | `this.check()` to `;` (delete-call) |  |
| `binding.ts:M76` | `src/binding.ts:127` in `Cell.close` | survived | `asking?.cell === this` to `true` (if-true) |  |
| `binding.ts:M77` | `src/binding.ts:127` in `Cell.close` | survived | `asking?.cell === this` to `false` (if-false) |  |
| `binding.ts:M78` | `src/binding.ts:127` in `Cell.close` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M79` | `src/binding.ts:127` in `Cell.close` | survived | `?.` to `.` (optional-chain) |  |
| `binding.ts:M80` | `src/binding.ts:127` in `Cell.close` | unreached | `stopAsking()` to `;` (delete-call) |  |
| `binding.ts:M82` | `src/binding.ts:128` in `Cell.close` | survived | `off()` to `;` (delete-call) |  |
| `binding.ts:M83` | `src/binding.ts:129` in `Cell.close` | survived | `this.subscribed.clear()` to `;` (delete-call) |  |
| `binding.ts:M87` | `src/binding.ts:136` in `guarded` | survived | `cell.place === undefined` to `false` (if-false) |  |
| `binding.ts:M90` | `src/binding.ts:140` in `guarded` | unreached | `cell.place?.fail(Cause.die(error))` to `;` (delete-call) |  |
| `binding.ts:M91` | `src/binding.ts:140` in `guarded` | unreached | `?.` to `.` (optional-chain) |  |
| `binding.ts:M92` | `src/binding.ts:140` in `guarded` | unreached | `Cause.die(error)` to `undefined` (value-undefined) |  |
| `binding.ts:M96` | `src/binding.ts:146` in `commit` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M100` | `src/binding.ts:155` in `stopAsking` | survived | `asked?.stop()` to `;` (delete-call) |  |
| `binding.ts:M101` | `src/binding.ts:155` in `stopAsking` | setup-error | `?.` to `.` (optional-chain) | Cannot read properties of undefined |
| `binding.ts:M102` | `src/binding.ts:159` in `commitAsked` | survived | `stopAsking()` to `;` (delete-call) |  |
| `binding.ts:M104` | `src/binding.ts:164` in `settle` | survived | `enqueued !== enqueues` to `true` (if-true) |  |
| `binding.ts:M105` | `src/binding.ts:164` in `settle` | survived | `enqueued !== enqueues` to `false` (if-false) |  |
| `binding.ts:M106` | `src/binding.ts:164` in `settle` | survived | `!==` to `===` (binary-swap) |  |
| `binding.ts:M107` | `src/binding.ts:165` in `settle` | survived | `commitAsked()` to `;` (delete-call) |  |
| `binding.ts:M108` | `src/binding.ts:167` in `settle` | unreached | `false` to `true` (bool-flip) |  |
| `binding.ts:M109` | `src/binding.ts:168` in `settle` | unreached | `true` to `false` (bool-flip) |  |
| `binding.ts:M110` | `src/binding.ts:174` in `enqueue` | survived | `!cell.queued` to `true` (if-true) |  |
| `binding.ts:M113` | `src/binding.ts:175` in `enqueue` | survived | `true` to `false` (bool-flip) |  |
| `binding.ts:M115` | `src/binding.ts:179` in `enqueue` | survived | `queueMicrotask(() => settle(enqueued))` to `;` (delete-call) |  |
| `binding.ts:M116` | `src/binding.ts:179` in `enqueue` | survived | `settle(enqueued)` to `undefined` (value-undefined) |  |
| `binding.ts:M122` | `src/binding.ts:184` in `askForCommit` | survived | `cell` to `(nothing)` (field-drop) |  |
| `binding.ts:M126` | `src/binding.ts:189` in `repeated` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M129` | `src/binding.ts:193` in `render` | survived | `sameAll(cell.drawn.causes, causes)` to `undefined` (value-undefined) |  |
| `binding.ts:M131` | `src/binding.ts:194` in `render` | survived | `repeated` to `false` (if-false) |  |
| `binding.ts:M132` | `src/binding.ts:194` in `render` | survived | `cell.drawn!.parts as A` to `undefined` (return-undefined) |  |
| `binding.ts:M136` | `src/binding.ts:197` in `render` | survived | `parts` to `(nothing)` (field-drop) |  |
| `binding.ts:M137` | `src/binding.ts:198` in `render` | survived | `!cell.queued` to `true` (if-true) |  |
| `binding.ts:M138` | `src/binding.ts:198` in `render` | survived | `!cell.queued` to `false` (if-false) |  |
| `binding.ts:M139` | `src/binding.ts:198` in `render` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M144` | `src/binding.ts:207` in `keep` | survived | `repeated && cell.shown?.by === keep` to `false` (if-false) |  |
| `binding.ts:M147` | `src/binding.ts:207` in `keep` | survived | `?.` to `.` (optional-chain) |  |
| `binding.ts:M148` | `src/binding.ts:207` in `keep` | survived | `cell.shown.content as Content` to `undefined` (return-undefined) |  |
| `binding.ts:M150` | `src/binding.ts:209` in `keep` | survived | `by: keep` to `(nothing)` (field-drop) |  |
| `binding.ts:M151` | `src/binding.ts:209` in `keep` | survived | `content` to `(nothing)` (field-drop) |  |
| `binding.ts:M160` | `src/binding.ts:218` in `afterFlush` | survived | `Effect.runSync(Scope.close(scope, Exit.void))` to `undefined` (value-undefined) |  |
| `binding.ts:M174` | `src/binding.ts:229` in `watching` | survived | `fail: controls.fail` to `(nothing)` (field-drop) |  |
| `binding.ts:M176` | `src/binding.ts:231` in `watching` | survived | `cell.missed` to `false` (if-false) |  |
| `binding.ts:M177` | `src/binding.ts:232` in `watching` | unreached | `false` to `true` (bool-flip) |  |
| `binding.ts:M178` | `src/binding.ts:233` in `watching` | unreached | `enqueue(cell)` to `;` (delete-call) |  |
| `binding.ts:M182` | `src/binding.ts:239` in `Ticks` | survived | `tick: Schema.Number` to `(nothing)` (field-drop) |  |
| `binding.ts:M183` | `src/binding.ts:239` in `Ticks` | survived | `drawn: Schema.Number` to `(nothing)` (field-drop) |  |
| `binding.ts:M186` | `src/binding.ts:243` in `increment` | survived | `+` to `-` (arithmetic-swap) |  |
| `binding.ts:M192` | `src/binding.ts:299` in `define` | survived | `props: anyOf<{ readonly input: Props }>()` to `(nothing)` (field-drop) |  |
| `binding.ts:M193` | `src/binding.ts:299` in `define` | survived | `anyOf<{ readonly input: Props }>()` to `undefined` (value-undefined) |  |
| `binding.ts:M194` | `src/binding.ts:300` in `define` | survived | `model: Schema.Struct({ cell: anyOf<Cell>(), ...Ticks })` to `(nothing)` (field-drop) |  |
| `binding.ts:M195` | `src/binding.ts:300` in `define` | survived | `Schema.Struct({ cell: anyOf<Cell>(), ...Ticks })` to `undefined` (value-undefined) |  |
| `binding.ts:M196` | `src/binding.ts:300` in `define` | survived | `cell: anyOf<Cell>()` to `(nothing)` (field-drop) |  |
| `binding.ts:M197` | `src/binding.ts:300` in `define` | setup-error | `anyOf<Cell>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `binding.ts:M198` | `src/binding.ts:301` in `define` | survived | `message: Message` to `(nothing)` (field-drop) |  |
| `binding.ts:M202` | `src/binding.ts:302` in `define` | survived | `optional: true` to `(nothing)` (field-drop) |  |
| `binding.ts:M203` | `src/binding.ts:302` in `define` | survived | `true` to `false` (bool-flip) |  |
| `binding.ts:M224` | `src/binding.ts:313` in `define` | survived | `fallback: options.fallback ?? (options.onFailure ? undefined : rethrow)` to `(nothing)` (field-drop) |  |
| `binding.ts:M225` | `src/binding.ts:313` in `define` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M1` | `src/HotkeysProvider.ts:45` in `HotkeysShare` | setup-error | `Component.define({ name: "HotkeysProvider", props: anyOf<HotkeysProviderProps...` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'sharedKey') |
| `HotkeysProvider.ts:M3` | `src/HotkeysProvider.ts:47` in `HotkeysShare` | survived | `props: anyOf<HotkeysProviderProps>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M4` | `src/HotkeysProvider.ts:47` in `HotkeysShare` | survived | `anyOf<HotkeysProviderProps>()` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M5` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | survived | `model: Schema.Struct({ cell: anyOf<Cell>(), store: anyOf<AppHotkeysStore \| nu...` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M6` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | survived | `Schema.Struct({ cell: anyOf<Cell>(), store: anyOf<AppHotkeysStore \| null>(), ...` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M7` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | survived | `cell: anyOf<Cell>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M8` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | setup-error | `anyOf<Cell>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `HotkeysProvider.ts:M9` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | survived | `store: anyOf<AppHotkeysStore \| null>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M10` | `src/HotkeysProvider.ts:48` in `HotkeysShare` | setup-error | `anyOf<AppHotkeysStore \| null>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `HotkeysProvider.ts:M11` | `src/HotkeysProvider.ts:49` in `HotkeysShare` | survived | `message: Message` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M15` | `src/HotkeysProvider.ts:50` in `HotkeysShare` | setup-error | `optional: true` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, and the outermost one has none above it: add optional: true |
| `HotkeysProvider.ts:M16` | `src/HotkeysProvider.ts:50` in `HotkeysShare` | setup-error | `true` to `false` (bool-flip) | HotkeysProvider reads its own kind under outer, and the outermost one has none above it: add optional: true |
| `HotkeysProvider.ts:M17` | `src/HotkeysProvider.ts:51` in `HotkeysShare` | setup-error | `shares: { value: ({ model, props, reads }): HotkeysContext => { const outer =...` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, so it must share state: add shares |
| `HotkeysProvider.ts:M18` | `src/HotkeysProvider.ts:52` in `value` | setup-error | `value: ({ model, props, reads }): HotkeysContext => { const outer = reads.out...` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, so it must share state: add shares |
| `HotkeysProvider.ts:M26` | `src/HotkeysProvider.ts:57` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M29` | `src/HotkeysProvider.ts:61` in `value` | survived | `enabled: (outer?.enabled ?? true) && (props.enabled ?? true)` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M30` | `src/HotkeysProvider.ts:61` in `value` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M31` | `src/HotkeysProvider.ts:61` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M34` | `src/HotkeysProvider.ts:61` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M44` | `src/HotkeysProvider.ts:72` in `init` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M45` | `src/HotkeysProvider.ts:72` in `init` | survived | `!==` to `===` (binary-swap) |  |
| `HotkeysProvider.ts:M46` | `src/HotkeysProvider.ts:72` in `init` | unreached | `customHotkeys` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M47` | `src/HotkeysProvider.ts:72` in `init` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M48` | `src/HotkeysProvider.ts:72` in `init` | unreached | `onCustomHotkeysChange` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M49` | `src/HotkeysProvider.ts:76` in `HotkeysShare` | survived | `update: { Notified: ($) => $.evolve({ tick: increment }), Drawn: ($) => $.evo...` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M50` | `src/HotkeysProvider.ts:76` in `Notified` | survived | `Notified: ($) => $.evolve({ tick: increment })` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M51` | `src/HotkeysProvider.ts:76` in `Notified` | unreached | `$.evolve({ tick: increment })` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M52` | `src/HotkeysProvider.ts:76` in `Notified` | unreached | `tick: increment` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M53` | `src/HotkeysProvider.ts:76` in `Drawn` | survived | `Drawn: ($) => $.evolve({ drawn: increment })` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M54` | `src/HotkeysProvider.ts:76` in `Drawn` | unreached | `$.evolve({ drawn: increment })` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M55` | `src/HotkeysProvider.ts:76` in `Drawn` | unreached | `drawn: increment` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M61` | `src/HotkeysProvider.ts:83` in `parts` | survived | `render(cell, [p.props, outer, model.tick], () => { const scopeKey = getHotkey...` to `undefined` (return-undefined) |  |
| `HotkeysProvider.ts:M68` | `src/HotkeysProvider.ts:87` in `parts` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M70` | `src/HotkeysProvider.ts:87` in `parts` | survived | `true` to `false` (bool-flip) |  |
| `HotkeysProvider.ts:M71` | `src/HotkeysProvider.ts:88` in `parts` | survived | `parent: outer?.defaultOptions.hotkey?.scope` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M72` | `src/HotkeysProvider.ts:88` in `parts` | survived | `?.` to `.` (optional-chain) |  |
| `HotkeysProvider.ts:M76` | `src/HotkeysProvider.ts:91` in `parts` | survived | `cell.effect(() => { store?.setOptions({ ...(customHotkeys !== undefined && { ...` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M77` | `src/HotkeysProvider.ts:92` in `parts` | survived | `store?.setOptions({ ...(customHotkeys !== undefined && { customHotkeys }), .....` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M79` | `src/HotkeysProvider.ts:92` in `parts` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M80` | `src/HotkeysProvider.ts:92` in `parts` | survived | `!==` to `===` (binary-swap) |  |
| `HotkeysProvider.ts:M81` | `src/HotkeysProvider.ts:92` in `parts` | unreached | `customHotkeys` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M82` | `src/HotkeysProvider.ts:92` in `parts` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M83` | `src/HotkeysProvider.ts:92` in `parts` | unreached | `onCustomHotkeysChange` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M84` | `src/HotkeysProvider.ts:94` in `parts` | survived | `cell.effect(() => { if (appHotkeys) store?.setAppHotkeys(appHotkeys) }, [stor...` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M85` | `src/HotkeysProvider.ts:95` in `parts` | survived | `appHotkeys` to `true` (if-true) |  |
| `HotkeysProvider.ts:M86` | `src/HotkeysProvider.ts:95` in `parts` | survived | `appHotkeys` to `false` (if-false) |  |
| `HotkeysProvider.ts:M87` | `src/HotkeysProvider.ts:95` in `parts` | survived | `store?.setAppHotkeys(appHotkeys)` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M88` | `src/HotkeysProvider.ts:95` in `parts` | survived | `?.` to `.` (optional-chain) |  |
| `HotkeysProvider.ts:M89` | `src/HotkeysProvider.ts:97` in `parts` | survived | `cell.effect(() => (store ? publishAppHotkeysStore(store) : undefined), [store])` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M90` | `src/HotkeysProvider.ts:97` in `parts` | survived | `publishAppHotkeysStore(store)` to `undefined` (value-undefined) |  |
| `useHotkeys.ts:M3` | `src/useHotkeys.ts:21` in `appStoreOf` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeys.ts:M8` | `src/useHotkeys.ts:27` in `isRef` | unreached | `&&` to `\|\|` (binary-swap) |  |
| `useHotkeys.ts:M9` | `src/useHotkeys.ts:27` in `isRef` | unreached | `&&` to `\|\|` (binary-swap) |  |
| `useHotkeys.ts:M10` | `src/useHotkeys.ts:27` in `isRef` | unreached | `!==` to `===` (binary-swap) |  |
| `useHotkeys.ts:M11` | `src/useHotkeys.ts:27` in `isRef` | unreached | `===` to `!==` (binary-swap) |  |
| `useHotkeys.ts:M12` | `src/useHotkeys.ts:29` in `resolveTarget` | unreached | `isRef(target)` to `undefined` (value-undefined) |  |
| `useHotkeys.ts:M13` | `src/useHotkeys.ts:32` in `hotkeysParts` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeys.ts:M15` | `src/useHotkeys.ts:34` in `hotkeysParts` | survived | `commonOptions: props.commonOptions ?? {}` to `(nothing)` (field-drop) |  |
| `useHotkeys.ts:M16` | `src/useHotkeys.ts:34` in `hotkeysParts` | survived | `??` to `&&` (binary-swap) |  |
| `useHotkeys.ts:M22` | `src/useHotkeys.ts:36` in `hotkeysParts` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeys.ts:M25` | `src/useHotkeys.ts:40` in `hotkeysParts` | survived | `afterDelegatedHandlers: true` to `(nothing)` (field-drop) |  |
| `useHotkeys.ts:M26` | `src/useHotkeys.ts:40` in `hotkeysParts` | survived | `true` to `false` (bool-flip) |  |
| `useHotkeys.ts:M29` | `src/useHotkeys.ts:41` in `hotkeysParts` | survived | `resolveTarget` to `(nothing)` (field-drop) |  |
| `useAppHotkeys.ts:M3` | `src/useAppHotkeys.ts:18` in `requiredStore` | survived | `!store` to `false` (if-false) |  |
| `useAppHotkeys.ts:M6` | `src/useAppHotkeys.ts:22` in `UseAppHotkeys` | survived | `define( "UseAppHotkeys", (cell, _props, context) => requiredStore(cell, conte...` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M24` | `src/useAppHotkeys.ts:56` in `findConflicts` | survived | `findConflicts: (id, hotkey) => store.findConflicts(id, hotkey)` to `(nothing)` (field-drop) |  |
| `useAppHotkeys.ts:M25` | `src/useAppHotkeys.ts:56` in `findConflicts` | unreached | `store.findConflicts(id, hotkey)` to `undefined` (value-undefined) |  |
| `useFormatForDisplay.ts:M3` | `src/useFormatForDisplay.ts:10` in `UseFormatForDisplay` | survived | `?.` to `.` (optional-chain) |  |
| `useFormatForDisplay.ts:M5` | `src/useFormatForDisplay.ts:11` in `UseFormatForDisplay` | survived | `cell.data.platform !== platform` to `true` (if-true) |  |
| `useFormatForDisplay.ts:M11` | `src/useFormatForDisplay.ts:14` in `UseFormatForDisplay` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeyHint.ts:M2` | `src/useHotkeyHint.ts:22` in `UseHotkeyHint` | survived | `appStoreOf(cell, context)` to `undefined` (value-undefined) |  |
| `useHotkeyHint.ts:M3` | `src/useHotkeyHint.ts:23` in `UseHotkeyHint` | survived | `isAppHotkey(hotkey)` to `undefined` (value-undefined) |  |
| `useHotkeyRecorder.ts:M2` | `src/useHotkeyRecorder.ts:29` in `Recorder` | setup-error | `withDefaults(context?.defaultOptions.hotkeyRecorder, options)` to `undefined` (value-undefined) | options.onRecord is not a function |
| `useHotkeyRecorder.ts:M3` | `src/useHotkeyRecorder.ts:29` in `Recorder` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeyRecorder.ts:M4` | `src/useHotkeyRecorder.ts:31` in `Recorder` | survived | `recorder.setOptions(merged)` to `;` (delete-call) |  |
| `useHotkeyRecorder.ts:M11` | `src/useHotkeyRecorder.ts:36` in `commitRecording` | survived | `commitRecording: () => recorder.commit()` to `(nothing)` (field-drop) |  |
| `useHotkeyRecorder.ts:M12` | `src/useHotkeyRecorder.ts:36` in `commitRecording` | unreached | `recorder.commit()` to `undefined` (value-undefined) |  |
| `useHotkeyRecorder.ts:M14` | `src/useHotkeyRecorder.ts:39` in `Recorder` | survived | `cell.select(recorder.store, (state) => state.steps)` to `undefined` (value-undefined) |  |
| `useHotkeyRecorder.ts:M16` | `src/useHotkeyRecorder.ts:41` in `Recorder` | survived | `cell.effect(() => () => recorder.destroy(), [])` to `;` (delete-call) |  |
| `useHotkeyRecorder.ts:M17` | `src/useHotkeyRecorder.ts:41` in `Recorder` | survived | `recorder.destroy()` to `undefined` (value-undefined) |  |
| `useHotkeyRecorder.ts:M20` | `src/useHotkeyRecorder.ts:42` in `Recorder` | survived | `steps` to `(nothing)` (field-drop) |  |
