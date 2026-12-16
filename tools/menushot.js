#!/usr/bin/env node
// Screenshots the open Airlines menu (desktop and phone) for before/after comparison.
//   NODE_PATH=$(npm root -g) node tools/menushot.js /tmp/menu_before
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = process.env.SITE_ROOT || path.join(__dirname, "..", "public_html");
const OUT = process.argv[2] || "/tmp/menu";
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
  r.end(fs.readFileSync(f));
});
(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const base = "http://localhost:" + srv.address().port;
  const browser = await chromium.launch();
  for (const [name, vp] of [["desktop", { width: 1280, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
    for (const u of ["/", "/about/"]) {
      const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
      await p.route("**/api/**", r => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
      await p.addInitScript(() => { try { localStorage.setItem("ffc-consent", "0"); } catch (e) {} });
      await p.goto(base + u, { waitUntil: "load" });
      await p.waitForTimeout(1500);
      await p.evaluate(() => { const c = document.getElementById("cnb"); if (c) c.hidden = true; });
      if (name === "phone") { await p.click("#mb"); await p.waitForTimeout(300); }
      const a = await p.$("#airline-menu > button");
      if (name === "desktop") await a.hover(); else await a.click();
      await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(OUT, (u === "/" ? "home" : "about") + "." + name + ".png") });
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  console.log("wrote", fs.readdirSync(OUT).length, "to", OUT);
})().catch(e => { console.error(e); process.exit(1); });
