# Verification

- Nine Node regression tests passed: FANUC program/log classification, binary formats, comment/string masking, dynamic-call exclusion, KRL/KAREL outlines, same-brand references, ambiguous references, companion pairing, literal search and data-module exclusion from callable targets.
- JavaScript syntax checks passed.
- Browser demo loaded 11 fictional files, 10 indexed text files and one metadata-only compiled sample.
- FANUC CALL target navigation opened CHECK_PART.LS.
- SUMMARY.DG remained a diagnostic report with no parsed calls.
- Search found I/O references across program listings and diagnostics.
- MAIN.TP displayed metadata and its corresponding MAIN.LS link.
- KUKA source/data pairing and routine target navigation verified.
- Actual file-picker import of MAIN.LS and SUMMARY.DG indexed both and returned both expected search hits.
- Mixed folder import, FANUC brand and DG filters verified.
- Index export downloaded successfully.
- Light/dark themes and narrow/wide layouts checked; no horizontal page overflow or console errors observed.

Only fictional examples were used. No real robot program execution, full language validation, controller connection, decompilation or production backup scale benchmark was performed.

## Editing update

- 17 Node tests passed in total, including CRLF/BOM, UTF-16 LE/BE, Windows-1252, unmappable-character rejection, undo/redo, mixed endings, Cartesian/joint/external-axis fields, UF/UT integer checks, stale position offsets, actual temporary-file writes, outside-change refusal, permission denial and write errors.
- Browser position form changed the X coordinate while retaining CONFIG and all unrelated text.
- Draft survived switching files; Undo/Redo and change review reflected it correctly.
- Downloaded LS working copy was inspected on disk and contained the edited position.
- Compiled TP files kept editing disabled.
- Desktop Microsoft Edge native Open files selected a disposable MAIN.LS. Position X was changed to 150.750, the browser write permission was granted, and Save to original completed. The actual disk bytes were then checked: edited X, preserved CRLF and unchanged CONFIG. No real user robot program was opened or overwritten.
- Native File System Access pickers require OS-dialog handling in browser automation; the in-app filechooser event alone does not intercept them.

## Six-improvement update

- 24 Node tests passed: prior regressions plus LS structure/order/duplicates, undefined/circular/dynamic position references, position summaries including CONFIG/units, aligned review, IndexedDB persistence/independent clearing, backup-failure write blocking and external changes during backup creation.
- Browser: live CodeMirror highlighting, folding/unfolding, search/replace panel, Positions data, LS findings with source links, side-by-side review and recoverable draft storage verified.
- A second browser tab recovered the saved fictional draft and kept direct save disabled until reconnection.
- Desktop Edge: a disposable MAIN.LS was edited and overwritten; the app created a dated backup before writing. Downloaded backup bytes exactly matched the pre-save file. Disk content contained the edited coordinate with CRLF preserved.
- Restore to draft brought the original coordinate back without writing disk; Undo returned the draft to its saved state.
- No real user robot programs were used.


## November 27 workbench update

- Both apps: 49 Node regression tests pass (31 Explorer, 18 Compare), including all prior save/codec/backup and byte-diff tests.
- Explorer: direct call and local-position navigation, KUKA literal-data linking, navigation history, filtered comment search, contextual syntax cards and position-delta review checked with fictional source.
- Compare: fictional FANUC coordinate/frame/configuration/logic changes, logs/timestamp ignore preset, unchanged exact byte totals, full HTML report download and editor-package download checked in the browser.
- End-to-end: Compare opens Explorer, sends the selected candidate and A baseline between tabs, Explorer displays acceptance before import, then reviews A versus imported B. Save to original remains disabled for unconnected imports.
- Downloaded report inspected on disk for full inventory, applied rules and numeric details.
- No real robot source or customer backup used in verification. Static text checks do not establish executable validity or motion safety.


## November 28 connected-workspace release

- 58 automated tests pass across both projects (31 Explorer and 27 Compare), including streaming SHA-256 versus Node crypto at block/chunk boundaries, canonical backup manifests, partial/read-error hashes, byte/hash disagreement, cancellation, metadata bounds, exact-pair review keys, related-file traversal/ambiguity, draft original fingerprint validation and report escaping.
- Browser workflow verified with fictional source only: project/robot labels and notes in Compare, full baseline/candidate fingerprints, related SRC/DAT handoff, two-file editing, workspace-wide review, and return to the original Compare tab.
- Returned originals matched their current comparison SHA-256 hashes. Separate draft review showed both files, notes and source differences. Original A/B counts stayed 10 changed / 1 added / 1 removed / 3 identical / 0 unreadable.
- Downloaded workspace HTML, draft review HTML, draft package JSON and complete comparison JSON. Inspected downloaded JSON for identity labels, complete manifests, per-file hashes and notes.
- Offline package import into a new Compare tab clearly reports independent supplied originals, not a verified current backup match.
- Original overwrite remains disabled for unconnected transfers. Existing automated save/backup/codec/external-change regressions still pass.
- No live robot connection, executable robot testing or large production-backup benchmark was performed.

- Final browser checks: completed review state reset after both a FANUC position edit and output line-ending change; standalone Explorer opened a new Compare tab and displayed a 10 mm position delta with independent-original provenance.


## November 28 save-copy correction (v1.3.1)

- All 37 Explorer automated tests pass, including six new save-copy tests: unsupported/blocked picker fallback, cancellation, target backup failure, outside changes, same-original routing and exact byte verification.
- Browser: edited fictional CHECK_PART.LS and downloaded it successfully; confirmed Download copy is enabled at full opacity with an orange border in light and dark themes. Save-copy cancellation reports beside the controls and preserves the draft.
- Native destination writes and fallback branches are covered by automated File System Access test doubles. A new real native destination write was not completed during this correction.
- Production deployment dpl_BH2qL4DCgR1UZ3BBwPQfpqNbf734 is READY and assigned to https://robot-program-explorer.vercel.app/. Live demo/editor controls and Download copy verified through the public canonical URL.
