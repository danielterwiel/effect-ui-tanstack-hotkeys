import { Schema } from "effect"
import { HotkeyManager } from "@tanstack/hotkeys"
import { Html } from "effect/ui/html"
import { mountProduction, nextTask } from "../../harness/src/production.ts"
import { HotkeysProvider, UseHotkey } from "../../src/index.ts"

const calls: Array<string> = []

const Smoke = Html.component({ name: "Smoke", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "provider",
      props: { defaultOptions: { platform: "mac" } },
      view: () =>
        UseHotkey(h, {
          key: "hotkey",
          props: { hotkey: "Mod+S", callback: () => void calls.push("save") },
          view: () => h.div.attr("data-smoke", "")
        })
    })
})

describe("production scheduling", () => {
  afterEach(() => {
    HotkeyManager.resetInstance()
    calls.length = 0
  })

  it("registers after the page's own scheduling and unregisters on unmount", async () => {
    const mounted = await mountProduction(Smoke, {})
    await nextTask()
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", metaKey: true, bubbles: true }))
    expect(calls).toEqual(["save"])
    expect(HotkeyManager.getInstance().registrations.state.size).toBe(1)
    await mounted.unmount()
    expect(HotkeyManager.getInstance().registrations.state.size).toBe(0)
  })
})

