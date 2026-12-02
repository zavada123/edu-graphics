/**
 * EduProstir, vector mode: the dark look of the raster editor for SVG-Edit.
 *
 * SVG-Edit draws its buttons, fields and lists in shadow roots, often one inside another, so a page style
 * does not reach them. The colours go in through CSS variables (vector.css); this module adds one small
 * style to every shadow root: light monochrome icons, dark fields with light text.
 */

const SHADOW_CSS = `
:host { color: var(--edu-ui-text); font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
img { filter: var(--edu-ui-icon-filter); }
span, label { color: var(--edu-ui-muted) !important; }
input, select, textarea {
	color: var(--edu-ui-text) !important;
	background-color: var(--edu-ui-input) !important;
	border: 1px solid var(--edu-ui-line) !important;
	border-radius: 4px !important;
	font: 12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
input:focus { outline: none; border-color: var(--edu-ui-accent) !important; }
#spinner > div, #down { color: var(--edu-ui-muted); background-color: var(--edu-ui-input) !important; }
.pressed, :host([pressed]) > div { background-color: var(--edu-ui-accent) !important; }
#palette_holder { background: var(--edu-ui-input) !important; border: 1px solid var(--edu-ui-line); }
.palette_expand_btn { color: var(--edu-ui-muted); }
#palette_popup { background: var(--edu-ui-panel) !important; border: 1px solid var(--edu-ui-line); }
`;

const MARK = 'eduTheme';
const LATE_BUTTONS_MS = [300, 1000, 3000];

/** Adds the style to the shadow roots under `root`, and to the shadow roots inside them. */
function theme_tree(root) {
	for (const node of root.querySelectorAll('*')) {
		const shadow = node.shadowRoot;
		if (!shadow) continue;
		if (!shadow.querySelector(`style[data-edu-theme]`)) {
			const style = document.createElement('style');
			style.dataset[MARK] = '';
			style.textContent = SHADOW_CSS;
			shadow.append(style);
		}
		theme_tree(shadow);
	}
}

/**
 * Themes the editor now and again after each click: menus, lists and dialogs of SVG-Edit make their parts
 * when they open first.
 */
export function apply_theme() {
	const editor = document.querySelector('.svg_editor') ?? document.body;
	theme_tree(editor);
	// The extensions (star, shape library) add their buttons a little later.
	for (const delay of LATE_BUTTONS_MS) setTimeout(() => theme_tree(editor), delay);
	let frame = 0;
	const again = () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => theme_tree(editor));
	};
	window.addEventListener('click', again, true);
	window.addEventListener('pointerup', again, true);
}
