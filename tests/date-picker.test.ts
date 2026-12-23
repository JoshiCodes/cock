import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, openCase, openExample } from './helpers.js';

test.use({ locale: 'en-GB', timezoneId: 'America/Los_Angeles' });

// Late evening in Los Angeles is already the 24th in UTC; today is still the 23rd.
test.beforeEach(({ page }) => page.clock.setFixedTime('2026-12-24T05:00:00Z'));

const focusedDay = (page: Page) => page.locator('[data-day]:focus');

test.describe('Calendar', () => {
	test.beforeEach(({ page }) => openExample(page, 'calendar'));

	const single = (page: Page) => page.getByRole('group', { name: 'Delivery day' });
	const range = (page: Page) => page.getByRole('group', { name: 'Holiday' });

	test('marks today where the visitor is, not in UTC', async ({ page }) => {
		await expect(single(page).locator('[aria-current="date"]')).toHaveAttribute(
			'data-day',
			'2026-12-23'
		);
	});

	test('keys move by day, week, month and year', async ({ page }) => {
		await single(page).locator('[data-day="2026-12-23"]').focus();
		for (const [key, day] of [
			['ArrowRight', '2026-12-24'],
			['ArrowDown', '2026-12-31'],
			['PageDown', '2027-01-31'],
			// February is shorter; the day stays in the month.
			['PageDown', '2027-02-28'],
			['Home', '2027-02-22'],
			['End', '2027-02-28'],
			['Shift+PageUp', '2026-02-28'],
			['ArrowUp', '2026-02-21']
		]) {
			await page.keyboard.press(key);
			await expect(focusedDay(page)).toHaveAttribute('data-day', day);
		}
	});

	test('arrow keys follow the reading direction', async ({ page }) => {
		const arabic = page.getByRole('group', { name: 'العربية' });
		await arabic.locator('[data-day="2026-12-23"]').focus();
		await page.keyboard.press('ArrowLeft');
		await expect(focusedDay(page)).toHaveAttribute('data-day', '2026-12-24');
	});

	test('unavailable days can be reached but not picked', async ({ page }) => {
		await single(page).locator('[data-day="2026-12-26"]').focus();
		await page.keyboard.press('Enter');
		await expect(page.getByText('No eggs ordered yet.')).toBeVisible();

		await page.keyboard.press('ArrowLeft');
		await expect(focusedDay(page)).toHaveAttribute('data-day', '2026-12-25');
		await page.keyboard.press('Enter');
		await expect(page.getByText('Eggs arrive on 2026-12-25.')).toBeVisible();
	});

	test('the title leads to months and years and back', async ({ page }) => {
		const title = single(page).getByRole('button', { name: /choose month and year/ });
		await title.click();
		await title.click();
		await single(page).getByRole('button', { name: '2024', exact: true }).click();
		await single(page).getByRole('button', { name: 'February 2024' }).click();
		await expect(focusedDay(page)).toHaveAttribute('data-day', '2024-02-01');
	});

	test('a range can be picked backwards', async ({ page }) => {
		await range(page).locator('[data-day="2027-01-06"]').click();
		await expect(page.getByText('Who feeds the hens?')).toBeVisible();
		await range(page).locator('[data-day="2026-12-28"]').click();
		await expect(page.getByText('from 2026-12-28 to 2027-01-06')).toBeVisible();
	});

	test('has no axe violations', async ({ page }) => {
		await range(page).locator('[data-day="2027-01-06"]').click();
		await range(page).locator('[data-day="2026-12-28"]').click();
		await expectAccessible(page, '[aria-label="Holiday"]');
		await expectAccessible(page, '[aria-label="Delivery day"]');
	});
});

test.describe('DatePicker', () => {
	const input = (page: Page) => page.getByRole('combobox', { name: 'Hatching day' });
	const panel = (page: Page) => page.getByRole('dialog', { name: 'Calendar' });

	test.describe('on the site', () => {
		test.beforeEach(({ page }) => openExample(page, 'date-picker'));

		for (const [typed, day] of [
			['24/12/2026', '2026-12-24'],
			['24.12', '2026-12-24'],
			['1-2-84', '1984-02-01'],
			['2027-03-04', '2027-03-04']
		]) {
			test(`reads "${typed}"`, async ({ page }) => {
				await input(page).fill(typed);
				await input(page).press('Enter');
				await expect(page.getByText(`Bound value: ${day}`)).toBeVisible();
			});
		}

		test('keeps a day that does not exist, marks it and empties the value', async ({ page }) => {
			await input(page).fill('24/12/2026');
			await input(page).press('Enter');
			await input(page).fill('31/02/2027');
			await input(page).blur();
			await expect(input(page)).toHaveValue('31/02/2027');
			await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
			await expect(page.getByText('Bound value')).toHaveCount(0);
		});

		test('arrow down enters the calendar, Enter picks and returns', async ({ page }) => {
			await input(page).fill('24/12/2026');
			await input(page).press('ArrowDown');
			await expect(focusedDay(page)).toHaveAttribute('data-day', '2026-12-24');
			await page.keyboard.press('ArrowRight');
			await page.keyboard.press('Enter');
			await expect(panel(page)).toHaveCount(0);
			await expect(input(page)).toBeFocused();
			await expect(input(page)).toHaveValue('25/12/2026');
		});

		test('follows the locale and submits ISO', async ({ page }) => {
			const german = page.getByLabel('Liefertermin');
			await expect(german).toHaveAttribute('placeholder', 'TT.MM.JJJJ');

			// Before `min`.
			await german.fill('24.12.2026');
			await german.press('Enter');
			await expect(german).toHaveAttribute('aria-invalid', 'true');
			await expect(page.locator('input[name="delivery"]')).toHaveCount(0);

			await german.fill('5.1.27');
			await german.press('Enter');
			await expect(german).toHaveValue('05.01.2027');
			await expect(page.locator('input[name="delivery"]')).toHaveValue('2027-01-05');
		});

		test('has no axe violations', async ({ page }) => {
			await input(page).click();
			await expect(panel(page)).toBeVisible();
			await expectAccessible(page, '[role="dialog"]');
			await expectAccessible(page, 'div:has(> [aria-label="Hatching day"])');
		});
	});

	test('inside a popover in a modal, only the calendar closes', async ({ page }) => {
		await openCase(page, 'date-picker-in-popover');
		await page.getByRole('button', { name: 'Open popover' }).click();
		const day = page.getByRole('combobox', { name: 'Day' });

		await day.click();
		await expect(panel(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(panel(page)).toHaveCount(0);
		await expect(day).toBeVisible();

		await day.click();
		await panel(page).locator('[data-day="2026-12-25"]').click();
		await expect(panel(page)).toHaveCount(0);
		await expect(page.getByText('Picked 2026-12-25')).toBeVisible();
	});
});
