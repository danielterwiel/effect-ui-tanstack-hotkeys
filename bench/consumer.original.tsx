import { createRoot } from "react-dom/client"
import { HotkeysProvider, useHotkey } from "@tanstack/react-hotkeys"

const Registered = () => {
  useHotkey("Mod+S", () => {})
  return <div />
}

const root = document.getElementById("root")
if (root !== null) {
  createRoot(root).render(
    <HotkeysProvider>
      <Registered />
    </HotkeysProvider>
  )
}
