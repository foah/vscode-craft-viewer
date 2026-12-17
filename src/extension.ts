import * as vscode from 'vscode';
import { APPS, appById, appForFile, viewType, type AppId } from './apps';
import { CliManager } from './cli';
import { PreviewProvider } from './preview';

export function activate(context: vscode.ExtensionContext): void {
  const log = vscode.window.createOutputChannel('Craft Files Viewer', { log: true });
  const managers = new Map<AppId, CliManager>();
  context.subscriptions.push(log);

  for (const app of APPS) {
    const cli = new CliManager(app, context, log);
    managers.set(app.id, cli);
    context.subscriptions.push(
      cli,
      vscode.window.registerCustomEditorProvider(viewType(app), new PreviewProvider(context, cli, log), {
        webviewOptions: { retainContextWhenHidden: true },
        supportsMultipleEditorsPerDocument: true,
      }),
    );
  }

  /** The CLI manager for `arg` (an app id or a file), else the one the user picks. */
  async function pickManager(arg: unknown): Promise<CliManager | undefined> {
    const app =
      (typeof arg === 'string' ? appById(arg) : undefined) ??
      (arg instanceof vscode.Uri ? appForFile(arg.path) : undefined) ??
      appForFile(vscode.window.activeTextEditor?.document.uri.path ?? '');
    if (app) {
      return managers.get(app.id);
    }
    const picked = await vscode.window.showQuickPick(
      APPS.map((a) => ({ label: a.name, description: `${a.id}-cli`, id: a.id })),
      { placeHolder: vscode.l10n.t('Which app?') },
    );
    return picked && managers.get(picked.id);
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('craftViewer.openPreview', (uri?: vscode.Uri) => {
      const target = uri instanceof vscode.Uri ? uri : vscode.window.activeTextEditor?.document.uri;
      const app = target && appForFile(target.path);
      if (target && app) {
        void vscode.commands.executeCommand('vscode.openWith', target, viewType(app));
      }
    }),
    vscode.commands.registerCommand('craftViewer.downloadCli', async (arg?: unknown) => {
      await (await pickManager(arg))?.downloadLatest();
    }),
    vscode.commands.registerCommand('craftViewer.selectCli', async (arg?: unknown) => {
      await (await pickManager(arg))?.selectExisting();
    }),
    vscode.commands.registerCommand('craftViewer.showLog', () => log.show()),
  );
}

export function deactivate(): void {}
