# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 4, models 4, mutants 162/319 = 50.8%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/binding.ts`, `src/HotkeysProvider.ts`, `src/useHotkeys.ts`, `src/useHotkey.ts`, `src/useAppHotkeys.ts` |
| Mutants | 319 |
| Killed by a law | 162 |
| Gaps | 157 |
| Score | 50.8% |
| Gaps: setup-error | 9 |
| Gaps: survived | 125 |
| Gaps: unreached | 23 |

## Baseline

| Oracle file | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| `laws/hotkeys.oracle.test.ts` | 36 | 0 | 0 |

## Gaps

| Mutant | Where | Class | Change | Detail |
| --- | --- | --- | --- | --- |
| `binding.ts:M1` | `src/binding.ts:7` in `anyOf` | setup-error | `Schema.declare((_input: unknown): _input is A => true)` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `binding.ts:M2` | `src/binding.ts:7` in `anyOf` | unreached | `true` to `false` (bool-flip) |  |
| `binding.ts:M3` | `src/binding.ts:10` in `byReference` | survived | `typeof value === "object" && value !== null` to `true` (if-true) |  |
| `binding.ts:M4` | `src/binding.ts:10` in `byReference` | survived | `typeof value === "object" && value !== null` to `false` (if-false) |  |
| `binding.ts:M5` | `src/binding.ts:10` in `byReference` | survived | `&&` to `\|\|` (binary-swap) |  |
| `binding.ts:M6` | `src/binding.ts:10` in `byReference` | survived | `===` to `!==` (binary-swap) |  |
| `binding.ts:M7` | `src/binding.ts:10` in `byReference` | survived | `!==` to `===` (binary-swap) |  |
| `binding.ts:M8` | `src/binding.ts:10` in `byReference` | survived | `Equal.byReferenceUnsafe(value)` to `;` (delete-call) |  |
| `binding.ts:M10` | `src/binding.ts:18` in `identityOf` | survived | `identities.get(value)` to `undefined` (value-undefined) |  |
| `binding.ts:M12` | `src/binding.ts:19` in `identityOf` | survived | `known !== undefined` to `false` (if-false) |  |
| `binding.ts:M14` | `src/binding.ts:19` in `identityOf` | survived | `known` to `undefined` (return-undefined) |  |
| `binding.ts:M15` | `src/binding.ts:21` in `identityOf` | survived | `identities.set(value, nextIdentity)` to `;` (delete-call) |  |
| `binding.ts:M17` | `src/binding.ts:26` in `rethrow` | unreached | `Cause.squash(failure.cause)` to `undefined` (value-undefined) |  |
| `binding.ts:M21` | `src/binding.ts:43` in `sameDeps` | survived | `Object.is(value, b[index])` to `undefined` (value-undefined) |  |
| `binding.ts:M22` | `src/binding.ts:45` in `detached` | survived | `Symbol("detached")` to `undefined` (value-undefined) |  |
| `binding.ts:M23` | `src/binding.ts:50` in `<module>` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M24` | `src/binding.ts:51` in `<module>` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M27` | `src/binding.ts:63` in `Cell.check` | survived | `Object.is(state, watch.state)` to `false` (if-false) |  |
| `binding.ts:M28` | `src/binding.ts:63` in `Cell.check` | survived | `Object.is(state, watch.state)` to `undefined` (value-undefined) |  |
| `binding.ts:M29` | `src/binding.ts:65` in `Cell.check` | survived | `!Object.is(watch.select(state), watch.seen)` to `true` (if-true) |  |
| `binding.ts:M32` | `src/binding.ts:65` in `Cell.check` | survived | `Object.is(watch.select(state), watch.seen)` to `undefined` (value-undefined) |  |
| `binding.ts:M33` | `src/binding.ts:65` in `Cell.check` | survived | `watch.select(state)` to `undefined` (value-undefined) |  |
| `binding.ts:M36` | `src/binding.ts:80` in `Cell.select` | survived | `select(state)` to `undefined` (value-undefined) |  |
| `binding.ts:M40` | `src/binding.ts:81` in `Cell.select` | survived | `state` to `(nothing)` (field-drop) |  |
| `binding.ts:M41` | `src/binding.ts:81` in `Cell.select` | survived | `seen` to `(nothing)` (field-drop) |  |
| `binding.ts:M42` | `src/binding.ts:82` in `Cell.select` | survived | `seen` to `undefined` (return-undefined) |  |
| `binding.ts:M47` | `src/binding.ts:90` in `Cell.flush` | survived | `this.flushed === this.rendering` to `false` (if-false) |  |
| `binding.ts:M50` | `src/binding.ts:94` in `Cell.flush` | survived | `!stores.has(store)` to `true` (if-true) |  |
| `binding.ts:M51` | `src/binding.ts:94` in `Cell.flush` | survived | `!stores.has(store)` to `false` (if-false) |  |
| `binding.ts:M52` | `src/binding.ts:94` in `Cell.flush` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M53` | `src/binding.ts:94` in `Cell.flush` | survived | `stores.has(store)` to `undefined` (value-undefined) |  |
| `binding.ts:M54` | `src/binding.ts:95` in `Cell.flush` | unreached | `off()` to `;` (delete-call) |  |
| `binding.ts:M55` | `src/binding.ts:96` in `Cell.flush` | unreached | `this.subscribed.delete(store)` to `;` (delete-call) |  |
| `binding.ts:M56` | `src/binding.ts:100` in `Cell.flush` | survived | `!this.subscribed.has(store)` to `true` (if-true) |  |
| `binding.ts:M59` | `src/binding.ts:100` in `Cell.flush` | survived | `this.subscribed.has(store)` to `undefined` (value-undefined) |  |
| `binding.ts:M62` | `src/binding.ts:103` in `Cell.flush` | survived | `ran: false` to `(nothing)` (field-drop) |  |
| `binding.ts:M63` | `src/binding.ts:103` in `Cell.flush` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M64` | `src/binding.ts:103` in `Cell.flush` | survived | `deps: undefined` to `(nothing)` (field-drop) |  |
| `binding.ts:M65` | `src/binding.ts:103` in `Cell.flush` | survived | `cleanup: undefined` to `(nothing)` (field-drop) |  |
| `binding.ts:M69` | `src/binding.ts:104` in `Cell.flush` | survived | `&&` to `\|\|` (binary-swap) |  |
| `binding.ts:M70` | `src/binding.ts:104` in `Cell.flush` | survived | `&&` to `\|\|` (binary-swap) |  |
| `binding.ts:M80` | `src/binding.ts:110` in `Cell.flush` | survived | `this.check()` to `;` (delete-call) |  |
| `binding.ts:M82` | `src/binding.ts:115` in `Cell.close` | survived | `off()` to `;` (delete-call) |  |
| `binding.ts:M83` | `src/binding.ts:116` in `Cell.close` | survived | `this.subscribed.clear()` to `;` (delete-call) |  |
| `binding.ts:M88` | `src/binding.ts:122` in `Cell.close` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M90` | `src/binding.ts:129` in `startQueued` | survived | `false` to `true` (bool-flip) |  |
| `binding.ts:M91` | `src/binding.ts:130` in `startQueued` | survived | `!cell.started && cell.emit !== undefined` to `true` (if-true) |  |
| `binding.ts:M92` | `src/binding.ts:130` in `startQueued` | survived | `!cell.started && cell.emit !== undefined` to `false` (if-false) |  |
| `binding.ts:M93` | `src/binding.ts:130` in `startQueued` | survived | `&&` to `\|\|` (binary-swap) |  |
| `binding.ts:M94` | `src/binding.ts:130` in `startQueued` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M95` | `src/binding.ts:130` in `startQueued` | survived | `!==` to `===` (binary-swap) |  |
| `binding.ts:M96` | `src/binding.ts:131` in `startQueued` | survived | `true` to `false` (bool-flip) |  |
| `binding.ts:M97` | `src/binding.ts:132` in `startQueued` | survived | `cell.flush()` to `;` (delete-call) |  |
| `binding.ts:M100` | `src/binding.ts:140` in `render` | survived | `cell.started` to `true` (if-true) |  |
| `binding.ts:M101` | `src/binding.ts:140` in `render` | survived | `cell.started` to `false` (if-false) |  |
| `binding.ts:M102` | `src/binding.ts:141` in `render` | survived | `context !== cell.context` to `true` (if-true) |  |
| `binding.ts:M103` | `src/binding.ts:141` in `render` | survived | `context !== cell.context` to `false` (if-false) |  |
| `binding.ts:M104` | `src/binding.ts:141` in `render` | survived | `!==` to `===` (binary-swap) |  |
| `binding.ts:M105` | `src/binding.ts:141` in `render` | survived | `cell.flush()` to `;` (delete-call) |  |
| `binding.ts:M106` | `src/binding.ts:142` in `render` | survived | `!cell.queued` to `true` (if-true) |  |
| `binding.ts:M107` | `src/binding.ts:142` in `render` | survived | `!cell.queued` to `false` (if-false) |  |
| `binding.ts:M108` | `src/binding.ts:142` in `render` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M109` | `src/binding.ts:143` in `render` | survived | `true` to `false` (bool-flip) |  |
| `binding.ts:M110` | `src/binding.ts:144` in `render` | survived | `queue.push(cell)` to `;` (delete-call) |  |
| `binding.ts:M115` | `src/binding.ts:153` in `watching` | survived | `identityOf(cell)` to `undefined` (value-undefined) |  |
| `binding.ts:M120` | `src/binding.ts:157` in `start` | survived | `startQueued()` to `;` (delete-call) |  |
| `binding.ts:M121` | `src/binding.ts:158` in `start` | survived | `!cell.started` to `true` (if-true) |  |
| `binding.ts:M122` | `src/binding.ts:158` in `start` | survived | `!cell.started` to `false` (if-false) |  |
| `binding.ts:M123` | `src/binding.ts:158` in `start` | survived | `!` to `(nothing)` (drop-not) |  |
| `binding.ts:M124` | `src/binding.ts:159` in `start` | unreached | `true` to `false` (bool-flip) |  |
| `binding.ts:M125` | `src/binding.ts:160` in `start` | unreached | `cell.flush()` to `;` (delete-call) |  |
| `binding.ts:M131` | `src/binding.ts:168` in `start` | survived | `startQueued()` to `;` (delete-call) |  |
| `binding.ts:M136` | `src/binding.ts:176` in `tick` | survived | `+` to `-` (arithmetic-swap) |  |
| `binding.ts:M139` | `src/binding.ts:202` in `define` | survived | `props: anyOf<{ readonly input: Props }>()` to `(nothing)` (field-drop) |  |
| `binding.ts:M140` | `src/binding.ts:202` in `define` | survived | `anyOf<{ readonly input: Props }>()` to `undefined` (value-undefined) |  |
| `binding.ts:M141` | `src/binding.ts:203` in `define` | survived | `model: Schema.Struct({ cell: anyOf<Cell>(), tick: Schema.Number })` to `(nothing)` (field-drop) |  |
| `binding.ts:M142` | `src/binding.ts:203` in `define` | survived | `Schema.Struct({ cell: anyOf<Cell>(), tick: Schema.Number })` to `undefined` (value-undefined) |  |
| `binding.ts:M143` | `src/binding.ts:203` in `define` | survived | `cell: anyOf<Cell>()` to `(nothing)` (field-drop) |  |
| `binding.ts:M144` | `src/binding.ts:203` in `define` | setup-error | `anyOf<Cell>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `binding.ts:M145` | `src/binding.ts:203` in `define` | survived | `tick: Schema.Number` to `(nothing)` (field-drop) |  |
| `binding.ts:M146` | `src/binding.ts:204` in `define` | survived | `message: Message` to `(nothing)` (field-drop) |  |
| `binding.ts:M150` | `src/binding.ts:205` in `define` | survived | `optional: true` to `(nothing)` (field-drop) |  |
| `binding.ts:M151` | `src/binding.ts:205` in `define` | survived | `true` to `false` (bool-flip) |  |
| `binding.ts:M167` | `src/binding.ts:216` in `define` | survived | `fallback: options.fallback ?? rethrow` to `(nothing)` (field-drop) |  |
| `binding.ts:M168` | `src/binding.ts:216` in `define` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M1` | `src/HotkeysProvider.ts:45` in `HotkeysProvider` | setup-error | `Component.define({ name: "HotkeysProvider", props: anyOf<HotkeysProviderProps...` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'sharedKey') |
| `HotkeysProvider.ts:M3` | `src/HotkeysProvider.ts:47` in `HotkeysProvider` | survived | `props: anyOf<HotkeysProviderProps>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M4` | `src/HotkeysProvider.ts:47` in `HotkeysProvider` | survived | `anyOf<HotkeysProviderProps>()` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M5` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | survived | `model: Schema.Struct({ cell: anyOf<Cell>(), store: anyOf<AppHotkeysStore \| nu...` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M6` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | survived | `Schema.Struct({ cell: anyOf<Cell>(), store: anyOf<AppHotkeysStore \| null>(), ...` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M7` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | survived | `cell: anyOf<Cell>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M8` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | setup-error | `anyOf<Cell>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `HotkeysProvider.ts:M9` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | survived | `store: anyOf<AppHotkeysStore \| null>()` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M10` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | setup-error | `anyOf<AppHotkeysStore \| null>()` to `undefined` (value-undefined) | Cannot read properties of undefined (reading 'ast') |
| `HotkeysProvider.ts:M11` | `src/HotkeysProvider.ts:48` in `HotkeysProvider` | survived | `tick: Schema.Number` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M12` | `src/HotkeysProvider.ts:49` in `HotkeysProvider` | survived | `message: Message` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M16` | `src/HotkeysProvider.ts:50` in `HotkeysProvider` | setup-error | `optional: true` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, and the outermost one has none above it: add optional: true |
| `HotkeysProvider.ts:M17` | `src/HotkeysProvider.ts:50` in `HotkeysProvider` | setup-error | `true` to `false` (bool-flip) | HotkeysProvider reads its own kind under outer, and the outermost one has none above it: add optional: true |
| `HotkeysProvider.ts:M18` | `src/HotkeysProvider.ts:51` in `HotkeysProvider` | setup-error | `shares: { value: ({ model, props, reads }): HotkeysContext => { const outer =...` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, so it must share state: add shares |
| `HotkeysProvider.ts:M19` | `src/HotkeysProvider.ts:52` in `value` | setup-error | `value: ({ model, props, reads }): HotkeysContext => { const outer = reads.out...` to `(nothing)` (field-drop) | HotkeysProvider reads its own kind under outer, so it must share state: add shares |
| `HotkeysProvider.ts:M27` | `src/HotkeysProvider.ts:57` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M30` | `src/HotkeysProvider.ts:61` in `value` | survived | `enabled: (outer?.enabled ?? true) && (props.enabled ?? true)` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M31` | `src/HotkeysProvider.ts:61` in `value` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M32` | `src/HotkeysProvider.ts:61` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M35` | `src/HotkeysProvider.ts:61` in `value` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M42` | `src/HotkeysProvider.ts:70` in `init` | survived | `tick: 0` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M46` | `src/HotkeysProvider.ts:72` in `init` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M47` | `src/HotkeysProvider.ts:72` in `init` | survived | `!==` to `===` (binary-swap) |  |
| `HotkeysProvider.ts:M48` | `src/HotkeysProvider.ts:72` in `init` | unreached | `customHotkeys` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M49` | `src/HotkeysProvider.ts:72` in `init` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M50` | `src/HotkeysProvider.ts:72` in `init` | unreached | `onCustomHotkeysChange` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M51` | `src/HotkeysProvider.ts:76` in `HotkeysProvider` | survived | `update: { Notified: ($) => bump($) }` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M52` | `src/HotkeysProvider.ts:76` in `Notified` | survived | `Notified: ($) => bump($)` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M53` | `src/HotkeysProvider.ts:76` in `Notified` | unreached | `bump($)` to `undefined` (value-undefined) |  |
| `HotkeysProvider.ts:M59` | `src/HotkeysProvider.ts:84` in `parts` | survived | `render(cell, outer, () => { const scopeKey = getHotkeysProviderScopeKey({ sco...` to `undefined` (return-undefined) |  |
| `HotkeysProvider.ts:M66` | `src/HotkeysProvider.ts:88` in `parts` | survived | `??` to `&&` (binary-swap) |  |
| `HotkeysProvider.ts:M68` | `src/HotkeysProvider.ts:88` in `parts` | survived | `true` to `false` (bool-flip) |  |
| `HotkeysProvider.ts:M69` | `src/HotkeysProvider.ts:89` in `parts` | survived | `parent: outer?.defaultOptions.hotkey?.scope` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M70` | `src/HotkeysProvider.ts:89` in `parts` | survived | `?.` to `.` (optional-chain) |  |
| `HotkeysProvider.ts:M74` | `src/HotkeysProvider.ts:92` in `parts` | survived | `cell.effect(() => { store?.setOptions({ ...(customHotkeys !== undefined && { ...` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M75` | `src/HotkeysProvider.ts:93` in `parts` | survived | `store?.setOptions({ ...(customHotkeys !== undefined && { customHotkeys }), .....` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M77` | `src/HotkeysProvider.ts:93` in `parts` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M78` | `src/HotkeysProvider.ts:93` in `parts` | survived | `!==` to `===` (binary-swap) |  |
| `HotkeysProvider.ts:M79` | `src/HotkeysProvider.ts:93` in `parts` | unreached | `customHotkeys` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M80` | `src/HotkeysProvider.ts:93` in `parts` | survived | `&&` to `\|\|` (binary-swap) |  |
| `HotkeysProvider.ts:M81` | `src/HotkeysProvider.ts:93` in `parts` | unreached | `onCustomHotkeysChange` to `(nothing)` (field-drop) |  |
| `HotkeysProvider.ts:M82` | `src/HotkeysProvider.ts:95` in `parts` | survived | `cell.effect(() => { if (appHotkeys) store?.setAppHotkeys(appHotkeys) }, [stor...` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M83` | `src/HotkeysProvider.ts:96` in `parts` | survived | `appHotkeys` to `true` (if-true) |  |
| `HotkeysProvider.ts:M84` | `src/HotkeysProvider.ts:96` in `parts` | survived | `appHotkeys` to `false` (if-false) |  |
| `HotkeysProvider.ts:M85` | `src/HotkeysProvider.ts:96` in `parts` | survived | `store?.setAppHotkeys(appHotkeys)` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M86` | `src/HotkeysProvider.ts:96` in `parts` | survived | `?.` to `.` (optional-chain) |  |
| `HotkeysProvider.ts:M87` | `src/HotkeysProvider.ts:98` in `parts` | survived | `cell.effect(() => (store ? publishAppHotkeysStore(store) : undefined), [store])` to `;` (delete-call) |  |
| `HotkeysProvider.ts:M88` | `src/HotkeysProvider.ts:98` in `parts` | survived | `publishAppHotkeysStore(store)` to `undefined` (value-undefined) |  |
| `useHotkeys.ts:M3` | `src/useHotkeys.ts:21` in `appStoreOf` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeys.ts:M8` | `src/useHotkeys.ts:27` in `isRef` | unreached | `&&` to `\|\|` (binary-swap) |  |
| `useHotkeys.ts:M9` | `src/useHotkeys.ts:27` in `isRef` | unreached | `&&` to `\|\|` (binary-swap) |  |
| `useHotkeys.ts:M10` | `src/useHotkeys.ts:27` in `isRef` | unreached | `!==` to `===` (binary-swap) |  |
| `useHotkeys.ts:M11` | `src/useHotkeys.ts:27` in `isRef` | unreached | `===` to `!==` (binary-swap) |  |
| `useHotkeys.ts:M12` | `src/useHotkeys.ts:29` in `resolveTarget` | unreached | `isRef(target)` to `undefined` (value-undefined) |  |
| `useHotkeys.ts:M13` | `src/useHotkeys.ts:32` in `hotkeysParts` | survived | `?.` to `.` (optional-chain) |  |
| `useHotkeys.ts:M15` | `src/useHotkeys.ts:34` in `hotkeysParts` | survived | `commonOptions: props.commonOptions ?? {}` to `(nothing)` (field-drop) |  |
| `useHotkeys.ts:M16` | `src/useHotkeys.ts:34` in `hotkeysParts` | survived | `??` to `&&` (binary-swap) |  |
| `useHotkeys.ts:M22` | `src/useHotkeys.ts:36` in `hotkeysParts` | survived | `afterDelegatedHandlers: true` to `(nothing)` (field-drop) |  |
| `useHotkeys.ts:M23` | `src/useHotkeys.ts:36` in `hotkeysParts` | survived | `true` to `false` (bool-flip) |  |
| `useHotkeys.ts:M26` | `src/useHotkeys.ts:37` in `hotkeysParts` | survived | `resolveTarget` to `(nothing)` (field-drop) |  |
| `useHotkeys.ts:M29` | `src/useHotkeys.ts:40` in `hotkeysParts` | survived | `?.` to `.` (optional-chain) |  |
| `useAppHotkeys.ts:M3` | `src/useAppHotkeys.ts:18` in `requiredStore` | survived | `!store` to `false` (if-false) |  |
| `useAppHotkeys.ts:M6` | `src/useAppHotkeys.ts:22` in `UseAppHotkeys` | survived | `define( "UseAppHotkeys", (cell, _props, context) => requiredStore(cell, conte...` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M7` | `src/useAppHotkeys.ts:28` in `UseAppHotkeyList` | survived | `define( "UseAppHotkeyList", (cell, _props, context) => { const store = requir...` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M8` | `src/useAppHotkeys.ts:31` in `UseAppHotkeyList` | unreached | `requiredStore(cell, context, "useAppHotkeyList")` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M9` | `src/useAppHotkeys.ts:32` in `UseAppHotkeyList` | unreached | `cell.select(getHotkeyManager().registrations, (state) => Array.from(state.val...` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M10` | `src/useAppHotkeys.ts:33` in `UseAppHotkeyList` | unreached | `Array.from(state.values()).map(toHotkeyRegistrationView)` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M11` | `src/useAppHotkeys.ts:33` in `UseAppHotkeyList` | unreached | `state.values()` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M12` | `src/useAppHotkeys.ts:34` in `UseAppHotkeyList` | unreached | `store.getList(registrations)` to `undefined` (return-undefined) |  |
| `useAppHotkeys.ts:M13` | `src/useAppHotkeys.ts:34` in `UseAppHotkeyList` | unreached | `store.getList(registrations)` to `undefined` (value-undefined) |  |
| `useAppHotkeys.ts:M24` | `src/useAppHotkeys.ts:56` in `findConflicts` | survived | `findConflicts: (id, hotkey) => store.findConflicts(id, hotkey)` to `(nothing)` (field-drop) |  |
| `useAppHotkeys.ts:M25` | `src/useAppHotkeys.ts:56` in `findConflicts` | unreached | `store.findConflicts(id, hotkey)` to `undefined` (value-undefined) |  |
