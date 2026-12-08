import { mounting } from "./mounting.ts"
import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import {
  HotkeysProvider,
  UseAppHotkeyList,
  UseAppHotkeys,
  UseCustomHotkeys,
  UseFormatForDisplay,
  UseHotkey,
  UseHotkeyHint,
  UseHotkeyRecorder,
  UseHotkeys,
  defineAppHotkeys
} from "../src/index.ts"

const app = defineAppHotkeys({
  "doc.save": { hotkey: "Mod+S", meta: { name: "Save" } },
  "doc.open": { hotkey: "Mod+O", meta: { name: "Open" } }
})

const Message = UiSchema.TaggedEnum({
  Bumped: { name: Schema.String },
  Last: { value: Schema.String },
  ToggledEscape: {},
  ToggledDialog: {}
})

let sink: (message: typeof Message.Type) => void = () => {}

const bumpers: Record<string, () => void> = {}
const bumper = (name: string) => (bumpers[name] ??= () => sink(Message.Bumped({ name })))
const setters: Record<string, () => void> = {}
const setter = (value: string) => (setters[value] ??= () => sink(Message.Last({ value })))

type Hook = (h: any, next: (value: any) => any, key: string) => any

const nest = (h: any, hooks: ReadonlyArray<Hook>, done: (values: Array<any>) => any, values: Array<any> = []): any =>
  hooks.length === 0
    ? done(values)
    : hooks[0]!(h, (value) => nest(h, hooks.slice(1), done, [...values, value]), `hook-${values.length}`)

const Board = Html.component({
  name: "Board",
  model: Schema.Struct({
    counts: Schema.Record(Schema.String, Schema.Number),
    escapeOn: Schema.Boolean,
    dialog: Schema.Boolean,
    last: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ counts: {}, escapeOn: true, dialog: false, last: "" }),
  update: {
    Bumped: ($, { name }) => $.evolve({ counts: (counts) => ({ ...counts, [name]: (counts[name] ?? 0) + 1 }) }),
    Last: ($, { value }) => $.evolve({ last: value }),
    ToggledEscape: ($) => $.evolve({ escapeOn: (value) => !value }),
    ToggledDialog: ($) => $.evolve({ dialog: (value) => !value })
  },
  view: (h, model) => {
    const count = (name: string) => String(model.counts[name] ?? 0)
    const hooks: Array<Hook> = [
      (h, next, key) => UseAppHotkeys(h, { key, props: {}, view: next }),
      (h, next, key) => UseHotkey(h, { key, props: { hotkey: ["G", "G"], callback: bumper("gg"), options: { timeout: 500 } }, view: () => next(undefined) }),
      (h, next, key) =>
        UseHotkey(h, { key, props: { hotkey: "Escape", callback: bumper("escape"), options: { enabled: model.escapeOn } }, view: () => next(undefined) }),
      (h, next, key) =>
        UseHotkeys(h, {
          key,
          props: { hotkeys: [{ hotkey: "Mod+1", callback: setter("one") }, { hotkey: "Mod+2", callback: setter("two") }] },
          view: () => next(undefined)
        }),
      (h, next, key) => UseAppHotkeyList(h, { key, props: {}, view: next }),
      (h, next, key) => UseCustomHotkeys(h, { key, props: {}, view: next }),
      (h, next, key) => UseFormatForDisplay(h, { key, props: {}, view: next })
    ]
    return HotkeysProvider(h, {
      key: "provider",
      props: { appHotkeys: app, defaultOptions: { platform: "mac" } },
      view: () =>
        nest(h, hooks, ([apps, , , , list, custom, format]) =>
          UseHotkey(h, {
            key: "save",
            props: { hotkey: apps["doc.save"], callback: bumper("save") },
            view: () =>
              UseHotkey(h, {
                key: "open",
                props: { hotkey: apps["doc.open"], callback: bumper("open") },
                view: () =>
                  UseHotkeyRecorder(h, {
                    key: "recorder",
                    props: { onRecord: (hotkey: any) => custom.setCustomHotkey("doc.open", hotkey) },
                    view: (recorder) =>
                      UseHotkeyHint(h, {
                        key: "hint",
                        props: { hotkey: "Mod+S" },
                        view: (hint) => {
                          return h.div.attr("data-board", "").children(
                            h.output.attr("data-testid", "save").children(count("save")),
                            h.output.attr("data-testid", "open").children(count("open")),
                            h.output.attr("data-testid", "gg").children(count("gg")),
                            h.output.attr("data-testid", "escape").children(count("escape")),
                            h.output.attr("data-testid", "dialog-saves").children(count("dialog")),
                            h.output.attr("data-testid", "last").children(model.last),
                            h.output.attr("data-testid", "hint").children(String(hint)),
                            h.kbd.attr("data-testid", "label").children(format("Mod+S")),
                            h.output.attr("data-testid", "recording").children(`${recorder.isRecording}:${recorder.recordedHotkey ?? ""}`),
                            h.button.attr("data-testid", "toggle-escape").attr("type", "button").on("click", Message.ToggledEscape()).children(`escape ${model.escapeOn}`),
                            h.button.attr("data-testid", "toggle-dialog").attr("type", "button").on("click", Message.ToggledDialog()).children("dialog"),
                            h.button.attr("data-testid", "record").attr("type", "button").on("click", () => { recorder.startRecording(); return undefined }).children("record"),
                            h.button.attr("data-testid", "cancel").attr("type", "button").on("click", () => { recorder.cancelRecording(); return undefined }).children("cancel"),
                            h.button.attr("data-testid", "rebind").attr("type", "button").on("click", () => { custom.setCustomHotkey("doc.open", "Mod+E"); return undefined }).children("rebind"),
                            h.button.attr("data-testid", "reset").attr("type", "button").on("click", () => { custom.resetCustomHotkeys(); return undefined }).children("reset"),
                            h.ul.attr("data-testid", "list").children(
                              list.map((item: any) =>
                                h.li.key(item.appHotkey.id).children(
                                  `${item.appHotkey.meta?.name}:${item.appHotkey.hotkey ? format(item.appHotkey.hotkey) : "unassigned"}:${item.status}`
                                )
                              )
                            ),
                            model.dialog &&
                              HotkeysProvider(h, {
                                key: "dialog-provider",
                                props: { scope: "dialog", exclusive: true },
                                view: () =>
                                  UseHotkey(h, {
                                    key: "dialog-save",
                                    props: { hotkey: "Mod+S", callback: bumper("dialog") },
                                    view: () => h.section.attr("data-testid", "dialog").children("dialog")
                                  })
                              })
                          )
                        }
                      })
                  })
              })
          })
        )
    })
  }
})

export const mount = async (root: HTMLElement): Promise<{ readonly unmount: () => Promise<void> }> => {
  const scope = Effect.runSync(Scope.make())
  const mounted = await Effect.runPromise(mounting(BrowserHost.mountEffect(Board, {}, root, { head: false })).pipe(Scope.provide(scope)))
  sink = (message) => mounted.send(message)
  return { unmount: () => Effect.runPromise(Scope.close(scope, Exit.void)) }
}
