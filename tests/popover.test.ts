import { expect, test } from '@playwright/test';
import { openCase } from './helpers.js';

// Their panels render into <body>, but they still belong to the popover.
test.describe('Popover with other overlays inside', () => {
	test.beforeEach(async ({ page }) => {
		await openCase(page, 'portals-in-popover');
		await page.getByRole('button', { name: 'Open popover' }).click();
		await expect(page.getByText('Popover content')).toBeVisible();
	});

	test('stays open when a combobox option is clicked', async ({ page }) => {
		await page.getByRole('combobox').click();
		await page.getByRole('option', { name: 'Mabel' }).click();

		await expect(page.getByRole('listbox')).toHaveCount(0);
		await expect(page.getByRole('combobox')).toHaveValue('Mabel');
		await expect(page.getByText('Popover content')).toBeVisible();
	});

	test('stays open when a menu item is clicked', async ({ page }) => {
		await page.getByRole('button', { name: 'Options' }).click();
		await page.getByRole('menuitem', { name: 'Edit' }).click();

		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(page.getByText('Picked edit')).toBeVisible();
	});

	test('still closes on a press outside, with a menu open too', async ({ page }) => {
		await page.getByRole('button', { name: 'Options' }).click();
		await expect(page.getByRole('menu')).toBeVisible();
		await page.getByText('Outside', { exact: true }).click();

		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(page.getByText('Popover content')).toHaveCount(0);
	});
});
