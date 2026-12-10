import { Cause, Context, Deferred, Effect, Exit, Layer, Schema, Scheduler, Scope } from "effect"
import { Command, Component, Mount, Renderer, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { HotkeyManager, HotkeysProvider, UseAppHotkeys, UseHotkey, UseHotkeyHint, UseHotkeys, defineAppHotkeys } from "../../src/index.ts"

const Message = UiSchema.TaggedEnum({ Showed: { screen: Schema.Number }, Failed: { why: Schema.String } })

type Guard = Record<string, unknown>
type Conflict = "warn" | "error" | "replace" | "allow"

const page = (view: (h: any, screen: number, why: string) => any, name = "Page") =>
  Html.component({
    name,
    model: Schema.Struct({ screen: Schema.Number, why: Schema.String }),
    message: Message
  }).make({
    init: () => ({ screen: 0, why: "" }),
    update: {
      Showed: ($, { screen }) => $.evolve({ screen: () => screen }),
      Failed: ($, { why }) => $.evolve({ why: () => why })
    },
    view: (h, model) => view(h, model.screen, model.why)
  })

const nothing = () => {}
const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const nextTask = () => later(0)
const registered = () => HotkeyManager.getInstance().registrations.state.size
const order = () =>
  [...HotkeyManager.getInstance().registrations.state.values()].map((registration) => registration.options.meta?.name).join(",")

const press = (key = "s"): void => {
  for (const type of ["keydown", "keyup"]) {
    document.dispatchEvent(new KeyboardEvent(type, { key, ctrlKey: true, bubbles: true, cancelable: true }))
  }
}

const steppedScheduler = () => {
  const queue: Array<() => void> = []
  const dispatcher: Scheduler.SchedulerDispatcher = {
    scheduleTask: (task) => void queue.push(task),
    flush: () => {
      while (queue.length > 0) queue.shift()!()
    }
  }
  const scheduler: Scheduler.Scheduler = { executionMode: "async", shouldYield: () => false, makeDispatcher: () => dispatcher }
  return {
    scheduler,
    step: () => queue.shift()?.(),
    drain: async () => {
      let quiet = 0
      while (quiet < 4) {
        await nextTask()
        if (queue.length > 0) {
          queue.shift()!()
          quiet = 0
        } else quiet++
      }
    }
  }
}

const closers: Array<() => Promise<void>> = []

const open = (component: Component.Any, scheduler?: Scheduler.Scheduler) => {
  const container = document.body.appendChild(document.createElement("div"))
  const scope = Effect.runSync(Scope.make())
  const mounting = (BrowserHost.mountEffect(component as never, {} as never, container) as unknown as Effect.Effect<
    { readonly send: (message: typeof Message.Type) => void },
    never,
    Scope.Scope
  >).pipe(Scope.provide(scope))
  const root = Effect.runSync(scheduler === undefined ? mounting : Effect.provideService(mounting, Scheduler.Scheduler, scheduler))
  let closed = false
  const close = async () => {
    if (closed) return
    closed = true
    await Effect.runPromise(Scope.close(scope, Exit.void))
    container.remove()
  }
  closers.push(close)
  return { container, close, show: (screen: number) => root.send(Message.Showed({ screen })) }
}

let warnings: Array<string> = []
let log: Array<string> = []

beforeEach(() => {
  warnings = []
  log = []
  vi.spyOn(console, "warn").mockImplementation((text: unknown) => void warnings.push(String(text)))
})

afterEach(async () => {
  for (const close of closers.splice(0)) await close()
  HotkeyManager.resetInstance()
  vi.restoreAllMocks()
})

const logging: Record<string, () => void> = {}
const logs = (name: string) => (logging[name] ??= () => void log.push(name))

interface Wanted {
  readonly hotkey?: string
  readonly conflict?: Conflict
  readonly guard?: Guard
  readonly target?: unknown
}

const hotkey = (h: any, name: string, view: () => any, { hotkey = "Control+S", conflict, guard = {}, target }: Wanted = {}) =>
  UseHotkey(h, {
    key: name,
    ...guard,
    props: {
      hotkey: hotkey as never,
      callback: logs(name),
      options: { ...(conflict && { conflictBehavior: conflict }), ...(target !== undefined && { target: target as never }), meta: { name } }
    }
  }, view)

const italic = (h: any, text: string) => () => h.i.children(text)
const fallbackOf = (h: any): Guard => ({ fallback: () => h.u.children("fallback") })
const onFailure = (failure: { readonly cause: Cause.Cause<unknown> }) =>
  Message.Failed({ why: (Cause.squash(failure.cause) as Error).message.slice(0, 30) })
const taken = "'Mod+S' is already registered."

const boom = (): never => {
  throw new Error("boom")
}

describe("a call that takes the place of another one with the same hotkey, as React", () => {
  const swap = async (conflict?: Conflict, guarded = false) => {
    const shown = open(page((h, screen) =>
      h.div.children(
        h.b.children("owner"),
        hotkey(h, `k${screen}`, italic(h, `body ${screen}`), { ...(conflict && { conflict }), ...(guarded && { guard: fallbackOf(h) }) })
      )))
    await later(20)
    press()
    shown.show(1)
    await later(20)
    press()
    return { html: shown.container.innerHTML, log, size: registered(), warnings }
  }

  it.each([
    ["the default, warn", undefined, false],
    ["error", "error", false],
    ["error and a fallback", "error", true],
    ["replace", "replace", false],
    ["allow", "allow", false]
  ] as const)("a new key, conflictBehavior %s", async (_name, conflict, guarded) => {
    expect(await swap(conflict, guarded)).toEqual({
      html: "<div><b>owner</b><i>body 1</i></div>",
      log: ["k0", "k1"],
      size: 1,
      warnings: []
    })
  })

  it.each(["error", "replace", "warn"] as const)("from one place to another and back, conflictBehavior %s", async (conflict) => {
    const shown = open(page((h, screen) =>
      h.div.children(
        screen === 0 ? hotkey(h, "a", italic(h, "a"), { conflict }) : h.i.children("none"),
        screen === 1 ? hotkey(h, "b", italic(h, "b"), { conflict }) : h.i.children("none")
      )))
    await later(20)
    press()
    for (const screen of [1, 0]) {
      shown.show(screen)
      await later(20)
      press()
    }
    expect({ html: shown.container.innerHTML, log, size: registered(), warnings }).toEqual({
      html: "<div><i>a</i><i>none</i></div>",
      log: ["a", "b", "a"],
      size: 1,
      warnings: []
    })
  })

  const twoScreens = (h: any, screen: number, wanted: Wanted = {}) =>
    h.div.children(
      h.nav.children("menu"),
      screen === 0
        ? hotkey(h, "list", () => h.main.children("list"), wanted)
        : hotkey(h, "detail", () => h.main.children("detail"), wanted)
    )

  it("two screens under a provider whose default is error", async () => {
    const shown = open(page((h, screen) =>
      HotkeysProvider(h, { key: "p", props: { defaultOptions: { hotkey: { conflictBehavior: "error" } } } }, () => twoScreens(h, screen))))
    await later(20)
    press()
    shown.show(1)
    await later(20)
    press()
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><nav>menu</nav><main>detail</main></div>",
      log: ["list", "detail"],
      size: 1
    })
  })

  it("two screens with error, whichever of the first tasks the update comes after", async () => {
    const outcomes: Array<string> = []
    for (let tasks = 0; tasks < 5; tasks++) {
      log = []
      const stepped = steppedScheduler()
      const shown = open(page((h, screen) => twoScreens(h, screen, { conflict: "error" })), stepped.scheduler)
      for (let task = 0; task < tasks; task++) {
        stepped.step()
        await nextTask()
      }
      shown.show(1)
      await stepped.drain()
      press()
      outcomes.push(`${shown.container.textContent}|${log}|${registered()}`)
      await Promise.all([shown.close(), stepped.drain()])
    }
    expect(outcomes).toEqual(Array.from({ length: 5 }, () => "menudetail|detail|1"))
  })

  it("a hotkey that moves to a nested place in one update", async () => {
    const shown = open(page((h, screen) =>
      screen === 0 ? hotkey(h, "x", italic(h, "x")) : h.div.children(hotkey(h, "y", italic(h, "y")))))
    await later(20)
    press()
    shown.show(1)
    await later(20)
    press()
    expect({ html: shown.container.innerHTML, log, size: registered(), warnings }).toEqual({
      html: "<div><i>y</i></div>",
      log: ["x", "y"],
      size: 1,
      warnings: []
    })
  })

  it("a provider with an exclusive scope and app hotkeys gets a new key", async () => {
    const apps = defineAppHotkeys({ "doc.open": { hotkey: "Control+O" } })
    const shown = open(page((h, screen) =>
      HotkeysProvider(h, { key: `p${screen}`, props: { appHotkeys: apps, scope: "dialog", exclusive: true } }, () =>
        UseAppHotkeys(h, { key: "apps", props: {} }, (all) =>
          hotkey(h, `o${screen}`, italic(h, "o"), { hotkey: all["doc.open"] as never })))))
    await later(20)
    press("o")
    shown.show(1)
    await later(20)
    press("o")
    expect({ log, size: registered(), warnings }).toEqual({ log: ["o0", "o1"], size: 1, warnings: [] })
    await shown.close()
    expect(registered()).toBe(0)
  })

  it("a call that stays takes over the hotkey of one that leaves", async () => {
    const shown = open(page((h, screen) =>
      h.div.children(
        hotkey(h, "stays", italic(h, "stays"), { hotkey: screen === 0 ? "Control+E" : "Control+S", conflict: "error" }),
        screen === 0 ? hotkey(h, "leaves", italic(h, "leaves"), { conflict: "error" }) : h.i.children("none")
      )))
    press()
    shown.show(1)
    await later(20)
    press()
    press("e")
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><i>stays</i><i>none</i></div>",
      log: ["leaves", "stays"],
      size: 1
    })
  })

  it("two providers that swap their exclusive scopes", async () => {
    const shown = open(page((h, screen) =>
      h.div.children(
        ["one", "two"].map((name, index) =>
          HotkeysProvider(h, { key: name, props: { scope: (index + screen) % 2 === 0 ? "left" : "right", exclusive: true } }, italic(h, name))))))
    shown.show(1)
    await later(20)
    expect(warnings).toEqual([])
  })
})

describe("a registration that throws reaches the call that caused it, as React's error boundary", () => {
  const conflicting = async (guard: (h: any) => Guard) => {
    HotkeyManager.getInstance().register("Control+S", nothing)
    const shown = open(page((h, _screen, why) =>
      h.div.children(h.b.children(`owner ${why}`), hotkey(h, "a", italic(h, "a"), { conflict: "error", guard: guard(h) }))))
    await later(20)
    return { html: shown.container.innerHTML, size: registered() }
  }

  it("fallback only", async () => {
    expect(await conflicting(fallbackOf)).toEqual({ html: "<div><b>owner </b><u>fallback</u></div>", size: 1 })
  })

  it("fallback and onFailure", async () => {
    expect(await conflicting((h) => ({ ...fallbackOf(h), onFailure }))).toEqual({
      html: `<div><b>owner ${taken}</b><u>fallback</u></div>`,
      size: 1
    })
  })

  it("onFailure only", async () => {
    expect(await conflicting(() => ({ onFailure }))).toEqual({ html: `<div><b>owner ${taken}</b></div>`, size: 1 })
  })

  it("neither: the error goes to the component that made the call", async () => {
    HotkeyManager.getInstance().register("Control+S", nothing)
    const Inner = page((h) => hotkey(h, "a", italic(h, "a"), { conflict: "error" }), "Inner")
    const shown = open(page((h) =>
      h.div.children(h.b.children("owner"), (Inner as any)(h, { fallback: () => h.u.children("inner fallback") }))))
    await later(20)
    expect({ html: shown.container.innerHTML, size: registered() }).toEqual({
      html: "<div><b>owner</b><u>inner fallback</u></div>",
      size: 1
    })
  })

  it("two siblings with one hotkey: the second one fails, the first one works at once", async () => {
    const shown = open(page((h) =>
      h.div.children(
        h.b.children("owner"),
        hotkey(h, "a", italic(h, "a"), { conflict: "error", guard: fallbackOf(h) }),
        hotkey(h, "b", italic(h, "b"), { conflict: "error", guard: fallbackOf(h) })
      )))
    press()
    expect(log).toEqual(["a"])
    await later(20)
    press()
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><b>owner</b><i>a</i><u>fallback</u></div>",
      log: ["a", "a"],
      size: 1
    })
  })

  it("two siblings with one hotkey and nothing to catch the failure: the page is left empty, with no hotkey", async () => {
    const shown = open(page((h) =>
      h.div.children(
        h.b.children("owner"),
        hotkey(h, "a", italic(h, "a"), { conflict: "error" }),
        hotkey(h, "b", italic(h, "b"), { conflict: "error" })
      )))
    await later(20)
    press()
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({ html: "", log: [], size: 0 })
  })

  it("the one in the middle of three, which alone has a fallback", async () => {
    HotkeyManager.getInstance().register("Control+S", logs("page"))
    const shown = open(page((h) =>
      h.div.children(
        h.b.children("owner"),
        hotkey(h, "a", italic(h, "a"), { hotkey: "Control+A" }),
        hotkey(h, "b", italic(h, "b"), { conflict: "error", guard: fallbackOf(h) }),
        hotkey(h, "c", italic(h, "c"), { hotkey: "Control+E" })
      )))
    for (const key of ["a", "s", "e"]) press(key)
    await later(20)
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><b>owner</b><i>a</i><u>fallback</u><i>c</i></div>",
      log: ["a", "page", "c"],
      size: 3
    })
  })

  it("a target getter that throws", async () => {
    const target = {
      get current(): never {
        throw new Error("no target")
      }
    }
    const shown = open(page((h) =>
      h.div.children(
        h.b.children("owner"),
        hotkey(h, "a", italic(h, "a"), { target, guard: fallbackOf(h) }),
        hotkey(h, "b", italic(h, "b"), { guard: fallbackOf(h) })
      )))
    await later(20)
    press()
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><b>owner</b><u>fallback</u><i>b</i></div>",
      log: ["b"],
      size: 1
    })
  })

  it("one of a list: none of the list stays registered", async () => {
    HotkeyManager.getInstance().register("Control+S", nothing)
    const hotkeys = [
      { hotkey: "Control+A" as const, callback: logs("a") },
      { hotkey: "Control+S" as const, callback: logs("b"), options: { conflictBehavior: "error" as const } }
    ]
    const shown = open(page((h) => h.div.children(UseHotkeys(h, { key: "list", ...fallbackOf(h), props: { hotkeys } }, italic(h, "list")))))
    await later(20)
    press("a")
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({ html: "<div><u>fallback</u></div>", log: [], size: 1 })
  })

  it("in an update: the call that stays keeps the hotkey, the new one draws its fallback, whose own hotkey works", async () => {
    const shown = open(page((h, screen) =>
      h.div.children(
        hotkey(h, "stays", italic(h, "stays"), { conflict: "error" }),
        screen === 0
          ? h.i.children("none")
          : hotkey(h, "new", italic(h, "new"), {
              conflict: "error",
              guard: { fallback: () => hotkey(h, "instead", italic(h, "instead"), { hotkey: "Control+E" }) }
            })
      )))
    shown.show(1)
    await Promise.resolve()
    await Promise.resolve()
    press()
    press("e")
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><i>stays</i><i>instead</i></div>",
      log: ["stays", "instead"],
      size: 2
    })
  })
})

describe("a target that the view fills", () => {
  const filling = (target: { current: HTMLElement | null }) =>
    Mount.make("Fill", {}, (node: HTMLElement) =>
      Effect.sync(() => {
        target.current = node
        return Component.noop
      }))()

  it("in the fallback of a registration that throws", async () => {
    HotkeyManager.getInstance().register("Control+S", nothing)
    const target = { current: null }
    const shown = open(page((h) =>
      h.div.children(
        hotkey(h, "a", italic(h, "a"), {
          conflict: "error",
          guard: {
            fallback: () => hotkey(h, "instead", () => h.u.onMount(filling(target)).children("fallback"), { hotkey: "Control+E", target })
          }
        })
      )))
    await later(20)
    press("e")
    expect(log).toEqual([])
    shown.container.querySelector("u")!.dispatchEvent(new KeyboardEvent("keydown", { key: "e", ctrlKey: true, bubbles: true }))
    expect(log).toEqual(["instead"])
  })

  it("in an update, at once", async () => {
    const target = { current: null }
    const shown = open(page((h, screen) =>
      h.div.children(screen === 0 ? "none" : hotkey(h, "b", () => h.u.onMount(filling(target)).children("b"), { target }))))
    shown.show(1)
    await Promise.resolve()
    press()
    expect(log).toEqual([])
    shown.container.querySelector("u")!.dispatchEvent(new KeyboardEvent("keydown", { key: "s", ctrlKey: true, bubbles: true }))
    expect(log).toEqual(["b"])
  })
})

describe("a call whose view throws in its first render does not hold up the others, as React", () => {
  const broken = (h: any) => hotkey(h, "x", boom, { hotkey: "Control+X", guard: fallbackOf(h) })

  it("a sibling after it answers at once", async () => {
    const stepped = steppedScheduler()
    const shown = open(page((h) => h.div.children(broken(h), hotkey(h, "b", italic(h, "b")))), stepped.scheduler)
    press()
    expect({ log, size: registered() }).toEqual({ log: ["b"], size: 1 })
    await stepped.drain()
    press()
    expect({ html: shown.container.innerHTML, log, size: registered() }).toEqual({
      html: "<div><u>fallback</u><i>b</i></div>",
      log: ["b", "b"],
      size: 1
    })
    await Promise.all([shown.close(), stepped.drain()])
    expect(registered()).toBe(0)
  })

  it("a sibling before it answers at once", () => {
    open(page((h) => h.div.children(hotkey(h, "a", italic(h, "a")), broken(h))))
    press()
    expect({ log, size: registered() }).toEqual({ log: ["a"], size: 1 })
  })

  it("the calls beside it in a component that fails with it are released, a later sibling answers at once", async () => {
    const Inner = page((h) =>
      h.div.children(
        hotkey(h, "outer", () => hotkey(h, "inner", italic(h, "inner"), { hotkey: "Control+I" }), { hotkey: "Control+O" }),
        hotkey(h, "x", boom, { hotkey: "Control+X" })
      ), "Inner")
    open(page((h) => h.div.children((Inner as any)(h, fallbackOf(h)), hotkey(h, "b", italic(h, "b")))))
    press()
    await later(20)
    for (const key of ["o", "i", "x"]) press(key)
    expect({ log, size: registered() }).toEqual({ log: ["b"], size: 1 })
  })

  it("another page opened after it answers at once", async () => {
    const first = steppedScheduler()
    const second = steppedScheduler()
    open(page(broken), first.scheduler)
    await first.drain()
    open(page((h) => hotkey(h, "b", italic(h, "b"))), second.scheduler)
    press()
    expect({ log, size: registered() }).toEqual({ log: ["b"], size: 1 })
  })

  it("a hotkey that a later update adds answers as soon as it is drawn", async () => {
    const stepped = steppedScheduler()
    const shown = open(
      page((h, screen) => h.div.children(broken(h), screen === 0 ? h.i.children("none") : hotkey(h, "b", italic(h, "b")))),
      stepped.scheduler
    )
    await stepped.drain()
    shown.show(1)
    await Promise.resolve()
    expect(shown.container.innerHTML).toBe("<div><u>fallback</u><i>b</i></div>")
    press()
    expect({ log, size: registered() }).toEqual({ log: ["b"], size: 1 })
  })
})

describe("when the hotkeys of a page are registered", () => {
  const pageOfFour = page((h) =>
    hotkey(h, "a", () =>
      h.div.children(
        hotkey(h, "b", () => hotkey(h, "c", italic(h, "c"), { hotkey: "Control+C" }), { hotkey: "Control+B" }),
        hotkey(h, "d", italic(h, "d"), { hotkey: "Control+D" })
      ), { hotkey: "Control+A" }))

  it("before the call that mounts the page returns, in the order of the calls", () => {
    open(pageOfFour)
    expect(order()).toBe("a,b,c,d")
  })

  it("before the mount returns, also with a hundred Commands before them in the same mount", () => {
    const Idle = Command.make("Idle", {}, () => Effect.sync(() => Component.noop))
    const Busy = Html.component({ name: "Busy", model: Schema.Null, message: Schema.Never }).make({
      init: ($) => $.set(null).run(Idle.make()),
      update: ($) => $.model,
      view: (h) => h.i.children("busy")
    })
    open(page((h) =>
      h.div.children(Array.from({ length: 100 }, (_, index) => Busy(h, { key: `busy-${index}` })), hotkey(h, "a", italic(h, "a")))))
    press()
    expect(log).toEqual(["a"])
  })

  it("before the browser gets the update, when the page watches its own flushes", async () => {
    const flushes: Array<string> = []
    const Watch = Mount.make("Watch", {}, () =>
      Effect.as(Renderer.onFlush({ after: () => void flushes.push(order()) }), Component.noop))
    const shown = open(page((h, screen) =>
      h.div.onMount(Watch()).children(hotkey(h, `k${screen}`, italic(h, `body ${screen}`), { conflict: "error" }))))
    await later(20)
    flushes.length = 0
    for (const screen of [1, 2]) {
      shown.show(screen)
      for (let microtask = 0; microtask < 3; microtask++) await Promise.resolve()
      press()
    }
    expect({ html: shown.container.innerHTML, log, order: order() }).toEqual({
      html: "<div><i>body 2</i></div>",
      log: ["k1", "k2"],
      order: "k2"
    })
    await later(20)
    expect(flushes.length).toBe(2)
  })

  it("in the order of the calls when they wait for a Layer", async () => {
    class Ready extends Context.Service<Ready, number>()("test/Ready") {}
    const gate = Effect.runSync(Deferred.make<number>())
    const Waiting = page((h) =>
      hotkey(h, "a", () => hotkey(h, "b", () => hotkey(h, "c", italic(h, "c"), { hotkey: "Control+C" }), { hotkey: "Control+B" }), {
        hotkey: "Control+A"
      }), "Waiting").pipe(Component.provide(Layer.effect(Ready, Deferred.await(gate))) as never) as any
    const shown = open(page((h) => h.div.children(Waiting(h, {}))))
    await later(20)
    Effect.runSync(Deferred.succeed(gate, 1))
    await later(20)
    expect({ text: shown.container.textContent, order: order() }).toEqual({ text: "c", order: "a,b,c" })
  })

  it("in the flush of the update that adds them, and of the one that changes them", async () => {
    const shown = open(page((h, screen) =>
      h.div.children(screen === 0 ? "none" : hotkey(h, "b", italic(h, "b"), { hotkey: screen === 1 ? "Control+S" : "Control+E" }))))
    shown.show(1)
    await Promise.resolve()
    press()
    shown.show(2)
    await Promise.resolve()
    press()
    press("e")
    expect({ log, size: registered() }).toEqual({ log: ["b", "b"], size: 1 })
  })

  it("two nested calls with one hotkey and replace: the second one has it, also after an update", async () => {
    const shown = open(page((h) =>
      h.div.children(hotkey(h, "a", () => hotkey(h, "b", italic(h, "in"), { conflict: "replace" }), { conflict: "replace" }))))
    await later(20)
    press()
    shown.show(1)
    await later(20)
    press()
    expect({ log, size: registered() }).toEqual({ log: ["b", "b"], size: 1 })
  })

  it("a page mounted from inside the view of another one: both answer at once", () => {
    let inner: unknown
    const Inner = page((h) => hotkey(h, "in", italic(h, "in"), { hotkey: "Control+E" }))
    open(page((h) =>
      hotkey(h, "out", () => {
        inner ??= open(Inner)
        return h.i.children("out")
      })))
    press()
    press("e")
    expect(log).toEqual(["out", "in"])
  })

  it("a mount draws each view once, an update draws it once more, and then the page rests", async () => {
    const appHotkeys = defineAppHotkeys({ "doc.open": { hotkey: "Control+O" } })
    let drawn: Array<string> = []
    const drawing = (name: string, view: () => any) => () => {
      drawn.push(name)
      return view()
    }
    const shown = open(page((h, screen) =>
      HotkeysProvider(h, {
        key: "p",
        props: { appHotkeys, scope: "page", defaultOptions: { platform: "mac", hotkey: { onSkip: () => {} } as never } }
      }, drawing("provider", () =>
        hotkey(h, "a", drawing("a", () =>
          UseHotkeyHint(h, { key: "hint", props: { hotkey: "Control+Q" } }, drawing("hint", () =>
            hotkey(h, "b", drawing("b", italic(h, `b ${screen}`)), { hotkey: "Control+B" })))))))))
    await later(20)
    expect(drawn).toEqual(["provider", "a", "hint", "b"])
    drawn = []
    shown.show(1)
    await later(20)
    expect(drawn).toEqual(["provider", "a", "hint", "b"])
    expect(shown.container.textContent).toBe("b 1")
  })

  it("after the whole update, also when a message draws a part of it early", async () => {
    const Part = (name: string, view: (h: any, touched: boolean) => unknown) =>
      Html.component({
        name,
        model: Schema.Struct({ touched: Schema.Boolean }),
        message: UiSchema.TaggedEnum({ Touched: {} })
      }).make({
        init: () => ({ touched: false }),
        update: { Touched: ($) => $.evolve({ touched: () => true }) },
        view: (h, model) => h.button.attr("id", name).on("click", { _tag: "Touched" } as never).children(view(h, model.touched) as never)
      })
    const Leaving = Part("leaving", (h, touched) => (touched ? "gone " : hotkey(h, "old", italic(h, "old"), { conflict: "error" })))
    const Reading = Part("reading", (_h, touched) => ` touched ${touched}`)
    const shown = open(page((h, screen) =>
      h.div.children(
        Leaving(h, {}),
        screen === 0 ? h.i.children("none") : hotkey(h, "new", italic(h, "new"), { conflict: "error" }),
        Reading(h, {})
      )))
    shown.container.querySelector<HTMLElement>("#leaving")!.click()
    shown.show(1)
    shown.container.querySelector<HTMLElement>("#reading")!.click()
    await later(20)
    press()
    expect({ text: shown.container.textContent, log, size: registered() }).toEqual({ text: "gone new touched true", log: ["new"], size: 1 })
  })
})
