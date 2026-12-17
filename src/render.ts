// What a preview can show for each app, and the CLI arguments that render it.
// Pure (no `vscode` import) so it can be unit-tested with node:test.

export type Format = 'png' | 'svg';

/** One entry of the preview's picker. */
export type View =
  /** A VectorCraft artboard, by index. */
  | { kind: 'artboard'; index: number; label: string }
  /** A whole FigCraft page with its background. */
  | { kind: 'page'; page: string; label: string }
  /** A top-level FigCraft frame or section. */
  | { kind: 'node'; page: string; id: string; label: string };

export interface Artboard {
  name: string;
  width: number;
  height: number;
}

export interface FigPage {
  name: string;
  frames: { id: string; name: string; width: number; height: number }[];
}

export interface FigInfo {
  pages: FigPage[];
  /** Missing fonts and import notes, shown as warnings. */
  warnings: string[];
}

export function artboardViews(boards: Artboard[]): View[] {
  return boards.map((b, index) => ({
    kind: 'artboard',
    index,
    label: `${b.name} (${Math.round(b.width)}×${Math.round(b.height)} pt)`,
  }));
}

/** Each page, followed by its top-level frames. */
export function figViews(info: FigInfo): View[] {
  const views: View[] = [];
  for (const page of info.pages) {
    views.push({ kind: 'page', page: page.name, label: page.name });
    for (const frame of page.frames) {
      views.push({
        kind: 'node',
        page: page.name,
        id: frame.id,
        label: `${page.name} › ${frame.name} (${Math.round(frame.width)}×${Math.round(frame.height)} px)`,
      });
    }
  }
  return views;
}

/**
 * Arguments for the app's CLI that write `view` of `input` to `output`. `view` is undefined
 * when the document lists nothing to pick from: the CLI's default is then rendered.
 */
export function renderArgs(
  view: View | undefined,
  input: string,
  output: string,
  format: Format,
  scale: number,
): string[] {
  const scaleArgs = format === 'png' ? ['--scale', String(scale)] : [];
  switch (view?.kind) {
    case undefined:
    case 'artboard':
      // vectorcraft-cli convert IN OUT [--artboard N] [--scale S]
      return ['convert', input, output, '--artboard', String(view?.index ?? 0), ...scaleArgs];
    case 'page':
      // figcraft-cli: `render` draws the page with its background; it writes raster formats only.
      return format === 'png'
        ? ['render', input, '--out', output, '--page', view.page, ...scaleArgs]
        : ['export', input, '--out', output, '--page', view.page, '--format', 'svg'];
    case 'node':
      return ['export', input, '--out', output, '--page', view.page, '--node', view.id, '--format', format, ...scaleArgs];
  }
}

/** `figcraft-cli info --json` output → pages, frames and warnings. */
export function parseFigInfo(stdout: string): FigInfo {
  let json: any;
  try {
    json = JSON.parse(stdout);
  } catch {
    return { pages: [], warnings: [] };
  }
  const pages: FigPage[] = (Array.isArray(json?.pages) ? json.pages : [])
    .filter((p: any) => typeof p?.name === 'string')
    .map((p: any) => ({
      name: p.name,
      frames: (Array.isArray(p.frames) ? p.frames : [])
        .filter((f: any) => f?.id !== undefined && f?.id !== null)
        .map((f: any) => ({
          id: String(f.id),
          name: typeof f.name === 'string' && f.name ? f.name : String(f.id),
          width: num(f.width),
          height: num(f.height),
        })),
    }));
  const fonts = (Array.isArray(json?.missingFonts) ? json.missingFonts : []).map(
    (f: unknown) => `Missing font: ${typeof f === 'string' ? f : JSON.stringify(f)}`,
  );
  const notes = (Array.isArray(json?.notes) ? json.notes : []).map((n: unknown) =>
    typeof n === 'string' ? n : JSON.stringify(n),
  );
  return { pages, warnings: [...fonts, ...notes] };
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
