# Brief — black-friday-deal-finder-01 ($250, app/v1 static site)

Competition: "Build the best real Black Friday deal finder". Top 20 share $250
(1st $50, 2nd $35, 3rd $25, 4th–10th $10, 11th–20th $7). Blind rounds x4;
round 1 cutoff Fri 2026-11-27 19:42 WIB; entries close Sat 2026-11-29 07:42 WIB.
Free entry, can_submit true.

## Entry: Friday Radar

A static deal-finder site (app/) with 26 real Black Friday deals, every price
read by the agent on 27 Nov 2026 from the store or a deals source that names
the store (9to5Mac, 9to5Toys, 9to5Google, Inc., Popular Science, Koupon,
Product Bible, BeeBulletin, Top 10 Best). Each deal: product, store, store
link (the store's own search for the exact product), sale price, usual price,
computed discount, savings, check time, source link, and an honest verdict
(NEW LOW / STRONG DEAL / GOOD DEAL / ROUTINE SALE) with one line of evidence.
Cross-store comparison where a second verified price exists (MacBook Air M5,
AirPods Pro 3, Sony XM5, Switch 2 bundle).

Features: live search, category chips, store filter, minimum-discount filter,
sort (biggest discount / biggest saving / lowest / highest price / name),
"real deals only" switch (NEW LOW + STRONG), per-deal detail panel with
cross-store comparison and more-in-category links, URL-hash state so filtered
views are shareable. Stats computed from the data (avg −36%, $4,755 total
savings). No network loads; system fonts only; original design.

## Files

- app/index.html — page shell, controls, detail panel, footer methodology
- app/style.css — original design, responsive (phone layout under 640px)
- app/deals.js — 26 deals + categories/stores/verdict labels (data only)
- app/filters.js — discount/savings math, applyFilters, sortDeals, totals
- app/render.js — renderDealCard, renderDealGrid, renderDealDetail
- app/main.js — wiring, hash state, detail panel
- main.ts — copies app/ + screenshots/ to $MAKEFUN_OUTPUT_DIR, writes
  dossier.json via vendor/makefun-frontend.ts (kit copy, unchanged)
- screenshots/ — 4 real headless-Chrome renders (cover desktop, Audio filter,
  50%+ filter, phone 390x844)

## Verification

- main.ts resolves paths relative to the script file (fileURLToPath + dirname),
  never process.cwd(); writes only to $MAKEFUN_OUTPUT_DIR; never rmSync the
  output dir. /tmp-cwd test exit 0. Grader-style 2x as uid 65534 byte-identical.
