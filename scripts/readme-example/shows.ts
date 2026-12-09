import assert from "node:assert/strict"
import type { Page } from "./usage.ts"

export const shows = async (page: Page): Promise<string> => {
  const text = (selector: string): string | null | undefined => page.document.querySelector(`#root ${selector}`)?.textContent
  const key = (type: "keydown" | "keyup"): void => {
    page.document.dispatchEvent(new page.window.KeyboardEvent(type, { key: "s", code: "KeyS", ctrlKey: true, bubbles: true, cancelable: true }))
  }
  const press = (): void => {
    key("keydown")
    key("keyup")
  }
  const button = await page.until("the button", () => page.document.querySelector<HTMLButtonElement>("#root button"))
  await page.until("the button's first text", () => (text("button") === "Record a shortcut" ? button : null))
  assert.equal(text("output"), "None recorded")
  assert.equal(page.document.title, "")

  await page.until("the title after Control+S", () => {
    press()
    return page.document.title === "Saved" ? button : null
  })
  assert.equal(text("output"), "None recorded")

  page.document.title = ""
  button.click()
  await page.until("the button while it records", () => (text("button") === "Press a shortcut" ? button : null))
  press()
  await page.until("the recorded shortcut", () => (text("output") === "Mod+S" ? button : null))
  assert.equal(page.document.title, "")
  assert.equal(text("button"), "Record a shortcut")
  return 'a button "Record a shortcut" and "None recorded"; Control+S sets the page title to "Saved"; after a click the button reads "Press a shortcut", and the next Control+S is recorded and shown as "Mod+S" in place of "None recorded" without running the hotkey'
}
