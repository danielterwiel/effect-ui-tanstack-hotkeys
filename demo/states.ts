import type { DemoState } from "../scripts/screens/types.ts"

const press = (key: string): ["press", string] => ["press", key]
const click = (id: string): ["click", string] => ["click", `[data-testid=${id}]`]

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [] },
  { name: "after saves and a sequence", steps: [press("Meta+s"), press("Meta+s"), press("g"), press("g"), press("Meta+1")] },
  { name: "dialog open, other scopes suspended", steps: [press("Meta+s"), click("toggle-dialog"), press("Meta+s"), press("Meta+o")] },
  { name: "rebound and recording", steps: [click("rebind"), press("Meta+e"), click("record")] }
]
