var webpack = require('webpack');
var path = require('path');

module.exports = {
	// bundle.js: the raster editor (index.html); vector.js: the vector mode on SVG-Edit (vector.html).
	entry: {
		bundle: './src/js/main.js',
		vector: './src/js/vector/main.js',
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: '[name].js',
		publicPath: '/dist/'
	},
	resolve: {
		extensions: ['.js', '.css'],
		alias: {
			Utilities: path.resolve(__dirname, './../node_modules/')
		}
	},
	module: {
		rules: [
			{
				test: /\.css$/,
				use: [
					'style-loader',
					{
						loader: 'css-loader',
						options: {url: false}
					}
				]
			},
			// EduProstir: `import text from './file.js?raw'` gives the file as a string (the worker of the GIF encoder).
			{
				resourceQuery: /raw/,
				type: 'asset/source'
			},
			{
				test: /\.js$/,
				resourceQuery: { not: [/raw/] },
				exclude: /(node_modules|bower_components)/,
				use: ['babel-loader']
			},
		]
	},
	plugins: [
		new webpack.ProvidePlugin({
            $: "jquery",
            jQuery: "jquery",
            "window.jQuery": "jquery"
		}),
		new webpack.DefinePlugin({
			VERSION: JSON.stringify(require("./package.json").version)
		}),
	],
	devtool: "cheap-module-source-map",
	devServer: {
		// host: '0.0.0.0',
		//contentBase: "./",
		static: {
			directory: path.resolve(__dirname, "./"),
		},
	}
};