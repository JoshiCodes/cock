import { expect, test } from '@playwright/test';
import { expectAccessible, openExample } from './helpers.js';

const file = (name: string, mimeType: string, size = 10) => ({
	name,
	mimeType,
	buffer: Buffer.alloc(size)
});

test('FileDrop names the files it turns down and keeps the rest', async ({ page }) => {
	await openExample(page, 'file-drop');
	const box = page.locator('label', { hasText: 'JPG or PNG, up to 2 MB each' });
	const input = box.locator('input[type="file"]');

	await input.setInputFiles([
		file('menu.docx', 'application/msword'),
		file('evening.jpg', 'image/jpeg', 3 * 1024 * 1024),
		file('noon.jpg', 'image/jpeg')
	]);
	await expect(box.getByRole('alert').locator('p')).toHaveText([
		'menu.docx is the wrong file type.',
		'evening.jpg is over 2 MB.'
	]);
	await expect(page.getByText('noon.jpg', { exact: true })).toBeVisible();
	await expectAccessible(page, 'label:has([role="alert"])');

	await input.setInputFiles([1, 2, 3, 4, 5].map((n) => file(`scan-${n}.tiff`, 'image/tiff')));
	await expect(box.getByRole('alert')).toContainText('And 2 more.');

	await input.setInputFiles(file('night.png', 'image/png'));
	await expect(box.getByRole('alert')).toHaveCount(0);
});
