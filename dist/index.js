import { HotkeyRecorder, detectPlatform, formatForDisplay, getHotkeyManager, getKeyStateTracker, isAppHotkey, matchesHeldModifiers, publishAppHotkeysStore, resolveAppHotkey, toHotkeyRegistrationView } from "@tanstack/hotkeys";
import { Cause, Context, Effect, Equal, Exit, Schema, Scope } from "effect";
import { Component, Renderer, Subscription, UiSchema } from "effect/ui";
import { activateHotkeysProviderScope, createAppHotkeysStore, createHotkeyBindings, createStore, getHotkeysProviderScopeKey, mergeHotkeysProviderDefaults, prepareHotkeyDefinitions, withDefaults } from "@tanstack/hotkeys/adapter";
export * from "@tanstack/hotkeys";
// src/binding.ts
var anyOf = () => Schema.declare((_input) => true);
var byReference = (value) => {
	if (typeof value === "object" && value !== null) Equal.byReferenceUnsafe(value);
	return value;
};
var rethrow = (failure) => {
	throw Cause.squash(failure.cause);
};
var sameAll = (a, b) => a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
var isDue = (slot, { deps }) => slot?.deps === void 0 || deps === void 0 || !sameAll(slot.deps, deps);
var queue = [];
var drawings = 0;
var enqueues = 0;
var asking;
var Cell = class {
	place;
	queued = false;
	missed = false;
	drawing = 0;
	drawn;
	shown;
	data = {};
	watches = [];
	subscribed = /* @__PURE__ */ new Map();
	slots = [];
	works = [];
	check = () => {
		for (const watch of this.watches) {
			const state = watch.store.get();
			if (Object.is(state, watch.state)) continue;
			watch.state = state;
			if (!Object.is(watch.select(state), watch.seen)) {
				this.place?.notify();
				return;
			}
		}
	};
	begin() {
		this.watches = [];
		this.works = [];
	}
	select(store, select) {
		const state = store.get();
		const seen = select(state);
		this.watches.push({
			store,
			select,
			state,
			seen
		});
		return seen;
	}
	effect(run, deps) {
		this.works.push({
			run,
			deps
		});
	}
	release() {
		const stores = new Set(this.watches.map((watch) => watch.store));
		for (const [store, off] of this.subscribed) if (!stores.has(store)) {
			off();
			this.subscribed.delete(store);
		}
		this.works.forEach((work, index) => {
			if (isDue(this.slots[index], work)) this.clean(index);
		});
	}
	register() {
		for (const { store } of this.watches) if (!this.subscribed.has(store)) this.subscribed.set(store, store.subscribe(this.check).unsubscribe);
		this.works.forEach((work, index) => {
			if (isDue(this.slots[index], work)) this.slots[index] = {
				deps: work.deps,
				cleanup: work.run()
			};
		});
		this.check();
	}
	clean(index) {
		const slot = this.slots[index];
		const cleanup = slot?.cleanup;
		if (typeof cleanup !== "function") return;
		slot.cleanup = void 0;
		cleanup();
	}
	close() {
		this.place = void 0;
		if (asking?.cell === this) stopAsking();
		for (const off of this.subscribed.values()) off();
		this.subscribed.clear();
		this.slots.forEach((_slot, index) => this.clean(index));
		this.slots = [];
	}
};
var guarded = (cell, step) => {
	if (cell.place === void 0) return;
	try {
		cell[step]();
	} catch (error) {
		cell.place?.fail(Cause.die(error));
	}
};
var commit = () => {
	const cells = queue.filter((cell) => cell.place !== void 0).sort((a, b) => a.drawing - b.drawing);
	queue = queue.filter((cell) => cell.place === void 0);
	for (const cell of cells) cell.queued = false;
	for (const cell of cells) guarded(cell, "release");
	for (const cell of cells) guarded(cell, "register");
};
var stopAsking = () => {
	const asked = asking;
	asking = void 0;
	asked?.stop();
};
var commitAsked = () => {
	stopAsking();
	commit();
};
var settle = (enqueued) => {
	if (enqueued !== enqueues) return;
	commitAsked();
	for (const cell of queue) {
		cell.queued = false;
		cell.missed = true;
	}
	queue = [];
};
var enqueue = (cell) => {
	if (!cell.queued) {
		cell.queued = true;
		queue.push(cell);
	}
	const enqueued = ++enqueues;
	queueMicrotask(() => settle(enqueued));
};
var askForCommit = (cell) => {
	if (asking !== void 0 || cell.place === void 0) return;
	asking = {
		cell,
		stop: cell.place.afterFlush(commitAsked)
	};
	cell.place.drawAgain();
};
var rendered;
var repeated = false;
var render = (cell, causes, run) => {
	rendered = cell;
	repeated = cell.drawn !== void 0 && sameAll(cell.drawn.causes, causes);
	if (repeated) return cell.drawn.parts;
	cell.begin();
	const parts = run();
	cell.drawn = {
		causes,
		parts
	};
	if (!cell.queued) cell.drawing = ++drawings;
	enqueue(cell);
	askForCommit(cell);
	return parts;
};
var keeping = (view) => {
	const keep = (parts) => {
		const cell = rendered;
		if (repeated && cell.shown?.by === keep) return cell.shown.content;
		const content = view(parts);
		cell.shown = {
			by: keep,
			content
		};
		return content;
	};
	return keep;
};
var afterFlush = (context, run) => {
	const scope = Scope.makeUnsafe();
	Effect.runSyncWith(Context.add(context, Scope.Scope, scope))(Renderer.onFlush({ after: run }));
	return () => Effect.runSync(Scope.close(scope, Exit.void));
};
var Message = UiSchema.TaggedEnum({
	Notified: {},
	Drawn: {}
});
var watching = (cell) => [Subscription.direct("binding", void 0, null, (context, controls) => {
	cell.place = {
		notify: () => controls.emit(Message.Notified()),
		drawAgain: () => controls.emit(Message.Drawn()),
		afterFlush: (run) => afterFlush(context, run),
		fail: controls.fail
	};
	if (cell.missed) {
		cell.missed = false;
		enqueue(cell);
	} else askForCommit(cell);
	return () => cell.close();
})];
var Ticks = {
	tick: Schema.Number,
	drawn: Schema.Number
};
var noTicks = {
	tick: 0,
	drawn: 0
};
var increment = (count) => count + 1;
var viewLast = (component) => ((h, options, view) => component(h, {
	...options,
	view: keeping(view)
}));
var define = (name, parts, provider) => {
	const component = Component.define({
		name,
		props: anyOf(),
		model: Schema.Struct({
			cell: anyOf(),
			...Ticks
		}),
		message: Message,
		reads: { context: {
			provider,
			optional: true
		} }
	}).make({
		init: () => ({
			cell: byReference(new Cell()),
			...noTicks
		}),
		update: {
			Notified: ($) => $.evolve({ tick: increment }),
			Drawn: ($) => $.evolve({ drawn: increment })
		},
		subscriptions: ({ model }) => watching(model.cell),
		parts: (p, model) => {
			const context = p.reads.context;
			return render(model.cell, [
				p.props.input,
				context,
				model.tick
			], () => parts(model.cell, p.props.input, context));
		}
	});
	return (h, options, view) => component(h, {
		...options,
		view: keeping(view),
		fallback: options.fallback ?? (options.onFailure ? void 0 : rethrow),
		props: { input: byReference({ ...options.props }) }
	});
};
// src/HotkeysProvider.ts
var NO_OPTIONS = {};
var HotkeysShare = Component.define({
	name: "HotkeysProvider",
	props: anyOf(),
	model: Schema.Struct({
		cell: anyOf(),
		store: anyOf(),
		...Ticks
	}),
	message: Message,
	reads: { outer: {
		provider: "self",
		optional: true
	} },
	shares: { value: ({ model, props, reads }) => {
		const outer = reads.outer;
		return {
			appHotkeysStore: model.store ?? outer?.appHotkeysStore ?? null,
			defaultOptions: mergeHotkeysProviderDefaults(outer?.defaultOptions ?? NO_OPTIONS, props.defaultOptions ?? NO_OPTIONS, props.scope),
			enabled: (outer?.enabled ?? true) && (props.enabled ?? true)
		};
	} }
}).make({
	init: ($) => {
		const { appHotkeys, customHotkeys, onCustomHotkeysChange } = $.props;
		return $.set({
			cell: byReference(new Cell()),
			...noTicks,
			store: appHotkeys ? byReference(createAppHotkeysStore(appHotkeys, {
				...customHotkeys !== void 0 && { customHotkeys },
				...onCustomHotkeysChange && { onCustomHotkeysChange }
			})) : null
		});
	},
	update: {
		Notified: ($) => $.evolve({ tick: increment }),
		Drawn: ($) => $.evolve({ drawn: increment })
	},
	subscriptions: ({ model }) => watching(model.cell),
	parts: (p, model) => {
		const cell = model.cell;
		const store = model.store;
		const outer = p.reads.outer;
		const { appHotkeys, customHotkeys, onCustomHotkeysChange, scope, exclusive = false, enabled = true } = p.props;
		return render(cell, [
			p.props,
			outer,
			model.tick
		], () => {
			const scopeKey = getHotkeysProviderScopeKey({
				scope,
				exclusive,
				active: (outer?.enabled ?? true) && enabled,
				parent: outer?.defaultOptions.hotkey?.scope
			});
			cell.effect(() => scopeKey ? activateHotkeysProviderScope(scopeKey) : void 0, [scopeKey]);
			cell.effect(() => {
				store?.setOptions({
					...customHotkeys !== void 0 && { customHotkeys },
					...onCustomHotkeysChange && { onCustomHotkeysChange }
				});
			}, [
				store,
				customHotkeys,
				onCustomHotkeysChange
			]);
			cell.effect(() => {
				if (appHotkeys) store?.setAppHotkeys(appHotkeys);
			}, [store, appHotkeys]);
			cell.effect(() => store ? publishAppHotkeysStore(store) : void 0, [store]);
		});
	}
});
var HotkeysProvider = viewLast(HotkeysShare);
// src/useHotkeys.ts
var NO_APP_HOTKEYS = createStore(null);
var appStoreOf = (cell, context) => {
	const store = context?.appHotkeysStore ?? null;
	cell.select(store?.store ?? NO_APP_HOTKEYS, (state) => state);
	return store;
};
var isRef = (value) => value !== null && typeof value === "object" && "current" in value;
var resolveTarget = (target) => isRef(target) ? target.current : target;
var hotkeysParts = (cell, props, context) => {
	const defaults = context?.defaultOptions.hotkey;
	const appHotkeysStore = appStoreOf(cell, context);
	const latest = {
		commonOptions: props.commonOptions ?? {},
		...defaults && { defaults },
		appHotkeysStore
	};
	cell.effect(() => () => {
		cell.data.bindings?.destroy();
		cell.data.bindings = null;
	}, []);
	cell.effect(() => {
		cell.data.bindings ??= createHotkeyBindings({ afterDelegatedHandlers: true });
		cell.data.bindings.update(prepareHotkeyDefinitions(props.hotkeys, {
			...latest,
			resolveTarget
		}));
	});
};
var UseHotkeys = define("UseHotkeys", hotkeysParts, HotkeysShare);
// src/useHotkey.ts
var Hotkey = define("UseHotkey", (cell, props, context) => hotkeysParts(cell, { hotkeys: [props] }, context), HotkeysShare);
function UseHotkey(h, options, view) {
	return Hotkey(h, options, view);
}
// src/useAppHotkeys.ts
var requiredStore = (cell, context, hook) => {
	const store = appStoreOf(cell, context);
	if (!store) throw new Error(`${hook} requires a HotkeysProvider with an appHotkeys prop`);
	return store;
};
var UseAppHotkeys = define("UseAppHotkeys", (cell, _props, context) => requiredStore(cell, context, "useAppHotkeys").appHotkeys, HotkeysShare);
var UseAppHotkeyList = define("UseAppHotkeyList", (cell, _props, context) => {
	const store = requiredStore(cell, context, "useAppHotkeyList");
	const registrations = cell.select(getHotkeyManager().registrations, (state) => Array.from(state.values()).map(toHotkeyRegistrationView));
	return store.getList(registrations);
}, HotkeysShare);
var UseCustomHotkeys = define("UseCustomHotkeys", (cell, _props, context) => {
	const store = requiredStore(cell, context, "useCustomHotkeys");
	return {
		customHotkeys: store.customHotkeys,
		setCustomHotkey: (id, hotkey) => store.setCustomHotkey(id, hotkey),
		resetCustomHotkey: (id) => store.resetCustomHotkey(id),
		resetCustomHotkeys: () => store.resetCustomHotkeys(),
		findConflicts: (id, hotkey) => store.findConflicts(id, hotkey)
	};
}, HotkeysShare);
// src/useFormatForDisplay.ts
var UseFormatForDisplay = define("UseFormatForDisplay", (cell, _props, context) => {
	const platform = context?.defaultOptions.platform ?? detectPlatform();
	if (cell.data.platform !== platform) {
		cell.data.platform = platform;
		cell.data.format = (hotkey, options) => formatForDisplay(hotkey, {
			...options,
			platform: options?.platform ?? platform
		});
	}
	return cell.data.format;
}, HotkeysShare);
// src/useHotkeyHint.ts
var UseHotkeyHint = define("UseHotkeyHint", (cell, { hotkey, options = {} }, context) => {
	const store = appStoreOf(cell, context);
	const resolved = isAppHotkey(hotkey) ? resolveAppHotkey(hotkey, store).hotkey : hotkey;
	const manager = getHotkeyManager();
	const active = cell.select(manager.registrations, () => resolved !== null && manager.hasActiveRegistration(hotkey));
	const held = cell.select(getKeyStateTracker().store, (state) => resolved !== null && matchesHeldModifiers(resolved, state.heldKeys, options));
	return active && held;
}, HotkeysShare);
// src/useHotkeyRecorder.ts
var Recorder = define("UseHotkeyRecorder", (cell, options, context) => {
	const merged = withDefaults(context?.defaultOptions.hotkeyRecorder, options);
	const recorder = cell.data.recorder ??= new HotkeyRecorder(merged);
	recorder.setOptions(merged);
	cell.data.actions ??= {
		startRecording: () => recorder.start(),
		stopRecording: () => recorder.stop(),
		cancelRecording: () => recorder.cancel(),
		commitRecording: () => recorder.commit()
	};
	const isRecording = cell.select(recorder.store, (state) => state.isRecording);
	const steps = cell.select(recorder.store, (state) => state.steps);
	const recordedHotkey = cell.select(recorder.store, (state) => state.recordedHotkey);
	cell.effect(() => () => recorder.destroy(), []);
	return {
		isRecording,
		steps,
		recordedHotkey,
		...cell.data.actions
	};
}, HotkeysShare);
function UseHotkeyRecorder(h, options, view) {
	return Recorder(h, options, view);
}
export { HotkeysProvider, UseAppHotkeyList, UseAppHotkeys, UseCustomHotkeys, UseFormatForDisplay, UseHotkey, UseHotkeyHint, UseHotkeyRecorder, UseHotkeys };
