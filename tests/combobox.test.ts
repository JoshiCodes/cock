import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, openExample } from './helpers.js';

const option = (page: Page, name: string) => page.getByRole('option', { name, exact: true });

/** The option `aria-activedescendant` points at, which is what a screen reader announces. */
async function expectActive(page: Page, input: ReturnType<Page['getByRole']>, name: string) {
	const id = await option(page, name).getAttribute('id');
	await expect(input).toHaveAttribute('aria-activedescendant', id!);
}

test.beforeEach(({ page }) => openExample(page, 'combobox'));

test.describe('Combobox, single', () => {
	const input = (page: Page) => page.getByPlaceholder('Pick your cock');

	test('opens on click, not on focus, at the current choice', async ({ page }) => {
		await input(page).focus();
		await expect(input(page)).toHaveAttribute('aria-expanded', 'false');
		await expect(page.getByRole('listbox')).toHaveCount(0);

		await input(page).click();
		await expect(input(page)).toHaveAttribute('aria-expanded', 'true');
		await expect(option(page, 'Leghorn')).toHaveAttribute('aria-selected', 'true');
		await expectActive(page, input(page), 'Leghorn');
	});

	test('arrow keys skip disabled options and stop at the ends', async ({ page }) => {
		await input(page).focus();
		await page.keyboard.press('ArrowDown');
		await expectActive(page, input(page), 'Leghorn');

		// Cochin sits between the two and is disabled.
		await page.keyboard.press('ArrowUp');
		await expectActive(page, input(page), 'Brahma');
		await page.keyboard.press('ArrowUp');
		await page.keyboard.press('ArrowUp');
		await expectActive(page, input(page), 'Australorp');
		await expect(input(page)).toBeFocused();
	});

	test('filters by label and keyword, ignoring case and accents', async ({ page }) => {
		await input(page).fill('LÉG');
		await expect(page.getByRole('option')).toHaveText(['Leghorn']);

		await input(page).fill('layer');
		await expect(page.getByRole('option')).toHaveText(['Australorp', 'Leghorn']);
	});

	test('Enter picks the highlighted option and closes', async ({ page }) => {
		await input(page).fill('silk');
		await page.keyboard.press('Enter');
		await expect(page.getByRole('listbox')).toHaveCount(0);
		await expect(input(page)).toHaveValue('Silkie');
		await expect(page.getByText('Going home with a Silkie.')).toBeVisible();
	});

	test('Escape closes without picking and puts the label back', async ({ page }) => {
		await input(page).fill('silk');
		await page.keyboard.press('Escape');
		await expect(page.getByRole('listbox')).toHaveCount(0);
		await expect(input(page)).toHaveValue('Leghorn');
	});

	test('reopening shows every option again', async ({ page }) => {
		await input(page).fill('silk');
		await page.keyboard.press('Enter');
		await page.keyboard.press('ArrowDown');
		await expect(page.getByRole('option')).toHaveCount(11);
	});

	test('picks with the pointer, but not a disabled option', async ({ page }) => {
		await input(page).click();
		await option(page, 'Cochin').click({ force: true });
		await expect(page.getByRole('listbox')).toBeVisible();
		await expect(page.getByText('Going home with a Leghorn.')).toBeVisible();

		await option(page, 'Brahma').click();
		await expect(input(page)).toHaveValue('Brahma');
		await expect(input(page)).toBeFocused();
	});

	test('clears', async ({ page }) => {
		await page.getByRole('button', { name: 'Clear', exact: true }).click();
		await expect(input(page)).toHaveValue('');
		await expect(input(page)).toBeFocused();
		await expect(page.getByText('Still single.')).toBeVisible();
	});

	test('leaving the field closes the list', async ({ page }) => {
		await input(page).click();
		await expect(page.getByRole('listbox')).toBeVisible();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('listbox')).toHaveCount(0);
	});
});

test.describe('Combobox, multiple', () => {
	// The placeholder goes away once something is picked, so find it by its chips.
	const field = (page: Page) =>
		page
			.locator('div')
			.filter({ has: page.getByRole('combobox') })
			.filter({ has: page.getByRole('button', { name: /^Remove/ }) })
			.last();
	const chips = (page: Page) => page.getByRole('button', { name: /^Remove/ });

	test('adds and toggles without closing', async ({ page }) => {
		const input = field(page).getByRole('combobox');
		await input.click();
		await expect(page.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');

		await option(page, 'Sunlight').click();
		await expect(chips(page)).toHaveCount(3);
		await expect(page.getByRole('listbox')).toBeVisible();
		await expect(option(page, 'Sunlight')).toHaveAttribute('aria-selected', 'true');

		await option(page, 'Sunlight').click();
		await expect(chips(page)).toHaveCount(2);
	});

	test('Backspace takes the last chip only when the input is empty', async ({ page }) => {
		const input = field(page).getByRole('combobox');
		await input.fill('x');
		await page.keyboard.press('Backspace');
		await expect(chips(page)).toHaveCount(2);

		await page.keyboard.press('Backspace');
		await expect(chips(page)).toHaveCount(1);
		await expect(page.getByRole('button', { name: 'Remove The rooster' })).toBeVisible();
	});

	test('the button on a chip removes that one', async ({ page }) => {
		await page.getByRole('button', { name: 'Remove The rooster' }).click();
		await expect(chips(page)).toHaveCount(1);
		await expect(page.getByRole('button', { name: 'Remove Coffee' })).toBeVisible();
	});

	test('says so when nothing matches', async ({ page }) => {
		await field(page).getByRole('combobox').fill('zzz');
		await expect(page.getByRole('option')).toHaveCount(0);
		await expect(page.getByText('Nothing gets you up. See a doctor.')).toBeVisible();
	});
});

test.describe('Combobox in a Field', () => {
	const input = (page: Page) => page.getByRole('combobox', { name: "Tonight's lucky hen" });

	test('submits its value under its name', async ({ page }) => {
		await expect(page.locator('input[name="hen"]')).toHaveCount(0);
		await input(page).fill('mab');
		await page.keyboard.press('Enter');
		await expect(page.locator('input[name="hen"]')).toHaveValue('mabel');
	});

	test('is marked invalid along with its error', async ({ page }) => {
		await input(page).fill('gert');
		await page.keyboard.press('Enter');
		await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
		await expect(input(page)).toHaveAccessibleDescription(/Gertrude is broody/);
	});

	test('has no axe violations, closed or open', async ({ page }) => {
		const id = await input(page).getAttribute('id');
		await expectAccessible(page, `#${id}`);
		await input(page).click();
		await expect(page.getByRole('listbox')).toBeVisible();
		await expectAccessible(page, `#${id}`);
		await expectAccessible(page, '[role="listbox"]');
	});
});
