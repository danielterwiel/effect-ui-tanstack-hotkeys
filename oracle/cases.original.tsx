import { Component, useState } from "react"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { HotkeyManager, HotkeysProvider, defineAppHotkeys, useAppHotkeys, useHotkey, useHotkeyRecorder } from "@tanstack/react-hotkeys"
import type { Subject } from "./kit/types.ts"
import { needsTheHotkeyTaken, passingOnWarnings, press } from "./cases.ts"
import type { CaseParams } from "./cases.ts"

class Guard extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? <u>fallback</u> : this.props.children
  }
}

interface HotkeyProps {
  readonly hotkey?: string
  readonly call: () => void
  readonly conflict?: CaseParams["conflict"]
  readonly broken?: boolean
  readonly children?: ReactNode
}

const Hotkey = ({ hotkey = "Control+S", call, conflict, broken, children }: HotkeyProps) => {
  useHotkey(hotkey as never, call, { ...(conflict && { conflictBehavior: conflict }) })
  if (broken) throw new Error("broken")
  return children
}

const Two = ({ first, second, conflict }: { readonly first: () => void; readonly second: () => void; readonly conflict: CaseParams["conflict"] }) => {
  useHotkey("Control+S", first, { ...(conflict && { conflictBehavior: conflict }) })
  useHotkey("Control+S", second, { ...(conflict && { conflictBehavior: conflict }) })
  return <i>in</i>
}

const apps = defineAppHotkeys({ "doc.open": { hotkey: "Control+O" } })

const Open = ({ call }: { readonly call: () => void }) => {
  useHotkey(useAppHotkeys()["doc.open" as never], call)
  return <i>open</i>
}

const Shown = () => <i>{(useAppHotkeys() as Record<string, { readonly hotkey: string }>)["doc.open"]!.hotkey}</i>

const Recorder = () => {
  const { isRecording, recordedHotkey, startRecording } = useHotkeyRecorder({ onRecord: () => {} })
  return <button onClick={startRecording}>{isRecording ? "recording" : `${recordedHotkey}`}</button>
}

const Card = ({ head, body }: { readonly head: ReactNode; readonly body: ReactNode }) => (
  <section><header>{head}</header><main>{body}</main></section>
)

const exclusiveError = { hotkey: { conflictBehavior: "error" } } as const

export const cases: Subject = ({ root, params, callback }) => {
  const { of, conflict } = params as unknown as CaseParams
  const c = { ...(conflict && { conflict }) }
  passingOnWarnings(callback)
  if (needsTheHotkeyTaken(of)) HotkeyManager.getInstance().register("Control+S", () => callback("page")())
  const calls = (name: string) => () => callback(name)()
  const view = (screen: number): ReactNode => {
    switch (of) {
      case "swap":
      case "swap with a fallback": {
        const body = <Hotkey key={screen} {...c} call={calls(`k${screen}`)}><i>body {screen}</i></Hotkey>
        return <div><b>owner</b>{of === "swap" ? body : <Guard>{body}</Guard>}</div>
      }
      case "places":
        return (
          <div>
            {screen === 0 ? <Hotkey {...c} call={calls("a")}><i>a</i></Hotkey> : <i>none</i>}
            {screen === 1 ? <Hotkey {...c} call={calls("b")}><i>b</i></Hotkey> : <i>none</i>}
          </div>
        )
      case "screens under a provider":
        return (
          <HotkeysProvider defaultOptions={exclusiveError}>
            <div>
              <nav>menu</nav>
              {screen === 0
                ? <Hotkey key="list" call={calls("list")}><main>list</main></Hotkey>
                : <Hotkey key="detail" call={calls("detail")}><main>detail</main></Hotkey>}
            </div>
          </HotkeysProvider>
        )
      case "nested place":
        return screen === 0
          ? <Hotkey {...c} call={calls("x")}><i>x</i></Hotkey>
          : <div><Hotkey {...c} call={calls("y")}><i>y</i></Hotkey></div>
      case "provider key":
        return (
          <HotkeysProvider key={screen} appHotkeys={apps as never} scope="dialog" exclusive>
            <Open call={calls(`open ${screen}`)} />
          </HotkeysProvider>
        )
      case "registration fails":
        return <div><b>owner</b><Guard><Hotkey conflict="error" call={calls("a")}><i>a</i></Hotkey></Guard></div>
      case "siblings":
        return <div><Hotkey {...c} call={calls("a")}><i>a</i></Hotkey><Hotkey {...c} call={calls("b")}><i>b</i></Hotkey></div>
      case "siblings with a fallback":
        return (
          <div>
            <Guard><Hotkey {...c} call={calls("a")}><i>a</i></Hotkey></Guard>
            <Guard><Hotkey {...c} call={calls("b")}><i>b</i></Hotkey></Guard>
          </div>
        )
      case "three siblings":
        return (
          <div>
            <Hotkey hotkey="Control+A" call={calls("a")}><i>a</i></Hotkey>
            <Guard><Hotkey conflict="error" call={calls("b")}><i>b</i></Hotkey></Guard>
            <Hotkey hotkey="Control+E" call={calls("c")}><i>c</i></Hotkey>
          </div>
        )
      case "nested calls":
        return <div><Two first={calls("a")} second={calls("b")} conflict={conflict} /></div>
      case "broken first sibling":
        return (
          <div>
            <Guard><Hotkey hotkey="Control+X" broken call={calls("x")} /></Guard>
            <Hotkey {...c} call={calls("b")}><i>b</i></Hotkey>
          </div>
        )
      case "stays and leaves":
        return (
          <div>
            <Hotkey hotkey={screen === 0 ? "Control+E" : "Control+S"} {...c} call={calls("stays")}><i>stays</i></Hotkey>
            {screen === 0 ? <Hotkey {...c} call={calls("leaves")}><i>leaves</i></Hotkey> : <i>none</i>}
          </div>
        )
      case "recorder in two slots": {
        const node = <Recorder />
        return <Hotkey call={calls("around")}><Card head={node} body={node} /></Hotkey>
      }
      case "app hotkey under two providers": {
        const node = <Shown />
        return (
          <div>
            <HotkeysProvider appHotkeys={apps as never} customHotkeys={{ "doc.open": "Control+B" } as never}>{node}</HotkeysProvider>
            <HotkeysProvider appHotkeys={apps as never} customHotkeys={{ "doc.open": "Control+E" } as never}>{node}</HotkeysProvider>
          </div>
        )
      }
    }
  }
  let show: (screen: number) => void = () => {}
  const App = () => {
    const [screen, setScreen] = useState(0)
    show = setScreen
    return view(screen)
  }
  const reactRoot = createRoot(root)
  flushSync(() => reactRoot.render(<App />))
  press("s")
  return {
    commands: {
      show: (screen) => show(screen as number),
      registered: () => HotkeyManager.getInstance().registrations.state.size
    },
    unmount: () => reactRoot.unmount()
  }
}
