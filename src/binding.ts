import { Cause, Context, Effect, Equal, Exit, Schema, Scope } from "effect"
import type { AsyncResult } from "effect/reactivity"
import { Component, Renderer, Subscription, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import type { Store } from "@tanstack/hotkeys/adapter"
import type { HotkeysContext, HotkeysShare } from "./HotkeysProvider.ts"

export const anyOf = <A>() => Schema.declare((_input: unknown): _input is A => true)

export const byReference = <A>(value: A): A => {
  if (typeof value === "object" && value !== null) Equal.byReferenceUnsafe(value)
  return value
}

export const rethrow = (failure: { readonly cause: Cause.Cause<unknown> }): never => {
  throw Cause.squash(failure.cause)
}

interface Watch {
  readonly store: Store<any>
  readonly select: (state: any) => unknown
  state: unknown
  seen: unknown
}

interface Slot {
  readonly deps: ReadonlyArray<unknown> | undefined
  cleanup: (() => void) | void
}

interface Work {
  readonly run: () => (() => void) | void
  readonly deps: ReadonlyArray<unknown> | undefined
}

const sameAll = (a: ReadonlyArray<unknown>, b: ReadonlyArray<unknown>): boolean =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]))

const isDue = (slot: Slot | undefined, { deps }: Work): boolean =>
  slot?.deps === undefined || deps === undefined || !sameAll(slot.deps, deps)

interface Place {
  readonly notify: () => void
  readonly drawAgain: () => void
  readonly afterFlush: (run: () => void) => () => void
  readonly fail: (cause: Cause.Cause<unknown>) => void
}

let queue: Array<Cell> = []
let drawings = 0
let enqueues = 0
let asking: { readonly cell: Cell; readonly stop: () => void } | undefined

export class Cell {
  place: Place | undefined
  queued = false
  missed = false
  drawing = 0
  drawn: { readonly causes: ReadonlyArray<unknown>; readonly parts: unknown } | undefined
  shown: { readonly by: unknown; readonly content: unknown } | undefined
  data: any = {}
  private watches: Array<Watch> = []
  private subscribed = new Map<Store<any>, () => void>()
  private slots: Array<Slot> = []
  private works: Array<Work> = []
  readonly check = (): void => {
    for (const watch of this.watches) {
      const state = watch.store.get()
      if (Object.is(state, watch.state)) continue
      watch.state = state
      if (!Object.is(watch.select(state), watch.seen)) {
        this.place?.notify()
        return
      }
    }
  }

  begin(): void {
    this.watches = []
    this.works = []
  }

  select<S, R>(store: Store<S>, select: (state: S) => R): R {
    const state = store.get()
    const seen = select(state)
    this.watches.push({ store, select, state, seen })
    return seen
  }

  effect(run: () => (() => void) | void, deps?: ReadonlyArray<unknown>): void {
    this.works.push({ run, deps })
  }

  release(): void {
    const stores = new Set(this.watches.map((watch) => watch.store))
    for (const [store, off] of this.subscribed) {
      if (!stores.has(store)) {
        off()
        this.subscribed.delete(store)
      }
    }
    this.works.forEach((work, index) => {
      if (isDue(this.slots[index], work)) this.clean(index)
    })
  }

  register(): void {
    for (const { store } of this.watches) {
      if (!this.subscribed.has(store)) this.subscribed.set(store, store.subscribe(this.check).unsubscribe)
    }
    this.works.forEach((work, index) => {
      if (isDue(this.slots[index], work)) this.slots[index] = { deps: work.deps, cleanup: work.run() }
    })
    this.check()
  }

  private clean(index: number): void {
    const slot = this.slots[index]
    const cleanup = slot?.cleanup
    if (typeof cleanup !== "function") return
    slot!.cleanup = undefined
    cleanup()
  }

  close(): void {
    this.place = undefined
    if (asking?.cell === this) stopAsking()
    for (const off of this.subscribed.values()) off()
    this.subscribed.clear()
    this.slots.forEach((_slot, index) => this.clean(index))
    this.slots = []
  }
}

const guarded = (cell: Cell, step: "release" | "register"): void => {
  if (cell.place === undefined) return
  try {
    cell[step]()
  } catch (error) {
    cell.place?.fail(Cause.die(error))
  }
}

const commit = (): void => {
  const cells = queue.filter((cell) => cell.place !== undefined).sort((a, b) => a.drawing - b.drawing)
  queue = queue.filter((cell) => cell.place === undefined)
  for (const cell of cells) cell.queued = false
  for (const cell of cells) guarded(cell, "release")
  for (const cell of cells) guarded(cell, "register")
}

const stopAsking = (): void => {
  const asked = asking
  asking = undefined
  asked?.stop()
}

const commitAsked = (): void => {
  stopAsking()
  commit()
}

const settle = (enqueued: number): void => {
  if (enqueued !== enqueues) return
  commitAsked()
  for (const cell of queue) {
    cell.queued = false
    cell.missed = true
  }
  queue = []
}

const enqueue = (cell: Cell): void => {
  if (!cell.queued) {
    cell.queued = true
    queue.push(cell)
  }
  const enqueued = ++enqueues
  queueMicrotask(() => settle(enqueued))
}

const askForCommit = (cell: Cell): void => {
  if (asking !== undefined || cell.place === undefined) return
  asking = { cell, stop: cell.place.afterFlush(commitAsked) }
  cell.place.drawAgain()
}

let rendered: Cell | undefined
let repeated = false

export const render = <A>(cell: Cell, causes: ReadonlyArray<unknown>, run: () => A): A => {
  rendered = cell
  repeated = cell.drawn !== undefined && sameAll(cell.drawn.causes, causes)
  if (repeated) return cell.drawn!.parts as A
  cell.begin()
  const parts = run()
  cell.drawn = { causes, parts }
  if (!cell.queued) cell.drawing = ++drawings
  enqueue(cell)
  askForCommit(cell)
  return parts
}

export const keeping = <Parts, Content>(view: (parts: Parts) => Content): ((parts: Parts) => Content) => {
  const keep = (parts: Parts): Content => {
    const cell = rendered!
    if (repeated && cell.shown?.by === keep) return cell.shown.content as Content
    const content = view(parts)
    cell.shown = { by: keep, content }
    return content
  }
  return keep
}

const afterFlush = (context: Context.Context<never>, run: () => void): (() => void) => {
  const scope = Scope.makeUnsafe()
  Effect.runSyncWith(Context.add(context, Scope.Scope, scope))(Renderer.onFlush({ after: run }))
  return () => Effect.runSync(Scope.close(scope, Exit.void))
}

export const Message = UiSchema.TaggedEnum({ Notified: {}, Drawn: {} })

export const watching = (cell: Cell) => [
  Subscription.direct<null, typeof Message.Type>("binding", undefined, null, (context, controls) => {
    cell.place = {
      notify: () => controls.emit(Message.Notified()),
      drawAgain: () => controls.emit(Message.Drawn()),
      afterFlush: (run) => afterFlush(context, run),
      fail: controls.fail
    }
    if (cell.missed) {
      cell.missed = false
      enqueue(cell)
    } else askForCommit(cell)
    return () => cell.close()
  })
] as const

export const Ticks = { tick: Schema.Number, drawn: Schema.Number }

export const noTicks = { tick: 0, drawn: 0 }

export const increment = (count: number): number => count + 1

export type Failure = { readonly cause: Cause.Cause<unknown> }

export interface CallOptions<Props, Msg, RF> {
  readonly key?: string | undefined
  readonly props: Props
  readonly fallback?: ((failure: any) => View.Content<Msg, RF>) | undefined
  readonly onFailure?: ((failure: any) => Msg | undefined) | undefined
}

export type Shown<Parts, Msg, RV> = (parts: Parts) => View.Content<Msg, RV>

export type Call<Props, Parts> = <Msg, RV = never, RF = never>(
  h: View.HelperBase<Msg, unknown>,
  options: CallOptions<Props, Msg, RF>,
  view: Shown<Parts, Msg, RV>
) => View.Child<Msg, RV | RF>

type Untyped = (h: unknown, options: unknown) => View.Child<any, any>

type Placed = (h: any, options: any) => any

export type Placing<C> = C extends Component.Headless<
  infer Props,
  infer Events,
  infer Parts,
  infer R,
  infer _Rcv,
  infer Sh,
  infer _SV,
  infer _Rp,
  infer _K,
  infer _Model,
  infer _Msg,
  infer _L
>
  ? <Msg, RV = never, RF = never>(
      h: View.HelperBase<Msg, unknown>,
      options: View.Child.Options<Props, Events, NoInfer<Msg>> & {
        readonly fallback?: ((failure: AsyncResult.Failure<never, unknown>) => View.Content<NoInfer<Msg>, RF>) | undefined
      },
      view: (parts: Parts) => View.Content<NoInfer<Msg>, RV>
    ) => View.Child<Msg, R | Exclude<RV, Sh> | NoInfer<RF>>
  : never

export const viewLast = <C extends Placed>(component: C): Placing<C> =>
  ((h: unknown, options: object, view: (parts: unknown) => unknown) => component(h, { ...options, view: keeping(view) })) as Placing<C>

export const define = <Props, Parts>(
  name: string,
  parts: (cell: Cell, props: Props, context: HotkeysContext | undefined) => Parts,
  provider: typeof HotkeysShare
): Call<Props, Parts> => {
  const component = Component.define({
    name,
    props: anyOf<{ readonly input: Props }>(),
    model: Schema.Struct({ cell: anyOf<Cell>(), ...Ticks }),
    message: Message,
    reads: { context: { provider, optional: true } }
  }).make({
    init: () => ({ cell: byReference(new Cell()), ...noTicks }),
    update: { Notified: ($) => $.evolve({ tick: increment }), Drawn: ($) => $.evolve({ drawn: increment }) },
    subscriptions: ({ model }) => watching(model.cell),
    parts: (p: any, model: any): Parts => {
      const context = (p.reads as { context: HotkeysContext | undefined }).context
      return render(model.cell, [p.props.input, context, model.tick], () => parts(model.cell, p.props.input, context))
    }
  }) as unknown as Untyped
  return (h, options, view) =>
    component(h, { ...options, view: keeping(view), fallback: options.fallback ?? (options.onFailure ? undefined : rethrow), props: { input: byReference({ ...options.props }) } })
}
