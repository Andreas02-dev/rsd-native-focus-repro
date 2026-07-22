module.exports = {
  plugins: [
    require('react-strict-dom/postcss-plugin')({
      include: [
        // Include source files to watch for style changes.
        // Keep this specific; avoid broad globs such as **/*.{js,jsx}.
        'src/**/*.{js,jsx,mjs,ts,tsx}'
      ]
    }),
    require('autoprefixer')
  ]
};
