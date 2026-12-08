import type { Target } from "@tanstack/hotkeys"
import { createHotkeyBindings, createStore, prepareHotkeyDefinitions } from "@tanstack/hotkeys/adapter"
import type { AdapterHotkeyDefinition } from "@tanstack/hotkeys/adapter"
import type { AppHotkeysState, AppHotkeysStore } from "@tanstack/hotkeys"
import { define } from "./binding.ts"
import type { Call, Cell } from "./binding.ts"
import { HotkeysProvider } from "./HotkeysProvider.ts"
import type { HotkeysContext } from "./HotkeysProvider.ts"
import type { UseHotkeyCommonOptions, UseHotkeyTarget } from "./useHotkey.ts"

export type UseHotkeyDefinition = AdapterHotkeyDefinition<UseHotkeyTarget>

export interface HotkeysProps {
  readonly hotkeys: ReadonlyArray<UseHotkeyDefinition>
  readonly commonOptions?: UseHotkeyCommonOptions | undefined
}

const NO_APP_HOTKEYS = createStore<AppHotkeysState | null>(null)

export const appStoreOf = (cell: Cell, context: HotkeysContext | undefined): AppHotkeysStore | null => {
  const store = context?.appHotkeysStore ?? null
  cell.select(store?.store ?? NO_APP_HOTKEYS, (state) => state)
  return store
}

const isRef = (value: unknown): value is { readonly current: Target | null } =>
  value !== null && typeof value === "object" && "current" in value

const resolveTarget = (target: UseHotkeyTarget): Target | null => (isRef(target) ? target.current : target)

export const hotkeysParts = (cell: Cell, props: HotkeysProps, context: HotkeysContext | undefined): undefined => {
  const defaults = context?.defaultOptions.hotkey
  const appHotkeysStore = appStoreOf(cell, context)
  const latest = { commonOptions: props.commonOptions ?? {}, ...(defaults && { defaults }), appHotkeysStore }
  cell.effect(() => {
    cell.data.bindings ??= createHotkeyBindings({ afterDelegatedHandlers: true })
    cell.data.bindings.update(prepareHotkeyDefinitions(props.hotkeys, { ...latest, resolveTarget }))
  })
  cell.effect(() => () => {
    cell.data.bindings?.destroy()
    cell.data.bindings = null
  }, [])
  return undefined
}

export const UseHotkeys: Call<HotkeysProps, undefined> = define("UseHotkeys", hotkeysParts, HotkeysProvider)
