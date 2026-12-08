import type { AppHotkey, AppHotkeyListItem, CustomHotkeys, Hotkey, RegisteredAppHotkeys } from "@tanstack/hotkeys";
import type { Call } from "./binding.js";
export declare const UseAppHotkeys: Call<{}, RegisteredAppHotkeys>;
export declare const UseAppHotkeyList: Call<{}, Array<AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>>>;
export interface UseCustomHotkeysResult {
    readonly customHotkeys: CustomHotkeys;
    readonly setCustomHotkey: (id: keyof RegisteredAppHotkeys & string, hotkey: Hotkey | null) => Array<AppHotkey>;
    readonly resetCustomHotkey: (id: keyof RegisteredAppHotkeys & string) => void;
    readonly resetCustomHotkeys: () => void;
    readonly findConflicts: (id: keyof RegisteredAppHotkeys & string, hotkey: Hotkey) => Array<AppHotkey>;
}
export declare const UseCustomHotkeys: Call<{}, UseCustomHotkeysResult>;
