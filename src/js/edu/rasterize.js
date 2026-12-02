/**
 * EduProstir: a stroke of the brush, a shape and a text are layers of their own kind, and miniPaint refused to blur,
 * erase or filter them («This layer must contain an image…»). As in common photo editors, the trainer turns such a
 * layer into a raster image first (one step of the history, «Скасувати» takes it back) and then does what was asked.
 */

import alertify from './../../../node_modules/alertifyjs/build/alertify.min.js';
import Layer_raster_class from './../modules/layer/raster.js';
import { is_locked } from './lock.js';

/** Tools that change pixels and work only on a raster image. */
const PIXEL_TOOLS = ['blur', 'sharpen', 'desaturate', 'erase', 'magic_erase', 'clone', 'bulge_pinch'];

/** Menu modules that work only on a raster image (they had the message above). */
const IMAGE_MODULES = ['effects/', 'image/auto_adjust', 'image/color_corrections', 'image/decrease_colors', 'image/flip',
	'image/palette'];
/** CSS filters work on every layer: they stay as they are. */
const ANY_LAYER_MODULES = ['effects/common/'];

/** Made on first use: the editor's modules import each other, so nothing is built while they load. */
let layer_raster = null;

/** A layer with something in it that is not a raster image. */
const needs_raster = (layer) => Boolean(layer) && layer.type !== null && layer.type !== 'image' && !is_locked(layer);

export const command_needs_raster = (target) => {
	const module = target.split('.')[0];
	if (ANY_LAYER_MODULES.some((m) => module.startsWith(m))) return false;
	return IMAGE_MODULES.some((m) => (m.endsWith('/') ? module.startsWith(m) : module === m));
};

/** Turns the active layer into a raster image when it is not one. */
export async function ensure_raster(config) {
	if (!needs_raster(config.layer)) return;
	layer_raster = layer_raster ?? new Layer_raster_class();
	await layer_raster.raster();
	alertify.message(`Шар «${config.layer.name}» став растровим малюнком, щоб з ним можна було це зробити. «Скасувати» поверне як було.`, 4);
}

/**
 * A press of a pixel tool on a brush, shape or text layer: the layer becomes a raster image, then the same press
 * goes to the tool again.
 */
export function rasterize_before_pixel_tools(config) {
	let busy = false;
	const on_canvas = (target) => target && (target.id === 'canvas_minipaint' || target.id === 'main_wrapper');
	const handle = async (event) => {
		if (!on_canvas(event.target) || !config.TOOL || !PIXEL_TOOLS.includes(config.TOOL.name)) return;
		if (!needs_raster(config.layer) || event.edu_repeated) return;
		if (event.type === 'mousedown' && event.button !== 0) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (busy) return;
		busy = true;
		try {
			await ensure_raster(config);
			const again = event.type === 'touchstart'
				? new TouchEvent(event.type, {
					bubbles: true, cancelable: true, touches: [...event.touches],
					targetTouches: [...event.targetTouches], changedTouches: [...event.changedTouches],
				})
				: new MouseEvent(event.type, event);
			again.edu_repeated = true;
			event.target.dispatchEvent(again);
		} finally {
			busy = false;
		}
	};
	for (const type of ['mousedown', 'touchstart']) window.addEventListener(type, handle, { capture: true, passive: false });
}
