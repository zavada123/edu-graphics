/**
 * EduProstir: «Монтажний стіл», the frame strip of the animation lessons (grade 7), under the picture.
 *
 * Every layer is a frame (animation.js). The editor shows the background and one frame: the active one. The strip
 * shows every frame as a small picture and has the commands of animation editors: «Кадр-копія» (the next frame
 * starts as a copy of this one), «Раніше» / «Пізніше» (the order of the frames), «Видалити кадр», «Калька» (the
 * frame before is seen in red and the frame after in green, as the onion skin of Krita), «Переглянути», the frame
 * rate and, in the lessons about key frames, «Проміжні кадри»: the program computes the frames between two key
 * frames. «Експортувати як зображення…» → GIF saves the frames, each on the background (gif.js).
 *
 * Lesson settings: `animation: { background: ['Тло'], fps: 5, onion: true, tween: false }`.
 */

import app from './../app.js';
import config from './../config.js';
import alertify from './../../../node_modules/alertifyjs/build/alertify.min.js';
import { SHAPE_TYPES } from './checks.js';
import { DEFAULT_FPS, MAX_FPS, MAX_TWEEN, MIN_FPS, backgrounds_of, clamp_fps, delay_of_fps, frames_of, orders_between,
	same_shape, shown_frame, tween_shape } from './animation.js';
import { set_gif_source } from './gif.js';
import './timeline.css';

/** Colours and opacity of the onion skin: the frame before, the frame after (as in Krita). */
const ONION = { before: '#ef4444', after: '#22c55e', tint: 0.8, opacity: 35 };
/** In-between frames that «Проміжні кадри» offers first. */
const DEFAULT_TWEEN = 3;
/** The longest side of a small picture of a frame on the strip, px. */
const THUMB = 96;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

/**
 * @param {HTMLElement} area the middle area of the editor (the picture)
 * @param {{ settings: object, note: (name: string) => void }} opts `note` writes a step of the student to the journal
 * @returns {{ attach: () => void, refresh: () => void, snapshot: (plain: object[]) => object }}
 */
export function mount_timeline(area, opts) {
	const settings = { background: [], fps: DEFAULT_FPS, onion: true, tween: false, ...opts.settings };
	const state = { fps: clamp_fps(settings.fps), onion: false, playing: false, play_index: 0, last_id: null, timer: null, background_ids: [] };
	const root = build_strip(settings, state);
	area.classList.add('edu-has-timeline');
	area.append(root);

	const frames = () => frames_of(config.layers, state.background_ids);
	const backgrounds = () => backgrounds_of(config.layers, state.background_ids);
	const current = () => shown_frame(frames(), config.layer ? config.layer.id : null, state.last_id);
	const list = root.querySelector('.edu-tl-frames');
	const play_button = root.querySelector('[data-cmd="play"]');
	const onion_button = root.querySelector('[data-cmd="onion"]');
	const fps_input = root.querySelector('.edu-tl-fps');
	const ms_label = root.querySelector('.edu-tl-ms');

	const stop = () => {
		if (!state.playing) return;
		clearInterval(state.timer);
		state.playing = false;
		play_button.setAttribute('aria-pressed', 'false');
		play_button.textContent = '▶ Переглянути';
		config.need_render = true;
	};
	const play = () => {
		if (frames().length < 2) {
			alertify.message('Для перегляду потрібно хоча б два кадри. Натисни «Кадр-копія».', 4);
			return;
		}
		state.playing = true;
		state.play_index = 0;
		play_button.setAttribute('aria-pressed', 'true');
		play_button.textContent = '■ Зупинити';
		state.timer = setInterval(() => {
			state.play_index = (state.play_index + 1) % Math.max(1, frames().length);
			config.need_render = true;
		}, delay_of_fps(state.fps));
		config.need_render = true;
		opts.note('play');
	};

	/** The layers the editor draws: the background, the onion skin and one frame, top layer first. */
	function view_layers(layers) {
		const all = frames();
		const shown = state.playing ? all[state.play_index % Math.max(1, all.length)] : current();
		if (!shown) return layers;
		if (!state.playing) state.last_id = shown.id;
		const at = all.indexOf(shown);
		const ghosts = state.onion && !state.playing
			? [ghost(all[at + 1], ONION.after), ghost(all[at - 1], ONION.before)].filter(Boolean)
			: [];
		const other = layers.filter((l) => !all.includes(l) && !state.background_ids.includes(l.id));
		return [...other, shown, ...ghosts, ...[...backgrounds()].reverse()];
	}

	hook_view(view_layers);
	set_gif_source({
		delay: () => delay_of_fps(state.fps),
		frames: () => frames().map((frame) => (ctx) => {
			for (const layer of [...backgrounds(), frame]) {
				ctx.globalAlpha = layer.opacity / 100;
				app.Layers.render_object(ctx, layer);
			}
			ctx.globalAlpha = 1;
		}),
	});

	const commands = {
		copy: () => copy_frame(current(), frames(), opts.note),
		delete: () => delete_frame(current(), frames()),
		earlier: () => move_frame(current(), frames(), -1),
		later: () => move_frame(current(), frames(), 1),
		onion: () => {
			state.onion = !state.onion;
			onion_button.setAttribute('aria-pressed', String(state.onion));
			if (state.onion) opts.note('onion');
			config.need_render = true;
		},
		play: () => (state.playing ? stop() : play()),
		tween: () => build_tween(current(), frames(), Number(root.querySelector('.edu-tl-tween').value), opts.note),
	};
	root.querySelector('.edu-tl-bar').addEventListener('click', (event) => {
		const button = event.target.closest('button[data-cmd]');
		if (!button) return;
		if (button.dataset.cmd !== 'play') stop();
		commands[button.dataset.cmd]();
	});
	fps_input.addEventListener('change', () => {
		state.fps = clamp_fps(fps_input.value);
		fps_input.value = String(state.fps);
		ms_label.textContent = `кожен кадр ${delay_of_fps(state.fps)} мс`;
		if (state.playing) {
			stop();
			play();
		}
	});
	list.addEventListener('click', (event) => {
		const item = event.target.closest('[data-frame]');
		if (!item) return;
		stop();
		app.State.do_action(new app.Actions.Select_layer_action(Number(item.dataset.frame)));
	});
	document.getElementById('canvas_wrapper').addEventListener('pointerdown', stop, true);

	function refresh() {
		const all = frames();
		const shown = current();
		list.innerHTML = all.map((f, i) => `
			<li><button type="button" data-frame="${f.id}" class="edu-tl-frame${shown && f.id === shown.id ? ' is-active' : ''}"
				aria-pressed="${shown && f.id === shown.id}" title="${esc(f.name)}">
				<canvas width="1" height="1" aria-hidden="true"></canvas><span>${i + 1}</span>
			</button></li>`).join('');
		const bgs = backgrounds();
		[...list.querySelectorAll('canvas')].forEach((canvas, i) => draw_thumb(canvas, [...bgs, all[i]]));
		root.querySelector('.edu-tl-count').textContent = `Кадрів: ${all.length}`;
		const active = list.querySelector('.is-active');
		if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	return {
		/** After the start picture is loaded: the background layers by their names. */
		attach() {
			state.background_ids = config.layers.filter((l) => settings.background.includes(l.name)).map((l) => l.id);
			config.need_render = true;
			refresh();
		},
		refresh,
		snapshot: (plain) => ({ fps: state.fps, frames: frames_of(plain, state.background_ids) }),
	};
}

function build_strip(settings, state) {
	const root = document.createElement('section');
	root.className = 'edu-timeline';
	root.setAttribute('aria-label', 'Монтажний стіл');
	root.innerHTML = `
		<div class="edu-tl-bar">
			<strong class="edu-tl-title">Монтажний стіл</strong>
			<span class="edu-tl-count" aria-live="polite"></span>
			<button type="button" data-cmd="copy" title="Новий кадр після цього — його копія">⧉ Кадр-копія</button>
			<button type="button" data-cmd="earlier" title="Перемістити кадр ближче до початку">◀ Раніше</button>
			<button type="button" data-cmd="later" title="Перемістити кадр ближче до кінця">Пізніше ▶</button>
			<button type="button" data-cmd="delete" title="Видалити цей кадр">✕ Видалити кадр</button>
			<span class="edu-tl-sep" aria-hidden="true"></span>
			${settings.onion ? '<button type="button" data-cmd="onion" aria-pressed="false" title="Показати попередній кадр червоним, а наступний зеленим">Калька</button>' : ''}
			<button type="button" data-cmd="play" aria-pressed="false">▶ Переглянути</button>
			<label class="edu-tl-field">Частота <input class="edu-tl-fps" type="number" min="${MIN_FPS}" max="${MAX_FPS}" step="1" value="${state.fps}"> кадрів/с</label>
			<span class="edu-tl-ms">кожен кадр ${delay_of_fps(state.fps)} мс</span>
			${settings.tween ? `<span class="edu-tl-sep" aria-hidden="true"></span>
			<label class="edu-tl-field">Проміжних <input class="edu-tl-tween" type="number" min="1" max="${MAX_TWEEN}" step="1" value="${DEFAULT_TWEEN}"></label>
			<button type="button" data-cmd="tween" title="Програма сама побудує кадри між цим кадром і наступним">Проміжні кадри</button>` : ''}
		</div>
		<ol class="edu-tl-frames" aria-label="Кадри"></ol>`;
	return root;
}

/** Every drawing of the picture and of the navigator goes through view_layers; saving and the checks do not. */
function hook_view(view_layers) {
	const proto = Object.getPrototypeOf(app.Layers);
	const render_objects = proto.render_objects;
	proto.render_objects = function (ctx, temp, layers, prepare, skip) {
		const view = ctx === this.ctx || ctx === this.ctx_preview;
		return render_objects.call(this, ctx, temp, view ? view_layers(layers) : layers, prepare, skip);
	};
}

/** A frame of the onion skin: the frame tinted with a colour, as a see-through image over the background. */
function ghost(layer, color) {
	if (!layer) return null;
	const canvas = document.createElement('canvas');
	canvas.width = config.WIDTH;
	canvas.height = config.HEIGHT;
	const ctx = canvas.getContext('2d');
	app.Layers.render_object(ctx, layer);
	ctx.globalCompositeOperation = 'source-atop';
	ctx.globalAlpha = ONION.tint;
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	return {
		id: -layer.id, name: '', type: 'image', link: canvas, link_canvas: null, x: 0, y: 0, width: canvas.width, height: canvas.height,
		rotate: 0, visible: true, opacity: ONION.opacity, composition: 'source-over', filters: [], params: {}, order: layer.order,
	};
}

function draw_thumb(canvas, layers) {
	const scale = THUMB / Math.max(config.WIDTH, config.HEIGHT);
	canvas.width = Math.max(1, Math.round(config.WIDTH * scale));
	canvas.height = Math.max(1, Math.round(config.HEIGHT * scale));
	const ctx = canvas.getContext('2d');
	ctx.scale(scale, scale);
	for (const layer of layers) {
		ctx.globalAlpha = layer.opacity / 100;
		app.Layers.render_object(ctx, layer);
	}
}

/** The editor's settings of a layer, for a new layer: no id, no order, no private fields, its own image. */
function layer_copy(layer) {
	const params = JSON.parse(JSON.stringify({ ...layer, link: null, link_canvas: null }));
	for (const key of Object.keys(params)) if (key[0] === '_' || key === 'id' || key === 'order' || key === 'link_canvas') delete params[key];
	if (layer.type === 'image' && layer.link) params.link = layer.link.cloneNode(true);
	params.locked = false;
	return params;
}

/** The order of a new frame right after `frame`: between it and the next frame. */
function order_after(frame, all) {
	const next = all[all.indexOf(frame) + 1];
	if (next) return orders_between(frame.order, next.order, 1)[0];
	return Math.max(...config.layers.map((l) => l.order)) + 1;
}

function copy_frame(frame, all, note) {
	if (!frame) return;
	const params = { ...layer_copy(frame), name: `Кадр ${all.length + 1}`, order: order_after(frame, all) };
	app.State.do_action(new app.Actions.Bundle_action('edu_frame_copy', 'Кадр-копія', [new app.Actions.Insert_layer_action(params, false)]));
	note('copy');
}

function delete_frame(frame, all) {
	if (!frame) return;
	if (all.length < 2) {
		alertify.message('Це єдиний кадр: його не можна видалити.', 3);
		return;
	}
	app.State.do_action(new app.Actions.Bundle_action('edu_frame_delete', 'Видалити кадр', [new app.Actions.Delete_layer_action(frame.id)]));
}

function move_frame(frame, all, direction) {
	if (!frame) return;
	const at = all.indexOf(frame);
	const neighbour = all[at + direction];
	if (!neighbour) {
		alertify.message(direction < 0 ? 'Це вже перший кадр.' : 'Це вже останній кадр.', 3);
		return;
	}
	// The frame goes past its neighbour one place of the layer stack at a time (the way «Шари» moves a layer).
	const stack = [...config.layers].sort((a, b) => a.order - b.order);
	const steps = Math.abs(stack.indexOf(neighbour) - stack.indexOf(frame));
	const moves = Array.from({ length: steps }, () => new app.Actions.Reorder_layer_action(frame.id, direction));
	app.State.do_action(new app.Actions.Bundle_action('edu_frame_move', 'Перемістити кадр', moves));
}

/** A picture between two frames: the first one with the second one over it, `t` of the way (a cross-fade). */
function blend(a, b, t) {
	const canvas = document.createElement('canvas');
	canvas.width = config.WIDTH;
	canvas.height = config.HEIGHT;
	const ctx = canvas.getContext('2d');
	app.Layers.render_object(ctx, a);
	ctx.globalAlpha = t;
	app.Layers.render_object(ctx, b);
	return canvas.toDataURL('image/png');
}

function build_tween(first, all, asked, note) {
	const second = first ? all[all.indexOf(first) + 1] : undefined;
	if (!first || !second) {
		alertify.message('Вибери на монтажному столі перший ключовий кадр: після нього має бути ще один кадр.', 5);
		return;
	}
	const count = Math.min(MAX_TWEEN, Math.max(1, Math.round(asked) || DEFAULT_TWEEN));
	const orders = orders_between(first.order, second.order, count);
	const shape = same_shape(first, second, SHAPE_TYPES);
	const inserts = orders.map((order, i) => {
		const t = (i + 1) / (count + 1);
		const name = `Проміжний кадр ${i + 1}`;
		const settings = shape
			? { ...layer_copy(first), ...tween_shape(first, second, t), name, order }
			: { type: 'image', name, order, data: blend(first, second, t), x: 0, y: 0, width: config.WIDTH, height: config.HEIGHT,
				width_original: config.WIDTH, height_original: config.HEIGHT, is_vector: false, params: {}, render_function: null };
		return new app.Actions.Insert_layer_action(settings, false);
	});
	app.State.do_action(new app.Actions.Bundle_action('edu_frame_tween', 'Проміжні кадри', [...inserts, new app.Actions.Select_layer_action(first.id)]));
	note('tween');
}
