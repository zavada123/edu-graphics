/**
 * EduProstir: what «Експортувати як зображення…» puts into a GIF file, and the GIF encoder's worker.
 *
 * miniPaint saved every visible layer as one frame. A lesson with «Монтажний стіл» (timeline.js) sets a source: its
 * frames with the background under each of them, its frame rate as the delay and its loops. Other lessons keep the
 * behaviour of miniPaint.
 */

// The worker of gif.js, built into the bundle: the trainer runs from any folder of a site (lib/), so a path to a
// separate file would break.
import worker_source from './../libs/gifjs/gif.worker.js?raw';

/** @type {{ frames: () => Array<(ctx: CanvasRenderingContext2D) => void>, delay: () => number } | null} */
let source = null;

export function set_gif_source(next) {
	source = next;
}

export const gif_source = () => source;

let worker_url = null;

/** A URL of the worker, made once. */
export function gif_worker_url() {
	if (worker_url === null) worker_url = URL.createObjectURL(new Blob([worker_source], { type: 'text/javascript' }));
	return worker_url;
}
