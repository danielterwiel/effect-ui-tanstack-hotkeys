import {
  getHotkeyManager,
  getKeyStateTracker,
  isAppHotkey,
  matchesHeldModifiers,
  resolveAppHotkey
} from "@tanstack/hotkeys"
import type { AppHotkey, HeldModifierOptions, RegisterableHotkey } from "@tanstack/hotkeys"
import { define } from "./binding.ts"
import type { Call } from "./binding.ts"
import { HotkeysProvider } from "./HotkeysProvider.ts"
import { appStoreOf } from "./useHotkeys.ts"

export interface HotkeyHintProps {
  readonly hotkey: RegisterableHotkey | AppHotkey | null | undefined
  readonly options?: HeldModifierOptions | undefined
}

export const UseHotkeyHint: Call<HotkeyHintProps, boolean> = define(
  "UseHotkeyHint",
  (cell, { hotkey, options = {} }, context) => {
    const store = appStoreOf(cell, context)
    const resolved = isAppHotkey(hotkey) ? resolveAppHotkey(hotkey, store).hotkey : hotkey
    const manager = getHotkeyManager()
    const active = cell.select(manager.registrations, () => resolved !== null && manager.hasActiveRegistration(hotkey))
    const held = cell.select(
      getKeyStateTracker().store,
      (state) => resolved !== null && matchesHeldModifiers(resolved, state.heldKeys, options)
    )
    return active && held
  },
  HotkeysProvider
)
