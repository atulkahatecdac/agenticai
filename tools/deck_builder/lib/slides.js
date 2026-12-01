// Slide kinds. Every kind draws on the reference deck's frame: bold navy title at the top
// left, grey subtitle under it, white background, and (here) a DEMO bar at the bottom.

const { C, F, G } = require("./theme");
const { textH } = require("./text");
const { renderColumn, columnH, blockH, text, circle, card, pill, eyebrow, arrow, B } = require("./blocks");
const { iconData } = require("./icons");

const MASTER = "DECK_CONTENT";
const BLANK = "DECK_BLANK";
const OPENER = "DECK_OPENER";

function defineMasters(pres) {
  pres.defineSlideMaster({
    title: MASTER,
    background: { color: C.white },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: G.MX, y: G.titleY, w: G.CW, h: G.titleH, fontFace: F.body, fontSize: 28, bold: true, color: C.navy, margin: 0, valign: "middle", align: "left" }, text: "" } },
    ],
  });
  pres.defineSlideMaster({ title: BLANK, background: { color: C.white }, objects: [] });
  // Session opener: the title sits lower, under a coral eyebrow line.
  pres.defineSlideMaster({
    title: OPENER,
    background: { color: C.white },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: G.MX, y: 0.5, w: G.CW, h: 0.58, fontFace: F.body, fontSize: 28, bold: true, color: C.navy, margin: 0, valign: "middle", align: "left" }, text: "" } },
    ],
  });
}

// Largest size (28pt down to 20pt) at which the title fits on one line of the content width.
function titleSize(t) {
  let size = 28;
  while (size > 20 && t.length * size * 0.56 > G.CW * 72) size -= 1;
  return size;
}

// Deck-wide style options, set by build.js from deck.config.js (titleUnderline: gold bar under every title).
const STYLE = { titleUnderline: false };
const titleW = (t, size) => Math.min(G.CW, t.length * size * 0.44 / 72);

function header(slide, s, underline = STYLE.titleUnderline) {
  // pptxgenjs drops a placeholder-level fontSize (titles always come out at the master's 28pt), so an explicit
  // titleSize (e.g. to match a hand-made slide) goes on the text run instead.
  if (s.titleSize) slide.addText([{ text: s.title, options: { fontSize: s.titleSize } }], { placeholder: "title" });
  else slide.addText(s.title, { placeholder: "title", fontSize: titleSize(s.title) });
  if (underline) goldBar(slide, G.MX, 0.86, titleW(s.title, s.titleSize || titleSize(s.title)), 0.05);
  const sy = underline ? G.subY + 0.1 : G.subY;
  if (s.subtitle) text(slide, s.subtitle, { x: G.MX, y: sy, w: G.CW, h: G.subH, fontSize: 13.5, color: C.slate });
}

function demoBar(slide, demo) {
  if (!demo) return;
  const concept = /^concept/i.test(demo);
  card(slide, G.MX, G.demoY, G.CW, G.demoH);
  pill(slide, concept ? "TALK" : "DEMO", G.MX + 0.08, G.demoY + 0.06, 0.56, G.demoH - 0.12, concept ? C.teal : C.coral, 8);
  const size = demo.length > 120 ? 8 : demo.length > 95 ? 8.5 : 9;
  text(slide, concept ? "Concept slide – no code; discuss" : demo, {
    x: G.MX + 0.76, y: G.demoY, w: G.CW - 0.86, h: G.demoH, fontSize: size, valign: "middle",
    fontFace: concept ? F.body : F.code, color: concept ? C.slate : C.navy, italic: concept,
  });
}

// ------------------------------------------------------------------ kinds
const K = {};

// When a column is shorter than the space it has, open up the gaps between its blocks a
// little and centre the result vertically, so slides don't end half-way down the page.
function balance(blocks, w, avail) {
  const h = columnH(blocks, w), slack = avail - h, n = blocks.length;
  if (slack <= 0.05 || s_noBalance(blocks)) return { extra: 0, h };
  const extra = n > 1 ? Math.min(0.3, (slack * 0.5) / (n - 1)) : 0;
  return { extra, h: h + extra * (n - 1) };
}
const s_noBalance = (blocks) => blocks.some((b) => b.type === "image");

K.content = async (ctx, s) => {
  header(ctx.slide, s);
  const top = s.subtitle ? G.top : G.topNoSub;
  const bottom = s.demo ? G.bottom : G.bottomNoDemo;
  const avail = bottom - top;
  const cols = s.left || s.right
    ? (() => {
        const r = s.split || [1, 1], gap = s.gap ?? 0.4, lw = ((G.CW - gap) * r[0]) / (r[0] + r[1]);
        return [{ blocks: s.left || [], x: G.MX, w: lw }, { blocks: s.right || [], x: G.MX + lw + gap, w: G.CW - lw - gap }];
      })()
    : [{ blocks: s.blocks || [], x: G.MX, w: G.CW }];
  for (const c of cols) Object.assign(c, balance(c.blocks, c.w, avail));
  const tallest = Math.max(...cols.map((c) => c.h));
  const offset = s.top ? 0 : Math.max(0, Math.min(0.45, (avail - tallest) / 2));
  for (const c of cols) await renderColumn(ctx, c.blocks, c.x, top + offset, c.w, bottom, c.extra);
  demoBar(ctx.slide, s.demo);
};

// side: { box: {x, y, w, h}, size, items: [{ label, code }] } – a text box next to the picture: each item is a
// bulleted bold label with its code lines indented under it, blank line between items (a hand-made layout).
function sideNotes(slide, side) {
  const size = side.size || 12, runs = [];
  side.items.forEach((it, i) => {
    if (i) runs.push({ text: "", options: { breakLine: true } });
    runs.push({ text: it.label, options: { bold: true, bullet: true, breakLine: true } });
    const lines = (it.code || "").split("\n");
    // A non-breaking-space prefix stands in for the level-2 indent (pptxgenjs writes marL="0" for indentLevel).
    lines.forEach((ln, j) => runs.push({ text: " ".repeat(8) + ln.replace(/^ +/, (m) => " ".repeat(m.length)), options: { breakLine: j < lines.length - 1 || i < side.items.length - 1 } }));
  });
  slide.addText(runs, {
    x: side.box.x, y: side.box.y, w: side.box.w, h: side.box.h, fontFace: F.body, fontSize: size,
    color: "000000", valign: "top", margin: 0.05, paraSpaceBefore: 0, paraSpaceAfter: 0,
  });
}

// Full-slide figure (an infographic that carries its own title).
K.image = async (ctx, s) => {
  // full: true fits the picture to the whole slide (centred, aspect kept), with no title, margins or DEMO bar.
  if (s.full) {
    const ih = Math.min(G.H, G.W / s.ratio);   // pictures wider than 16:9 are centred vertically too
    await B.image.render(ctx, { path: s.path, ratio: s.ratio, alt: s.alt || "" }, 0, (G.H - ih) / 2, G.W, ih);
    return;
  }
  const top = s.title ? (s.subtitle ? G.top : G.topNoSub) : 0.18;
  if (s.title) header(ctx.slide, s, s.box ? false : STYLE.titleUnderline);   // hand-made layouts: no underline
  // box: {x, y, w, h} in inches places the picture exactly (fitted, aspect kept) – e.g. to match a hand-made slide.
  if (s.box) {
    await B.image.render(ctx, { path: s.path, ratio: s.ratio, alt: s.alt || s.title || "" }, s.box.x, s.box.y, s.box.w, s.box.h);
    if (s.side) sideNotes(ctx.slide, s.side);
    demoBar(ctx.slide, s.demo);
    return;
  }
  const bottom = s.demo ? G.demoY - 0.1 : G.H - 0.18;
  await B.image.render(ctx, { path: s.path, ratio: s.ratio, alt: s.alt || s.title || "" }, 0.3, top, G.W - 0.6, bottom - top);
  demoBar(ctx.slide, s.demo);
};

K.cover = async (ctx, s) => {
  const sl = ctx.slide;
  eyebrow(sl, s.eyebrow, G.MX, 0.62, 4.6);
  text(sl, s.title, { x: G.MX, y: 0.9, w: 4.7, h: 1.0, fontSize: 40, bold: true, valign: "top" });
  text(sl, s.description, { x: G.MX, y: 1.85, w: 4.4, h: 0.8, fontSize: 13.5, color: C.slate });
  eyebrow(sl, "Instructor", G.MX, 2.9, 4.4);
  text(sl, s.author, { x: G.MX, y: 3.12, w: 4.4, h: 0.3, fontSize: 15, bold: true });
  text(sl, s.authorLink, { x: G.MX, y: 3.42, w: 4.4, h: 0.25, fontSize: 11, color: C.slate });
  eyebrow(sl, "Course repository", G.MX, 3.85, 4.4);
  text(sl, s.repo, { x: G.MX, y: 4.07, w: 4.4, h: 0.25, fontSize: 11, color: C.slate });
  text(sl, s.footnote, { x: G.MX, y: 4.95, w: 4.4, h: 0.22, fontSize: 9.5, color: C.muted });
  // right: vertical journey of icons
  const n = s.journey.length, x0 = 5.55, y0 = 0.55, step = (4.6 - 0.62) / (n - 1), d = 0.62;
  for (const [i, j] of s.journey.entries()) {
    const y = y0 + i * step;
    if (i < n - 1) sl.addShape("line", { x: x0 + d / 2, y: y + d + 0.04, w: 0, h: step - d - 0.08, line: { color: C.line, width: 1.25, endArrowType: "triangle" } });
    await circle(sl, x0, y, d, [C.coral, C.navy, C.teal, C.navy, C.coral][i % 5], j.icon);
    text(sl, j.title, { x: x0 + d + 0.2, y: y + 0.05, w: 3.4, h: 0.26, fontSize: 13, bold: true });
    text(sl, j.text, { x: x0 + d + 0.2, y: y + 0.31, w: 3.4, h: 0.24, fontSize: 10.5, color: C.slate });
  }
};

K.map = async (ctx, s) => {
  header(ctx.slide, s);
  const sl = ctx.slide, rowH = 0.4, y0 = G.top + 0.02;
  for (const [i, r] of s.rows.entries()) {
    const y = y0 + i * rowH;
    if (i % 2 === 0) card(sl, G.MX, y, G.CW, rowH - 0.04);
    pill(sl, `S${i + 1}`, G.MX + 0.12, y + 0.07, 0.5, rowH - 0.18, i % 2 ? C.navy : C.coral, 9.5);
    text(sl, r.title, { x: G.MX + 0.78, y, w: 4.4, h: rowH - 0.04, fontSize: 12.5, bold: true, valign: "middle" });
    text(sl, r.focus, { x: G.MX + 5.25, y, w: 3.65, h: rowH - 0.04, fontSize: 10.5, color: C.slate, valign: "middle" });
  }
};

// Session opener: goals on the left, agenda card on the right (reference "Today's Goals & Agenda").
K.opener = async (ctx, s) => {
  const sl = ctx.slide;
  eyebrow(sl, s.eyebrow, G.MX, 0.26, G.CW);
  sl.addText(s.title, { placeholder: "title", fontSize: titleSize(s.title) });
  if (STYLE.titleUnderline) goldBar(sl, G.MX, 1.1, titleW(s.title, titleSize(s.title)), 0.05);
  text(sl, s.subtitle, { x: G.MX, y: STYLE.titleUnderline ? 1.2 : 1.12, w: G.CW, h: 0.3, fontSize: 13.5, color: C.slate });
  await renderColumn(ctx, [{ type: "icons", items: s.goals, size: 12, titleSize: 12.5, gap: 0.2 }], G.MX, 1.62, 4.25, 5.2);
  const ax = 5.2, aw = G.CW - (ax - G.MX), ay = 1.55, ah = 5.2 - ay;
  card(sl, ax, ay, aw, ah);
  eyebrow(sl, "Agenda", ax + 0.25, ay + 0.2, aw - 0.5, C.muted);
  const n = s.agenda.length, size = n > 10 ? 10.5 : 11.5, avail = ah - 0.62, step = Math.min(0.32, avail / n);
  for (const [i, a] of s.agenda.entries()) {
    const y = ay + 0.52 + i * step;
    sl.addShape("ellipse", { x: ax + 0.28, y: y + step / 2 - 0.04, w: 0.08, h: 0.08, fill: { color: C.muted }, line: { color: C.muted, width: 0 } });
    text(sl, a, { x: ax + 0.5, y, w: aw - 0.7, h: step, fontSize: size, valign: "middle" });
  }
};

// Session summary: what we built (left), key takeaways + next session (right).
K.summary = async (ctx, s) => {
  header(ctx.slide, s);
  const sl = ctx.slide;
  let y = G.top + 0.05;
  for (const [i, it] of s.built.entries()) {
    pill(sl, it.tag, G.MX, y + 0.03, 0.62, 0.26, i % 2 ? C.navy : C.coral, 8.5);
    text(sl, it.title, { x: G.MX + 0.8, y, w: 3.5, h: 0.26, fontSize: 12.5, bold: true });
    const th = textH(it.text, 10.5, 3.5);
    text(sl, it.text, { x: G.MX + 0.8, y: y + 0.27, w: 3.5, h: th + 0.02, fontSize: 10.5, color: C.slate });
    y += 0.27 + th + 0.13;
  }
  if (y > G.bottomNoDemo + 0.02) ctx.warn(`summary list ends at ${y.toFixed(2)}"`);
  const rx = 5.05, rw = G.CW - (rx - G.MX);
  const nextH = s.next ? 0.8 : 0;
  const kh = 5.2 - G.top - (s.next ? nextH + 0.18 : 0);
  card(sl, rx, G.top, rw, kh);
  eyebrow(sl, "Key takeaways", rx + 0.22, G.top + 0.16, rw - 0.44, C.teal);
  await renderColumn(ctx, [{ type: "bullets", items: s.takeaways, size: 11, gap: 0.08 }], rx + 0.22, G.top + 0.46, rw - 0.44, G.top + kh - 0.1);
  if (s.next) {
    const ny = G.top + kh + 0.18;
    card(sl, rx, ny, rw, nextH, C.navy);
    eyebrow(sl, "Next", rx + 0.22, ny + 0.13, rw - 0.44);
    text(sl, s.next, { x: rx + 0.22, y: ny + 0.36, w: rw - 0.44, h: 0.36, fontSize: 12, bold: true, color: C.white });
  }
};

// Explainer: one idea in plain words (a style borrowed from social-media carousel slides).
//   what      1–2 plain sentences (left, top)
//   flow      2–4 steps [{ icon, label }] drawn as outlined boxes with arrows (optional)
//   why       2–4 short lines under the heading whyTitle (default "Why use it?"; optional)
//   left      extra blocks under "why" (optional)
//   right column, under the heading exampleTitle (default "Example"; null = no heading):
//     example (one line), then trace (monospace run in an outlined box) or code (navy panel)
//     or right (any blocks), then terms (a grey "In code: ..." line). All optional.
//   takeaway  one short line in a box at the bottom (optional)
//   split     [left, right] column ratio (default [1, 1])
const EX = { top: 1.12, gap: 0.2, takeY: 4.5, takeH: 0.46 };
const pt = (p) => p / 72;

function goldBar(slide, x, y, w, h = 0.035) {
  slide.addShape("rect", { x, y, w, h, fill: { color: C.gold }, line: { color: C.gold, width: 0 } });
}

function underlinedHeading(slide, label, x, y, w, size = 15) {
  text(slide, label, { x, y, w, h: 0.3, fontSize: size, bold: true });
  goldBar(slide, x, y + 0.32, Math.min(w, label.length * size * 0.42 / 72 + 0.05));
  return 0.46;
}

async function stepFlow(slide, steps, x, y, w) {
  const n = steps.length, gap = n > 3 ? 0.22 : 0.28, bw = (w - gap * (n - 1)) / n, bh = 0.5;
  const size = bw < 1.0 ? 8.5 : 10, isz = bw < 1.0 ? 0.18 : 0.22;
  for (const [i, st] of steps.entries()) {
    const bx = x + i * (bw + gap);
    slide.addShape("roundRect", { x: bx, y, w: bw, h: bh, fill: { color: C.white }, line: { color: C.navy, width: 1 }, rectRadius: 0.08 });
    const data = st.icon ? await iconData(st.icon, C.navy) : null;
    const ix = data ? isz + 0.13 : 0.08;
    if (data) slide.addImage({ data, x: bx + 0.08, y: y + (bh - isz) / 2, w: isz, h: isz, altText: st.icon });
    // shrink (down to 7.5pt) until the longest word fits on one line, so words never break mid-word
    const longest = Math.max(...String(st.label).split(/\s+/).map((w) => w.length));
    let fs = size;
    while (fs > 7.5 && longest * fs * 0.56 / 72 > bw - ix - 0.08) fs -= 0.5;
    text(slide, st.label, { x: bx + ix, y, w: bw - ix - 0.06, h: bh, fontSize: fs, bold: true, valign: "middle", align: data ? "left" : "center" });
    if (i < n - 1) arrow(slide, bx + bw + 0.04, y + bh / 2, bx + bw + gap - 0.04, y + bh / 2, C.navy);
  }
  return bh;
}

function traceBox(ctx, trace, x, y, w, size = 10.5) {
  const lines = trace.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  while (size > 8.5 && longest * size * 0.55 > (w - 0.3) * 72) size -= 0.5;
  if (longest * size * 0.55 > (w - 0.3) * 72) ctx.warn("a trace line is too long for the box");
  const h = lines.length * pt(size) * 1.25 + 0.3;
  ctx.slide.addShape("roundRect", { x, y, w, h, fill: { color: C.white }, line: { color: C.navy, width: 1 }, rectRadius: 0.06 });
  ctx.slide.addText(lines.map((l, i) => ({ text: l || " ", options: { breakLine: i < lines.length - 1 } })), {
    x: x + 0.15, y: y + 0.13, w: w - 0.3, h: h - 0.2, fontFace: F.trace, fontSize: size, color: C.navy,
    margin: 0, valign: "top", lineSpacingMultiple: 1.05, fit: "none",
  });
  return h;
}

K.explainer = async (ctx, s) => {
  const sl = ctx.slide;
  header(sl, { title: s.title }, true);
  const r = s.split || [1, 1], gap = 0.4, lw = ((G.CW - gap) * r[0]) / (r[0] + r[1]), rw = G.CW - lw - gap;
  const bottom = s.takeaway ? EX.takeY - 0.08 : s.demo ? G.bottom : G.bottomNoDemo;

  // left: what -> flow -> why -> extra blocks
  const lx = G.MX;
  let y = EX.top;
  if (s.what) {
    const wh = textH(s.what, 13.5, lw);
    text(sl, s.what, { x: lx, y, w: lw, h: wh, fontSize: 13.5 });
    y += wh + EX.gap;
  }
  if (s.flow) y += (await stepFlow(sl, s.flow, lx, y, lw)) + EX.gap + 0.04;
  if (s.why) {
    y += underlinedHeading(sl, s.whyTitle || "Why use it?", lx, y, lw);
    const why = s.why.join("\n"), yh = textH(why, 12.5, lw, F.body, 1.25);
    text(sl, why, { x: lx, y, w: lw, h: yh, fontSize: 12.5, color: C.slate, lineSpacingMultiple: 1.1 });
    y += yh + EX.gap;
  }
  if (s.left) y += await renderColumn(ctx, s.left, lx, y, lw, bottom) + EX.gap;
  if (y - EX.gap > bottom + 0.02) ctx.warn(`left column ends at ${(y - EX.gap).toFixed(2)}" (limit ${bottom.toFixed(2)}")`);

  // right: heading -> example -> trace / code / blocks -> terms
  const rx = G.MX + lw + gap;
  y = EX.top;
  if (s.exampleTitle !== null) y += underlinedHeading(sl, s.exampleTitle || "Example", rx, y, rw);
  if (s.example) {
    const eh = textH(s.example, 12, rw);
    text(sl, s.example, { x: rx, y, w: rw, h: eh, fontSize: 12, color: C.slate });
    y += eh + 0.1;
  }
  if (s.trace) y += traceBox(ctx, s.trace, rx, y, rw, s.traceSize) + 0.16;
  if (s.code) {
    const b = { type: "code", code: s.code, size: s.codeSize, caption: s.codeCaption };
    const h = blockH(b, rw);
    await B.code.render(ctx, b, rx, y, rw, h);
    y += h + 0.16;
  }
  if (s.right) y += await renderColumn(ctx, s.right, rx, y, rw, bottom) + 0.16;
  if (s.terms) {
    const th = textH(s.terms, 11, rw);
    text(sl, s.terms, { x: rx, y, w: rw, h: th, fontSize: 11, color: C.slate });
    y += th + 0.16;
  }
  if (y - 0.16 > bottom + 0.02) ctx.warn(`right column ends at ${(y - 0.16).toFixed(2)}" (limit ${bottom.toFixed(2)}")`);

  if (s.takeaway) {
    const kw = 7.6, kx = (G.W - kw) / 2;
    sl.addShape("roundRect", { x: kx, y: EX.takeY, w: kw, h: EX.takeH, fill: { color: C.soft }, line: { color: C.navy, width: 1 }, rectRadius: 0.12 });
    const size = s.takeaway.length > 70 ? 13 : 15;
    text(sl, s.takeaway, { x: kx + 0.15, y: EX.takeY, w: kw - 0.3, h: EX.takeH, fontSize: size, bold: true, align: "center", valign: "middle" });
  }
  demoBar(sl, s.demo);
};


module.exports = { K, defineMasters, MASTER, BLANK, OPENER, STYLE };
