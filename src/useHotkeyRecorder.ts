import { HotkeyRecorder } from "@tanstack/hotkeys"
import type {
  Hotkey,
  HotkeyChord,
  HotkeyChordRecorderOptions,
  HotkeyRecorderOptions,
  HotkeySequence,
  HotkeySequenceRecorderOptions
} from "@tanstack/hotkeys"
import { withDefaults } from "@tanstack/hotkeys/adapter"
import type { View } from "effect/ui"
import { define } from "./binding.ts"
import type { CallOptions, Shown } from "./binding.ts"
import { HotkeysShare } from "./HotkeysProvider.ts"

export interface HotkeyRecorderState<THotkey extends Hotkey = Hotkey> {
  readonly isRecording: boolean
  readonly steps: HotkeySequence
  readonly recordedHotkey: THotkey | null
  readonly startRecording: () => void
  readonly stopRecording: () => void
  readonly cancelRecording: () => void
  readonly commitRecording: () => void
}

const Recorder = define<HotkeyRecorderOptions, HotkeyRecorderState>(
  "UseHotkeyRecorder",
  (cell, options, context) => {
    const merged = withDefaults(context?.defaultOptions.hotkeyRecorder, options)
    const recorder: HotkeyRecorder = (cell.data.recorder ??= new HotkeyRecorder(merged as HotkeySequenceRecorderOptions))
    recorder.setOptions(merged)
    cell.data.actions ??= {
      startRecording: () => recorder.start(),
      stopRecording: () => recorder.stop(),
      cancelRecording: () => recorder.cancel(),
      commitRecording: () => recorder.commit()
    }
    const isRecording = cell.select(recorder.store, (state) => state.isRecording)
    const steps = cell.select(recorder.store, (state) => state.steps)
    const recordedHotkey = cell.select(recorder.store, (state) => state.recordedHotkey)
    cell.effect(() => () => recorder.destroy(), [])
    return { isRecording, steps, recordedHotkey, ...cell.data.actions }
  },
  HotkeysShare
)

export function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(
  h: View.HelperBase<Msg, unknown>,
  options: CallOptions<HotkeyChordRecorderOptions, Msg, RF>,
  view: Shown<HotkeyRecorderState<HotkeyChord>, Msg, RV>
): View.Child<Msg, RV | RF>
export function UseHotkeyRecorder<Msg = never, RV = never, RF = never>(
  h: View.HelperBase<Msg, unknown>,
  options: CallOptions<HotkeySequenceRecorderOptions, Msg, RF>,
  view: Shown<HotkeyRecorderState, Msg, RV>
): View.Child<Msg, RV | RF>
export function UseHotkeyRecorder(
  h: View.HelperBase<any, unknown>,
  options: CallOptions<any, any, any>,
  view: Shown<any, any, any>
) {
  return Recorder(h, options, view)
}
