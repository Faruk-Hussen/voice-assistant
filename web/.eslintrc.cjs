module.exports = {
  env: {
    browser: true,
    es2022: true,
  },
  plugins: ['react'],
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'prettier',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    // example rule
    'react/react-in-jsx-scope': 'off',
  },
};