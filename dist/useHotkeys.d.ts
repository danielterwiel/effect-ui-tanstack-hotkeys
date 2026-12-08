import type { AdapterHotkeyDefinition } from "@tanstack/hotkeys/adapter";
import type { AppHotkeysStore } from "@tanstack/hotkeys";
import type { Call, Cell } from "./binding.js";
import type { HotkeysContext } from "./HotkeysProvider.js";
import type { UseHotkeyCommonOptions, UseHotkeyTarget } from "./useHotkey.js";
export type UseHotkeyDefinition = AdapterHotkeyDefinition<UseHotkeyTarget>;
export interface HotkeysProps {
    readonly hotkeys: ReadonlyArray<UseHotkeyDefinition>;
    readonly commonOptions?: UseHotkeyCommonOptions | undefined;
}
export declare const appStoreOf: (cell: Cell, context: HotkeysContext | undefined) => AppHotkeysStore | null;
export declare const hotkeysParts: (cell: Cell, props: HotkeysProps, context: HotkeysContext | undefined) => undefined;
export declare const UseHotkeys: Call<HotkeysProps, undefined>;
