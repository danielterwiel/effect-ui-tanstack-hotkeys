import type { BenchPlan } from "../scripts/bench/types.ts"

export const plan: BenchPlan = {
  runs: 12,
  cases: [
    { name: "first mount", note: "a provider and a component that registers 100 hotkeys" },
    { name: "1,000 key events", note: "1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted" }
  ]
}
