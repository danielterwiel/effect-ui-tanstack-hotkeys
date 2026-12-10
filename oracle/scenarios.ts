import type { Json, OracleSuite, Scenario, Step } from "./kit/types.ts"
import type { CaseParams } from "./cases.ts"

const click = (id: string): Step => ({ type: "click", target: `[data-testid=${id}]` })
const key = (name: string): Step => ({ type: "key", key: name })

const show = (screen: number): Step => ({ type: "call", command: "show", args: [screen] })
const registered: Step = { type: "call", command: "registered" }

const of = (params: CaseParams, steps: ReadonlyArray<Step>): Scenario => ({
  name: `${params.of}${params.conflict ? `, ${params.conflict}` : ""}`,
  subject: "cases",
  params: params as unknown as Json,
  steps: [registered, ...steps]
})

const s = key("Control+s")
const clickIn = (place: string): Step => ({ type: "click", target: `${place} button` })
const recordInEach = [clickIn("header"), key("Control+b"), clickIn("main"), key("Control+e")]
const toTheNextAndBack = [s, show(1), s, registered, show(0), s, registered]

const cases: ReadonlyArray<Scenario> = [
  of({ of: "swap" }, toTheNextAndBack),
  of({ of: "swap", conflict: "error" }, toTheNextAndBack),
  of({ of: "swap", conflict: "replace" }, toTheNextAndBack),
  of({ of: "swap with a fallback", conflict: "error" }, toTheNextAndBack),
  of({ of: "places", conflict: "error" }, toTheNextAndBack),
  of({ of: "places", conflict: "replace" }, toTheNextAndBack),
  of({ of: "screens under a provider" }, toTheNextAndBack),
  of({ of: "nested place" }, toTheNextAndBack),
  of({ of: "nested place", conflict: "error" }, toTheNextAndBack),
  of({ of: "provider key" }, [key("Control+o"), show(1), key("Control+o"), registered]),
  of({ of: "registration fails" }, [s, registered]),
  of({ of: "siblings" }, [s, registered]),
  of({ of: "siblings", conflict: "replace" }, [s, registered]),
  of({ of: "siblings with a fallback", conflict: "error" }, [s, registered, show(1), s, registered]),
  of({ of: "three siblings" }, [key("Control+a"), s, key("Control+e"), registered]),
  of({ of: "nested calls", conflict: "replace" }, [s, show(1), s, registered]),
  of({ of: "broken first sibling" }, [s, registered]),
  of({ of: "stays and leaves", conflict: "error" }, [...toTheNextAndBack.slice(0, 4), key("Control+e")]),
  of({ of: "recorder in two slots" }, [...recordInEach, show(1), ...recordInEach]),
  of({ of: "app hotkey under two providers" }, [show(1), registered])
]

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
    { name: "a recorded hotkey rebinds an app hotkey", subject: "board", steps: [click("record"), key("Meta+k"), key("Meta+o"), key("Meta+k")] },
    ...cases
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
