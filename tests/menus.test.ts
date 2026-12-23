import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, openExample } from './helpers.js';

const item = (page: Page, name: string) => page.getByRole('menuitem', { name });

test.describe('DropdownMenu', () => {
	test.beforeEach(({ page }) => openExample(page, 'dropdown-menu'));

	const trigger = (page: Page) => page.getByRole('button', { name: 'Options' });

	test('reports its state on the trigger and focuses the first item', async ({ page }) => {
		await expect(trigger(page)).toHaveAttribute('aria-haspopup', 'menu');
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');

		await trigger(page).click();
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
		await expect(item(page, 'Edit')).toBeFocused();
	});

	test('opens from the keyboard', async ({ page }) => {
		await trigger(page).focus();
		await page.keyboard.press('Enter');
		await expect(item(page, 'Edit')).toBeFocused();
	});

	test('arrow keys wrap, Home and End jump', async ({ page }) => {
		await trigger(page).click();
		await expect(item(page, 'Edit')).toBeFocused();

		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Delete')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Edit')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Duplicate')).toBeFocused();
		await page.keyboard.press('End');
		await expect(item(page, 'Delete')).toBeFocused();
		await page.keyboard.press('Home');
		await expect(item(page, 'Edit')).toBeFocused();
	});

	test('Escape closes and returns focus to the trigger', async ({ page }) => {
		await trigger(page).click();
		await expect(item(page, 'Edit')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
	});

	test('Tab closes', async ({ page }) => {
		await trigger(page).click();
		await expect(item(page, 'Edit')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('menu')).toHaveCount(0);
	});

	test('picking an item runs it once, closes and restores focus', async ({ page }) => {
		await trigger(page).click();
		await expect(item(page, 'Edit')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');

		await expect(page.getByText('Duplicated', { exact: true })).toHaveCount(1);
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
	});

	test('a press outside or on the trigger closes it', async ({ page }) => {
		await trigger(page).click();
		await expect(page.getByRole('menu')).toBeVisible();
		await page.getByRole('heading', { level: 1 }).click();
		await expect(page.getByRole('menu')).toHaveCount(0);

		await trigger(page).click();
		await expect(page.getByRole('menu')).toBeVisible();
		await trigger(page).click();
		await expect(page.getByRole('menu')).toHaveCount(0);
	});

	test('has no axe violations', async ({ page }) => {
		await trigger(page).click();
		await expect(page.getByRole('menu')).toBeVisible();
		await expectAccessible(page, '[role="menu"]');
	});
});

test.describe('ContextMenu', () => {
	test.beforeEach(({ page }) => openExample(page, 'context-menu'));

	const area = (page: Page) =>
		page.locator('[tabindex="0"]').filter({ hasText: 'Mabel is minding her own business.' });

	test('opens at the pointer', async ({ page }) => {
		await area(page).scrollIntoViewIfNeeded();
		const box = (await area(page).boundingBox())!;
		const x = Math.round(box.x + 20);
		const y = Math.round(box.y + 20);
		await page.mouse.click(x, y, { button: 'right' });

		const menu = page.getByRole('menu', { name: 'Context menu' });
		await expect(menu).toBeVisible();
		await expect(menu).toHaveCSS('left', `${x}px`);
	});

	test('stays on screen when opened near the edge', async ({ page }) => {
		await page.setViewportSize({ width: 400, height: 500 });
		await area(page).scrollIntoViewIfNeeded();
		const box = (await area(page).boundingBox())!;
		await area(page).click({ button: 'right', position: { x: box.width - 5, y: box.height - 5 } });

		await expect(page.getByRole('menu')).toBeInViewport({ ratio: 1 });
	});

	test('Shift+F10 opens it on the first item, Escape goes back', async ({ page }) => {
		await area(page).focus();
		await page.keyboard.press('Shift+F10');
		await expect(item(page, 'Collect eggs')).toBeFocused();

		await page.keyboard.press('Escape');
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(area(page)).toBeFocused();
	});

	test('arrow keys skip the disabled item and wrap', async ({ page }) => {
		await area(page).click({ button: 'right' });
		await expect(item(page, 'Ask for her opinion')).toBeDisabled();
		await expect(page.getByRole('menu')).toBeFocused();

		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Collect eggs')).toBeFocused();
		await page.keyboard.press('End');
		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Introduce to the rooster')).toBeFocused();
		await page.keyboard.press('End');
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Collect eggs')).toBeFocused();
	});

	test('ArrowUp right after a right click goes to the last item', async ({ page }) => {
		await area(page).click({ button: 'right' });
		await expect(page.getByRole('menu')).toBeFocused();
		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Send to the soup')).toBeFocused();
	});

	test('picking an item runs it and closes', async ({ page }) => {
		await area(page).click({ button: 'right' });
		await item(page, 'Collect eggs').click();
		await expect(page.getByText('Seven eggs. She has been busy.').first()).toBeVisible();
		await expect(page.getByRole('menu')).toHaveCount(0);
	});

	test('a press outside or a scroll closes it', async ({ page }) => {
		await area(page).click({ button: 'right' });
		await expect(page.getByRole('menu')).toBeVisible();
		await page.mouse.click(5, 300);
		await expect(page.getByRole('menu')).toHaveCount(0);

		await area(page).click({ button: 'right' });
		await expect(page.getByRole('menu')).toBeVisible();
		await page.mouse.wheel(0, 200);
		await expect(page.getByRole('menu')).toHaveCount(0);
	});

	test('has no axe violations', async ({ page }) => {
		await area(page).click({ button: 'right' });
		await expect(page.getByRole('menu')).toBeVisible();
		await expectAccessible(page, '[role="menu"]');
	});
});
