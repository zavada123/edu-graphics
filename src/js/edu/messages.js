/**
 * EduProstir: messages of the editor in Ukrainian. miniPaint showed its messages («This layer must contain an
 * image…», «There's nothing to undo») without the dictionary; the trainer passes every message through it.
 */

import alertify from './../../../node_modules/alertifyjs/build/alertify.min.js';
import uk from './../languages/uk.json';

/** Messages that the dictionary has not got, or that read better for a student in other words. */
const OWN = {
	'This layer must contain an image. Please convert it to raster to apply this tool.':
		'Цей інструмент працює лише з растровим шаром. Вибери інший шар або виконай Шар → Раструвати шар.',
	'There\'s nothing to undo': 'Немає що скасовувати',
	'There\'s nothing to redo': 'Немає що повторювати',
	'Layer is empty.': 'Шар порожній: спершу намалюй щось на ньому.',
	'Layer must be vector or image (convert it to raster).': 'Спершу перетвори шар: Шар → Раструвати шар.',
	'Error: can not load image.': 'Не вдалося відкрити зображення.',
};

export const translate_message = (text) => (typeof text === 'string' ? OWN[text] ?? uk[text] ?? text : text);

export function translate_messages() {
	for (const kind of ['error', 'success', 'warning', 'message', 'notify']) {
		const original = alertify[kind];
		if (typeof original !== 'function') continue;
		alertify[kind] = function (text, ...rest) {
			return original.call(this, translate_message(text), ...rest);
		};
	}
}
