import { useEffect, useReducer } from "./react.ts"

interface ReadableStore<S> {
  readonly state: S
  readonly subscribe: (listener: () => void) => { readonly unsubscribe: () => void }
}

export function useSelector<S, R>(store: ReadableStore<S>, select: (state: S) => R): R {
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  const selected = select(store.state)
  useEffect(() => {
    let seen = selected
    const subscription = store.subscribe(() => {
      const next = select(store.state)
      if (!Object.is(next, seen)) {
        seen = next
        rerender()
      }
    })
    return () => subscription.unsubscribe()
  }, [store])
  return selected
}
