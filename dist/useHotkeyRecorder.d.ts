import type { Hotkey, HotkeyChord, HotkeyChordRecorderOptions, HotkeySequence, HotkeySequenceRecorderOptions } from "@tanstack/hotkeys";
import type { View } from "effect/ui";
import type { CallOptions } from "./binding.js";
export interface HotkeyRecorderState<THotkey extends Hotkey = Hotkey> {
    readonly isRecording: boolean;
    readonly steps: HotkeySequence;
    readonly recordedHotkey: THotkey | null;
    readonly startRecording: () => void;
    readonly stopRecording: () => void;
    readonly cancelRecording: () => void;
    readonly commitRecording: () => void;
}
export declare function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<HotkeyChordRecorderOptions, HotkeyRecorderState<HotkeyChord>, Msg, RV, RF>): View.Child<Msg, RV | RF>;
export declare function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<HotkeySequenceRecorderOptions, HotkeyRecorderState, Msg, RV, RF>): View.Child<Msg, RV | RF>;
