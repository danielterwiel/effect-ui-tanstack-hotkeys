import { Component } from "effect/ui";
import type { AppHotkeys, AppHotkeysStore, CustomHotkeys, HotkeyChordRecorderOptions, HotkeyPlatform, HotkeySequenceRecorderOptions } from "@tanstack/hotkeys";
import type { HotkeysProviderScopeProps } from "@tanstack/hotkeys/adapter";
import { Cell } from "./binding.js";
import type { UseHotkeyCommonOptions } from "./useHotkey.js";
export interface HotkeysProviderOptions {
    readonly platform?: HotkeyPlatform;
    readonly hotkey?: UseHotkeyCommonOptions;
    readonly hotkeyRecorder?: Partial<Omit<HotkeyChordRecorderOptions & HotkeySequenceRecorderOptions, "maxSteps" | "onRecord" | "validate">>;
}
export interface HotkeysContext {
    readonly appHotkeysStore: AppHotkeysStore | null;
    readonly defaultOptions: HotkeysProviderOptions;
    readonly enabled: boolean;
}
export interface HotkeysProviderProps<T extends AppHotkeys = AppHotkeys> extends HotkeysProviderScopeProps {
    readonly appHotkeys?: T;
    readonly customHotkeys?: CustomHotkeys<T> | null;
    readonly onCustomHotkeysChange?: (customHotkeys: CustomHotkeys<T>) => void;
    readonly defaultOptions?: HotkeysProviderOptions;
}
export declare const HotkeysProvider: Component.Headless<HotkeysProviderProps<Readonly<Record<string, import("@tanstack/hotkeys").AppHotkey<string, import("@tanstack/hotkeys").HotkeySequence | import("@tanstack/hotkeys").HotkeyChord | null>>>>, never, void, unknown, never, Component.Shared<"HotkeysProvider">, HotkeysContext, never, never, {
    readonly cell: Cell;
    readonly store: AppHotkeysStore<Readonly<Record<string, import("@tanstack/hotkeys").AppHotkey<string, import("@tanstack/hotkeys").HotkeySequence | import("@tanstack/hotkeys").HotkeyChord | null>>>> | null;
    readonly tick: number;
}, {
    readonly _tag: "Notified";
}, {}>;
