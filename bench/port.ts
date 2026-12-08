import { mounting } from "../board/mounting.ts"
import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import type { BenchCases } from "../scripts/bench/types.ts"
import { HotkeysProvider, UseHotkeys } from "../src/index.ts"
import { hotkeys, run, settle } from "./shared.ts"

const counter = { count: 0 }
const definitions = hotkeys.map((hotkey) => ({
  hotkey: hotkey as never,
  callback: () => {
    counter.count += 1
  }
}))

const Registered = Html.component({ name: "Registered", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "provider",
      props: {},
      view: () =>
        UseHotkeys(h, {
          key: "hotkeys",
          props: { hotkeys: definitions, commonOptions: { platform: "windows" } },
          view: () => h.div.attr("data-registered", "")
        })
    })
})

const mount = async (root: HTMLElement): Promise<void> => {
  counter.count = 0
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(mounting(BrowserHost.mountEffect(Registered, {}, root, { head: false })).pipe(Scope.provide(scope)))
  await settle()
}

export const cases: BenchCases = {
  "first mount": mount,
  "1,000 key events": async (root) => {
    await mount(root)
    await run(counter)
  }
}
