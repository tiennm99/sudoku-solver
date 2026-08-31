import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default [
	{ ignores: ['dist/**', 'node_modules/**'] },

	js.configs.recommended,
	...svelte.configs['flat/recommended'],

	{
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: { ...globals.browser }
		}
	},

	{
		files: ['**/*.test.js'],
		languageOptions: { globals: { ...globals.node } }
	},

	{
		files: ['vite/**', 'eslint.config.js'],
		languageOptions: { globals: { ...globals.node } }
	}
];
