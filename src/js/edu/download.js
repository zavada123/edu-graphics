/**
 * EduProstir: «Зберегти» in the top bar of every lesson, so a student can keep the picture as a file.
 * The download does not go through the editor's own «Експортувати», so it does not count as a save for the
 * checks of the lessons about file formats.
 */

import { icon } from './topbar.js';

/** Characters that file names on Windows, macOS and Linux do not allow. */
const BAD_NAME_CHARS = /[\\/:*?"<>|]+/g;
const REVOKE_DELAY_MS = 1000;

/** A file name from the lesson title: «Робот Android» → «Робот Android.png». */
export const file_name = (title, extension) => (title.replace(BAD_NAME_CHARS, ' ').trim() || 'малюнок') + '.' + extension;

/** Gives the browser a file to save. */
export function download(blob, name) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = name;
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

/** The top bar button «Зберегти»: one click saves a PNG picture. */
export function png_button(title, make_png) {
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'edu-top-btn';
	button.title = 'Завантажити малюнок на комп\'ютер (PNG)';
	button.innerHTML = `${icon('save')}<span class="edu-top-label">Зберегти</span>`;
	button.addEventListener('click', async () => download(await make_png(), file_name(title, 'png')));
	return button;
}
