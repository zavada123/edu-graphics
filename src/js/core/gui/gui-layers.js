/*
 * miniPaint - https://github.com/viliusle/miniPaint
 * author: Vilius L.
 */

import app from './../../app.js';
import config from './../../config.js';
import Base_layers_class from './../base-layers.js';
import Helper_class from './../../libs/helpers.js';
import Layer_rename_class from './../../modules/layer/rename.js';
import Effects_browser_class from './../../modules/effects/browser.js';
import Layer_duplicate_class from './../../modules/layer/duplicate.js';
import Layer_raster_class from './../../modules/layer/raster.js';
import Layer_merge_class from './../../modules/layer/merge.js';
import { can_run, notify_command } from './../../edu/guard.js';
import { translate_message } from './../../edu/messages.js';
import Tools_translate_class from './../../modules/tools/translate.js';

const svg = (paths) =>
	`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

/** EduProstir: icons of the «Шари» panel. */
const ICON = {
	add: svg('<path d="M12 5v14M5 12h14"/>'),
	duplicate: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
	merge: svg('<path d="M12 4v10M7 9l5 5 5-5"/><path d="M4 20h16"/>'),
	up: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),
	down: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),
	eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
	eye_off: svg('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6"/>'),
	lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
	unlock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>'),
	trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
};

var template = `
	<div class="edu-layers-bar">
		<button type="button" class="edu-layer-btn" id="insert_layer" title="Новий шар (Ctrl+Shift+N)" aria-label="Новий шар">${ICON.add}</button>
		<button type="button" class="edu-layer-btn" id="layer_duplicate" title="Дублювати шар (Ctrl+J)" aria-label="Дублювати шар">${ICON.duplicate}</button>
		<button type="button" class="edu-layer-btn" id="layer_merge" title="Об'єднати з нижнім шаром (Ctrl+E)" aria-label="Об'єднати з нижнім шаром">${ICON.merge}</button>
		<span class="edu-layers-gap"></span>
		<button type="button" class="edu-layer-btn" id="layer_up" title="Підняти шар вище (Ctrl+])" aria-label="Підняти шар вище">${ICON.up}</button>
		<button type="button" class="edu-layer-btn" id="layer_down" title="Опустити шар нижче (Ctrl+[)" aria-label="Опустити шар нижче">${ICON.down}</button>
	</div>
	<div class="layers_list" id="layers"></div>
`;

/**
 * GUI class responsible for rendering layers on right sidebar
 */
class GUI_layers_class {

	constructor(ctx) {
		this.Base_layers = new Base_layers_class();
		this.Helper = new Helper_class();
		this.Layer_rename = new Layer_rename_class();
		this.Effects_browser = new Effects_browser_class();
		this.Layer_duplicate = new Layer_duplicate_class();
		this.Layer_raster = new Layer_raster_class();
		this.Layer_merge = new Layer_merge_class();
		this.Tools_translate = new Tools_translate_class();
	}

	render_main_layers() {
		document.getElementById('layers_base').innerHTML = template;
		if (config.LANG != 'en') {
			this.Tools_translate.translate(config.LANG, document.getElementById('layers_base'));
		}
		this.render_layers();
		this.set_events();
	}

	set_events() {
		var _this = this;

		document.getElementById('layers_base').addEventListener('click', function (event) {
			var target = event.target.closest('button, span') || event.target;
			if (target.id == 'layer_merge') {
				//merge with the layer below (the lesson may not have it yet)
				if (can_run('layer/merge.merge'))
					_this.Layer_merge.merge();
				else
					notify_command('layer/merge.merge');
			}
			else if (target.id == 'lock') {
				//lock or unlock (edu/lock.js)
				var layer = _this.Base_layers.get_layer(target.dataset.id);
				return app.State.do_action(
					new app.Actions.Update_layer_action(layer.id, { locked: !layer.locked })
				);
			}
			else if (target.id == 'insert_layer') {
				//new layer
				app.State.do_action(
					new app.Actions.Insert_layer_action()
				);
			}
			else if (target.id == 'layer_duplicate') {
				//duplicate
				_this.Layer_duplicate.duplicate();
			}
			else if (target.id == 'layer_raster') {
				//raster
				_this.Layer_raster.raster();
			}
			else if (target.id == 'layer_up') {
				//move layer up
				app.State.do_action(
					new app.Actions.Reorder_layer_action(config.layer.id, 1)
				);
			}
			else if (target.id == 'layer_down') {
				//move layer down
				app.State.do_action(
					new app.Actions.Reorder_layer_action(config.layer.id, -1)
				);
			}
			else if (target.id == 'visibility') {
				//change visibility
				return app.State.do_action(
					new app.Actions.Toggle_layer_visibility_action(target.dataset.id)
				);
			}
			else if (target.id == 'delete') {
				//delete layer
				app.State.do_action(
					new app.Actions.Delete_layer_action(target.dataset.id)
				);
			}
			else if (target.id == 'layer_name') {
				//select layer
				if (target.dataset.id == config.layer.id)
					return;
				app.State.do_action(
					new app.Actions.Select_layer_action(target.dataset.id)
				);
			}
			else if (target.id == 'delete_filter') {
				//delete filter
				app.State.do_action(
					new app.Actions.Delete_layer_filter_action(target.dataset.pid, target.dataset.id)
				);
			}
			else if (target.id == 'filter_name') {
				//edit filter
				var effects = _this.Effects_browser.get_effects_list();
				var key = target.dataset.filter.toLowerCase();
				for (var i in effects) {
					if(effects[i].title.toLowerCase() == key){
						_this.Base_layers.select(target.dataset.pid);
						var function_name = _this.Effects_browser.get_function_from_path(key);
						effects[i].object[function_name](target.dataset.id);
					}
				}
			}
		});

		document.getElementById('layers_base').addEventListener('dblclick', function (event) {
			var target = event.target.closest('button') || event.target;
			if (target.id == 'layer_name') {
				//rename layer
				_this.Layer_rename.rename(target.dataset.id);
			}
		});

	}

	/**
	 * renders layers list
	 */
	render_layers() {
		var target_id = 'layers';
		var layers = config.layers.concat().sort(
			//sort function
				(a, b) => b.order - a.order
			);

		document.getElementById(target_id).innerHTML = '';
		var html = '';
		
		if (config.layer) {
			for (var i in layers) {
				var value = layers[i];
				var class_extra = '';
				if(value.composition === 'source-atop'){
					class_extra += ' shorter';
				}
				if (value.id == config.layer.id){
					class_extra += ' active';
				}

				if (value.locked)
					class_extra += ' is-locked';
				if (value.visible != true)
					class_extra += ' is-hidden';

				var layer_title = this.Helper.escapeHtml(value.name);
				html += '<div class="item ' + class_extra + '">';
				html += '	<button type="button" class="edu-layer-icon" id="visibility" data-id="' + value.id + '" aria-pressed="' + (value.visible == true) + '" title="' + (value.visible == true ? 'Сховати шар' : 'Показати шар') + '">' + (value.visible == true ? ICON.eye : ICON.eye_off) + '</button>';
				html += '	<button type="button" class="edu-layer-icon edu-layer-lock" id="lock" data-id="' + value.id + '" aria-pressed="' + Boolean(value.locked) + '" title="' + (value.locked ? 'Розблокувати шар' : 'Заблокувати шар: його не можна буде змінити чи пересунути') + '">' + (value.locked ? ICON.lock : ICON.unlock) + '</button>';
				if(value.composition === 'source-atop'){
					html += '	<button class="arrow_down" data-id="' + value.id + '" ></button>';
				}
				html += '	<button type="button" class="layer_name" id="layer_name" data-id="' + value.id + '" title="Вибрати шар. Двічі клацни, щоб перейменувати">' + layer_title + '</button>';
				// EduProstir: as in photo editors, the last layer stays (miniPaint put an empty layer in its place).
				var only_layer = config.layers.length === 1;
				var delete_title = only_layer ? 'Останній шар не видаляється: на ньому малюють' : value.locked ? 'Заблокований шар не можна видалити' : 'Видалити шар';
				html += '	<button type="button" class="edu-layer-icon edu-layer-delete" id="delete" data-id="' + value.id + '" title="' + delete_title + '"' + (value.locked || only_layer ? ' disabled' : '') + '>' + ICON.trash + '</button>';
				html += '</div>';

				//show filters
				if (layers[i].filters.length > 0) {
					html += '<div class="filters">';
					for (var j in layers[i].filters) {
						var filter = layers[i].filters[j];
						var title = this.Helper.ucfirst(filter.name);
						title = translate_message(title.replace(/-/g, ' '));

						html += '<div class="filter">';
						html += '	<span class="delete" id="delete_filter" data-pid="' + layers[i].id + '" data-id="' + filter.id + '" title="delete"></span>';
						html += '	<span class="layer_name" id="filter_name" data-pid="' + layers[i].id + '" data-id="' + filter.id + '" data-filter="' + filter.name + '">' + title + '</span>';
						html += '	<div class="clear"></div>';
						html += '</div>';
					}
					html += '</div>';
				}
			}
		}

		//register
		document.getElementById(target_id).innerHTML = html;
		if (config.LANG != 'en') {
			this.Tools_translate.translate(config.LANG, document.getElementById(target_id));
		}
	}
}

export default GUI_layers_class;
