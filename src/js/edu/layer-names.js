/**
 * EduProstir: names of new layers in Ukrainian («Пензель 2», «Прямокутник 3») instead of the tool ids of miniPaint
 * («Brush #2»). The student sees them in the «Шари» panel.
 */

import { SHAPES, TOOLS } from './policy.js';

const OTHER = {
	image: 'Зображення',
	fill: 'Заливка',
	select: 'Шар',
	selection: 'Шар',
};

export function layer_name(tool_name) {
	return SHAPES[tool_name] ?? OTHER[tool_name] ?? (TOOLS[tool_name] ? TOOLS[tool_name].label : 'Шар');
}
