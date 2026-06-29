# Test Coverage

Latest entry is at the top. Add a row each time coverage changes meaningfully.

| Date       | Commit                                                   | Tests | Statements       | Branches         | Functions      | Lines            |
| ---------- | -------------------------------------------------------- | ----: | ---------------- | ---------------- | -------------- | ---------------- |
| 2026-06-30 | `463a249` test: expand test suite to 114 tests           |   114 | 95.07% (676/711) | 85.18% (253/297) | 90.00% (81/90) | 95.18% (652/685) |
| 2026-06-23 | `9ae2ff4` test: add Vitest test suite (87 tests)         |    87 | 87.34% (621/711) | 72.05% (214/297) | 87.77% (79/90) | 88.17% (604/685) |

## Known permanent gaps

| Location | Reason |
| -------- | ------ |
| `index.ts` `getHighlightedColor` | Dead method — never called anywhere in the codebase |
| `index.ts` unknown piece color `continue` | Unreachable via public API; chess.js guarantees `'w'` or `'b'` |
| `PGNOptions.ts` `parseOption` undefined branches | Silent no-ops when an option has an unrecognised value; no observable behaviour to assert |
| `Chessboard.ts` `set`/`setAlgebraic` | Methods exist but are not called by any current feature |
| `InteractivePGN.ts` `blackStartsFirst` with FEN header | Requires a PGN with `[SetUp "1"][FEN "..."]` headers — niche path |
