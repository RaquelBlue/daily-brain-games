# SPEC: Daily Brain Games (Solo iPad PWA)

## Original Directive (Verbatim)
> "Let's do the Brain games only. We can do shared faily scores. She has an iPad. We play: Connections (NYTimes), Worlde (NYTimes), Strands (NYTimes), Missing Letter Crossword (Merriam Webster), Krillion.io, Minute Cryptic. I'd prefer some kind of embedded solution but I understand if that's not possible. I feel she won't like having to open new tabs/windows."
> "Since she'd have to paste the scores let's remove the sharing and just make it a solo app. Call it Daily Brain Games. The Christmas touch sounds nice. Just have it say Merry Christmas."

## Verified Games Catalog
1. Connections (NYTimes): `https://www.nytimes.com/games/connections`
2. Wordle (NYTimes): `https://www.nytimes.com/games/wordle/index.html`
3. Strands (NYTimes): `https://www.nytimes.com/games/strands`
4. Missing Letter (Merriam-Webster): `https://www.merriam-webster.com/games/missing-letter`
5. Krillion (Krillion.io): `https://krillion.io`
6. Minute Cryptic (Minute Cryptic): `https://www.minutecryptic.com/`

## Boundary & State Invariants
- **Local-Time Date Keys:** `getLocalDateKey()` MUST use `getFullYear()`, `getMonth() + 1`, `getDate()` (never `toISOString().slice(0, 10)`).
- **Storage:** `localStorage` key `daily-brain-games:v1` with safe JSON parse/stringify fallback.
- **Christmas Dialog:** Native `<dialog id="christmas-dialog" closedby="any" aria-labelledby="christmas-title">` opened via `showModal()` on first visit (`!state.christmasDismissed`), with Safari pointer-outside fallback. `display: flex` scoped to `dialog[open]`.
- **iPad PWA:** `apple-touch-icon` 180x180 PNG, `manifest.webmanifest` (`display: "standalone"`, `base: './'`), `sw.js`.

## Outcome Rubric
- `npm test` passes (date, storage, streak, and catalog tests).
- `npm run lint` passes with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`) succeeds cleanly.
- `vibe_gate_check.py` returns 0 `FAIL` items.
