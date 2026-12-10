import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction, nextTask } from "../../harness/src/production.ts"
import { HotkeyManager, UseHotkey } from "../../src/index.ts"

it("a hotkey whose target is filled when the view is mounted answers on that element", async () => {
  const target: { current: HTMLElement | null } = { current: null }
  const calls: Array<string> = []
  const Fill = Mount.make("Fill", {}, (node: HTMLElement) =>
    Effect.sync(() => {
      target.current = node
      return Component.noop
    }))
  const callback = () => void calls.push("save")
  const Page = Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      UseHotkey(h, { props: { hotkey: "Control+S", callback, options: { target } } }, () =>
        h.section.onMount(Fill()).children("here"))
  })
  const page = await mountProduction(Page, {})
  await vi.waitFor(() => expect(HotkeyManager.getInstance().registrations.state.size).toBe(1))
  await nextTask()
  const press = (node: EventTarget) =>
    node.dispatchEvent(new KeyboardEvent("keydown", { key: "s", ctrlKey: true, bubbles: true }))
  press(document)
  expect(calls).toEqual([])
  press(page.container.querySelector("section")!)
  expect(calls).toEqual(["save"])
  await page.unmount()
  HotkeyManager.resetInstance()
})
