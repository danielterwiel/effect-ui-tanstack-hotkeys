import { differs, oracleProperty, pass } from "@tanstack/oracles"
import { render, fireEvent, act } from "effect-ui-harness"
import fc from "fast-check"
import { vi } from "vitest"
import { Custom, Rack, Scopes, Sequence, customApi, fired, press, registrations, reset, snapshot } from "./fixture.ts"
import { find, observeOrThrown } from "./support.ts"


type ScopeAction =
  | { readonly type: "press"; readonly key: "a" | "b" | "c" }
  | { readonly type: "toggle"; readonly field: "pageOn" | "dialogOn" | "dialogEnabled" }
  | { readonly type: "mode"; readonly mode: 0 | 1 | 2 }

const scopeActions: fc.Arbitrary<ScopeAction> = fc.oneof(
  fc.record({ type: fc.constant("press" as const), key: fc.constantFrom("a" as const, "b" as const, "c" as const) }),
  fc.record({ type: fc.constant("toggle" as const), field: fc.constantFrom("pageOn" as const, "dialogOn" as const, "dialogEnabled" as const) }),
  fc.record({ type: fc.constant("mode" as const), mode: fc.constantFrom(0 as const, 1 as const, 2 as const) })
)

const scopeModel = (plan: { readonly actions: ReadonlyArray<ScopeAction> }): ReadonlyArray<ReadonlyArray<number>> => {
  const state = { pageOn: false, dialogOn: false, dialogEnabled: true, mode: 0 }
  const counts = { a: 0, b: 0, c: 0 }
  const seen: Array<ReadonlyArray<number>> = []
  for (const action of plan.actions) {
    if (action.type === "toggle") state[action.field] = !state[action.field]
    else if (action.type === "mode") state.mode = action.mode
    else {
      const dialogActive = state.dialogOn && state.dialogEnabled
      const suspended = dialogActive && state.mode === 1
      const globalSuspended = dialogActive && state.mode >= 1
      if (action.key === "a" && !globalSuspended) counts.a += 1
      if (action.key === "b" && state.pageOn && !suspended) counts.b += 1
      if (action.key === "c" && dialogActive) counts.c += 1
    }
    seen.push([counts.a, counts.b, counts.c])
  }
  return seen
}

oracleProperty<{ readonly actions: ReadonlyArray<ScopeAction> }, ReadonlyArray<ReadonlyArray<number>>>({
  id: "hotkeys.scopes",
  law: {
    statement:
      "A hotkey fires only while its provider's scope is active; a provider with exclusive suspends every other scope, global included, except the scopes in its allow list; a provider that is disabled or unmounted activates nothing.",
    authority: "The React original: HotkeysProvider scopes, exclusive and enabled in react-hotkeys 0.22.0 and its scopes tests.",
    limits: "One page provider, one dialog provider, the three exclusive modes; no nested scopes below the dialog."
  },
  owns: ["src/HotkeysProvider.ts", "src/binding.ts", "src/useHotkey.ts", "src/useHotkeys.ts"],
  histories: {
    arbitrary: fc.record({ actions: fc.array(scopeActions, { maxLength: 14 }) }),
    runs: 40,
    fixedSeeds: [1, 2],
    fixed: [
      {
        name: "dialog suspends global",
        history: {
          actions: [
            { type: "press", key: "a" },
            { type: "toggle", field: "dialogOn" },
            { type: "mode", mode: 1 },
            { type: "press", key: "a" },
            { type: "press", key: "c" }
          ]
        }
      }
    ]
  },
  model: scopeModel,
  driver: (plan, observe) =>
    observeOrThrown(observe, "counts after every action", () => {
      reset()
      const view = render(Scopes)
      const seen: Array<ReadonlyArray<number>> = []
      for (const action of plan.actions) {
        if (action.type === "toggle") fireEvent.click(find(view.container, action.field))
        else if (action.type === "mode") fireEvent.click(find(view.container, `mode${action.mode}`))
        else press(action.key)
        seen.push([fired.a, fired.b, fired.c])
      }
      view.unmount()
      return seen
    }),
  check: (_plan, observations, expected) => differs("counts after every action", "scopes", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "exclusive ignored",
      law: "scopes",
      history: { fixed: "dialog suspends global" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [[1, 0, 0], [1, 0, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1]] }))
    }
  ]
})

type RackAction =
  | { readonly type: "press"; readonly index: 0 | 1 | 2 }
  | { readonly type: "present"; readonly index: 0 | 1 | 2 }
  | { readonly type: "enabled"; readonly index: 0 | 1 | 2 }

const rackActions: fc.Arbitrary<RackAction> = fc.record({
  type: fc.constantFrom("press" as const, "present" as const, "enabled" as const),
  index: fc.constantFrom(0 as const, 1 as const, 2 as const)
})

oracleProperty<{ readonly actions: ReadonlyArray<RackAction> }, ReadonlyArray<ReadonlyArray<number>>>({
  id: "hotkeys.registrations",
  law: {
    statement:
      "After every change of the list given to UseHotkeys, the manager holds one registration per hotkey in the list, a disabled hotkey stays registered and stays silent, and a key fires its callback once per press while it is in the list and enabled.",
    authority: "The React original: useHotkeys registers, updates and removes registrations after each render; enabled: false keeps the registration and only suppresses firing.",
    limits: "Three plain chords on the document; no targets, sequences or app hotkeys."
  },
  owns: ["src/useHotkeys.ts", "src/binding.ts"],
  histories: {
    arbitrary: fc.record({ actions: fc.array(rackActions, { maxLength: 16 }) }),
    runs: 40,
    fixedSeeds: [1, 2],
    fixed: [{ name: "drop and silence", history: { actions: [{ type: "present", index: 0 }, { type: "press", index: 0 }, { type: "enabled", index: 1 }, { type: "press", index: 1 }, { type: "press", index: 2 }] } }]
  },
  model: (plan) => {
    const present = [true, true, true]
    const enabled = [true, true, true]
    const fires = [0, 0, 0]
    const seen: Array<ReadonlyArray<number>> = []
    for (const action of plan.actions) {
      if (action.type === "present") present[action.index] = !present[action.index]
      else if (action.type === "enabled") enabled[action.index] = !enabled[action.index]
      else if (present[action.index] && enabled[action.index]) fires[action.index] = (fires[action.index] ?? 0) + 1
      seen.push([present.filter(Boolean).length, ...fires])
    }
    return seen
  },
  driver: (plan, observe) =>
    observeOrThrown(observe, "registrations and fires after every action", () => {
      reset()
      const view = render(Rack)
      const keys = ["j", "k", "l"] as const
      const seen: Array<ReadonlyArray<number>> = []
      for (const action of plan.actions) {
        if (action.type === "present") fireEvent.click(find(view.container, `present${action.index}`))
        else if (action.type === "enabled") fireEvent.click(find(view.container, `enabled${action.index}`))
        else press(keys[action.index]!)
        seen.push([registrations(), fired.j, fired.k, fired.l])
      }
      view.unmount()
      return seen
    }),
  check: (_plan, observations, expected) =>
    differs("registrations and fires after every action", "registrations", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "disabled hotkeys unregistered",
      law: "registrations",
      history: { fixed: "drop and silence" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [[2, 0, 0, 0], [2, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 1]] }))
    }
  ]
})

type SequenceAction = "g" | "h" | "x" | "wait" | "pause"

oracleProperty<{ readonly actions: ReadonlyArray<SequenceAction> }, ReadonlyArray<number>>({
  id: "hotkeys.sequences",
  law: {
    statement:
      "A sequence G then H fires once when H follows G within its timeout; any other key between them, or a pause longer than the timeout, starts it over, and G pressed again starts a new attempt.",
    authority: "The React original: useHotkey with a sequence and a timeout option, registered through the same core.",
    limits: "One two-step sequence, timeout 300 ms; pauses of 120 and 400 ms only."
  },
  owns: ["src/useHotkey.ts", "src/binding.ts", "src/useHotkeys.ts"],
  histories: {
    arbitrary: fc.record({ actions: fc.array(fc.constantFrom<SequenceAction>("g", "h", "x", "wait", "pause"), { maxLength: 14 }) }),
    runs: 50,
    fixedSeeds: [1, 2],
    fixed: [{ name: "slow then quick", history: { actions: ["g", "pause", "h", "g", "h", "g", "g", "h"] } }]
  },
  model: (plan) => {
    let progress = 0
    let idle = 0
    let total = 0
    const seen: Array<number> = []
    for (const action of plan.actions) {
      if (action === "wait") idle += 120
      else if (action === "pause") idle += 400
      else {
        if (progress === 1 && idle >= 300) progress = 0
        if (progress === 1 && action === "h") {
          total += 1
          progress = 0
        } else progress = action === "g" ? 1 : 0
        idle = 0
      }
      if (progress === 1 && idle >= 300) progress = 0
      seen.push(total)
    }
    return seen
  },
  driver: (plan, observe) =>
    observeOrThrown(observe, "completions after every action", () => {
      vi.useFakeTimers()
      try {
        reset()
        const view = render(Sequence)
        const seen: Array<number> = []
        for (const action of plan.actions) {
          if (action === "wait") act(() => void vi.advanceTimersByTime(120))
          else if (action === "pause") act(() => void vi.advanceTimersByTime(400))
          else press(action)
          seen.push(fired.seq)
        }
        view.unmount()
        return seen
      } finally {
        vi.useRealTimers()
      }
    }),
  check: (_plan, observations, expected) => differs("completions after every action", "sequence", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "timeout ignored",
      law: "sequence",
      history: { fixed: "slow then quick" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [0, 0, 1, 1, 2, 2, 2, 3] }))
    }
  ]
})

type CustomAction =
  | { readonly type: "set"; readonly id: "doc.save" | "doc.open"; readonly key: "e" | "p" | "s" | "o" | null }
  | { readonly type: "reset"; readonly id: "doc.save" | "doc.open" }
  | { readonly type: "resetAll" }
  | { readonly type: "press"; readonly key: "s" | "o" | "e" | "p" }

const customActions: fc.Arbitrary<CustomAction> = fc.oneof(
  fc.record({
    type: fc.constant("set" as const),
    id: fc.constantFrom("doc.save" as const, "doc.open" as const),
    key: fc.constantFrom("e" as const, "p" as const, "s" as const, "o" as const, null)
  }),
  fc.record({ type: fc.constant("reset" as const), id: fc.constantFrom("doc.save" as const, "doc.open" as const) }),
  fc.record({ type: fc.constant("resetAll" as const) }),
  fc.record({ type: fc.constant("press" as const), key: fc.constantFrom("s" as const, "o" as const, "e" as const, "p" as const) })
)

const defaults = { "doc.save": "s", "doc.open": "o" } as const

oracleProperty<{ readonly actions: ReadonlyArray<CustomAction> }, ReadonlyArray<ReadonlyArray<unknown>>>({
  id: "hotkeys.custom",
  law: {
    statement:
      "An app hotkey fires on its effective hotkey, which is the user's custom hotkey when one is set and the declared one otherwise; a rebinding that collides with another app hotkey changes nothing; saved custom hotkeys hold only what differs from the declaration.",
    authority: "The React original: useCustomHotkeys and registrations of app hotkeys by useHotkey move with custom hotkeys.",
    limits: "Two app hotkeys, four keys, Mod mapped to Meta by the provider's platform."
  },
  owns: ["src/useAppHotkeys.ts", "src/HotkeysProvider.ts", "src/binding.ts", "src/useHotkey.ts"],
  histories: {
    arbitrary: fc.record({ actions: fc.array(customActions, { maxLength: 12 }) }),
    runs: 40,
    fixedSeeds: [1, 2],
    fixed: [{ name: "rebind and collide", history: { actions: [{ type: "set", id: "doc.save", key: "e" }, { type: "press", key: "e" }, { type: "set", id: "doc.open", key: "e" }, { type: "press", key: "o" }] } }]
  },
  model: (plan) => {
    const custom: Record<string, string> = {}
    const effective = (id: "doc.save" | "doc.open") => custom[id] ?? defaults[id]
    const fires = { save: 0, open: 0 }
    const seen: Array<ReadonlyArray<unknown>> = []
    for (const action of plan.actions) {
      if (action.type === "set") {
        const others = (["doc.save", "doc.open"] as const).filter((id) => id !== action.id)
        const collides = action.key !== null && others.some((id) => effective(id) === action.key)
        if (!collides) {
          if (action.key === null) custom[action.id] = ""
          else if (action.key === defaults[action.id]) delete custom[action.id]
          else custom[action.id] = action.key
        }
      } else if (action.type === "reset") delete custom[action.id]
      else if (action.type === "resetAll") for (const id of Object.keys(custom)) delete custom[id]
      else {
        if (effective("doc.save") === action.key) fires.save += 1
        if (effective("doc.open") === action.key) fires.open += 1
      }
      seen.push([fires.save, fires.open, Object.keys(custom).sort()])
    }
    return seen
  },
  driver: (plan, observe) =>
    observeOrThrown(observe, "fires and saved keys after every action", () => {
      reset()
      const view = render(Custom)
      const seen: Array<ReadonlyArray<unknown>> = []
      for (const action of plan.actions) {
        const api = customApi.current!
        if (action.type === "set") act(() => void api.setCustomHotkey(action.id, action.key === null ? null : `Mod+${action.key.toUpperCase()}`))
        else if (action.type === "reset") act(() => void api.resetCustomHotkey(action.id))
        else if (action.type === "resetAll") act(() => void api.resetCustomHotkeys())
        else press(action.key, { metaKey: true })
        seen.push([fired.save, fired.open, Object.keys(customApi.current!.customHotkeys).sort()])
      }
      view.unmount()
      return seen
    }),
  check: (_plan, observations, expected) => differs("fires and saved keys after every action", "custom", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "collision allowed",
      law: "custom",
      history: { fixed: "rebind and collide" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [[0, 0, ["doc.save"]], [1, 0, ["doc.save"]], [1, 0, ["doc.open", "doc.save"]], [1, 0, ["doc.open", "doc.save"]]] }))
    }
  ]
})

