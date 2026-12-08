import { mount } from "../board/port.ts"
import type { Subjects } from "./kit/types.ts"

export const subjects: Subjects = {
  board: ({ root }) => mount(root)
}
