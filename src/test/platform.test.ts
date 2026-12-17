import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { appById, appForFile, APPS, type CraftApp } from '../apps';
import { appFileName, archiveName, cliFileName, knownInstallPaths, parseChecksums } from '../platform';

const vectorcraft = appById('vectorcraft') as CraftApp;
const figcraft = appById('figcraft') as CraftApp;

test('archive names match the VectorCraft v0.22.0 release assets', () => {
  const a = (platform: string, arch: string) => archiveName(vectorcraft, 'v0.22.0', platform, arch);
  assert.equal(a('win32', 'x64'), 'vectorcraft-0.22.0-windows-x64-portable.zip');
  assert.equal(a('win32', 'arm64'), 'vectorcraft-0.22.0-windows-arm64-portable.zip');
  assert.equal(a('win32', 'ia32'), 'vectorcraft-0.22.0-windows-x86-portable.zip');
  assert.equal(a('darwin', 'arm64'), 'vectorcraft-cli-0.22.0-macos-universal.zip');
  assert.equal(a('darwin', 'x64'), 'vectorcraft-cli-0.22.0-macos-universal.zip');
  assert.equal(a('linux', 'x64'), 'vectorcraft-0.22.0-linux-x86_64.tar.gz');
  assert.equal(a('linux', 'arm64'), 'vectorcraft-0.22.0-linux-aarch64.tar.gz');
  assert.equal(a('linux', 'riscv64'), 'vectorcraft-0.22.0-linux-riscv64.tar.gz');
  assert.equal(a('freebsd', 'x64'), 'vectorcraft-0.22.0-freebsd-x86_64.tar.gz');
});

test('archive names match the FigCraft v0.21.0 release assets', () => {
  const a = (platform: string, arch: string) => archiveName(figcraft, 'v0.21.0', platform, arch);
  assert.equal(a('win32', 'x64'), 'figcraft-0.21.0-windows-x64-portable.zip');
  assert.equal(a('win32', 'arm64'), 'figcraft-0.21.0-windows-arm64-portable.zip');
  assert.equal(a('darwin', 'arm64'), 'figcraft-cli-0.21.0-macos-universal.zip');
  assert.equal(a('linux', 'x64'), 'figcraft-0.21.0-linux-x86_64.tar.gz');
  assert.equal(a('freebsd', 'arm64'), 'figcraft-0.21.0-freebsd-aarch64.tar.gz');
});

test('unsupported platforms have no archive', () => {
  for (const app of APPS) {
    assert.equal(archiveName(app, 'v1.0.0', 'linux', 'ia32'), undefined);
    assert.equal(archiveName(app, 'v1.0.0', 'aix', 'ppc64'), undefined);
    assert.equal(archiveName(app, 'v1.0.0', 'darwin', 'ia32'), undefined);
  }
});

test('cli and app file names', () => {
  assert.equal(cliFileName(vectorcraft, 'win32'), 'vectorcraft-cli.exe');
  assert.equal(cliFileName(vectorcraft, 'linux'), 'vectorcraft-cli');
  assert.equal(cliFileName(figcraft, 'win32'), 'figcraft-cli.exe');
  assert.equal(appFileName(figcraft, 'win32'), 'figcraft.exe');
  assert.equal(appFileName(figcraft, 'darwin'), 'figcraft');
});

test('parseChecksums reads text and binary sha256sum lines', () => {
  const a = 'a'.repeat(64);
  const b = 'B'.repeat(64);
  const sums = parseChecksums(`${a}  one.zip\r\n${b} *two.tar.gz\nnot a line\n\n`);
  assert.equal(sums.get('one.zip'), a);
  assert.equal(sums.get('two.tar.gz'), 'b'.repeat(64));
  assert.equal(sums.size, 2);
});

test('known install paths include the launcher location of each app', () => {
  const env = { ProgramFiles: 'C:\\Program Files' };
  assert.ok(
    knownInstallPaths(vectorcraft, 'win32', env).includes('C:\\Program Files\\ArtCraft\\VectorCraft\\vectorcraft-cli.exe'),
  );
  assert.ok(knownInstallPaths(figcraft, 'win32', env).includes('C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe'));
  assert.ok(knownInstallPaths(figcraft, 'darwin', {}).includes('/Applications/FigCraft.app/Contents/MacOS/figcraft-cli'));
});

test('files are matched to their app by extension, case-insensitively', () => {
  assert.equal(appForFile('/a/b/poster.vectorcraft')?.id, 'vectorcraft');
  assert.equal(appForFile('C:\\x\\App.FIGCRAFT')?.id, 'figcraft');
  assert.equal(appForFile('/a/readme.md'), undefined);
  assert.equal(appById('nope'), undefined);
});
