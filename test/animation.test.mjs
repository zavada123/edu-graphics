// Frame animation of the grade 7 lessons (animation.js, the frame checks, lessons-animation.js): `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { clamp_fps, delay_of_fps, gif_repeat, frames_of, mix_colors, orders_between, same_shape, shown_frame, steady_path, tween_shape } from '../src/js/edu/animation.js';
import { all_met, run_checks, SHAPE_TYPES } from '../src/js/edu/checks.js';
import { animation_lessons } from '../src/js/edu/lessons-animation.js';
import { build_document } from '../src/js/edu/scene.js';
import { plain_layers } from '../src/js/edu/snapshot.js';

test('frame rate and delay', () => {
	assert.equal(delay_of_fps(5), 200);
	assert.equal(delay_of_fps(8), 125);
	assert.equal(clamp_fps(0), 1);
	assert.equal(clamp_fps(99), 30);
	assert.equal(clamp_fps('abc'), 5);
	assert.equal(clamp_fps('7.4'), 7);
});

test('GIF loops: 0 is without end, 1 is once, n plays n times', () => {
	assert.equal(gif_repeat(0), 0);
	assert.equal(gif_repeat(''), 0);
	assert.equal(gif_repeat(1), -1);
	assert.equal(gif_repeat(3), 2);
});

test('frames: every visible layer but the background, first frame at the bottom', () => {
	const layers = [
		{ id: 3, order: 3, type: 'ellipse', name: 'c' },
		{ id: 1, order: 1, type: 'image', name: 'Тло' },
		{ id: 2, order: 2.5, type: 'ellipse', name: 'b' },
		{ id: 4, order: 2, type: 'ellipse', name: 'a' },
		{ id: 5, order: 5, type: 'ellipse', name: 'hidden', visible: false },
		{ id: 6, order: 6, type: null, name: 'empty' },
	];
	assert.deepEqual(frames_of(layers, [1]).map((f) => f.name), ['a', 'b', 'c']);
	const all = frames_of(layers, [1]);
	assert.equal(shown_frame(all, 3, null).name, 'c', 'the active frame');
	assert.equal(shown_frame(all, 1, 2).name, 'b', 'the background is active: the frame shown before');
	assert.equal(shown_frame(all, 1, null).name, 'a', 'else the first frame');
	assert.equal(shown_frame([], 1, null), null);
});

test('in-between frames: orders, positions, sizes and colours', () => {
	assert.deepEqual(orders_between(2, 3, 3), [2.25, 2.5, 2.75]);
	const a = { type: 'rectangle', x: 0, y: 100, width: 60, height: 60, rotate: 0, params: { fill_color: '#000000', border_size: 2 } };
	const b = { type: 'rectangle', x: 100, y: 0, width: 160, height: 160, rotate: 90, params: { fill_color: '#ffffff', border_size: 6 } };
	const mid = tween_shape(a, b, 0.5);
	assert.deepEqual({ x: mid.x, y: mid.y, width: mid.width, rotate: mid.rotate }, { x: 50, y: 50, width: 110, rotate: 45 });
	assert.equal(mid.params.fill_color, '#808080');
	assert.equal(mid.params.border_size, 4);
	assert.equal(a.params.fill_color, '#000000', 'the key frame does not change');
	assert.equal(mix_colors('#ff0000', 'red', 0.2), '#ff0000', 'no smooth mix of other colour forms');
	assert.ok(same_shape(a, b, SHAPE_TYPES));
	assert.ok(!same_shape(a, { ...b, type: 'ellipse' }, SHAPE_TYPES));
	assert.ok(!same_shape({ type: 'image' }, { type: 'image' }, SHAPE_TYPES), 'pictures become a cross-fade');
});

test('a steady path: one way, big enough steps, even steps on request', () => {
	assert.ok(steady_path([10, 40, 70], { direction: 1, min_step: 20 }));
	assert.ok(!steady_path([10, 40, 35], { direction: 1, min_step: 1 }), 'a step back');
	assert.ok(!steady_path([10], { direction: 1, min_step: 1 }), 'one frame is no motion');
	assert.ok(steady_path([300, 200, 100], { direction: -1, min_step: 50 }));
	assert.ok(steady_path([0, 100, 190, 300], { direction: 1, min_step: 20, even: 10 }));
	assert.ok(!steady_path([0, 50, 200, 250], { direction: 1, min_step: 20, even: 15 }), 'uneven steps');
});

// ── The lessons ─────────────────────────────────────────────────────

const by = (id) => animation_lessons.find((l) => l.id === id);

/** A snapshot of the lesson after `change` (it gets the editor's layers of the start and returns new ones). */
function solve(id, change, extra = {}) {
	const l = by(id);
	const doc = build_document(l.start, () => '');
	const start = plain_layers(doc.layers);
	const layers = plain_layers(change(structuredClone(doc.layers)));
	const background = start.filter((x) => l.animation.background.includes(x.name)).map((x) => x.id);
	return run_checks(l.checks, {
		width: doc.info.width, height: doc.info.height, layers, start: { layers: start }, image: null, zoom: { now: 1, max: 1 },
		journal: extra.journal ?? [], answers: extra.answers ?? {},
		animation: { fps: extra.fps ?? l.animation.fps, frames: frames_of(layers, background) },
	});
}

/** `count` copies of the last layer, each changed by `step(layer, i)` (i from 1). */
const copies = (count, step) => (ls) => {
	const last = ls[ls.length - 1];
	const more = Array.from({ length: count }, (_, i) => ({ ...structuredClone(last), id: 100 + i, order: 100 + i, ...step(last, i + 1) }));
	return [...ls, ...more];
};

const gif = (frames, delay = 200, repeat = 0) => ({ kind: 'save', format: 'GIF', delay, repeat, frames });

test('every animation lesson has a strip, the move tool and no solved start', () => {
	for (const l of animation_lessons) {
		assert.equal(l.grade, 7, l.id);
		assert.ok(Array.isArray(l.animation.background), l.id);
		assert.ok(l.manifest.tools.includes('select'), l.id);
		const names = l.start.layers.map((x) => x.name);
		for (const b of l.animation.background) assert.ok(names.includes(b), `${l.id}: background ${b}`);
		for (const c of l.checks.filter((x) => x.type === 'keyframes')) assert.ok(names.includes(c.first) && names.includes(c.last), l.id);
		const results = solve(l.id, (ls) => ls);
		assert.equal(all_met(results), false, l.id);
	}
});

test('reference solutions of the animation lessons', () => {
	const played = { kind: 'animation', name: 'play' };
	const ok = (results) => assert.ok(all_met(results), JSON.stringify(results.map((r) => [r.text, r.ok])));

	ok(solve('inf7-20-ball-drop', copies(4, (l, i) => ({ y: l.y + 60 * i })), { journal: [played] }));
	assert.equal(all_met(solve('inf7-20-ball-drop', copies(4, (l, i) => ({ y: l.y + 60 * i })))), false, 'not played');
	assert.equal(all_met(solve('inf7-20-ball-drop', copies(4, (l, i) => ({ y: l.y + (i === 2 ? -10 : 60 * i) })), { journal: [played] })), false, 'a frame goes up');

	// The frames of the banner in the right order: the sun of «Кадр 2» is the lowest, then 1, 4, 3.
	const order = { 'Кадр 2': 2, 'Кадр 1': 3, 'Кадр 4': 4, 'Кадр 3': 5 };
	const banner = (ls) => ls.map((x) => (order[x.name] ? { ...x, order: order[x.name] } : x));
	ok(solve('inf7-20-banner', banner, { journal: [gif(4)], answers: { why: 0 } }));
	assert.equal(all_met(solve('inf7-20-banner', banner, { journal: [gif(4, 400)], answers: { why: 0 } })), false, 'the delay');
	assert.equal(all_met(solve('inf7-20-banner', banner, { journal: [gif(4, 200, 1)], answers: { why: 0 } })), false, 'the loops');

	const tween = (count) => (ls) => {
		const [, first, second] = ls;
		return [...ls, ...orders_between(first.order, second.order, count).map((order, i) => ({ ...structuredClone(first), ...tween_shape(first, second, (i + 1) / (count + 1)), id: 50 + i, order }))];
	};
	const tweened = { kind: 'animation', name: 'tween' };
	ok(solve('inf7-20-keyframes', tween(4), { journal: [tweened], answers: { keys: 0 } }));
	assert.equal(all_met(solve('inf7-20-keyframes', tween(3), { journal: [tweened], answers: { keys: 0 } })), false, '5 frames, not 6');

	const onion = { kind: 'animation', name: 'onion' };
	ok(solve('inf7-21-ball-roll', copies(5, (l, i) => ({ x: l.x + 100 * i + (i % 2) * 8 })), { journal: [onion], fps: 8 }));
	assert.equal(all_met(solve('inf7-21-ball-roll', copies(5, (l, i) => ({ x: l.x + 100 * i })), { journal: [onion], fps: 5 })), false, 'the frame rate');
	assert.equal(all_met(solve('inf7-21-ball-roll', copies(5, (l, i) => ({ x: l.x + [0, 40, 80, 250, 290, 330][i] })), { journal: [onion], fps: 8 })), false, 'a jerk');

	const away = copies(4, (l, i) => ({ y: l.y - 50 * i, width: l.width - 12 * i, height: l.height - 14 * i }));
	ok(solve('inf7-21-balloon', away, { journal: [gif(5, 200)] }));
	assert.equal(all_met(solve('inf7-21-balloon', copies(4, (l, i) => ({ y: l.y - 50 * i })), { journal: [gif(5, 200)] })), false, 'the same size');

	const fade = (ls) => [...ls, ...orders_between(ls[0].order, ls[1].order, 5).map((order, i) => ({ ...structuredClone(ls[0]), name: 'Проміжний кадр', id: 60 + i, order }))];
	ok(solve('inf7-22-day-night', fade, { journal: [tweened, gif(7, 200)], answers: { points: 0 } }));
	assert.equal(all_met(solve('inf7-22-day-night', fade, { journal: [tweened, gif(7, 200)], answers: { points: 1 } })), false, 'the answer');
});
