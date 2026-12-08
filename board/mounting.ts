import type { Effect, Scope } from "effect"

export const mounting = <A>(effect: Effect.Effect<A, never, unknown>): Effect.Effect<A, never, Scope.Scope> =>
  effect as Effect.Effect<A, never, Scope.Scope>
