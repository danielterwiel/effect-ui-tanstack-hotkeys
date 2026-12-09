import type { Hotkey, HotkeyChord, HotkeyChordRecorderOptions, HotkeySequence, HotkeySequenceRecorderOptions } from "@tanstack/hotkeys";
import type { View } from "effect/ui";
import type { CallOptions, Shown } from "./binding.js";
export interface HotkeyRecorderState<THotkey extends Hotkey = Hotkey> {
    readonly isRecording: boolean;
    readonly steps: HotkeySequence;
    readonly recordedHotkey: THotkey | null;
    readonly startRecording: () => void;
    readonly stopRecording: () => void;
    readonly cancelRecording: () => void;
    readonly commitRecording: () => void;
}
export declare function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<HotkeyChordRecorderOptions, Msg, RF>, view: Shown<HotkeyRecorderState<HotkeyChord>, Msg, RV>): View.Child<Msg, RV | RF>;
export declare function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<HotkeySequenceRecorderOptions, Msg, RF>, view: Shown<HotkeyRecorderState, Msg, RV>): View.Child<Msg, RV | RF>;
