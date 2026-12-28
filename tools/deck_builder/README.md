# Deck builder (shared engine)

Builds the course decks from slide content written as JavaScript data. These decks use it:

| Deck folder | Writes | Content |
|---|---|---|
| `16_PGP-Agentic/4_autonomous_ai_systems_and_multi_agent_orchestration/deck_builder/` | `16_PGP-Agentic/4_autonomous_ai_systems_and_multi_agent_orchestration/Autonomous AI Systems and Multi-Agent Orchestration.pptx` | one file per session |
| `16_PGP-Agentic/3_building_and_shipping_llm_applications/deck_builder/` | `16_PGP-Agentic/3_building_and_shipping_llm_applications/Building and Shipping LLM Applications.pptx` | one file per session |
| `14_advanced/deck_builder/` | `14_advanced/Agentic AI - Advanced Engineering.pptx` | one file per module |
| `14_advanced/19_capstone/docassist/deck_builder/` | `14_advanced/19_capstone/docassist/docassist.pptx` | one file per part of the capstone |

All these decks share one design: navy text, coral accent, teal secondary, Calibri, pale cards, icons in coloured
circles, and a DEMO bar on every content slide naming the script to run. They have no speaker notes and no
footers. The `.pptx` files are generated, so edit the content files: manual edits in PowerPoint are lost on the
next build.

## Setup and build

```bash
cd tools/deck_builder
npm install                 # once: pptxgenjs, react-icons, sharp (pinned in package.json)

cd ../../14_advanced/deck_builder      # or 16_PGP-Agentic/4_autonomous_ai_systems_and_multi_agent_orchestration/deck_builder
npm run build                          # writes the deck named in deck.config.js
npm run build -- --only 07             # just one content file (07_….js), for quick checks
npm run build -- --out test.pptx       # write somewhere else
```

Close the deck in PowerPoint before rebuilding. The build prints a `WARN` line for anything that would not fit:
a column of content that runs past the DEMO bar, a summary list that is too long, or a DEMO line over 100
characters. A clean build reports `0 warning(s)`.

To check the result visually, render every slide to PNG through PowerPoint:

```powershell
powershell -ExecutionPolicy Bypass -File tools\deck_builder\tools\render.ps1 -Deck "14_advanced\Agentic AI - Advanced Engineering.pptx" -OutDir out_png
```

## Layout

| Path | What it holds |
|---|---|
| `build.js` | `node build.js <deckDir>`: reads `<deckDir>/deck.config.js` and `<deckDir>/content/*.js`, writes the deck. |
| `lib/theme.js` | Colours, fonts and slide geometry. |
| `lib/blocks.js` | Content blocks: `text`, `bullets`, `icons`, `steps`, `cards`, `tiles`, `flow`, `tree`, `chain`, `code`, `table`, `compare`, `callout`, `image`, `cols`, `heading`, `trace`, `diagram`. |
| `lib/slides.js` | Slide kinds: `cover`, `map`, `opener`, `content` (default), `explainer`, `image`, `summary`. |
| `lib/icons.js`, `lib/text.js` | Icon rendering and text measurement. |
| `assets/` | Infographics used by more than one deck. |
| `tools/render.ps1` | PNG export of every slide for visual QA. |

A deck folder holds `deck.config.js` (`out`, `title`, `author`), `content/NN_*.js` (one section each, built in
file-name order), `assets/` (its own images) and a `package.json` whose `build` script calls this engine.
An image's `src` is looked up in the deck's `assets/` first, then in the shared `assets/` here.

## Writing slides

Each content file exports `{ section, slides }`. A content slide is a title, an optional subtitle, a DEMO line,
and either one column of blocks or two columns (`left` / `right`, widths set with `split`):

```js
{
  title: "Writing a Tool",
  subtitle: "A normal Python function plus a decorator",
  demo: "06_langchain_agents/06_1_tool_calling.py",   // or "Concept" for a discussion slide
  split: [1.2, 1],
  left:  [{ type: "code", caption: "tool.py", code: "@tool\ndef ..." }],
  right: [{ type: "icons", items: [{ icon: "FaTag", title: "@tool", text: "..." }] }],
}
```

### Explainer slides (the Advanced deck's style)

One idea per slide, in plain words: a gold-underlined title; on the left a 1–2 sentence `what`, an optional
`flow` of 2–4 outlined steps and a `why` list; on the right an `example` heading with a monospace `trace`, a
`code` panel or any `right` blocks, then an optional grey `terms` line that names the jargon; a one-line
`takeaway` box at the bottom. Plain words come first – the technical term goes in `terms`.

```js
{
  kind: "explainer",
  title: "Pausing for a Human",
  demo: "08_langgraph_cycles_HIL_persistence/08_2_human_approval_gate.py",
  what: "The graph stops, asks a person, then carries on with their answer.",
  flow: [{ icon: "FaRobot", label: "LLM checks it" }, { icon: "FaHand", label: "Pause and ask" }],
  why: ["Big payments need a human yes.", "The graph waits without losing its place."],
  exampleTitle: "Example: an expense claim",       // null = no heading
  trace: "Expense: $650\nGraph:   Paused...",       // or code: "...", or right: [blocks]
  terms: "In code: **interrupt()** pauses.",
  takeaway: "Pause, ask a person, then carry on.",
  split: [1, 1.2],                                  // optional column ratio
}
```

`whyTitle` renames "Why use it?"; `left` adds blocks under `why`; `codeSize`/`traceSize` set font sizes.
For a second example on the same side, add `{ type: "heading", text }` (gold-underlined heading) and
`{ type: "trace", trace, size }` (another outlined monospace box) to `right`.
To match hand-made slides: `{ type: "callout", style: "note", text }` is the cream note box, and a table takes
`headColor: "orange"` (or any theme key or hex colour) for its header row.
The build warns when a column runs into the takeaway box. A deck can put the same gold bar under every
content-slide title with `titleUnderline: true` in its `deck.config.js` (the Advanced and PGP course 3 decks do;
the PGP course 4 deck doesn't). Image slides placed with `box` keep their hand-made layout and get no underline.

- In text, `**bold**` is bold and `` `code` `` is shown in the code font.
- Icon names come from [react-icons](https://react-icons.github.io/react-icons/) (`Fa…` = Font Awesome 6,
  `Md…` = Material, `Lu…` = Lucide). An unknown name stops the build and lists it.
- An infographic that carries its own title is a full-slide image: `{ kind: "image", src: "file.png", demo: "..." }`.
  Add `full: true` to fill the whole slide (centred, aspect kept) with no margins or DEMO bar.
  An image slide with a `title` gets the normal content-slide title; `box: { x, y, w, h }` (inches) places the
  picture exactly, e.g. to reproduce a slide that was made by hand in PowerPoint. With `box`, an optional
  `side: { box, size, items: [{ label, code }] }` adds a text box of bulleted bold labels with code lines under
  them, and `titleSize` fixes the title's point size (otherwise titles use the master's 28pt).
  Keep images as palette PNGs (sharp `png({ palette: true })`) so the decks stay small.
- `tree` connects every box in a row to every box in the next row. That suits fan-out (1 → n) and join
  (n → 1); for anything else (n → n) use a `table` or several `chain`s instead.
- `diagram` places coloured outlined boxes and arrows by hand (inches from the block's top-left corner), for a
  picture no other block can draw: `{ type: "diagram", h, boxes: [{ x, y, w, h, color, n, title, text }], arrows:
  [{ from: [x, y], to: [x, y], label }] }`. Colours: blue, green, orange, purple, red, teal, navy; `solid: true`
  fills the box. Examples: `14_advanced/deck_builder/content/16_guardrails.js`.
- Code shown on a slide should match the demo script it names.
- Each deck's README says what its DEMO paths are relative to.
