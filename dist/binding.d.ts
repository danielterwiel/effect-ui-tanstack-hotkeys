import { Cause, Schema } from "effect";
import { Subscription, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import type { Store } from "@tanstack/hotkeys/adapter";
import type { HotkeysContext, HotkeysProvider } from "./HotkeysProvider.js";
export declare const anyOf: <A>() => Schema.declare<A, A>;
export declare const byReference: <A>(value: A) => A;
export declare const identityOf: (value: object) => number;
export declare const rethrow: (failure: {
    readonly cause: Cause.Cause<unknown>;
}) => never;
export declare class Cell {
    emit: (() => void) | undefined;
    started: boolean;
    queued: boolean;
    context: unknown;
    data: any;
    private watches;
    private subscribed;
    private slots;
    private pending;
    private rendering;
    private flushed;
    readonly check: () => void;
    begin(): void;
    select<S, R>(store: Store<S>, select: (state: S) => R): R;
    effect(run: () => (() => void) | void, deps?: ReadonlyArray<unknown>): void;
    flush(again?: boolean): void;
    close(): void;
}
export declare const render: <A>(cell: Cell, context: unknown, run: () => A) => A;
export declare const Message: UiSchema.TaggedEnum<{
    readonly Notified: Schema.TaggedStruct<"Notified", {}>;
}>;
export declare const watching: (cell: Cell, input: object, tick: number) => readonly [Subscription.Subscription<{
    readonly _tag: "Notified";
}, never>, Subscription.Subscription<never, never>];
export declare const bump: ($: {
    readonly evolve: (fields: {
        readonly tick: (tick: number) => number;
    }) => any;
}) => any;
export type Failure = {
    readonly cause: Cause.Cause<unknown>;
};
export interface CallOptions<Props, Parts, Msg, RV, RF> {
    readonly key?: string | undefined;
    readonly props: Props;
    readonly view: (parts: Parts) => View.Content<Msg, RV>;
    readonly fallback?: ((failure: any) => View.Content<Msg, RF>) | undefined;
    readonly onFailure?: ((failure: any) => Msg | undefined) | undefined;
}
export type Call<Props, Parts> = <Msg, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<Props, Parts, Msg, RV, RF>) => View.Child<Msg, RV | RF>;
export declare const define: <Props, Parts>(name: string, parts: (cell: Cell, props: Props, context: HotkeysContext | undefined) => Parts, provider: typeof HotkeysProvider) => Call<Props, Parts>;
