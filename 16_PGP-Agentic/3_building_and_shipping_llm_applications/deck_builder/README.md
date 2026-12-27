# Deck builder – Building and Shipping LLM Applications

Generates `../Building and Shipping LLM Applications.pptx` (PGP course 3, ten sessions) with the shared engine in
`tools/deck_builder` – same design and slide kinds as the 14_advanced deck (explainer slides, gold title underline).

```bash
cd tools/deck_builder && npm install          # once
cd ../../16_PGP-Agentic/3_building_and_shipping_llm_applications/deck_builder
npm run build                                  # writes the deck; aim for 0 warning(s)
npm run build -- --only 04                     # just content/04_*.js
```

- Edit `content/00_intro.js … 10_fine_tuning.js`, not the .pptx – manual edits are lost on rebuild.
- DEMO paths are relative to `16_PGP-Agentic/3_building_and_shipping_llm_applications/`.
- Traces on the slides are real output from running the demos; after changing a demo, run it and update its slide.
- `assets/`: `faq_map.png` (from 01_6), `invoice.png` (06_1), `damaged_mouse.jpg` (06_3) and two pictures shared with
  the 14_advanced deck (`hnsw_overview.png`, `reranker_bi_vs_cross_encoder.png`).
- The deck has no dates or times: the schedule lives outside it.
- **Big text for the projector:** `big_text.js` picks the largest font that fits (15 pt or more for most text) and splits a
  crowded slide in two or more ("– Code", "– Example", "(1 of 2)", "Part 2"). One idea in a content file can therefore
  become several slides (239 in all). To switch it off for a session, remove the last line
  (`module.exports = require("../big_text")…`) of its content file. `calibri_widths.json` holds the letter widths it measures with.
