/**
 * EduProstir: the buttons at the right end of the top bar, as in the other EduProstir trainers:
 * «Скасувати», «Повторити», «Почати спочатку» (it asks first) and «На весь екран».
 *
 * «Почати спочатку» is here and not next to «Перевірити» on the task card, so a student does not press it by mistake.
 */

import './topbar.css';

const ICONS = {
	undo: '<path d="M8 5 3 10l5 5"/><path d="M3 10h9a5 5 0 0 1 0 10h-2"/>',
	redo: '<path d="m16 5 5 5-5 5"/><path d="M21 10h-9a5 5 0 0 0 0 10h2"/>',
	reset: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 3v5h5"/>',
	save: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>',
	enter: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
	leave: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
};

export const icon = (name) =>
	`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/**
 * @param {HTMLElement} host the top bar
 * @param {{ history: { can_undo: () => boolean, can_redo: () => boolean, undo: () => Promise<void>, redo: () => Promise<void> },
 *   on_reset: () => void, extra: HTMLElement[] }} opts `extra`: more buttons, put before «Почати спочатку»
 * @returns {{ refresh: () => void }} call `refresh` after every change of the picture
 */
export function mount_topbar(host, opts) {
	const { history } = opts;
	const bar = document.createElement('div');
	bar.className = 'edu-topbar';
	bar.innerHTML = `
		<button type="button" class="edu-top-btn" data-command="undo" title="Скасувати (Ctrl+Z)">${icon('undo')}<span class="edu-top-label">Скасувати</span></button>
		<button type="button" class="edu-top-btn" data-command="redo" title="Повторити (Ctrl+Shift+Z)">${icon('redo')}<span class="edu-top-label">Повторити</span></button>
		<span class="edu-top-sep" aria-hidden="true"></span>
		<span class="edu-top-extra"></span>
		<div class="edu-top-reset">
			<button type="button" class="edu-top-btn" data-command="reset" aria-expanded="false" title="Почати завдання спочатку">${icon('reset')}<span class="edu-top-label">Почати спочатку</span></button>
			<div class="edu-confirm" role="dialog" aria-label="Почати спочатку?" hidden>
				<p>Почати спочатку? Усе, що ти намалював, зникне.</p>
				<div class="edu-confirm-actions">
					<button type="button" class="edu-confirm-yes">Так, спочатку</button>
					<button type="button" class="edu-confirm-no">Ні</button>
				</div>
			</div>
		</div>
		${document.fullscreenEnabled ? `<button type="button" class="edu-top-btn edu-top-full" data-command="full" aria-pressed="false" title="Розгорнути редактор на весь екран">${icon('enter')}<span class="edu-top-label">На весь екран</span></button>` : ''}`;
	bar.querySelector('.edu-top-extra').append(...(opts.extra ?? []));
	host.append(bar);

	const undo = bar.querySelector('[data-command="undo"]');
	const redo = bar.querySelector('[data-command="redo"]');
	const refresh = () => {
		undo.disabled = !history.can_undo();
		redo.disabled = !history.can_redo();
	};
	undo.addEventListener('click', async () => {
		await history.undo();
		refresh();
	});
	redo.addEventListener('click', async () => {
		await history.redo();
		refresh();
	});
	refresh();

	mount_reset(bar, opts.on_reset);
	const full = bar.querySelector('.edu-top-full');
	if (full) mount_fullscreen(full);
	return { refresh };
}

/**
 * The raster editor: its undo history (core/base-state.js) as `history` of mount_topbar, and a hook that calls
 * `refresh` after every change, undo and redo.
 */
export function raster_history(state) {
	return {
		can_undo: () => state.can_undo(),
		can_redo: () => state.can_redo(),
		undo: () => state.undo_action(),
		redo: () => state.redo_action(),
	};
}

export function follow_raster_history(state, refresh) {
	for (const name of ['do_action', 'undo_action', 'redo_action']) {
		const original = state[name].bind(state);
		state[name] = async (...args) => {
			try {
				return await original(...args);
			} finally {
				refresh();
			}
		};
	}
}

function mount_reset(bar, on_reset) {
	const wrap = bar.querySelector('.edu-top-reset');
	const button = wrap.querySelector('[data-command="reset"]');
	const confirm = wrap.querySelector('.edu-confirm');
	const show = (open) => {
		confirm.hidden = !open;
		button.setAttribute('aria-expanded', String(open));
		if (open) confirm.querySelector('.edu-confirm-no').focus();
	};
	button.addEventListener('click', () => show(confirm.hidden));
	confirm.querySelector('.edu-confirm-no').addEventListener('click', () => show(false));
	confirm.querySelector('.edu-confirm-yes').addEventListener('click', () => on_reset());
	document.addEventListener('pointerdown', (event) => {
		if (!confirm.hidden && !wrap.contains(event.target)) show(false);
	});
	confirm.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			event.stopPropagation();
			show(false);
			button.focus();
		}
	});
}

function mount_fullscreen(button) {
	const label = button.querySelector('.edu-top-label');
	document.addEventListener('fullscreenchange', () => {
		const on = document.fullscreenElement !== null;
		button.setAttribute('aria-pressed', String(on));
		button.title = on ? 'Вийти з повного екрана (Esc)' : 'Розгорнути редактор на весь екран';
		label.textContent = on ? 'Згорнути' : 'На весь екран';
		button.querySelector('svg').outerHTML = icon(on ? 'leave' : 'enter');
	});
	button.addEventListener('click', () => toggle_fullscreen());
}

/**
 * Full screen, and in it the browser gives the page the keys it keeps for itself in a window (Ctrl+N, Ctrl+T,
 * Ctrl+W): Keyboard Lock, Chrome and Edge. Esc held for a moment leaves full screen.
 */
async function toggle_fullscreen() {
	if (document.fullscreenElement) {
		if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock();
		await document.exitFullscreen();
		return;
	}
	try {
		await document.documentElement.requestFullscreen();
		if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock(['KeyN', 'KeyT', 'KeyW', 'KeyJ']);
	} catch {
		// Full screen is not allowed here (an iframe without allow="fullscreen"): the trainer works in the window.
	}
}
