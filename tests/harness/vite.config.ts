import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/** Serves the cases no example on the site covers, such as a menu inside a modal. */
export default defineConfig({
	root: fileURLToPath(new URL('.', import.meta.url)),
	cacheDir: fileURLToPath(new URL('../../node_modules/.vite-harness', import.meta.url)),
	plugins: [tailwindcss(), svelte({ configFile: false, compilerOptions: { runes: true } })],
	resolve: {
		alias: {
			'@joshicodes/cock/theme.css': fileURLToPath(
				new URL('../../src/lib/styles/theme.css', import.meta.url)
			),
			'@joshicodes/cock': fileURLToPath(new URL('../../src/lib/index.ts', import.meta.url))
		}
	},
	server: { port: 4174, strictPort: true }
});
