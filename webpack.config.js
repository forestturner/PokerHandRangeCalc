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
          options: {
            presets: [
              '@babel/preset-env',
              // Babel assumes development unless told; React's production build has no dev JSX helper.
              ['@babel/preset-react', { development: argv.mode === 'development' }],
            ],
          },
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
