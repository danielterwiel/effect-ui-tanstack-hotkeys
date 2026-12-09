import type { AppHotkey, HotkeyCallback, HotkeyCallbackContextFor, RegisterableHotkey } from "@tanstack/hotkeys";
import type { AdapterAppHotkeyOptions, AdapterChordOptions, AdapterCommonOptions, AdapterHotkeyOptions, AdapterOptionsFor, AdapterSequenceOptions } from "@tanstack/hotkeys/adapter";
import type { View } from "effect/ui";
import type { CallOptions, Shown } from "./binding.js";
export type UseHotkeyTarget = {
    readonly current: HTMLElement | null;
} | HTMLElement | Document | Window | null;
export type UseHotkeyOptions = AdapterHotkeyOptions<UseHotkeyTarget>;
export type UseHotkeyChordOptions = AdapterChordOptions<UseHotkeyTarget>;
export type UseHotkeySequenceOptions = AdapterSequenceOptions<UseHotkeyTarget>;
export type UseHotkeyCommonOptions = AdapterCommonOptions<UseHotkeyTarget>;
export type UseHotkeyOptionsFor<T extends RegisterableHotkey> = AdapterOptionsFor<T, UseHotkeyTarget>;
export type UseAppHotkeyOptions<T extends AppHotkey = AppHotkey> = AdapterAppHotkeyOptions<T, UseHotkeyTarget>;
export interface HotkeyProps<T = RegisterableHotkey | AppHotkey> {
    readonly hotkey: T | null | undefined;
    readonly callback: HotkeyCallback;
    readonly options?: UseHotkeyCommonOptions | undefined;
}
export interface TypedHotkeyProps<T extends RegisterableHotkey> {
    readonly hotkey: T | null | undefined;
    readonly callback: HotkeyCallback<HotkeyCallbackContextFor<T>>;
    readonly options?: UseHotkeyOptionsFor<T> | undefined;
}
export interface AppHotkeyProps<T extends AppHotkey> {
    readonly hotkey: T | null | undefined;
    readonly callback: HotkeyCallback;
    readonly options?: UseAppHotkeyOptions<T> | undefined;
}
export declare function UseHotkey<T extends AppHotkey, Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<AppHotkeyProps<T>, Msg, RF>, view: Shown<undefined, Msg, RV>): View.Child<Msg, RV | RF>;
export declare function UseHotkey<const T extends RegisterableHotkey, Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<TypedHotkeyProps<T>, Msg, RF>, view: Shown<undefined, Msg, RV>): View.Child<Msg, RV | RF>;
