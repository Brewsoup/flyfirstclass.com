#!/usr/bin/env node
// Behaviour check for the site's scripts. Serves public_html with a tiny static server, stubs /api/*, drives the pages in
// Chromium and prints a JSON snapshot. Run it before and after changing scripts and compare:
//   node tools/regress.js > /tmp/before.json ; (change things) ; node tools/regress.js > /tmp/after.json ; diff /tmp/before.json /tmp/after.json
// (needs the "playwright" package, which the cloud sessions have; run from the repo root)
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = process.env.SITE_ROOT || path.join(__dirname, "..", "public_html");   // SITE_ROOT lets a saved copy of the site (git worktree) be measured the same way
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".xml": "text/xml", ".txt": "text/plain" };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]);
  let f = path.join(ROOT, u);
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.writeHead(404, { "Content-Type": "text/html" }); return r.end(fs.readFileSync(path.join(ROOT, "404.html"))); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
  r.end(fs.readFileSync(f));
});
const AIRLINES = fs.readdirSync(path.join(ROOT, "airlines"));
const PAGES = ["/", "/about/", "/services/", "/routes/", "/contact/", "/manage-booking/", "/terms/", "/privacy-policy/", ...AIRLINES.map(a => "/airlines/" + a + "/")];
const json = (route, body, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const base = "http://localhost:" + srv.address().port;
  const browser = await chromium.launch();
  const out = { pages: {}, flows: {} };
  async function fresh() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    await p.route("**/api/**", r => {
      const u = r.request().url();
      if (u.includes("/api/guard")) return json(r, { on: false });
      if (u.includes("/api/send")) return json(r, { sent: true });
      if (/\/api\/requests\/FFC-AB23CD45/.test(u)) return json(r, { ref: "FFC-AB23CD45", created: 1790000000000, updated: 1790000000000, exp: 4102444800000, trip: { from: "New York (JFK)", to: "London (LHR)", cabin: "First class", type: "Round-trip", adults: 1, children: 0, dep: "2027-01-10", ret: "2027-01-20" }, contact: { first: "Test", last: "Person", email: "test@example.com", phone: "" }, message: "" });
      if (/\/api\/requests$/.test(u) && r.request().method() === "POST") { const b = r.request().postDataJSON(); return json(r, { ref: b.ref || "FFC-AB23CD45", created: 1790000000000, updated: 1790000000000, exp: 4102444800000, trip: b.trip || {}, contact: b.contact || {}, message: b.message || "", unsent: true, change: false }); }
      if (u.includes("/api/geo")) return json(r, { airport: "JFK", airportCity: "New York", city: "New York", countryCode: "US", country: "United States", code: "ny" });
      return json(r, {}, 404);
    });
    return { ctx, p, errs };
  }
  // 1. every page: loads, no script errors, one visible h1, right title/canonical, fare cards on airline pages
  for (const u of PAGES) {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + u, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    out.pages[u] = await p.evaluate(() => ({
      title: document.title,
      canonical: document.querySelector("link[rel=canonical]")?.href,
      visibleH1: [...document.querySelectorAll("h1")].filter(h => h.offsetParent).map(h => h.textContent.trim()),
      visibleSections: [...document.querySelectorAll(".pg")].filter(s => !s.hidden).map(s => s.id),
      fareCards: document.querySelectorAll(".ap-fc").length,
      fareRowsInPage: document.querySelectorAll("#fares .fs-r").length,
      customDropdowns: document.querySelectorAll(".dd").length,
      visibleH2: [...document.querySelectorAll("main h2")].filter(h => h.offsetParent).map(h => h.textContent.trim().slice(0, 40)),
      pageHeight: Math.round(document.documentElement.scrollHeight / 50) * 50,
      listingRows: document.querySelectorAll("#lg .lr").length,
      listingChips: document.getElementById("ch") ? document.getElementById("ch").children.length : null,
      nav: [...document.querySelectorAll("nav a[data-n]")].map(a => a.dataset.n).join(","),
      cookieBannerShown: document.getElementById("cnb") ? !document.getElementById("cnb").hidden : null,
    }));
    out.pages[u].errors = [...new Set(errs)];
    await ctx.close();
  }
  // 2. navigation: from each of several pages click every main nav link
  for (const start of ["/", "/about/", "/airlines/emirates/", "/contact/"]) {
    const r = {};
    for (const n of ["home", "about", "services", "listings", "contact", "manage"]) {
      const { ctx, p, errs } = await fresh();
      await p.goto(base + start, { waitUntil: "load" });
      await p.waitForTimeout(800);
      const a = await p.$(`nav a[data-n="${n}"]`);
      if (!a) { r[n] = "no link"; await ctx.close(); continue; }
      await (await a.isVisible() ? a : await p.$("header .logo")).click();      // Home is the logo on wide screens
      await p.waitForTimeout(1200);
      r[n] = await p.evaluate(() => ({ path: location.pathname, title: document.title, h1: [...document.querySelectorAll("h1")].filter(h => h.offsetParent).map(h => h.textContent.trim()) }));
      r[n].errors = [...new Set(errs)];
      await ctx.close();
    }
    out.flows["nav from " + start] = r;
  }
  // 3. quote box on airline pages
  for (const a of ["qatar-airways", "air-france", "singapore-airlines"]) {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + "/airlines/" + a + "/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const info = { opened: false };
    const cta = await p.$(".ap-cta");
    if (cta) {
      await cta.click(); await p.waitForTimeout(600);
      Object.assign(info, await p.evaluate(() => ({ opened: !document.getElementById("qm").hidden, fields: [...document.querySelectorAll("#qm input,#qm select")].map(i => i.id + "=" + i.value).join("|"), airlineNote: (document.getElementById("qm-s") || {}).textContent })));
    }
    const card = await p.$(".ap-fc");
    if (card) { await p.keyboard.press("Escape"); await card.click(); await p.waitForTimeout(600); info.cardFields = await p.evaluate(() => [...document.querySelectorAll("#qm input,#qm select")].map(i => i.id + "=" + i.value).join("|")); }
    info.errors = [...new Set(errs)];
    out.flows["quote box " + a] = info;
    await ctx.close();
  }
  // 4. home: booking block fields, calendar, travellers panel, newsletter
  {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + "/", { waitUntil: "load" });
    await p.waitForTimeout(7500);
    const info = await p.evaluate(() => ({
      tabs: [...document.querySelectorAll("[role=tab],.bk-tab,.tab")].length,
      featuredRows: document.querySelectorAll("#fares .fs-r").length,
      topCarousel: document.getElementById("tcar") ? document.getElementById("tcar").children.length : null,
    }));
    for (const id of ["ddb", "rdb"]) { const el = await p.$("#" + id); if (el) { await el.click({ trial: false }).catch(() => {}); await p.waitForTimeout(300); } }
    info.calendarOpen = await p.evaluate(() => { const c = document.getElementById("cal"); return c ? !c.hidden && c.offsetParent !== null : null; });
    info.errors = [...new Set(errs)];
    out.flows["home widgets"] = info;
    await ctx.close();
  }
  // 4b. Listings: the airport search boxes suggest places, and a filter chip changes the rows
  {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + "/routes/", { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const info = {};
    const la = await p.$("#la");
    if (la) { await la.click(); await la.type("Lond", { delay: 40 }); await p.waitForTimeout(700); info.suggestionsFrom = await p.evaluate(() => [...document.querySelectorAll(".dl:not([hidden]) li")].slice(0, 3).map(l => l.textContent.trim())); }
    const lb = await p.$("#lb");
    if (lb) { await lb.click(); await lb.type("Sing", { delay: 40 }); await p.waitForTimeout(700); info.suggestionsTo = await p.evaluate(() => [...document.querySelectorAll(".dl:not([hidden]) li")].slice(0, 3).map(l => l.textContent.trim())); }
    info.rows = await p.evaluate(() => document.querySelectorAll("#lg .lr").length);
    const chip = await p.$("#ch button:nth-child(2)");
    if (chip) { await chip.click(); await p.waitForTimeout(500); info.rowsAfterChip = await p.evaluate(() => [...document.querySelectorAll("#lg .lr")].filter(r => r.offsetParent).length); }
    info.errors = [...new Set(errs)];
    out.flows["listings search"] = info;
    await ctx.close();
  }
  // 4c. Manage Booking: the lookup form shows, a reference ID is checked, no script errors
  {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + "/manage-booking/", { waitUntil: "load" });
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => ({ fields: [...document.querySelectorAll("#p-manage input")].filter(i => i.offsetParent).map(i => i.id || i.name).slice(0, 6), buttons: [...document.querySelectorAll("#p-manage button")].filter(b => b.offsetParent).map(b => b.textContent.trim()).slice(0, 6) }));
    const ref = await p.$("#p-manage input[type=text],#p-manage input:not([type])");
    if (ref) { await ref.fill("ABC123"); await p.keyboard.press("Enter"); await p.waitForTimeout(1200); info.afterLookup = await p.evaluate(() => (document.querySelector("#p-manage [role=alert],#p-manage .err,#p-manage .mg-e") || {}).textContent || ""); }
    info.errors = [...new Set(errs)];
    out.flows["manage lookup"] = info;
    await ctx.close();
  }
  // 4d. hand-offs between pages: airline quote box -> Contact (with the airline), "Change" on the trip summary -> Home, a Listings route -> Contact or the booking block
  async function pickDates(p) {
    for (const id of ["ddb", "rdb"]) {
      const b = await p.$("#" + id); if (!b) continue;
      await b.click(); await p.waitForTimeout(300);
      const days = await p.$$("#cal button[data-d]:not([disabled])");
      if (days.length > 12) { await days[id == "ddb" ? 8 : 14].click(); await p.waitForTimeout(300); }
    }
  }
  const SHOW = () => ({
    path: location.pathname + location.hash,
    from: (document.getElementById("fa") || {}).value,
    to: (document.getElementById("fb") || {}).value,
    type: (document.getElementById("ty") || {}).value,
    message: (document.getElementById("m") || {}).value,
    receipt: document.getElementById("rc") && !document.getElementById("rc").hidden ? document.getElementById("rc").textContent.replace(/\s+/g, " ").trim().slice(0, 90) : null,
    h1: [...document.querySelectorAll("h1")].filter(h => h.offsetParent).map(h => h.textContent.trim()),
  });
  {
    const { ctx, p, errs } = await fresh();
    const info = {};
    await p.goto(base + "/airlines/qatar-airways/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const card = await p.$(".ap-fc");
    if (card) {
      await card.click(); await p.waitForTimeout(600);
      await pickDates(p);
      for (const [id, v] of [["bfn", "Test"], ["bln", "Person"], ["bem", "test@example.com"], ["bph", "2125550106"]]) await p.fill("#" + id, v);
      await p.evaluate(() => document.getElementById("bf").requestSubmit());
      await p.waitForTimeout(2500);
      info.afterSubmit = await p.evaluate(SHOW);
      const change = await p.$("#rce");
      if (change) { await change.click(); await p.waitForTimeout(2500); info.afterChange = await p.evaluate(SHOW); }
    }
    info.errors = [...new Set(errs)];
    out.flows["airline quote handoff"] = info;
    await ctx.close();
  }
  {
    const { ctx, p, errs } = await fresh();
    const info = {};
    await p.goto(base + "/routes/", { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const btn = await p.$("#lg button[data-to]");
    if (btn) {
      info.row = await btn.evaluate(b => b.dataset.from + ">" + b.dataset.to + " " + b.dataset.cab);
      await btn.click(); await p.waitForTimeout(2500);
      info.afterPick = await p.evaluate(SHOW);
    }
    await p.goto(base + "/routes/", { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const rtw = await p.$("#lg button[data-rtw]");
    info.hasRtw = !!rtw;
    if (rtw) { await rtw.click(); await p.waitForTimeout(2500); info.afterRtw = await p.evaluate(SHOW); }
    info.errors = [...new Set(errs)];
    out.flows["listings handoff"] = info;
    await ctx.close();
  }
  // 4e. Manage Booking -> "Ask about your request" fills Contact; the thank-you page's "request another quote" lands on Home's booking boxes
  {
    const { ctx, p, errs } = await fresh();
    const info = {};
    await p.goto(base + "/manage-booking/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const ref = await p.$("#lk3");
    if (ref) {
      await ref.fill("FFC-AB23CD45"); await p.keyboard.press("Enter"); await p.waitForTimeout(1800);
      info.found = await p.evaluate(() => ({ h: (document.getElementById("mg-h") || {}).textContent, acts: [...document.querySelectorAll("[data-act]")].filter(a => a.offsetParent).map(a => a.dataset.act) }));
      const act = await p.$("[data-act=adv]");
      if (act && await act.isVisible()) {
        await act.click(); await p.waitForTimeout(2500);
        info.afterAct = await p.evaluate(() => ({ path: location.pathname, first: (document.getElementById("fn") || {}).value, email: (document.getElementById("e") || {}).value, message: (document.getElementById("m") || {}).value, receipt: document.getElementById("rc") && !document.getElementById("rc").hidden ? document.getElementById("rc").textContent.replace(/\s+/g, " ").trim().slice(0, 80) : null }));
      }
    }
    info.errors = [...new Set(errs)];
    out.flows["manage ask about request"] = info;
    await ctx.close();
  }
  {
    const { ctx, p, errs } = await fresh();
    const info = {};
    await p.goto(base + "/contact/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const fill = async (sel, v) => { const e = await p.$(sel); if (e) await e.fill(v); };
    await fill("#cf [name=fn]", "Test"); await fill("#cf [name=ln]", "Person"); await fill("#cf [name=e]", "test@example.com"); await fill("#cf [name=ph]", "2125551234"); await fill("#cf [name=m]", "Hello");
    await p.evaluate(() => { const b = document.querySelector("#cf button[type=submit],#cf .btn[type=submit]"); if (b) b.click(); });
    await p.waitForTimeout(2500);
    const again = await p.$('#p-thanksm a[href="/#bk"]');
    info.hasAgainLink = !!again && await again.isVisible();
    if (again && info.hasAgainLink) {
      await again.click(); await p.waitForTimeout(2500);
      info.afterAgain = await p.evaluate(() => ({ path: location.pathname, focus: document.activeElement && document.activeElement.id, h1: [...document.querySelectorAll("h1")].filter(h => h.offsetParent).map(h => h.textContent.trim()) }));
    }
    info.errors = [...new Set(errs)];
    out.flows["thank-you request another"] = info;
    await ctx.close();
  }
  // 5. contact form: fill and send, expect the thank-you page
  {
    const { ctx, p, errs } = await fresh();
    await p.goto(base + "/contact/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const cb = await p.$("#cnb:not([hidden]) button"); // dismiss cookie banner if shown
    if (cb) { await (await p.$$("#cnb button"))[1]?.click().catch(() => {}); }
    const fill = async (sel, v) => { const e = await p.$(sel); if (e) await e.fill(v); };
    await fill("#cf [name=fn]", "Test"); await fill("#cf [name=ln]", "Person"); await fill("#cf [name=e]", "test@example.com");
    await fill("#cf [name=ph]", "2125551234"); await fill("#cf [name=m]", "Hello");
    await p.evaluate(() => document.querySelector("#cf button[type=submit],#cf .btn[type=submit]")?.click());
    await p.waitForTimeout(2500);
    out.flows["contact send"] = await p.evaluate(() => ({ path: location.pathname + location.hash, visible: [...document.querySelectorAll(".pg")].filter(s => !s.hidden).map(s => s.id) }));
    out.flows["contact send"].errors = [...new Set(errs)];
    await ctx.close();
  }
  // 5b. newsletter: a message never subscribes on its own (the box stays in view, unticked); a quote from the same region does and says so
  {
    const { ctx, p, errs } = await fresh(); const made = [];
    p.on("request", q => { if (/\/api\/requests$/.test(q.url()) && q.method() === "POST") made.push(q.postDataJSON()); });
    await p.goto(base + "/contact/", { waitUntil: "load" }); await p.waitForTimeout(1500);
    const box = id => p.evaluate(id => { const b = document.getElementById(id), l = b.closest(".ck"); return { shown: !l.hidden, ticked: b.checked, note: !!b.form.querySelector(".nla") }; }, id);
    const contact = await box("nl");
    await p.evaluate(() => document.getElementById("cnn").click());
    for (const [id, v] of [["fn", "Test"], ["ln", "Person"], ["e", "test@example.com"], ["m", "Hello"]]) await p.fill("#" + id, v);
    await p.click("#cf button[type=submit]"); await p.waitForTimeout(1500);
    await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(1500);
    out.flows["newsletter"] = { contact, sent: made.map(m => [!!m.newsletter, !!m.nlAuto]), home: await box("bnl"), errors: [...new Set(errs)] };
    await ctx.close();
  }
  // 5c. Google's tags are told "denied" before Tag Manager starts, on every page type, and "granted" only after Accept
  {
    const told = p => p.evaluate(() => dataLayer.map((x, i) => x[0] === "consent" ? [i, x[1], x[2].ad_storage, x[2].analytics_storage].join(" ") : x["gtm.start"] ? i + " gtm" : "").filter(Boolean));
    const r = { pages: {} };
    for (const u of [...PAGES, "/404.html"]) { const { ctx, p } = await fresh(); await p.goto(base + u, { waitUntil: "load" }); await p.waitForTimeout(300); r.pages[u] = (await told(p)).slice(0, 2).join(" | "); await ctx.close(); }
    const { ctx, p } = await fresh(); await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(800);
    await p.evaluate(() => { document.cookie = "_ga=x; path=/"; document.cookie = "_gcl_au=x; path=/"; });
    await p.click("#cnn"); r.declined = [(await told(p)).pop(), await p.evaluate(() => document.cookie)];
    await p.click("footer .ckset"); await p.click("#cny"); r.accepted = (await told(p)).pop();
    out.flows["google consent"] = r; await ctx.close();
  }
  // 6. a quote from Home where the first reply is lost: the form keeps everything, the second try reuses the same ID, and one email goes out
  {
    const { ctx, p, errs } = await fresh(); const saved = {}; let posts = 0, sends = 0;
    await p.route("**/api/requests**", async r => {
      const q = r.request(), id = q.url().split("/requests/")[1];
      if (q.method() === "GET") return saved[id] ? json(r, saved[id]) : json(r, { error: "x" }, 404);
      const b = q.postDataJSON(); posts++;
      saved[b.ref] = { ref: b.ref, created: 1, updated: 1, exp: 4102444800000, trip: b.trip, contact: b.contact, message: b.message || "", unsent: true, change: false };
      return posts === 1 ? r.abort() : json(r, saved[b.ref]);
    });
    await p.route("**/api/send", r => { sends++; const b = r.request().postDataJSON(); if (saved[b.ref]) saved[b.ref].unsent = false; return json(r, { sent: true }); });
    await p.goto(base + "/#bk", { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.getElementById("cnn").click(); document.getElementById("fa").value = "New York (JFK)"; document.getElementById("fb").value = "London (LHR)"; });
    await pickDates(p);
    for (const [id, v] of [["bfn", "Test"], ["bln", "Person"], ["bem", "test@example.com"], ["bph", "2125550106"]]) await p.fill("#" + id, v);
    await p.click(".bkgo"); await p.waitForTimeout(1500);
    const first = await p.evaluate(() => ({ hash: location.hash, name: document.getElementById("bfn").value, ref: document.getElementById("ty-id").textContent }));
    await p.click(".bkgo"); await p.waitForTimeout(2000);
    out.flows["quote with a lost reply"] = { first, posts, sends, ids: Object.keys(saved).length, hash: await p.evaluate(() => location.hash), shown: await p.evaluate(() => document.getElementById("ty-id").textContent) === Object.keys(saved)[0], errors: [...new Set(errs)] };
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1));
  // What must hold, whatever else changed: printed and returned as a failure
  const F = out.flows, lost = F["quote with a lost reply"], must = {
    "no script errors on any page": Object.values(out.pages).every(x => !(x.errors || []).length),
    "one heading per page": Object.values(out.pages).every(x => x.visibleH1.length === 1),
    "an airline fare is quoted in place": /^\/airlines\//.test((F["airline quote handoff"].afterSubmit || {}).path || ""),
    "a message reaches its thank-you page": F["contact send"].visible.join() === "p-thanksm",
    "Google starts without consent on every page": Object.values(F["google consent"].pages).every(x => /^0 default denied denied \| \d gtm$/.test(x)),
    "Decline clears Google's cookies, only Accept grants": / update denied denied$/.test(F["google consent"].declined[0]) && F["google consent"].declined[1] === "" && / update granted granted$/.test(F["google consent"].accepted),
    "a message does not subscribe anyone": JSON.stringify(F.newsletter.sent) === "[[false,false]]" && F.newsletter.contact.shown && !F.newsletter.contact.note,
    "a quote outside Europe says that it subscribes": !F.newsletter.home.shown && F.newsletter.home.note,
    "a lost reply keeps the form and shows no ID": lost.first.name === "Test" && lost.first.hash !== "#thanks" && !lost.first.ref,
    "the second try gives one request and one email": lost.ids === 1 && lost.sends === 1 && lost.hash === "#thanks" && lost.shown,
  };
  for (const [k, v] of Object.entries(must)) if (!v) { console.error("FAIL  " + k); process.exitCode = 1; }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
