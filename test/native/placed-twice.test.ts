import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import {
  HotkeyManager,
  HotkeysProvider,
  UseAppHotkeyList,
  UseAppHotkeys,
  UseCustomHotkeys,
  UseHotkey,
  UseHotkeyRecorder,
  defineAppHotkeys
} from "../../src/index.ts"

const Message = UiSchema.TaggedEnum({ Showed: { screen: Schema.Number } })

const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const press = (key: string): void => {
  for (const type of ["keydown", "keyup"]) {
    document.dispatchEvent(new KeyboardEvent(type, { key, ctrlKey: true, bubbles: true, cancelable: true }))
  }
}

const closers: Array<() => Promise<void>> = []

afterEach(async () => {
  for (const close of closers.splice(0)) await close()
  HotkeyManager.resetInstance()
})

const open = async (view: (h: any, screen: number) => any) => {
  const Page = Html.component({ name: "Page", model: Schema.Struct({ screen: Schema.Number }), message: Message }).make({
    init: () => ({ screen: 0 }),
    update: { Showed: ($, { screen }) => $.evolve({ screen: () => screen }) },
    view: (h, model) => view(h, model.screen)
  })
  const container = document.body.appendChild(document.createElement("div"))
  const scope = Effect.runSync(Scope.make())
  const root = Effect.runSync(
    (BrowserHost.mountEffect(Page as never, {} as never, container) as unknown as Effect.Effect<
      { readonly send: (message: typeof Message.Type) => void },
      never,
      Scope.Scope
    >).pipe(Scope.provide(scope))
  )
  closers.push(async () => {
    await Effect.runPromise(Scope.close(scope, Exit.void))
    container.remove()
  })
  await later(20)
  return {
    text: () => [...container.querySelectorAll("button")].map((button) => button.textContent).join(),
    click: async (index: number) => {
      container.querySelectorAll("button")[index]!.click()
      await later(20)
    },
    show: async (screen: number) => {
      root.send(Message.Showed({ screen }))
      await later(20)
    }
  }
}

const Card = Html.component({ name: "Card", model: Schema.Null, message: Schema.Never, slots: ["head", "body"] }).make({
  init: () => null,
  view: (h: any) => h.section.children(h.header.children(h.slots.head), h.main.children(h.slots.body))
} as never) as unknown as (h: any, options: any) => any

const inTwoSlots = (h: any, node: any) => Card(h, { slots: { head: node, body: node } })
const underTwoHotkeys = (h: any, node: any) =>
  h.div.children(...["Control+Y", "Control+Z"].map((hotkey) =>
    UseHotkey(h, { key: hotkey, props: { hotkey: hotkey as never, callback: () => {} } }, () => node)))

const recorder = (h: any) =>
  UseHotkeyRecorder(h, { key: "recorder", props: { recordBy: "key", onRecord: () => {} } as never }, (state) =>
    h.button.on("click", () => {
      state.startRecording()
      return undefined
    }).children(state.isRecording ? "recording" : `${state.recordedHotkey}`))

const apps = defineAppHotkeys({ "doc.open": { hotkey: "Control+O" } })
const provided = (h: any, key: string, hotkey: string, view: () => any) =>
  HotkeysProvider(h, { key, props: { appHotkeys: apps, customHotkeys: { "doc.open": hotkey } as never } }, view)

const recordInEach = async (shown: Awaited<ReturnType<typeof open>>) => {
  const seen = [shown.text()]
  for (const [index, key] of [[0, "b"], [1, "e"]] as const) {
    await shown.click(index)
    seen.push(shown.text())
    press(key)
    await later(20)
    seen.push(shown.text())
  }
  return seen
}

const eachItsOwn = ["null,null", "recording,null", "Mod+B,null", "Mod+B,recording", "Mod+B,Mod+E"]

describe("one call node that a view places twice, each place with its own state, as React", () => {
  it.each([
    ["two slots", inTwoSlots],
    ["the views of two hotkeys", underTwoHotkeys]
  ])("a recorder in %s", async (_name, twice) => {
    const shown = await open((h) => twice(h, recorder(h)))
    expect(await recordInEach(shown)).toEqual(eachItsOwn)
  })

  it("a recorder in two slots under a hotkey, also after an update of the owner", async () => {
    const shown = await open((h) => {
      const node = recorder(h)
      return UseHotkey(h, { key: "z", props: { hotkey: "Control+Z", callback: () => {} } }, () => inTwoSlots(h, node))
    })
    expect(await recordInEach(shown)).toEqual(eachItsOwn)
    await shown.show(1)
    expect(await recordInEach(shown)).toEqual([
      "Mod+B,Mod+E",
      "recording,Mod+E",
      "Mod+B,Mod+E",
      "Mod+B,recording",
      "Mod+B,Mod+E"
    ])
  })

  it("a recorder beside which the owner adds a hotkey while the first place records", async () => {
    const shown = await open((h, screen) =>
      h.div.children(
        screen === 1 ? UseHotkey(h, { key: "z", props: { hotkey: "Control+Z", callback: () => {} } }, () => h.i.children("z")) : "",
        inTwoSlots(h, recorder(h))
      ))
    await shown.click(0)
    await shown.show(1)
    expect(shown.text()).toBe("recording,null")
  })

  it.each([
    ["UseAppHotkeys", (h: any) => UseAppHotkeys(h, { key: "u", props: {} }, (all) => h.button.children(`${(all as any)["doc.open"].hotkey}`))],
    ["UseAppHotkeyList", (h: any) => UseAppHotkeyList(h, { key: "u", props: {} }, (list) => h.button.children(`${(list[0] as any).appHotkey?.hotkey}`))],
    ["UseCustomHotkeys", (h: any) => UseCustomHotkeys(h, { key: "u", props: {} }, (all) => h.button.children(`${(all.customHotkeys as any)["doc.open"]}`))]
  ])("%s under two providers", async (_name, call) => {
    const shown = await open((h) => {
      const node = call(h)
      return h.div.children(provided(h, "1", "Control+B", () => node), provided(h, "2", "Control+E", () => node))
    })
    expect(shown.text()).toBe("Control+B,Control+E")
  })

  it("a provider", async () => {
    const shown = await open((h) => inTwoSlots(h, provided(h, "p", "Control+B", () => recorder(h))))
    expect(await recordInEach(shown)).toEqual(eachItsOwn)
  })
})
