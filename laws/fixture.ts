import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HotkeyManager, KeyStateTracker, defineAppHotkeys } from "@tanstack/hotkeys"
import { act, fireEvent } from "effect-ui-harness"
import {
  HotkeysProvider,
  UseAppHotkeyList,
  UseCustomHotkeys,
  UseFormatForDisplay,
  UseHotkey,
  UseHotkeyHint,
  UseHotkeyRecorder,
  UseHotkeys
} from "../src/index.ts"

export const fired = { a: 0, b: 0, c: 0, j: 0, k: 0, l: 0, seq: 0, save: 0, open: 0 }

export const reset = (): void => {
  HotkeyManager.resetInstance()
  KeyStateTracker.resetInstance()
  for (const name of Object.keys(fired)) fired[name as keyof typeof fired] = 0
}

export const count = (name: keyof typeof fired) => () => {
  fired[name] += 1
}

export const snapshot = (): ReadonlyArray<number> => Object.values(fired)

export const press = (key: string, init: KeyboardEventInit = {}): void => {
  act(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...init }))
    document.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }))
  })
}

export const registrations = (): number => HotkeyManager.getInstance().registrations.state.size

const Toggle = UiSchema.TaggedEnum({
  Toggled: { field: Schema.Literals(["pageOn", "dialogOn", "dialogEnabled"]) },
  Exclusive: { mode: Schema.Literals([0, 1, 2]) }
})

const exclusives = [false, true, { allow: ["global"] }] as const

export const Scopes = Html.component({
  name: "Scopes",
  model: Schema.Struct({ pageOn: Schema.Boolean, dialogOn: Schema.Boolean, dialogEnabled: Schema.Boolean, mode: Schema.Literals([0, 1, 2]) }),
  message: Toggle
}).make({
  init: () => ({ pageOn: false, dialogOn: false, dialogEnabled: true, mode: 0 as 0 | 1 | 2 }),
  update: {
    Toggled: ($, { field }) => $.evolve({ [field]: (value: boolean) => !value }),
    Exclusive: ($, { mode }) => $.evolve({ mode })
  },
  view: (h, model) =>
    HotkeysProvider(h, {
      key: "root",
      props: {},
      view: () =>
        UseHotkey(h, {
          key: "a",
          props: { hotkey: "A", callback: count("a") },
          view: () =>
            h.div.children(
              h.button.attr("data-testid", "pageOn").on("click", Toggle.Toggled({ field: "pageOn" })).children("page"),
              h.button.attr("data-testid", "dialogOn").on("click", Toggle.Toggled({ field: "dialogOn" })).children("dialog"),
              h.button.attr("data-testid", "dialogEnabled").on("click", Toggle.Toggled({ field: "dialogEnabled" })).children("enabled"),
              h.button.attr("data-testid", "mode0").on("click", Toggle.Exclusive({ mode: 0 })).children("none"),
              h.button.attr("data-testid", "mode1").on("click", Toggle.Exclusive({ mode: 1 })).children("exclusive"),
              h.button.attr("data-testid", "mode2").on("click", Toggle.Exclusive({ mode: 2 })).children("allow global"),
              model.pageOn &&
                HotkeysProvider(h, {
                  key: "page",
                  props: { scope: "page" },
                  view: () => UseHotkey(h, { key: "b", props: { hotkey: "B", callback: count("b") }, view: () => h.span })
                }),
              model.dialogOn &&
                HotkeysProvider(h, {
                  key: "dialog",
                  props: { scope: "dialog", exclusive: exclusives[model.mode] as never, enabled: model.dialogEnabled },
                  view: () => UseHotkey(h, { key: "c", props: { hotkey: "C", callback: count("c") }, view: () => h.span })
                })
            )
        })
    })
})

const RackMessage = UiSchema.TaggedEnum({
  Present: { index: Schema.Number },
  Enabled: { index: Schema.Number }
})

const rackKeys = ["J", "K", "L"] as const

export const Rack = Html.component({
  name: "Rack",
  model: Schema.Struct({ present: Schema.Array(Schema.Boolean), enabled: Schema.Array(Schema.Boolean) }),
  message: RackMessage
}).make({
  init: () => ({ present: [true, true, true], enabled: [true, true, true] }),
  update: {
    Present: ($, { index }) => $.evolve({ present: (list) => list.map((value, at) => (at === index ? !value : value)) }),
    Enabled: ($, { index }) => $.evolve({ enabled: (list) => list.map((value, at) => (at === index ? !value : value)) })
  },
  view: (h, model) =>
    HotkeysProvider(h, {
      key: "root",
      props: {},
      view: () =>
        UseHotkeys(h, {
          key: "rack",
          props: {
            hotkeys: rackKeys.flatMap((key, index) =>
              model.present[index] === true
                ? [{ hotkey: key, callback: count(key.toLowerCase() as "j" | "k" | "l"), options: { enabled: model.enabled[index] === true } }]
                : []
            )
          },
          view: () =>
            h.div.children(
              ...rackKeys.flatMap((_, index) => [
                h.button.attr("data-testid", `present${index}`).on("click", RackMessage.Present({ index })).children("present"),
                h.button.attr("data-testid", `enabled${index}`).on("click", RackMessage.Enabled({ index })).children("enabled")
              ])
            )
        })
    })
})

export const Sequence = Html.component({ name: "Sequence", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "root",
      props: {},
      view: () =>
        UseHotkey(h, {
          key: "seq",
          props: { hotkey: ["G", "H"], callback: count("seq"), options: { timeout: 300 } },
          view: () => h.div
        })
    })
})

const app = defineAppHotkeys({
  "doc.save": { hotkey: "Mod+S" },
  "doc.open": { hotkey: "Mod+O" }
})

export const customApi: { current: { readonly [name: string]: any } | undefined } = { current: undefined }

export const Custom = Html.component({ name: "Custom", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "root",
      props: { appHotkeys: app, defaultOptions: { platform: "mac" } },
      view: () =>
        UseCustomHotkeys(h, {
          key: "custom",
          props: {},
          view: (custom) => {
            customApi.current = custom
            return UseHotkey(h, {
              key: "save",
              props: { hotkey: app["doc.save"], callback: count("save") },
              view: () =>
                UseHotkey(h, { key: "open", props: { hotkey: app["doc.open"], callback: count("open") }, view: () => h.div })
            })
          }
        })
    })
})

const Flags = UiSchema.TaggedEnum({ Present: {}, Enabled: {} })

export const Hint = Html.component({
  name: "Hint",
  model: Schema.Struct({ present: Schema.Boolean, enabled: Schema.Boolean }),
  message: Flags
}).make({
  init: () => ({ present: false, enabled: true }),
  update: {
    Present: ($) => $.evolve({ present: (value) => !value }),
    Enabled: ($) => $.evolve({ enabled: (value) => !value })
  },
  view: (h, model) =>
    HotkeysProvider(h, {
      key: "root",
      props: { defaultOptions: { platform: "mac" } },
      view: () =>
        UseHotkey(h, {
          key: "registered",
          props: { hotkey: model.present ? "Alt+K" : undefined, callback: () => {}, options: { enabled: model.enabled } },
          view: () =>
            UseHotkeyHint(h, {
              key: "hint",
              props: { hotkey: "Alt+K" },
              view: (hint) =>
                h.div.children(
                  h.output.attr("data-testid", "hint").children(String(hint)),
                  h.button.attr("data-testid", "present").on("click", Flags.Present()).children("present"),
                  h.button.attr("data-testid", "enabled").on("click", Flags.Enabled()).children("enabled")
                )
            })
        })
    })
})

export const List = Html.component({
  name: "List",
  model: Schema.Struct({ present: Schema.Boolean, enabled: Schema.Boolean }),
  message: Flags
}).make({
  init: () => ({ present: false, enabled: true }),
  update: {
    Present: ($) => $.evolve({ present: (value) => !value }),
    Enabled: ($) => $.evolve({ enabled: (value) => !value })
  },
  view: (h, model) =>
    HotkeysProvider(h, {
      key: "root",
      props: { appHotkeys: app, defaultOptions: { platform: "mac" } },
      view: () =>
        UseCustomHotkeys(h, {
          key: "custom",
          props: {},
          view: (custom) =>
            UseAppHotkeyList(h, {
              key: "list",
              props: {},
              view: (list) => {
                customApi.current = custom
                return UseHotkey(h, {
                  key: "save",
                  props: { hotkey: model.present ? app["doc.save"] : undefined, callback: () => {}, options: { enabled: model.enabled } },
                  view: () =>
                    h.div.children(
                      h.output.attr("data-testid", "statuses").children(list.map((item: any) => `${item.appHotkey.id}=${item.status}`).join(",")),
                      h.button.attr("data-testid", "present").on("click", Flags.Present()).children("present"),
                      h.button.attr("data-testid", "enabled").on("click", Flags.Enabled()).children("enabled")
                    )
                })
              }
            })
        })
    })
})

export const recorderApi: { current: { readonly [name: string]: any } | undefined } = { current: undefined }

export const Recorder = Html.component({ name: "Recorder", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "root",
      props: { defaultOptions: { platform: "mac" } },
      view: () =>
        UseHotkeyRecorder(h, {
          key: "recorder",
          props: { onRecord: () => {} },
          view: (recorder) => {
            recorderApi.current = recorder
            return h.output.attr("data-testid", "recording").children(`${recorder.isRecording}:${recorder.recordedHotkey ? "set" : ""}`)
          }
        })
    })
})

export const Format = Html.component({
  name: "Format",
  props: Schema.Struct({ platform: Schema.optional(Schema.Literals(["mac", "windows"])) }),
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "root",
      props: h.props.platform === undefined ? {} : { defaultOptions: { platform: h.props.platform } },
      view: () =>
        UseFormatForDisplay(h, {
          key: "format",
          props: {},
          view: (format) => h.output.attr("data-testid", "label").children(format("Mod+S", h.props.platform === undefined ? { platform: "mac" } : {}))
        })
    })
})

export { fireEvent }
