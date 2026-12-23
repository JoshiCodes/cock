import { expect, test } from '@playwright/test';
import { expectAccessible, openCase, openExample } from './helpers.js';

test.describe('confirm', () => {
	test.beforeEach(({ page }) => openExample(page, 'confirm-dialog'));

	test('starts on Cancel, and Escape answers no', async ({ page }) => {
		const opener = page.getByRole('button', { name: 'Delete invoice' });
		await opener.click();

		const dialog = page.getByRole('alertdialog', { name: 'Delete invoice 2024-117?' });
		await expect(dialog).toHaveAccessibleDescription(/already sent to Brandt & Sons/);
		await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();

		await page.keyboard.press('Escape');
		await expect(dialog).toHaveCount(0);
		await expect(opener).toBeFocused();
		await expect(page.getByText('Invoice 2024-117 deleted')).toHaveCount(0);
	});

	test('the confirm button answers yes', async ({ page }) => {
		await page.getByRole('button', { name: 'Delete invoice' }).click();
		await page.getByRole('alertdialog').getByRole('button', { name: 'Delete invoice' }).click();
		await expect(page.getByText('Invoice 2024-117 deleted')).toBeVisible();
	});

	test('the backdrop answers no', async ({ page }) => {
		await page.getByRole('button', { name: 'Publish menu' }).click();
		await expect(page.getByRole('alertdialog')).toBeVisible();
		await page.mouse.click(5, 5);
		await expect(page.getByRole('alertdialog')).toHaveCount(0);
		await expect(page.getByText('Menu is live')).toHaveCount(0);
	});

	test('Escape leaves the modal underneath open', async ({ page }) => {
		await page.getByRole('button', { name: 'Write a note' }).click();
		const form = page.getByRole('dialog', { name: 'Note for the kitchen' });
		await form.getByRole('textbox').fill('No walnuts');
		await form.getByRole('button', { name: 'Cancel' }).click();
		await expect(page.getByRole('alertdialog')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('alertdialog')).toHaveCount(0);
		await expect(form.getByRole('textbox')).toHaveValue('No walnuts');
	});

	test('has no axe violations', async ({ page }) => {
		await page.getByRole('button', { name: 'Delete invoice' }).click();
		await expect(page.getByRole('alertdialog')).toBeVisible();
		await expectAccessible(page, '[role="alertdialog"]');
	});
});

test('a second question waits for the first', async ({ page }) => {
	await openCase(page, 'confirm-twice');
	await page.getByRole('button', { name: 'Ask twice' }).click();

	const dialog = page.getByRole('alertdialog');
	await expect(dialog).toHaveAccessibleName('First?');
	await dialog.getByRole('button', { name: 'Confirm' }).click();
	await expect(dialog).toHaveAccessibleName('Second?');
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByText('Answers: true, false')).toBeVisible();
});

test('rejects when no dialog is mounted', async ({ page }) => {
	await openCase(page, 'confirm-unmounted');
	await page.getByRole('button', { name: 'Ask' }).click();
	await expect(page.getByText('needs a mounted <ConfirmDialog />')).toBeVisible();
});
