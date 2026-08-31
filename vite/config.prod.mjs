import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	root: '.',
	// Pages serves the site from /<repo>/, so assets resolve under that prefix.
	base: '/sudoku-solver/',
	plugins: [svelte()],
	build: { outDir: 'dist', emptyOutDir: true }
});
