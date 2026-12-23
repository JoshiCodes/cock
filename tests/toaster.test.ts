import { expect, test } from '@playwright/test';
import { expectAccessible, openExample } from './helpers.js';

test.describe('toast.promise', () => {
	test.beforeEach(async ({ page }) => {
		await page.clock.install();
		await openExample(page, 'toaster');
	});

	test('turns the loading toast into the result, then dismisses it', async ({ page }) => {
		const toasts = page.locator('[role="status"][aria-live]');
		await page.getByRole('button', { name: 'Send newsletter' }).click();
		await expect(toasts).toHaveText(/Sending the newsletter/);
		await expect(toasts.getByRole('button')).toHaveCount(0);

		await page.clock.runFor(2100);
		await expect(toasts).toHaveCount(1);
		await expect(toasts).toHaveText(/Sent to 48 people/);

		await page.clock.runFor(5000);
		await expect(toasts).toHaveCount(0);
	});

	test('keeps a failure and offers another try', async ({ page }) => {
		const toasts = page.locator('[role="status"][aria-live]');
		await page.getByRole('button', { name: 'Send, but it fails' }).click();
		await page.clock.runFor(2100);
		await expect(toasts).toContainText('Newsletter not sent');
		await expect(toasts).toContainText('The mail server said no.');

		await page.clock.runFor(10000);
		await expectAccessible(page, '[role="status"][aria-live]');
		await toasts.getByRole('button', { name: 'Try again' }).click();
		await expect(toasts.filter({ hasText: 'Sending the newsletter' })).toHaveCount(1);
	});
});
