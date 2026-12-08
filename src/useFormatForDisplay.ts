import { detectPlatform, formatForDisplay } from "@tanstack/hotkeys"
import type { DisplayHotkey, FormatDisplayOptions } from "@tanstack/hotkeys"
import { define } from "./binding.ts"
import type { Call } from "./binding.ts"
import { HotkeysProvider } from "./HotkeysProvider.ts"

export const UseFormatForDisplay: Call<{}, typeof formatForDisplay> = define(
  "UseFormatForDisplay",
  (cell, _props, context) => {
    const platform = context?.defaultOptions.platform ?? detectPlatform()
    if (cell.data.platform !== platform) {
      cell.data.platform = platform
      cell.data.format = (hotkey: DisplayHotkey, options?: FormatDisplayOptions) =>
        formatForDisplay(hotkey, { ...options, platform: options?.platform ?? platform })
    }
    return cell.data.format
  },
  HotkeysProvider
)
