# Test Coverage

Tracked here so coverage history is visible without noise in the user-facing CHANGELOG.

## Current (as of chore/agent-config, June 2026)

| Metric | Before suite | After expansion |
|--------|-------------|-----------------|
| Statements | 87.34% (621/711) | 95.07% (676/711) |
| Branches | 72.05% (214/297) | 85.18% (253/297) |
| Functions | 87.77% (79/90) | 90.00% (81/90) |
| Lines | 88.17% (604/685) | 95.18% (652/685) |
| Tests | 87 | 114 |

Suite added in `chore/add-vitest-suite` (87 tests). Expanded in `chore/agent-config` to cover:

- `#W`/`#B` checkmate annotation icon parsing (upstream feature, v0.20)
- Automatic checkmate icon injection in the interactive PGN viewer (upstream feature, v0.20)
- `interactive:` and `move-list:` PGN block options
- `show-move` rendering in interactive board mode
- Shape color modifiers `/g`, `/b`, `/y`
- Highlight `/b` color modifier
- Black board orientation rendering
- `recolorWhite`/`recolorBlack` color-guard edge cases (`#000000`, `#ffffff`)
- `parseCodeBlock` empty-line skipping and invalid-orientation error
- CRLF line endings in PGN block options

## Known remaining gaps (~5%)

These are intentionally not tested:

| Location | Reason |
|----------|--------|
| `index.ts:276-280` (`getHighlightedColor`) | Dead method — never called anywhere in the codebase |
| `index.ts:314` (unknown piece color `continue`) | Unreachable via public API; chess.js guarantees `'w'` or `'b'` |
| `PGNOptions.ts` `parseOption` undefined branches | Silent no-ops when an option has an unrecognised value; no observable behaviour to assert |
| `Chessboard.ts:26,34` (`set`/`setAlgebraic`) | Methods exist but are not called by any current feature |
| `InteractivePGN.ts:173-174` (`blackStartsFirst` with FEN header) | Requires a PGN with `[SetUp "1"][FEN "..."]` headers — niche path |
