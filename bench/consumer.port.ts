import { mounting } from "../board/mounting.ts"
import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { HotkeysProvider, UseHotkey } from "../src/index.ts"

const Registered = Html.component({ name: "Registered", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HotkeysProvider(h, {
      key: "provider",
      props: {},
      view: () => UseHotkey(h, { key: "hotkey", props: { hotkey: "Mod+S", callback: () => {} }, view: () => h.div })
    })
})

const root = document.getElementById("root")
if (root !== null) {
  void Effect.runPromise(mounting(BrowserHost.mountEffect(Registered, {}, root, { head: false })).pipe(Scope.provide(Effect.runSync(Scope.make()))))
}
