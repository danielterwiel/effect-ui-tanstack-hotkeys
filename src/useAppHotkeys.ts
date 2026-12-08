import { getHotkeyManager, toHotkeyRegistrationView } from "@tanstack/hotkeys"
import type {
  AppHotkey,
  AppHotkeyListItem,
  AppHotkeysStore,
  CustomHotkeys,
  Hotkey,
  RegisteredAppHotkeys
} from "@tanstack/hotkeys"
import { define } from "./binding.ts"
import type { Call, Cell } from "./binding.ts"
import { HotkeysProvider } from "./HotkeysProvider.ts"
import type { HotkeysContext } from "./HotkeysProvider.ts"
import { appStoreOf } from "./useHotkeys.ts"

const requiredStore = (cell: Cell, context: HotkeysContext | undefined, hook: string): AppHotkeysStore<RegisteredAppHotkeys> => {
  const store = appStoreOf(cell, context)
  if (!store) throw new Error(`${hook} requires a HotkeysProvider with an appHotkeys prop`)
  return store as unknown as AppHotkeysStore<RegisteredAppHotkeys>
}

export const UseAppHotkeys: Call<{}, RegisteredAppHotkeys> = define(
  "UseAppHotkeys",
  (cell, _props, context) => requiredStore(cell, context, "useAppHotkeys").appHotkeys,
  HotkeysProvider
)

export const UseAppHotkeyList: Call<{}, Array<AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>>> = define(
  "UseAppHotkeyList",
  (cell, _props, context) => {
    const store = requiredStore(cell, context, "useAppHotkeyList")
    const registrations = cell.select(getHotkeyManager().registrations, (state) =>
      Array.from(state.values()).map(toHotkeyRegistrationView))
    return store.getList(registrations)
  },
  HotkeysProvider
)

export interface UseCustomHotkeysResult {
  readonly customHotkeys: CustomHotkeys
  readonly setCustomHotkey: (id: keyof RegisteredAppHotkeys & string, hotkey: Hotkey | null) => Array<AppHotkey>
  readonly resetCustomHotkey: (id: keyof RegisteredAppHotkeys & string) => void
  readonly resetCustomHotkeys: () => void
  readonly findConflicts: (id: keyof RegisteredAppHotkeys & string, hotkey: Hotkey) => Array<AppHotkey>
}

export const UseCustomHotkeys: Call<{}, UseCustomHotkeysResult> = define(
  "UseCustomHotkeys",
  (cell, _props, context) => {
    const store = requiredStore(cell, context, "useCustomHotkeys")
    return {
      customHotkeys: store.customHotkeys,
      setCustomHotkey: (id, hotkey) => store.setCustomHotkey(id, hotkey),
      resetCustomHotkey: (id) => store.resetCustomHotkey(id),
      resetCustomHotkeys: () => store.resetCustomHotkeys(),
      findConflicts: (id, hotkey) => store.findConflicts(id, hotkey)
    }
  },
  HotkeysProvider
)
