/**
 * EduProstir, vector mode: lessons drawn in the SVG editor (SVG-Edit). The start is an SVG drawing with named
 * layers: the background sits on its own layer, so «Виділити все» takes only the shapes of the task.
 * Checks are the same as in the raster mode (checks.js); a shape has its name in `<title>`.
 */

const W = 800;
const H = 500;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** An SVG element with a name. */
const named = (tag, name, attrs) => {
	const list = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
	return `<${tag} ${list}><title>${esc(name)}</title></${tag}>`;
};

/** The drawing: layers bottom to top, the last one is where the student works. */
const drawing = (layers) => [
	`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">`,
	...layers.map((l) => `<g class="layer"><title>${esc(l.name)}</title>${l.shapes.join('')}</g>`),
	'</svg>',
].join('');

const sky_and = (ground) => ({
	name: 'Тло',
	shapes: [
		named('rect', 'Небо', { x: 0, y: 0, width: W, height: H, fill: '#dbeafe' }),
		named('rect', 'Земля', { x: 0, y: 400, width: W, height: 100, fill: ground }),
	],
});

const SNOWBALL = { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 3 };
const plank = (n, x, y) => named('rect', `Дошка ${n}`, { x, y, width: 50, height: 160, fill: '#a16207', stroke: '#713f12', 'stroke-width': 2 });

/** Tools of the left bar (SVG-Edit modes) that a lesson opens; the rest are hidden. */
export const VECTOR_TOOLS = ['select', 'zoom', 'fhpath', 'line', 'path', 'rect', 'square', 'fhrect', 'ellipse', 'circle', 'fhellipse', 'text'];

/** Tools of the extensions of SVG-Edit: star, polygon and the library of ready shapes (heart, arrows…). */
export const EXTENSION_TOOLS = ['star', 'polygon', 'shapelib'];

/** Every tool of the vector editor: free drawing and the logo task open them all. */
export const ALL_VECTOR_TOOLS = [...VECTOR_TOOLS, ...EXTENSION_TOOLS];

/** A white sheet with an empty layer for the student. */
const blank = (layer_name) => drawing([
	{ name: 'Тло', shapes: [named('rect', 'Тло', { x: 0, y: 0, width: W, height: H, fill: '#ffffff' })] },
	{ name: layer_name, shapes: [] },
]);

/** Size of the sample picture at the top left of a "draw a real logo" task; the student draws to the right of it. */
const SAMPLE = { x: 16, y: 16, w: 200, h: 230 };

/**
 * A sheet with a sample picture to copy. The sample is an `<image>` on the background layer, so no check takes
 * its shapes for the student's shapes. The sheet has no white rectangle: a white shape is the student's own.
 */
const with_sample = (layer_name, sample_svg) => {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="230" viewBox="0 0 200 230">`
		+ '<rect x="1" y="1" width="198" height="228" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>'
		+ sample_svg
		+ '<text x="100" y="222" font-family="sans-serif" font-size="14" fill="#64748b" text-anchor="middle">Зразок</text></svg>';
	const href = 'data:image/svg+xml,' + encodeURIComponent(svg);
	return drawing([
		{ name: 'Тло', shapes: [
			named('image', 'Зразок', { x: SAMPLE.x, y: SAMPLE.y, width: SAMPLE.w, height: SAMPLE.h, 'xlink:href': href }),
		] },
		{ name: layer_name, shapes: [] },
	]);
};

const ANDROID_GREEN = '#3ddc84';
const ANDROID_SAMPLE = [
	`<g stroke="${ANDROID_GREEN}" stroke-width="5" stroke-linecap="round"><line x1="76" y1="40" x2="64" y2="20"/><line x1="124" y1="40" x2="136" y2="20"/></g>`,
	`<g fill="${ANDROID_GREEN}"><path d="M 52,82 A 48,48 0 0 1 148,82 Z"/>`,
	'<rect x="74" y="150" width="18" height="46" rx="9"/><rect x="108" y="150" width="18" height="46" rx="9"/>',
	'<path d="M 52,88 H 148 V 156 A 10,10 0 0 1 138,166 H 62 A 10,10 0 0 1 52,156 Z"/>',
	'<rect x="30" y="92" width="17" height="56" rx="8"/><rect x="153" y="92" width="17" height="56" rx="8"/></g>',
	'<circle cx="80" cy="62" r="6" fill="#fff"/><circle cx="120" cy="62" r="6" fill="#fff"/>',
].join('');

const GOPHER_BLUE = '#6ad7e5';
const GOPHER_SKIN = '#f6d2a2';
const GOPHER_SAMPLE = [
	`<g fill="${GOPHER_BLUE}" stroke="#1f2937" stroke-width="3"><circle cx="54" cy="44" r="14"/><circle cx="146" cy="44" r="14"/>`,
	'<ellipse cx="100" cy="112" rx="62" ry="80"/></g>',
	`<g fill="${GOPHER_SKIN}" stroke="#1f2937" stroke-width="2"><ellipse cx="38" cy="130" rx="9" ry="15"/><ellipse cx="162" cy="130" rx="9" ry="15"/>`,
	'<ellipse cx="74" cy="190" rx="16" ry="8"/><ellipse cx="126" cy="190" rx="16" ry="8"/><ellipse cx="100" cy="110" rx="17" ry="12"/></g>',
	'<g fill="#fff" stroke="#1f2937" stroke-width="2"><circle cx="74" cy="72" r="20"/><circle cx="126" cy="72" r="20"/><rect x="94" y="120" width="12" height="10"/></g>',
	'<g fill="#1f2937"><circle cx="80" cy="76" r="7"/><circle cx="132" cy="76" r="7"/><ellipse cx="100" cy="103" rx="8" ry="5"/></g>',
].join('');

const DEBIAN_RED = '#d70a53';
const DEBIAN_SAMPLE = [
	`<path d="M 112,44 C 70,30 46,70 60,104 C 74,138 124,138 134,104 C 142,78 120,60 100,66 C 82,72 80,96 96,102" fill="none" stroke="${DEBIAN_RED}" stroke-width="10" stroke-linecap="round"/>`,
	`<text x="100" y="186" font-family="sans-serif" font-size="40" font-weight="bold" fill="${DEBIAN_RED}" text-anchor="middle">debian</text>`,
].join('');

export const vector_lessons = [
	{
		id: 'inf6-10-ball',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Об\'ємний м\'ячик',
		task: [
			'М\'ячик для ярмарку плаский. Зроби його об\'ємним радіальним градієнтом.',
			'Вибери м\'ячик і клацни квадрат заливки на нижній панелі (ліворуч, біля відра з фарбою).',
			'Відкрий вкладку **Радіальний градієнт**. Під картинкою є дві краплі-повзунки: ліва — колір центру, права — колір краю.',
			'Двічі клацни ліву краплю й обери білий або світло-[yellow]жовтий[/yellow], **Гаразд**. Двічі клацни праву й обери [orange]помаранчевий[/orange] або [red]червоний[/red], **Гаразд**. Наприкінці — **Гаразд** у вікні заливки.',
		],
		manifest: { tools: ['select'] },
		start: { width: W, height: H, svg: drawing([
			sky_and('#86d06f'),
			{ name: 'М\'ячик', shapes: [named('circle', 'М\'ячик', { cx: 400, cy: 300, r: 90, fill: '#f97316', stroke: '#9a3412', 'stroke-width': 3 })] },
		]) },
		checks: [
			{ type: 'layers', match: { name: 'М\'ячик', gradient: 'radial' }, text: 'М\'ячик залито радіальним градієнтом', hint: 'У вікні заливки є вкладки **Суцільний**, **Лінійний градієнт** і **Радіальний градієнт**. Потрібна остання.' },
			{ type: 'layers', match: { name: 'М\'ячик', colors: [['white', 'yellow'], ['orange', 'red']] }, text: 'Від світлої плями до [orange]помаранчевого[/orange] краю', hint: 'Двічі клацни ліву краплю під смугою градієнта (центр) й обери білий або [yellow]жовтий[/yellow], а праву (край) — [orange]помаранчевий[/orange] або [red]червоний[/red].' },
		],
	},
	{
		id: 'inf6-10-drop',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Крапля з вузлів',
		task: [
			'Для емблеми потрібна крапля води, а є лише трикутник.',
			'Двічі клацни трикутник: з\'являться вузли — точки, через які йде контур.',
			'Клацни нижній лівий вузол і на верхній панелі в полі **Тип сегмента** обери **Крива**: нижній край стане кривою з двома круглими маркерами.',
			'Потягни маркери вниз, щоб низ краплі округлився. Так само вигни правий бік: клацни нижній правий вузол, **Крива** і потягни маркери.',
		],
		manifest: { tools: ['select'] },
		start: { width: W, height: H, svg: drawing([
			sky_and('#bae6fd'),
			{ name: 'Крапля', shapes: [named('path', 'Крапля', { d: 'M 400,80 L 520,340 L 280,340 Z', fill: '#3b82f6', stroke: '#1e3a8a', 'stroke-width': 3 })] },
		]) },
		checks: [
			{ type: 'layers', match: { type: 'path', name: 'Крапля', min_curves: 1 }, text: 'Один край краплі вигнуто', hint: 'Двічі клацни краплю, клацни нижній лівий вузол, обери **Крива** в полі **Тип сегмента** і потягни круглий маркер убік від краю.' },
			{ type: 'layers', match: { type: 'path', name: 'Крапля', min_curves: 2 }, text: 'Вигнуто два краї', hint: 'Сама **Крива** ще пряма: потягни її маркери. Потім зроби так само з іншим вузлом.' },
			{ type: 'layers', match: { type: 'path', name: 'Крапля', fill: 'blue' }, text: 'Крапля лишилася синьою', hint: 'Поверни краплі [blue]синю[/blue] заливку: вибери її і клацни [blue]синій[/blue] колір у палітрі внизу.' },
		],
	},
	{
		id: 'inf6-11-snowman',
		passport: 'inf6-11',
		grade: 6,
		editor: 'vector',
		title: 'Сніговик однією групою',
		task: [
			'Сніговик розсипався на три кулі. Збери його і зроби одним об\'єктом.',
			'Виділи три кулі ([k]Ctrl+A[/k] або клацання з Shift) і вирівняй їх **По центру** на верхній панелі.',
			'Згрупуй кулі ([k]Ctrl+G[/k] або кнопка **Групувати**): тепер вони рухаються разом.',
			'Перетягни сніговика-групу в праву половину аркуша.',
		],
		manifest: { tools: ['select'] },
		start: { width: W, height: H, svg: drawing([
			sky_and('#f8fafc'),
			{ name: 'Сніговик', shapes: [
				named('circle', 'Низ', { cx: 170, cy: 390, r: 70, ...SNOWBALL }),
				named('circle', 'Тулуб', { cx: 250, cy: 270, r: 52, ...SNOWBALL }),
				named('circle', 'Голова', { cx: 140, cy: 180, r: 36, ...SNOWBALL }),
			] },
		]) },
		checks: [
			{ type: 'aligned', match: { type: 'ellipse', fill: 'white' }, edge: 'center_x', min: 3, tolerance: 2, text: 'Кулі стоять одна над одною', hint: 'Виділи всі три кулі і на верхній панелі натисни **Вирівняти по центру**.' },
			{ type: 'group', members: { type: 'ellipse', fill: 'white' }, min: 3, text: 'Три кулі — одна група', hint: 'Виділи три кулі разом і натисни [k]Ctrl+G[/k] (**Групувати елементи**).' },
			{ type: 'inside', match: { type: 'group' }, area: { x: 420, y: 0, w: 380, h: 500 }, text: 'Сніговик стоїть праворуч', hint: 'Клацни сніговика: виділиться вся група. Перетягни її в праву половину аркуша.' },
		],
	},
	{
		id: 'inf6-11-fence',
		passport: 'inf6-11',
		grade: 6,
		editor: 'vector',
		title: 'Рівний паркан',
		task: [
			'Дошки паркану біля ярмарку стоять криво. Вирівняй їх кнопками, без перетягування.',
			'Виділи всі п\'ять дощок ([k]Ctrl+A[/k]).',
			'На верхній панелі натисни **Вирівняти низ**: дошки стануть на одну лінію.',
			'Натисни **Розподілити по горизонталі**: проміжки між дошками стануть однаковими.',
		],
		manifest: { tools: ['select'] },
		start: { width: W, height: H, svg: drawing([
			sky_and('#86d06f'),
			{ name: 'Паркан', shapes: [plank(1, 120, 250), plank(2, 230, 270), plank(3, 300, 240), plank(4, 470, 285), plank(5, 610, 260)] },
		]) },
		checks: [
			{ type: 'aligned', match: { type: 'rectangle', fill: 'brown' }, edge: 'bottom', min: 5, tolerance: 2, text: 'Дошки стоять на одній лінії', hint: 'Виділи всі дошки і натисни **Вирівняти низ** на верхній панелі.' },
			{ type: 'spaced', match: { type: 'rectangle', fill: 'brown' }, axis: 'x', min: 5, tolerance: 2, text: 'Проміжки між дошками однакові', hint: 'Виділи всі дошки і натисни **Розподілити по горизонталі**.' },
		],
	},
	{
		id: 'inf6-10-logo',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Логотип пекарні',
		task: [
			'Шкільна пекарня «Колосок» просить логотип для вивіски і пакетів. Логотип роблять у векторі: його можна збільшити до розміру вивіски без «сходинок».',
			'Інструментом **Еліпс / коло** намалюй велике коло-основу (утримуй [k]Shift[/k], щоб вийшло рівне коло). Обери заливку в палітрі внизу.',
			'Додай усередину малюнок: колосок, хлібину чи сонце. Знадобляться **Зірка** і **Полігон**, **Перо** (крива) і **Бібліотека фігур** (серце, стрілки, предмети).',
			'Інструментом **Текст** напиши назву **Колосок**.',
			'Виділи все ([k]Ctrl+A[/k]) і натисни **Вирівняти по центру**, потім згрупуй ([k]Ctrl+G[/k]), щоб логотип рухався як одне ціле.',
		],
		manifest: { tools: ALL_VECTOR_TOOLS },
		start: { width: W, height: H, svg: blank('Логотип') },
		checks: [
			{ type: 'layers', match: { type: 'ellipse', min_size: 120 }, text: 'Є кругла основа логотипа', hint: 'Вибери **Еліпс / коло** на лівій панелі і намалюй велике коло (не менше 120 пікселів), утримуючи [k]Shift[/k].' },
			{ type: 'layers', match: { type: 'text', text: 'Колосок' }, text: 'Є назва «Колосок»', hint: 'Вибери **Текст**, клацни на аркуші і набери **Колосок** без помилок.' },
			{ type: 'layers', match: { type: ['path', 'polygon', 'line', 'rectangle'] }, text: 'Є малюнок усередині', hint: 'Додай **Зірку**, **Полігон**, фігуру з **Бібліотеки фігур** або намалюй колосок **Пером**.' },
			{ type: 'aligned', match: { type: ['ellipse', 'text'], min_size: 25 }, edge: 'center_x', min: 2, tolerance: 6, text: 'Коло і назва стоять по центру', hint: 'Виділи коло і текст разом і натисни **Вирівняти по центру** на верхній панелі.' },
			{ type: 'group', members: {}, min: 3, text: 'Логотип — одна група', hint: 'Виділи все ([k]Ctrl+A[/k]) і натисни [k]Ctrl+G[/k] (**Групувати елементи**).' },
		],
	},
	{
		id: 'inf6-10-android',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Робот Android',
		task: [
			'Зелений робот Android є на мільярдах телефонів. Google дозволяє його малювати і змінювати. Зразок ліворуч, малюй праворуч від нього, більшим.',
			'**Голова:** намалюй велике [green]зелене[/green] коло (**Еліпс / коло**, утримуй [k]Shift[/k]). Колір обери в палітрі внизу або візьми точно такий самий зі зразка **Піпеткою** (кнопка з піпеткою внизу, потім клацни по зразку).',
			'**Півколо:** намалюй **білий** прямокутник, ширший за коло, і закрий ним нижню половину кола. Від кола лишиться півколо-голова.',
			'**Тулуб:** [green]зелений[/green] прямокутник під головою, трохи нижче її рівного краю: між головою і тулубом лишається біла щілина.',
			'**Руки:** два вузькі [green]зелені[/green] прямокутники з боків, теж з щілиною. Заокругли кути полем **Радіус кута** на верхній панелі.',
			'**Ноги:** два короткі [green]зелені[/green] прямокутники з круглими кутами під тулубом. Поклади їх так, щоб верх заходив за тулуб, і натисни **На задній план** ([k]Ctrl+Shift+[[/k]): ноги виростуть просто з тулуба.',
			'**Очі:** два маленькі білі кола на голові. **Антени:** дві лінії (**Лінія**). Колір лінії обирай клацанням по палітрі з [k]Shift[/k], товщину — у полі **Товщина контуру** внизу.',
			'Зроби антенам круглі кінці: вибери лінію і в списку **Кінці лінії** на нижній панелі (біля товщини) обери **Кінці лінії: круглі**.',
			'Виділи все ([k]Ctrl+A[/k]) і згрупуй ([k]Ctrl+G[/k]).',
			'Робот Android відтворено або змінено з роботи, створеної і поширеної Google, за умовами ліцензії Creative Commons Attribution 3.0.',
		],
		manifest: { tools: ALL_VECTOR_TOOLS },
		start: { width: W, height: H, svg: with_sample('Android', ANDROID_SAMPLE) },
		checks: [
			{ type: 'layers', match: { type: 'ellipse', fill: 'green', min_size: 80 }, text: 'Є [green]зелена[/green] голова-коло', hint: 'Вибери **Еліпс / коло**, клацни [green]зелений[/green] у палітрі і намалюй коло не менше 80 пікселів, утримуючи [k]Shift[/k].' },
			{ type: 'in_front', match: { type: 'rectangle', fill: 'white' }, behind: { type: 'ellipse', fill: 'green', min_size: 80 }, text: 'Голова — півколо', hint: 'Намалюй **білий** прямокутник після кола і закрий ним нижню половину кола.' },
			{ type: 'above', match: { type: 'ellipse', fill: 'green', min_size: 80 }, edge: 'center_y', over: { type: 'rectangle', fill: 'green', min_size: 100 }, tolerance: -4, text: 'Голова окремо від тулуба', hint: 'Тулуб — [green]зелений[/green] прямокутник не менше 100 пікселів у кожен бік. Посунь його трохи нижче рівного краю голови, щоб між ними була біла щілина.' },
			{ type: 'layers', match: { type: 'rectangle', fill: 'green' }, min: 5, text: 'Є дві руки і дві ноги', hint: 'Потрібно 5 [green]зелених[/green] прямокутників: тулуб, дві руки і дві ноги.' },
			{ type: 'in_front', match: { type: 'ellipse', fill: 'white' }, behind: { type: 'ellipse', fill: 'green', min_size: 80 }, text: 'Білі очі на голові', hint: 'Намалюй два маленькі **білі** кола на голові. Якщо їх не видно, вибери око і натисни **На передній план** ([k]Ctrl+Shift+][/k]).' },
			{ type: 'layers', match: { type: 'ellipse', fill: 'white' }, min: 2, text: 'Очей два', hint: 'Скопіюй перше око ([k]Ctrl+C[/k], [k]Ctrl+V[/k]) і постав копію поруч.' },
			{ type: 'layers', match: { type: 'line', stroke: 'green', min_stroke: 4 }, min: 2, text: 'Дві [green]зелені[/green] товсті антени', hint: 'Вибери **Лінія**, з [k]Shift[/k] клацни [green]зелений[/green] у палітрі (колір лінії) і постав товщину 4 або більше. Намалюй дві антени над головою.' },
			{ type: 'layers', match: { type: 'line', stroke: 'green', linecap: 'round' }, min: 2, text: 'Антени з круглими кінцями', hint: 'Вибери антену і на нижній панелі в списку **Кінці лінії** обери **Кінці лінії: круглі**. Зроби так з обома антенами.' },
			{ type: 'group', members: {}, min: 11, text: 'Робот — одна група', hint: 'Виділи все ([k]Ctrl+A[/k]) і натисни [k]Ctrl+G[/k] (**Групувати елементи**).' },
		],
	},
	{
		id: 'inf6-10-gopher',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Ховрах Go',
		task: [
			'Ховрах — талісман мови програмування Go. Його художниця дозволила всім малювати його. Зразок ліворуч, малюй праворуч від нього.',
			'**Тіло:** велике [blue]блакитне[/blue] овальне тіло (**Еліпс**). Колір зручно взяти зі зразка **Піпеткою** внизу. **Вуха:** два маленькі [blue]блакитні[/blue] кола. Сховай їх за тіло: **На задній план** ([k]Ctrl+Shift+[[/k]).',
			'**Очі:** два великі білі кола і на кожному чорна зіниця.',
			'Виділи обидва білі ока і натисни **Вирівняти по середині**: очі стануть на одну висоту.',
			'**Морда:** світло-[orange]бежевий[/orange] овал, на ньому чорний ніс. Додай зуб, руки і ноги, як на зразку.',
			'Виділи все ([k]Ctrl+A[/k]) і згрупуй ([k]Ctrl+G[/k]).',
			'Ховрах Go — авторка Renée French, ліцензія Creative Commons Attribution 4.0.',
		],
		manifest: { tools: ALL_VECTOR_TOOLS },
		start: { width: W, height: H, svg: with_sample('Ховрах', GOPHER_SAMPLE) },
		checks: [
			{ type: 'layers', match: { type: 'ellipse', fill: 'blue', min_size: 150 }, text: 'Є велике [blue]блакитне[/blue] тіло', hint: 'Вибери **Еліпс**, клацни [blue]блакитний[/blue] у палітрі і намалюй овал не менше 150 пікселів завширшки.' },
			{ type: 'layers', match: { type: 'ellipse', fill: 'blue' }, min: 3, text: 'Є два вуха', hint: 'Додай два маленькі [blue]блакитні[/blue] кола зверху тіла.' },
			{ type: 'layers', match: { type: 'ellipse', fill: 'white', min_size: 30 }, min: 2, text: 'Є два великі білі ока', hint: 'Намалюй два **білі** кола, кожне не менше 30 пікселів.' },
			{ type: 'aligned', match: { type: 'ellipse', fill: 'white', min_size: 30 }, edge: 'center_y', min: 2, tolerance: 3, text: 'Очі на одній висоті', hint: 'Виділи обидва ока (клацни друге з [k]Shift[/k]) і натисни **Вирівняти по середині** на верхній панелі.' },
			{ type: 'layers', match: { type: 'ellipse', fill: 'black' }, min: 2, text: 'Є дві чорні зіниці', hint: 'Намалюй два маленькі **чорні** кола.' },
			{ type: 'in_front', match: { type: 'ellipse', fill: 'black' }, behind: { type: 'ellipse', fill: 'white', min_size: 30 }, text: 'Зіниці поверх очей', hint: 'Вибери зіницю і натисни **На передній план** ([k]Ctrl+Shift+][/k]).' },
			{ type: 'layers', match: { type: 'ellipse', fill: ['orange', 'yellow', 'brown', 'pink'] }, text: 'Є [orange]бежева[/orange] морда', hint: 'Намалюй світло-[orange]бежевий[/orange] (або [yellow]жовтий[/yellow]) овал посередині тіла.' },
			{ type: 'group', members: {}, min: 9, text: 'Ховрах — одна група', hint: 'Виділи все ([k]Ctrl+A[/k]) і натисни [k]Ctrl+G[/k] (**Групувати елементи**).' },
		],
	},
	{
		id: 'inf6-10-debian',
		passport: 'inf6-10',
		grade: 6,
		editor: 'vector',
		title: 'Завиток Debian',
		task: [
			'Debian — одна з найстаріших версій Linux. Її логотип-завиток дозволено використовувати всім. Зразок ліворуч, малюй праворуч від нього.',
			'Обери [red]малиновий[/red] колір: з [k]Shift[/k] клацни його в палітрі (колір лінії) або **Піпеткою** зі [k]Shift[/k] по зразку. Товщину лінії постав 8 або більше.',
			'Намалюй завиток-спіраль інструментом **Олівець** (від руки) або **Перо** (тягни мишу, щоб вийшли криві). Завиток має бути не менший за 100 пікселів.',
			'Під завитком напиши **debian** (**Текст**) тим самим кольором.',
			'Виділи все ([k]Ctrl+A[/k]), натисни **Вирівняти по центру** і згрупуй ([k]Ctrl+G[/k]).',
			'Логотип Debian © Software in the Public Interest, Inc., ліцензія Debian Open Use Logo License. Малюнок не означає схвалення проєктом Debian.',
		],
		manifest: { tools: ALL_VECTOR_TOOLS },
		start: { width: W, height: H, svg: with_sample('Debian', DEBIAN_SAMPLE) },
		checks: [
			{ type: 'layers', match: { type: 'path', paint: ['red', 'pink'], min_size: 100 }, text: 'Є [red]малиновий[/red] завиток', hint: 'Намалюй спіраль **Олівцем** (від руки) або **Пером**. Колір лінії — [red]червоний[/red] або малиновий, і завиток не менший за 100 пікселів завширшки й заввишки.' },
			{ type: 'layers', match: { type: 'text', text: 'debian' }, text: 'Є напис «debian»', hint: 'Вибери **Текст**, клацни під завитком і набери **debian**.' },
			{ type: 'layers', match: { type: 'text', text: 'debian', paint: ['red', 'pink'] }, text: 'Напис того ж кольору', hint: 'Вибери напис і клацни [red]малиновий[/red] у палітрі.' },
			{ type: 'above', match: { type: 'path', min_size: 100 }, over: { type: 'text', text: 'debian' }, tolerance: 10, text: 'Завиток над написом', hint: 'Перетягни напис під завиток.' },
			{ type: 'aligned', match: { type: ['path', 'text'], min_size: 25 }, edge: 'center_x', min: 2, tolerance: 6, text: 'Завиток і напис по центру', hint: 'Виділи завиток і напис разом і натисни **Вирівняти по центру**.' },
			{ type: 'group', members: {}, min: 2, text: 'Логотип — одна група', hint: 'Виділи все ([k]Ctrl+A[/k]) і натисни [k]Ctrl+G[/k].' },
		],
	},
	{
		id: 'free-vector',
		passport: '',
		grade: 0,
		editor: 'vector',
		title: 'Вільне векторне малювання',
		task: [
			'Усі векторні інструменти відкриті: фігури, зірки, перо, текст, бібліотека фігур, групи і вирівнювання.',
			'Спробуй зробити логотип чогось справжнього: шкільного гуртка, команди чи улюбленої кав\'ярні.',
			'Малюнок зберігається в цьому браузері сам. **Зберегти** вгорі завантажує його як SVG або PNG.',
		],
		manifest: { tools: ALL_VECTOR_TOOLS },
		start: { width: W, height: H, svg: blank('Малюнок') },
		checks: [],
		free: true,
	},
];
