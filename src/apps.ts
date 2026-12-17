// The apps this extension previews. Pure data (no `vscode` import) so it can be unit-tested.
//
// Every app publishes its releases on GitHub with the same asset layout and ships a CLI that
// follows the same conventions (craft-contrib RFC-0018), so adding an app is mostly a new entry
// here plus its render arguments in render.ts.

export type AppId = 'vectorcraft' | 'figcraft';

export interface CraftApp {
  id: AppId;
  /** Display name, used descriptively only (never as this extension's name or logo). */
  name: string;
  /** GitHub repository that publishes the releases. */
  repo: string;
  /** File extensions the preview opens, lowercase, with the dot. */
  extensions: string[];
  /** The native format is JSON text, so "view source" makes sense. */
  textSource: boolean;
  /** Unit of the sizes the CLI reports, shown in the status bar of the preview. */
  unit: 'pt' | 'px';
  /** Approximate download size in MB of the largest archive (Windows x64, 2026-12), shown before the download. */
  downloadMb: number;
}

export const APPS: readonly CraftApp[] = [
  {
    id: 'vectorcraft',
    name: 'VectorCraft',
    repo: 'storytold/vectorcraft',
    extensions: ['.vectorcraft'],
    textSource: true,
    unit: 'pt',
    downloadMb: 280,
  },
  {
    id: 'figcraft',
    name: 'FigCraft',
    repo: 'storytold/figcraft',
    extensions: ['.figcraft'],
    textSource: false,
    unit: 'px',
    downloadMb: 140,
  },
];

export function appById(id: string): CraftApp | undefined {
  return APPS.find((app) => app.id === id);
}

/** The app whose files have the extension of `fileName`, if any. */
export function appForFile(fileName: string): CraftApp | undefined {
  const lower = fileName.toLowerCase();
  return APPS.find((app) => app.extensions.some((ext) => lower.endsWith(ext)));
}

/** `vectorcraft-cli`: the command-line tool's base name. */
export function cliName(app: CraftApp): string {
  return `${app.id}-cli`;
}

/** View type of the app's custom editor. */
export function viewType(app: CraftApp): string {
  return `craftViewer.${app.id}`;
}
