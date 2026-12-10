import { mount } from "../board/original.tsx"
import { cases } from "./cases.original.tsx"
import type { Subjects } from "./kit/types.ts"

export const subjects: Subjects = {
  board: ({ root }) => mount(root),
  cases
}
