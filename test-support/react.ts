import {
  createElement,
  Fragment,
  scoped,
  StrictMode,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState
} from "./runtime.ts"

const useLayoutEffect = useEffect

const useInsertionEffect = useEffect

const act = <A>(run: () => A): A => scoped(run)

const version = "19.2.8"

export {
  act,
  createElement,
  Fragment,
  StrictMode,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  version
}

export default {
  act,
  createElement,
  Fragment,
  StrictMode,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  version
}
