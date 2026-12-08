import type * as React from "react"
import type { AppHotkeys } from "@tanstack/hotkeys"
import { adapt } from "../harness/src/index.ts"
import * as port from "../src/index.ts"
import { content } from "./runtime.ts"

export const HotkeysProvider = adapt<any>((h, props, { key }) => {
  const { children, ...rest } = props
  return (port.HotkeysProvider as any)(h, { key, props: rest, view: () => content(h, "children", children) })
}) as unknown as <T extends AppHotkeys = AppHotkeys>(props: ProviderProps<T>) => React.JSX.Element

export interface ProviderProps<T extends AppHotkeys = AppHotkeys> extends port.HotkeysProviderProps<T> {
  readonly children?: React.ReactNode
}
