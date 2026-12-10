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
export declare const HotkeysShare: Component.Headless<HotkeysProviderProps<Readonly<Record<string, import("@tanstack/hotkeys").AppHotkey<string, import("@tanstack/hotkeys").HotkeySequence | import("@tanstack/hotkeys").HotkeyChord | null>>>>, never, void, never, never, Component.Shared<"HotkeysProvider">, HotkeysContext, never, never, {
    readonly tick: number;
    readonly drawn: number;
    readonly cell: Cell;
    readonly store: AppHotkeysStore<Readonly<Record<string, import("@tanstack/hotkeys").AppHotkey<string, import("@tanstack/hotkeys").HotkeySequence | import("@tanstack/hotkeys").HotkeyChord | null>>>> | null;
}, {
    readonly _tag: "Drawn";
} | {
    readonly _tag: "Notified";
}, {}>;
export declare const HotkeysProvider: <Msg, RV = never, RF = never>(h: import("effect/ui/View").HelperBase<Msg, unknown>, options: {
    readonly key?: string | undefined;
    readonly onEmit?: ((events: never) => NoInfer<Msg> | undefined) | undefined;
    readonly onFailure?: ((failure: import("effect/reactivity/AsyncResult").Failure<never, unknown>) => NoInfer<Msg> | undefined) | undefined;
} & {
    readonly props?: HotkeysProviderProps<Readonly<Record<string, import("@tanstack/hotkeys").AppHotkey<string, import("@tanstack/hotkeys").HotkeySequence | import("@tanstack/hotkeys").HotkeyChord | null>>>> | undefined;
} & {
    readonly fallback?: ((failure: import("effect/reactivity/AsyncResult").Failure<never, unknown>) => import("effect/ui/View").Content<NoInfer<Msg>, RF>) | undefined;
}, view: (parts: void) => import("effect/ui/View").Content<NoInfer<Msg>, RV>) => import("effect/ui/View").Child<Msg, NoInfer<RF> | Exclude<RV, Component.Shared<"HotkeysProvider">>>;
