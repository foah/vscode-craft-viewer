// Pure helpers (no `vscode` import) so they can be unit-tested with node:test.

import { cliName, type CraftApp } from './apps';

export function cliFileName(app: CraftApp, platform: string = process.platform): string {
  return platform === 'win32' ? `${cliName(app)}.exe` : cliName(app);
}

export function appFileName(app: CraftApp, platform: string = process.platform): string {
  return platform === 'win32' ? `${app.id}.exe` : app.id;
}

/**
 * Name of the release archive that holds the app's CLI for a platform, or undefined when
 * the app publishes no command-line build for it.
 *
 * Layouts (VectorCraft v0.22.0+, FigCraft v0.21.0+): Windows `<dir>/<app>-cli.exe` (portable,
 * with the app), macOS `<dir>/<app>-cli` (CLI only), Linux and FreeBSD `<dir>/bin/<app>-cli`.
 * A release may still lack one of them (FigCraft dropped 32-bit Windows after v0.16.0):
 * findLatestRelease reports that.
 */
export function archiveName(app: CraftApp, version: string, platform: string, arch: string): string | undefined {
  const v = version.replace(/^v/, '');
  const id = app.id;
  switch (platform) {
    case 'win32': {
      const a = ({ x64: 'x64', arm64: 'arm64', ia32: 'x86' } as Record<string, string>)[arch];
      return a ? `${id}-${v}-windows-${a}-portable.zip` : undefined;
    }
    case 'darwin':
      return arch === 'x64' || arch === 'arm64' ? `${id}-cli-${v}-macos-universal.zip` : undefined;
    case 'linux': {
      const a = ({ x64: 'x86_64', arm64: 'aarch64', riscv64: 'riscv64' } as Record<string, string>)[arch];
      return a ? `${id}-${v}-linux-${a}.tar.gz` : undefined;
    }
    case 'freebsd': {
      const a = ({ x64: 'x86_64', arm64: 'aarch64' } as Record<string, string>)[arch];
      return a ? `${id}-${v}-freebsd-${a}.tar.gz` : undefined;
    }
    default:
      return undefined;
  }
}

/** Parses a `sha256sum` listing (`<hex>  <name>` or `<hex> *<name>`) into name → lowercase hash. */
export function parseChecksums(text: string): Map<string, string> {
  const sums = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const match = /^([0-9a-fA-F]{64})\s+\*?(.+?)\s*$/.exec(line);
    if (match) {
      sums.set(match[2], match[1].toLowerCase());
    }
  }
  return sums;
}

/** Places where an installed app may keep its CLI, besides PATH. */
export function knownInstallPaths(app: CraftApp, platform: string, env: Record<string, string | undefined>): string[] {
  const exe = cliFileName(app, platform);
  if (platform === 'win32') {
    const roots = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA && `${env.LOCALAPPDATA}\\Programs`];
    return roots
      .filter((r): r is string => Boolean(r))
      .flatMap((r) => [`${r}\\ArtCraft\\${app.name}\\${exe}`, `${r}\\${app.name}\\${exe}`]);
  }
  if (platform === 'darwin') {
    return [`/Applications/${app.name}.app/Contents/MacOS/${exe}`, `/opt/homebrew/bin/${exe}`, `/usr/local/bin/${exe}`];
  }
  return [];
}
