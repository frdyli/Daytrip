# Food references and estimation

Daytrip is not medical care or emergency response. Ranges illustrate uncertainty in a reference recipe. They cannot establish what was served, evaluate a diet or rule out allergens. The daily journal accepts a note with no estimate. Neither the question policy nor the menu ordering reads body or movement data.

## Sources and reuse

| Material | Origin and rights | Implementation |
| --- | --- | --- |
| Ingredient records | U.S. Department of Agriculture, Agricultural Research Service, [FoodData Central](https://fdc.nal.usda.gov/), [SR Legacy dataset](https://fdc.nal.usda.gov/download-datasets/), April 2018. CC0 1.0. Retrieved 18 December 2026. | 45 records with FDC identifiers, descriptions and protein, fibre and sodium. Source, date and licence are included with each estimate. This is a frozen reference. |
| Dish cards | Original illustrative recipes and aliases written for Daytrip. | 15 cards. Local names like nasi lemak, 鸡饭 and bee hoon can refer to many dishes. The match is always optional. |
| Personal files | File owner or package label. | Retain the source, stated licence and date. Where unavailable, record personal provenance and the date added. Do not upload a whole reference collection into a shared card. |
| [Open Food Facts](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/) | Database under ODbL with attribution and share-alike conditions. Product photos have separate terms. | No bulk import or bundled records. Before distributing a derived database, review licensing, add attribution and supply the required share-alike release. Keep imagery out unless separately cleared. |
| Singapore HPB SG FoodID and chain menus | Check the HPB site terms at `www.hpb.gov.sg/terms-of-use/` and each publisher’s reuse terms. | No extraction, embedding or redistribution. For an individual drink, a user may record the Nutri-Grade printed on the label. Daytrip never infers a grade from a partial panel. |

The build uses committed [ingredient records](../src/domain/reference.ts). To reproduce them from the original USDA archive, run `python3 scripts/usda.py PATH_TO_SR_LEGACY_CSV_ZIP` then `python3 scripts/curate.py` in a clean checkout. The second command checks the pinned SHA-256 and chooses NDB numbers. Review future releases for changed definitions and missing values before updating the digest. Do not commit the work directory `reference/`.

## Own file import

Choose Food → Scan or add → Import file. Preview and confirm the selection. Input limits are 9.5 MB and 1,500 records per batch, up to 3,000 saved items. JSON accepts a list of records or a small USDA FDC export with nested nutrient IDs. An example CSV follows.

```csv
name,barcode,protein,fibre,sodium,grade,source,licence,updated,basis
"Sample, plain",,6,,90,,Example label,Private entry,2026-12-18,per serving
```

Protein and fibre are in grams. Sodium is in milligrams. Leave missing values blank. Supported bases are `100 g` and `per serving`. Preserve leading zeroes in barcode strings. FDC fields use nutrient IDs 1003, 1079 and 1093. The English OCR reader cannot reliably distinguish multiple columns, split labels, or salt from sodium. Choose the correct serving basis and review each value before saving. A barcode searches local records only.

## Implementation

1. Normalize Unicode and punctuation, tokenize names and aliases, then combine BM25 with cosine similarity over 256-dimensional hashed character trigrams. Exact aliases get a bonus. These are lexical features. The app never silently assigns the first match or treats free text as an exact portion.
2. Each recipe maps to a fixed list of references. The simulator makes 480 reproducible draws. It applies independent triangular variations to each component and preserves correlation among the three nutrient values within a component. An unanswered component has a relative half-width of 39%, a serving label 10%, and a clarified component 8.5%. These are assumptions. Unknown nutrient fields propagate through the result. The display rounds the 10th and 90th percentiles outwards. A confidence label describes source quality and carries no probability guarantee.
3. A clarified component updates a local multiplier. Four default observations at one shrink the personal dish mean. Three observations at that mean shrink the local venue mean. Replaying saved answers recomputes the means. A prior cannot capture new ingredients, changed recipes or a venue with inconsistent portions. This is a shrinkage heuristic, without a fitted hierarchical posterior.
4. In Show ranges, choose an optional question by comparing the expected drop in scaled interval width for each clarified ingredient with an effort cost. In 15% of cases sample uniformly across ingredients. Save the actual selection probability, the greedy alternative and reward only with an answered note. Inverse propensity weighting estimates the greedy policy’s width benefit over answered prompts. Skips, low sample sizes and large weights can bias it. The objective measures width and effort. Only independently measured labels could establish error reduction.
5. Menu helper gives priority to matching recipe and ingredient preferences and explains unknowns. A swap interval subtracts the two opposite interval endpoints. This is a conservative scenario comparison, without a calibrated probability for the difference. Weekly planning filters by recipe preference and ranks ingredient overlap. Pantry matches are by name and do not check quantities.

## Evaluation

Run `node --test tests/food.test.mjs` or use Blueprint → Nutrition Engine. The [harness](../src/simulation/evaluation.ts) has 16 hand-mapped alias queries and synthetic portion changes. Retrieval scores the first result. The policy test starts with the known recipe. Its reference uses the simulation itself with a different seed, more draws and one altered ingredient. The normalized error averages absolute interval-midpoint errors scaled separately across nutrients. Coverage is the fraction of synthetic reference midpoints inside the nominal central interval.

| Policy | Normalized error | Coverage | Absolute gap from 80% |
| --- | ---: | ---: | ---: |
| No prompt | 0.140 | 56.3% | 23.8 points |
| First ingredient | 0.120 | 60.4% | 19.6 points |
| Expected reduction | 0.056 | 68.8% | 11.3 points |

All three retrieval variants matched 15 of the 16 examples. The intervals under-cover even on this small simulation. These results do not demonstrate real-world accuracy or superiority. Before making any performance claim, collect independently labelled, permitted, venue-separated cases, include unrecognized dishes and skipped prompts, and report uncertainty around all metrics. There is no LLM baseline or meal-photo classifier in this release.
