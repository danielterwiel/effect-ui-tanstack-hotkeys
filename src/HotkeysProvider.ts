import { Schema } from "effect"
import { Component } from "effect/ui"
import { publishAppHotkeysStore } from "@tanstack/hotkeys"
import type {
  AppHotkeys,
  AppHotkeysStore,
  CustomHotkeys,
  HotkeyChordRecorderOptions,
  HotkeyPlatform,
  HotkeySequenceRecorderOptions
} from "@tanstack/hotkeys"
import {
  activateHotkeysProviderScope,
  createAppHotkeysStore,
  getHotkeysProviderScopeKey,
  mergeHotkeysProviderDefaults
} from "@tanstack/hotkeys/adapter"
import type { HotkeysProviderScopeProps } from "@tanstack/hotkeys/adapter"
import { anyOf, byReference, Cell, increment, Message, noTicks, render, Ticks, viewLast, watching } from "./binding.ts"
import type { UseHotkeyCommonOptions } from "./useHotkey.ts"

export interface HotkeysProviderOptions {
  readonly platform?: HotkeyPlatform
  readonly hotkey?: UseHotkeyCommonOptions
  readonly hotkeyRecorder?: Partial<
    Omit<HotkeyChordRecorderOptions & HotkeySequenceRecorderOptions, "maxSteps" | "onRecord" | "validate">
  >
}

export interface HotkeysContext {
  readonly appHotkeysStore: AppHotkeysStore | null
  readonly defaultOptions: HotkeysProviderOptions
  readonly enabled: boolean
}

export interface HotkeysProviderProps<T extends AppHotkeys = AppHotkeys> extends HotkeysProviderScopeProps {
  readonly appHotkeys?: T
  readonly customHotkeys?: CustomHotkeys<T> | null
  readonly onCustomHotkeysChange?: (customHotkeys: CustomHotkeys<T>) => void
  readonly defaultOptions?: HotkeysProviderOptions
}

const NO_OPTIONS: HotkeysProviderOptions = {}

export const HotkeysShare = Component.define({
  name: "HotkeysProvider",
  props: anyOf<HotkeysProviderProps>(),
  model: Schema.Struct({ cell: anyOf<Cell>(), store: anyOf<AppHotkeysStore | null>(), ...Ticks }),
  message: Message,
  reads: { outer: { provider: "self", optional: true } },
  shares: {
    value: ({ model, props, reads }): HotkeysContext => {
      const outer = reads.outer as HotkeysContext | undefined
      return {
        appHotkeysStore: (model.store as AppHotkeysStore | null) ?? outer?.appHotkeysStore ?? null,
        defaultOptions: mergeHotkeysProviderDefaults(
          outer?.defaultOptions ?? NO_OPTIONS,
          props.defaultOptions ?? NO_OPTIONS,
          props.scope
        ),
        enabled: (outer?.enabled ?? true) && (props.enabled ?? true)
      }
    }
  }
}).make({
  init: ($) => {
    const { appHotkeys, customHotkeys, onCustomHotkeysChange } = $.props
    return $.set({
      cell: byReference(new Cell()),
      ...noTicks,
      store: appHotkeys
        ? byReference(createAppHotkeysStore(appHotkeys, { ...(customHotkeys !== undefined && { customHotkeys }), ...(onCustomHotkeysChange && { onCustomHotkeysChange }) }))
        : null
    })
  },
  update: { Notified: ($) => $.evolve({ tick: increment }), Drawn: ($) => $.evolve({ drawn: increment }) },
  subscriptions: ({ model }) => watching(model.cell),
  parts: (p, model) => {
    const cell: Cell = model.cell
    const store: AppHotkeysStore | null = model.store
    const outer = p.reads.outer
    const { appHotkeys, customHotkeys, onCustomHotkeysChange, scope, exclusive = false, enabled = true } = p.props
    return render(cell, [p.props, outer, model.tick], () => {
      const scopeKey = getHotkeysProviderScopeKey({
        scope,
        exclusive,
        active: (outer?.enabled ?? true) && enabled,
        parent: outer?.defaultOptions.hotkey?.scope
      })
      cell.effect(() => (scopeKey ? activateHotkeysProviderScope(scopeKey) : undefined), [scopeKey])
      cell.effect(() => {
        store?.setOptions({ ...(customHotkeys !== undefined && { customHotkeys }), ...(onCustomHotkeysChange && { onCustomHotkeysChange }) })
      }, [store, customHotkeys, onCustomHotkeysChange])
      cell.effect(() => {
        if (appHotkeys) store?.setAppHotkeys(appHotkeys)
      }, [store, appHotkeys])
      cell.effect(() => (store ? publishAppHotkeysStore(store) : undefined), [store])
    })
  }
})

export const HotkeysProvider = viewLast(HotkeysShare)
