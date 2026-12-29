import { expect, test } from '@playwright/test';

const narrow = { width: 320, height: 800 };
const thumbnail = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"/>';

async function mockYouTube(page) {
  await page.route('https://i.ytimg.com/**', route =>
    route.fulfill({ contentType: 'image/svg+xml', body: thumbnail }));
  await page.route('https://www.youtube-nocookie.com/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<p>Test player</p>' }));
}

async function checkNoOverflow(page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
}

test('design choices fit a narrow screen and carry across pages', async ({ page }) => {
  await mockYouTube(page);
  await page.setViewportSize(narrow);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByText('Preview design', { exact: true }).click();
  await expect(page.getByLabel('Fonts', { exact: true })).toHaveValue('classic');
  await expect(page.getByLabel('Palette', { exact: true })).toHaveValue('slate');
  await expect(page.getByLabel('Appearance', { exact: true })).toHaveValue('dark');
  await page.getByLabel('Appearance', { exact: true }).selectOption('system');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 247, 250)');

  for (const fonts of ['editorial', 'system', 'classic']) {
    await page.getByLabel('Fonts', { exact: true }).selectOption(fonts);
    for (const palette of ['paper', 'slate', 'clay']) {
      await page.getByLabel('Palette', { exact: true }).selectOption(palette);
      for (const appearance of ['light', 'dark']) {
        await page.getByLabel('Appearance', { exact: true }).selectOption(appearance);
        await expect(page.locator('html')).toHaveAttribute('data-scheme', appearance);
        await page.evaluate(async () => { await document.fonts.ready; });
        await checkNoOverflow(page);
      }
    }
  }

  await page.getByRole('navigation').getByRole('link', { name: 'Speaking' }).click();
  await expect(page.getByRole('heading', { name: 'Speaking', level: 1 })).toBeVisible();
  await page.getByText('Preview design', { exact: true }).click();
  await expect(page.getByLabel('Fonts', { exact: true })).toHaveValue('classic');
  await expect(page.getByLabel('Palette', { exact: true })).toHaveValue('clay');
  await expect(page.getByLabel('Appearance', { exact: true })).toHaveValue('dark');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await expect(page.locator('h1')).toHaveCSS('font-family', /Source Serif 4/);
  await checkNoOverflow(page);
});

test('the homepage intro leads to a lightweight list of selected talks', async ({ page }) => {
  await page.setViewportSize(narrow);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hi, I’m Arthur.');
  await page.getByRole('link', { name: 'Selected talks' }).click();
  await expect(page).toHaveURL(/#selected-talks$/);
  const featured = page.getByRole('region', { name: 'Selected talks' });
  await expect(featured.getByRole('link', { name: /^Built With/ })).toBeVisible();
  await expect(page.locator('.video-preview, iframe')).toHaveCount(0);
  await checkNoOverflow(page);
});

test('the intro keeps the role secondary and gives the greeting room on larger screens', async ({ page }) => {
  const heading = page.getByRole('heading', { name: 'Hi, I’m Arthur.' });
  const role = page.getByText('Executive Distinguished Engineer (VP)', { exact: true });
  await page.setViewportSize(narrow);
  await page.goto('/');
  const fontSize = locator => locator.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  const mobileSize = await fontSize(heading);
  expect(await fontSize(role)).toBeLessThan(mobileSize);
  await checkNoOverflow(page);

  await page.setViewportSize({ width: 1920, height: 1080 });
  const desktopSize = await fontSize(heading);
  expect(desktopSize).toBeGreaterThan(mobileSize * 1.5);
  expect(await fontSize(role)).toBeLessThan(desktopSize);
  const headingBox = await heading.boundingBox();
  const roleBox = await role.boundingBox();
  expect(roleBox.y).toBeGreaterThanOrEqual(headingBox.y + headingBox.height);
  expect((await page.locator('main').boundingBox()).width).toBeGreaterThan(900);
  await expect(page.getByRole('link', { name: 'Selected talks' })).toBeInViewport();
  await checkNoOverflow(page);
});

test('the ribbon is a shared edge-to-edge backdrop, not a box around the intro', async ({ page }) => {
  await mockYouTube(page);
  for (const viewport of [narrow, { width: 1200, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const path of ['/', '/speaking/', '/about/']) {
      await page.goto(path);
      const backdrop = page.locator('body > .site-backdrop');
      const artwork = backdrop.locator('img');
      await expect(artwork).toHaveAttribute('src', /\/ribbon\.[a-f0-9]+\.svg$/);
      await expect.poll(() => artwork.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      expect(await backdrop.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    }
  }
});

test('the mobile archive links to recordings and detail pages load players on demand', async ({ page }) => {
  await mockYouTube(page);
  await page.setViewportSize(narrow);
  await page.goto('/speaking/');
  await expect(page.getByRole('link', { name: /^Play Built With/ })).toBeHidden();
  await checkNoOverflow(page);
  await page.getByRole('link', { name: /^Watch recording: Built With/ }).click();
  await expect(page).toHaveURL(/#recordings$/);
  const recordings = page.getByRole('region', { name: 'Recordings' });
  await expect(page.locator('iframe')).toHaveCount(0);
  await recordings.getByRole('link', { name: /Play Built With.*GitHub Universe/ }).press('Enter');
  const frame = recordings.locator('iframe');
  await expect(frame).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/EnHcoNZ9umY\?/);
  await expect(frame.contentFrame().getByText('Test player')).toBeVisible();
  await expect(frame).toBeFocused();
  await checkNoOverflow(page);
});

test('desktop archive previews are wide and sit below the talk information', async ({ page }) => {
  await mockYouTube(page);
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/speaking/');
  const preview = page.getByRole('link', { name: /^Play Built With/ });
  const row = page.locator('.talk').filter({ has: preview });
  await expect(preview).toBeVisible();
  const info = await row.locator('.meta').boundingBox();
  const video = await preview.boundingBox();
  expect(video.y).toBeGreaterThanOrEqual(info.y + info.height);
  expect(video.width).toBeGreaterThan(480);
  expect(video.width / video.height).toBeCloseTo(16 / 9, 2);
});

test('the archive keeps timed recordings and detail pages show alternate versions', async ({ page }) => {
  await mockYouTube(page);
  await page.goto('/speaking/');
  await expect(page.getByRole('link', { name: /^Built With/, exact: false })).toHaveCount(1);
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('link', { name: /^Play Chef, Test Kitchen/ }).click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /embed\/IEQUfo0eUiI\?.*&start=241/);

  await page.getByRole('heading', { name: 'Test Driven Infrastructure', exact: true }).getByRole('link').click();
  await expect(page.getByRole('heading', { name: 'Abstract' })).toBeVisible();
  const recordings = page.getByRole('region', { name: 'Recordings' });
  await expect(recordings.getByRole('link', { name: /^Play/ })).toHaveCount(2);
  await expect(recordings.getByRole('link', { name: 'Watch externally: FullStack Toronto' }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=ACyURqOeGxM');
  await expect(page.getByRole('region', { name: 'Slides' }).getByRole('link')).toHaveCount(2);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the default design and external video links work without the picker', async ({ page }) => {
    await mockYouTube(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.getByText('Preview design', { exact: true })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Selected talks' })).toHaveCSS('font-family', /Source Serif 4/);
    await expect(page.locator('h1')).toHaveCSS('font-family', /Source Serif 4/);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(22, 29, 41)');
    await expect(page.locator('.intro-location')).toHaveCSS('color', 'rgb(173, 196, 255)');
    await page.goto('/speaking/');
    await expect(page.getByRole('link', { name: /^Play Built With/ }))
      .toHaveAttribute('href', 'https://www.youtube.com/watch?v=EnHcoNZ9umY');
    await page.goto('/speaking/containerized-workstations/');
    await expect(page.getByRole('link', { name: 'Watch externally: DevOpsDays Toronto' }))
      .toHaveAttribute('href', 'https://vimeo.com/107053077');
  });
});
