- **Target**: entrar.in/tutoring.html — hover on the "point" buttons: header "Ask Demo" (`.btn--point`) and "Interested? Ask for a demo" (`.btn--border`).
- **Destination**: BK Construction (Next.js App Router + TS + Tailwind) — `src/components/ui/PointButton.tsx` + `src/styles/point-button.css`.
- **Fidelity**: motion-faithful. Colours, copy and font switched to the BK palette.

Source: the reference CSS was read from entrar.in/entrar_new_website/css/style.css in a browser (the capture shell cannot reach the site), copied verbatim into `ref.html`, and captured on a virtual clock at 60 fps next to `clone.html`. No JS is involved on the reference (main.js has no hover handlers).

## Motion spec

| element | trigger | start | duration | from → to | easing | notes |
|---|---|---|---|---|---|---|
| dot (md, 56px button) | pointer enter | 0 ms | 200 ms | 11×11 @ left 32 → 39×40 @ left 7 | ease-out | width, height, left, transform transition together; stays vertically centred |
| dot (lg, 65px button) | pointer enter | 0 ms | 200 ms | 11×11 @ left 32 → 49×49 @ left 8 | ease-out | same |
| arrow (27×16, centred in dot) | pointer enter | 0 ms | instant | opacity 0 → 1 | none | no transition on opacity |
| dot | pointer leave | 0 ms | 200 ms | reverse of the above | ease-out | |
| arrow | pointer leave | 0 ms | instant | opacity 1 → 0 | none | |
| hover rules | — | — | — | only under `(hover:hover) and (pointer:fine)` | — | touch devices get no hover state |
| mobile ≤767px | — | — | — | button 40px tall, padding 0 28 0 35; resting dot 8×8 @ left 15 | — | |

## Additions (BK, not in the reference)
- Keyboard: `:focus-visible` shows the hovered state plus a gold focus ring.
- `prefers-reduced-motion: reduce` turns the transition off (state still changes).
- Three variants: `solid` (gold / black dot / gold arrow), `outline` (gold border on dark), `outline-light` (ivory on photos).

## Verification (round 2 of 2)
| element / property | timing err (start/end/dur) | easing (ref → clone) | dot track max diff | result |
|---|---|---|---|---|
| md hover-in: dot + arrow | 0 / 0 / 0 s | ease-out 200 → ease-out 200 | 0 px | pass |
| md hover-out | 0 / 0 / 0 s | ease-out 200 → ease-out 200 | 0 px | pass |
| lg hover-in | 0 / 0 / 0 s | ease-out 200 → ease-out 200 | 0 px | pass |
| lg hover-out | 0 / −0.017 / −0.017 s | ease-out 200 → ease-out 200 | 0 px | pass |

Pixel mismatch (20–100 %) is the intended colour/background change, not motion.
Round 1 failed on x (16 px): the 600px capture viewport hit the mobile breakpoint, and the solid variant had a 1px border the reference lacks. Fixed by capturing at 1440×900 and removing the border from `solid`.
Sheets: compare-2/*/sheets/compare-01.png
