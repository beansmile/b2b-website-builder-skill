# Showcase demos — reference only, never a template

These three files demonstrate the *ceiling* of the visual system. They are **not** a layout
library and must not be copied into a client project.

Observed failure mode (Dec 2026): a generated "woodwork atelier" site was served from
`demo-preview/index.html` almost verbatim — identical markup skeleton, identical composition
sequence (`hero-editorial → proof-band → gallery-stagger → image-split → bento → project-index →
visual-band`), identical demo sentences. The only thing that changed was a few labels. That is a
reskin, not a design.

Rules:

1. Do not copy the markup, class list, or section order of these files.
2. Do not reuse their sample copy. Every sentence in a delivered site must trace to `facts.json`
   or client-supplied content.
3. The three demos share a house style; two of them even share a composition sequence. Treat them
   as negative fixtures as well as inspiration.
4. Before Gate 3 and in P4.5, run:

   ```bash
   node scripts/check_design_variation.mjs \
     --candidate <page.html> --against docs/showcase,demo-preview --stage site
   ```

   A candidate cloned from these files fails N1/N2/N3/N4.
