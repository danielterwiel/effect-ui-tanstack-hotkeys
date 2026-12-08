import { render } from "./testing-library.ts"

export const renderToString = (tree: unknown): string => {
  const container = document.createElement("div")
  const rendered = render(tree, { container })
  const html = container.innerHTML.replace(/<!--.*?-->/g, "")
  rendered.unmount()
  return html
}
