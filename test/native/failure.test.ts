import { Cause, Schema } from "effect"
import { UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "../../harness/src/production.ts"
import {
  defineAppHotkeys,
  getHotkeyManager,
  HotkeyManager,
  HotkeysProvider,
  UseAppHotkeyList,
  UseAppHotkeys,
  UseCustomHotkeys,
  UseFormatForDisplay,
  UseHotkey,
  UseHotkeyHint,
  UseHotkeyRecorder,
  UseHotkeys
} from "../../src/index.ts"

const appHotkeys = defineAppHotkeys({ "doc.open": { hotkey: "Mod+O" } })

const Message = UiSchema.TaggedEnum({ Broken: {}, Failed: { reason: Schema.String } })

type Msg = typeof Message.Type
type Guard = Pick<Parameters<typeof UseHotkeyHint<Msg>>[1], "fallback" | "onFailure">

const onFailure: Guard["onFailure"] = (failure) =>
  Message.Failed({ reason: (Cause.squash(failure.cause) as Error).message })

const ignored = () => {}

const calls: Record<string, (h: Html.H<Msg>, guard: Guard, view: () => View.Content<Msg, never>) => View.Child<Msg>> = {
  UseHotkey: (h, guard, view) => UseHotkey(h, { ...guard, props: { hotkey: "Control+S", callback: ignored } }, view),
  UseHotkeys: (h, guard, view) => UseHotkeys(h, { ...guard, props: { hotkeys: [{ hotkey: "Control+S", callback: ignored }] } }, view),
  UseAppHotkeys: (h, guard, view) => UseAppHotkeys(h, { ...guard, props: {} }, view),
  UseAppHotkeyList: (h, guard, view) => UseAppHotkeyList(h, { ...guard, props: {} }, view),
  UseCustomHotkeys: (h, guard, view) => UseCustomHotkeys(h, { ...guard, props: {} }, view),
  UseFormatForDisplay: (h, guard, view) => UseFormatForDisplay(h, { ...guard, props: {} }, view),
  UseHotkeyHint: (h, guard, view) => UseHotkeyHint(h, { ...guard, props: { hotkey: "Control+S" } }, view),
  UseHotkeyRecorder: (h, guard, view) => UseHotkeyRecorder(h, { ...guard, props: { onRecord: ignored } }, view)
}

const pageWith = (place: (typeof calls)[string], guard: (h: Html.H<Msg>) => Guard, brokenFromTheStart = false) =>
  Html.component({
    name: "Page",
    model: Schema.Struct({ broken: Schema.Boolean, reasons: Schema.Array(Schema.String) }),
    message: Message
  }).make({
    init: () => ({ broken: brokenFromTheStart, reasons: [] }),
    update: {
      Broken: ($) => $.evolve({ broken: () => true }),
      Failed: ($, { reason }) => $.evolve({ reasons: (reasons) => [...reasons, reason] })
    },
    view: (h, model) =>
      HotkeysProvider(h, { props: { appHotkeys } }, () =>
        h.div.children(
          h.button.on("click", Message.Broken()).children("break"),
          h.output.children(model.reasons.join(",")),
          place(h, guard(h), () => {
            if (model.broken) throw new Error("the view threw")
            return h.p.children("drawn")
          })
        ))
  })

const registered = (): number => getHotkeyManager().registrations.state.size

const settled = () => new Promise((resolve) => setTimeout(resolve, 30))

describe("a view that throws", () => {
  afterEach(() => HotkeyManager.resetInstance())

  it.each(Object.keys(calls))("%s with onFailure alone: the owner gets the message once and stays, the call's place is empty", async (name) => {
    const page = await mountProduction(pageWith(calls[name]!, () => ({ onFailure })), {})
    await settled()
    expect(page.container.querySelector("p")?.textContent).toBe("drawn")
    page.container.querySelector("button")!.click()
    await settled()
    expect(page.container.querySelector("output")?.textContent).toBe("the view threw")
    expect(page.container.querySelector("p")).toBeNull()
    expect(registered()).toBe(0)
    await page.unmount()
  })

  it("with fallback and onFailure: the fallback is drawn and the owner gets the message once", async () => {
    const guard = (h: Html.H<Msg>): Guard => ({ onFailure, fallback: () => h.p.children("instead") })
    const page = await mountProduction(pageWith(calls.UseHotkey!, guard), {})
    await settled()
    page.container.querySelector("button")!.click()
    await settled()
    expect(page.container.querySelector("output")?.textContent).toBe("the view threw")
    expect(page.container.querySelector("p")?.textContent).toBe("instead")
    expect(registered()).toBe(0)
    await page.unmount()
  })

  it("in its first render: the hotkey of the call is never registered, and the next page's is at once", async () => {
    const broken = await mountProduction(pageWith(calls.UseHotkey!, () => ({ onFailure }), true), {})
    await settled()
    expect(broken.container.querySelector("output")?.textContent).toBe("the view threw")
    expect(registered()).toBe(0)
    const page = await mountProduction(pageWith(calls.UseHotkey!, () => ({ onFailure })), {})
    expect(registered()).toBe(1)
    await page.unmount()
    await broken.unmount()
  })
})
