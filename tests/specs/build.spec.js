import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const recordings = {
  'built-with-why-developer-experience-matters': ['EnHcoNZ9umY', 'mLh6p7l2tDk'],
  'ci-cd-framework-innersource-story': ['k8RtfbBIk3c'],
  'deep-work': ['5qE5jC8UdNY'],
  'from-commit-to-production-and-beyond-the-continuous-delivery-pipeline': ['28HyNev82gQ', 'geaS61EdYtQ'],
  'test-driven-infrastructure': ['BuWOjuZC2wo', 'ACyURqOeGxM'],
};

let destination;
const html = (...parts) => readFileSync(join(destination, ...parts, 'index.html'), 'utf8');

test.beforeAll(() => {
  destination = mkdtempSync(join(tmpdir(), 'maltson-hugo-'));
  execFileSync('hugo', ['--minify', '--panicOnWarning', '--destination', destination], { cwd: root });
});

test.afterAll(() => {
  if (destination) rmSync(destination, { recursive: true, force: true });
});

test('production has social metadata but no design picker or preview assets', () => {
  expect(html()).toMatch(/rel="?canonical"? href="?https:\/\/maltson\.com\/"?>/);
  expect(html('speaking')).toMatch(/property="?og:title"? /);
  for (const page of [html(), html('about'), html('speaking'), html('speaking', 'deep-work')]) {
    expect(page).not.toMatch(/Preview design|preview\.css|\/js\/preview\.js/);
  }
});

test('each talk appears once in the archive and keeps its abstract and recordings', () => {
  const archive = html('speaking');
  const slugs = readdirSync(join(destination, 'speaking'), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  expect(slugs).toEqual(expect.arrayContaining(Object.keys(recordings)));
  expect(archive).not.toMatch(/<h2[^>]*>20\d{2}<\//);
  const { order } = JSON.parse(readFileSync(join(root, 'data', 'speaking.json'), 'utf8'));
  const displayed = Array.from(archive.matchAll(/href=\/speaking\/([^/ >]+)\/(?=[ >])/g), match => match[1]);
  expect(displayed.slice(0, order.length)).toEqual(order);
  for (const slug of slugs) {
    expect(archive.match(new RegExp(`href=/speaking/${slug}/(?=[ >])`, 'g'))).toHaveLength(1);
    expect(html('speaking', slug)).toContain('id=abstract>Abstract');
    for (const id of recordings[slug] ?? []) {
      expect(html('speaking', slug)).toContain(`https://www.youtube.com/watch?v=${id}`);
    }
  }
});
