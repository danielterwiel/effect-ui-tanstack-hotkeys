import type { AppHotkey, HeldModifierOptions, RegisterableHotkey } from "@tanstack/hotkeys";
import type { Call } from "./binding.js";
export interface HotkeyHintProps {
    readonly hotkey: RegisterableHotkey | AppHotkey | null | undefined;
    readonly options?: HeldModifierOptions | undefined;
}
export declare const UseHotkeyHint: Call<HotkeyHintProps, boolean>;
