import { Schema } from "effect"
import { HotkeyManager, defineAppHotkeys } from "@tanstack/hotkeys"
import { Html } from "effect/ui/html"
import { mountProduction } from "../../harness/src/production.ts"
import { HotkeysProvider, UseCustomHotkeys, UseHotkey } from "../../src/index.ts"

const app = defineAppHotkeys({ "doc.open": { hotkey: "Mod+O" } })
const calls: Array<string> = []

const Rebind = Html.component({ name: "Rebind", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "provider",
      props: { appHotkeys: app, defaultOptions: { platform: "mac" } },
      view: () =>
        UseCustomHotkeys(h, {
          key: "custom",
          props: {},
          view: (custom) =>
            UseHotkey(h, {
              key: "open",
              props: { hotkey: app["doc.open"], callback: () => void calls.push("open") },
              view: () =>
                h.button
                  .attr("data-testid", "rebind")
                  .on("click", () => {
                    custom.setCustomHotkey("doc.open", "Mod+E")
                    return undefined
                  })
                  .children("rebind")
            })
        })
    })
})

const press = (key: string) =>
  document.dispatchEvent(new KeyboardEvent("keydown", { key, metaKey: true, bubbles: true }))

describe("a custom hotkey set inside a click", () => {
  afterEach(() => {
    HotkeyManager.resetInstance()
    calls.length = 0
  })

  it("is registered before the next task", async () => {
    const mounted = await mountProduction(Rebind, {})
    await vi.waitFor(() => expect(HotkeyManager.getInstance().registrations.state.size).toBe(1))
    mounted.container.querySelector<HTMLElement>("[data-testid=rebind]")!.click()
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
    press("e")
    expect(calls).toEqual(["open"])
    await mounted.unmount()
  })
})
