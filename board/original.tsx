import { useState } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import {
  HotkeysProvider,
  defineAppHotkeys,
  useAppHotkeyList,
  useAppHotkeys,
  useCustomHotkeys,
  useFormatForDisplay,
  useHotkey,
  useHotkeyHint,
  useHotkeyRecorder,
  useHotkeys
} from "@tanstack/react-hotkeys"

const app = defineAppHotkeys({
  "doc.save": { hotkey: "Mod+S", meta: { name: "Save" } },
  "doc.open": { hotkey: "Mod+O", meta: { name: "Open" } }
})

const Dialog = ({ bump }: { readonly bump: (name: string) => void }) => {
  useHotkey("Mod+S", () => bump("dialog"))
  return <section data-testid="dialog">dialog</section>
}

const Board = () => {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [escapeOn, setEscapeOn] = useState(true)
  const [dialog, setDialog] = useState(false)
  const [last, setLast] = useState("")
  const bump = (name: string) => setCounts((current) => ({ ...current, [name]: (current[name] ?? 0) + 1 }))
  const apps = useAppHotkeys()
  useHotkey(apps["doc.save"], () => bump("save"))
  useHotkey(apps["doc.open"], () => bump("open"))
  useHotkey(["G", "G"], () => bump("gg"), { timeout: 500 })
  useHotkey("Escape", () => bump("escape"), { enabled: escapeOn })
  useHotkeys([
    { hotkey: "Mod+1", callback: () => setLast("one") },
    { hotkey: "Mod+2", callback: () => setLast("two") }
  ])
  const list = useAppHotkeyList()
  const custom = useCustomHotkeys()
  const format = useFormatForDisplay()
  const recorder = useHotkeyRecorder({ onRecord: (hotkey) => custom.setCustomHotkey("doc.open", hotkey) })
  const hint = useHotkeyHint("Mod+S")
  const count = (name: string) => String(counts[name] ?? 0)
  return (
    <div data-board="">
      <output data-testid="save">{count("save")}</output>
      <output data-testid="open">{count("open")}</output>
      <output data-testid="gg">{count("gg")}</output>
      <output data-testid="escape">{count("escape")}</output>
      <output data-testid="dialog-saves">{count("dialog")}</output>
      <output data-testid="last">{last}</output>
      <output data-testid="hint">{String(hint)}</output>
      <kbd data-testid="label">{format("Mod+S")}</kbd>
      <output data-testid="recording">{`${recorder.isRecording}:${recorder.recordedHotkey ?? ""}`}</output>
      <button data-testid="toggle-escape" type="button" onClick={() => setEscapeOn((value) => !value)}>
        escape {String(escapeOn)}
      </button>
      <button data-testid="toggle-dialog" type="button" onClick={() => setDialog((value) => !value)}>
        dialog
      </button>
      <button data-testid="record" type="button" onClick={recorder.startRecording}>
        record
      </button>
      <button data-testid="cancel" type="button" onClick={recorder.cancelRecording}>
        cancel
      </button>
      <button data-testid="rebind" type="button" onClick={() => custom.setCustomHotkey("doc.open", "Mod+E")}>
        rebind
      </button>
      <button data-testid="reset" type="button" onClick={() => custom.resetCustomHotkeys()}>
        reset
      </button>
      <ul data-testid="list">
        {list.map((item) => (
          <li key={item.appHotkey.id}>{`${item.appHotkey.meta?.name}:${item.appHotkey.hotkey ? format(item.appHotkey.hotkey) : "unassigned"}:${item.status}`}</li>
        ))}
      </ul>
      {dialog && (
        <HotkeysProvider scope="dialog" exclusive>
          <Dialog bump={bump} />
        </HotkeysProvider>
      )}
    </div>
  )
}

export const mount = (root: HTMLElement): { readonly unmount: () => void } => {
  const reactRoot = createRoot(root)
  flushSync(() => {
    reactRoot.render(
      <HotkeysProvider appHotkeys={app} defaultOptions={{ platform: "mac" }}>
        <Board />
      </HotkeysProvider>
    )
  })
  return { unmount: () => reactRoot.unmount() }
}
