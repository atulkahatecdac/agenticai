// Big, dark text for the projector. Used by every module that calls bigText(...) at the end of their content file.
// The shared engine (tools/deck_builder) is not changed: this file adds its own slide kinds to it.
//
// Every slide gets the LARGEST text size that fits (up to MAX), measured with the real Calibri letter widths
// (calibri_widths.json). A slide whose text would stay below MIN is split into two slides by bigText().
const path = require("path");
const fs = require("fs");
const TOOLS = path.join(__dirname, "../../../tools/deck_builder");
const ENGINE = TOOLS + "/lib/";
const { K } = require(ENGINE + "slides");
const { C, F, G } = require(ENGINE + "theme");
const { runs: engineRuns } = require(ENGINE + "text");
const { B, text, card, pill, arrow, circle, eyebrow } = require(ENGINE + "blocks");
const { iconData } = require(ENGINE + "icons");
const W = require("./calibri_widths.json");
// `code` inside a sentence: bold dark red Consolas instead of the engine's thin pink Courier New.
const runs = (str, base) => engineRuns(str, base).map((q) => (q.options.fontFace === F.code ? { ...q, options: { ...q.options, fontFace: F.trace, bold: true, color: "A61E42" } } : q));

const MAX = 18, MIN = 15, WORDS_MAX = 24, CODE_MAX = 18;
const TOP = 1.05, GAP = 0.16, COLGAP = 0.35, LEAD = 1.22;

// ---------------------------------------------------------------- measuring
const isConcept = (s) => !s.demo || /^concept/i.test(s.demo);
const charW = (ch, bold) => W[bold ? "bold" : "regular"][ch] ?? 0.6;

// Number of lines of str (with **bold** and `code` marks) at this size and width: wraps word by word, as PowerPoint does.
function lines(str, size, w, bold = false) {
  const max = (w * 72) / size / 1.02;      // in em, 2% safety
  let n = 0;
  for (const para of String(str).split("\n")) {
    const chars = runs(para).flatMap((r) => [...r.text].map((ch) => [ch, r.options.fontFace === F.trace ? 0.56 : charW(ch, bold || r.options.bold)]));
    let x = 0, word = 0, count = 1;
    for (const [ch, cw] of chars) {
      if (ch === " ") { x += word + cw; word = 0; continue; }
      word += cw;
      if (x > 0 && x + word > max) { count++; x = 0; }
    }
    n += count;
  }
  return n;
}
const textH = (str, size, w, bold) => (lines(str, size, w, bold) * size * LEAD) / 72;
const longestWord = (str, size, bold) => Math.max(...String(str).replace(/\*\*|`/g, "").split(/\s+/).map((x) => [...x].reduce((a, ch) => a + charW(ch, bold), 0))) * size / 72;

function drawText(slide, str, o) {
  const out = String(str).split("\n").flatMap((p, i, all) => { const q = runs(p); if (!q.length) q.push({ text: " ", options: {} }); if (i < all.length - 1) q[q.length - 1].options.breakLine = true; return q; });
  slide.addText(out, { fontFace: F.body, color: C.navy, margin: 0, valign: "top", isTextBox: true, fit: "none", ...o });
}

const PARA = 5;      // pt between two lines of the "why" list
const listH = (items, size, w) => items.reduce((a, t) => a + textH(t, size, w) + PARA / 72, 0);
function drawList(slide, items, x, y, w, size) {
  const out = [];
  items.forEach((t, i) => {
    const r = runs(t);
    r.forEach((q) => { q.options.paraSpaceAfter = PARA; });
    if (i < items.length - 1) r[r.length - 1].options.breakLine = true;
    out.push(...r);
  });
  slide.addText(out, { x, y, w, h: listH(items, size, w), fontFace: F.body, fontSize: size, color: C.navy, margin: 0, valign: "top", isTextBox: true, fit: "none" });
}

// ---------------------------------------------------------------- pieces
const HEAD = 0.48;
function heading(slide, label, x, y, w) {
  let size = 17;
  while (lines(label, size, w, true) > 1) size -= 0.5;
  text(slide, label, { x, y, w, h: 0.32, fontSize: size, bold: true, valign: "middle" });
  slide.addShape("rect", { x, y: y + 0.34, w: Math.min(w, [...label].reduce((a, ch) => a + charW(ch, true), 0) * size / 72), h: 0.035, fill: { color: C.gold }, line: { color: C.gold, width: 0 } });
}

function tableDims(b, size, w) {
  const fr = b.widths || b.head.map(() => 1), tot = fr.reduce((a, v) => a + v, 0), colW = fr.map((f) => (f / tot) * w);
  const row = (cells, head) => Math.max(...cells.map((c, i) => textH(c, size, colW[i] - 0.15, head || (i === 0 && b.firstBold !== false)))) + 0.1;
  const breaks = [b.head, ...b.rows].some((r, ri) => r.some((c, i) => c && longestWord(c, size, true) > colW[i] - 0.15));
  const rowH = [row(b.head, true), ...b.rows.map((r) => row(r))];
  return { colW, rowH, breaks, h: rowH.reduce((a, v) => a + v, 0) };
}
function drawTable(slide, b, size, x, y, w) {
  const k = tableDims(b, size, w);
  const head = b.head.map((h) => ({ text: runs(h), options: { bold: true, color: C.white, fill: { color: C.navy }, valign: "middle" } }));
  const body = b.rows.map((r, ri) => r.map((c, i) => ({ text: runs(c), options: { color: C.navy, bold: i === 0 && b.firstBold !== false, fill: { color: ri % 2 ? C.card : C.white }, valign: "middle" } })));
  slide.addTable([head, ...body], { x, y, w, colW: k.colW, rowH: k.rowH, fontFace: F.body, fontSize: size, border: { type: "solid", pt: 0.75, color: "AAB3C2" }, margin: [0.04, 0.07, 0.04, 0.07], autoPage: false });
}

// Consolas letters are 0.55 em wide; 0.57 keeps a little room so that PowerPoint never wraps a line.
const monoFits = (str, size, w) => Math.max(...str.split("\n").map((l) => l.length)) * size * 0.57 <= (w - 0.3) * 72;

// Code in bold Consolas: the engine's Courier New is too thin to read from the back row.
const codeH = (code, size) => (code.split("\n").length * size * LEAD) / 72 + 0.28;
function drawCode(slide, code, size, x, y, w, h) {
  slide.addShape("roundRect", { x, y, w, h, fill: { color: C.navy }, line: { color: C.navy, width: 0 }, rectRadius: 0.05 });
  const ls = code.split("\n");
  slide.addText(ls.map((l, i) => ({ text: l || " ", options: { color: /^\s*#/.test(l) ? C.codeComment : C.white, breakLine: i < ls.length - 1 } })), {
    x: x + 0.15, y: y + 0.12, w: w - 0.3, h: h - 0.2, fontFace: F.trace, fontSize: size, bold: true, margin: 0, valign: "top", isTextBox: true, fit: "none" });
}

// Height of one block of the right column at this size, or Infinity when it cannot be drawn at that size.
function blockH(b, size, w) {
  if (b.type === "table") { const k = tableDims(b, size, w); return k.breaks ? Infinity : k.h; }
  if (b.type === "code") return monoFits(b.code, size, w) ? codeH(b.code, size) : Infinity;
  if (b.type === "trace") return monoFits(b.trace, size, w) ? B.trace.measure({ ...b, size }, w) : Infinity;
  if (b.type === "text") return textH(b.text, size, w);
  if (b.type === "bullets") return listH(b.items, size, w);
  if (b.type === "image") return w / b.ratio;
  throw new Error("big_text: unknown block " + b.type);
}
function drawBlock(ctx, b, size, x, y, w, h) {
  if (b.type === "table") return drawTable(ctx.slide, b, size, x, y, w);
  if (b.type === "code") return drawCode(ctx.slide, b.code, size, x, y, w, h);
  if (b.type === "text") return drawText(ctx.slide, b.text, { x, y, w, h, fontSize: size });
  if (b.type === "bullets") return drawList(ctx.slide, b.items, x, y, w, size);
  return B[b.type].render(ctx, { ...b, size }, x, y, w, h);
}

const FLOW_H = 0.62;
// Text size of the step boxes at this width; 0 when the words do not fit at 12 pt.
function flowSize(steps, w) {
  const tw = (w - 0.26 * (steps.length - 1)) / steps.length - 0.42;
  for (let z = 15; z >= 12; z -= 0.5) if (steps.every((s) => longestWord(s.label, z, true) * 1.03 <= tw && lines(s.label, z, tw, true) <= 2)) return z;
  return 0;
}
async function drawFlow(slide, steps, x, y, w) {
  const n = steps.length, gap = 0.26, bw = (w - gap * (n - 1)) / n, size = flowSize(steps, w) || 11;
  for (const [i, st] of steps.entries()) {
    const bx = x + i * (bw + gap);
    slide.addShape("roundRect", { x: bx, y, w: bw, h: FLOW_H, fill: { color: C.white }, line: { color: C.navy, width: 1.25 }, rectRadius: 0.08 });
    slide.addImage({ data: await iconData(st.icon, C.navy), x: bx + 0.07, y: y + (FLOW_H - 0.24) / 2, w: 0.24, h: 0.24, altText: st.icon });
    text(slide, st.label, { x: bx + 0.36, y, w: bw - 0.4, h: FLOW_H, fontSize: size, bold: true, valign: "middle" });
    if (i < n - 1) arrow(slide, bx + bw + 0.03, y + FLOW_H / 2, bx + bw + gap - 0.03, y + FLOW_H / 2, C.navy);
  }
}

// ---------------------------------------------------------------- fitting
const TAKE_H = 0.46;
const takeY = (s) => (isConcept(s) ? 5.0 : 4.6);
const bottomOf = (s) => (s.takeaway ? takeY(s) - 0.1 : isConcept(s) ? 5.42 : 5.02);
const rightOf = (s) => [...(s.right || []), ...(s.terms ? [{ type: "text", text: s.terms }] : [])];
const hasLeft = (s) => !!(s.what || s.why || s.flow);

function leftH(s, size, w) {
  const parts = [];
  if (s.what) parts.push(textH(s.what, size, w));
  if (s.flow) parts.push(flowSize(s.flow, w) ? FLOW_H : Infinity);
  if (s.why) parts.push(HEAD + listH(s.why, size, w));
  return parts.reduce((a, v) => a + v, 0) + GAP * Math.max(0, parts.length - 1);
}
function rightH(s, size, w) {
  const bs = rightOf(s);
  return (s.exampleTitle ? HEAD : 0) + bs.reduce((a, b) => a + (b.type === "image" ? (hasLeft(s) ? 0 : Math.min(blockH(b, size, w), bs.length > 1 ? 2.3 : 0)) : blockH(b, size, w)), 0) + GAP * Math.max(0, bs.length - 1);
}
const best = (max, fits) => { for (let z = max; z >= 9; z -= 0.5) if (fits(z)) return z; return 0; };

// Best column widths and text sizes for one slide.
function fit(s) {
  const avail = bottomOf(s) - TOP, bs = rightOf(s);
  const mono = bs.some((b) => b.type === "code" || b.type === "trace"), pic = bs.find((b) => b.type === "image");
  const rmax = mono ? CODE_MAX : MAX;
  if (s.stack) {      // words on top, code under them, both over the full width
    const ls = best(20, (z) => leftH(s, z, G.CW) + GAP + rightH(s, Math.min(z, rmax), G.CW) <= avail);
    return { lw: G.CW, rw: G.CW, ls, rs: Math.min(ls, rmax) };
  }
  if (!hasLeft(s)) return { lw: 0, rw: G.CW, ls: MAX, rs: best(rmax, (z) => rightH(s, z, G.CW) <= avail) };
  if (!bs.length) return { lw: G.CW, rw: 0, ls: best(WORDS_MAX, (z) => leftH(s, z, G.CW) <= avail), rs: MAX };
  let win = null;
  for (let lw = 3; lw <= 5.6; lw += 0.1) {
    const rw = G.CW - COLGAP - lw;
    const ls = best(MAX, (z) => leftH(s, z, lw) <= avail);
    const rs = best(rmax, (z) => rightH(s, z, rw) <= avail - (pic && bs.length > 1 ? 1.7 : 0));      // 1.7": the least height for a picture
    const score = pic ? Math.min(ls, 16.5) * 10 + rw : Math.min(ls, rs + (mono ? 2 : 0)) * 10 + (ls + rs) * 0.5;
    if (!win || score > win.score + 1e-9) win = { lw, rw, ls, rs, score };
  }
  return win;
}

// ---------------------------------------------------------------- slide kinds
function title(slide, s) {
  let size = 28;
  const tw = (z) => [...s.title].reduce((a, ch) => a + charW(ch, true), 0) * z / 72;
  while (tw(size) > G.CW - 0.1) size -= 1;
  slide.addText([{ text: s.title, options: { fontSize: size } }], { placeholder: "title" });
  slide.addShape("rect", { x: G.MX, y: 0.86, w: tw(size), h: 0.05, fill: { color: C.gold }, line: { color: C.gold, width: 0 } });
}
function footer(slide, s) {
  if (s.takeaway) {
    let size = 18;
    while (lines(s.takeaway, size, G.CW - 0.3, true) > 1) size -= 0.5;
    slide.addShape("roundRect", { x: G.MX, y: takeY(s), w: G.CW, h: TAKE_H, fill: { color: C.soft }, line: { color: C.navy, width: 1.25 }, rectRadius: 0.12 });
    text(slide, s.takeaway, { x: G.MX + 0.15, y: takeY(s), w: G.CW - 0.3, h: TAKE_H, fontSize: size, bold: true, align: "center", valign: "middle" });
  }
  if (!isConcept(s)) {
    card(slide, G.MX, G.demoY + 0.03, G.CW, G.demoH);
    pill(slide, "DEMO", G.MX + 0.08, G.demoY + 0.08, 0.62, G.demoH - 0.1, C.coral, 10);
    text(slide, s.demo, { x: G.MX + 0.82, y: G.demoY + 0.03, w: G.CW - 0.9, h: G.demoH, fontSize: Math.min(11, Math.floor((((G.CW - 0.95) * 72) / (s.demo.length * 0.6)) * 2) / 2), valign: "middle", fontFace: F.code });
  }
}

K.big = async (ctx, s) => {
  const sl = ctx.slide, k = fit(s), bottom = bottomOf(s);
  title(sl, s);
  let y = TOP;
  if (s.what) { const h = textH(s.what, k.ls, k.lw); drawText(sl, s.what, { x: G.MX, y, w: k.lw, h, fontSize: k.ls }); y += h + GAP; }
  if (s.flow) { await drawFlow(sl, s.flow, G.MX, y, k.lw); y += FLOW_H + GAP; }
  if (s.why) { heading(sl, s.whyTitle || "Why use it?", G.MX, y, k.lw); drawList(sl, s.why, G.MX, y + HEAD, k.lw, k.ls); y += HEAD + listH(s.why, k.ls, k.lw) + GAP; }
  if (y - GAP > bottom + 0.02) ctx.warn(`left column ends at ${(y - GAP).toFixed(2)}"`);
  const x = G.MX + G.CW - k.rw;
  if (!s.stack) y = TOP;
  if (s.exampleTitle && k.rw) { heading(sl, s.exampleTitle, x, y, k.rw); y += HEAD; }
  for (const b of rightOf(s)) {
    let h = blockH(b, k.rs, k.rw);
    // a picture gets the height that the blocks after it leave free
    if (b.type === "image") h = Math.min(h, bottom - y - rightOf(s).slice(rightOf(s).indexOf(b) + 1).reduce((a, q) => a + blockH(q, k.rs, k.rw) + GAP, 0));
    await drawBlock(ctx, b, k.rs, x, y, k.rw, h);
    y += h + GAP;
  }
  if (y - GAP > bottom + 0.02) ctx.warn(`right column ends at ${(y - GAP).toFixed(2)}"`);
  footer(sl, s);
};

// Module opener and summary, same content as the engine's versions but bigger.
const plainOpener = K.opener, plainSummary = K.summary, plainCover = K.cover;
K.cover = async (ctx, s) => {
  if (!s.big) return plainCover(ctx, s);
  const sl = ctx.slide, w = 4.75, n = s.journey.length, x = 5.6, step = 4.95 / n, tw = G.MX + G.CW - x - 0.75;
  let y0 = 0.4;
  const put = (str, max, o = {}, gap = 0.12) => {       // one text under the other; o.one: shrink until it fits on one line
    let z = max;
    while (o.one && lines(str, z, w, o.bold) > 1) z -= 0.5;
    const h = textH(str, z, w, o.bold);
    text(sl, str, { x: G.MX, y: y0, w, h, fontSize: z, bold: !!o.bold, color: o.color || C.navy });
    y0 += h + gap;
  };
  put(s.eyebrow, 15, { bold: true, color: C.coral });
  put(s.title, 48, { bold: true, one: true }, 0.2);
  put(s.description, 17, {}, 0.35);
  put(s.author, 20, { bold: true }, 0.03);
  put(s.authorLink, 15, {}, 0.25);
  put(s.repo, 15, {}, 0.05);
  put(s.footnote.replace(/  ·  /g, "\n"), 14);
  if (y0 > 5.5) ctx.warn("cover text ends at " + y0.toFixed(2));
  for (const [i, j] of s.journey.entries()) {
    const y = 0.4 + i * step;
    await circle(sl, x, y + 0.05, 0.58, [C.coral, C.navy, C.teal, C.navy, C.coral][i % 5], j.icon);
    text(sl, j.title, { x: x + 0.75, y, w: tw, h: 0.31, fontSize: 18, bold: true });
    text(sl, j.text, { x: x + 0.75, y: y + 0.31, w: tw, h: textH(j.text, 15, tw), fontSize: 15 });
  }
};
K.opener = async (ctx, s) => {
  if (!s.big) return plainOpener(ctx, s);
  const sl = ctx.slide;
  text(sl, s.eyebrow.toUpperCase(), { x: G.MX, y: 0.2, w: G.CW, h: 0.26, fontSize: 13, bold: true, color: C.coral, charSpacing: 2 });
  let ts = 28, ss = 18;
  while (lines(s.title, ts, G.CW, true) > 1) ts -= 0.5;
  while (lines(s.subtitle, ss, G.CW) > 1) ss -= 0.5;
  sl.addText([{ text: s.title, options: { fontSize: ts } }], { placeholder: "title" });
  sl.addShape("rect", { x: G.MX, y: 1.1, w: [...s.title].reduce((a, ch) => a + charW(ch, true), 0) * ts / 72, h: 0.05, fill: { color: C.gold }, line: { color: C.gold, width: 0 } });
  text(sl, s.subtitle, { x: G.MX, y: 1.22, w: G.CW, h: 0.34, fontSize: ss });
  const y0 = 1.78, step = (5.35 - y0) / s.goals.length, tw = 3.75;
  const gs = best(16, (z) => s.goals.every((g) => textH(g.title, z + 1, tw, true) + textH(g.text, z, tw) <= step - 0.06));
  const colors = [C.navy, C.coral, C.teal, C.navy];
  for (const [i, g] of s.goals.entries()) {
    const y = y0 + i * step, th = textH(g.title, gs + 1, tw, true);
    await circle(sl, G.MX, y + 0.05, 0.5, colors[i % 4], g.icon);
    text(sl, g.title, { x: G.MX + 0.65, y, w: tw, h: th, fontSize: gs + 1, bold: true });
    text(sl, g.text, { x: G.MX + 0.65, y: y + th, w: tw, h: textH(g.text, gs, tw), fontSize: gs });
  }
  const ax = 5.15, aw = G.MX + G.CW - ax, ah = 5.35 - y0;
  card(sl, ax, y0, aw, ah);
  text(sl, "AGENDA", { x: ax + 0.2, y: y0 + 0.14, w: aw - 0.4, h: 0.26, fontSize: 13, bold: true, color: C.teal, charSpacing: 2 });
  const as = best(17, (z) => listH(s.agenda, z, aw - 0.4) <= ah - 0.6);
  drawList(sl, s.agenda, ax + 0.2, y0 + 0.5, aw - 0.4, as);
};
K.summary = async (ctx, s) => {
  if (!s.big) return plainSummary(ctx, s);
  const sl = ctx.slide, bottom = 5.42, tw = 3.5, rx = 5.0, rw = G.MX + G.CW - rx;
  title(sl, s);
  const step = (bottom - TOP) / s.built.length;
  const bs = best(16, (z) => s.built.every((b) => textH(b.title, z, tw, true) + textH(b.text, z - 1, tw) <= step - 0.04));
  for (const [i, b] of s.built.entries()) {
    const y = TOP + i * step, th = textH(b.title, bs, tw, true);
    pill(sl, b.tag, G.MX, y + 0.02, 0.72, 0.3, i % 2 ? C.navy : C.coral, 11);
    text(sl, b.title, { x: G.MX + 0.85, y, w: tw, h: th, fontSize: bs, bold: true });
    text(sl, b.text, { x: G.MX + 0.85, y: y + th, w: tw, h: textH(b.text, bs - 1, tw), fontSize: bs - 1 });
  }
  const nh = s.next ? 0.62 : 0, kh = bottom - TOP - (nh ? nh + 0.14 : 0);
  card(sl, rx, TOP, rw, kh);
  text(sl, "KEY TAKEAWAYS", { x: rx + 0.2, y: TOP + 0.14, w: rw - 0.4, h: 0.26, fontSize: 13, bold: true, color: C.teal, charSpacing: 2 });
  const ks = best(18, (z) => listH(s.takeaways, z, rw - 0.4) <= kh - 0.6);
  drawList(sl, s.takeaways, rx + 0.2, TOP + 0.5, rw - 0.4, ks);
  if (nh) {
    card(sl, rx, bottom - nh, rw, nh, C.navy);
    const nz = best(16, (z) => textH("Next: " + s.next, z, rw - 0.4, true) <= nh - 0.04);
    text(sl, "Next: " + s.next, { x: rx + 0.2, y: bottom - nh, w: rw - 0.4, h: nh, fontSize: nz, bold: true, color: C.white, valign: "middle" });
  }
};

// ---------------------------------------------------------------- bigText(mod): the whole module in big text
function pngRatio(src) {
  const file = [path.join(__dirname, "assets", src), path.join(TOOLS, "assets", src)].find((p) => fs.existsSync(p));
  if (!file) throw new Error("big_text: no such picture: " + src);
  const d = fs.readFileSync(file);
  if (/\.jpe?g$/i.test(file)) {        // walk the JPEG segments to the frame header (SOF), which holds height and width
    for (let i = 2; i < d.length; i += 2 + d.readUInt16BE(i + 2)) if (d[i + 1] >= 0xc0 && d[i + 1] <= 0xc3) return d.readUInt16BE(i + 7) / d.readUInt16BE(i + 5);
    throw new Error("big_text: cannot read " + src);
  }
  return d.readUInt32BE(16) / d.readUInt32BE(20);
}
const isTable = (b) => b.type === "table";
const withRatio = (b) => (b.type === "image" ? { ...b, ratio: pngRatio(b.src) } : b);

// A slide without a words column whose text is still below MIN: cut it after the table, or cut the table into two halves.
function cut(s) {
  if (fit(s).rs >= MIN) return [s];
  const i = s.right.findIndex(isTable), t = s.right[i];
  if (!t) return [s];
  const { takeaway, terms, ...first } = s, after = s.right.slice(i + 1);
  let parts;
  if (after.length && fit({ ...first, right: s.right.slice(0, i + 1) }).rs >= MIN) parts = [{ ...first, right: s.right.slice(0, i + 1) }, { ...s, exampleTitle: undefined, right: after }];
  else {
    const half = Math.ceil(t.rows.length / 2);
    parts = [{ ...first, right: [...s.right.slice(0, i), { ...t, rows: t.rows.slice(0, half) }] }, { ...s, right: [{ ...t, rows: t.rows.slice(half) }, ...after] }];
  }
  return parts.map((p, n) => ({ ...p, title: `${s.title} (${n + 1} of 2)` }));
}

function bigSlides(s) {
  if (["cover", "opener", "summary"].includes(s.kind)) return [{ ...s, big: true }];
  if (s.kind === "image") return [{ ...s, title: undefined, demo: undefined, full: true, alt: `${s.title}. ${s.alt}` }];      // posters with small text: the whole slide
  if (s.kind === "map") return cut({ kind: "big", title: s.title, demo: "Concept", right: [
    { type: "table", widths: [0.9, 4.4, 4.3], head: ["Session", "Topic", "What you learn"], rows: s.rows.map((q, i) => [String(i + 1), q.title, q.focus]) },
    ...(s.subtitle ? [{ type: "text", text: s.subtitle }] : []),
  ] });
  if (!s.kind || s.kind === "content") {            // full-width slides: tables, or a picture with bullets
    const blocks = [...(s.blocks || []), ...(s.left || []), ...(s.right || [])];
    const base = { kind: "big", title: s.title, demo: s.demo };
    if (blocks[0].type === "cols") return blocks[0].cols.map((right, i, all) => ({ ...base, title: `${s.title} (${i + 1} of ${all.length})`, right }));
    if (s.subtitle) blocks.unshift({ type: "text", text: s.subtitle });
    return cut({ ...base, right: blocks.map(withRatio) });
  }
  if (s.kind !== "explainer") throw new Error("big_text: cannot convert kind " + s.kind);
  for (const key of ["left", "example"]) if (s[key]) throw new Error(`big_text: "${key}" not supported (${s.title})`);
  const { trace, code: codeText, traceSize, codeSize, ...plain } = s;
  const one = { ...plain, kind: "big", right: [...(trace ? [{ type: "trace", trace }] : []), ...(codeText ? [{ type: "code", code: codeText }] : []), ...(s.right || []).map(withRatio)] };
  const { what, why, whyTitle, flow, ...rest } = one;
  const pic = one.right.find((b) => b.type === "image");
  const others = one.right.filter((b) => b !== pic);
  // A picture with code: picture, words, code.
  if (pic && others.some((b) => b.type === "code" || b.type === "trace")) return [
    { kind: "big", title: s.title, demo: "Concept", right: [pic] },
    { kind: "big", title: s.title + " – Explained", demo: "Concept", what, why, whyTitle, flow },
    { ...rest, title: s.title + (others.some((b) => b.type === "code") ? " – Code" : " – Output"), right: others },
  ];
  // A picture: first alone on the whole slide, then next to its explanation.
  if (pic) return [{ kind: "big", title: s.title, demo: "Concept", right: [pic] }, { ...one, title: s.title + " – Explained" }];
  const k = fit(one), hasCode = one.right.some((b) => b.type === "code"), mono = hasCode || one.right.some((b) => b.type === "trace");
  if (Math.min(k.ls, k.rs) >= MIN) return [one];
  const words = { kind: "big", title: s.title, demo: "Concept", what, why, whyTitle, flow };
  // Too full: the words first, then the code (or the table) on its own slide.
  if (!mono) return [words, ...cut(/\.csv/.test(s.exampleTitle || ".csv") ? { ...rest, title: s.title + " – Table" } : { ...rest, title: s.exampleTitle, exampleTitle: undefined })];
  // Long code: the code and its output get a slide each.
  const head = /^the code and/i.test(s.exampleTitle || "") ? undefined : s.exampleTitle;
  if (one.right.length === 2 && fit(rest).rs < 14) {
    const { takeaway, terms, ...codeOnly } = rest;
    const output = { ...rest, title: s.title + " – Output", exampleTitle: head, right: [one.right[1]] };
    const together = isTable(one.right[0]) ? { right: [] } : { ...codeOnly, what, why, whyTitle, flow, stack: true, exampleTitle: undefined, right: [one.right[0]] };
    if (together.stack && fit(together).ls >= 16) return [together, output];      // short code fits under the words
    return [words, { ...codeOnly, title: s.title + (isTable(one.right[0]) ? " – Table" : " – Code"), exampleTitle: undefined, right: [one.right[0]] }, output];
  }
  return [words, { ...rest, title: s.title + (!hasCode ? " – Example" : /code$/i.test(s.title) ? " – Listing" : " – Code") }];
}

// One long code or output block below 14 pt: two slides, cut at the best break near the middle
// (an empty line, else a line that is not indented and does not close a bracket).
function halves(s) {
  const b = s.right?.[0], key = b && b.type;
  if (s.kind !== "big" || hasLeft(s) || s.right.length !== 1 || !["code", "trace"].includes(key) || fit(s).rs >= 14) return [s];
  const ls = b[key].split("\n"), half = ls.length / 2;
  let at = 0, score = Infinity;
  const flat = ls.slice(1).some((l) => /^[^\s)\]}]/.test(l));       // no line at the left edge after the first: one long loop, so cut between its steps
  for (let i = 2; i < ls.length - 1; i++) {
    const blank = !ls[i - 1].trim(), top = (flat ? /^[^\s)\]}]/ : /^ {4}[^\s)\]}]/).test(ls[i]) && !/^\s*@/.test(ls[i - 1]);
    if (!blank && !top) continue;
    const v = Math.abs(i - half) + (blank ? 0 : 2.5);
    if (v < score) { score = v; at = i; }
  }
  if (!at) return [s];
  const { takeaway, terms, ...first } = s, strip = (a) => a.join("\n").replace(/^\n+|\s+$/g, "");
  const parts = [{ ...first, right: [{ ...b, [key]: strip(ls.slice(0, at)) }] }, { ...s, right: [{ ...b, [key]: strip(ls.slice(at)) }] }];
  if (Math.min(...parts.map((p) => fit(p).rs)) < fit(s).rs + 1) return [s];       // too wide, not too long: cutting does not help
  return parts.map((p, n) => ({ ...p, title: `${s.title} (${n + 1} of 2)` }));
}
// Words slide + short first half: one slide, with the code under the words.
function joinFirstHalf(slides) {
  const out = [];
  for (let i = 0; i < slides.length; i++) {
    const [w, a, b] = slides.slice(i, i + 3);
    if (w.kind === "big" && !w.right && a && b && a.title.endsWith("(1 of 2)") && a.title.startsWith(w.title + " – ")) {
      const both = { ...a, title: w.title, what: w.what, why: w.why, whyTitle: w.whyTitle, flow: w.flow, stack: true, exampleTitle: a.right[0].type === "code" ? undefined : a.exampleTitle };
      if (fit(both).ls >= MIN) { out.push(both, { ...b, title: b.title.replace(" (2 of 2)", ", Part 2") }); i += 2; continue; }
    }
    out.push(w);
  }
  return out;
}
const bigText = (mod) => ({ ...mod, slides: joinFirstHalf(mod.slides.flatMap(bigSlides).flatMap(halves)) });

module.exports = { bigText, fit };
