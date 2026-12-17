# Craft Files Viewer (Unofficial)

**A standalone viewer for `.vectorcraft` and `.figcraft` files in VS Code.** You don't need to
install the apps: on first use the extension offers to download the app's command-line tool
(`vectorcraft-cli` for [VectorCraft](https://github.com/storytold/vectorcraft), `figcraft-cli` for
[FigCraft](https://github.com/storytold/figcraft)) and renders your files with it.

> Unofficial: this extension is not made or endorsed by the authors of VectorCraft or FigCraft.
> It only runs their official command-line releases.

## Supported files

| App | Files | What you can pick |
|---|---|---|
| VectorCraft | `.vectorcraft` | Each artboard |
| FigCraft | `.figcraft` | Each page (with its background), and each top-level frame or section |

## Features

- **Open files as images.** Double-click a file in the Explorer to see it rendered.
- **Pixel-exact rendering.** Previews are made by the app's own renderer, so effects, gradients,
  blends and type look as they do in the app.
- **Zoom and pan.** Use the mouse wheel to zoom, drag to pan, and double-click to fit.
  Keys: `+` `-`, `0` to fit, `1` for actual size.
- **Artboards, pages and frames.** Pick what to show when a document has several.
- **Live reload.** The preview updates when the file changes on disk, for example when an AI agent
  edits it through the app's MCP server.
- **Git diffs.** Older versions of a file render too, so a diff shows *before* and *after* side by side.
- **Backgrounds.** Switch between checkerboard, white, black and the editor theme.
- **Open in the app.** One click opens the file in VectorCraft or FigCraft. For VectorCraft,
  whose format is JSON, **JSON** shows the source.

## How the renderer is found

For each app, in this order:

1. The `craftViewer.<app>.cliPath` setting, if set.
2. The copy downloaded by this extension.
3. The CLI on `PATH`, or in an install of the app (for example
   `C:\Program Files\ArtCraft\VectorCraft` on Windows).

If none is found, the preview offers to **download it** or to **pick an existing one**. The download
is about 200 to 280 MB for VectorCraft and 115 to 140 MB for FigCraft, depending on the platform.
Downloads come from the app's official GitHub releases, their SHA-256 checksum is checked against the
release's `SHA256SUMS.txt`, and they are kept in VS Code's extension storage. Run
**Craft Viewer: Download or Update an App's Command-Line Tool** to update later.

Supported platforms: Windows (x64, arm64), macOS (Apple silicon and Intel),
Linux (x86_64, aarch64, riscv64) and FreeBSD (x86_64, aarch64).

## Settings

| Setting | Default | Description |
|---|---|---|
| `craftViewer.vectorcraft.cliPath` | *(empty)* | Path of `vectorcraft-cli`. This is a machine setting, so a workspace can't change it. |
| `craftViewer.figcraft.cliPath` | *(empty)* | Path of `figcraft-cli`. Also a machine setting. |
| `craftViewer.format` | `png` | `png` is the app's own renderer. `svg` is lighter, but the browser draws the effects. |
| `craftViewer.scale` | `2` | Pixels per document unit for PNG rendering. |

## Commands

- **Craft Viewer: Open Preview**: opens the preview for a file that is open as text.
- **Craft Viewer: Download or Update an App's Command-Line Tool**
- **Craft Viewer: Use an Existing Command-Line Tool…**
- **Craft Viewer: Show Log**

## Privacy

The extension makes network requests only when you ask it to download a command-line tool:
`api.github.com` and `github.com` (release assets). It collects no telemetry.

## License

MIT. VectorCraft and FigCraft are licensed under MIT or Apache-2.0 by their authors.
