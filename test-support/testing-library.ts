import * as harness from "../harness/src/index.ts"
import { enter, jsx, leave, resetShim, scoped } from "./runtime.ts"

export * from "../harness/src/index.ts"

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function"

export const act = (callback: () => unknown): any => {
  enter()
  let result: unknown
  try {
    result = callback()
  } catch (error) {
    leave()
    throw error
  }
  if (isThenable(result)) {
    return (async () => {
      try {
        return await harness.act(() => result as PromiseLike<unknown>)
      } finally {
        leave()
      }
    })()
  }
  try {
    harness.drain()
  } finally {
    leave()
  }
  return { then: (onFulfilled: any, onRejected: any) => Promise.resolve(result).then(onFulfilled, onRejected) }
}

const wrapped = <F extends (...args: Array<any>) => any>(run: F): F =>
  ((...args: Array<any>) => scoped(() => run(...args))) as F

export const fireEvent: typeof harness.fireEvent = Object.assign(
  wrapped(harness.fireEvent as never),
  Object.fromEntries(
    Object.entries(harness.fireEvent).map(([name, run]) => [name, typeof run === "function" ? wrapped(run as never) : run])
  )
) as never

export const render = (ui: any, options?: any): any => {
  const rendered: any = scoped(() => (harness.render as any)(ui, options))
  return {
    ...rendered,
    rerender: wrapped(rendered.rerender),
    unmount: wrapped(rendered.unmount)
  }
}

export const cleanup = (): void => {
  ;(harness as { cleanup?: () => void }).cleanup?.()
  resetShim()
}

export interface RenderHookOptions<Props> {
  readonly initialProps?: Props
  readonly wrapper?: (props: { readonly children: any }) => any
  readonly container?: HTMLElement
}

export const renderHook = <Result, Props = undefined>(
  fn: (props: Props) => Result,
  options: RenderHookOptions<Props> = {}
): {
  readonly result: { readonly current: Result }
  readonly rerender: (props?: Props) => void
  readonly unmount: () => void
} => {
  const result = { current: undefined as Result }
  const Test = (props: { readonly hookProps: Props }) => {
    result.current = fn(props.hookProps)
    return null
  }
  const ui = (hookProps: Props) => {
    const element = jsx(Test, { hookProps })
    return options.wrapper === undefined ? element : jsx(options.wrapper, { children: element })
  }
  let props = options.initialProps as Props
  const { wrapper: _wrapper, initialProps: _initialProps, ...renderOptions } = options
  const rendered = render(ui(props), renderOptions)
  return {
    result,
    rerender: (next?: Props) => {
      if (next !== undefined) props = next
      rendered.rerender(ui(props))
    },
    unmount: rendered.unmount
  }
}
