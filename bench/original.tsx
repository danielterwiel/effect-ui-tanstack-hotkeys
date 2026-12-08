import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { HotkeysProvider, useHotkeys } from "@tanstack/react-hotkeys"
import type { BenchCases } from "../scripts/bench/types.ts"
import { hotkeys, run, settle } from "./shared.ts"

const counter = { count: 0 }
const definitions = hotkeys.map((hotkey) => ({
  hotkey: hotkey as never,
  callback: () => {
    counter.count += 1
  }
}))

const Registered = () => {
  useHotkeys(definitions, { platform: "windows" })
  return <div data-registered="" />
}

const mount = async (root: HTMLElement): Promise<void> => {
  counter.count = 0
  flushSync(() => {
    createRoot(root).render(
      <HotkeysProvider>
        <Registered />
      </HotkeysProvider>
    )
  })
  await settle()
}

export const cases: BenchCases = {
  "first mount": mount,
  "1,000 key events": async (root) => {
    await mount(root)
    await run(counter)
  }
}
