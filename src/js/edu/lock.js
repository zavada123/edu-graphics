/**
 * EduProstir: a locked layer, as the lock of a layer in common photo editors. A locked layer cannot be drawn on,
 * erased, filled, moved, transformed, filtered, cleared, merged or deleted. It can still be hidden, shown,
 * renamed, put higher or lower in the list, and the student can draw on a new layer above it. A fill on a locked
 * layer goes to a new layer, and a click on the message takes the lock off.
 *
 * Two guards: the canvas does not start a change of a locked layer (so nothing is drawn and then taken back),
 * and every change of the history (State.do_action) that touches a locked layer is refused (menu, keys, panels).
 */

import alertify from './../../../node_modules/alertifyjs/build/alertify.min.js';

/** Tools that always change the pixels of the active layer. */
const PIXEL_TOOLS = ['erase', 'magic_erase', 'blur', 'sharpen', 'desaturate', 'clone', 'bulge_pinch'];
/** Layer settings that a lock does not cover. */
const FREE_SETTINGS = ['visible', 'name', 'order', 'locked'];
const NOTICE_MS = 2500;
/** The message stays this long (seconds): the student may want to click it. */
const NOTICE_WAIT_S = 6;

let last_notice = 0;
/** Takes the lock off a layer (set by guard_locked_actions). */
let unlock = () => {};

export const is_locked = (layer) => Boolean(layer && layer.locked);

/**
 * One message at a time: a drag over a locked layer must not stack messages. A lock is easy to put on by chance
 * (a tap next to the eye in «Шари»), so a click on the message takes it off.
 */
export function notify_locked(layer) {
	const now = Date.now();
	if (now - last_notice < NOTICE_MS) return;
	last_notice = now;
	const name = layer && layer.name ? `«${layer.name}» ` : '';
	alertify.warning(`🔒 Шар ${name}заблоковано. Натисни на це повідомлення, щоб зняти замок, або створи новий шар (+).`, NOTICE_WAIT_S, (clicked) => {
		if (clicked && is_locked(layer)) unlock(layer);
	});
}

/**
 * True when a press of this tool on the canvas would change the active layer itself.
 * Brush, shapes and text draw on a new layer unless the active layer is of their own kind; so does the fill.
 */
export function tool_changes_layer(tool_name, layer) {
	if (!layer) return false;
	if (PIXEL_TOOLS.includes(tool_name)) return true;
	// The fill of a locked layer goes to a new layer (tools/fill.js).
	if (tool_name === 'fill') return false;
	return layer.type === tool_name;
}

/** Actions of the history that change one layer; Update_layer_action only when it changes more than FREE_SETTINGS. */
const LAYER_ACTIONS = ['Update_layer_action', 'Update_layer_image_action', 'Delete_layer_action', 'Clear_layer_action',
	'Add_layer_filter_action', 'Delete_layer_filter_action', 'Delete_layer_settings_action'];

/** Refuses every change of the history (menu, keys, panels, tools) that touches a locked layer. */
export function guard_locked_actions(state, config, actions) {
	const kind_of = (action) => LAYER_ACTIONS.find((name) => actions[name] && action instanceof actions[name]) ?? '';
	const layer_of = (action) => {
		const id = parseInt(action.layer_id);
		return Number.isNaN(id) ? config.layer : config.layers.find((l) => l.id === id);
	};
	/** Layers that an action changes; Bundle_action holds other actions. */
	const touched = (action) => {
		if (!action) return [];
		if (Array.isArray(action.actions_to_do)) return action.actions_to_do.flatMap(touched);
		const kind = kind_of(action);
		if (kind === '') return [];
		if (kind === 'Update_layer_action' && Object.keys(action.settings || {}).every((k) => FREE_SETTINGS.includes(k))) return [];
		return [layer_of(action)];
	};
	const do_action = state.do_action.bind(state);
	unlock = (layer) => do_action(new actions.Update_layer_action(layer.id, { locked: false }));
	state.do_action = async (action, options) => {
		const locked = touched(action).find(is_locked);
		if (locked) {
			notify_locked(locked);
			config.need_render = true;
			return { status: 'aborted', reason: 'locked' };
		}
		return do_action(action, options);
	};
}

/** The canvas does not start a change of a locked layer. The move tool checks the lock itself (tools/select.js). */
export function guard_locked_canvas(config) {
	const on_canvas = (target) => target && (target.id === 'canvas_minipaint' || target.id === 'main_wrapper');
	const block = (event) => {
		if (!on_canvas(event.target) || !config.TOOL || !is_locked(config.layer)) return;
		if (!tool_changes_layer(config.TOOL.name, config.layer)) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		notify_locked(config.layer);
	};
	for (const type of ['pointerdown', 'mousedown', 'touchstart']) {
		window.addEventListener(type, block, { capture: true, passive: false });
	}
}
