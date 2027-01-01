// End-to-end run of every lesson in a real browser: `npm run build && npm run e2e`.
// Needs Playwright with Chromium (`npm i --no-save playwright && npx playwright install chromium`).
// Each lesson: the start is not solved, the student's steps are done with the mouse and keys, the check passes.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer((req, res) => {
	const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
	if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
	const target = fs.statSync(file).isDirectory() ? path.join(file, 'index.html') : file;
	res.writeHead(200, { 'content-type': types[path.extname(target)] ?? 'application/octet-stream' });
	fs.createReadStream(target).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
let current = '';
page.on('pageerror', (e) => errors.push(current + ': ' + e.message));

const open = async (id) => {
	await page.goto(`${base}?lesson=${id}`);
	await page.waitForFunction(() => window.EduGraphics !== undefined);
	await page.waitForTimeout(300);
};
const results = () => page.evaluate(async () => (await window.EduGraphics.check()).map((r) => r.ok));
const solved = async () => (await results()).every(Boolean);
/** Canvas point (in picture pixels) → screen point. */
const at = async (x, y) => {
	const box = await page.locator('#canvas_minipaint').boundingBox();
	const zoom = await page.evaluate(() => window.AppConfig.ZOOM);
	return [box.x + x * zoom, box.y + y * zoom];
};
const drag = async (from, to) => {
	await page.mouse.move(...from);
	await page.mouse.down();
	await page.mouse.move(...to, { steps: 12 });
	await page.mouse.up();
	await page.waitForTimeout(200);
};
const tool = () => page.evaluate(() => window.AppConfig.TOOL.name);
/** Sets options of the active tool, as the student does in the options bar. */
const options = (values) => page.evaluate((v) => Object.assign(window.AppConfig.TOOL.attributes, v), values);
/** Changes the active layer the way the «Властивості шару» panel does. */
const layer_params = (values) => page.evaluate((v) => window.State.do_action(new (window.EduGraphics.actions.Update_layer_action)(window.AppConfig.layer.id, v)), values);
const pick_shape = async (key) => {
	await page.keyboard.press('u');
	await page.click(`canvas[data-key="${key}"]`);
	await page.waitForTimeout(200);
};
const lessons = {};
const lesson = (id, fn) => { lessons[id] = fn; };

/** Picks an option of a question on the task card, as the student does. */
const choose = async (question, option) => {
	await page.locator(`.edu-question[data-question="${question}"] input[value="${option}"]`).check();
};

lesson('inf6-08-pixels', async () => {
	await page.mouse.move(...(await at(200, 250)));
	for (let i = 0; i < 12 && (await page.evaluate(() => window.AppConfig.ZOOM)) < 8; i++) await page.keyboard.press('Control+Equal');
	assert.ok((await page.evaluate(() => window.AppConfig.ZOOM)) >= 8, 'Ctrl+= zooms in');
	await page.keyboard.press('Control+Digit0');
	await choose('photo', 1);
	await choose('logo', 1);
	await choose('kind', 0);
});

lesson('inf6-08-formats', async () => {
	await choose('logo', 1);
	await choose('photo', 0);
	await choose('svg', 1);
	await choose('layers', 2);
});

lesson('inf6-09-new-poster', async () => {
	await page.keyboard.press('Control+n');
	await page.fill('#pop_data_width', '800');
	await page.fill('#pop_data_height', '600');
	await page.click('[data-id="popup_ok"]');
	await page.waitForTimeout(300);
	assert.equal(await tool(), 'fill');
	await page.evaluate(() => { window.AppConfig.COLOR = '#facc15'; });
	await page.mouse.click(...(await at(400, 300)));
});

lesson('inf6-09-house-fill', async () => {
	assert.equal(await tool(), 'fill');
	// miniPaint takes the place of a click from the last mouse move: move first, as a hand does.
	await page.evaluate(() => { window.AppConfig.COLOR = '#facc15'; });
	await page.mouse.move(...(await at(410, 265)));
	await page.mouse.click(...(await at(415, 270)));
	await page.evaluate(() => { window.AppConfig.COLOR = '#ef4444'; });
	await page.mouse.move(...(await at(395, 175)));
	await page.mouse.click(...(await at(400, 180)));
});

lesson('inf6-09-grass-brush', async () => {
	assert.equal(await tool(), 'brush');
	await page.evaluate(() => { window.AppConfig.COLOR = '#16a34a'; });
	for (let i = 0; i < 8; i++) await page.keyboard.press(']');
	for (let y = 405; y < 500; y += 10) await drag(await at(0, y), await at(800, y));
});

lesson('inf6-09-flowerbed', async () => {
	await pick_shape('ellipse');
	await options({ border_color: '#dc2626', fill_color: '#16a34a', border_size: 6 });
	await drag(await at(250, 380), await at(550, 470));
});

lesson('inf6-09-sun-corner', async () => {
	await drag(await at(115, 385), await at(690, 90));
});

lesson('inf6-09-export-web', async () => {
	await page.click('#main_menu_0_0');
	await page.click('text=Експортувати як зображення');
	const download = page.waitForEvent('download');
	await page.click('[data-id="popup_ok"]');
	assert.match((await download).suggestedFilename(), /^afisha\.png$/);
});

lesson('inf6-10-star', async () => {
	await pick_shape('star');
	await options({ fill_color: '#facc15', border_color: '#f97316', corners: 5 });
	await drag(await at(300, 100), await at(500, 300));
});

lesson('inf6-10-recolor', async () => {
	await page.mouse.click(...(await at(410, 240)));
	assert.equal(await page.evaluate(() => window.AppConfig.layer.name), 'Зірка');
	const params = await page.evaluate(() => ({ ...window.AppConfig.layer.params, fill_color: '#dc2626' }));
	await layer_params({ params });
});

lesson('inf6-10-sunset', async () => {
	assert.equal(await tool(), 'gradient');
	await options({ color_1: '#f59e0b', color_2: '#4338ca' });
	await drag(await at(400, 480), await at(400, 20));
	await page.keyboard.press('Control+BracketLeft');
});

lesson('inf6-10-rainbow', async () => {
	await pick_shape('bezier_curve');
	await page.evaluate(() => { window.AppConfig.COLOR = '#dc2626'; });
	await options({ size: 10 });
	await drag(await at(120, 380), await at(120, 130));
	await drag(await at(680, 380), await at(680, 130));
});

lesson('inf6-11-sun-behind', async () => {
	await page.mouse.click(...(await at(560, 140)));
	assert.equal(await page.evaluate(() => window.AppConfig.layer.name), 'Сонце');
	await page.keyboard.press('Control+BracketLeft');
});

lesson('inf6-11-flowers-row', async () => {
	const xs = [100, 220, 340, 460, 580];
	for (let i = 0; i < 5; i++) {
		await page.evaluate((name) => { window.AppConfig.layer = window.AppConfig.layers.find((l) => l.name === name); }, `Квітка ${i + 1}`);
		await layer_params({ x: xs[i], y: 250 });
	}
});

lesson('inf6-11-title', async () => {
	await page.keyboard.press('t');
	await options({ stroke: '#1f2937', stroke_size: 2, size: 48 });
	await page.mouse.click(...(await at(220, 120)));
	await page.keyboard.type('Ярмарок добра');
	await page.keyboard.press('Escape');
	await page.waitForTimeout(200);
});

// ── Vector mode (vector.html, SVG-Edit) ─────────────────────────────
// open() goes to index.html: a vector lesson must move to vector.html by itself.

/** Drawing point (in units of the drawing) → screen point. */
const vat = async (x, y) => {
	const box = await page.locator('#svgcontent').boundingBox();
	const zoom = await page.evaluate(() => window.EduGraphics.editor.svgCanvas.getZoom());
	return [box.x + x * zoom, box.y + y * zoom];
};
const vlayers = () => page.evaluate(() => window.EduGraphics.snapshot().layers);

lesson('inf6-10-ball', async () => {
	assert.ok(page.url().includes('vector.html'), 'a vector lesson opens in the vector editor');
	await page.mouse.click(...(await vat(400, 300)));
	await page.click('#fill_color');
	await page.locator('#fill_color .jGraduate_tab_radgrad').click();
	const stops = page.locator('#fill_color path[data-stop]');
	const picker = page.locator('#fill_color [id$="_jGraduate_stopPicker"]');
	for (const [i, color] of [[0, '#ffffffff'], [1, '#ff0000ff']]) {
		const b = await stops.nth(i).boundingBox();
		await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
		await picker.locator(`.QuickColor[title="${color}"]`).click();
		await picker.locator('input[type=button]').first().click();
		await page.waitForTimeout(200);
	}
	await page.locator('#fill_color .jGraduate_OkCancel input').first().click();
});

lesson('inf6-10-drop', async () => {
	const zoom = await page.evaluate(() => window.EduGraphics.editor.svgCanvas.getZoom());
	const svg = await page.locator('#svgcontent').boundingBox();
	await page.mouse.dblclick(...(await vat(400, 250)));
	for (const [x, y, grips, dx, dy] of [[280, 340, 'ctrlpointgrip_2', 0, 90], [520, 340, 'ctrlpointgrip_1', 60, 0]]) {
		await page.mouse.click(...(await vat(x, y)));
		await page.locator('#seg_type select').selectOption('6');
		await page.waitForTimeout(200);
		const points = await page.evaluate((prefix) => [...document.querySelectorAll(`circle[id^="${prefix}"]`)]
			.filter((g) => g.getAttribute('display') !== 'none').map((g) => [Number(g.getAttribute('cx')), Number(g.getAttribute('cy'))]), grips);
		for (const [gx, gy] of points) await drag([svg.x + gx, svg.y + gy], [svg.x + gx + dx * zoom, svg.y + gy + dy * zoom]);
	}
});

lesson('inf6-11-snowman', async () => {
	await page.keyboard.press('Control+a');
	await page.click('#tool_align_center');
	await page.keyboard.press('Control+g');
	const group = (await vlayers()).find((l) => l.type === 'group');
	assert.ok(group, 'Ctrl+G makes a group');
	const from = await vat(group.x + group.width / 2, group.y + group.height / 2);
	await drag(from, await vat(group.x + group.width / 2 + 400, group.y + group.height / 2));
});

lesson('inf6-11-fence', async () => {
	await page.keyboard.press('Control+a');
	await page.click('#tool_align_bottom');
	await page.click('#tool_align_distrib_horiz');
});

// ── Animation (grade 7): «Монтажний стіл» ──────────────────────────

const strip = async (cmd) => {
	await page.click(`.edu-tl-bar [data-cmd="${cmd}"]`);
	await page.waitForTimeout(250);
};
const frame_ids = () => page.evaluate(() => [...document.querySelectorAll('.edu-tl-frames [data-frame]')].map((b) => Number(b.dataset.frame)));
const pick_frame = async (name) => {
	const id = await page.evaluate((n) => window.AppConfig.layers.find((l) => l.name === n).id, name);
	await page.click(`.edu-tl-frames [data-frame="${id}"]`);
	await page.waitForTimeout(200);
};
const set_field = async (selector, value) => {
	await page.fill(selector, String(value));
	await page.locator(selector).dispatchEvent('change');
};
/** «Файл» → «Експортувати як зображення…» as GIF; waits for the file. */
const export_gif = async (delay) => {
	await page.click('#main_menu_0_0');
	await page.click('text=Експортувати як зображення');
	assert.match(await page.locator('input[name="type"]:checked').inputValue(), /^GIF/, 'GIF is offered first in an animation lesson');
	if (delay !== undefined) await page.fill('#pop_data_delay', String(delay));
	const download = page.waitForEvent('download');
	await page.click('[data-id="popup_ok"]');
	assert.match((await download).suggestedFilename(), /\.gif$/);
};

lesson('inf7-20-ball-drop', async () => {
	for (let i = 1; i <= 4; i++) {
		await strip('copy');
		await drag(await at(400, 70 + 60 * (i - 1)), await at(400, 70 + 60 * i));
	}
	assert.equal((await frame_ids()).length, 5);
	await strip('play');
	await page.waitForTimeout(500);
	await strip('play');
});

lesson('inf7-20-banner', async () => {
	await pick_frame('Кадр 2');
	await strip('earlier');
	await pick_frame('Кадр 4');
	await strip('earlier');
	await export_gif(200);
	await choose('why', 0);
});

lesson('inf7-20-keyframes', async () => {
	await pick_frame('Кадр 1');
	await set_field('.edu-tl-tween', 4);
	await strip('tween');
	assert.equal((await frame_ids()).length, 6);
	await choose('keys', 0);
});

lesson('inf7-21-ball-roll', async () => {
	await strip('onion');
	await page.mouse.move(...(await at(400, 100)));
	for (let i = 1; i <= 5; i++) {
		await strip('copy');
		for (let k = 0; k < 10; k++) await page.keyboard.press('ArrowRight');
	}
	await set_field('.edu-tl-fps', 8);
});

lesson('inf7-21-balloon', async () => {
	for (let i = 1; i <= 4; i++) {
		await strip('copy');
		const l = await page.evaluate(() => ({ ...window.AppConfig.layer, link: null }));
		await drag(await at(l.x + l.width / 2, l.y + l.height / 2), await at(l.x + l.width / 2, l.y + l.height / 2 - 50));
		// The corner marker stands a few pixels outside the box.
		const [hx, hy] = await at(l.x + l.width, l.y + l.height - 50);
		await drag([hx + 5, hy + 5], [hx - 14, hy - 16]);
	}
	await export_gif();
});

lesson('inf7-22-day-night', async () => {
	await pick_frame('Кадр 1');
	await set_field('.edu-tl-tween', 5);
	await strip('tween');
	assert.equal((await frame_ids()).length, 7);
	await export_gif();
	await choose('points', 0);
});

// ── Run ─────────────────────────────────────────────────────────────
let failed = 0;
for (const [id, steps] of Object.entries(lessons).filter(([id]) => !process.env.ONLY || process.env.ONLY.split(",").includes(id))) {
	current = id;
	try {
		await open(id);
		assert.equal(await solved(), false, 'the start must not be solved');
		await steps();
		await page.waitForTimeout(300);
		const r = await results();
		assert.ok(r.every(Boolean), 'checks: ' + JSON.stringify(r));
		console.log('ok  ', id);
	} catch (e) {
		failed++;
		console.log('FAIL', id, e.message.split('\n')[0]);
		await page.screenshot({ path: path.join(root, `test/e2e-${id}.png`) });
	}
}

// Closed tools, menu items and keys do nothing.
current = 'closed tools';
try {
	await open('inf6-09-flowerbed');
	await page.mouse.click(...(await at(400, 50)));
	await page.keyboard.press('b');
	assert.equal(await tool(), 'select', 'B does not open a closed brush');
	await page.click('#tools_container #brush');
	assert.equal(await tool(), 'select', 'a grey tool does not open');
	assert.ok(await page.evaluate(() => document.querySelector('#tools_container #brush').classList.contains('edu-later')));
	assert.equal(await page.locator('#tools_container #media').count(), 0, 'internet search is not shown');
	const layers = await page.evaluate(() => window.AppConfig.layers.length);
	await page.keyboard.press('Control+j');
	await page.keyboard.press('n');
	assert.equal(await page.evaluate(() => window.AppConfig.layers.length), layers, 'closed Ctrl+J and the old N key add no layer');
	const menus = await page.evaluate(() => [...document.querySelectorAll('#main_menu [role=menubar] > li')].map((li) => li.innerText.trim()));
	assert.ok(!menus.includes('Фільтр'), 'a hidden menu is not shown: ' + menus);
	await page.click('#main_menu_0_3');
	await page.click('text=Дублювати шар');
	assert.equal(await page.evaluate(() => window.AppConfig.layers.length), layers, 'a grey menu item does nothing');
	await page.keyboard.press('u');
	const shapes = await page.evaluate(() => [...document.querySelectorAll('.preview-item-title')].map((n) => n.innerText).sort());
	assert.deepEqual(shapes, ['Еліпс', 'Прямокутник']);
	console.log('ok   closed tools, menu and keys');
} catch (e) {
	failed++;
	console.log('FAIL closed tools', e.message.split('\n')[0]);
}

// The vector editor shows only the tools of the lesson; the keys of hidden tools do nothing.
current = 'vector closed tools';
try {
	await open('inf6-11-snowman');
	assert.equal(await page.locator('#tools_rect').isVisible(), false, 'no rectangle tool in this lesson');
	assert.equal(await page.locator('#main_button').isVisible(), false, 'no file menu');
	await page.keyboard.press('r');
	assert.equal(await page.evaluate(() => window.EduGraphics.editor.svgCanvas.getMode()), 'select', 'R does not open a hidden tool');
	await page.goto(`${base}vector.html?lesson=inf6-09-flowerbed`);
	await page.waitForFunction(() => window.EduGraphics !== undefined);
	assert.ok(!page.url().includes('vector.html'), 'a raster lesson goes back to the raster editor');
	console.log('ok   vector closed tools and the way between the editors');
} catch (e) {
	failed++;
	console.log('FAIL vector closed tools', e.message.split('\n')[0]);
}

if (errors.length > 0) console.log('page errors:', errors);
await browser.close();
server.close();
process.exit(failed > 0 || errors.length > 0 ? 1 : 0);
