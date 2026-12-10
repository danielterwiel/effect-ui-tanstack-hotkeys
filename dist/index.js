import { HotkeyRecorder, detectPlatform, formatForDisplay, getHotkeyManager, getKeyStateTracker, isAppHotkey, matchesHeldModifiers, publishAppHotkeysStore, resolveAppHotkey, toHotkeyRegistrationView } from "@tanstack/hotkeys";
import { Cause, Equal, Schema } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import { activateHotkeysProviderScope, createAppHotkeysStore, createHotkeyBindings, createStore, getHotkeysProviderScopeKey, mergeHotkeysProviderDefaults, prepareHotkeyDefinitions, withDefaults } from "@tanstack/hotkeys/adapter";
export * from "@tanstack/hotkeys";
// src/binding.ts
var anyOf = () => Schema.declare((_input) => true);
var byReference = (value) => {
	if (typeof value === "object" && value !== null) Equal.byReferenceUnsafe(value);
	return value;
};
var identities = /* @__PURE__ */ new WeakMap();
var nextIdentity = 0;
var identityOf = (value) => {
	const known = identities.get(value);
	if (known !== void 0) return known;
	nextIdentity++;
	identities.set(value, nextIdentity);
	return nextIdentity;
};
var rethrow = (failure) => {
	throw Cause.squash(failure.cause);
};
var sameDeps = (a, b) => a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
var detached = Symbol("detached");
var queue = [];
var Cell = class {
	emit;
	started = false;
	queued = false;
	context = detached;
	data = {};
	watches = [];
	subscribed = /* @__PURE__ */ new Map();
	slots = [];
	pending = [];
	rendering = 0;
	flushed = 0;
	check = () => {
		for (const watch of this.watches) {
			const state = watch.store.get();
			if (Object.is(state, watch.state)) continue;
			watch.state = state;
			if (!Object.is(watch.select(state), watch.seen)) {
				this.emit?.();
				return;
			}
		}
	};
	begin() {
		this.rendering++;
		this.watches = [];
		this.pending = [];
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
		this.pending.push({
			run,
			deps
		});
	}
	flush(again = false) {
		if (!again && this.flushed === this.rendering) return;
		this.flushed = this.rendering;
		const stores = new Set(this.watches.map((watch) => watch.store));
		for (const [store, off] of this.subscribed) if (!stores.has(store)) {
			off();
			this.subscribed.delete(store);
		}
		for (const store of stores) if (!this.subscribed.has(store)) this.subscribed.set(store, store.subscribe(this.check).unsubscribe);
		this.pending.forEach((next, index) => {
			const slot = this.slots[index] ??= {
				ran: false,
				deps: void 0,
				cleanup: void 0
			};
			if (slot.ran && next.deps !== void 0 && slot.deps !== void 0 && sameDeps(slot.deps, next.deps)) return;
			if (typeof slot.cleanup === "function") slot.cleanup();
			slot.ran = true;
			slot.deps = next.deps;
			slot.cleanup = next.run();
		});
		this.check();
	}
	close() {
		this.emit = void 0;
		for (const off of this.subscribed.values()) off();
		this.subscribed.clear();
		for (const slot of this.slots) {
			if (typeof slot.cleanup === "function") slot.cleanup();
			slot.cleanup = void 0;
		}
		this.slots = [];
		this.started = false;
		this.context = detached;
	}
};
var startQueued = () => {
	for (const cell of queue.splice(0)) {
		cell.queued = false;
		if (!cell.started && cell.emit !== void 0) {
			cell.started = true;
			cell.flush();
		}
	}
};
var render = (cell, context, run) => {
	cell.begin();
	const out = run();
	if (cell.started) cell.flush();
	else if (!cell.queued) {
		cell.queued = true;
		queue.push(cell);
	}
	cell.context = context;
	return out;
};
var Message = UiSchema.TaggedEnum({ Notified: {} });
var watching = (cell, input, tick) => [Subscription.direct("binding", identityOf(cell), null, (_context, controls) => {
	cell.emit = () => controls.emit(Message.Notified());
	if (queue[0] === cell) startQueued();
	return {
		start: () => {
			startQueued();
			if (!cell.started) {
				cell.started = true;
				cell.flush();
			}
		},
		close: () => cell.close()
	};
}), Subscription.direct("rendered", `${tick}:${identityOf(input)}`, null, () => ({
	start: () => {
		startQueued();
		cell.flush(true);
	},
	close: () => {}
}))];
var bump = ($) => $.evolve({ tick: (tick) => tick + 1 });
var viewLast = (component) => ((h, options, view) => component(h, {
	...options,
	view
}));
var define = (name, parts, provider) => {
	const component = Component.define({
		name,
		props: anyOf(),
		model: Schema.Struct({
			cell: anyOf(),
			tick: Schema.Number
		}),
		message: Message,
		reads: { context: {
			provider,
			optional: true
		} }
	}).make({
		init: () => ({
			cell: byReference(new Cell()),
			tick: 0
		}),
		update: { Notified: ($) => bump($) },
		subscriptions: ({ model, props }) => watching(model.cell, props.input, model.tick),
		parts: (p, model) => {
			const context = p.reads.context;
			return render(model.cell, context, () => parts(model.cell, p.props.input, context));
		}
	});
	return (h, options, view) => component(h, {
		...options,
		view,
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
		tick: Schema.Number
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
			tick: 0,
			store: appHotkeys ? byReference(createAppHotkeysStore(appHotkeys, {
				...customHotkeys !== void 0 && { customHotkeys },
				...onCustomHotkeysChange && { onCustomHotkeysChange }
			})) : null
		});
	},
	update: { Notified: ($) => bump($) },
	subscriptions: ({ model, props }) => watching(model.cell, props, model.tick),
	parts: (p, model) => {
		const cell = model.cell;
		const store = model.store;
		const outer = p.reads.outer;
		const { appHotkeys, customHotkeys, onCustomHotkeysChange, scope, exclusive = false, enabled = true } = p.props;
		return render(cell, outer, () => {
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
	cell.effect(() => {
		cell.data.bindings ??= createHotkeyBindings({ afterDelegatedHandlers: true });
		cell.data.bindings.update(prepareHotkeyDefinitions(props.hotkeys, {
			...latest,
			resolveTarget
		}));
	});
	cell.effect(() => () => {
		cell.data.bindings?.destroy();
		cell.data.bindings = null;
	}, []);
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
