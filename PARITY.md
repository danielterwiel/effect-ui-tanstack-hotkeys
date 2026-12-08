# Parity with the original tests

Written by `bun run parity` from `upstream/react-hotkeys/` (originals) and `test/react-hotkeys/` (port). Do not edit by hand: reasons live in `parity.overrides.json` and `known-failing.json`.

Result: **PASS, with 2 original test(s) failing (3 entries in known-failing.json)**

## Totals

| Measure | Count |
| --- | --- |
| Original test files | 16 |
| Original tests | 108 |
| ported (nothing but imports changed) | 96 |
| adapted (reason recorded) | 0 |
| not-applicable (reason recorded) | 0 |
| not-exposed (API named) | 12 |
| missing | 0 |
| failing (listed in known-failing.json) | 2 |
| Entries in known-failing.json | 3 |
| Entries in known-failing.json that match no original test | 0 |
| Of the ported and adapted: skipped or todo in the original too | 0 |
| Fewer expect calls than the original, reason recorded | 0 |
| Tests only in the port | 0 |
| Original lines unchanged, files with a counterpart | 99.7% (2,535 of 2,542) |
| Problems | 0 |

## Files

| Original file | Tests | ported | adapted | not-applicable | not-exposed | missing | failing (listed) | Only in the port | Lines unchanged | Code outside the tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `upstream/react-hotkeys/tests/appHotkeys.test.tsx` | 21 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (443 of 443) | same |
| `upstream/react-hotkeys/tests/capture.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (67 of 67) | same |
| `upstream/react-hotkeys/tests/element-order.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (60 of 60) | same |
| `upstream/react-hotkeys/tests/scopes.test.tsx` | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (260 of 260) | same |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/editor-shortcuts.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (57 of 57) | same |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/shortcut-settings.test.tsx` | 6 | 5 | 0 | 0 | 1 | 0 | 0 | 0 | 84.4% (38 of 45) | same |
| `upstream/react-hotkeys/tests/stores.test.tsx` | 3 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/react-hotkeys/tests/unset-values.test.tsx` | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (160 of 160) | same |
| `upstream/react-hotkeys/tests/useFormatForDisplay.test.tsx` | 8 | 8 | 0 | 0 | 0 | 0 | 2 | 0 | 100.0% (152 of 152) | same |
| `upstream/react-hotkeys/tests/useHotkey.test.tsx` | 13 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (401 of 401) | same |
| `upstream/react-hotkeys/tests/useHotkeyHint.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (181 of 181) | same |
| `upstream/react-hotkeys/tests/useHotkeyRecorder.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (35 of 35) | same |
| `upstream/react-hotkeys/tests/useHotkeyRegistrations.test.tsx` | 7 | 0 | 0 | 0 | 7 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/react-hotkeys/tests/useHotkeys-sequences.test.tsx` | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (276 of 276) | same |
| `upstream/react-hotkeys/tests/useHotkeys.test.tsx` | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (405 of 405) | same |
| `upstream/react-hotkeys/tests/useKeyHold.test.tsx` | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | no counterpart | no counterpart |

## failing (listed in known-failing.json)

These original tests fail in the port. They run on every `bun run test` and stay red; each entry is a debt, not a pass.

| Original file | Test | Class | Reason |
| --- | --- | --- | --- |
| `upstream/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › server renders with the provider platform mac | no-equivalent-in-effect-ui | The port is a client-side binding and the test renders the React element with react-dom/server, which has no counterpart in the test shim; a server snapshot of the platform is not part of the Effect UI binding. |
| `upstream/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › server renders with the provider platform windows | no-equivalent-in-effect-ui | The port is a client-side binding and the test renders the React element with react-dom/server, which has no counterpart in the test shim; a server snapshot of the platform is not part of the Effect UI binding. |
| `upstream/react-hotkeys/tests/useFormatForDisplay.test.tsx` | useFormatForDisplay › hydrates without a mismatch, then shows the client platform | not-yet-ported | The test needs a server render of the hook, a one-time warning from the server platform snapshot and a hydrating render with onRecoverableError, none of which the binding or the test shim provides yet. |

## not-exposed

Tests of an API this adapter does not expose.

| Original file | Tests | API |
| --- | --- | --- |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/shortcut-settings.test.tsx` | 1: skill task: shortcut settings › rejects a cheat sheet built from registrations | `useHotkeyRegistrations` |
| `upstream/react-hotkeys/tests/stores.test.tsx` | all 3 | `useHotkeyRegistrations, useKeyHold` |
| `upstream/react-hotkeys/tests/useHotkeyRegistrations.test.tsx` | all 7 | `useHotkeyRegistrations, useHotkeyScopesState` |
| `upstream/react-hotkeys/tests/useKeyHold.test.tsx` | all 1 | `useKeyHold` |

## Support files

Original files without tests that have a counterpart in the port.

| Original file | Lines unchanged |
| --- | --- |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/fixture.tsx` | 100.0% (31 of 31) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/grade.tsx` | 100.0% (113 of 113) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/mistakes/enabled-flag.tsx` | 100.0% (35 of 35) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/mistakes/hotkey-above-provider.tsx` | 100.0% (38 of 38) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/mistakes/keydown-listener.tsx` | 100.0% (53 of 53) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/mistakes/ref-current.tsx` | 100.0% (40 of 40) |
| `upstream/react-hotkeys/tests/skills/editor-shortcuts/solution.tsx` | 100.0% (37 of 37) |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/fixture.tsx` | 100.0% (24 of 24) |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/grade.tsx` | 100.0% (200 of 200) |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/mistakes/full-list-storage.tsx` | 100.0% (89 of 89) |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/mistakes/hotkey-value.tsx` | 100.0% (85 of 85) |
| `upstream/react-hotkeys/tests/skills/shortcut-settings/solution.tsx` | 100.0% (82 of 82) |
