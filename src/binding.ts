import { Cause, Equal, Schema } from "effect"
import type { AsyncResult } from "effect/reactivity"
import { Component, Subscription, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import type { Store } from "@tanstack/hotkeys/adapter"
import type { HotkeysContext, HotkeysShare } from "./HotkeysProvider.ts"

export const anyOf = <A>() => Schema.declare((_input: unknown): _input is A => true)

export const byReference = <A>(value: A): A => {
  if (typeof value === "object" && value !== null) Equal.byReferenceUnsafe(value)
  return value
}

const identities = new WeakMap<object, number>()
let nextIdentity = 0

export const identityOf = (value: object): number => {
  const known = identities.get(value)
  if (known !== undefined) return known
  nextIdentity++
  identities.set(value, nextIdentity)
  return nextIdentity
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
  ran: boolean
  deps: ReadonlyArray<unknown> | undefined
  cleanup: (() => void) | void
}

const sameDeps = (a: ReadonlyArray<unknown>, b: ReadonlyArray<unknown>): boolean =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]))

const detached = Symbol("detached")
const queue: Array<Cell> = []

export class Cell {
  emit: (() => void) | undefined
  started = false
  queued = false
  context: unknown = detached
  data: any = {}
  private watches: Array<Watch> = []
  private subscribed = new Map<Store<any>, () => void>()
  private slots: Array<Slot> = []
  private pending: Array<{ run: () => (() => void) | void; deps: ReadonlyArray<unknown> | undefined }> = []
  private rendering = 0
  private flushed = 0
  readonly check = (): void => {
    for (const watch of this.watches) {
      const state = watch.store.get()
      if (Object.is(state, watch.state)) continue
      watch.state = state
      if (!Object.is(watch.select(state), watch.seen)) {
        this.emit?.()
        return
      }
    }
  }

  begin(): void {
    this.rendering++
    this.watches = []
    this.pending = []
  }

  select<S, R>(store: Store<S>, select: (state: S) => R): R {
    const state = store.get()
    const seen = select(state)
    this.watches.push({ store, select, state, seen })
    return seen
  }

  effect(run: () => (() => void) | void, deps?: ReadonlyArray<unknown>): void {
    this.pending.push({ run, deps })
  }

  flush(again = false): void {
    if (!again && this.flushed === this.rendering) return
    this.flushed = this.rendering
    const stores = new Set(this.watches.map((watch) => watch.store))
    for (const [store, off] of this.subscribed) {
      if (!stores.has(store)) {
        off()
        this.subscribed.delete(store)
      }
    }
    for (const store of stores) {
      if (!this.subscribed.has(store)) this.subscribed.set(store, store.subscribe(this.check).unsubscribe)
    }
    this.pending.forEach((next, index) => {
      const slot = (this.slots[index] ??= { ran: false, deps: undefined, cleanup: undefined })
      if (slot.ran && next.deps !== undefined && slot.deps !== undefined && sameDeps(slot.deps, next.deps)) return
      if (typeof slot.cleanup === "function") slot.cleanup()
      slot.ran = true
      slot.deps = next.deps
      slot.cleanup = next.run()
    })
    this.check()
  }

  close(): void {
    this.emit = undefined
    for (const off of this.subscribed.values()) off()
    this.subscribed.clear()
    for (const slot of this.slots) {
      if (typeof slot.cleanup === "function") slot.cleanup()
      slot.cleanup = undefined
    }
    this.slots = []
    this.started = false
    this.context = detached
  }
}

const startQueued = (): void => {
  for (const cell of queue.splice(0)) {
    cell.queued = false
    if (!cell.started && cell.emit !== undefined) {
      cell.started = true
      cell.flush()
    }
  }
}

export const render = <A>(cell: Cell, context: unknown, run: () => A): A => {
  cell.begin()
  const out = run()
  if (cell.started) cell.flush()
  else if (!cell.queued) {
    cell.queued = true
    queue.push(cell)
  }
  cell.context = context
  return out
}

export const Message = UiSchema.TaggedEnum({ Notified: {} })

export const watching = (cell: Cell, input: object, tick: number) => [
  Subscription.direct<null, typeof Message.Type>("binding", identityOf(cell), null, (_context, controls) => {
    cell.emit = () => controls.emit(Message.Notified())
    if (queue[0] === cell) startQueued()
    return {
      start: () => {
        startQueued()
        if (!cell.started) {
          cell.started = true
          cell.flush()
        }
      },
      close: () => cell.close()
    }
  }),
  Subscription.direct<null, never>("rendered", `${tick}:${identityOf(input)}`, null, () => ({
    start: () => {
      startQueued()
      cell.flush(true)
    },
    close: () => {}
  }))
] as const

export const bump = <A>($: { readonly evolve: (fields: { readonly tick: (tick: number) => number }) => A }): A =>
  $.evolve({ tick: (tick) => tick + 1 })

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
  ((h: unknown, options: object, view: unknown) => component(h, { ...options, view })) as Placing<C>

export const define = <Props, Parts>(
  name: string,
  parts: (cell: Cell, props: Props, context: HotkeysContext | undefined) => Parts,
  provider: typeof HotkeysShare
): Call<Props, Parts> => {
  const component = Component.define({
    name,
    props: anyOf<{ readonly input: Props }>(),
    model: Schema.Struct({ cell: anyOf<Cell>(), tick: Schema.Number }),
    message: Message,
    reads: { context: { provider, optional: true } }
  }).make({
    init: () => ({ cell: byReference(new Cell()), tick: 0 }),
    update: { Notified: ($) => bump($) },
    subscriptions: ({ model, props }) => watching(model.cell, props.input as object, model.tick),
    parts: (p: any, model: any): Parts => {
      const context = (p.reads as { context: HotkeysContext | undefined }).context
      return render(model.cell, context, () => parts(model.cell, p.props.input, context))
    }
  }) as unknown as Untyped
  return (h, options, view) =>
    component(h, { ...options, view, fallback: options.fallback ?? (options.onFailure ? undefined : rethrow), props: { input: byReference({ ...options.props }) } })
}
