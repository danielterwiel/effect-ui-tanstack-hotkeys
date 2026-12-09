import { View } from "effect/ui"
import { describe, expectTypeOf, it } from "vitest"
import {
  defineAppHotkeys,
  formatForDisplay,
  HotkeysProvider,
  UseAppHotkeyList,
  UseAppHotkeys,
  UseCustomHotkeys,
  UseFormatForDisplay,
  UseHotkey,
  UseHotkeyHint,
  UseHotkeyRecorder,
  UseHotkeys
} from "@danielterwiel/effect-ui-tanstack-hotkeys"
import type {
  AppHotkeyListItem,
  AppHotkeys,
  HotkeyPlatform,
  Hotkey,
  HotkeyCallback,
  HotkeyCallbackContextFor,
  HotkeyChord,
  HotkeyChordCallbackContext,
  HotkeyRecorderState,
  HotkeySequence,
  HotkeySequenceCallbackContext,
  HotkeysProviderProps,
  RegisterableHotkey,
  RegisteredAppHotkeys,
  TypedHotkeyProps,
  UseCustomHotkeysResult,
  UseHotkeyDefinition
} from "@danielterwiel/effect-ui-tanstack-hotkeys"

declare const h: View.HelperBase<never, unknown>
declare const memo: <A, B>(f: (a: A) => B) => (a: A) => B
declare const twice: <A, B>(f: (a: A, b: B) => void) => (a: A, b: B) => void
const nothing = View.text("")
const app = defineAppHotkeys({ "doc.open": { hotkey: "Mod+O" }, "doc.close": { hotkey: ["G", "C"] } })

const keyed = <P,>(key: string, props: P) => ({ key, props })
const shown = <A,>(read: (parts: A) => void) => (parts: A) => {
  read(parts)
  return nothing
}
function bound<const T extends RegisterableHotkey>(
  hotkey: T,
  callback: HotkeyCallback<HotkeyCallbackContextFor<T>>
): TypedHotkeyProps<T> {
  return { hotkey, callback }
}
const provided = <T extends AppHotkeys>(appHotkeys: T, platform: HotkeyPlatform) => ({ appHotkeys, defaultOptions: { platform } })

type Exactly<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
declare const exactly: <Expected>() => <Actual>(
  actual: Actual,
  ...same: Exactly<Actual, Expected> extends true ? [] : ["the type is not exactly the expected one"]
) => void

describe("what view receives from HotkeysProvider", () => {
  it("props written in the call: the view takes nothing and the child is a view child", () => {
    const child = HotkeysProvider(h, { key: "provider", props: { appHotkeys: app, defaultOptions: { platform: "mac" } } }, (...parts) => {
      expectTypeOf(parts).toEqualTypeOf<[parts?: void]>()
      return nothing
    })
    expectTypeOf(child).toEqualTypeOf<View.Child<never, never>>()
    exactly<HotkeysProviderProps | undefined>()(null as unknown as Parameters<typeof HotkeysProvider>[1]["props"])
  })

  it("props made by a generic helper of the user's, and a view made by one", () => {
    HotkeysProvider(h, { props: provided(app, "windows") }, (...parts) => {
      expectTypeOf(parts).toEqualTypeOf<[parts?: void]>()
      return nothing
    })
    HotkeysProvider(h, keyed("provider", { scope: "editor", exclusive: true }), shown((parts) => {
      expectTypeOf(parts).toEqualTypeOf<void>()
    }))
  })

  it("a prop of the wrong type and view inside the options do not compile", () => {
    // @ts-expect-error enabled is a boolean
    HotkeysProvider(h, { props: { enabled: "yes" } }, () => nothing)
    // @ts-expect-error view is the third argument
    HotkeysProvider(h, { props: {}, view: () => nothing })
    // @ts-expect-error view is the third argument only
    HotkeysProvider(h, { props: {}, view: () => nothing }, () => nothing)
  })
})

describe("what the callback and view receive from UseHotkey", () => {
  it("a chord written in the call", () => {
    UseHotkey(h, { props: { hotkey: "Mod+S", callback: (event, context) => {
      expectTypeOf(event).toEqualTypeOf<KeyboardEvent>()
      exactly<HotkeyChordCallbackContext>()(context)
    } } }, (parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
      return nothing
    })
  })

  it("a sequence written in the call, with the options of a sequence", () => {
    UseHotkey(h, { key: "go", props: { hotkey: ["G", "G"], callback: (_event, context) => {
      exactly<HotkeySequenceCallbackContext>()(context)
    }, options: { timeout: 500 } } }, (parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
      return nothing
    })
  })

  it("an app hotkey", () => {
    const child = UseHotkey(h, { props: { hotkey: app["doc.open"], callback: (event) => {
      expectTypeOf(event).toEqualTypeOf<KeyboardEvent>()
    } } }, (parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
      return nothing
    })
    expectTypeOf(child).toEqualTypeOf<View.Child<never, never>>()
  })

  it("a callback that is the call of a generic helper", () => {
    UseHotkey(h, { props: { hotkey: "Mod+S", callback: twice((event: KeyboardEvent, context: HotkeyChordCallbackContext) => {
      expectTypeOf(event).toEqualTypeOf<KeyboardEvent>()
      exactly<HotkeyChord>()(context.hotkey)
    }) } }, (parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
      return nothing
    })
  })

  it("props made by a generic helper of the user's, and a view made by one", () => {
    UseHotkey(h, { props: bound(["G", "G"], (_event, context) => {
      exactly<HotkeySequenceCallbackContext>()(context)
    }) }, shown((parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
    }))
  })

  it("the options of a sequence are refused for a chord", () => {
    // @ts-expect-error timeout belongs to a sequence
    UseHotkey(h, { props: { hotkey: "Mod+S", callback: () => {}, options: { timeout: 500 } } }, () => nothing)
  })
})

describe("what view receives from UseHotkeys", () => {
  it("definitions written in the call", () => {
    UseHotkeys(h, { props: { hotkeys: [{ hotkey: "Mod+S", callback: () => {} }, { hotkey: ["G", "G"], callback: () => {} }], commonOptions: { preventDefault: true } } }, (parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
      return nothing
    })
  })

  it("definitions made by a generic helper of the user's, and a view made by one", () => {
    const definitions = <T extends ReadonlyArray<UseHotkeyDefinition>>(hotkeys: T) => ({ hotkeys })
    UseHotkeys(h, keyed("all", definitions([{ hotkey: "Escape", callback: memo((event: KeyboardEvent) => event.key) }])), shown((parts) => {
      expectTypeOf(parts).toEqualTypeOf<undefined>()
    }))
  })
})

describe("what view receives from the calls that take no props", () => {
  it("UseAppHotkeys: the registered app hotkeys", () => {
    UseAppHotkeys(h, { props: {} }, (appHotkeys) => {
      exactly<RegisteredAppHotkeys>()(appHotkeys)
      return nothing
    })
    UseAppHotkeys(h, keyed("app", {}), shown((appHotkeys) => {
      exactly<RegisteredAppHotkeys>()(appHotkeys)
    }))
  })

  it("UseAppHotkeyList: the list", () => {
    UseAppHotkeyList(h, { props: {} }, (list) => {
      exactly<Array<AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>>>()(list)
      return nothing
    })
    UseAppHotkeyList(h, keyed("list", {}), shown((list) => {
      exactly<Array<AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>>>()(list)
    }))
  })

  it("UseCustomHotkeys: the custom hotkeys and their setters", () => {
    UseCustomHotkeys(h, { key: "custom", props: {} }, (custom) => {
      exactly<UseCustomHotkeysResult>()(custom)
      expectTypeOf(custom.resetCustomHotkeys).toEqualTypeOf<() => void>()
      return nothing
    })
    UseCustomHotkeys(h, keyed("custom", {}), shown((custom) => {
      exactly<UseCustomHotkeysResult>()(custom)
    }))
  })

  it("UseFormatForDisplay: the formatter", () => {
    UseFormatForDisplay(h, { props: {} }, (format) => {
      exactly<typeof formatForDisplay>()(format)
      expectTypeOf(format("Mod+S")).toEqualTypeOf<string>()
      expectTypeOf(format("Mod+S", { parts: true })).toEqualTypeOf<Array<string>>()
      return View.text(format("Mod+S"))
    })
    UseFormatForDisplay(h, keyed("format", {}), shown((format) => {
      exactly<typeof formatForDisplay>()(format)
      expectTypeOf(format(["G", "G"], { parts: true })).toEqualTypeOf<Array<Array<string>>>()
    }))
  })
})

describe("what view receives from UseHotkeyHint", () => {
  it("a hotkey written in the call, an app hotkey, and options", () => {
    UseHotkeyHint(h, { props: { hotkey: "Mod+S" } }, (held) => {
      expectTypeOf(held).toEqualTypeOf<boolean>()
      return nothing
    })
    UseHotkeyHint(h, { key: "hint", props: { hotkey: app["doc.open"], options: { exact: true } } }, (held) => {
      expectTypeOf(held).toEqualTypeOf<boolean>()
      return nothing
    })
  })

  it("props and a view made by generic helpers of the user's", () => {
    UseHotkeyHint(h, keyed("hint", { hotkey: null }), shown((held) => {
      expectTypeOf(held).toEqualTypeOf<boolean>()
    }))
  })
})

describe("what view receives from UseHotkeyRecorder", () => {
  it("a recorder of one chord", () => {
    UseHotkeyRecorder(h, { props: { onRecord: (hotkey) => {
      exactly<HotkeyChord>()(hotkey)
    } } }, (recorder) => {
      exactly<HotkeyRecorderState<HotkeyChord>>()(recorder)
      exactly<HotkeyChord | null>()(recorder.recordedHotkey)
      expectTypeOf(recorder.startRecording).toEqualTypeOf<() => void>()
      return nothing
    })
  })

  it("a recorder of a sequence", () => {
    UseHotkeyRecorder(h, { key: "recorder", props: { maxSteps: 3, onRecord: (hotkey) => {
      exactly<Hotkey>()(hotkey)
    } } }, (recorder) => {
      exactly<HotkeyRecorderState>()(recorder)
      exactly<Hotkey | null>()(recorder.recordedHotkey)
      exactly<HotkeySequence>()(recorder.steps)
      return nothing
    })
  })

  it("onRecord that is the call of a generic helper, and a view made by one", () => {
    UseHotkeyRecorder(h, { props: { onRecord: memo((hotkey: HotkeyChord) => hotkey.length) } }, (recorder) => {
      exactly<HotkeyRecorderState<HotkeyChord>>()(recorder)
      return nothing
    })
    UseHotkeyRecorder(h, keyed("recorder", { onRecord: memo((hotkey: HotkeyChord) => hotkey.length) }), shown((recorder) => {
      expectTypeOf(recorder.isRecording).toEqualTypeOf<boolean>()
    }))
  })
})

describe("beside props", () => {
  it("key, fallback and onFailure stay in the options", () => {
    UseHotkeyHint(h, { key: "hint", props: { hotkey: "Mod+S" }, fallback: () => nothing, onFailure: () => undefined }, (held) => {
      expectTypeOf(held).toEqualTypeOf<boolean>()
      return nothing
    })
  })

  it("a view declared before the call, and one of the wrong type refused", () => {
    const hint = (held: boolean) => View.text(held ? "held" : "")
    UseHotkeyHint(h, { props: { hotkey: "Mod+S" } }, hint)
    const wrong = (held: string) => View.text(held)
    // @ts-expect-error the view takes a boolean
    UseHotkeyHint(h, { props: { hotkey: "Mod+S" } }, wrong)
  })

  it("view inside the options does not compile", () => {
    // @ts-expect-error view is the third argument
    UseHotkeyHint(h, { props: { hotkey: "Mod+S" }, view: () => nothing })
    // @ts-expect-error view is the third argument only
    UseAppHotkeys(h, { props: {}, view: () => nothing }, () => nothing)
  })
})
