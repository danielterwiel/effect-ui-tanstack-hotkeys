import { Cause, Schema } from "effect";
import type { AsyncResult } from "effect/reactivity";
import { Component, Subscription, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import type { Store } from "@tanstack/hotkeys/adapter";
import type { HotkeysContext, HotkeysShare } from "./HotkeysProvider.js";
export declare const anyOf: <A>() => Schema.declare<A, A>;
export declare const byReference: <A>(value: A) => A;
export declare const rethrow: (failure: {
    readonly cause: Cause.Cause<unknown>;
}) => never;
interface Place {
    readonly notify: () => void;
    readonly drawAgain: () => void;
    readonly afterFlush: (run: () => void) => () => void;
    readonly fail: (cause: Cause.Cause<unknown>) => void;
}
export declare class Cell {
    place: Place | undefined;
    queued: boolean;
    missed: boolean;
    drawing: number;
    drawn: {
        readonly causes: ReadonlyArray<unknown>;
        readonly parts: unknown;
    } | undefined;
    shown: {
        readonly by: unknown;
        readonly content: unknown;
    } | undefined;
    data: any;
    private watches;
    private subscribed;
    private slots;
    private works;
    readonly check: () => void;
    begin(): void;
    select<S, R>(store: Store<S>, select: (state: S) => R): R;
    effect(run: () => (() => void) | void, deps?: ReadonlyArray<unknown>): void;
    release(): void;
    register(): void;
    private clean;
    close(): void;
}
export declare const render: <A>(cell: Cell, causes: ReadonlyArray<unknown>, run: () => A) => A;
export declare const keeping: <Parts, Content>(view: (parts: Parts) => Content) => ((parts: Parts) => Content);
export declare const Message: UiSchema.TaggedEnum<{
    readonly Drawn: Schema.TaggedStruct<"Drawn", {}>;
    readonly Notified: Schema.TaggedStruct<"Notified", {}>;
}>;
export declare const watching: (cell: Cell) => readonly [Subscription.Subscription<{
    readonly _tag: "Drawn";
} | {
    readonly _tag: "Notified";
}, never>];
export declare const Ticks: {
    tick: Schema.Number;
    drawn: Schema.Number;
};
export declare const noTicks: {
    tick: number;
    drawn: number;
};
export declare const increment: (count: number) => number;
export type Failure = {
    readonly cause: Cause.Cause<unknown>;
};
export interface CallOptions<Props, Msg, RF> {
    readonly key?: string | undefined;
    readonly props: Props;
    readonly fallback?: ((failure: any) => View.Content<Msg, RF>) | undefined;
    readonly onFailure?: ((failure: any) => Msg | undefined) | undefined;
}
export type Shown<Parts, Msg, RV> = (parts: Parts) => View.Content<Msg, RV>;
export type Call<Props, Parts> = <Msg, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: CallOptions<Props, Msg, RF>, view: Shown<Parts, Msg, RV>) => View.Child<Msg, RV | RF>;
type Placed = (h: any, options: any) => any;
export type Placing<C> = C extends Component.Headless<infer Props, infer Events, infer Parts, infer R, infer _Rcv, infer Sh, infer _SV, infer _Rp, infer _K, infer _Model, infer _Msg, infer _L> ? <Msg, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: View.Child.Options<Props, Events, NoInfer<Msg>> & {
    readonly fallback?: ((failure: AsyncResult.Failure<never, unknown>) => View.Content<NoInfer<Msg>, RF>) | undefined;
}, view: (parts: Parts) => View.Content<NoInfer<Msg>, RV>) => View.Child<Msg, R | Exclude<RV, Sh> | NoInfer<RF>> : never;
export declare const viewLast: <C extends Placed>(component: C) => Placing<C>;
export declare const define: <Props, Parts>(name: string, parts: (cell: Cell, props: Props, context: HotkeysContext | undefined) => Parts, provider: typeof HotkeysShare) => Call<Props, Parts>;
export {};
