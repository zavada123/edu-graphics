/**
 * EduProstir: frame animation in the raster editor, the pure part (no editor, no DOM), shared by the
 * «Монтажний стіл» strip (timeline.js), the checks and the tests.
 *
 * The model is the one of GIF editors: every layer is a frame, the bottom frame is the first one. Layers that the
 * lesson names as the background (`animation.background`) are not frames: they are drawn under every frame, in the
 * editor and in the GIF file.
 */

/** The frame rate a lesson starts with when it does not set one (frames per second). */
export const DEFAULT_FPS = 5;
export const MIN_FPS = 1;
export const MAX_FPS = 30;
/** In-between frames that «Проміжні кадри» builds at one time. */
export const MAX_TWEEN = 12;

/** A frame rate the strip accepts: a whole number from MIN_FPS to MAX_FPS. */
export function clamp_fps(value) {
	const n = Math.round(Number(value));
	if (!Number.isFinite(n)) return DEFAULT_FPS;
	return Math.min(MAX_FPS, Math.max(MIN_FPS, n));
}

/** How long one frame stays on the screen, in milliseconds. */
export const delay_of_fps = (fps) => Math.round(1000 / clamp_fps(fps));

/**
 * Frames of a document: every visible layer that is not a background, bottom (first frame) to top. A hidden layer
 * is not in the animation, as in the GIF export of miniPaint.
 *
 * @param {Array<{ id: number, order: number, type: string | null }>} layers the editor's layers or plain layers
 *   (plain layers have `index` in place of `order`)
 * @param {number[]} background_ids
 */
export function frames_of(layers, background_ids) {
	const rank = (l) => (l.order !== undefined ? l.order : l.index);
	return [...layers]
		.filter((l) => l.type !== null && l.type !== undefined && l.visible !== false && !background_ids.includes(l.id))
		.sort((a, b) => rank(a) - rank(b));
}

/** Backgrounds of a document, bottom to top. */
export function backgrounds_of(layers, background_ids) {
	return [...layers].filter((l) => background_ids.includes(l.id)).sort((a, b) => a.order - b.order);
}

/**
 * The frame the editor shows: the active layer when it is a frame, else the frame shown before it (or the
 * first one). `null` when there are no frames.
 */
export function shown_frame(frames, active_id, last_id) {
	return frames.find((f) => f.id === active_id) ?? frames.find((f) => f.id === last_id) ?? frames[0] ?? null;
}

/** The `order` values for `count` new layers between two layers, evenly spread. */
export function orders_between(a, b, count) {
	return Array.from({ length: count }, (_, i) => a + ((b - a) * (i + 1)) / (count + 1));
}

const lerp = (a, b, t) => a + (b - a) * t;

const HEX = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;

/** A colour between two `#rrggbb` colours; anything else stays the first colour until the middle. */
export function mix_colors(a, b, t) {
	const ma = HEX.exec(String(a));
	const mb = HEX.exec(String(b));
	if (!ma || !mb) return t < 0.5 ? a : b;
	const ca = parseInt(ma[1], 16);
	const cb = parseInt(mb[1], 16);
	const part = (shift) => Math.round(lerp((ca >> shift) & 255, (cb >> shift) & 255, t));
	return '#' + [16, 8, 0].map((s) => part(s).toString(16).padStart(2, '0')).join('');
}

/** Shape settings that are numbers or colours and can change smoothly between two key frames. */
const NUMBER_PARAMS = ['border_size', 'radius', 'inner_radius'];
const COLOR_PARAMS = ['fill_color', 'border_color'];

/**
 * Can the program compute in-between frames of two key frames as shapes (position, size, turn, colours)?
 * Two shapes of the same kind can; anything else becomes a cross-fade of the pictures.
 */
export const same_shape = (a, b, shape_types) => a.type === b.type && shape_types.includes(a.type);

/**
 * An in-between frame of two shape key frames: the settings of the editor's layer at the moment `t` (0 is the
 * first key frame, 1 the second one). Returns new objects; the key frames do not change.
 */
export function tween_shape(a, b, t) {
	const params = { ...(a.params ?? {}) };
	for (const key of NUMBER_PARAMS) {
		if (typeof params[key] === 'number' && typeof (b.params ?? {})[key] === 'number') params[key] = lerp(params[key], b.params[key], t);
	}
	for (const key of COLOR_PARAMS) {
		if (params[key] !== undefined && (b.params ?? {})[key] !== undefined) params[key] = mix_colors(params[key], b.params[key], t);
	}
	return {
		x: Math.round(lerp(a.x, b.x, t)),
		y: Math.round(lerp(a.y, b.y, t)),
		width: Math.round(lerp(a.width, b.width, t)),
		height: Math.round(lerp(a.height, b.height, t)),
		rotate: lerp(a.rotate ?? 0, b.rotate ?? 0, t),
		params,
	};
}

/** What a frame check measures on the box of a frame: x or y of its centre, or its size. */
export function measure_of(box, measure) {
	switch (measure) {
		case 'x': return box.x + box.w / 2;
		case 'y': return box.y + box.h / 2;
		case 'size': return Math.max(box.w, box.h);
		default: throw new Error('Unknown measure: ' + measure);
	}
}

/**
 * Does a value go one way from frame to frame? Every step goes in `direction` (1 grows, -1 falls) by at least
 * `min_step`. With `even`, the steps also differ by at most 2 × `even` (the frames are evenly spaced).
 */
export function steady_path(values, { direction, min_step, even }) {
	if (values.length < 2) return false;
	const steps = values.slice(1).map((v, i) => (v - values[i]) * direction);
	if (steps.some((s) => s < min_step)) return false;
	if (even === undefined) return true;
	return Math.max(...steps) - Math.min(...steps) <= even * 2;
}

/** Loops of a GIF as gif.js takes them: 0 is «без кінця», -1 is «один раз», n is n more times. */
export function gif_repeat(value) {
	const n = Math.round(Number(value));
	if (!Number.isFinite(n) || n <= 0) return 0;
	return n === 1 ? -1 : n - 1;
}
