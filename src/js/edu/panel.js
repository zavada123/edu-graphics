/**
 * EduProstir: the task card at the top of the right side bar: what to do, questions with a choice of answers,
 * «Перевірити», the result of each condition with a hint and «Наступне завдання». «Почати спочатку» and
 * «На весь екран» are in the top bar (topbar.js).
 */

import { rich_html } from './rich-text.js';
import './rich-text.css';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

/**
 * @param {HTMLElement} host
 * @param {{ lesson: object, lessons: object[], embedded: boolean, on_check: () => Promise<object[]>,
 *   on_pick: (id: string) => void, next: object | undefined }} opts
 */
export function mount_panel(host, opts) {
	const { lesson } = opts;
	const root = document.createElement('section');
	root.className = 'edu-task block';
	root.id = 'edu_task';
	root.setAttribute('aria-label', 'Завдання');

	const picker = opts.embedded ? '' : `
		<label class="edu-pick">
			<span class="sr_only">Завдання</span>
			<select>${opts.lessons.map((l) => `<option value="${esc(l.id)}"${l.id === lesson.id ? ' selected' : ''}>${esc(l.title)}</option>`).join('')}</select>
		</label>`;

	root.innerHTML = `
		${picker}
		<div class="edu-task-head">
			<h2><button type="button" class="edu-fold" aria-expanded="true" title="Згорнути або розгорнути завдання">${esc(lesson.title)}</button></h2>
		</div>
		<ol class="edu-steps">${lesson.task.map((t) => `<li>${rich_html(t)}</li>`).join('')}</ol>
		${(lesson.questions ?? []).map((q) => `
			<fieldset class="edu-question" data-question="${esc(q.id)}">
				<legend>${rich_html(q.text)}</legend>
				${q.options.map((o, i) => `<label><input type="radio" name="edu_q_${esc(q.id)}" value="${i}"> <span>${rich_html(o)}</span></label>`).join('')}
			</fieldset>`).join('')}
		${lesson.free ? '' : '<div class="edu-actions"><button type="button" class="edu-check">Перевірити</button></div>'}
		<div class="edu-results" role="status" aria-live="polite"></div>`;
	host.prepend(root);

	const results_node = root.querySelector('.edu-results');
	const fold = root.querySelector('.edu-fold');
	fold.addEventListener('click', () => {
		const open = root.classList.toggle('is-folded') === false;
		fold.setAttribute('aria-expanded', String(open));
	});
	const select = root.querySelector('.edu-pick select');
	if (select) select.addEventListener('change', () => opts.on_pick(select.value));

	const check = root.querySelector('.edu-check');
	if (check) {
		check.addEventListener('click', async () => {
			check.disabled = true;
			try {
				render_results(await opts.on_check());
			} finally {
				check.disabled = false;
			}
		});
	}

	function render_results(results) {
		const done = results.filter((r) => r.ok).length;
		const solved = results.length > 0 && done === results.length;
		results_node.className = 'edu-results' + (solved ? ' is-solved' : '');
		results_node.innerHTML = `
			<p class="edu-results-head">${solved ? '🎉 Молодець! Усе виконано.' : `Виконано ${done} з ${results.length}`}</p>
			<ul>${results.map((r) => `
				<li class="${r.ok ? 'is-ok' : 'is-bad'}">
					<span aria-hidden="true">${r.ok ? '✅' : '❌'}</span> ${rich_html(r.text)}
					${r.ok ? '' : `<small>${rich_html(r.hint)}</small>`}
				</li>`).join('')}
			</ul>
			${solved && opts.next ? `<button type="button" class="edu-next"><span>Наступне завдання →</span><small>${esc(opts.next.title)}</small></button>` : ''}`;
		const next = results_node.querySelector('.edu-next');
		if (next) next.addEventListener('click', () => opts.on_pick(opts.next.id));
	}

	/** The picked option of every answered question: { [question id]: option index }. */
	function answers() {
		const picked = {};
		for (const set of root.querySelectorAll('.edu-question')) {
			const input = set.querySelector('input:checked');
			if (input) picked[set.dataset.question] = Number(input.value);
		}
		return picked;
	}

	return { render_results, answers };
}
