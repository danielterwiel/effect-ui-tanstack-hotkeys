import { Effect, Exit, Schema, Scheduler, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import {
  HotkeyManager,
  HotkeysProvider,
  KeyStateTracker,
  UseAppHotkeyList,
  UseAppHotkeys,
  UseCustomHotkeys,
  UseHotkey,
  UseHotkeyHint,
  UseHotkeyRecorder,
  UseHotkeys,
  defineAppHotkeys
} from "../../src/index.ts"
import type { Hotkey } from "../../src/index.ts"

const app = defineAppHotkeys({ "doc.open": { hotkey: "Mod+O", meta: { name: "Open" } } })

interface Held {
  calls: Array<string>
  recorded: Array<string>
  custom: { setCustomHotkey: (id: never, hotkey: Hotkey) => unknown } | undefined
  recorder: { startRecording: () => void } | undefined
}

const callbacks = (held: Held) => {
  const made: Record<string, () => void> = {}
  return (name: string) => (made[name] ??= () => void held.calls.push(name))
}

const makeApp = (held: Held) => {
  const call = callbacks(held)
  const onRecord = (hotkey: unknown) => void held.recorded.push(String(hotkey))
  const list = [{ hotkey: "Control+1" as const, callback: call("one") }]
  return Html.component({ name: "App", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      HotkeysProvider(h, { key: "provider", props: { appHotkeys: app, defaultOptions: { platform: "mac" } } }, () =>
        UseCustomHotkeys(h, { key: "custom", props: {} }, (custom) => {
          held.custom = custom
          return UseAppHotkeys(h, { key: "apps", props: {} }, (apps) =>
            UseHotkey(h, { key: "save", props: { hotkey: "Control+S", callback: call("save") } }, () =>
              UseHotkey(h, { key: "open", props: { hotkey: apps["doc.open"], callback: call("open") } }, () =>
                UseHotkey(h, { key: "gg", props: { hotkey: ["G", "G"], callback: call("gg"), options: { timeout: 5_000 } } }, () =>
                  UseHotkeys(h, { key: "list", props: { hotkeys: list } }, () =>
                    UseHotkeyRecorder(h, { key: "recorder", props: { onRecord } }, (recorder) => {
                      held.recorder = recorder
                      return UseHotkeyHint(h, { key: "hint", props: { hotkey: "Control+S" } }, (hint) =>
                        UseAppHotkeyList(h, { key: "applist", props: {} }, (items) =>
                          h.div.children(
                            h.output.attr("data-testid", "hint").children(String(hint)),
                            h.output.attr("data-testid", "recording").children(`${recorder.isRecording}:${recorder.recordedHotkey ?? ""}`),
                            h.output
                              .attr("data-testid", "list")
                              .children(items.map((item) => `${item.appHotkey.hotkey ?? "unassigned"}:${item.status}`).join(",")),
                            h.button
                              .attr("data-testid", "record")
                              .on("click", () => {
                                recorder.startRecording()
                                return undefined
                              })
                              .children("record")
                          )))
                    })))))
          )
        }))
  })
}

interface Stepped {
  readonly scheduler: Scheduler.Scheduler
  readonly pending: () => number
  readonly step: () => void
}

const steppedScheduler = (): Stepped => {
  const queue: Array<() => void> = []
  const dispatcher: Scheduler.SchedulerDispatcher = {
    scheduleTask: (task) => {
      queue.push(task)
    },
    flush: () => {
      while (queue.length > 0) queue.shift()!()
    }
  }
  return {
    scheduler: { executionMode: "async", shouldYield: () => false, makeDispatcher: () => dispatcher },
    pending: () => queue.length,
    step: () => queue.shift()?.()
  }
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const drain = async (stepped: Stepped): Promise<number> => {
  let steps = 0
  let quiet = 0
  const deadline = Date.now() + 5_000
  while (quiet < 3 && Date.now() < deadline) {
    await nextTask()
    if (stepped.pending() > 0) {
      stepped.step()
      steps++
      quiet = 0
    } else {
      quiet++
    }
  }
  return steps
}

interface Page {
  readonly container: HTMLElement
  readonly held: Held
  readonly close: () => Promise<void>
}

const pages: Array<Page> = []

afterEach(async () => {
  for (const page of pages.splice(0)) await page.close()
  HotkeyManager.resetInstance()
  KeyStateTracker.resetInstance()
})

const open = async (scheduler?: Scheduler.Scheduler): Promise<Page> => {
  const held: Held = { calls: [], recorded: [], custom: undefined, recorder: undefined }
  const container = document.body.appendChild(document.createElement("div"))
  const scope = Effect.runSync(Scope.make())
  const mount = (BrowserHost.mountEffect(makeApp(held), {}, container) as Effect.Effect<unknown, never, Scope.Scope>).pipe(
    Scope.provide(scope)
  )
  await Effect.runPromise(scheduler === undefined ? mount : Effect.provideService(mount, Scheduler.Scheduler, scheduler))
  let closed = false
  const page: Page = {
    container,
    held,
    close: async () => {
      if (closed) return
      closed = true
      await Effect.runPromise(Scope.close(scope, Exit.void))
      container.remove()
      HotkeyManager.resetInstance()
      KeyStateTracker.resetInstance()
    }
  }
  pages.push(page)
  return page
}

const text = (page: Page, id: string): string | undefined =>
  page.container.querySelector(`[data-testid=${id}]`)?.textContent ?? undefined

const read = (page: Page) => ({
  calls: page.held.calls.join(","),
  recorded: page.held.recorded.join(","),
  hint: text(page, "hint"),
  recording: text(page, "recording"),
  list: text(page, "list"),
  registrations: HotkeyManager.getInstance().registrations.state.size
})

type Reading = ReturnType<typeof read>

const down = (key: string, modifiers: KeyboardEventInit = {}) =>
  document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...modifiers }))
const up = (key: string, modifiers: KeyboardEventInit = {}) =>
  document.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true, cancelable: true, ...modifiers }))
const press = (key: string, modifiers: KeyboardEventInit = {}) => {
  down(key, modifiers)
  up(key, modifiers)
}

interface Way {
  readonly name: string
  readonly act: (page: Page) => void
}

const ways: ReadonlyArray<Way> = [
  { name: "Control+S, the chord of a UseHotkey", act: () => press("s", { ctrlKey: true }) },
  { name: "G then G, the sequence of a UseHotkey", act: () => (press("g"), press("g")) },
  { name: "the first G of the sequence, the second one after every start", act: () => press("g") },
  { name: "Control+1, a chord of UseHotkeys", act: () => press("1", { ctrlKey: true }) },
  { name: "Meta+O, the app hotkey of the provider", act: () => press("o", { metaKey: true }) },
  { name: "Control held, for UseHotkeyHint", act: () => void down("Control", { ctrlKey: true }) },
  {
    name: "recorder.startRecording() from outside the view, then Meta+K",
    act: (page) => {
      page.held.recorder?.startRecording()
      press("k", { metaKey: true })
    }
  },
  {
    name: "a click on the record button, then Meta+K",
    act: (page) => {
      page.container.querySelector<HTMLElement>("[data-testid=record]")?.click()
      press("k", { metaKey: true })
    }
  },
  {
    name: "custom.setCustomHotkey of the app hotkey from outside the view, then the new chord Meta+E",
    act: (page) => {
      page.held.custom?.setCustomHotkey("doc.open" as never, "Mod+E")
      press("e", { metaKey: true })
    }
  }
]

const finish = async (way: Way, page: Page): Promise<Reading> => {
  if (way.name.startsWith("the first G")) press("g")
  await later(20)
  return read(page)
}

const startsOfThePage = async (): Promise<number> => {
  const counting = steppedScheduler()
  const page = await open(counting.scheduler)
  const starts = await drain(counting)
  await page.close()
  return starts
}

const after = async (way: Way, afterStarts: number): Promise<Reading> => {
  const stepped = steppedScheduler()
  const page = await open(stepped.scheduler)
  for (let started = 0; started < afterStarts; started++) {
    stepped.step()
    await nextTask()
  }
  way.act(page)
  await drain(stepped)
  const reading = await finish(way, page)
  await page.close()
  return reading
}

const settledOf = async (way: Way): Promise<Reading> => {
  const page = await open()
  await later(80)
  way.act(page)
  await later(120)
  const reading = await finish(way, page)
  await page.close()
  return reading
}

describe("something happens before the subscriptions of the hotkey calls have started", () => {
  it("counts the tasks of this page's start", async () => {
    expect(await startsOfThePage()).toBeGreaterThanOrEqual(5)
  })

  it.each(ways)("$name: ends as when it happens after every start, whichever start it comes after", async (way) => {
    const starts = await startsOfThePage()
    const settled = await after(way, starts)
    const outcomes: Array<{ readonly afterStarts: number; readonly reading: Reading }> = []
    for (let afterStarts = 0; afterStarts < starts; afterStarts++) {
      outcomes.push({ afterStarts, reading: await after(way, afterStarts) })
    }
    expect(outcomes).toEqual(outcomes.map((outcome) => ({ afterStarts: outcome.afterStarts, reading: settled })))
  }, 120_000)

  it.each(ways)("$name: the same under the page's own scheduler as it is, at once after the mount resolves", async (way) => {
    const settled = await settledOf(way)
    const page = await open()
    way.act(page)
    await later(250)
    expect(await finish(way, page)).toEqual(settled)
  })
})
