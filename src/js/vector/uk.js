/**
 * EduProstir, vector mode: corrections of the Ukrainian texts of SVG-Edit, and the texts it lacks (the
 * distribute buttons of 7.4 have no translation). The task hints name buttons by these texts.
 */
export const UK_FIXES = {
	common: { ok: 'Гаразд', cancel: 'Скасувати' },
	misc: { powered_by: 'Зроблено з' },
	properties: {
		seg_type: 'Тип сегмента',
		straight_segments: 'Пряма',
		curve_segments: 'Крива',
		fill_color: 'Колір заливки',
		stroke_color: 'Колір контуру',
		stroke_width: 'Товщина контуру',
		opacity: 'Непрозорість',
		linecap_butt: 'Кінці лінії: рівні',
		linecap_square: 'Кінці лінії: квадратні',
		linecap_round: 'Кінці лінії: круглі',
		linejoin_miter: 'Кути лінії: гострі',
		linejoin_round: 'Кути лінії: круглі',
		linejoin_bevel: 'Кути лінії: зрізані',
	},
	tools: {
		align_left: 'Вирівняти ліві краї',
		align_center: 'Вирівняти по центру',
		align_right: 'Вирівняти праві краї',
		align_top: 'Вирівняти верх',
		align_middle: 'Вирівняти по середині',
		align_bottom: 'Вирівняти низ',
		align_distrib_horiz: 'Розподілити по горизонталі',
		align_distrib_verti: 'Розподілити по вертикалі',
		align_to_page: 'Вирівняти відносно аркуша',
		align_relative_to: 'Вирівняти відносно…',
		group_elements: 'Групувати (Ctrl+G)',
		ungroup: 'Розгрупувати (Ctrl+Shift+G)',
		group: 'Групувати',
	},
	config: {
		jgraduate_solid_color: 'Суцільний колір',
		jgraduate_linear_gradient: 'Лінійний градієнт',
		jgraduate_radial_gradient: 'Радіальний градієнт',
		jgraduate_pad: 'Доповнення',
		jgraduate_center_point: 'Центр',
		jgraduate_focal_point: 'Фокус',
		jgraduate_match_center: 'Як центр:',
		jgraduate_opac: 'Непрозорість:',
	},
};

/** Names of the groups of the shape library (SVG-Edit shows the file names: basic, animal…). */
export const SHAPE_GROUPS = {
	basic: 'Основні',
	object: 'Предмети',
	symbol: 'Символи',
	arrow: 'Стрілки',
	flowchart: 'Блок-схеми',
	animal: 'Тварини',
	game: 'Карти і шахи',
	dialog_balloon: 'Виноски',
	electronics: 'Електроніка',
	math: 'Математика',
	music: 'Музика',
	misc: 'Різне',
	raphael_1: 'Значки 1',
	raphael_2: 'Значки 2',
};
