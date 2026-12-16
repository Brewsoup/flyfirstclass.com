#!/usr/bin/env node
// Text colour contrast check (WCAG AA: 4.5:1 for normal text, 3:1 for large text), run on the built pages at desktop and phone width.
// For every visible element that holds text it works out the text colour and the colour behind it (stacking the ancestors' backgrounds), and
// reports those that fall short. Text over a picture or gradient cannot be worked out this way and is listed as "unknown".
//   NODE_PATH=$(npm root -g) node tools/contrast.js [pages...]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = process.env.SITE_ROOT || path.join(__dirname, "..", "public_html");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
  r.end(fs.readFileSync(f));
});
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/about/", "/services/", "/routes/", "/contact/", "/manage-booking/", "/terms/", "/privacy-policy/", "/airlines/emirates/"];
function scan() {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (top, bot) => { const a = top.a + bot.a * (1 - top.a); return a === 0 ? { r: 0, g: 0, b: 0, a: 0 } : { r: (top.r * top.a + bot.r * bot.a * (1 - top.a)) / a, g: (top.g * top.a + bot.g * bot.a * (1 - top.a)) / a, b: (top.b * top.a + bot.b * bot.a * (1 - top.a)) / a, a }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const out = [];
  const seen = new Set();
  for (const el of document.body.querySelectorAll("*")) {
    if (!(el.offsetParent || el.getClientRects().length)) continue;
    if (["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH", "IMG", "PICTURE", "OPTION"].includes(el.tagName.toUpperCase())) continue;
    const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(" ");
    if (!own) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    // opacity of the element and its ancestors
    let op = 1, unknown = false, bg = { r: 255, g: 255, b: 255, a: 1 };
    const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e);
    for (const e of chain) { const s = getComputedStyle(e); op *= parseFloat(s.opacity); }
    let acc = null;
    for (const e of chain) {
      const s = getComputedStyle(e);
      if (s.backgroundImage && s.backgroundImage !== "none") { unknown = true; break; }
      const c = parse(s.backgroundColor); if (!c || c.a === 0) continue;
      acc = acc ? over(acc, c) : c;
      if (acc.a >= 0.999) break;
    }
    if (acc) bg = acc.a >= 0.999 ? acc : over(acc, bg);
    let fg = parse(cs.color); if (!fg) continue;
    fg = { ...fg, a: fg.a * op };
    const flat = over(fg, bg);
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const need = large ? 3 : 4.5;
    const cr = ratio(flat, bg);
    const key = (el.className || el.tagName) + "|" + cs.color + "|" + JSON.stringify(bg) + "|" + own.slice(0, 20);
    if (seen.has(key)) continue; seen.add(key);
    if (unknown) { out.push({ kind: "unknown", text: own.slice(0, 40), sel: el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : ""), fg: cs.color }); continue; }
    if (cr < need) out.push({ kind: "fail", ratio: +cr.toFixed(2), need, text: own.slice(0, 40), sel: el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ").join(".") : ""), fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`, size });
  }
  return out;
}
(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const base = "http://localhost:" + srv.address().port;
  const browser = await chromium.launch();
  const all = {};
  for (const [name, vp] of [["desktop", { width: 1280, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
    for (const u of PAGES) {
      const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
      await p.route("**/api/**", r => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
      await p.addInitScript(() => { try { localStorage.setItem("ffc-consent", "0"); } catch (e) {} });
      await p.goto(base + u, { waitUntil: "load" });
      await p.waitForTimeout(1800);
      await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
      const res = await p.evaluate(scan);
      for (const r of res) { const k = r.kind + "|" + r.sel + "|" + r.fg + "|" + (r.bg || "") + "|" + (r.ratio || ""); (all[k] = all[k] || { ...r, where: [] }).where.push(name + " " + u); }
      await ctx.close();
    }
  }
  const rows = Object.values(all);
  const fails = rows.filter(r => r.kind === "fail").sort((a, b) => a.ratio - b.ratio);
  console.log("FAILING (" + fails.length + " distinct):");
  for (const r of fails) console.log(`  ${r.ratio} < ${r.need}  ${r.sel.slice(0, 50)}  fg ${r.fg} on ${r.bg}  ${r.size}px  "${r.text}"  [${[...new Set(r.where.map(w => w.split(" ")[1]))].slice(0, 4).join(", ")}]`);
  const unk = rows.filter(r => r.kind === "unknown");
  console.log("UNKNOWN (over pictures or gradients, " + unk.length + " distinct):", [...new Set(unk.map(r => r.sel))].slice(0, 12).join(", "));
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
