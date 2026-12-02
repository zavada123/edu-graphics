/**
 * EduProstir: drawing with a finger or a stylus on a tablet.
 *
 * - The page does not scroll or zoom under the picture (touch-action: none in touch.css), so a stroke is a stroke.
 * - One finger on the picture does not also send the mouse events that browsers make from a tap: a tap was a double
 *   dot of the brush, a double fill and two steps of the history.
 * - Two fingers zoom the picture, as in drawing apps. The dot that the first finger began is taken back.
 */

import './touch.css';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 32;

export function improve_touch(app, config) {
	const wrapper = document.getElementById('main_wrapper');
	const on_canvas = (target) => target && (target.id === 'canvas_minipaint' || target.id === 'main_wrapper');
	let gesture = null;
	let history_at_start = 0;
	let frame = 0;

	const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
	const swallow = (event) => {
		event.preventDefault();
		event.stopImmediatePropagation();
	};

	/** The first finger has begun a stroke: end it as the tools expect, then take it back. */
	const cancel_stroke = (touch) => {
		const end = new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [touch] });
		touch.target.dispatchEvent(end);
		setTimeout(async () => {
			if (app.State.action_history_index > history_at_start) await app.State.scrap_last_action();
		}, 60);
	};

	window.addEventListener('touchstart', (event) => {
		if (gesture) return swallow(event);
		if (!on_canvas(event.target)) return;
		if (event.touches.length === 1) {
			history_at_start = app.State.action_history_index;
			// No mouse events after the touch: the tools already get the touch events.
			event.preventDefault();
			return;
		}
		swallow(event);
		const [a, b] = event.touches;
		cancel_stroke(a);
		gesture = { start: distance(a, b), zoom: config.ZOOM };
	}, { capture: true, passive: false });

	window.addEventListener('touchmove', (event) => {
		if (!gesture) return;
		swallow(event);
		if (event.touches.length < 2) return;
		const [a, b] = event.touches;
		const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, gesture.zoom * distance(a, b) / gesture.start));
		const box = wrapper.getBoundingClientRect();
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const preview = app.GUI.GUI_preview;
			preview.zoom_data.x = (a.clientX + b.clientX) / 2 - box.left;
			preview.zoom_data.y = (a.clientY + b.clientY) / 2 - box.top;
			preview.zoom(Math.round(zoom * 100));
		});
	}, { capture: true, passive: false });

	const finish = (event) => {
		if (!gesture) return;
		swallow(event);
		if (event.touches.length === 0) gesture = null;
	};
	window.addEventListener('touchend', finish, { capture: true, passive: false });
	window.addEventListener('touchcancel', finish, { capture: true, passive: false });
}
