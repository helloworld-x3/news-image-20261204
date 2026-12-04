# Weekly News — Friday, 4 December 2026

[![news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/helloworld-x3/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/helloworld-x3/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204)

Entry for the make.fun bounty [Sum up 4 December's world news in one image](https://make.fun/bounty/news-image-20261204) — one English news card for Friday, 4 December 2026.

## The day's stories

**Lead — González returns home after two years in exile (Venezuela).** Edmundo González, 77, widely recognised as the winner of Venezuela's July 2024 presidential election, flew home from Spain on Thursday after 27 months in exile. Nobel Peace Prize winner María Corina Machado greeted him at Simón Bolívar airport near Caracas, where hundreds of supporters chanted "elections now". His return follows the removal of Nicolás Maduro from power, and the opposition is pressing for elections next year.

**Papua riots kill 62 (Indonesia).** Police said at least 62 people were killed and 69 injured in riots across Papua, with more than 11,000 displaced, after a deadly attack on a Papuan student dormitory.

**Trump signs 63 pardons (United States).** President Trump granted 63 pardons and commutations on Thursday, including drug offenders and nine people convicted of Clean Air Act violations.

**Yoon's jail term cut to 23 years (South Korea).** An appeals court reduced ex-President Yoon Suk Yeol's sentence to 23 years for ordering drones over North Korea to build a case for martial law.

## How it is built

- `card.html` — the card layout (HTML/CSS, Weekly News masthead, headline strip, real photo, summary box, three secondary stories, source line).
- `photos/gonzalez-machado.jpg` — the real main photo: González and Machado campaigning in Caracas in August 2024 (Confidencial, CC BY 3.0, via Wikimedia Commons), labelled as a file photo on the card.
- `entry.png` — the card rendered to 1024×1024 with Playwright + Chromium.
- `main.ts` — Node 22, standard library only. It first runs a pre-flight check (entry.png must exist, be a PNG or JPEG, and sit inside the gate limits: ≤ 1 MiB, ≤ 1024×1024), then copies it to `$MAKEFUN_OUTPUT_DIR/entry.png` (`/output` by default). A failed check exits non-zero without copying.
- `SOURCES.md` — every fact's source and the photo's source, photographer and licence.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE).
