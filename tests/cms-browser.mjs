import { createRequire } from 'node:module';
import { cp } from 'node:fs/promises';
const { chromium } = createRequire(
  process.env.CMS_BROWSER_DEPS || '/tmp/cms-browser-deps/package.json',
)('@playwright/test');
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:3100';
const password = 'ci-only-editor-password-no-real-data';
await cp('public', '.next/standalone/public', { recursive: true });
await cp('.next/static', '.next/standalone/.next/static', { recursive: true });
const server = spawn(process.execPath, ['.next/standalone/server.js'], {
  env: {
    ...process.env,
    HOSTNAME: '127.0.0.1',
    PORT: '3100',
    SITE_URL: origin,
    GALLERY_ADMIN_PASSWORD: password,
  },
  stdio: 'inherit',
});
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(origin + '/api/health')).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  assert.ok(ready, 'server starts');
  browser = await chromium.launch({ channel: process.env.CMS_BROWSER_CHANNEL });
  const context = await browser.newContext();
  context.setDefaultTimeout(12000);
  const page = await context.newPage();
  for (const route of [
    '/',
    '/about',
    '/services',
    '/mobile',
    '/events',
    '/gallery',
    '/connect',
    '/items',
    '/capobello',
    '/recommended-tools',
    '/explore',
  ]) {
    const response = await page.goto(origin + route);
    assert.equal(response.status(), 200, route);
    assert.ok(await page.locator('h1').count(), route + ' has a heading');
  }
  await page.goto(origin + '/admin');
  await page.waitForURL('**/admin/login');
  await page.goto(origin + '/admin/preview/home');
  await page.waitForURL('**/admin/login');
  await page.getByLabel('Website password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/admin');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
    'editor fits a phone screen',
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByText('Search & social sharing', { exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Search title', exact: true })
    .fill('CI private draft title');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Draft saved.' }).waitFor();
  const publicContext = await browser.newContext();
  const publicPage = await publicContext.newPage();
  await publicPage.goto(origin);
  assert.notEqual(await publicPage.title(), 'CI private draft title');
  const preview = await page.context().newPage();
  await preview.goto(origin + '/admin/preview/home');
  await preview.getByText('Private saved draft', { exact: false }).waitFor();
  await page
    .getByRole('button', { name: 'Publish changes', exact: true })
    .click();
  await page.getByRole('status').filter({ hasText: 'Published.' }).waitFor();
  await publicPage.reload();
  assert.equal(await publicPage.title(), 'CI private draft title');
  await page
    .getByText('Restore an earlier published version', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Restore as draft', exact: true })
    .click();
  await page
    .getByRole('status')
    .filter({ hasText: 'Previous version restored' })
    .waitFor();
  await publicPage.reload();
  assert.equal(await publicPage.title(), 'CI private draft title');
  await page
    .getByRole('button', { name: 'Publish changes', exact: true })
    .click();
  await page.getByRole('status').filter({ hasText: 'Published.' }).waitFor();
  await publicPage.reload();
  assert.notEqual(await publicPage.title(), 'CI private draft title');
  await page.getByText('Upload a website photo', { exact: true }).click();
  await page.locator('input[name=photo]').setInputFiles({
    name: 'cms-test.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await page
    .locator('form')
    .filter({ has: page.locator('input[name=photo]') })
    .getByLabel('Description', { exact: true })
    .fill('CI upload fixture');
  await page.getByRole('button', { name: 'Upload photo', exact: true }).click();
  await page
    .getByRole('status')
    .filter({ hasText: 'Photo uploaded.' })
    .waitFor();
  assert.ok(
    await page
      .getByRole('option', { name: 'CI upload fixture', exact: true })
      .count(),
  );
  await page.getByRole('link', { name: 'About Los', exact: true }).click();
  await page
    .locator('.cms-section')
    .filter({ has: page.locator('summary', { hasText: 'About Los' }) })
    .locator('summary')
    .first()
    .click();
  const photo = page.locator('#section-introduction .cms-photo-field');
  await photo
    .getByRole('combobox')
    .selectOption({ label: 'CI upload fixture' });
  await photo.getByRole('textbox').fill('CMS test uploaded image');
  await page
    .getByRole('button', { name: 'Publish changes', exact: true })
    .click();
  await page.getByRole('status').filter({ hasText: 'Published.' }).waitFor();
  await publicPage.goto(origin + '/about');
  const uploaded = publicPage.getByRole('img', {
    name: 'CMS test uploaded image',
    exact: true,
  });
  await uploaded.waitFor();
  const uploadedSrc = await uploaded.getAttribute('src');
  assert.equal(
    (await fetch(origin + (await uploaded.getAttribute('src')))).status,

    200,
  );
  // Reproduce common phone workflows against an isolated database.
  const button = (name) => page.getByRole('button', { name, exact: true });
  const field = (name) => page.locator('[name="fields.' + name + '"]');
  const status = (msg) =>
    page.getByRole('status').filter({ hasText: msg }).waitFor();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(origin + '/admin');
  await page.getByText('Homepage introduction', { exact: true }).click();
  await field('hero.heading').fill('A headline worth keeping');
  await field('hero.href').fill('loscuts.com/book');
  await button('Save draft').click();
  await status('Button destination');
  assert.equal(
    await field('hero.heading').inputValue(),
    'A headline worth keeping',
  );
  await field('hero.href').fill('/services');
  await button('Save & preview').click();
  await page.waitForURL('**/admin/preview/home');
  await page.getByText('A headline worth keeping', { exact: true }).waitFor();
  await publicPage.goto(origin);
  assert.ok(
    !(await publicPage.locator('body').innerText()).includes(
      'A headline worth keeping',
    ),
  );
  await page.goto(origin + '/admin?id=items');
  await page.getByText('Styling kit', { exact: true }).click();
  await field('kit.name').fill('Keep my product name');
  const product = page.locator('#section-kit .cms-photo-field');
  await product.getByRole('button', { name: 'Browse photos' }).click();
  await page.getByLabel('Find a photo').fill('CI upload fixture');
  await page.getByRole('button', { name: 'CI upload fixture' }).click();
  assert.equal(
    await product.locator(':scope > img').getAttribute('src'),
    uploadedSrc,
  );
  await product
    .locator('input[type=file]')
    .setInputFiles('public/media/gallery/work-01.webp');
  await status('Photo uploaded.');
  const newPhoto = await product.locator(':scope > img').getAttribute('src');
  assert.notEqual(newPhoto, uploadedSrc);
  assert.equal(await field('kit.name').inputValue(), 'Keep my product name');
  await button('Save draft').click();
  await status('Draft saved.');
  assert.equal((await fetch(origin + newPhoto)).status, 404);
  await page.reload();
  assert.equal(await field('kit.name').inputValue(), 'Keep my product name');
  assert.equal(
    await product.locator(':scope > img').getAttribute('src'),
    newPhoto,
  );
  await page.getByLabel('Find text or a section').fill('brings you back');
  await page.locator('.cms-find a').first().click();
  await field('reviews.heading').fill('Private review heading');
  await button('Save draft').click();
  await status('Draft saved.');
  await preview.goto(origin + '/admin/preview/explore');
  await preview.getByText('Private review heading', { exact: true }).waitFor();
  await publicPage.goto(origin + '/explore');
  assert.equal(await publicPage.locator('#reviews blockquote').count(), 2);
  assert.ok(
    !(await publicPage.locator('body').innerText()).includes(
      'Private review heading',
    ),
  );
  await page.goto(origin + '/admin?id=site');
  await page.getByText('Navigation and branding', { exact: true }).click();
  await field('navigation.brand').fill('Draft brand');
  await button('Save draft').click();
  await status('Draft saved.');
  await preview.goto(origin + '/admin/preview/site');
  await preview
    .locator('.lc-wordmark')
    .filter({ hasText: 'Draft brand' })
    .waitFor();
  await publicPage.reload();
  await publicPage.goto(origin);
  assert.ok(
    !(await publicPage.locator('body').innerText()).includes('Draft brand'),
  );
  await page.goto(origin + '/admin?id=services');
  await page.getByText('Service menu', { exact: true }).click();
  const list = page.locator('.cms-list').first();
  await list.getByRole('button', { name: 'Add item' }).click();
  const last = list.locator('details').last();
  await last.getByLabel('Service name').fill('New service');
  await last.getByLabel('Booking link').fill('/book');
  await last.getByRole('button', { name: 'Move up' }).click();
  await button('Save draft').click();
  await status('Draft saved.');
  await page.reload();
  assert.equal(
    await list.locator('details summary').nth(-2).textContent(),
    'New service',
  );
  await page.getByText('Create a page', { exact: true }).click();
  await page.getByLabel('Page name', { exact: true }).fill('Test new page');
  await page.getByLabel('Page address', { exact: true }).fill('test-new-page');
  await button('Create draft').click();
  await page.getByRole('heading', { name: 'Test new page' }).waitFor();
  assert.equal((await fetch(origin + '/test-new-page')).status, 404);
  await button('Add section').click();
  await page
    .locator('.cms-section[open]')
    .last()
    .getByLabel('Heading', { exact: true })
    .fill('Another section');
  await button('Publish changes').click();
  await status('Published.');
  await publicPage.goto(origin + '/test-new-page');
  await publicPage.getByText('Another section', { exact: true }).waitFor();
  await page.goto(origin + '/admin/gallery');
  const cards = page.locator('.manager-grid article');
  await cards.first().waitFor();
  const lastTitle = await cards.last().locator('strong').innerText();
  await cards.last().getByRole('button', { name: 'Move to first' }).click();
  await status('Photo order saved.');
  await page.reload();
  assert.equal(await cards.first().locator('strong').innerText(), lastTitle);
  await page.goto(origin + '/admin');
  console.log(
    'Verified mobile recovery, inline upload, image privacy, Explore, menu previews, reordering, new pages and gallery ordering.',
  );
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.goto(origin + '/admin');
  await page.waitForURL('**/admin/login');
  console.log(
    'Browser checks passed: public routes, protected login/preview, draft privacy, publish, restoration, upload, public media and sign-out.',
  );
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
