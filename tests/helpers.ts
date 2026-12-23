import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { harness } from '../playwright.config.js';

/** Open a component's page on the site and wait until it answers to input. */
export async function openExample(page: Page, slug: string) {
	await page.goto(`/components/${slug}`);
	// The page is prerendered; SvelteKit adds its route announcer once it has hydrated.
	await page.locator('#svelte-announcer').waitFor({ state: 'attached' });
}

/** Open a case from `tests/harness/cases`. */
export async function openCase(page: Page, name: string) {
	await page.goto(`${harness}/?case=${name}`);
}

/** Run axe over one part of the page, so the docs around it stay out of the result. */
export async function expectAccessible(page: Page, selector: string) {
	// Panels fade in, and a color measured halfway through is the wrong color.
	await page.evaluate(() =>
		Promise.allSettled(document.getAnimations().map((animation) => animation.finished))
	);
	const { violations } = await new AxeBuilder({ page }).include(selector).analyze();
	const summary = violations.map(({ id, help, nodes }) => ({
		id,
		help,
		nodes: nodes.map((node) => node.html)
	}));
	expect(summary).toEqual([]);
}
