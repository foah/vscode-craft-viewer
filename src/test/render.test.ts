import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { artboardViews, figViews, parseFigInfo, renderArgs } from '../render';

// Trimmed output of `figcraft-cli info --json examples/ridgeline-app.figcraft` (v0.21.0).
const INFO = JSON.stringify({
  missingFonts: [],
  name: 'Ridgeline app',
  notes: ['Prototype flows were not imported'],
  pages: [
    {
      frames: [
        { height: 1096.3, id: 349, name: 'Components', type: 'SECTION', width: 853.0 },
        { height: 852.0, id: 68, name: 'Home — Light', type: 'FRAME', width: 393.0 },
      ],
      id: 1,
      name: 'App',
    },
    { frames: [], id: 2, name: 'Notes' },
  ],
});

test('parseFigInfo reads pages, frames and notes', () => {
  const info = parseFigInfo(INFO);
  assert.deepEqual(info.pages, [
    {
      name: 'App',
      frames: [
        { id: '349', name: 'Components', width: 853, height: 1096.3 },
        { id: '68', name: 'Home — Light', width: 393, height: 852 },
      ],
    },
    { name: 'Notes', frames: [] },
  ]);
  assert.deepEqual(info.warnings, ['Prototype flows were not imported']);
});

test('parseFigInfo tolerates broken output', () => {
  assert.deepEqual(parseFigInfo('not json'), { pages: [], warnings: [] });
  assert.deepEqual(parseFigInfo('{"pages":[{"frames":[{"name":"no id"}]},{"name":"P"}]}').pages, [
    { name: 'P', frames: [] },
  ]);
  assert.deepEqual(parseFigInfo('{"missingFonts":["Inter Bold"]}').warnings, ['Missing font: Inter Bold']);
});

test('figViews lists each page, then its frames', () => {
  const views = figViews(parseFigInfo(INFO));
  assert.deepEqual(
    views.map((v) => v.label),
    ['App', 'App › Components (853×1096 px)', 'App › Home — Light (393×852 px)', 'Notes'],
  );
});

test('VectorCraft views render with convert --artboard', () => {
  const [, second] = artboardViews([
    { name: 'Cover', width: 600, height: 800 },
    { name: 'Back', width: 600, height: 800 },
  ]);
  assert.equal(second.label, 'Back (600×800 pt)');
  assert.deepEqual(renderArgs(second, 'in', 'out.png', 'png', 2), ['convert', 'in', 'out.png', '--artboard', '1', '--scale', '2']);
  assert.deepEqual(renderArgs(second, 'in', 'out.svg', 'svg', 2), ['convert', 'in', 'out.svg', '--artboard', '1']);
  assert.deepEqual(renderArgs(undefined, 'in', 'out.svg', 'svg', 1), ['convert', 'in', 'out.svg', '--artboard', '0']);
});

test('FigCraft pages render with render (PNG) or export (SVG), frames with export --node', () => {
  const [page, frame] = figViews(parseFigInfo(INFO));
  assert.deepEqual(renderArgs(page, 'in', 'o.png', 'png', 2), ['render', 'in', '--out', 'o.png', '--page', 'App', '--scale', '2']);
  assert.deepEqual(renderArgs(page, 'in', 'o.svg', 'svg', 1), ['export', 'in', '--out', 'o.svg', '--page', 'App', '--format', 'svg']);
  assert.deepEqual(renderArgs(frame, 'in', 'o.png', 'png', 1.5), [
    'export', 'in', '--out', 'o.png', '--page', 'App', '--node', '349', '--format', 'png', '--scale', '1.5',
  ]);
  assert.deepEqual(renderArgs(frame, 'in', 'o.svg', 'svg', 1), [
    'export', 'in', '--out', 'o.svg', '--page', 'App', '--node', '349', '--format', 'svg',
  ]);
});
