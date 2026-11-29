# Robot Program Explorer

**[Open the live app](https://robot-program-explorer.vercel.app/)**

A local-processing source browser and text editor for **KUKA and FANUC** files. Prioritizes FANUC **.LS and .DG** text and KUKA **.SRC/.DAT** source/data pairs, with support for other readable files.

## Open the app

Use the published Vercel link, or extract the project ZIP and run:

- **Mac:** double-click `Start Mac.command`, or open Terminal in this folder and run `python3 serve.py`.
- **Windows:** double-click `Start Windows.bat`, or open PowerShell in this folder and run `py serve.py` (or `python serve.py`).

Python 3 is needed only for the local launcher. Open **http://127.0.0.1:8802/**. Keep the terminal open; stop with Ctrl+C. If the port is occupied, add `--port 8803` and open that address. Do not double-click index.html: the app uses JavaScript modules, which need an HTTP server. The local server serves only `dist` over loopback.

## Workflow

1. Try **Explore mixed demo**. All demonstration files are fictional; compiled samples are arbitrary bytes, not controller programs.
2. Choose **Open folder** for an extracted backup/project, or **Open files** for one or more individual files. A new selection replaces the current workspace.
3. Filter paths, robot brand or file type in the left panel.
4. Select a file to view highlighted text with line numbers. Choose **Edit file** to edit a working draft.
5. Search all indexed text for a routine, variable, I/O reference or any literal text. Select a result to jump to its file and line.
6. Use **Related files** to switch between KUKA source/data or FANUC compiled/text counterparts at the same relative location.
7. Use **Outline**, **Static call candidates** and **Referenced by** to inspect text-based source references.
8. **Export index** saves JSON metadata, declarations and static call candidates; it does not include full source text. Copy text is available for a selected readable file.
9. Open **Backup Compare** in the header for the separate comparison app. File selections are not automatically transferred between apps.

## File support

| Family | Files | Treatment |
| --- | --- | --- |
| KUKA | .src, .dat, .sub | KRL text highlighting and declaration/call candidates |
| FANUC | .ls | TP listings recognized by /PROG and /MN content; other listings/logs remain searchable plain text |
| FANUC | .dg | Diagnostic report text, searchable; no executable call parsing |
| FANUC | .kl | KAREL source highlighting and static routine candidates |
| FANUC | .va, .cf | Readable variable listings / command text |
| FANUC | .tp, .pc | Compiled programs: metadata only, no decompilation |
| FANUC | .vr, .sv, .io | Binary data: metadata only |
| General | .txt, .log, .xml, .ini, .csv, .json, page source and other readable files | Escaped text, never executed |
| General | Archives, images and other binary content | Metadata only; extract archives before importing |

FANUC file families vary by controller, version and installed options; this is not an exhaustive catalogue. MD: refers to a controller memory device, not a .md extension. .LS is not always a TP program: logs and KAREL listings can use it too. Editing a saved .DG diagnostic snapshot does not change robot settings. The app edits readable local text. It does not compile, load or execute robot programs.

Sources: [FANUC ASCII Program Loader](https://techtransfer.fanucamerica.com/tech-transfer/ascii-program-loader) and [FANUC KAREL Reference Manual, R-30iA/R-30iB Rev D, Chapter 9](https://www.mroelectric.com/static/app/product/pdfs/A05B-2518-C204-EMH.pdf). The latter describes the file formats for those controller editions; check applicability to your system. Manuals are linked, not bundled.

## Edit programs and positional data

Use desktop Edge or Chrome for direct local saving. Open files or a folder and choose **Edit file**. The CodeMirror editor highlights readable KRL, FANUC TP listings and KAREL as you type. Undo/redo history is retained per file during the session. Fold gutters, Fold sections/Unfold all, Tab/Shift+Tab indentation, Ctrl/Cmd+F search, regex/whole-word/case options and replacement are available. Ctrl/Cmd+S saves the connected original (or downloads a copy when unconnected). The highlighted browsing view remains available.

### Positions tab

**Positions** lists every parsed LS position group from all indexed files or only the selected file. Search by P number, name, file, group or value. The table shows UF/UT, CONFIG, Cartesian X/Y/Z/W/P/R, joint Jn and external-axis En values with source units. **Edit values** opens the numeric form; **Source** jumps to the corresponding text. CONFIG and unrecognized syntax stay editable in full source. Changes update a draft, not the disk file, until an explicit save.

### LS checks

**LS checks** inspects TP-style LS files with a /PROG header. It flags missing, duplicated and out-of-order /MN, /POS and /END sections, duplicate P definitions, some unparsed position blocks and undefined literal P references in J/L/C/A motion statements. Dynamic position references are informational. Comments and strings are excluded. Logs and diagnostics are not treated as programs. These consistency checks do not block saves, compile source or validate motion.

### Review and save

**Review changes** presents old and new lines side by side with line numbers, optional nearby context and a before/after summary for position fields, CONFIG, names and added/removed positions. The comparison is against the last loaded or successfully saved baseline. Large rewrites use a bounded changed block; very long reviews show a stated row limit.

**Save to original** overwrites only its connected original after permission, a byte-level outside-change check, automatic backup creation and a second outside-change check. Saved bytes are read back before clearing the unsaved status. **Save copy…** opens a destination picker when available, backs up the destination before writing, and verifies the written bytes. Unsupported or blocked pickers fall back to a normal download; cancelling the picker leaves the draft untouched. Save feedback appears beside the buttons. **Download copy** does not overwrite or clear the source draft status. Encoding/BOM and uniform CRLF/LF/CR are preserved by default. Unmappable Windows-1252 characters block serialization unless UTF-8 is chosen explicitly. Mixed line endings are identified and normalized to the chosen ending on an edited save.

### Dated backups and opt-in recovery

Open **Backups & recovery**. Before each overwrite, the app stores a dated byte-for-byte copy of the target in this browser origin's IndexedDB. **If backup storage is blocked, full or fails, the write is stopped.** Backups have download, restore-to-draft and explicit delete/clear controls. Restoring into a matching open file changes only its draft. If there is no matching file, the backup opens as an unconnected copy. No backup pruning is performed automatically.

Backups are browser-local, not adjacent files on your disk or cloud copies. Download important backups for durable external storage. Clearing browser site data, private browsing session expiry or browser storage eviction can remove them. Localhost and the hosted domain have separate storage.

**Enable local draft recovery** is off by default. When enabled, edits are cached after a short debounce (about 600 ms), including the original byte baseline and chosen save format. A new session shows a recovery notice; recovered content is opened without write handles. **Reconnect original** selects a file and compares its bytes with the stored baseline before enabling overwrite. A different disk version is not silently adopted. Disabling recovery asks before deleting cached drafts. Current-workspace Clear removes its recovery entries; other stored drafts and dated backups have explicit clear controls. The most recent keystrokes may not yet be cached if a crash occurs before the local write completes.

Files and stored content are not uploaded. The only network traffic is loading the app itself. No file handles are persisted. You retain control over whether drafts are stored. Explicit save actions still require native filesystem browser support; browsers without it can edit and download copies.

Position edits are source-data edits, not kinematic, collision, frame-correctness or runtime validation. LS text is not compiled TP. DG edits modify saved reports, not controller configuration.

## Static reference limits

This is a lightweight source explorer, not a full KRL/KAREL/TP parser or execution simulator. It recognizes KRL declarations and parenthesized call candidates, explicit FANUC TP CALL/RUN targets in /MN sections, and KAREL program/routine declarations and parenthesized candidates. Comments and strings are masked. Data-module declarations are not callable targets.

Dynamic register-based calls, macros, external/system routines, indirect calls, KRL syntax without parentheses, overloaded names and complex syntax may not resolve. A target match is a candidate, not proof of runtime execution. Duplicate targets remain visibly ambiguous. Unresolved does not imply a missing program; it may be built-in or external. .DG files and non-program .LS files are not parsed as executable programs.

## Local processing and limits

Files stay in browser memory and are not uploaded. Clear or reload removes active selections after an unsaved-draft warning; browser-local backup/recovery records are managed separately. Theme and recovery opt-in settings are saved. Dated backups persist locally; drafts persist only with recovery enabled. The hosted page loads its app assets over the network; the local package works offline through its server. Exported indexes contain filenames and source identifiers, so share them deliberately.

Limits: **10,000 files**, **2 MB per text file**, **64 MB decoded text budget**. Excluded, binary and unreadable files remain listed with reasons and are not searched. UTF-8, BOM-marked UTF-16 and identified Windows-1252 fallback are supported; binary detection is heuristic for unrecognized extensions. A selected code view initially renders 1,000 lines with Show more. Search results cap at 500 matching lines. Call/reference lists cap at 100 displayed candidates and state when limited.

## Source guide

- `dist/index.html`: the file browser, viewer, inspector and format guide.
- `dist/base.css` / `styles.css`: shared colors and responsive explorer layout.
- `dist/appearance.js` / `appearance.css`: full-turn sun/moon switch and orange circuit halos, respecting reduced motion.
- `dist/app.js`: imports, file handles, draft/editor UI, position forms, search, navigation and export.
- `dist/editing.mjs`: lossless encoding, newline preservation, draft history, positional offsets and conflict-checked saves.
- `dist/review.mjs`: bounded text diff for reviewing draft changes.
- `dist/analysis.mjs`: LS consistency checks, position summaries and aligned review rows.
- `dist/storage.mjs`: browser-local backups and optional recovery records.
- `editor-src/editor.js`: CodeMirror adapter, robot tokenizers, folds, keymaps and per-file editor states.
- `dist/editor.bundle.mjs`: self-contained editor bundle; no CDN calls.
- `dist/THIRD-PARTY-NOTICES.txt`: editor dependency notices.
- `dist/parser.mjs`: format recognition and pure source-analysis helpers.
- `dist/text-utils.mjs`: text decoding, reused from Backup Compare.
- `dist/demo.mjs`: fictional KUKA/FANUC examples.
- `tests/parser.test.mjs`: parsing and reference regression tests.
- `tests/editing.test.mjs`: encoding, position editing, filesystem overwrite, conflict, permission and failure tests.

The checked-in editor bundle runs without installation or a build step. To rebuild it, install Node/npm, run `npm ci`, then `npm run build:editor`. For all tests, run `npm test` after installing dependencies. Dependencies are pinned in package-lock.json; the runtime bundle and third-party notices are included for offline use.

This is an independent engineering utility, not a KUKA or FANUC product. No production-sized backup benchmark or robot execution validation has been performed.

## Source navigation, scoped search and editing help

**Navigate definitions:** in Source view, linked program names and local FANUC P references open their loaded definitions. KUKA literal position names such as `XP1` link to their typed data declarations in loaded files. In the editing view, use **Ctrl/Cmd-click** or **F12** on a name. If multiple robots contain the same definition, a chooser shows every matching file instead of guessing. **Back in source** and **Forward in source** follow navigation history. Unloaded, built-in and indirect targets remain unresolved. KRL local/global scope is not compiled or fully resolved; inspect the target path.

**Project-wide search:** enter text and select All text, Instructions, Comments or Position data. Combine the scope with a file extension, robot brand and a path fragment. Match case remains optional. Search uses current drafts and shows up to 500 matching source lines, with a direct jump for each result. Metadata-only files remain excluded. Instruction scope masks strings/comments and excludes FANUC headers and /POS data; it is a text filter, not a language compiler.

**Syntax help:** the top-bar button opens short FANUC TP/LS, KUKA KRL and KAREL reference cards. The insights panel also shows relevant explanations when you click a source line or move the editing cursor. These are source-reading notes, not a replacement for the applicable controller manuals.

## Position change review thresholds

Open **Review changes** to see literal FANUC /POS and KUKA POS/E6POS/AXIS/E6AXIS/FRAME before/after values with numeric deltas. Set your preferred linear (mm) and angular (deg) review thresholds. Values exceeding a threshold are highlighted; frame/tool and configuration changes are always highlighted. The initial thresholds are 10 mm and 5 degrees, solely as configurable review prompts. They are not vendor limits or a declaration that a smaller edit is safe. Settings persist in this browser.

FANUC groups and explicit source units are retained. KUKA X/Y/Z use mm and A/B/C or A1–A6 use degrees. External-axis units remain unspecified unless the source explicitly supplies them; review those changes manually. Runtime expressions, transforms, reachability, offsets, calibration and dynamic position/register data are not calculated. Changes to saved origins prompt an additional review confirmation if flags exist. The numeric position form remains FANUC-only; KUKA literals are editable in full source.

## Open a file from Robot Backup Compare

1. In Backup Compare, select a readable file and choose Candidate B or Baseline A.
2. Click **Open in Explorer**. File bytes go directly between those browser tabs using origin-checked messaging. They are not uploaded or placed in a URL.
3. In Explorer, click **Open comparison files** to accept. Imported copies have no filesystem handles and cannot silently overwrite their originals.
4. For Candidate B, **Review changes → Compare against → Backup Compare baseline A** shows the A-to-current-draft comparison. The usual Last loaded / saved original mode still compares against the imported candidate, so draft/save accounting remains correct.
5. Edit, download a copy, or use **Reconnect original…** to choose the matching on-disk candidate. Reconnection requires exact baseline-byte equality before enabling Save to original.

If browser pop-up handling prevents direct handoff, click **Download editor package** in Compare. In Explorer choose **Import comparison**, select that JSON file and accept the import. The package contains original source bytes and may contain its comparison baseline; treat it as a copy of the source files. It is not a compiled robot format. Transfer limits: 2 MB per source file, 8 MB decoded package content, 12 MB JSON input, at most 20 files. Imported paths are validated. The direct offline handoff expects Compare at port 8800 and Explorer at port 8802; otherwise use the package fallback.

Additional source: `dist/workbench.mjs` contains shared static parsing/search/navigation/review helpers; `dist/transfer.mjs` validates review packages and the named app origins. The editor is still bundled locally with no runtime CDN dependency.

## Workspace labels and label profiles

Expand **Workspace labels** to enter plant, project/job, cell, robot and backup date information. Compare has separate baseline/candidate dates; Explorer shows the imported version's backup date. Labels describe the current workspace and accompany handoffs and reports. They do not automatically identify a robot or verify applicability. Confirm them when selecting a different project. **Save label profile** stores only these labels locally; use the profile menu to reuse them. Profiles are not automatically applied to newly opened tabs. Clear current labels leaves saved profiles intact.

## File and backup fingerprints

Reports identify app versions and SHA-256 fingerprints. Compare hashes every selected file, including binary and large files, in 1 MB chunks. Each complete backup fingerprint hashes a canonical JSON list of `[relativePath, size, fileSha256]` entries sorted by case-sensitive path. Outer folder names, dates, empty directories and filesystem permissions are excluded. Changing an inner path, size or byte changes the fingerprint. File mode uses each selected file's actual name. A read failure is explicit and prevents a combined complete fingerprint for that side. If byte status and independently read hashes disagree, the file is marked unreadable rather than trusted.

Fingerprints describe the bytes read file by file; they do not make a live backup atomic or validate robot behavior. Keep originals stable while comparing. Identity labels remain user-supplied metadata.

## Workspace-wide review and annotations

Choose **Review workspace** to see every unsaved file together. Expand a file for its text changes, position/frame/configuration summary, selected encoding/newline format, and original/draft SHA-256 hashes. Previews show up to 500 relevant lines per file and 5,000 across the workspace; **Full change review** opens the existing detailed per-file viewer. **Save this original** saves only that connected file, using the existing write-permission, automatic backup, outside-change and post-write verification checks. It is disabled for unconnected imports. There is no bulk overwrite button.

The source panel has a per-file review state and engineering notes. Editing source, position values or output formatting resets Reviewed/Intentionally changed when that reviewed version changes. Notes stay attached. Workspace HTML/JSON reports include all indexed editable files, labels, review states, notes, original/draft hashes, selected formats, change counts and parsed position differences. The index export also includes labels, versions, review notes and hashes for editable source; metadata-only files are explicitly unhashed there. Explorer does not claim a full backup manifest hash for unindexed files.

## Returning edits to Compare

1. Import the Compare handoff, including any related files. Expand **Omitted related items** if the source scan, ambiguity or transfer limits excluded anything.
2. Edit the selected program or its data/related files. Mark the review state or add notes as useful.
3. Open **Review workspace**, choose Changed files, Current file or All loaded text files, then **Send drafts to Compare**. The editor's save toolbar also has a Send drafts button using the selected scope.
4. Accept **Review returned drafts** in Compare. It shows the original imported version versus the edited bytes in a separate read-only review. It never replaces Compare's original A/B backups or writes any disk file.
5. Alternatively choose **Download draft review package** and use **Import draft review** in Compare. The package contains original and draft source bytes, labels and notes; protect it as you would those source files.

The original imported candidate bytes are retained in memory for this round trip even if you deliberately save that file from Explorer. Changed-files scope includes modifications since import as well as current unsaved edits. Standalone files compare the current last-loaded/saved baseline against the draft. If the original Compare tab is unavailable, Send opens a new Compare tab with an independent package review. Local direct handoff expects ports 8800 (Compare) and 8802 (Explorer); otherwise use the JSON package. No program bytes are sent to the hosting server.

Automatic backup metadata includes workspace labels. Opt-in draft recovery includes the edited file's identity, annotation and handoff context, so a recovered draft can still be reviewed without granting it a disk handle. Browser recovery remains optional and does not replace downloaded backups or review reports. Notes on unchanged files are held in the workspace unless exported; recovery stores dirty files only.
