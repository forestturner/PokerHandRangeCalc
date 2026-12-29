module.exports = (env, argv) => ({
  entry: './frontend/entry.jsx',
  // bundle.js sits next to index.html, which is how GitHub Pages serves the site.
  output: {
    path: __dirname,
    filename: 'bundle.js',
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { presets: ['@babel/preset-env', '@babel/preset-react'] },
        },
      },
      {
        test: /\.less$/,
        use: ['style-loader', 'css-loader', 'less-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
  devtool: argv.mode === 'development' ? 'eval-cheap-module-source-map' : 'source-map',
  devServer: {
    static: { directory: __dirname, watch: false },
    host: 'localhost',
    port: 8080,
  },
});
