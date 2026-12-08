export const hotkeys: ReadonlyArray<string> = Array.from({ length: 100 }, (_, index) => {
  const keys = "abcdefghijklmnopqrstuvwxyz0123456789"
  const key = keys[index % keys.length]!
  return index < 36 ? `Control+${key}` : index < 72 ? `Alt+${key}` : `Control+Alt+${key}`
})

export const fire = (hotkey: string): void => {
  const parts = hotkey.split("+")
  const key = parts[parts.length - 1]!
  const init = { key, bubbles: true, ctrlKey: parts.includes("Control"), altKey: parts.includes("Alt") }
  document.dispatchEvent(new KeyboardEvent("keydown", init))
  document.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }))
}

export const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

export const run = async (counter: { count: number }): Promise<void> => {
  for (let index = 0; index < 1000; index += 1) fire(hotkeys[index % hotkeys.length]!)
  if (counter.count !== 1000) throw new Error(`${counter.count} callbacks ran, 1000 expected`)
}
