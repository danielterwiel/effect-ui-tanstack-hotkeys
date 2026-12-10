export type Case =
  | "swap"
  | "swap with a fallback"
  | "places"
  | "screens under a provider"
  | "nested place"
  | "provider key"
  | "registration fails"
  | "siblings"
  | "siblings with a fallback"
  | "three siblings"
  | "nested calls"
  | "broken first sibling"
  | "stays and leaves"
  | "recorder in two slots"
  | "app hotkey under two providers"

export type Conflict = "warn" | "error" | "replace" | "allow"

export interface CaseParams {
  readonly of: Case
  readonly conflict?: Conflict
}

export const needsTheHotkeyTaken = (of: Case): boolean => of === "registration fails" || of === "three siblings"

export const press = (key: string): void => {
  for (const type of ["keydown", "keyup"]) {
    document.dispatchEvent(new KeyboardEvent(type, { key, ctrlKey: true, bubbles: true, cancelable: true }))
  }
}

export const passingOnWarnings = (callback: (name: string) => (...args: ReadonlyArray<unknown>) => void): void => {
  const { warn } = console
  console.warn = (...args: ReadonlyArray<unknown>) => {
    const text = String(args[0])
    if (text.includes("already")) callback("warned")(text)
    else warn(...args)
  }
}
