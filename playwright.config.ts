import { defineConfig, devices } from '@playwright/test';

const site = 'http://localhost:4173';
export const harness = 'http://localhost:4174';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: site,
		trace: 'on-first-retry'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: [
		{
			// The built site: run `bun run build` first.
			command: 'bun run preview --port 4173 --strictPort',
			url: site,
			reuseExistingServer: !process.env.CI
		},
		{
			command: 'bunx vite --config tests/harness/vite.config.ts',
			url: harness,
			reuseExistingServer: !process.env.CI
		}
	]
});
