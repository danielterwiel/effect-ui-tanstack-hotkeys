import { Cause, Equal, Schema } from "effect"
import { Component, Subscription, UiSchema, View } from "effect/ui"
import { Html } from "effect/ui/html"
import { adapt, drain } from "../harness/src/index.ts"
import { JsxRoot } from "../harness/src/jsx.ts"
import { Fragment, isJsxElement, jsx as harnessJsx } from "../harness/src/jsx-runtime.ts"
import type { JsxElement, JsxNode } from "../harness/src/jsx-runtime.ts"

export { Fragment }

const anyOf = <A>() => Schema.declare((_input: unknown): _input is A => true)

export const byReference = <A>(value: A): A => {
  if (typeof value === "object" && value !== null) Equal.byReferenceUnsafe(value)
  return value
}

const identities = new WeakMap<object, number>()
let identityCount = 0

const identityOf = (value: object): number => {
  const known = identities.get(value)
  if (known !== undefined) return known
  identityCount++
  identities.set(value, identityCount)
  return identityCount
}

interface Emitter {
  emit: (() => void) | undefined
  dirty: boolean
  alive: boolean
}

interface EffectSlot {
  ran: boolean
  deps: ReadonlyArray<unknown> | undefined
  cleanup: (() => void) | void
  next: { readonly run: () => (() => void) | void; readonly deps: ReadonlyArray<unknown> | undefined } | undefined
  queued: boolean
}

interface Store extends Emitter {
  readonly slots: Array<any>
  readonly effects: Array<EffectSlot>
}

export interface SuspenseValue {
  readonly fallback: JsxNode
}

export interface BoundaryStore extends Emitter {
  error: { readonly value: unknown } | undefined
  readonly report: (error: unknown) => void
}

interface Frame {
  readonly store: Store
  readonly fn: unknown
  readonly resolved: ReadonlyArray<unknown>
  readonly registered: Array<() => void>
  index: number
  port: number
}

export interface PortCall {
  readonly key: string
  readonly view: (value: any) => unknown
  readonly pending: (() => unknown) | undefined
  readonly fallback: ((failure: { readonly cause: Cause.Cause<unknown> }) => unknown) | undefined
}

class Unresolved {
  constructor(readonly index: number, readonly declare: (h: any, call: PortCall) => unknown) {}
}

let current: Frame | undefined
let depth = 0
let flushing = false
let scheduled = false
let versions = 0
const dirty: Array<Emitter> = []
const effectQueue: Array<{ readonly store: Store; readonly slot: EffectSlot }> = []

const completed = new Set<(fn: unknown) => void>()

export const onCompleted = (listener: (fn: unknown) => void): (() => void) => {
  completed.add(listener)
  return () => {
    completed.delete(listener)
  }
}

const frame = (): Frame => {
  if (current === undefined) throw new Error("test-support: a hook was called outside a function component")
  return current
}

const runEffect = (store: Store, slot: EffectSlot): void => {
  slot.queued = false
  const next = slot.next
  slot.next = undefined
  if (!store.alive || next === undefined) return
  if (slot.ran && next.deps !== undefined && slot.deps !== undefined && sameDeps(slot.deps, next.deps)) return
  if (typeof slot.cleanup === "function") slot.cleanup()
  slot.ran = true
  slot.deps = next.deps
  slot.cleanup = next.run()
}

export const flush = (): void => {
  if (flushing) return
  flushing = true
  try {
    for (let round = 0; round < 200; round++) {
      if (dirty.length === 0 && effectQueue.length === 0) break
      for (const emitter of dirty.splice(0)) {
        emitter.dirty = false
        emitter.emit?.()
      }
      drain()
      for (const { store, slot } of effectQueue.splice(0)) runEffect(store, slot)
    }
  } finally {
    flushing = false
  }
}

const requestFlush = (): void => {
  if (depth > 0 || flushing || scheduled) return
  scheduled = true
  queueMicrotask(() => {
    scheduled = false
    if (depth === 0) flush()
  })
}

export const invalidate = (emitter: Emitter): void => {
  if (!emitter.dirty) {
    emitter.dirty = true
    dirty.push(emitter)
  }
  requestFlush()
}

export const enter = (): void => {
  depth++
}

export const leave = (): void => {
  depth--
  if (depth === 0) flush()
}

export const scoped = <A>(run: () => A): A => {
  enter()
  try {
    return run()
  } finally {
    leave()
  }
}

export const resetShim = (): void => {
  completed.clear()
  dirty.length = 0
  effectQueue.length = 0
  depth = 0
}

const sameDeps = (a: ReadonlyArray<unknown>, b: ReadonlyArray<unknown>): boolean =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]))

const slotOf = <A>(make: (store: Store) => A): A => {
  const active = frame()
  const index = active.index++
  if (index >= active.store.slots.length) active.store.slots.push(make(active.store))
  return active.store.slots[index]
}

export const useState = (initial?: unknown): [any, (next: unknown) => void] => {
  const slot = slotOf((store) => {
    const made = {
      value: typeof initial === "function" ? (initial as () => unknown)() : initial,
      set: (next: unknown) => {
        const value = typeof next === "function" ? (next as (previous: unknown) => unknown)(made.value) : next
        if (Object.is(value, made.value)) return
        made.value = value
        invalidate(store)
      }
    }
    return made
  })
  return [slot.value, slot.set]
}

export const useReducer = (
  reducer: (state: any, action: any) => any,
  initialArg?: unknown,
  init?: (arg: any) => any
): [any, (action?: unknown) => void] => {
  const slot = slotOf((store) => {
    const made = {
      reducer,
      value: init === undefined ? initialArg : init(initialArg),
      dispatch: (action?: unknown) => {
        const value = made.reducer(made.value, action)
        if (Object.is(value, made.value)) return
        made.value = value
        invalidate(store)
      }
    }
    return made
  })
  slot.reducer = reducer
  return [slot.value, slot.dispatch]
}

export const useRef = (initial?: unknown): { current: any } => slotOf(() => ({ current: initial }))

export const useMemo = <A>(make: () => A, deps?: ReadonlyArray<unknown>): A => {
  const slot = slotOf(() => ({ value: make(), deps }))
  if (deps === undefined || slot.deps === undefined || !sameDeps(slot.deps, deps)) {
    if (slot.deps !== deps) {
      slot.value = make()
      slot.deps = deps
    }
  }
  return slot.value
}

export const useCallback = <A>(callback: A, deps?: ReadonlyArray<unknown>): A => useMemo(() => callback, deps)

export const useId = (): string => slotOf(() => ({ id: `:r${(++versions).toString(36)}:` })).id

export const useEffect = (run: () => (() => void) | void, deps?: ReadonlyArray<unknown>): void => {
  const active = frame()
  const slot = slotOf((store): EffectSlot => {
    const made: EffectSlot = { ran: false, deps: undefined, cleanup: undefined, next: undefined, queued: false }
    store.effects.push(made)
    return made
  })
  active.registered.push(() => {
    slot.next = { run, deps }
    if (!slot.queued) {
      slot.queued = true
      effectQueue.push({ store: active.store, slot })
    }
  })
}

export const portHook = (declare: (h: any, call: PortCall) => unknown): any => {
  const active = frame()
  const index = active.port++
  if (index < active.resolved.length) return active.resolved[index]
  throw new Unresolved(index, declare)
}

const Tick = UiSchema.TaggedEnum({ Tick: {} })

const emitter = (name: string, target: Emitter, closed?: () => void) =>
  Subscription.direct<null, typeof Tick.Type>(name, identityOf(target), null, (_context, controls) => {
    target.emit = () => controls.enter(() => controls.emit(Tick.Tick()))
    return {
      start: () => {
        if (target.dirty) {
          target.dirty = false
          invalidate(target)
        }
      },
      close: () => {
        target.emit = undefined
        target.alive = false
        closed?.()
      }
    }
  })

const SuspenseProvider = Component.define({
  name: "Suspense",
  props: anyOf<{ readonly version: number; readonly value: SuspenseValue }>(),
  model: Schema.Null,
  message: Schema.Never,
  shares: ({ props }) => props.value
}).make({
  init: () => null,
  update: ($) => $.model
})

const BoundaryProvider = Component.define({
  name: "ErrorBoundary",
  props: anyOf<{ readonly version: number }>(),
  model: Schema.Struct({ store: anyOf<BoundaryStore>(), tick: Schema.Number }),
  message: Tick,
  shares: ({ model }) => model.store
}).make({
  init: () => {
    const store: BoundaryStore = byReference({
      emit: undefined,
      dirty: false,
      alive: true,
      error: undefined,
      report: (error: unknown) => {
        if (store.error !== undefined) return
        store.error = { value: error }
        console.error("%o\n\n%s\n", error, "The above error reached an error boundary of the test shim.")
        invalidate(store)
      }
    })
    return { store, tick: 0 }
  },
  update: { Tick: ($) => $.evolve({ tick: (tick) => tick + 1 }) },
  subscriptions: ({ model }) => [emitter("boundary", model.store)],
  parts: (_p, model) => model.store
})

export const content = (h: any, key: string, tree: unknown): unknown =>
  JsxRoot(h, { key, props: { version: ++versions, tree: byReference(tree) as never } })

const errorOf = (failure: { readonly cause: Cause.Cause<unknown> }): unknown => Cause.squash(failure.cause)

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function"

const FnHost: any = Html.component({
  name: "Fn",
  props: anyOf<{ readonly version: number; readonly fn: (props: any) => JsxNode; readonly props: any }>(),
  model: Schema.Struct({ store: anyOf<Store>(), tick: Schema.Number }),
  message: Tick,
  reads: {
    suspense: { provider: SuspenseProvider, optional: true },
    boundary: { provider: BoundaryProvider, optional: true }
  }
}).make({
  init: () => ({
    store: byReference<Store>({ emit: undefined, dirty: false, alive: true, slots: [], effects: [] }),
    tick: 0
  }),
  update: { Tick: ($) => $.evolve({ tick: (tick) => tick + 1 }) },
  subscriptions: ({ model }) => [
    emitter("fn", model.store, () => {
      for (const slot of model.store.effects) {
        if (typeof slot.cleanup === "function") slot.cleanup()
        slot.cleanup = undefined
      }
    })
  ],
  view: (h: any, model): any => {
    const store = model.store
    const fn = h.props.fn
    const props = h.props.props
    const suspense: SuspenseValue | undefined = h.reads.suspense
    const boundary: BoundaryStore | undefined = h.reads.boundary
    const pending = suspense === undefined ? undefined : () => content(h, "pending", suspense.fallback)
    const failed = (error: unknown): unknown => {
      boundary?.report(error)
      return View.text("")
    }
    const attempt = (resolved: ReadonlyArray<unknown>): unknown => {
      const active: Frame = { store, fn, resolved, registered: [], index: 0, port: 0 }
      const outer = current
      current = active
      let out: JsxNode
      try {
        out = fn(props)
      } catch (thrown) {
        if (thrown instanceof Unresolved) {
          return thrown.declare(h, {
            key: `hook:${thrown.index}`,
            view: (value) => attempt([...resolved, value]),
            pending,
            fallback: boundary === undefined ? undefined : (failure) => failed(errorOf(failure))
          })
        }
        if (isThenable(thrown)) {
          void Promise.resolve(thrown).then(() => invalidate(store), () => invalidate(store))
          return pending === undefined ? View.text("") : pending()
        }
        if (boundary === undefined) throw thrown
        return failed(thrown)
      } finally {
        current = outer
      }
      for (const register of active.registered) register()
      if (active.registered.length > 0) requestFlush()
      for (const listener of completed) listener(fn)
      return content(h, "out", out)
    }
    return attempt([])
  }
})

const hosts = new WeakMap<object, unknown>()

const hostOf = (fn: (props: any) => JsxNode): unknown => {
  const known = hosts.get(fn)
  if (known !== undefined) return known
  const host = adapt<any>((h, props, context) =>
    FnHost(h, {
      key: `${context.key}#${identityOf(fn)}`,
      props: { version: ++versions, fn, props: byReference({ ...props }) }
    })
  )
  hosts.set(fn, host)
  return host
}

const AdapterTypeId = Symbol.for("effect-ui-harness/Adapter")

const isPlainFunction = (type: unknown): type is (props: any) => JsxNode =>
  typeof type === "function" && !(AdapterTypeId in type) && !("definition" in type)

export const jsx = (type: unknown, props: Readonly<Record<string, any>> | null, key?: unknown): JsxElement =>
  byReference(harnessJsx(isPlainFunction(type) ? hostOf(type) : type, props, key))

export const createElement = (
  type: unknown,
  props?: Readonly<Record<string, any>> | null,
  ...children: Array<JsxNode>
): JsxElement => {
  const { key, ...rest } = props ?? {}
  return jsx(
    type,
    children.length === 0 ? rest : { ...rest, children: children.length === 1 ? children[0] : children },
    key
  )
}

export const Suspense: any = adapt<any>((h, props, context) =>
  (SuspenseProvider as any)(h, {
    key: context.key,
    props: { version: ++versions, value: byReference({ fallback: props.fallback }) },
    view: () => content(h, "children", props.children)
  })
)

export const StrictMode: any = adapt<any>((_h, props, context) => context.render(props.children))

export const ErrorBoundary: any = adapt<any>((h, props, context) =>
  (BoundaryProvider as any)(h, {
    key: context.key,
    props: { version: ++versions },
    view: (store: BoundaryStore) => {
      const caught = store.error
      if (caught === undefined) return content(h, "children", props.children)
      const resetErrorBoundary = (): void => {
        props.onReset?.()
        store.error = undefined
        invalidate(store)
      }
      if (typeof props.fallbackRender === "function") {
        return content(h, "fallback", props.fallbackRender({ error: caught.value, resetErrorBoundary }))
      }
      if (props.FallbackComponent !== undefined) {
        return content(h, "fallback", jsx(props.FallbackComponent, { error: caught.value, resetErrorBoundary }))
      }
      return content(h, "fallback", props.fallback)
    }
  })
)

export const isElement = isJsxElement
