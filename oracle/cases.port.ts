import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { HotkeyManager, HotkeysProvider, UseAppHotkeys, UseHotkey, UseHotkeyRecorder, defineAppHotkeys } from "../src/index.ts"
import type { Subject } from "./kit/types.ts"
import { needsTheHotkeyTaken, passingOnWarnings, press } from "./cases.ts"
import type { CaseParams } from "./cases.ts"

const Message = UiSchema.TaggedEnum({ Showed: { screen: Schema.Number } })

const apps = defineAppHotkeys({ "doc.open": { hotkey: "Control+O" } })

const Card = Html.component({ name: "Card", model: Schema.Null, message: Schema.Never, slots: ["head", "body"] }).make({
  init: () => null,
  view: (h: any) => h.section.children(h.header.children(h.slots.head), h.main.children(h.slots.body))
} as never) as unknown as (h: any, options: any) => any

const recorder = (h: any) =>
  UseHotkeyRecorder(h, { key: "recorder", props: { onRecord: () => {} } }, (state) =>
    h.button.on("click", () => {
      state.startRecording()
      return undefined
    }).children(state.isRecording ? "recording" : `${state.recordedHotkey}`))

interface Wanted {
  readonly hotkey?: string
  readonly conflict?: CaseParams["conflict"]
  readonly guard?: Record<string, unknown>
}

export const cases: Subject = ({ root, params, callback }) => {
  const { of, conflict } = params as unknown as CaseParams
  const c = { ...(conflict && { conflict }) }
  passingOnWarnings(callback)
  if (needsTheHotkeyTaken(of)) HotkeyManager.getInstance().register("Control+S", () => callback("page")())
  const made: Record<string, () => void> = {}
  const calls = (name: string) => (made[name] ??= () => callback(name)())
  const hotkey = (h: any, name: string, view: () => any, { hotkey = "Control+S", conflict, guard = {} }: Wanted = {}) =>
    UseHotkey(h, {
      key: name,
      ...guard,
      props: { hotkey: hotkey as never, callback: calls(name), options: { ...(conflict && { conflictBehavior: conflict }) } }
    }, view)
  const text = (h: any, shown: string) => () => h.i.children(shown)
  const view = (h: any, screen: number): View.Child<never> => {
    const guard = { fallback: () => h.u.children("fallback") }
    switch (of) {
      case "swap":
      case "swap with a fallback":
        return h.div.children(
          h.b.children("owner"),
          hotkey(h, `k${screen}`, text(h, `body ${screen}`), { ...c, ...(of !== "swap" && { guard }) })
        )
      case "places":
        return h.div.children(
          screen === 0 ? hotkey(h, "a", text(h, "a"), c) : h.i.children("none"),
          screen === 1 ? hotkey(h, "b", text(h, "b"), c) : h.i.children("none")
        )
      case "screens under a provider":
        return HotkeysProvider(h, { key: "p", props: { defaultOptions: { hotkey: { conflictBehavior: "error" } } } }, () =>
          h.div.children(
            h.nav.children("menu"),
            screen === 0
              ? hotkey(h, "list", () => h.main.children("list"))
              : hotkey(h, "detail", () => h.main.children("detail"))
          ))
      case "nested place":
        return screen === 0 ? hotkey(h, "x", text(h, "x"), c) : h.div.children(hotkey(h, "y", text(h, "y"), c))
      case "provider key":
        return HotkeysProvider(h, { key: `p${screen}`, props: { appHotkeys: apps, scope: "dialog", exclusive: true } }, () =>
          UseAppHotkeys(h, { key: "apps", props: {} }, (all) =>
            hotkey(h, `open ${screen}`, text(h, "open"), { hotkey: all["doc.open"] as never })))
      case "registration fails":
        return h.div.children(h.b.children("owner"), hotkey(h, "a", text(h, "a"), { conflict: "error", guard }))
      case "siblings":
        return h.div.children(hotkey(h, "a", text(h, "a"), c), hotkey(h, "b", text(h, "b"), c))
      case "siblings with a fallback":
        return h.div.children(hotkey(h, "a", text(h, "a"), { ...c, guard }), hotkey(h, "b", text(h, "b"), { ...c, guard }))
      case "three siblings":
        return h.div.children(
          hotkey(h, "a", text(h, "a"), { hotkey: "Control+A" }),
          hotkey(h, "b", text(h, "b"), { conflict: "error", guard }),
          hotkey(h, "c", text(h, "c"), { hotkey: "Control+E" })
        )
      case "nested calls":
        return h.div.children(hotkey(h, "a", () => hotkey(h, "b", text(h, "in"), c), c))
      case "broken first sibling":
        return h.div.children(
          hotkey(h, "x", () => {
            throw new Error("broken")
          }, { hotkey: "Control+X", guard }),
          hotkey(h, "b", text(h, "b"), c)
        )
      case "stays and leaves":
        return h.div.children(
          hotkey(h, "stays", text(h, "stays"), { hotkey: screen === 0 ? "Control+E" : "Control+S", ...c }),
          screen === 0 ? hotkey(h, "leaves", text(h, "leaves"), c) : h.i.children("none")
        )
      case "recorder in two slots": {
        const node = recorder(h)
        return hotkey(h, "around", () => Card(h, { slots: { head: node, body: node } }))
      }
      case "app hotkey under two providers": {
        const node = UseAppHotkeys(h, { key: "apps", props: {} }, (all) => h.i.children((all["doc.open"] as any).hotkey))
        const provided = (custom: string) =>
          HotkeysProvider(h, { key: custom, props: { appHotkeys: apps, customHotkeys: { "doc.open": custom } as never } }, () => node)
        return h.div.children(provided("Control+B"), provided("Control+E"))
      }
    }
  }
  const App = Html.component({ name: "Cases", model: Schema.Struct({ screen: Schema.Number }), message: Message }).make({
    init: () => ({ screen: 0 }),
    update: { Showed: ($, { screen }) => $.evolve({ screen: () => screen }) },
    view: (h, model) => view(h, model.screen)
  })
  const scope = Effect.runSync(Scope.make())
  const mounted = Effect.runSync(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
  press("s")
  return {
    commands: {
      show: (screen) => mounted.send(Message.Showed({ screen: screen as number })),
      registered: () => HotkeyManager.getInstance().registrations.state.size
    },
    unmount: () => Effect.runPromise(Scope.close(scope, Exit.void))
  }
}
