/**
 * EduProstir, vector mode: the eyedropper («Піпетка») next to the palette, and readable colour dialogs.
 *
 * The eyedropper takes a colour from any point of the sheet, the sample picture too: the drawing is painted on a
 * hidden canvas once when picking starts, and the pixel under the pointer gives the colour. The colour goes to the
 * palette of SVG-Edit as a palette click, so it changes the fill (or, with Shift, the outline) of the selected shapes
 * and of the next shapes.
 */

const PICK_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
	+ '<path d="m14 7 3 3"/><path d="M5 19v-2.5L14.5 7l2.5 2.5L7.5 19H5z"/><path d="m16 5 1.5-1.5a2.1 2.1 0 0 1 3 3L19 8"/></svg>';

/** Pixels with less cover than this show the white sheet under them. */
const ALPHA_VISIBLE = 128;
/** The colour preview stays this far from the pointer, so it does not hide the point. */
const PREVIEW_GAP_PX = 18;

const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

/** The drawing on a canvas of its own size. */
async function paint_drawing(canvas) {
	const { w, h } = canvas.getResolution();
	const url = URL.createObjectURL(new Blob([canvas.getSvgString()], { type: 'image/svg+xml' }));
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		const board = document.createElement('canvas');
		board.width = w;
		board.height = h;
		const ctx = board.getContext('2d', { willReadFrequently: true });
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, w, h);
		ctx.drawImage(image, 0, 0, w, h);
		return ctx;
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** The colour of the drawing under a pointer event, or null outside the sheet. */
function colour_at(ctx, canvas, e) {
	const sheet = document.getElementById('svgcontent').getBoundingClientRect();
	const zoom = canvas.getZoom();
	const x = Math.floor((e.clientX - sheet.left) / zoom);
	const y = Math.floor((e.clientY - sheet.top) / zoom);
	if (x < 0 || y < 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) return null;
	const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
	return a < ALPHA_VISIBLE ? '#ffffff' : hex(r, g, b);
}

function make_button() {
	const button = document.createElement('button');
	button.type = 'button';
	button.id = 'edu_pick';
	button.className = 'edu-pick-btn';
	button.title = 'Піпетка: натисни, потім клацни на малюнку чи зразку, щоб узяти колір заливки. З Shift — колір контуру. Esc — скасувати';
	button.setAttribute('aria-pressed', 'false');
	button.innerHTML = PICK_ICON;
	return button;
}

/** Adds the eyedropper button after the fill and outline colours of the bottom bar. */
export function mount_eyedropper(editor) {
	const canvas = editor.svgCanvas;
	const palette = document.getElementById('palette');
	const button = make_button();
	// Next to the fill and outline colours it changes.
	document.getElementById('stroke_color').after(button);
	const preview = document.createElement('div');
	preview.className = 'edu-pick-preview';
	preview.hidden = true;
	document.body.append(preview);

	// idle → picking (a click on the sheet takes the colour) → done (the rest of that click is swallowed) → idle
	let state = 'idle';
	let ctx = null;
	const set_state = (next) => {
		state = next;
		const on = next === 'picking';
		button.setAttribute('aria-pressed', String(on));
		document.body.classList.toggle('edu-picking', on);
		if (!on) preview.hidden = true;
	};
	const apply = (colour, outline) => {
		palette.dispatchEvent(new CustomEvent('change', { detail: { picker: outline ? 'stroke' : 'fill', color: colour }, cancelable: true }));
	};

	button.addEventListener('click', async () => {
		if (state === 'picking') {
			set_state('idle');
			return;
		}
		ctx = await paint_drawing(canvas);
		set_state('picking');
	});
	window.addEventListener('keydown', (e) => {
		if (state === 'picking' && e.key === 'Escape') set_state('idle');
	}, true);

	const in_workarea = (e) => e.target instanceof Element && e.target.closest('#workarea') !== null;
	window.addEventListener('pointermove', (e) => {
		if (state !== 'picking' || ctx === null) return;
		const colour = in_workarea(e) ? colour_at(ctx, canvas, e) : null;
		preview.hidden = colour === null;
		if (colour === null) return;
		preview.style.background = colour;
		preview.style.left = e.clientX + PREVIEW_GAP_PX + 'px';
		preview.style.top = e.clientY + PREVIEW_GAP_PX + 'px';
	}, true);
	const swallow = (e) => {
		e.preventDefault();
		e.stopImmediatePropagation();
	};
	window.addEventListener('pointerdown', (e) => {
		if (state !== 'picking' || !in_workarea(e)) return;
		swallow(e);
		const colour = colour_at(ctx, canvas, e);
		if (colour !== null) apply(colour, e.shiftKey);
		set_state('done');
	}, true);
	for (const type of ['mousedown', 'mouseup', 'pointerup', 'touchstart', 'touchend']) {
		window.addEventListener(type, (e) => {
			if (state === 'done') swallow(e);
		}, { capture: true, passive: false });
	}
	window.addEventListener('click', (e) => {
		if (state !== 'done') return;
		swallow(e);
		set_state('idle');
	}, true);
	// A touch may end without a click: the next press starts clean.
	window.addEventListener('pointercancel', () => { if (state === 'done') set_state('idle'); }, true);
}

/**
 * The colour dialog of SVG-Edit (jGraduate) inherits the white text of the page and shows it on light grey: dark
 * text, clear tabs and buttons instead. The dialog lives in the shadow root of each colour button.
 */
const DIALOG_CSS = `
.jGraduate_Picker, table.jPicker { color: #1f2937; background: #f3f4f6; border: 1px solid #9ca3af; border-radius: 8px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35); }
.jGraduate_tabs { background: transparent; margin-bottom: 8px; }
.jGraduate_tabs li, li.jGraduate_tab_current { display: inline-block; margin: 0 4px 0 0; padding: 5px 10px; color: #1f2937; background: #e5e7eb; border: 1px solid #9ca3af; border-radius: 6px; font-weight: 600; }
.jGraduate_tabs li:hover { background: #d1d5db; }
li.jGraduate_tab_current, li.jGraduate_tab_current:hover { color: #fff; background: #2563eb; border-color: #2563eb; }
label.jGraduate_Form_Heading, div.jGraduate_StopSlider { background: #f3f4f6; }
input[type=button], input.jGraduate_Ok, input.jGraduate_Cancel, .jPicker .Button input {
	padding: 5px 10px; font: 600 13px system-ui, sans-serif; color: #1f2937; background: #fff; border: 1px solid #9ca3af; border-radius: 6px; cursor: pointer;
}
input.jGraduate_Ok, .jPicker .Button input.Ok { color: #fff; background: #2563eb; border-color: #2563eb; }
input[type=button]:hover { filter: brightness(1.08); }
.jPicker td.Text input { color: #1f2937; }
/* «Зміна xxx кольору»: the dialog shows an untranslated template; the button itself says what it changes. */
.jPicker .Title { display: none; }
`;

export function fix_colour_dialogs() {
	for (const id of ['fill_color', 'stroke_color']) {
		const root = document.getElementById(id)?.shadowRoot;
		if (!root || root.querySelector('style[data-edu]')) continue;
		const style = document.createElement('style');
		style.dataset.edu = '';
		style.textContent = DIALOG_CSS;
		root.append(style);
	}
}
