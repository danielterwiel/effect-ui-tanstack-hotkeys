import type {
  AppHotkey,
  AppHotkeyListItem,
  DisplayHotkey,
  FormatDisplayOptions,
  HeldModifierOptions,
  HotkeyCallback,
  HotkeyCallbackContextFor,
  RegisterableHotkey,
  RegisteredAppHotkeys
} from "@tanstack/hotkeys"
import * as port from "../src/index.ts"
import type {
  HotkeyRecorderState,
  UseAppHotkeyOptions,
  UseCustomHotkeysResult,
  UseHotkeyCommonOptions,
  UseHotkeyDefinition,
  UseHotkeyOptionsFor
} from "../src/index.ts"
import { portHook } from "./runtime.ts"
import type { PortCall } from "./runtime.ts"

export * from "../src/index.ts"
export { HotkeysProvider } from "./provider.ts"
export type { UseHotkeyDefinition }

const call = (component: (h: any, options: any, view: any) => unknown, props: unknown): any =>
  portHook((h: any, at: PortCall) => component(h, { key: at.key, props, fallback: at.fallback }, at.view))

export function useHotkey<T extends AppHotkey>(
  hotkey: T | null | undefined,
  callback: HotkeyCallback,
  options?: UseAppHotkeyOptions<T>
): void
export function useHotkey<const T extends RegisterableHotkey>(
  hotkey: T | null | undefined,
  callback: HotkeyCallback<HotkeyCallbackContextFor<T>>,
  options?: UseHotkeyOptionsFor<T>
): void
export function useHotkey(hotkey: unknown, callback: unknown, options?: unknown): void {
  call(port.UseHotkey, { hotkey, callback, options })
}

export function useHotkeys(hotkeys: ReadonlyArray<UseHotkeyDefinition>, commonOptions: UseHotkeyCommonOptions = {}): void {
  call(port.UseHotkeys, { hotkeys, commonOptions })
}

export function useAppHotkeys(): RegisteredAppHotkeys {
  return call(port.UseAppHotkeys, {})
}

export function useAppHotkeyList(): Array<AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>> {
  return call(port.UseAppHotkeyList, {})
}

export function useCustomHotkeys(): UseCustomHotkeysResult {
  return call(port.UseCustomHotkeys, {})
}

export function useFormatForDisplay(): (hotkey: DisplayHotkey, options?: FormatDisplayOptions) => string {
  return call(port.UseFormatForDisplay, {})
}

export function useHotkeyHint(hotkey: RegisterableHotkey | AppHotkey | null | undefined, options: HeldModifierOptions = {}): boolean {
  return call(port.UseHotkeyHint, { hotkey, options })
}

export function useHotkeyRecorder(options: import("@tanstack/hotkeys").HotkeyChordRecorderOptions): HotkeyRecorderState<import("@tanstack/hotkeys").HotkeyChord>
export function useHotkeyRecorder(options: import("@tanstack/hotkeys").HotkeySequenceRecorderOptions): HotkeyRecorderState
export function useHotkeyRecorder(options: unknown): unknown {
  return call(port.UseHotkeyRecorder, options)
}

