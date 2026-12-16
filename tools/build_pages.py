#!/usr/bin/env python3
"""Builds the per-page files from public_html/index.html (the source of the whole site).

Run this after every change to public_html/index.html, public_html/assets/app.js or public_html/assets/site.css (the files the pages load are made from them):   python3 tools/build_pages.py
It writes about/, services/, routes/, contact/, terms/, privacy-policy/ and airlines/<name>/ (each an index.html with its own
title, description, canonical address and sharing tags), sitemap.xml, robots.txt, robots-test.txt and, once, og-image.png.
It also writes assets/js/<page>.js (each page type's own script, made from assets/app.js) and gives each page only its own section.
"""
import re, os, sys, html, datetime, hashlib
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public_html")
SITE = "https://flyfirstclass.com"
PATHS = {"home": "/", "about": "/about/", "services": "/services/", "listings": "/routes/",
         "contact": "/contact/", "manage": "/manage-booking/", "terms": "/terms/", "privacy": "/privacy-policy/"}
CRUMB = {"about": "About", "services": "Services", "listings": "Routes", "contact": "Contact", "manage": "Manage Booking",
         "terms": "Terms of Service", "privacy": "Privacy Policy"}
NOINDEX = {"manage"}   # a tool page, not content: kept out of search results and out of sitemap.xml
src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
app = open(os.path.join(ROOT, "assets", "app.js"), encoding="utf-8").read()   # the site script: the page names, airlines and FAQ are read from it
pm = re.search(r"const P=\{(.*?)\};", app, re.S).group(1)
P = {k: (t, d) for k, t, d in re.findall(r'(\w+):\["([^"]*)","([^"]*)"\]', pm)}
E = lambda x: html.escape(x, quote=True)
import json
AIRS = json.loads(re.search(r"const AIRS=(\[\[.*?\]\]);", app, re.S).group(1))   # the partner airlines: name, address part, code, region

def js_obj(text):
    """Reads a plain JavaScript object/array literal from index.html (unquoted keys) as JSON."""
    return json.loads(re.sub(r'(?<=[{,])([A-Za-z_]\w*):', r'"\1":', text))
_i = app.index("const AIRX={")
AIRX = js_obj(app[_i + len("const AIRX="):app.index("};", _i) + 1])
_k = app.index("const FAQ=[")
FAQ = json.loads(app[_k + len("const FAQ="):app.index("\n", _k)].rstrip().rstrip(";"))
STEPS = [("Tell us your trip", "Share your route, dates and cabin through the form or by phone."),
         ("Receive your fares", "Your advisor returns the best available options with the fare rules explained."),
         ("Approve and ticket", "Choose your fare and we issue your tickets and confirm your seats."),
         ("Fly with support", "Your advisor stays reachable for changes, delays and upgrades.")]

def air_static(a):
    """The airline page's text as plain HTML, so it exists before any script runs (the script replaces it with the full page)."""
    n, slug = a[0], a[1]
    x = AIRX.get(slug, {})
    h = []
    h.append('<div class="w"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/routes/">Routes</a> / <span>%s</span></nav>' % E(n))
    h.append("<h1>%s</h1>" % E(x.get("h") or n + " in business and first class."))
    h.append("<p>Business and first class fares on %s up to 70%% off market airfares, arranged by an advisor with 20+ years of experience.</p>" % E(n))
    if x.get("h"):
        h.append("<section><h2>%s</h2>%s<dl>%s</dl></section>" % (E(x["t"]), "".join("<p>%s</p>" % E(t) for t in (x["l"] if isinstance(x["l"], list) else [x["l"]])),
                 "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (E(r[0]), E(r[1])) for r in x["f"])))
    h.append("<section><h2>From request to ticket in four steps</h2><ol>%s</ol></section>" %
             "".join("<li><b>%s</b> %s</li>" % (E(t), E(d)) for t, d in STEPS))
    h.append("<section><h2>Questions before you book</h2>%s</section>" % "".join("<div><b>%s</b><p>%s</p></div>" % (E(FAQ[i][0]), E(FAQ[i][1])) for i in (0, 2, 3)))
    other = "".join('<li><a href="/airlines/%s/">%s</a></li>' % (y[1], E(y[0])) for y in AIRS if y[1] != slug)
    h.append("<section><h2>Other partner airlines</h2><ul>%s</ul></section></div>" % other)
    return "".join(h)

def sub1(pat, rep, s):
    out, n = re.subn(pat, lambda m: rep, s, count=1)
    assert n == 1, pat
    return out

# ---- Per-page scripts -------------------------------------------------------------------------------------------------------
# assets/app.js is the one file to edit. It is made of blocks, each starting with a "// ----" comment. Home loads app.js as it is.
# Every other page type gets its own bundle, assets/js/<type>.js: the same blocks in the same order, minus the ones that page does not
# use (DROP), plus its own start-up line (BOOT). Bundles are written by this script; do not edit them by hand.
BLOCK_RE = re.compile(r"\n(?=\s*// ----)")
JS_PARTS = BLOCK_RE.split(app)
RESTORE = 'try{if(sessionStorage.getItem("ffc-restore")){sessionStorage.removeItem("ffc-restore");restoreBK()}}catch(e){}'
def boot(ty=False, rc=False, top=False, restore=False, fill=False, contact=False):
    """The start-up line at the end of a bundle: only the parts whose blocks the bundle has."""
    return ("ty();" if ty else "") + ("rc();" if rc else "") + ("initTop();" if top else "") + "window.__rd=1;" + (RESTORE if restore else "") + ("try{applyContactHints()}catch(e){}" if contact else "") + "go();" + ("try{applyFill()}catch(e){}" if fill else "")
BOOT_LINE = boot(True, True, True, True, True, True)
assert JS_PARTS[-1].rstrip().endswith(BOOT_LINE), "start-up line not found at the end of app.js"
JS_PARTS[-1] = JS_PARTS[-1].rstrip()[:-len(BOOT_LINE)].rstrip()
def jkey(part):
    t = part.strip().split("\n")[0]
    return re.sub(r"^// -+ ?", "", t)[:40] if t.startswith("// ----") else ("head" if t else "")
JKEYS = [jkey(x) for x in JS_PARTS]
# page type -> (names of blocks to leave out, start-up line, sections to keep besides its own and the two thank-you pages)
def only(*keep):
    """The set of blocks to leave out of a page's script: every block except those whose name starts with one of `keep`."""
    return {k for k in JKEYS if k and not any(k.startswith(x) for x in keep)}
INFO = ("head", "Bot checks", "Shared helpers", "Newsletter", "Cookie and privacy", "Accepted cards", "Airlines menu")   # every page
CORE = INFO + ("Route data", "Analytics", "Reference IDs")   # pages where a quote is asked for, sent or looked up
BOOK = ("Booking tabs", "Airport fields", "Dropdown wiring", "Date helpers", "Date calendar", "Passenger count helpers", "Passengers panel",
        "Booking request", "Stops on the booking page", "Fill the booking block", "Request-a-quote")   # the booking block: used by Home, the airline pages (quote box) and Listings (picking a route)
TYPES = {
    "home": (set(), BOOT_LINE, None),
    "about": (only(*INFO), boot(), set()),
    "services": (only(*INFO), boot(), set()),
    "listings": (only(*CORE, *BOOK, "Listings (routes near", "Listings rows", "Destination photo cache", "Listings filter chips", "Stops: filter", "Partner airline row", "Route shortcuts"), boot(True, True), {"home"}),
    "manage": (only(*CORE, "Manage booking side panel", "Modify request", "Manage Booking page", "Request History", "Airport fields", "Date helpers", "Passenger count helpers", "Phone: validation"), boot(), set()),
    "contact": (only(*CORE, "Booking request and receipt", "Phone: validation", "Quote options", "Contact submit", "Contact page", "FAQ data", "Thank-you", "Modify request", "Manage Booking page", "Airport fields", "Date helpers", "Passenger count helpers"), boot(False, True, contact=True), {"thanks", "thanksm"}),
    "airline": (only(*CORE, *BOOK, "Phone: validation", "Quote options", "One-step quote", "FAQ data", "Partner airline row", "Quote box", "Airline landing", "Listings (routes near", "Destination photo cache"), boot(True, True, False, True), {"home"}),
    "terms": (only(*INFO, "Legal pages"), boot(), set()),
    "privacy": (only(*INFO, "Legal pages"), boot(), set()),
}
def bundle(kind):
    drop, boot, _ = TYPES.get(kind, (set(), BOOT_LINE, set()))
    for d in drop:
        assert any(k.startswith(d) for k in JKEYS), "no script block starts with " + d
    keep = [x for x, k in zip(JS_PARTS, JKEYS) if not any(k.startswith(d) for d in drop)]
    return minify_js("\n".join(keep) + "\n" + boot + "\n")
def write_bundle(kind):
    js = bundle(kind)
    v = hashlib.sha1(js.encode("utf-8")).hexdigest()[:10]
    os.makedirs(os.path.join(ROOT, "assets", "js"), exist_ok=True)
    open(os.path.join(ROOT, "assets", "js", kind + ".js"), "w", encoding="utf-8").write(js)
    return "/assets/js/%s.js?v=%s" % (kind, v)

def section_span(s, id_):
    """Where <section class="pg" id="p-ID"...> starts and where its matching </section> ends (sections inside it are balanced)."""
    m = re.search(r'<section class="pg" id="p-%s"[^>]*>' % re.escape(id_), s)
    depth, i = 1, m.end()
    for t in re.finditer(r"<(/?)section\b", s[i:]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            return m.start(), s.index(">", i + t.start()) + 1
    raise SystemExit("unbalanced section " + id_)

def strip_pages(s, active, extra=()):
    """Removes the other pages' sections, so each address carries only its own content (one h1, no copy of the whole site)."""
    keep = {active} | set(extra)
    out, pos = [], 0
    for m in re.finditer(r'<section class="pg" id="p-(\w+)"( hidden)?>', s):
        if m.start() < pos or m.group(1) in keep:
            continue
        depth, i = 1, m.end()
        for t in re.finditer(r"<(/?)section\b", s[i:]):
            depth += -1 if t.group(1) else 1
            if depth == 0:
                end = s.index(">", i + t.start()) + 1
                break
        else:
            raise SystemExit("unbalanced section " + m.group(1))
        out.append(s[pos:m.start()]); pos = end
    out.append(s[pos:])
    return "".join(out)

def div_inner(s, id_):
    """The inner HTML of the <div id=...> element (its own div tags balanced)."""
    m = re.search(r'<div\b[^>]*\bid="%s"[^>]*>' % re.escape(id_), s)
    depth, i = 1, m.end()
    for t in re.finditer(r"<(/?)div\b", s[i:]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            return s[i:i + t.start()]
    raise SystemExit("unbalanced div " + id_)

def air_home_stub(with_rows=True):
    """What the airline pages need from the home page: the booking block (the quote box moves it into place) and the fare rows (the page lists the airline's fares from them)."""
    bk = '<div class="bk" id="bk">' + div_inner(src, "bk") + "</div>"
    rows = "".join(re.findall(r'<button class="fs-r".*?</button>', src, re.S)) if with_rows else ""
    return '<section class="pg" id="p-home" hidden data-stub><div class="w">%s</div><div id="fares" hidden>%s</div></section>' % (bk, rows)

def routes_static():
    """The Routes page's route list as plain HTML: the same cards the page script shows for London when no live routes or location are available
    (sample() and card() in app.js, written out here), so the list exists before any script runs. The script replaces it as soon as it has live routes."""
    ap = dict(re.findall(r'(\w{3}):"([^"]+)"', re.search(r"const AP=\{(.*?)\};", app, re.S).group(1)))
    al = dict(re.findall(r'(\w{2}):"([^"]+)"', re.search(r"const AL=\{(.*?)\};", app, re.S).group(1)))
    pic = dict(re.findall(r'(\w{3}):"([^"]+)"', re.search(r"const PIC=\{(.*?)\};", app, re.S).group(1)))
    airc = dict(re.findall(r'"([^"]+)":"(\w{2})"', re.search(r"const AIRC=\{(.*?)\};", app, re.S).group(1)))
    first = set(re.findall(r'"(\w\w)"', re.search(r"const FIRSTAL=new Set\(\[(.*?)\]\)", app, re.S).group(1)))
    lmax = int(re.search(r"const LMAX=(\d+)", app).group(1))
    rt = {}
    for x in re.search(r'const RT=\{\};"(.*?)"\.split', app, re.S).group(1).split(";"):
        q, a = x.split(":"); o, d = q.split("-"); a = a.split(",")
        rt.setdefault(o, {})[d] = a; rt.setdefault(d, {})[o] = a
    o, ocity = "LHR", "London"
    def logo(n):
        return '<img class="alg" src="https://pics.avs.io/200/60/%s.png" alt="%s" width="200" height="60" data-c="%s" loading="lazy" decoding="async" onerror="lgE(this)">' % (airc[n], E(n), airc[n]) if n in airc else '<span class="alt">%s</span>' % E(n)
    def logos(names):
        if len(names) <= lmax:
            return "".join(logo(n) for n in names)
        rest = names[lmax:]
        return "".join(logo(n) for n in names[:lmax]) + '<span class="lx" hidden>%s</span><button type="button" class="mo" aria-expanded="false" data-n="%d">+%d More</button>' % ("".join(logo(n) for n in rest), len(rest), len(rest))
    cards = []
    for k, city in ap.items():
        if k == o: continue
        a = rt.get(o, {}).get(k)
        c = [x for x in (a or ["EK", "QR", "SQ"]) if x in al]
        if not c: continue
        f = [al[x] for x in c if x in first]
        stops = 0 if a else 1
        cabins = ([("First", f)] if f else []) + [("Business", [al[x] for x in c])]
        img = ('<img src="https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=700&q=70" width="700" height="450" decoding="async" alt="%s city view" loading="lazy" onerror="this.remove()">' % (pic[k], E(city))) if k in pic else ""
        sx = '<span class="sx dr">Direct</span>' if not stops else '<button type="button" class="mo stb" aria-expanded="false">Show Stops</button><span class="sx" hidden>1 stop</span>'
        cards.append('<article class="lr"><div class="im" data-c="%s" data-i="%s">%s<div class="tags">%s</div></div><div class="rb"><div><h3>%s to %s</h3><p>%s to %s</p><p class="sp">Example route &middot; %s</p></div><div class="rcab">%s</div><div class="rba"><button class="btn sm" type="button" data-from="%s (%s)" data-to="%s (%s)">Ask About This Route</button></div></div></article>' % (
            E(city), k, img, "".join("<span>%s</span>" % n for n, _ in cabins), o, k, E(ocity), E(city), sx,
            "".join('<div><b>%s</b><span class="lgs">%s</span></div>' % (n, logos(names)) for n, names in cabins),
            E(ocity), o, E(city), k))
    status = "Example routes &middot; %d route%s from %s (%s) &middot; location not detected." % (len(cards), "" if len(cards) == 1 else "s", ocity, o)
    return status, "".join(cards)

def air_preload(slug):
    """A <link rel=preload> for the airline page's hero photo, with the same sources and sizes the page script gives the picture."""
    x = AIRX.get(slug, {})
    if not x.get("i"):
        return ""
    u = lambda w: "https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=%d&q=75" % (x["i"][0], w)
    return '<link rel="preload" as="image" href="%s" imagesrcset="%s" imagesizes="100vw" fetchpriority="high">\n' % (
        E(u(1800)), E(", ".join("%s %dw" % (u(w), w) for w in (900, 1400, 2000))))

def finish(s, kind, slug=None):
    """The generated page for page type `kind`: its own script bundle (and, once a type lists one, only its own sections)."""
    s = re.sub(r'<link rel="preload" as="image"[^>]*data-home>\n', "", s)   # Home's hero preload only
    if slug:
        s = s.replace('<link rel="icon" href="/favicon.ico"', air_preload(slug) + '<link rel="icon" href="/favicon.ico"', 1)
    s = sub1(r"/assets/js/home\.js\?v=\w+", write_bundle(kind), s)
    if kind not in ("contact", "manage", "airline"):   # the phone-number library is only needed where a phone number is typed
        s = re.sub(r'<script src="https://cdn\.jsdelivr\.net/npm/libphonenumber-js[^>]*></script>\n', "", s)
    s = re.sub(r'<script>document\.addEventListener\("DOMContentLoaded",function\(\)\{var B=document\.querySelector\(\'\.a-bandimg\'\).*?</script>\n', "", s, flags=re.S)   # the skyline photo is on Home only
    if TYPES.get(kind, (0, 0, None))[2] is not None:
        s = strip_pages(s, kind, TYPES[kind][2])
        if "home" in TYPES[kind][2]:
            a, z = section_span(s, "home")   # the whole home section (it has sections of its own inside), not up to the first </section>
            s = s[:a] + air_home_stub(kind == "airline") + s[z:]
        # the thank-you pages print Terms clauses 6 and 7; where the Terms page is not on the page, they are written in here
        for t, c in (("ty-c6", "lx-t6c"), ("ty-c7", "lx-t7c")):
            if 'id="%s"' % t in s and 'id="%s"' % c not in s:
                s = re.sub(r'(<div class="%s" id="%s">)(</div>)' % (t, t), lambda m: m.group(1) + div_inner(src, c) + m.group(2), s, count=1)
    return s

# ---- Minifying -------------------------------------------------------------------------------------------------------------
# rjsmin and rcssmin (two small pure-Python packages: pip install rjsmin rcssmin) are used when they are installed. Without them the CSS is
# shrunk by the plain routine below and the scripts are written as they are.
try:
    import rcssmin
except ImportError:
    rcssmin = None
try:
    import rjsmin
except ImportError:
    rjsmin = None
    print("note: rjsmin is not installed, so the page scripts are written unminified (pip install rjsmin rcssmin)")
def plain_css_min(css):
    """Comments and spare spaces out; strings and url(...) are left alone."""
    out, i, n = [], 0, len(css)
    while i < n:
        c = css[i]
        if css.startswith("/*", i):
            j = css.find("*/", i + 2); i = n if j < 0 else j + 2; continue
        if c in "\"'":
            j = i + 1
            while j < n and css[j] != c:
                j += 2 if css[j] == "\\" else 1
            out.append(css[i:j + 1]); i = j + 1; continue
        if css.startswith("url(", i):
            j = css.find(")", i); out.append(css[i:j + 1]); i = j + 1; continue
        if c in " \t\r\n":
            while i < n and css[i] in " \t\r\n": i += 1
            prev = out[-1][-1] if out else ""
            nxt = css[i] if i < n else ""
            if prev in "{};,>:" or nxt in "{};,>" or (nxt == "}" ) or not prev:
                continue
            out.append(" "); continue
        out.append(c); i += 1
    return "".join(out).replace(";}", "}")
def minify_css(css):
    return rcssmin.cssmin(css) if rcssmin else plain_css_min(css)
def minify_js(js):
    return rjsmin.jsmin(js) if rjsmin else js
def write_css():
    css = minify_css(open(os.path.join(ROOT, "assets", "site.css"), encoding="utf-8").read())
    open(os.path.join(ROOT, "assets", "site.min.css"), "w", encoding="utf-8").write(css)
    return "/assets/site.min.css?v=" + hashlib.sha1(css.encode("utf-8")).hexdigest()[:10]

def page(t, d, u, crumbs, show, noindex=False):
    """index.html with its own title, description, canonical address, sharing tags and breadcrumb, showing section `show`.
    crumbs: the breadcrumb after Home, as (name, address) pairs."""
    s = src
    s = sub1(r"<title>.*?</title>", "<title>%s</title>" % E(t), s)
    s = sub1(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % E(d), s)
    s = sub1(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % u, s)
    s = sub1(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % u, s)
    s = sub1(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % E(t), s)
    s = sub1(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % E(d), s)
    s = sub1(r'<meta name="twitter:title" content="[^"]*">', '<meta name="twitter:title" content="%s">' % E(t), s)
    s = sub1(r'<meta name="twitter:description" content="[^"]*">', '<meta name="twitter:description" content="%s">' % E(d), s)
    items = ['{"@type":"ListItem","position":1,"name":"Home","item":"%s/"}' % SITE]
    items += ['{"@type":"ListItem","position":%d,"name":"%s","item":"%s"}' % (i + 2, n, x) for i, (n, x) in enumerate(crumbs)]
    crumb = ('<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":'
             '[%s]}</script>\n' % ",".join(items))
    s = s.replace('<link rel="stylesheet" href="/assets/site.min.css', crumb + '<link rel="stylesheet" href="/assets/site.min.css', 1)
    if noindex:
        s = s.replace('<link rel="canonical"', '<meta name="robots" content="noindex,follow">\n<link rel="canonical"', 1)
    s = sub1(r'<section class="pg" id="p-home">', '<section class="pg" id="p-home" hidden>', s)
    s = sub1(r'<section class="pg" id="p-%s" hidden>' % show, '<section class="pg" id="p-%s">' % show, s)
    # the heading of the page shown is the h1; Home's own heading (an h1 already) goes back to an h2 on the pages that are not Home
    a = s.index('<section class="pg" id="p-%s">' % show)
    z = s.index("</section>", a)
    seg = re.sub(r"<h2 data-h1([^>]*)>(.*?)</h2>", r"<h1 data-h1\1>\2</h1>", s[a:z], count=1, flags=re.S)
    s = s[:a] + seg + s[z:]
    s = re.sub(r"<h1 data-h1>(Save Up to 70% on Business and First Class Airfares\.)</h1>", r"<h2 data-h1>\1</h2>", s, count=1)
    return s

def faq_jsonld():
    """FAQPage structured data from the Frequently asked questions on the Services page, in the page's own words."""
    a, z = section_span(src, "services")
    qa = re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", src[a:z], re.S)
    assert len(qa) == 6, "expected the six FAQs on the Services page, found %d" % len(qa)
    text = lambda x: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", x))).strip()
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": text(q), "acceptedAnswer": {"@type": "Answer", "text": text(an)}} for q, an in qa]}
    return '<script type="application/ld+json">%s</script>\n' % json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

def make(k):
    t, d = P[k]
    u = SITE + PATHS[k]
    s = page(t, d, u, [(CRUMB[k], u)], k, k in NOINDEX)
    if k == "listings":
        status, cards = routes_static()
        s = sub1(r'<p class="loc" id="ls" aria-live="polite"></p>', '<p class="loc" id="ls" aria-live="polite">%s</p>' % status, s)
        s = sub1(r'<div class="lg" id="lg"></div>', '<div class="lg" id="lg" data-static>%s</div>' % cards, s)
    if k == "services":
        s = s.replace('<link rel="stylesheet" href="/assets/site.min.css', faq_jsonld() + '<link rel="stylesheet" href="/assets/site.min.css', 1)
    return finish(s, k)

def make_air(a):
    n, slug = a[0], a[1]
    t = "%s Business & First Class Fares | Fly First Class" % n
    if len(t) > 60: t = t.replace(" | Fly First Class", "")   # keep titles within about 60 characters so search results do not cut them off
    d = "Business and first class fares on %s up to 70%% off market airfares, arranged by an advisor with 20+ years of experience. Request a free quote." % n
    for old_, new_ in (("years of experience", "years' experience"), ("Business and first class", "Business & first class"), ("Request a free quote.", "Get a free quote.")):
        if len(d) <= 155: break   # same steps as airDesc() in app.js: only as many as the name needs
        d = d.replace(old_, new_)
    u = "%s/airlines/%s/" % (SITE, slug)
    s = page(t, d, u, [("Routes", SITE + "/routes/"), (E(n), u)], "airline")
    return finish(sub1(r'<div id="air-root"></div>', '<div id="air-root">%s</div>' % air_static(a), s), "airline", slug)

# Home is index.html itself: it points at its own bundle and stylesheet with their fingerprints
_new = re.sub(r"/assets/site\.min\.css\?v=\w+", write_css(), src)
_new = re.sub(r"/assets/js/home\.js\?v=\w+", write_bundle("home"), _new)
if _new != src:
    open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(_new)
    src = _new

for k in PATHS:
    if k == "home":
        continue
    d = os.path.join(ROOT, PATHS[k].strip("/"))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(make(k))

for a in AIRS:
    d = os.path.join(ROOT, "airlines", a[1])
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(make_air(a))

# ---- Sitemap dates ------------------------------------------------------------------------------------------------------------
# Each page's <lastmod> is the day that page's own source last changed: its section of index.html and its title and description (airline pages:
# the airline's entry in the data tables). tools/lastmod.json keeps, for every address, a fingerprint of that source and the date it was first seen;
# a changed fingerprint gets today's date, an unchanged one keeps its old date. When an address is not in the file yet, its date is worked out from
# the git history (the newest commit after which the source is the way it is now).
import subprocess, json as _json
LASTMOD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lastmod.json")
SECTION_ID = {"home": "home", "about": "about", "services": "services", "listings": "listings", "contact": "contact", "terms": "terms", "privacy": "privacy"}
def page_fingerprints(html_text, app_text):
    area = html_text + "\n" + app_text
    out = {}
    for k, sid in SECTION_ID.items():
        try:
            a, z = section_span(html_text, sid); sec = html_text[a:z]
        except Exception:
            sec = ""
        sec = re.sub(r"/assets/[\w./-]+\?v=\w+", "", sec)
        m = re.search(r'\b%s:\["[^"]*","[^"]*"\]' % k, area)
        out[PATHS[k]] = hashlib.sha1((sec + "\n" + (m.group(0) if m else "")).encode("utf-8")).hexdigest()[:12]
    for a_ in AIRS:
        slug = a_[1]
        line = re.search(r'^"%s":\{.*$' % re.escape(slug), area, re.M)
        row = re.search(r'\["[^"\\]*","%s"[^\]]*\]' % re.escape(slug), area)
        out["/airlines/%s/" % slug] = hashlib.sha1(((line.group(0) if line else "") + "\n" + (row.group(0) if row else "")).encode("utf-8")).hexdigest()[:12]
    return out
def git_text(rev, path):
    try:
        return subprocess.check_output(["git", "show", "%s:%s" % (rev, path)], cwd=os.path.join(ROOT, ".."), text=True, stderr=subprocess.DEVNULL)
    except Exception:
        return ""
def seed_dates(current, today_):
    """For addresses not in lastmod.json: the date of the newest commit after which the page's source is as it is now."""
    dates = {u: None for u in current}
    try:
        log = subprocess.check_output(["git", "log", "--format=%H %cs", "-n", "300", "--", "public_html/index.html", "public_html/assets/app.js"],
                                      cwd=os.path.join(ROOT, ".."), text=True).split("\n")
    except Exception:
        log = []
    commits = [l.split() for l in log if l.strip()]
    prev_date = today_   # the date of the commit (or the working copy) that came after the one being looked at
    first = True
    for h_, d_ in commits:
        fp = page_fingerprints(git_text(h_, "public_html/index.html"), git_text(h_, "public_html/assets/app.js"))
        for u, cur in current.items():
            if dates[u] is None and fp.get(u) != cur:
                dates[u] = prev_date if not first else today_   # first: the working copy already differs from the last commit
        first = False
        prev_date = d_
        if all(v is not None for v in dates.values()):
            break
    for u in dates:
        if dates[u] is None:
            dates[u] = commits[-1][1] if commits else today_
    return dates
_today = datetime.date.today().isoformat()
_cur = page_fingerprints(src, app)
try:
    _saved = _json.load(open(LASTMOD))
except Exception:
    _saved = {}
_missing = {u: f for u, f in _cur.items() if u not in _saved}
_seeded = seed_dates(_missing, _today) if _missing else {}
_new_saved = {}
for u, f in _cur.items():
    if u in _saved:
        _new_saved[u] = _saved[u] if _saved[u]["hash"] == f else {"hash": f, "date": _today}
    else:
        _new_saved[u] = {"hash": f, "date": _seeded[u]}
if _new_saved != _saved:
    open(LASTMOD, "w").write(_json.dumps(_new_saved, indent=1, sort_keys=True) + "\n")
urls = "".join("<url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n" % (SITE, PATHS[k], _new_saved[PATHS[k]]["date"]) for k in PATHS if k not in NOINDEX)
urls += "".join("<url><loc>%s/airlines/%s/</loc><lastmod>%s</lastmod></url>\n" % (SITE, a[1], _new_saved["/airlines/%s/" % a[1]]["date"]) for a in AIRS)
open(os.path.join(ROOT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
open(os.path.join(ROOT, "robots.txt"), "w").write("User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: %s/sitemap.xml\n" % SITE)
open(os.path.join(ROOT, "robots-test.txt"), "w").write("# Test site: keep out of search engines\nUser-agent: *\nDisallow: /\n")

og = os.path.join(ROOT, "og-image.png")
if not os.path.exists(og):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGB", (1200, 630), "#ffffff"); dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, 1200, 12], fill="#c9b27c")
    # logo mark (same two shapes as favicon.svg), scaled
    sc = 7.5; ox, oy = 90, 120
    pt = lambda x, y: (ox + (x - 1) * sc, oy + (y - 1) * sc)
    dr.polygon([pt(3, 21), pt(27, 5), pt(21, 25), pt(15, 18)], fill="#c9b27c")
    dr.polygon([pt(15, 18), pt(27, 5), pt(11, 16)], fill="#a98f53")
    dr.text((90, 380), "Fly First Class International", font=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", 58), fill="#14181f")
    dr.text((90, 462), "First and business class fares, up to 70% off market airfares", font=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Regular.otf", 30), fill="#59616f")
    dr.text((90, 540), "flyfirstclass.com", font=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", 26), fill="#8a6d2f")
    im.save(og, optimize=True)
print("built", [PATHS[k] for k in PATHS if k != "home"], len(AIRS), "airline pages")
