# Robot Program Explorer

A browser workspace for reading, searching, reviewing, and editing KUKA and FANUC text files.

**[Open live app](https://robot-program-explorer.vercel.app/)** · [User guide](docs/USER_GUIDE.md) · [Verification](VERIFICATION.md)

## Features

- KUKA SRC/DAT and FANUC LS/DG/KAREL text viewing and editing.
- Cross-file search, source navigation, syntax help, and FANUC position forms.
- Change review, position deltas, notes, and workspace reports.
- Save/download copies, supported-browser original saves, dated backups, and optional draft recovery.
- File handoff with [Backup Compare](https://robot-backup-compare.vercel.app/), plus light/dark themes.

## Get started

Open the live app and try **Explore mixed demo**, or use **Open folder / Open files**. Select a readable file, choose **Edit file**, review your changes, then **Save copy…** or **Download copy**.

**Save to original** requires a connected writable file and a supported desktop browser. It checks for outside changes, creates a backup, and verifies the written bytes. Compiled TP/PC files are not editable source.

For local use, extract the repository and run from its folder:

- **macOS:** `python3 serve.py`
- **Windows:** `py serve.py`

Open **http://127.0.0.1:8802/** and keep the terminal open. Examples are fictional.

## Development

The bundled editor runs without installing dependencies. With Node.js/npm installed:

```sh
npm ci
npm test
npm run build:editor  # Only when changing editor-src/editor.js
```

Source files are processed locally; backups and optional recovery stay in this browser and do not sync across devices. Review exports contain source data. Text/position checks do not compile programs or validate robot motion. Independent utility; not affiliated with KUKA or FANUC. [Editor dependency notices](dist/THIRD-PARTY-NOTICES.txt).
