import { mount as mountBoard } from "../board/port.ts"

export const mount = async (root: HTMLElement): Promise<void> => {
  await mountBoard(root)
}
