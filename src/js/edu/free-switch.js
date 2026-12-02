/**
 * EduProstir: in free drawing, «Растр | Вектор» in the top bar moves between the raster editor (index.html,
 * lesson `free`) and the vector editor (vector.html, lesson `free-vector`). Each keeps its own drawing.
 */

export const FREE_RASTER = 'free';
export const FREE_VECTOR = 'free-vector';

/** @param {'raster' | 'vector'} current */
export function free_switch(current) {
	const params = new URLSearchParams(window.location.search);
	const link = (page, lesson) => {
		params.set('lesson', lesson);
		return `${page}?${params.toString()}`;
	};
	const node = document.createElement('nav');
	node.className = 'edu-top-switch';
	node.setAttribute('aria-label', 'Вид графіки');
	node.innerHTML = `
		<a href="${link('index.html', FREE_RASTER)}" title="Растрова графіка: пензель, заливка, фото, пікселі"${current === 'raster' ? ' aria-current="page"' : ''}>Растр</a>
		<a href="${link('vector.html', FREE_VECTOR)}" title="Векторна графіка: фігури, криві, логотипи без пікселів"${current === 'vector' ? ' aria-current="page"' : ''}>Вектор</a>`;
	return node;
}
