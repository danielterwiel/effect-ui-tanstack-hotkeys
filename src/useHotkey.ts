import type { AppHotkey, HotkeyCallback, HotkeyCallbackContextFor, RegisterableHotkey } from "@tanstack/hotkeys"
import type {
  AdapterAppHotkeyOptions,
  AdapterChordOptions,
  AdapterCommonOptions,
  AdapterHotkeyOptions,
  AdapterOptionsFor,
  AdapterSequenceOptions
} from "@tanstack/hotkeys/adapter"
import type { View } from "effect/ui"
import { define } from "./binding.ts"
import type { CallOptions } from "./binding.ts"
import { HotkeysProvider } from "./HotkeysProvider.ts"
import { hotkeysParts } from "./useHotkeys.ts"

export type UseHotkeyTarget = { readonly current: HTMLElement | null } | HTMLElement | Document | Window | null
export type UseHotkeyOptions = AdapterHotkeyOptions<UseHotkeyTarget>
export type UseHotkeyChordOptions = AdapterChordOptions<UseHotkeyTarget>
export type UseHotkeySequenceOptions = AdapterSequenceOptions<UseHotkeyTarget>
export type UseHotkeyCommonOptions = AdapterCommonOptions<UseHotkeyTarget>
export type UseHotkeyOptionsFor<T extends RegisterableHotkey> = AdapterOptionsFor<T, UseHotkeyTarget>
export type UseAppHotkeyOptions<T extends AppHotkey = AppHotkey> = AdapterAppHotkeyOptions<T, UseHotkeyTarget>

export interface HotkeyProps<T = RegisterableHotkey | AppHotkey> {
  readonly hotkey: T | null | undefined
  readonly callback: HotkeyCallback
  readonly options?: UseHotkeyCommonOptions | undefined
}

export interface TypedHotkeyProps<T extends RegisterableHotkey> {
  readonly hotkey: T | null | undefined
  readonly callback: HotkeyCallback<HotkeyCallbackContextFor<T>>
  readonly options?: UseHotkeyOptionsFor<T> | undefined
}

export interface AppHotkeyProps<T extends AppHotkey> {
  readonly hotkey: T | null | undefined
  readonly callback: HotkeyCallback
  readonly options?: UseAppHotkeyOptions<T> | undefined
}

const Hotkey = define<HotkeyProps, undefined>(
  "UseHotkey",
  (cell, props, context) => hotkeysParts(cell, { hotkeys: [props as never] }, context),
  HotkeysProvider
)

export function UseHotkey<T extends AppHotkey, Msg = never, RV = never, RF = never>(
  h: View.HelperBase<Msg, unknown>,
  options: CallOptions<AppHotkeyProps<T>, undefined, Msg, RV, RF>
): View.Child<Msg, RV | RF>
export function UseHotkey<const T extends RegisterableHotkey, Msg = never, RV = never, RF = never>(
  h: View.HelperBase<Msg, unknown>,
  options: CallOptions<TypedHotkeyProps<T>, undefined, Msg, RV, RF>
): View.Child<Msg, RV | RF>
export function UseHotkey(h: View.HelperBase<any, unknown>, options: CallOptions<any, undefined, any, any, any>) {
  return Hotkey(h, options)
}
