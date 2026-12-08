import { mount as mountBoard } from "../board/original.tsx"

export const mount = (root: HTMLElement): void => {
  mountBoard(root)
}
