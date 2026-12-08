import type { OracleSuite, Step } from "./kit/types.ts"

const click = (id: string): Step => ({ type: "click", target: `[data-testid=${id}]` })
const key = (name: string): Step => ({ type: "key", key: name })

export const suite: OracleSuite = {
  scenarios: [
    { name: "app hotkeys fire their callbacks", subject: "board", steps: [key("Meta+s"), key("Meta+s"), key("Meta+o"), key("Control+s")] },
    { name: "a sequence needs both steps", subject: "board", steps: [key("g"), key("g"), key("g"), key("x"), key("g"), key("g")] },
    { name: "a disabled hotkey stays quiet", subject: "board", steps: [key("Escape"), click("toggle-escape"), key("Escape"), click("toggle-escape"), key("Escape")] },
    { name: "useHotkeys registers several", subject: "board", steps: [key("Meta+1"), key("Meta+2"), key("Meta+1")] },
    {
      name: "an exclusive scope suspends the others",
      subject: "board",
      steps: [key("Meta+s"), click("toggle-dialog"), key("Meta+s"), key("Meta+o"), click("toggle-dialog"), key("Meta+o"), key("Meta+s")]
    },
    {
      name: "a custom hotkey moves the registration",
      subject: "board",
      steps: [click("rebind"), key("Meta+o"), key("Meta+e"), click("reset"), key("Meta+o"), key("Meta+e")]
    },
    { name: "a hotkey set from a click works at once", subject: "board", steps: [click("rebind"), key("Meta+e"), key("Meta+e")] },
    { name: "the recorder records a chord", subject: "board", steps: [click("record"), key("Meta+k"), key("Meta+k"), click("record"), key("Escape")] },
    { name: "the recorder can be cancelled", subject: "board", steps: [click("record"), click("cancel"), key("Meta+k")] },
    { name: "a recorded hotkey rebinds an app hotkey", subject: "board", steps: [click("record"), key("Meta+k"), key("Meta+o"), key("Meta+k")] }
  ],
  generated: [
    {
      name: "random keys and clicks",
      subject: "board",
      alphabet: [
        key("Meta+s"),
        key("Meta+o"),
        key("Meta+1"),
        key("Meta+2"),
        key("Meta+e"),
        key("g"),
        key("Escape"),
        click("toggle-escape"),
        click("toggle-dialog"),
        click("rebind"),
        click("reset"),
        click("record"),
        click("cancel")
      ],
      sequences: 25,
      maxLength: 12
    }
  ],
  ignore: []
}
