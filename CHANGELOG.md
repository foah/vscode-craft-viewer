# Changelog

## 0.1.1

- Fix: an image larger than the panel was squashed (VS Code caps webview images at 100% of their
  container), so Fit and the zoom showed it far too small and out of proportion.

## 0.1.0

First preview release.

- Custom editors for `.vectorcraft` (VectorCraft) and `.figcraft` (FigCraft) files, rendered by the
  app's own command-line tool (PNG or SVG).
- Zoom, pan, fit, actual size, background switcher.
- Pickers for VectorCraft artboards, and for FigCraft pages and top-level frames.
- Live reload when the file changes on disk; works on git versions of a file.
- Downloads each app's command-line tool on request from its official releases, checks the SHA-256
  checksum. Also finds it on `PATH` or in an install of the app.
- Open in VectorCraft or FigCraft; view the JSON source of a `.vectorcraft` file.
- English and French.
