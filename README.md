<h1 align="center">edu-graphics</h1>

<p align="center">
  <b>A photo-editor trainer for computer science lessons: layers, brushes, fill, shapes, text and self-checking tasks.</b><br>
  Built on <a href="https://github.com/viliusle/miniPaint">miniPaint</a> (MIT). Made for grades 6 and 7 of the Ukrainian school curriculum.
</p>

<p align="center">
  <a href="https://github.com/zavada123/edu-graphics/actions/workflows/pages.yml"><img alt="Build and deploy" src="https://github.com/zavada123/edu-graphics/actions/workflows/pages.yml/badge.svg?branch=main"></a>
  <a href="https://zavada123.github.io/edu-graphics/"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-2ea44f?logo=githubpages&logoColor=white"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES6-f7df1e?logo=javascript&logoColor=black">
</p>

<p align="center">
  <a href="https://zavada123.github.io/edu-graphics/"><b>Live demo</b></a> ·
  <a href="https://eduprostir.com/graphics"><b>On EduProstir</b></a> ·
  <a href="#lessons">Lessons</a> ·
  <a href="#vector-mode">Vector mode</a> ·
  <a href="#lesson-manifest">Lesson manifest</a> ·
  <a href="#embedding">Embedding</a> ·
  <a href="#development">Development</a>
</p>

<p align="center">
  <a href="https://zavada123.github.io/edu-graphics/"><img src="docs/screenshot.png" alt="edu-graphics: a house to colour with the paint bucket, the task card on the right" width="800"></a>
</p>

## Why

Students should learn the tools they will meet in real photo editors: layers, the move tool, selections, the brush, the paint bucket, shapes with an outline and a fill, text layers, export to PNG or JPG. A real editor is hard to check and shows everything at once. `edu-graphics` is a full raster editor with layers where each lesson opens only the tools of its topic and checks the result itself.

The student-facing interface is in Ukrainian. It was built for [EduProstir](https://eduprostir.com).

## Features

- **A full editor**: layers, move, rectangular selection, brush, pencil, eraser, magic eraser, paint bucket, gradient, 20+ shapes (rectangle, ellipse, star, polygon, Bézier curve…), text, clone stamp, crop, blur, sharpen, sponge, adjustments and filters.
- **Familiar names, menus and keys**: the menu is arranged like the menus of common photo editors (Файл, Редагування, Зображення, Шар, Виділення, Фільтр, Перегляд, Довідка) and the usual keys work: V, M, B, I, E, G, U, T, S, C, O with Shift to cycle, `[` and `]` for the brush size, Ctrl+J, Ctrl+Shift+N, Ctrl+E, Ctrl+T, Ctrl+D, Ctrl+Alt+I, Ctrl+Z / Ctrl+Shift+Z and more. Keys are matched by the physical key, so they work with the Ukrainian layout. Help → «Гарячі клавіші» lists the keys of the open lesson.
- **Closed tools stay closed**: a lesson opens some tools; the others are grey («Цей інструмент знадобиться пізніше») or not shown. The same rule guards the tool bar, the menu, the keyboard, the shape picker, drag and drop and paste. The original single-letter keys of miniPaint and internet features (image search, open URL) are off.
- **Self-checking tasks**: conditions on layers (type, fill and outline colour, gradient colours, text, order, position, alignment, spacing), on Bézier curves (length and bend), on pixels (a share of a colour in an area, where a colour spot is), on the canvas size, on the zoom, on the tools used, on the saved file format, and questions with a choice of answers on the task card. Colours are checked by family («any green»), so every correct drawing passes.
- **Full screen** from the task card. In full screen the browser lets the trainer have Ctrl+N, Ctrl+T, Ctrl+W and Ctrl+J (Keyboard Lock in Chrome and Edge); in a window the browser keeps some of them.
- **Frame animation** (grade 7): «Монтажний стіл» under the picture, see [Animation](#animation).
- **Vector mode** on [SVG-Edit](https://github.com/SVG-Edit/svgedit) (MIT) for the vector topics: groups, path nodes and curves, align and distribute, gradients on shapes. Same task card, checks and messages; see [Vector mode](#vector-mode).
- **Ukrainian interface** and a calm graphite look with the EduProstir blue accent. No logos or icons of commercial editors.

## Lessons

| Id | Passport | Task |
|---|---|---|
| `inf6-08-pixels` | inf6-08 | Zoom to 800 %: the photo turns into pixels, the vector star stays smooth |
| `inf6-08-formats` | inf6-08 | Choose formats: SVG for the logo, JPG for the photo, a layered project; a photo saved as SVG is still raster |
| `inf6-09-new-poster` | inf6-09 | New 800 × 600 document, fill it yellow |
| `inf6-09-house-fill` | inf6-09 | Colour a line drawing with the paint bucket |
| `inf6-09-grass-brush` | inf6-09 | Paint grass with the brush |
| `inf6-09-flowerbed` | inf6-09 | An ellipse with a red outline and a green fill |
| `inf6-09-sun-corner` | inf6-09 | Move the sun layer to the top-right corner |
| `inf6-09-export-web` | inf6-09 | Export the poster as PNG or JPG, not as a layered project |
| `inf6-10-star` | inf6-10 | A five-pointed star, yellow fill, orange outline |
| `inf6-10-recolor` | inf6-10 | Recolour the same star (a vector shape keeps its settings) |
| `inf6-10-sunset` | inf6-10 | A sky gradient from warm to blue, moved behind the mountain |
| `inf6-10-rainbow` | inf6-10 | A rainbow arch drawn with the Bézier curve |
| `inf6-11-sun-behind` | inf6-11 | Layer order: the sun goes behind the mountain |
| `inf6-11-flowers-row` | inf6-11 | Align five flowers and space them evenly |
| `inf6-11-title` | inf6-11 | A text with an outline above the flowers |
| `inf6-10-ball` | inf6-10 | Vector: a radial gradient makes a flat ball round |
| `inf6-10-drop` | inf6-10 | Vector: path nodes, curved segments, a drop out of a triangle |
| `inf6-11-snowman` | inf6-11 | Vector: align three balls, group them (Ctrl+G), move the group |
| `inf6-11-fence` | inf6-11 | Vector: align the bottoms and distribute five planks with buttons |
| `inf7-20-ball-drop` | inf7-20 | Animation: frame by frame, the ball falls lower in each frame; play it |
| `inf7-20-banner` | inf7-20 | Animation: put the mixed frames of a banner in order, save a GIF with a 200 ms delay that loops without end |
| `inf7-20-keyframes` | inf7-20 | Animation: two key frames, the program builds 4 in-between frames (position, size, colour) |
| `inf7-21-ball-roll` | inf7-21 | Animation: the onion skin helps to move the ball by equal steps; 8 frames per second |
| `inf7-21-balloon` | inf7-21 | Animation: a balloon flies away, higher and smaller in each frame; save a GIF |
| `inf7-22-day-night` | inf7-22 | Animation: a transition of two pictures (day → night), as Transition in FotoMorph; save a GIF |
| `free` | | Free drawing, every tool open |

Open a lesson with `?lesson=<id>`, for example [`?lesson=inf6-09-house-fill`](https://zavada123.github.io/edu-graphics/?lesson=inf6-09-house-fill). A vector lesson opened on `index.html` moves to `vector.html` by itself (and back), so one address works for every lesson.

## Animation

A lesson with `animation` in its manifest gets «Монтажний стіл», the frame strip of [`timeline.js`](src/js/edu/timeline.js), under the picture. It teaches the ideas of the textbook (Krita, ezgif, FotoMorph) in a form a browser can run:

- Every layer is a frame; the bottom layer is the first frame. Layers named in `animation.background` are drawn under every frame. The editor shows the background and the active frame only.
- «⧉ Кадр-копія» adds the next frame as a copy of this one; «◀ Раніше» and «Пізніше ▶» change the order; «✕ Видалити кадр».
- «Калька» (onion skin): the frame before is seen in red and the frame after in green, as in Krita.
- «▶ Переглянути» plays the frames; «Частота» sets the frames per second.
- «Проміжні кадри» (with `animation.tween`): the program builds frames between the active frame and the next one. Two shapes of the same kind move, grow, turn and change colour smoothly; anything else becomes a cross-fade.
- «Експортувати як зображення…» offers GIF first. The GIF has every frame on the background, the delay of «Частота» (the student can change it) and the number of loops (0 is «без кінця»). The GIF encoder's worker is built into the bundle, so the export works from any folder.

```js
animation: { background: ['Тло'], fps: 5, onion: true, tween: false }
```

Checks of the animation lessons (`snapshot.animation` has the frame rate and the frames, first frame first):

| `type` | Passes when |
|---|---|
| `frames` | The number of frames is within `min`..`max` |
| `frames_path` | From frame to frame, `measure` (`x` or `y` of the centre, or `size`) goes in `direction` (1 or -1) by at least `min_step`; with `even`, the steps differ by at most 2 × `even` |
| `keyframes` | The start layers `first` and `last` are still the first and the last frame, with at least `min_between` frames between them |
| `gif` | The last saved file is a GIF with at least `min_frames` frames, and (optional) a delay within `delay: [min, max]` ms and `repeat` loops |
| `fps` | The frame rate of the strip is `value` |

`used` with `kind: 'animation'` checks the steps of the strip: `copy`, `onion`, `play`, `tween`.

## Vector mode

`vector.html` runs the lessons of [`src/js/vector/lessons.js`](src/js/vector/lessons.js) in SVG-Edit 7. The build copies the ready editor from the `svgedit` npm package to `svgedit/` ([`scripts/svgedit.mjs`](scripts/svgedit.mjs)); `dist/vector.js` loads it as a module and adds the task card, the checks and the messages of the raster editor.

- The start is an SVG drawing. The background sits on its own layer, so «Виділити все» (Ctrl+A) takes only the shapes of the task. A shape gets its name from `<title>`.
- `manifest.tools` lists the tools of the left bar that the lesson shows (`select`, `zoom`, `path`, `rect`, `ellipse`, `text`…); the others, the file menu, the SVG source and links are hidden, and their keys do nothing.
- Ctrl+G and Ctrl+Shift+G group and ungroup, as in other vector editors. Some Ukrainian texts of SVG-Edit are corrected, and the distribute buttons get names ([`uk.js`](src/js/vector/uk.js)).
- The snapshot of the checks reads the drawing: type, name, box, fill, outline, the two colours and the kind of a gradient, the curved segments of a path and the groups around a shape.

Extra checks and `match` fields of the vector mode:

| | |
|---|---|
| `{ type: 'group', members, min, max }` | A group (any `match`) holds `min`..`max` shapes like `members`, at any depth |
| `match.gradient` | `'linear'` or `'radial'` |
| `match.min_curves` | A path has at least this many visibly bent segments (a «curve» with its handles on the line does not count) |

## Lesson manifest

A lesson is an object in [`src/js/edu/lessons.js`](src/js/edu/lessons.js):

```js
{
  id: 'inf6-09-flowerbed',
  passport: 'inf6-09',
  grade: 6,
  title: 'Клумба',
  task: ['Інструментом «Фігури» (U) намалюй еліпс.', '…'],
  manifest: {
    tools: ['select', 'shape'],          // tools that work; the first one is active at the start
    shapes: ['rectangle', 'ellipse'],    // shapes of the «Фігури» tool ('*' for all)
    commands: ['layer/move.*'],          // menu commands that work ('*' at the end is a prefix)
    hidden: ['effects/*'],               // not shown at all; everything else is grey
  },
  start: {                               // the starting picture, bottom layer first
    width: 800, height: 500,
    layers: [
      { kind: 'image', name: 'Галявина', draw: (ctx, w, h) => { /* canvas 2D */ } },
      { kind: 'shape', type: 'ellipse', name: 'Сонце', x: 60, y: 330, w: 110, h: 110, fill: '#facc15', stroke: '#f97316', stroke_size: 4 },
      { kind: 'text', name: 'Назва', x: 280, y: 160, text: 'Ярмарок добра', size: 56, fill: '#b91c1c' },
      { kind: 'fill', name: 'Тло', color: '#ffffff' },
    ],
  },
  questions: [                           // optional: questions with a choice of answers on the task card
    { id: 'logo', text: 'Який формат кращий для логотипа?', options: ['JPG', 'SVG', 'BMP'] },
  ],
  checks: [
    { type: 'layers', match: { type: 'ellipse', stroke: 'red', min_stroke: 4 }, text: 'Контур еліпса червоний', hint: '…' },
    { type: 'answer', question: 'logo', correct: 1, text: 'Для логотипа обрано SVG', hint: '…' },
  ],
}
```

Tool names, shape names and menu targets are listed in [`policy.js`](src/js/edu/policy.js) and [`menu.js`](src/js/edu/menu.js). Undo, zoom and help are always open.

### Checks

| `type` | Passes when |
|---|---|
| `layers` | The number of layers that match `match` is within `min`..`max` (default: at least 1) |
| `recolored` | The start layer `name` is still the same layer (same id) and its fill or outline changed |
| `in_front` | Every `match` layer is above every `behind` layer in the layer stack |
| `above` | Every `match` layer is higher on the canvas than every `over` layer |
| `inside` | A matching layer has its centre in `area` |
| `aligned` | At least `min` matching layers share an edge (`top`, `bottom`, `left`, `right`, `center_x`, `center_y`) |
| `spaced` | Matching layers stand in a row along `axis` with equal gaps or equal steps |
| `canvas` | The canvas is `width` × `height` |
| `pixels` | A share `min_share` of `area` (default: the whole canvas) is painted in the colour `family` |
| `pixels_center` | The pixels of the colour `family` have their centre in `area` |
| `curve` | A finished Bézier curve (matching `match`) is at least `min_span` long and bends at least `min_bend`, `up` or `down` if `bend` is set |
| `zoom` | The student zoomed to `min` or more at some moment of the task (1 is 100 %) |
| `answer` | The option `correct` (from 0) is picked in the question `question` |
| `used` | The student drew with the tool `name` |
| `saved` | The last saved file has one of `formats` (`PNG`, `JPG`, `JSON`…) |

`match` fields: `type` (one or a list), `name`, `fill`, `stroke` (a colour family, a list of families, `none` or `any`), `min_stroke`, `text`, `corners`, `min_size`, `colors` (the two colours of a gradient, in any order, e.g. `[['yellow', 'orange'], 'blue']`). Colour families: `red`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `brown`, `black`, `white`, `gray`.

## Embedding

Put the built site (`index.html`, `vector.html`, `dist/`, `images/`, `svgedit/`, `components/`) on your server and show it in an iframe:

```html
<iframe src="/graphics/?lesson=inf6-09-flowerbed&embed=1" allow="fullscreen" style="width:100%;height:720px;border:0"></iframe>
```

With `embed=1` the lesson picker is hidden and the trainer posts messages to the page:

```js
window.addEventListener('message', (event) => {
  if (event.data?.source !== 'edu-graphics') return
  // { source, lesson, type: 'ready' }
  // { source, lesson, type: 'checked', solved: boolean, results: [{ ok, text }] }
})
```

The checks run in the browser. Server-side grading of the action log is planned for the integration stage.

### As a package

`lib/` holds the built trainer, so a site can install the package without building it. Every dependency is a build dependency (`devDependencies`), so the install fetches nothing else:

```bash
pnpm add github:zavada123/edu-graphics#<commit>
```

Serve `node_modules/edu-graphics/lib/` as a folder of your site (for example `/graphics-app/`) and open `/graphics-app/?lesson=<id>&embed=1` in an iframe (or `vector.html?…` for a vector lesson, to skip one redirect). `edu-graphics/lessons.json` lists the lessons of both editors (`id`, `passport`, `grade`, `editor`, `title`, `task`) for a catalog page. After a change of the trainer run `npm run lib` and commit `lib/`.

## Development

```bash
npm ci
npm test          # unit tests of the trainer logic (Node test runner)
npm run build     # SVG-Edit → svgedit/, webpack → dist/bundle.js and dist/vector.js; open index.html through any static server
npm run e2e       # every lesson in a real browser (needs Playwright with Chromium)
```

The trainer code is in [`src/js/edu/`](src/js/edu). Changes to the miniPaint files are small and marked with `EduProstir:` comments: `main.js`, `actions/activate-tool.js`, `core/base-gui.js`, `core/gui/gui-menu.js`, `tools/shape.js`, `tools/fill.js` (fills run one after another), `modules/file/save.js`, `modules/help/*.js`. The Ukrainian dictionary is `src/js/languages/uk.json` (the British English one moved to `en-gb.json`).

Every push to `main` runs the tests and deploys the demo to GitHub Pages.

## License

[MIT](LICENSE). Based on [miniPaint](https://github.com/viliusle/miniPaint) by ViliusL, MIT licence ([MIT-LICENSE.txt](MIT-LICENSE.txt)). The vector mode uses [SVG-Edit](https://github.com/SVG-Edit/svgedit), MIT licence (copied with the build to `svgedit/LICENSE-MIT.txt`). This project is not affiliated with Adobe or any other maker of photo editors.
