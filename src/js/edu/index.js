/**
 * EduProstir: turns the editor into a trainer.
 *
 * `prepare()` runs before the editor builds its interface: it reads the lesson, closes tools and menu
 * commands, and sets the Ukrainian language. `start()` runs after: it loads the starting picture, keeps a
 * journal of what the student does, owns the keyboard and shows the task card.
 *
 * Page parameters: `?lesson=<id>` picks a lesson (lessons.js), `&embed=1` hides the lesson picker and sends
 * the results to the page around the trainer (window.postMessage, see README).
 */

import app from './../app.js';
import config from './../config.js';
import Helper_class from './../libs/helpers.js';
import menu from './menu.js';
import { all_met, run_checks } from './checks.js';
import { can_run, can_use_tool, get_policy, notify_command, notify_tool, set_file_name, set_policy } from './guard.js';
import { resolve_key } from './keymap.js';
import { catalog, catalog_lesson, next_of, page_of } from './catalog.js';
import { lesson_by_id } from './lessons.js';
import { mount_panel } from './panel.js';
import { guard_locked_actions, guard_locked_canvas } from './lock.js';
import { rasterize_before_pixel_tools } from './rasterize.js';
import { improve_touch } from './touch.js';
import { translate_messages } from './messages.js';
import { clear_draft, keep_draft, load_draft } from './autosave.js';
import { free_switch } from './free-switch.js';
import { png_button } from './download.js';
import { follow_raster_history, mount_topbar, raster_history } from './topbar.js';
import { Policy, STATES, TOOLS, LATER_HINT } from './policy.js';
import { build_document, paint_on_canvas } from './scene.js';
import { plain_layers } from './snapshot.js';
import { mount_timeline } from './timeline.js';
import { gif_source } from './gif.js';
import './edu.css';
import './layers.css';

const Helper = new Helper_class();
const params = new URLSearchParams(window.location.search);
const embedded = params.get('embed') === '1';
const lesson = lesson_by_id(params.get('lesson') ?? '') ?? lesson_by_id('free');

/** What the student did: tools used for drawing, files saved. Read by the checks. */
const journal = [];
let start_layers = [];
/** The biggest zoom since the start of the task (1 is 100 %), and the zoom being drawn now. */
let max_zoom = 1;
let zooming = Promise.resolve();
/** «Монтажний стіл» of an animation lesson (timeline.js), or null. */
let timeline = null;

/**
 * Runs before the editor builds its interface.
 *
 * @returns {boolean} false when the lesson belongs to the vector editor and the page is leaving for it
 */
export function prepare() {
	// A lesson of the vector editor opened here (an old link, the lesson list): go to that editor.
	const asked = catalog_lesson(params.get('lesson') ?? '');
	if (asked && page_of(asked) !== 'index.html') {
		window.location.replace(page_of(asked) + window.location.search);
		return false;
	}
	translate_messages();
	const policy = new Policy(lesson.manifest);
	set_policy(policy);
	set_file_name(lesson.file ?? (lesson.free ? 'малюнок' : lesson.title));

	// Ukrainian interface, and no tool remembered from another lesson.
	config.LANG = 'uk';
	Helper.setCookie('language', 'uk');
	Helper.setCookie('theme', 'dark');
	// The trainer reloads the page to start again or to open another lesson: no "leave the page?" question.
	Helper.setCookie('exit_confirm', 0);
	// The task card needs room: the navigator and the information panel start folded (the student can open them).
	for (const panel of ['toggle_preview', 'toggle_info']) {
		if (Helper.getCookie(panel) == null) Helper.setCookie(panel, 0);
	}
	// The lesson starts with its first tool; free drawing starts with the move tool.
	const bar = config.TOOLS.filter((t) => t.visible !== false && policy.can_use_tool(t.name));
	const first_tool = bar.find((t) => t.name === (lesson.manifest.tools ?? [])[0]) ?? bar.find((t) => t.name === 'select') ?? bar[0];
	Helper.setCookie('active_tool', first_tool ? first_tool.name : 'select');

	// Animation: the move tool moves the frame on the strip, not the layer under the mouse (other frames are hidden),
	// and «Експортувати як зображення…» offers GIF first.
	if (lesson.animation) {
		const select = config.TOOLS.find((t) => t.name === 'select');
		if (select) select.attributes.auto_select = false;
		Helper.setCookie('save_default', 'GIF');
	}

	// The gradient goes to a solid second colour (miniPaint starts with it transparent, which puzzles children).
	const gradient = config.TOOLS.find((t) => t.name === 'gradient');
	if (gradient) gradient.attributes.alpha = 100;

	// Tool bar: hidden tools are removed, the rest get the names and keys of the trainer.
	config.TOOLS = config.TOOLS.filter((t) => policy.tool_state(t.name) !== STATES.hidden || t.visible === false);
	for (const tool of config.TOOLS) {
		const info = TOOLS[tool.name];
		if (info === undefined) continue;
		tool.title = info.key ? `${info.label} (${info.key})` : info.label;
		tool.edu_state = policy.tool_state(tool.name);
	}
	// The menu of this lesson (the array is shared with core/gui/gui-menu.js).
	const filtered = policy.filter_menu(menu);
	menu.splice(0, menu.length, ...filtered);

	document.title = lesson.free ? 'Графічний редактор' : `${lesson.title} · Графічний редактор`;
	return true;
}

/** Runs after the editor has built its interface and its first empty document. */
export async function start() {
	mark_tool_bar();
	register_commands();
	keep_journal();
	watch_zoom();
	own_keyboard();
	guard_files();
	guard_locked_actions(app.State, config, app.Actions);
	guard_locked_canvas(config);
	rasterize_before_pixel_tools(config);
	improve_touch(app, config);

	// The card first: it can change the width of the work area, and the picture is fitted to that area.
	const panel = mount_panel(document.querySelector('.sidebar_right'), {
		lesson,
		lessons: catalog,
		embedded,
		next: next_of(lesson),
		on_check: async () => {
			const results = run_checks(lesson.checks, await snapshot());
			post({ type: 'checked', solved: all_met(results), results: results.map((r) => ({ ok: r.ok, text: r.text })) });
			return results;
		},
		on_pick: (id) => {
			params.set('lesson', id);
			window.location.assign(page_of(catalog_lesson(id) ?? lesson) + '?' + params.toString());
		},
	});
	// The strip takes its room before the picture is fitted to the work area.
	if (lesson.animation) {
		timeline = mount_timeline(document.getElementById('middle_area'), {
			settings: lesson.animation,
			note: (name) => journal.push({ kind: 'animation', name }),
		});
	}
	// Free drawing is kept in this browser; «Почати спочатку» starts a clean sheet.
	const draft_key = 'raster:' + lesson.id;
	const topbar = mount_topbar(document.querySelector('.submenu'), {
		history: raster_history(app.State),
		on_reset: async () => {
			if (lesson.free) await clear_draft(draft_key);
			window.location.reload();
		},
		extra: [...(lesson.free ? [free_switch('raster')] : []), png_button(lesson.title, picture_png)],
	});
	const draft = lesson.free ? await load_draft(draft_key) : null;
	await load_start(draft);
	if (timeline) timeline.attach();
	const save_draft = lesson.free ? keep_draft(draft_key, () => app.GUI.modules['file/save'].export_as_json()) : () => {};
	follow_raster_history(app.State, () => {
		topbar.refresh();
		if (timeline) timeline.refresh();
		save_draft();
	});
	topbar.refresh();
	window.EduGraphics = { lesson, journal, snapshot, check: async () => run_checks(lesson.checks, await snapshot()), panel, actions: app.Actions };
	post({ type: 'ready' });
}

/** Every zoom (keys, menu, wheel, the navigator) goes through GUI_preview.zoom. */
function watch_zoom() {
	const preview = app.GUI.GUI_preview;
	const proto = Object.getPrototypeOf(preview);
	const zoom = proto.zoom;
	proto.zoom = async function (...args) {
		// The zoom is set before the first await inside: read it at once, before another zoom can change it.
		const done = zoom.apply(this, args);
		zooming = done;
		max_zoom = Math.max(max_zoom, config.ZOOM);
		const result = await done;
		max_zoom = Math.max(max_zoom, config.ZOOM);
		return result;
	};
}

function post(message) {
	if (!embedded || window.parent === window) return;
	window.parent.postMessage({ source: 'edu-graphics', lesson: lesson.id, ...message }, '*');
}

/** Grey tools: visible, but a click explains that the tool comes later. */
function mark_tool_bar() {
	for (const tool of config.TOOLS) {
		if (tool.edu_state !== STATES.later) continue;
		const node = document.querySelector('#tools_container #' + tool.name);
		if (!node) continue;
		node.classList.add('edu-later');
		node.setAttribute('aria-disabled', 'true');
		node.title = `${node.title}. ${LATER_HINT}`;
	}
}

/** Commands of the trainer's own menu items. */
function register_commands() {
	app.GUI.modules['edu/commands'] = {
		deselect() {
			const selection = app.GUI.GUI_tools.tools_modules.selection;
			if (!selection) return;
			app.State.do_action(new app.Actions.Bundle_action('clear_selection', 'Clear Selection', selection.object.on_leave()));
		},
		free_transform() {
			app.GUI.GUI_tools.activate_tool('select');
		},
	};
}

function keep_journal() {
	const state = app.State;
	const do_action = state.do_action.bind(state);
	state.do_action = async (action, options) => {
		const result = await do_action(action, options);
		if (result && result.status === 'completed' && action.action_id !== 'activate_tool' && config.TOOL) {
			const last = journal[journal.length - 1];
			if (!last || last.kind !== 'tool' || last.name !== config.TOOL.name) journal.push({ kind: 'tool', name: config.TOOL.name });
		}
		return result;
	};

	// Every save goes through save_action; its `type` is like "PNG - Portable Network Graphics".
	const save = app.GUI.modules['file/save'];
	const proto = Object.getPrototypeOf(save);
	const save_action = proto.save_action;
	proto.save_action = function (response, ...rest) {
		const format = String(response && response.type ? response.type : '').split(/[\s-]/)[0].toUpperCase();
		if (format === 'GIF') {
			// The delay of a frame (ms), how many times the GIF plays (0 is «без кінця») and how many frames it has.
			const frames = gif_source() ? gif_source().frames().length : config.layers.filter((l) => l.visible !== false).length;
			journal.push({ kind: 'save', format, delay: Number(response.delay), repeat: Math.max(0, Math.round(Number(response.repeat)) || 0), frames });
		} else {
			journal.push({ kind: 'save', format });
		}
		return save_action.call(this, response, ...rest);
	};
}

const is_typing = (target) => Helper.is_input(target) || (target && (target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT'));

/** The trainer owns the keyboard (see keymap.js). */
function own_keyboard() {
	window.addEventListener('keydown', (event) => {
		if (is_typing(event.target)) return;
		const key = { code: event.code, ctrl: event.ctrlKey || event.metaKey, shift: event.shiftKey, alt: event.altKey };
		const action = resolve_key(key, { current_tool: app.GUI.GUI_tools.active_tool, can_use_tool });
		if (action.type === 'pass') return;
		if (action.type === 'command' && action.native && can_run(action.target)) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		switch (action.type) {
			case 'tool':
				if (can_use_tool(action.name)) app.GUI.GUI_tools.activate_tool(action.name);
				else notify_tool(action.name);
				break;
			case 'command':
				if (!can_run(action.target)) notify_command(action.target);
				else if (!action.native) run_command(action.target);
				break;
			case 'brush_size':
				change_brush_size(action.delta);
				break;
			default:
				break;
		}
	}, true);
}

export function run_command(target) {
	const [module, fn] = target.split('.');
	const object = app.GUI.modules[module];
	if (object && typeof object[fn] === 'function') object[fn]();
}

/** [ and ]: a smaller or bigger brush, in steps that grow with the size. */
function change_brush_size(delta) {
	const attributes = config.TOOL && config.TOOL.attributes;
	if (!attributes || attributes.size === undefined) return;
	const read = typeof attributes.size === 'object' ? attributes.size.value : attributes.size;
	const step = read < 10 ? 1 : read < 50 ? 5 : 10;
	const value = Math.max(1, Math.min(500, read + delta * step));
	if (typeof attributes.size === 'object') attributes.size.value = value;
	else attributes.size = value;
	app.GUI.GUI_tools.show_action_attributes();
}

/** Dropped and pasted files open only where the lesson allows it. */
function guard_files() {
	const block = (target) => (event) => {
		if (is_typing(event.target) || can_run(target)) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (event.type !== 'dragover') notify_command(target);
	};
	window.addEventListener('dragover', block('file/open.open_file'), true);
	window.addEventListener('drop', block('file/open.open_file'), true);
	window.addEventListener('paste', block('edit/paste.paste'), true);
}

/** @param {string | null} draft free drawing saved in this browser (autosave.js), or null for the lesson's start */
async function load_start(draft) {
	if (draft !== null) {
		try {
			await app.FileOpen.load_json(draft);
		} catch {
			await app.FileOpen.load_json(build_document(lesson.start, paint_on_canvas));
		}
	} else {
		await app.FileOpen.load_json(build_document(lesson.start, paint_on_canvas));
	}
	await images_ready();
	// The starting picture is not the student's work: it cannot be undone and it is not in the journal.
	app.State.action_history = [];
	app.State.action_history_index = 0;
	journal.length = 0;
	start_layers = plain_layers(config.layers);
	// zoom_auto does not return its promise: wait for the zoom it starts, so the first click hits the picture.
	app.GUI.GUI_preview.zoom_auto();
	await zooming;
	max_zoom = config.ZOOM;
}

/** The pixels of image layers load after load_json returns: a click before that would fill nothing. */
async function images_ready(timeout = 3000) {
	const loaded = () => config.layers.every((l) => l.type !== 'image' || (l.link && l.link.complete && l.link.naturalWidth > 0));
	const until = Date.now() + timeout;
	while (!loaded() && Date.now() < until) await new Promise((r) => setTimeout(r, 20));
	config.need_render = true;
	app.Layers.render();
}

/** All visible layers drawn on one canvas. */
function flat_canvas() {
	const canvas = document.createElement('canvas');
	canvas.width = config.WIDTH;
	canvas.height = config.HEIGHT;
	app.Layers.convert_layers_to_canvas(canvas.getContext('2d'), null, false);
	return canvas;
}

/** The picture as one image, for the pixel checks. */
function flatten() {
	return flat_canvas().getContext('2d').getImageData(0, 0, config.WIDTH, config.HEIGHT);
}

/** The picture as a PNG file, for «Зберегти» in the top bar. */
const picture_png = () => new Promise((resolve) => flat_canvas().toBlob(resolve, 'image/png'));

const panel_answers = () => (window.EduGraphics && window.EduGraphics.panel ? window.EduGraphics.panel.answers() : {});

export async function snapshot() {
	// A fill still saving its image would be missing from the picture (tools/fill.js).
	const fill = app.GUI.GUI_tools.tools_modules.fill;
	if (fill && fill.object && fill.object.done) await fill.object.done;
	const layers = plain_layers(config.layers);
	return {
		width: config.WIDTH,
		height: config.HEIGHT,
		layers,
		start: { layers: start_layers },
		journal: [...journal],
		image: flatten(),
		zoom: { now: config.ZOOM, max: Math.max(max_zoom, config.ZOOM) },
		answers: panel_answers(),
		animation: timeline ? timeline.snapshot(layers) : null,
	};
}

export { get_policy };
