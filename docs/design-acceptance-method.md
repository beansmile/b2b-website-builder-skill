# Design acceptance mode (traditional manufacturing export)

Use this when the goal is to **evaluate the skill's design output** for a manufacturing exporter, not
to ship a real client site. The deliverable is three genuinely different directions plus one fully
built home page, passing the same gates a real manufacturing project would pass.

## 1. Set up an honest demo brief

- Pick a traditional manufacturing segment not used in the last two runs (industrial equipment,
  precision components, OEM/ODM electronics, furniture, building materials, packaging, etc.).
- Invent a manufacturer name, domain, and internally consistent demo facts (founding year, factory
  area, certifications, export markets, MOQ, lead time, capacity). Mark them `demo` in `facts.json`;
  never present them as real.
- Write English-first site copy; keep one fact set across all directions so the client compares art
  direction, not content.
- Do **not** deploy. Gate 3 stays `pending` until the user picks a direction.

## 2. Generate three different directions

```bash
node <skill>/scripts/generate_design_genome.mjs \
  --domain <demo-domain> --industry <equipment|oem|furniture|...> --goal lead-gen \
  --history design-history \
  --out .site-brief/design-genome.json
```

The engine rotates the three manufacturing design grammars (editorial-frameless /
technical-industrial / export-trade), presets, heroes, rhythms, grids, type pairings, surface
sequences, proof devices, media treatments, navigation, footer models and signature details.
A/B/C are forced to differ on ≥3 structural axes.

## 3. Build the comparison viewer

- Read `references/03-visual-direction.md §2.1/§8` and `03c-design-variation.md`.
- Assemble `.site-brief/style-tiles/index.html` from the generated genomes, not from the sample
  template's section order.
- Run `check_design_variation.mjs --candidate .site-brief/style-tiles/index.html --stage tile`.
- Auto-open the viewer and stop at Gate 3.

## 4. Build one full home page

- After the user picks A/B/C, freeze `DESIGN.md` + `tokens.css`.
- Build the page in the genome rhythm order, using the new composition sections where chosen.
- Run P4.5 (`check_aesthetics.mjs` + `check_design_variation.mjs --genome .site-brief/design-genome.json`).
- Fix C1–C4 (chrome scale), N/G blockers, V1/V6 media deficits, and aesthetic blockers. Then stop;
  never deploy.

## 5. Report

Summarize: three genome cards (preset, family, hero, rhythm, footer model, structural axes
differing), the chosen direction, the built page, aesthetic score, variation score, and screenshots.
