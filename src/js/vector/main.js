/**
 * EduProstir, vector mode: the lessons of shapes, nodes, groups and alignment in SVG-Edit (MIT,
 * github.com/SVG-Edit/svgedit), with the same task card, checks and messages as the raster editor.
 *
 * Page parameters are those of index.html: `?lesson=<id>` and `&embed=1` (no lesson picker; `ready` and
 * `checked` go to the parent window).
 *
 * SVG-Edit is not bundled: the build copies its ready editor to svgedit/ (scripts/svgedit.mjs) and this
 * script loads it as a module from there.
 */

import { all_met, run_checks } from '../edu/checks.js';
import { catalog, catalog_lesson, next_of, page_of } from '../edu/catalog.js';
import { mount_panel } from '../edu/panel.js';
import { icon, mount_topbar } from '../edu/topbar.js';
import { clear_draft, keep_draft, load_draft } from '../edu/autosave.js';
import { free_switch } from '../edu/free-switch.js';
import { download, file_name } from '../edu/download.js';
import { ALL_VECTOR_TOOLS } from './lessons.js';
import { read_drawing } from './snapshot.js';
import { fix_colour_dialogs, mount_eyedropper } from './eyedropper.js';
import { apply_theme } from './theme.js';
import { SHAPE_GROUPS, UK_FIXES } from './uk.js';
import '../edu/edu.css';
import './vector.css';

const params = new URLSearchParams(window.location.search);
const embedded = params.get('embed') === '1';
const asked = catalog_lesson(params.get('lesson') ?? '');

/** Buttons and menu items no lesson needs: files, the SVG source, links, the editor's own settings. */
const ALWAYS_HIDDEN = ['main_button', 'tool_source', 'tool_image', 'tool_wireframe', 'tool_make_link', 'tool_make_link_multi',
	'tool_node_link', 'tool_link_url', 'tool_unlink_use',
	// The id and the class of a shape are for web pages, not for drawing.
	'elem_id', 'elem_class', 'tool_docprops', 'tool_editor_prefs', 'tool_editor_homepage', 'tool_export',
	// «Скасувати» and «Повторити» are in the top bar of the trainer (edu/topbar.js), as in the raster editor.
	'tool_undo', 'tool_redo'];

/** Buttons of the left bar that open a row of tools: hidden when no tool of the row is open. */
const FLYOUTS = { tools_rect: ['rect', 'square', 'fhrect'], tools_ellipse: ['ellipse', 'circle', 'fhellipse'], tools_polygon: ['star', 'polygon'] };

/** The ids of the buttons this lesson hides. */
function hidden_ids(lesson) {
	const open = new Set(['select', 'zoom', ...(lesson.manifest.tools ?? [])]);
	const flyouts = Object.entries(FLYOUTS).filter(([, tools]) => !tools.some((t) => open.has(t))).map(([id]) => id);
	return [...ALWAYS_HIDDEN, ...flyouts, ...ALL_VECTOR_TOOLS.filter((t) => !open.has(t)).map((t) => 'tool_' + t)];
}

/** Hidden buttons stay hidden and their keys do nothing (SVG-Edit listens for them on the document). */
function guard(editor, ids) {
	const style = document.createElement('style');
	style.textContent = ids.map((id) => `#${id}`).join(',\n') + ' { display: none !important; }';
	document.head.append(style);

	const keys = new Set();
	for (const id of ids) {
		const shortcut = document.getElementById(id)?.getAttribute('shortcut');
		if (!shortcut) continue;
		keys.add(shortcut.toUpperCase());
		keys.add(shortcut.toLowerCase());
	}
	window.addEventListener('keydown', (e) => {
		if (e.target.nodeName !== 'BODY') return;
		const button = `${e.metaKey ? 'meta+' : ''}${e.ctrlKey ? 'ctrl+' : ''}${e.key.toUpperCase()}`;
		const menu = `${e.altKey ? 'alt+' : ''}${e.shiftKey ? 'shift+' : ''}${e.metaKey ? 'meta+' : ''}${e.ctrlKey ? 'ctrl+' : ''}${e.key.toLowerCase()}`;
		if (!keys.has(button) && !keys.has(menu.toUpperCase()) && !keys.has(menu)) return;
		e.preventDefault();
		e.stopImmediatePropagation();
	}, true);
	// Pasted or dropped files would bring pictures from outside the lesson.
	for (const type of ['drop', 'dragover']) {
		window.addEventListener(type, (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
	}
}

/** Groups of the top panel that have only hidden buttons (and separators) are hidden too: no lone separators. */
function hide_empty_groups(ids) {
	const hidden = new Set(ids);
	for (const group of document.querySelectorAll('#tools_top > div')) {
		const parts = [...group.children].filter((c) => !c.classList.contains('tool_sep'));
		if (parts.length > 0 && parts.every((c) => hidden.has(c.id))) group.classList.add('edu-empty');
	}
}

/** Corrected Ukrainian texts; the buttons and fields read their titles and labels again. */
function fix_texts(editor) {
	editor.i18next.addResourceBundle('uk', 'translation', UK_FIXES, true, true);
	for (const name of ['title', 'label']) {
		for (const node of document.querySelectorAll(`[${name}*="."]`)) {
			if (!node.tagName.startsWith('SE-')) continue;
			const key = node.getAttribute(name);
			node.setAttribute(name, '');
			node.setAttribute(name, key);
		}
	}
}

const SHAPELIB_POLL_MS = 200;
const SHAPELIB_WAIT_MS = 20000;

/**
 * The shape library lists its groups by file names (basic, animal…) on a light grey: Ukrainian names on the dark
 * panels of the editor instead. The list is inside the shadow root of the button and is drawn again when it opens.
 */
function fix_shape_library() {
	const css = '.menu-item { color: var(--edu-ui-text) !important; background: var(--edu-ui-panel) !important; border-color: var(--edu-ui-line) !important; white-space: nowrap; }'
		+ ' .menu-item:hover { background: var(--edu-ui-hover) !important; }'
		+ ' .menu-item.pressed { color: #fff !important; background: var(--edu-ui-accent) !important; }'
		+ ' .image-lib { background: var(--edu-ui-panel) !important; border: 1px solid var(--edu-ui-line); border-radius: 6px 0 0 6px; }';
	const fix = (root) => {
		if (!root.querySelector('style[data-edu]')) {
			const style = document.createElement('style');
			style.dataset.edu = '';
			style.textContent = css;
			root.append(style);
		}
		for (const item of root.querySelectorAll('.menu-item[data-menu]')) {
			const name = SHAPE_GROUPS[item.dataset.menu];
			if (name && item.textContent !== name) item.textContent = name;
		}
	};
	// The extension makes the button after the editor starts, and the button fills its menu later again.
	const started = Date.now();
	const wait = setInterval(() => {
		const button = document.getElementById('tool_shapelib');
		const root = button && button.shadowRoot;
		if (root) {
			clearInterval(wait);
			fix(root);
			new MutationObserver(() => fix(root)).observe(root, { subtree: true, childList: true });
		} else if (Date.now() - started > SHAPELIB_WAIT_MS) {
			clearInterval(wait);
		}
	}, SHAPELIB_POLL_MS);
}

/** Ctrl+G and Ctrl+Shift+G group and ungroup, as in other vector editors (SVG-Edit has only G). */
function group_keys(editor) {
	window.addEventListener('keydown', (e) => {
		if (e.target.nodeName !== 'BODY' || !(e.ctrlKey || e.metaKey) || e.code !== 'KeyG') return;
		e.preventDefault();
		e.stopImmediatePropagation();
		const canvas = editor.svgCanvas;
		const selected = canvas.getSelectedElements().filter(Boolean);
		if (e.shiftKey) {
			if (selected.length === 1 && selected[0].tagName.toLowerCase() === 'g') canvas.ungroupSelectedElement();
		} else if (selected.length > 1) {
			canvas.groupSelectedElements();
		}
	}, true);
}

/**
 * After «Вирівняти…» SVG-Edit keeps the shapes selected but shows the panel of one shape, so the next button
 * («Розподілити…») is gone. Selecting the same shapes again brings the panel of several shapes back.
 */
function keep_multi_panel(editor) {
	const canvas = editor.svgCanvas;
	for (const node of document.querySelectorAll('[id^="tool_align_"]')) {
		node.addEventListener('click', () => setTimeout(() => {
			const selected = canvas.getSelectedElements().filter(Boolean);
			if (selected.length < 2) return;
			canvas.clearSelection();
			canvas.addToSelection(selected, true);
		}));
	}
}

function post(lesson, message) {
	if (!embedded || window.parent === window) return;
	window.parent.postMessage({ source: 'edu-graphics', lesson: lesson.id, ...message }, '*');
}

/** Every change of the drawing (shapes, undo, redo) changes the SVG of the canvas. */
function follow_changes(callback) {
	let frame = 0;
	new MutationObserver(() => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(callback);
	}).observe(canvas_root(), { subtree: true, childList: true, attributes: true, characterData: true });
}

/** The drawing as a PNG picture of its own size. */
async function png_of(svg, width, height) {
	const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		canvas.getContext('2d').drawImage(image, 0, 0, width, height);
		return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** The student's own drawing: the SVG of the canvas without the sample picture of the lesson («Зразок»). */
function own_drawing(svg) {
	const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
	for (const title of doc.querySelectorAll('image > title')) {
		if (title.textContent === 'Зразок') title.parentElement.remove();
	}
	return new XMLSerializer().serializeToString(doc);
}

/** «Зберегти» of every lesson: the drawing as an SVG file (vector) or a PNG picture. */
function save_menu(editor, lesson) {
	const wrap = document.createElement('div');
	wrap.className = 'edu-top-menu';
	wrap.innerHTML = `
		<button type="button" class="edu-top-btn" aria-expanded="false" aria-haspopup="true" title="Завантажити малюнок файлом">${icon('save')}<span class="edu-top-label">Зберегти</span></button>
		<div class="edu-top-menu-list" role="menu" hidden>
			<button type="button" role="menuitem" data-format="svg">SVG — вектор, для друку і вивіски</button>
			<button type="button" role="menuitem" data-format="png">PNG — картинка для сайту</button>
		</div>`;
	const button = wrap.querySelector('.edu-top-btn');
	const list = wrap.querySelector('.edu-top-menu-list');
	const show = (open) => {
		list.hidden = !open;
		button.setAttribute('aria-expanded', String(open));
	};
	button.addEventListener('click', () => show(list.hidden));
	document.addEventListener('pointerdown', (e) => {
		if (!wrap.contains(e.target)) show(false);
	});
	list.addEventListener('click', async (e) => {
		const format = e.target.closest('[data-format]')?.dataset.format;
		if (!format) return;
		show(false);
		const svg = own_drawing(editor.svgCanvas.getSvgString());
		const { w, h } = editor.svgCanvas.getResolution();
		if (format === 'svg') download(new Blob([svg], { type: 'image/svg+xml' }), file_name(lesson.title, 'svg'));
		else download(await png_of(svg, w, h), file_name(lesson.title, 'png'));
	});
	return wrap;
}

/** The top bar of the trainer above the editor: save, undo, redo, start again, full screen (and in free drawing: raster or vector). */
function mount_vector_topbar(editor, lesson, draft_key) {
	const canvas = editor.svgCanvas;
	const press = (id) => async () => document.getElementById(id)?.click();
	return mount_topbar(document.querySelector('.edu-vector-top'), {
		history: {
			can_undo: () => canvas.undoMgr.getUndoStackSize() > 0,
			can_redo: () => canvas.undoMgr.getRedoStackSize() > 0,
			undo: press('tool_undo'),
			redo: press('tool_redo'),
		},
		on_reset: async () => {
			if (lesson.free) await clear_draft(draft_key);
			window.location.reload();
		},
		extra: [...(lesson.free ? [free_switch('vector')] : []), save_menu(editor, lesson)],
	});
}

/** Waits for SVG-Edit to finish its start (it calls back at once when it is ready already). */
const ready = (editor) => new Promise((resolve) => editor.ready(resolve));

const canvas_root = () => document.getElementById('svgcontent');

async function start(lesson) {
	const side = document.querySelector('.edu-vector-side');
	const container = document.getElementById('container');
	const { default: Editor } = await import(/* webpackIgnore: true */ new URL('svgedit/Editor.js', document.baseURI).href);
	const editor = new Editor(container);
	editor.setConfig({
		lang: 'uk',
		// The grey margin around the sheet is only as big as the window: no scroll bars while the sheet fits.
		canvas_expansion: 1,
		imgPath: './svgedit/images',
		// An absolute address: SVG-Edit imports the extensions from its own module, and the shape library fetches
		// its lists from the page; a relative path breaks one of them.
		extPath: new URL('svgedit/extensions', document.baseURI).href,
		noDefaultExtensions: true,
		// Star, polygon and the library of ready shapes: lessons that do not open them hide their buttons.
		extensions: ['ext-polystar', 'ext-shapes'],
		noStorageOnLoad: true,
		forceStorage: false,
		no_save_warning: true,
		showRulers: false,
		dimensions: [lesson.start.width, lesson.start.height],
		initFill: { color: 'f97316', opacity: 1 },
		initStroke: { color: '1f2937', opacity: 1, width: 3 },
	});
	editor.init();
	await ready(editor);
	guard(editor, hidden_ids(lesson));
	hide_empty_groups(hidden_ids(lesson));
	fix_texts(editor);
	group_keys(editor);
	keep_multi_panel(editor);
	fix_shape_library();
	fix_colour_dialogs();
	mount_eyedropper(editor);
	apply_theme();

	const canvas = editor.svgCanvas;
	// Free drawing is kept in this browser (edu/autosave.js); a lesson with a task starts from its picture.
	const draft_key = 'vector:' + lesson.id;
	const draft = lesson.free ? await load_draft(draft_key) : null;
	if (draft === null || !canvas.setSvgString(draft)) canvas.setSvgString(lesson.start.svg);
	// The starting picture is not the student's work: «Скасувати» does not take it away.
	canvas.undoMgr.resetUndoStack();
	canvas.clearSelection();
	editor.zoomChanged(window, 'canvas');
	const topbar = mount_vector_topbar(editor, lesson, draft_key);
	const save_draft = lesson.free ? keep_draft(draft_key, () => canvas.getSvgString()) : () => {};
	follow_changes(() => {
		topbar.refresh();
		save_draft();
	});
	const start_layers = read_drawing(canvas_root(), canvas.getZoom());

	const snapshot = () => ({
		width: lesson.start.width,
		height: lesson.start.height,
		layers: read_drawing(canvas_root(), canvas.getZoom()),
		start: { layers: start_layers },
		journal: [],
		image: null,
		zoom: { now: canvas.getZoom(), max: canvas.getZoom() },
		answers: panel.answers(),
	});
	const panel = mount_panel(side, {
		lesson,
		lessons: catalog,
		embedded,
		next: next_of(lesson),
		on_check: async () => {
			const results = run_checks(lesson.checks, snapshot());
			post(lesson, { type: 'checked', solved: all_met(results), results: results.map((r) => ({ ok: r.ok, text: r.text })) });
			return results;
		},
		on_pick: (id) => {
			params.set('lesson', id);
			window.location.assign(page_of(catalog_lesson(id) ?? lesson) + '?' + params.toString());
		},
	});
	window.EduGraphics = { lesson, snapshot, check: async () => run_checks(lesson.checks, snapshot()), panel, editor };
	post(lesson, { type: 'ready' });
}

if (asked === undefined || page_of(asked) !== 'vector.html') {
	// Not a lesson of this editor: the raster editor runs the rest, free drawing too.
	window.location.replace('index.html' + window.location.search);
} else {
	document.title = `${asked.title} · Графічний редактор`;
	window.addEventListener('DOMContentLoaded', () => { start(asked); });
}
