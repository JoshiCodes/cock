import { expect, test } from '@playwright/test';
import { expectAccessible, openCase, openExample } from './helpers.js';

test.describe('Modal', () => {
	test.beforeEach(({ page }) => openExample(page, 'modal'));

	test('is named and described by its header', async ({ page }) => {
		await page.getByRole('button', { name: 'Confirm dialog' }).click();

		const dialog = page.getByRole('dialog', { name: 'Rename the package?' });
		await expect(dialog).toBeVisible();
		await expect(dialog).toHaveAttribute('aria-modal', 'true');
		await expect(dialog).toHaveAccessibleDescription(/You could call it something sensible/);
	});

	test('moves focus inside and hands it back on Escape', async ({ page }) => {
		const opener = page.getByRole('button', { name: 'Confirm dialog' });
		await opener.click();
		await expect(
			page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true })
		).toBeFocused();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(opener).toBeFocused();
	});

	test('keeps Tab inside, in both directions', async ({ page }) => {
		await page.getByRole('button', { name: 'Confirm dialog' }).click();
		const dialog = page.getByRole('dialog');
		const first = dialog.getByRole('button', { name: 'Close', exact: true });
		const last = dialog.getByRole('button', { name: 'Rename anyway' });
		await expect(first).toBeFocused();

		await page.keyboard.press('Shift+Tab');
		await expect(last).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(first).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(dialog.getByRole('button', { name: 'Keep the name' })).toBeFocused();
	});

	test('closes from the close button, the backdrop and the footer', async ({ page }) => {
		const opener = page.getByRole('button', { name: 'Confirm dialog' });
		const dialog = page.getByRole('dialog');

		await opener.click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(dialog).toHaveCount(0);

		await opener.click();
		await expect(dialog).toBeVisible();
		await page.mouse.click(5, 5);
		await expect(dialog).toHaveCount(0);

		await opener.click();
		await dialog.getByRole('button', { name: 'Keep the name' }).click();
		await expect(dialog).toHaveCount(0);
	});

	test('stays open when the panel itself is clicked', async ({ page }) => {
		await page.getByRole('button', { name: 'Confirm dialog' }).click();
		const dialog = page.getByRole('dialog');
		await dialog.getByText('Fourteen people have asked').click();
		await expect(dialog).toBeVisible();
	});

	test('locks page scrolling only while open', async ({ page }) => {
		const body = page.locator('body');
		await page.getByRole('button', { name: 'Confirm dialog' }).click();
		await expect(body).toHaveCSS('overflow', 'hidden');

		await page.keyboard.press('Escape');
		await expect(body).not.toHaveCSS('overflow', 'hidden');
	});

	for (const name of ['Confirm dialog', 'Form dialog']) {
		test(`has no axe violations: ${name}`, async ({ page }) => {
			await page.getByRole('button', { name }).click();
			await expect(page.getByRole('dialog')).toBeVisible();
			await expectAccessible(page, '[role="dialog"]');
		});
	}
});

test('a modal that is not dismissible only closes from its button', async ({ page }) => {
	await openCase(page, 'modal-not-dismissible');
	await page.getByRole('button', { name: 'Open modal' }).click();
	const dialog = page.getByRole('dialog', { name: 'Stubborn' });
	await expect(dialog).toBeVisible();

	await page.keyboard.press('Escape');
	await page.mouse.click(5, 5);
	await expect(dialog).toBeVisible();
	await expect(page.getByText('Closed 0 times')).toBeVisible();

	await dialog.getByRole('button', { name: 'Close' }).click();
	await expect(dialog).toHaveCount(0);
	await expect(page.getByText('Closed 1 times')).toBeVisible();
});

test.describe('Escape closes one layer at a time', () => {
	test('dropdown menu', async ({ page }) => {
		await openCase(page, 'menu-in-modal');
		await page.getByRole('button', { name: 'Open modal' }).click();
		await page.getByRole('button', { name: 'Options' }).click();
		await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(page.getByRole('dialog')).toBeVisible();
		await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});

	test('combobox', async ({ page }) => {
		await openCase(page, 'combobox-in-modal');
		await page.getByRole('button', { name: 'Open modal' }).click();
		await page.getByRole('combobox').click();
		await expect(page.getByRole('listbox')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('listbox')).toHaveCount(0);
		await expect(page.getByRole('dialog')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});

	test('second modal', async ({ page }) => {
		await openCase(page, 'nested-modals');
		await page.getByRole('button', { name: 'Open outer' }).click();
		await page.getByRole('button', { name: 'Open inner' }).click();
		await expect(page.getByRole('dialog', { name: 'Inner' })).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog', { name: 'Inner' })).toHaveCount(0);
		await expect(page.getByRole('dialog', { name: 'Outer' })).toBeVisible();
		await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
	});

	test('popover inside a drawer', async ({ page }) => {
		await openCase(page, 'popover-in-drawer');
		await page.getByRole('button', { name: 'Open drawer' }).click();
		await page.getByRole('button', { name: 'Details' }).click();
		await expect(page.getByText('Popover content')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByText('Popover content')).toHaveCount(0);
		await expect(page.getByRole('dialog')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});
});
