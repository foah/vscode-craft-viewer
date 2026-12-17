// End-to-end check, run in CI on Windows, macOS and Linux for each app:
// download the app's latest CLI for this machine, then render a sample to PNG and SVG
// with the same arguments the preview uses.
// Usage: node out/test/e2e.js <vectorcraft|figcraft> [sample]

import { mkdtemp, readFile, rm } from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { appById } from '../apps';
import { readArtboards } from '../document';
import { findLatestRelease, installRelease, run } from '../download';
import { artboardViews, figViews, parseFigInfo, renderArgs, type View } from '../render';

const SAMPLES: Record<string, string> = {
  vectorcraft: 'neon-drive.vectorcraft',
  figcraft: 'ridgeline-app.figcraft',
};

async function main(): Promise<void> {
  const app = appById(process.argv[2] ?? '');
  if (!app) {
    throw new Error(`usage: e2e.js <${Object.keys(SAMPLES).join('|')}> [sample]`);
  }
  const root = path.resolve(__dirname, '..', '..');
  const sample = path.resolve(process.argv[3] ?? path.join(root, 'samples', SAMPLES[app.id]));
  const work = await mkdtemp(path.join(os.tmpdir(), `craft-viewer-e2e-${app.id}-`));
  try {
    const release = await findLatestRelease(app, process.platform, process.arch);
    console.log(`${app.name} ${release.tag}: ${release.archive.name} (${(release.archive.size / 1048576).toFixed(0)} MB)`);

    let lastPercent = -10;
    const cli = await installRelease(app, release, path.join(work, 'cli'), process.platform, (e) => {
      if (e.stage === 'download') {
        const percent = Math.floor((e.done / e.total) * 100);
        if (percent >= lastPercent + 10) {
          lastPercent = percent;
          console.log(`  download ${percent}%`);
        }
      } else {
        console.log(`  ${e.stage}`);
      }
    });
    console.log(`cli: ${cli.cliPath}`);
    console.log((await run(cli.cliPath, ['--version'], 60_000)).trim());

    let views: View[];
    if (app.id === 'figcraft') {
      views = figViews(parseFigInfo(await run(cli.cliPath, ['info', '--json', sample], 120_000)));
    } else {
      views = artboardViews(readArtboards(await readFile(sample)));
    }
    if (views.length === 0) throw new Error('the sample lists nothing to render');
    console.log(`views: ${views.map((v) => v.label).join(' | ')}`);

    // The first view, and the last one (a frame for FigCraft).
    for (const view of new Set([views[0], views[views.length - 1]])) {
      const png = path.join(work, 'out.png');
      await run(cli.cliPath, renderArgs(view, sample, png, 'png', 1), 120_000);
      const pngBytes = await readFile(png);
      if (pngBytes.subarray(1, 4).toString('latin1') !== 'PNG') throw new Error(`${view.label}: output is not a PNG`);
      console.log(`${view.label}: png ${pngBytes.readUInt32BE(16)}x${pngBytes.readUInt32BE(20)}, ${pngBytes.length} bytes`);

      const svg = path.join(work, 'out.svg');
      await run(cli.cliPath, renderArgs(view, sample, svg, 'svg', 1), 120_000);
      const svgText = await readFile(svg, 'utf8');
      if (!svgText.includes('<svg')) throw new Error(`${view.label}: output is not an SVG`);
      console.log(`${view.label}: svg ${svgText.length} chars`);
      await rm(png, { force: true });
      await rm(svg, { force: true });
    }
    console.log('OK');
  } finally {
    await rm(work, { recursive: true, force: true }).catch(() => undefined);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
