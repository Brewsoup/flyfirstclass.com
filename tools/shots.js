#!/usr/bin/env node
// Screenshots of every page type at desktop and phone width, for before/after visual comparison (see tools/shotcmp.py).
//   NODE_PATH=$(npm root -g) node tools/shots.js /tmp/shots_before        (SITE_ROOT=<folder> measures a saved copy of the site)
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = process.env.SITE_ROOT || path.join(__dirname, "..", "public_html");
const OUT = process.argv[2] || "/tmp/shots";
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
  r.end(fs.readFileSync(f));
});
const PAGES = ["/", "/about/", "/services/", "/routes/", "/contact/", "/manage-booking/", "/terms/", "/privacy-policy/", "/airlines/emirates/", "/airlines/air-france/", "/airlines/singapore-airlines/"];
const SIZES = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };
(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const base = "http://localhost:" + srv.address().port;
  const browser = await chromium.launch();
  for (const [sn, vp] of Object.entries(SIZES)) {
    for (const u of PAGES) {
      const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce", timezoneId: "America/New_York", locale: "en-US" });
      const p = await ctx.newPage();
      await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
      await p.route("**/api/**", r => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
      await p.addInitScript(() => { try { localStorage.setItem("ffc-consent", "0"); } catch (e) {} });
      await p.goto(base + u, { waitUntil: "load" });
      await p.waitForTimeout(1800);
      await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
      await p.evaluate(() => { const c = document.getElementById("cnb"); if (c) c.hidden = true; });
      await p.waitForTimeout(400);
      const name = (u === "/" ? "home" : u.replace(/\//g, "_").replace(/^_|_$/g, "")) + "." + sn + ".png";
      await p.screenshot({ path: path.join(OUT, name), fullPage: true });
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  console.log("wrote", fs.readdirSync(OUT).length, "screenshots to", OUT);
})().catch(e => { console.error(e); process.exit(1); });
