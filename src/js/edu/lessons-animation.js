/**
 * EduProstir: exercises of grade 7 (Інформатика, розділ «Комп’ютерна анімація»), about Taras and Myroslava who make
 * animations for the school site, the class blog and the class album. Every lesson has «Монтажний стіл»
 * (timeline.js): `animation.background` names the layers under every frame, the other layers are the frames.
 *
 * inf7-20: frames drawn one by one, the order and the delay of a GIF, key frames and in-between frames.
 * inf7-21: the tools of Krita in a simpler form: «Кадр-копія», the onion skin, the frame rate, the GIF file.
 * inf7-22: a transition of two pictures (one of the kinds of morphing in FotoMorph).
 */

const W = 800;
const H = 500;

/** What every lesson opens: the move tool and the export of the picture (GIF). */
const MANIFEST = { tools: ['select'], commands: ['file/save.export'], hidden: ['effects/*', 'image/*', 'layer/*', 'tools/*'] };

const SKY = '#bfe3ff';
const GRASS = '#86d06f';

/** A sky, hills and grass, as one raster layer under every frame. */
const meadow = (ctx, w, h) => {
	ctx.fillStyle = SKY;
	ctx.fillRect(0, 0, w, h);
	ctx.fillStyle = '#a7d98f';
	ctx.beginPath();
	ctx.ellipse(w * 0.2, h * 0.78, w * 0.35, h * 0.2, 0, 0, Math.PI * 2);
	ctx.ellipse(w * 0.75, h * 0.8, w * 0.4, h * 0.22, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = GRASS;
	ctx.fillRect(0, h * 0.82, w, h * 0.18);
};

/** A school with windows and a door, standing on the grass. */
const school = (ctx, w, h, night) => {
	const x = w * 0.5 - 150, y = h * 0.82 - 170;
	ctx.fillStyle = night ? '#7c4a3a' : '#e57373';
	ctx.fillRect(x, y, 300, 170);
	ctx.fillStyle = night ? '#3f2a24' : '#8d4a3c';
	ctx.beginPath();
	ctx.moveTo(x - 20, y);
	ctx.lineTo(x + 150, y - 70);
	ctx.lineTo(x + 320, y);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = night ? '#fde68a' : '#dbeafe';
	for (const wx of [20, 90, 190, 260]) ctx.fillRect(x + wx, y + 35, 30, 40);
	ctx.fillStyle = night ? '#1f2937' : '#5b3a29';
	ctx.fillRect(x + 130, y + 95, 40, 75);
};

/** Background of the banner: the meadow and the school. */
const banner = (ctx, w, h) => {
	meadow(ctx, w, h);
	school(ctx, w, h, false);
};

/** Two key frames of the transition: the school by day and by night. */
const day = (ctx, w, h) => {
	const sky = ctx.createLinearGradient(0, 0, 0, h);
	sky.addColorStop(0, '#7dd3fc');
	sky.addColorStop(1, '#e0f2fe');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, w, h);
	ctx.fillStyle = '#facc15';
	ctx.beginPath();
	ctx.arc(w * 0.82, h * 0.2, 48, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = GRASS;
	ctx.fillRect(0, h * 0.82, w, h * 0.18);
	school(ctx, w, h, false);
};

const night = (ctx, w, h) => {
	const sky = ctx.createLinearGradient(0, 0, 0, h);
	sky.addColorStop(0, '#0f172a');
	sky.addColorStop(1, '#312e81');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, w, h);
	ctx.fillStyle = '#f8fafc';
	for (const [sx, sy] of [[80, 60], [190, 120], [300, 50], [420, 100], [520, 40], [640, 150], [720, 70]]) ctx.fillRect(sx, sy, 3, 3);
	ctx.fillStyle = '#e5e7eb';
	ctx.beginPath();
	ctx.arc(w * 0.18, h * 0.2, 40, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#0f172a';
	ctx.beginPath();
	ctx.arc(w * 0.18 + 18, h * 0.2 - 10, 36, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#166534';
	ctx.fillRect(0, h * 0.82, w, h * 0.18);
	school(ctx, w, h, true);
};

const background = (draw) => ({ kind: 'image', name: 'Тло', locked: true, draw });
const sun = (name, y) => ({ kind: 'shape', type: 'ellipse', name, x: 90, y, w: 90, h: 90, fill: '#facc15', stroke: '#f97316', stroke_size: 4 });

const SAVE_GIF = '**Файл** → **Експортувати як зображення…**, тип **GIF**, натисни **OK**.';

export const animation_lessons = [
	{
		id: 'inf7-20-ball-drop',
		passport: 'inf7-20',
		grade: 7,
		title: 'М’ячик падає',
		file: 'miachyk',
		task: [
			'Мирослава малює мультфільм у блокноті: на кожній сторінці м’ячик трохи нижче. Зроби так само на комп’ютері.',
			'Унизу — **монтажний стіл**. Зараз на ньому один кадр: м’ячик угорі.',
			'Натисни **⧉ Кадр-копія**. З’явиться новий кадр — копія попереднього. Інструментом **Переміщення** ([k]V[/k]) перетягни м’ячик трохи нижче.',
			'Повтори, щоб кадрів було щонайменше 5 і в кожному м’ячик був нижче, ніж у попередньому.',
			'Натисни **▶ Переглянути**: кадри змінюються швидко, і м’ячик ніби падає.',
		],
		manifest: MANIFEST,
		animation: { background: ['Тло'], fps: 5, onion: true },
		start: { width: W, height: H, layers: [
			background(meadow),
			{ kind: 'shape', type: 'ellipse', name: 'Кадр 1', x: 360, y: 30, w: 80, h: 80, fill: '#ef4444', stroke: '#991b1b', stroke_size: 3 },
		] },
		checks: [
			{ type: 'frames', min: 5, text: 'На монтажному столі щонайменше 5 кадрів', hint: 'Натисни **⧉ Кадр-копія** під малюнком, щоб додати кадр.' },
			{ type: 'frames_path', measure: 'y', direction: 1, min_step: 15, min: 5, text: 'У кожному кадрі м’ячик нижче, ніж у попередньому', hint: 'Вибери кадр на монтажному столі й перетягни м’ячик нижче ([k]V[/k]). Порядок кадрів змінюють кнопки **◀ Раніше** і **Пізніше ▶**.' },
			{ type: 'used', kind: 'animation', name: 'play', text: 'Анімацію переглянуто', hint: 'Натисни **▶ Переглянути** на монтажному столі.' },
		],
	},
	{
		id: 'inf7-20-banner',
		passport: 'inf7-20',
		grade: 7,
		title: 'Банер для сайту',
		file: 'baner',
		task: [
			'Мирослава намалювала 4 кадри банера для сайту школи: сонце сходить над школою. Але кадри переплуталися.',
			'Вибирай кадри на монтажному столі й переставляй їх кнопками **◀ Раніше** і **Пізніше ▶**, щоб сонце піднімалося з кадру в кадр. Перевір кнопкою **▶ Переглянути**.',
			'Збережи банер як GIF: **Файл** → **Експортувати як зображення…**, тип **GIF**. **Затримка кадру** — **200** мс, **Скільки разів показати** — **0**, тобто без кінця.',
			'Дай відповідь на запитання нижче.',
		],
		manifest: MANIFEST,
		animation: { background: ['Тло'], fps: 5, onion: false },
		start: { width: W, height: H, layers: [background(banner), sun('Кадр 1', 240), sun('Кадр 2', 300), sun('Кадр 3', 120), sun('Кадр 4', 180)] },
		questions: [
			{ id: 'why', text: 'Чому для банера на сайті обрали GIF, а не відео?', options: ['GIF браузер показує сам, а файл менший за відео', 'У GIF кращий звук', 'GIF відкривається тільки в Paint'] },
		],
		checks: [
			{ type: 'frames_path', measure: 'y', direction: -1, min_step: 20, min: 4, text: 'Сонце піднімається з кадру в кадр', hint: 'Найнижче сонце має бути в першому кадрі. Вибери кадр і натискай **◀ Раніше** або **Пізніше ▶**.' },
			{ type: 'gif', min_frames: 4, text: 'Банер збережено у форматі GIF', hint: SAVE_GIF },
			{ type: 'gif', delay: [180, 220], text: 'Затримка кадру — 200 мс', hint: 'У вікні збереження GIF у полі **Затримка кадру, мс** постав **200**.' },
			{ type: 'gif', repeat: 0, text: 'Банер повторюється без кінця', hint: 'У вікні збереження GIF у полі **Скільки разів показати** постав **0**.' },
			{ type: 'answer', question: 'why', correct: 0, text: 'Відповідь про GIF правильна', hint: 'Згадай: GIF показує будь-який браузер без програвача, а сторінка з ним швидко відкривається.' },
		],
	},
	{
		id: 'inf7-20-keyframes',
		passport: 'inf7-20',
		grade: 7,
		title: 'Ключові кадри',
		file: 'kliuchovi-kadry',
		task: [
			'Тарас робить векторну анімацію: він задає лише початок і кінець руху, а кадри між ними обчислює програма.',
			'На монтажному столі два **ключові кадри**: маленький синій квадрат ліворуч і великий помаранчевий праворуч.',
			'Вибери **кадр 1**, у полі **Проміжних** постав **4** і натисни **Проміжні кадри**.',
			'Переглянь анімацію: квадрат рухається, росте й змінює колір. Дай відповідь на запитання.',
		],
		manifest: MANIFEST,
		animation: { background: ['Тло'], fps: 5, onion: true, tween: true },
		start: { width: W, height: H, layers: [
			{ kind: 'fill', name: 'Тло', color: '#f8fafc', locked: true },
			{ kind: 'shape', type: 'rectangle', name: 'Кадр 1', x: 60, y: 220, w: 60, h: 60, fill: '#3b82f6', stroke: null },
			{ kind: 'shape', type: 'rectangle', name: 'Кадр 2', x: 560, y: 160, w: 180, h: 180, fill: '#f97316', stroke: null },
		] },
		questions: [
			{ id: 'keys', text: 'Скільки кадрів задала людина, а скільки обчислила програма?', options: ['Людина — 2 ключові, програма — 4 проміжні', 'Людина — усі 6, програма — жодного', 'Людина — 4, програма — 2 ключові'] },
		],
		checks: [
			{ type: 'frames', min: 6, max: 6, text: 'Разом 6 кадрів: 2 ключові й 4 проміжні', hint: 'Вибери кадр 1, у полі **Проміжних** постав **4** і натисни **Проміжні кадри**. Зайві кадри прибере **Скасувати**.' },
			{ type: 'keyframes', first: 'Кадр 1', last: 'Кадр 2', min_between: 1, text: 'Ключові кадри лишилися першим і останнім', hint: 'Синій квадрат — перший кадр, помаранчевий — останній. Переставити кадр можна кнопками **◀ Раніше** і **Пізніше ▶**.' },
			{ type: 'used', kind: 'animation', name: 'tween', text: 'Проміжні кадри побудувала програма', hint: 'Натисни **Проміжні кадри** на монтажному столі.' },
			{ type: 'answer', question: 'keys', correct: 0, text: 'Відповідь про ключові кадри правильна', hint: 'Ключові кадри задає людина. Кадри між ними будує програма.' },
		],
	},
	{
		id: 'inf7-21-ball-roll',
		passport: 'inf7-21',
		grade: 7,
		title: 'М’ячик котиться рівно',
		file: 'miachyk-kotytsia',
		task: [
			'Мирослава робить анімацію для блогу класу: м’ячик котиться по траві. Рух має бути рівним, без ривків.',
			'Натисни **Калька**. Тепер попередній кадр видно червоним, а наступний — зеленим, як воскову кальку в Krita.',
			'Роби **⧉ Кадр-копія** і зсувай м’ячик праворуч щоразу на однакову відстань. Калька показує, де м’ячик був у попередньому кадрі. Точно зсунути допоможе клавіша [k]→[/k]: одне натискання — 10 пікселів.',
			'Зроби щонайменше 6 кадрів. Постав **Частота: 8** кадрів/с і переглянь анімацію.',
		],
		manifest: MANIFEST,
		animation: { background: ['Тло'], fps: 5, onion: true },
		start: { width: W, height: H, layers: [
			background(meadow),
			{ kind: 'shape', type: 'ellipse', name: 'Кадр 1', x: 30, y: 340, w: 70, h: 70, fill: '#f59e0b', stroke: '#92400e', stroke_size: 3 },
		] },
		checks: [
			{ type: 'frames', min: 6, text: 'На монтажному столі щонайменше 6 кадрів', hint: 'Натисни **⧉ Кадр-копія**, щоб додати кадр.' },
			{ type: 'frames_path', measure: 'x', direction: 1, min_step: 20, even: 15, min: 6, text: 'М’ячик котиться праворуч рівними кроками', hint: 'У кожному кадрі м’ячик правіше, ніж у попередньому, і кроки однакові. Увімкни **Калька** й порівняй відстані.' },
			{ type: 'used', kind: 'animation', name: 'onion', text: 'Калька увімкнена', hint: 'Натисни **Калька** на монтажному столі.' },
			{ type: 'fps', value: 8, text: 'Частота — 8 кадрів за секунду', hint: 'У полі **Частота** на монтажному столі постав **8**.' },
		],
	},
	{
		id: 'inf7-21-balloon',
		passport: 'inf7-21',
		grade: 7,
		title: 'Повітряна кулька',
		file: 'kulka',
		task: [
			'Тарас хоче анімацію: повітряна кулька відлітає в небо. Що далі кулька, то менша вона здається.',
			'Роби **⧉ Кадр-копія**, піднімай кульку вище й трохи зменшуй її: тягни за кутовий маркер рамки ([k]V[/k]).',
			'Зроби щонайменше 5 кадрів і переглянь анімацію.',
			'Збережи анімацію як GIF: ' + SAVE_GIF,
		],
		manifest: MANIFEST,
		animation: { background: ['Тло'], fps: 5, onion: true },
		start: { width: W, height: H, layers: [
			background(meadow),
			{ kind: 'shape', type: 'ellipse', name: 'Кадр 1', x: 350, y: 280, w: 100, h: 120, fill: '#e11d48', stroke: '#881337', stroke_size: 3 },
		] },
		checks: [
			{ type: 'frames', min: 5, text: 'На монтажному столі щонайменше 5 кадрів', hint: 'Натисни **⧉ Кадр-копія**, щоб додати кадр.' },
			{ type: 'frames_path', measure: 'y', direction: -1, min_step: 15, min: 5, text: 'Кулька з кожним кадром вища', hint: 'Вибери кадр і перетягни кульку вгору ([k]V[/k]).' },
			{ type: 'frames_path', measure: 'size', direction: -1, min_step: 3, min: 5, text: 'Кулька з кожним кадром менша', hint: 'Вибери кадр і потягни кутовий маркер рамки кульки всередину.' },
			{ type: 'gif', min_frames: 5, text: 'Анімацію збережено у форматі GIF', hint: SAVE_GIF },
		],
	},
	{
		id: 'inf7-22-day-night',
		passport: 'inf7-22',
		grade: 7,
		title: 'День стає ніччю',
		file: 'den-i-nich',
		task: [
			'Для альбому класу Мирослава хоче, щоб денне зображення школи плавно перетворилося на нічне.',
			'На монтажному столі два ключові кадри: день і ніч. Вибери **кадр 1**, у полі **Проміжних** постав **5** і натисни **Проміжні кадри**.',
			'Програма змішає два зображення — так працює перехід **Transition** у FotoMorph. Переглянь анімацію.',
			'Збережи анімацію як GIF і дай відповідь на запитання.',
		],
		manifest: MANIFEST,
		animation: { background: [], fps: 5, onion: false, tween: true },
		start: { width: W, height: H, layers: [
			{ kind: 'image', name: 'Кадр 1', draw: day },
			{ kind: 'image', name: 'Кадр 2', draw: night },
		] },
		questions: [
			{ id: 'points', text: 'У справжньому морфінгу обличчя на фото може «розпливтися». Що допомагає цього уникнути?', options: ['Поставити точки на однакових місцях обох фото', 'Взяти фото різного розміру й ракурсу', 'Зберегти анімацію у форматі JPG'] },
		],
		checks: [
			{ type: 'keyframes', first: 'Кадр 1', last: 'Кадр 2', min_between: 3, text: 'Між днем і ніччю щонайменше 3 проміжні кадри', hint: 'Вибери кадр 1 (день), постав **Проміжних: 5** і натисни **Проміжні кадри**.' },
			{ type: 'used', kind: 'animation', name: 'tween', text: 'Проміжні кадри побудувала програма', hint: 'Натисни **Проміжні кадри** на монтажному столі.' },
			{ type: 'gif', min_frames: 5, text: 'Анімацію збережено у форматі GIF', hint: SAVE_GIF },
			{ type: 'answer', question: 'points', correct: 0, text: 'Відповідь про морфінг правильна', hint: 'Програма не знає, де на фото очі й ніс. Їй показують схожі місця точками на обох фото.' },
		],
	},
];
