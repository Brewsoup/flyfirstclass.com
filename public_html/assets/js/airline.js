// Test site only (a host name that starts with "test."): every load starts as a first-time visitor, so the sign-up, cookie choice and saved request can be tried again. Does nothing on the live site.
if(/^test\./i.test(location.hostname)){try{localStorage.clear()}catch(e){}try{sessionStorage.clear()}catch(e){}}
const $=id=>document.getElementById(id);
const P={manage:["Manage Booking | Fly First Class International","Find your request with its reference ID, change your trip, or see the requests linked to your email address or phone number."],thanks:["Thank you | Fly First Class International","We have received your request."],thanksm:["Thank you | Fly First Class International","We have received your message."],terms:["Terms of Service | Fly First Class International","The terms that apply when you send a quote request to Fly First Class International: validity, pricing, confidentiality and communication."],privacy:["Privacy Policy | Fly First Class International","How Fly First Class International collects and uses your information, including cookies, and the choices you have."],home:["First Class Airline Tickets up to 70% Off | Fly First Class","Insider first and business class fares up to 70% off market airfares, arranged by an advisor with 20+ years of experience. Request a free quote."],about:["About Us | Fly First Class International","20+ years of dedicated service in first and business class travel. Meet the team behind Fly First Class International and its insider fares."],services:["First & Business Class Travel Services | Fly First Class","First class tickets, business class fares, multi-city and executive travel, plus how it works and your questions answered."],listings:["First & Business Class Routes and Fares | Fly First Class","Premium first and business class routes from your nearest airport, with cabins and airlines. Fares are quoted by your advisor. We price routes worldwide."],contact:["Contact Us | Fly First Class International","Request a free quote for first class travel. Share your route and dates and an advisor will reply with your best fares."]};
const RP={home:"/",about:"/about/",services:"/services/",listings:"/routes/",contact:"/contact/",manage:"/manage-booking/",terms:"/terms/",privacy:"/privacy-policy/"};
const AIRS=[["Singapore Airlines","singapore-airlines","SQ","Asia Pacific"],["Cathay Pacific Airways","cathay-pacific","CX","Asia Pacific"],["Japan Airlines","japan-airlines","JL","Asia Pacific"],["All Nippon Airways","all-nippon-airways","NH","Asia Pacific"],["Thai Airways","thai-airways","TG","Asia Pacific"],["Emirates","emirates","EK","Middle East"],["Etihad","etihad","EY","Middle East"],["Qatar Airways","qatar-airways","QR","Middle East"],["British Airways","british-airways","BA","Europe"],["Lufthansa Airlines","lufthansa","LH","Europe"],["Air France","air-france","AF","Europe"],["Swiss","swiss","LX","Europe"],["KLM","klm","KL","Europe"],["Virgin Atlantic Airways","virgin-atlantic","VS","Europe"],["Iberia Airlines","iberia","IB","Europe"],["South African Airways","south-african-airways","SA","Africa and Oceania"],["Qantas Airways","qantas","QF","Africa and Oceania"],["Air New Zealand","air-new-zealand","NZ","Africa and Oceania"]];
// The airline pages' description: kept to 155 characters (what search results show) by small wording steps, only when the name is long
const airDesc=n=>{let t=["Business and first class fares on "+n+" up to 70% off market airfares, arranged by an advisor with 20+ years of experience. Request a free quote.",["years of experience","years\' experience"],["Business and first class","Business & first class"],["Request a free quote.","Get a free quote."]],d=t[0];for(const[a,b]of t.slice(1)){if(d.length<=155)break;d=d.replace(a,b)}return d};
AIRS.forEach(a=>{const k="al-"+a[1];RP[k]="/airlines/"+a[1]+"/";P[k]=[(t=>t.length>60?t.replace(" | Fly First Class",""):t)(a[0]+" Business & First Class Fares | Fly First Class"),airDesc(a[0])]});
const PR={};Object.keys(RP).forEach(k=>PR[RP[k]]=k);
const SITE="https://flyfirstclass.com";
// Each page has its own address. The page is read from the path; the older "#about" style links still work and are rewritten to the clean address.
function curRoute(){const h=(location.hash||"").slice(1);if(h=="thanks"||h=="thanksm")return h;const p=location.pathname.replace(/index\.html$/,"").replace(/\/*$/,"/");if(PR[p])return PR[p];return P[h]?h:"home"}
// History calls can be refused (a page opened straight from a file, or inside a preview frame): the older #address then does the same job
function hs(m,p,k){try{history[m](null,"",p)}catch(e){if(m=="pushState"&&k&&k!="home")location.hash="#"+k;else if(m=="pushState"&&k)location.hash=""}}
// Each address carries only its own page, so a link to another page is a normal page load there (the home page carries every page and still switches in place)
const here=k=>{const e=document.getElementById("p-"+(k.slice(0,3)=="al-"?"airline":k));return!!e&&!e.hasAttribute("data-stub")};
// A change to the booking block made on another page (a route picked in Listings) is kept for Home, which fills the boxes when it loads
const fillLater=o=>{try{sessionStorage.setItem("ffc-fill",JSON.stringify(o))}catch(e){}goTo("home")};
// One h1 at a time: the heading of the page being shown is an h1, the others (in sections that are hidden) are h2 (marked data-h1)
function retagH1(){document.querySelectorAll("[data-h1]").forEach(e=>{const want=e.closest("[hidden]")?"H2":"H1";if(e.tagName===want)return;const n=document.createElement(want);for(const a of e.attributes)n.setAttribute(a.name,a.value);while(e.firstChild)n.appendChild(e.firstChild);e.replaceWith(n)})}
function goTo(k){if(!here(k)&&RP[k]){location.href=RP[k];return}hs("pushState",RP[k]||"/",k);go()}
function nav(){const h=(location.hash||"").slice(1);if(h&&RP[h])hs("replaceState",RP[h]);go()}
function meta(sel,attr,v){const e=document.querySelector(sel);if(e)e.setAttribute(attr,v)}
function go(){let h=curRoute();if((h=="thanks"||h=="thanksm")&&!(window.TY&&window.TY.k==h)){h="home";hs("replaceState",RP.home)}document.body.dataset.pg=h;const sid=h.slice(0,3)=="al-"?"airline":h;if(!here(h)&&RP[h]&&RP[h]!==location.pathname){location.replace(RP[h]+(h=="thanks"||h=="thanksm"?"":location.search));return}document.querySelectorAll(".pg").forEach(s=>s.hidden=s.id!=="p-"+sid);retagH1();document.querySelectorAll("[data-n]").forEach(a=>a.classList.toggle("on",a.dataset.n===h||(sid=="airline"&&a.dataset.n=="listings")));document.title=P[h][0];document.querySelector("meta[name=description]").content=P[h][1];{const u=SITE+(RP[h]||"/");meta("link[rel=canonical]","href",u);meta("meta[property='og:url']","content",u);meta("meta[property='og:title']","content",P[h][0]);meta("meta[property='og:description']","content",P[h][1]);meta("meta[name='twitter:title']","content",P[h][0]);meta("meta[name='twitter:description']","content",P[h][1])}$("nav").classList.remove("open");$("mb").setAttribute("aria-expanded","false");window.mnShut&&mnShut();window.qmShut&&qmShut();if(sid=="airline"&&window.__rd)airPage(h.slice(3));scrollTo(0,0);if(h=="contact"){window.__ft0=Date.now();window.cprShow&&window.cprShow()}if(h=="listings"&&window.__rd)initL();if(h=="manage"&&window.mgShow)mgShow();window.NLREADY&&nlRoute(h)}
addEventListener("popstate",nav);addEventListener("hashchange",()=>{if(RP[(location.hash||"").slice(1)])nav()});
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download")||a.hasAttribute("data-j")||a.hasAttribute("data-quote"))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.search||PR[u.pathname]===undefined||!here(PR[u.pathname]))return;e.preventDefault();setTimeout(()=>{if(u.pathname!==location.pathname||location.hash)hs("pushState",u.pathname,PR[u.pathname]);go()},0)});   // after the other click handlers on the same link (they fill in the form first)
nav();
$("mb").onclick=()=>{const o=$("nav").classList.toggle("open");$("mb").setAttribute("aria-expanded",o)};
{const d=document.querySelector(".b-diff"),q=matchMedia("(max-width:980px)"),f=()=>{if(!d)return;if(q.matches){d.tabIndex=0;d.setAttribute("role","group");d.setAttribute("aria-label","What makes us different")}else{d.removeAttribute("tabindex");d.removeAttribute("role");d.removeAttribute("aria-label")}};f();q.addEventListener("change",f)}

// ---- Booking tabs ----
const IC=['<path d="M2 10 22 2 15 22 11 14Z"/>','<path d="M4 6h16M4 12h10M4 18h16"/>'];
const TN=["Request a Quote","Manage Booking"];
{const t=$("t4"),set=()=>document.documentElement.style.setProperty("--tabh",Math.max(0,t.offsetHeight-1)+"px");addEventListener("resize",set);if(window.ResizeObserver)new ResizeObserver(set).observe(t);requestAnimationFrame(set)}
$("t4").innerHTML=TN.map((n,i)=>`<button role="tab" type="button" aria-selected="${i==0}" data-i="${i}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[i]}</svg>${n}</button>`).join("");
const TK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9a2 2 0 0 0 0 6v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-6V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1Z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/></svg>';
// Manage Booking tab: one slim bar the same height as Request a Quote. The reference field and the gold cell sit on the bottom row; Change, Upgrade and Cancel (what the next page offers) and the email-or-phone link sit above.
const MGOPT=[["Change","M3 7h13M13 4l3 3-3 3M17 13H4M7 10l-3 3 3 3"],["Upgrade","M10 15V4.5M5.5 9 10 4.5 14.5 9M5 17.5h10"],["Cancel","M5.5 5.5l9 9M14.5 5.5l-9 9"]];
{const d=document.createElement("div");d.className="tp x mg";d.id="tp1";d.hidden=true;
 d.innerHTML=`<div class="mgb"><div class="mgo"><ul class="mgops" aria-label="What you can do once your request is open">${MGOPT.map(o=>`<li><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${o[1]}"/></svg>${o[0]}</li>`).join("")}</ul><p class="err" id="lke1" role="alert" hidden></p><a class="btn go mgnr" href="/manage-booking/" data-mg="hs">No Reference ID? Use Your Email or Phone</a></div><form class="lk" data-k="1"><div class="lf"><label for="lk1">Reference ID</label><div class="lfi">${TK}<input id="lk1" placeholder="FFC-XXXXXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24"></div></div><button class="btn mgf" type="submit"><small>Next Step</small>Find My Request</button></form></div>`;
 $("tp0").parentNode.appendChild(d)}
$("t4").onclick=e=>{const b=e.target.closest("button");if(!b)return;[...$("t4").children].forEach(x=>x.setAttribute("aria-selected",x==b));document.querySelectorAll(".tp").forEach((q,i)=>q.hidden=i!=b.dataset.i)};
// ---- Bot checks: quiet and automatic, never a puzzle ----
// Before routes, photos or requests are looked up, or a quote is sent, the page gets a short-lived signed pass from the server (POST /api/guard).
// The server weighs a few signals: is this a normal browser, has anyone used the page, is the hidden field empty and, if you set it up, an invisible
// Cloudflare Turnstile check. A visitor who looks automated just gets a plain message with an email address and phone number. Nobody is asked to
// pick pictures or type distorted text.
const GD={cfg:null,cfgP:null,tok:"",lv:0,exp:0,ev:0,t0:Date.now(),busy:null,badAt:0,badEv:-1};
const GMSG="We couldn't confirm that this request came from a person, so it wasn't processed. Please email quote@flyfirstclass.com or call 212-221-1860 (US local) and we'll help right away.";
["pointerdown","pointermove","keydown","touchstart","wheel","click"].forEach(v=>addEventListener(v,e=>{if(e.isTrusted&&GD.ev<60)GD.ev++},{passive:true,capture:true}));
function gSig(){const n=navigator,u=n.userAgent||"";let h=0;
 try{if(/HeadlessChrome|PhantomJS/i.test(u))h+=2;const mob=/Mobi|Android|iPhone|iPad/.test(u);
  if(/Chrome\//.test(u)&&!/Edg\/|OPR\/|CriOS|FxiOS/.test(u)&&!window.chrome&&!mob)h++;
  if(!(n.languages&&n.languages.length))h++;
  if(!mob&&/Chrome\//.test(u)&&n.plugins&&n.plugins.length===0)h++;
  if(!(screen.width&&screen.height))h++;
  if(window.outerWidth===0&&window.outerHeight===0)h++}catch(e){h++}
 return{wd:n.webdriver===true,ev:GD.ev,h,age:Date.now()-GD.t0}}
function cfToken(site){return new Promise(res=>{let done=false,w=null;const fin=v=>{if(!done){done=true;res(v)}};setTimeout(()=>fin(""),8000);
 const go=()=>{try{const box=document.createElement("div");box.setAttribute("aria-hidden","true");box.style.cssText="position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden";document.body.appendChild(box);
  w=turnstile.render(box,{sitekey:site,callback:t=>fin(t),"error-callback":()=>fin(""),"timeout-callback":()=>fin(""),"unsupported-callback":()=>fin(""),"before-interactive-callback":()=>{fin("!");try{turnstile.remove(w)}catch(e){}}})}catch(e){fin("")}};
 if(window.turnstile)go();else{const sc=document.createElement("script");sc.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";sc.async=true;sc.onload=go;sc.onerror=()=>fin("");document.head.appendChild(sc)}})}
function gHave(need){if(GD.tok&&Date.now()<GD.exp-30000&&GD.lv>=need)return GD.tok;try{const o=JSON.parse(sessionStorage.getItem("ffc-g")||"null");if(o&&o.exp>Date.now()+30000&&o.lv>=need){Object.assign(GD,{tok:o.t,lv:o.lv,exp:o.exp});return GD.tok}}catch(e){}return""}
async function gToken(need,quiet){
 if(quiet)return gHave(need);
 if(GD.cfg===null){GD.cfgP=GD.cfgP||(async()=>{try{const r=await fetch("/api/guard"),j=r.ok&&(r.headers.get("content-type")||"").includes("json")?await r.json():null;GD.cfg=j||{on:false}}catch(e){GD.cfg={on:false}}})();await GD.cfgP}
 if(!GD.cfg.on)return"";
 if(GD.tok&&Date.now()<GD.exp-30000&&GD.lv>=need)return GD.tok;
 try{const o=JSON.parse(sessionStorage.getItem("ffc-g")||"null");if(o&&o.exp>Date.now()+30000&&o.lv>=need){Object.assign(GD,{tok:o.t,lv:o.lv,exp:o.exp});return GD.tok}}catch(e){}
 if(GD.badAt&&Date.now()-GD.badAt<60000&&GD.ev<=GD.badEv)return null;
 if(GD.busy)return GD.busy;
 return GD.busy=(async()=>{try{
  const cf=GD.cfg.site?await cfToken(GD.cfg.site):"";
  const r=await fetch("/api/guard",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cf,s:gSig()})});
  if(r.status==403){GD.badAt=Date.now();GD.badEv=GD.ev;return null}
  if(!r.ok)return"";
  const j=await r.json();if(!j.g)return"";
  GD.tok=j.g;GD.lv=j.lv||0;GD.exp=Date.now()+(j.ttl||1800)*1000;GD.badAt=0;try{sessionStorage.setItem("ffc-g",JSON.stringify({t:GD.tok,lv:GD.lv,exp:GD.exp}))}catch(e){}
  return GD.tok}catch(e){return""}finally{GD.busy=null}})()}
// 0 = a person, 1 = an AI assistant, 2 = a verified AI assistant (read from the current pass; set by the server in guard.php)
function gAgent(){try{return JSON.parse(atob(GD.tok.split(".")[0].replace(/-/g,"+").replace(/_/g,"/"))).a||0}catch(e){return 0}}
// gf() = fetch with the pass. quiet=true (page-load calls such as the home carousel and its photos) never starts a check.
async function gf(u,o,need,quiet,again){o=o||{};let t="";try{t=await gToken(need||0,quiet)}catch(e){}
 if(t===null)return new Response(JSON.stringify({bot:true,error:GMSG}),{status:403,headers:{"Content-Type":"application/json"}});
 const h={...(o.headers||{})};if(t)h["X-FFC-Guard"]=t;
 const r=await fetch(u,{...o,headers:h});
 if(r.status==403&&!again){let j=null;try{j=await r.clone().json()}catch(e){}if(j&&j.stale){GD.tok="";GD.exp=0;try{sessionStorage.removeItem("ffc-g")}catch(e){}return gf(u,o,need,quiet,true)}}
 return r}
// ---- Route data and search ----
function cpl(ref){const r=esc(ref);return`<button type="button" class="cpy" data-copy="${r}" aria-label="Copy reference ID ${r}">${r}</button>`}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}}
document.addEventListener("click",async e=>{const c=e.target.closest(".cpy");if(!c)return;e.preventDefault();
 const ok=await copyText(c.dataset.copy||c.textContent.trim()),st=document.getElementById("cps");
 c.dataset.s=ok?"copied":"fail";if(st){st.textContent="";setTimeout(()=>{st.textContent=ok?"Reference ID "+c.dataset.copy+" copied.":"Could not copy the reference ID."},30)}
 clearTimeout(c._t);c._t=setTimeout(()=>{delete c.dataset.s},1900)});
const esc=x=>String(x).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const AP={SYD:"Sydney",MEL:"Melbourne",SIN:"Singapore",HKG:"Hong Kong",TYO:"Tokyo",DXB:"Dubai",DOH:"Doha",LHR:"London",CDG:"Paris",FRA:"Frankfurt",JFK:"New York",LAX:"Los Angeles"};
const PH={};"LHR London e;LGW London Gatwick e;CDG Paris e;AMS Amsterdam e;FRA Frankfurt e;MUC Munich e;ZRH Zurich e;GVA Geneva e;VIE Vienna e;BRU Brussels e;CPH Copenhagen e;ARN Stockholm e;OSL Oslo e;HEL Helsinki e;DUB Dublin e;MAN Manchester e;EDI Edinburgh e;LIS Lisbon e;OPO Porto e;MAD Madrid e;BCN Barcelona e;FCO Rome e;MXP Milan e;VCE Venice e;ATH Athens e;IST Istanbul e;PRG Prague e;WAW Warsaw e;BUD Budapest e;HAM Hamburg e;BER Berlin e;NCE Nice e;KEF Reykjavik e;DXB Dubai x;DOH Doha x;AUH Abu Dhabi x;RUH Riyadh x;JED Jeddah x;MCT Muscat x;KWI Kuwait City x;BAH Bahrain x;AMM Amman x;TLV Tel Aviv x;JNB Johannesburg f;CPT Cape Town f;NBO Nairobi f;ADD Addis Ababa f;LOS Lagos f;CMN Casablanca f;CAI Cairo f;MRU Mauritius f;ACC Accra f;SIN Singapore a;HKG Hong Kong a;NRT Tokyo Narita a;HND Tokyo Haneda a;TYO Tokyo a;KIX Osaka a;ICN Seoul a;PVG Shanghai a;PEK Beijing a;CAN Guangzhou a;TPE Taipei a;BKK Bangkok a;HKT Phuket a;KUL Kuala Lumpur a;CGK Jakarta a;DPS Bali a;MNL Manila a;SGN Ho Chi Minh City a;HAN Hanoi a;DEL Delhi a;BOM Mumbai a;BLR Bangalore a;MAA Chennai a;CMB Colombo a;MLE Maldives a;SYD Sydney a;MEL Melbourne a;BNE Brisbane a;PER Perth a;ADL Adelaide a;AKL Auckland a;CHC Christchurch a;NAN Fiji a;JFK New York m;EWR Newark m;BOS Boston m;IAD Washington m;PHL Philadelphia m;ATL Atlanta m;MIA Miami m;MCO Orlando m;ORD Chicago m;DFW Dallas m;IAH Houston m;DEN Denver m;PHX Phoenix m;LAS Las Vegas m;SFO San Francisco m;LAX Los Angeles m;SAN San Diego m;SEA Seattle m;HNL Honolulu m;YYZ Toronto m;YUL Montreal m;YVR Vancouver m;YYC Calgary m;MEX Mexico City m;CUN Cancun m;PTY Panama City m;BOG Bogota m;LIM Lima m;GRU Sao Paulo m;GIG Rio de Janeiro m;EZE Buenos Aires m;SCL Santiago m;SJU San Juan m;NAS Nassau m".split(";").forEach(s=>{const a=s.split(" "),c=a[0],r=a.pop();PH[c]=[a.slice(1).join(" "),{e:"europe",a:"apac",m:"americas",x:"me",f:"africa"}[r]]});
const PIC={LHR:"1513635269975-59663e0ac1ad",TYO:"1540959733332-eab4deabeeaf",NRT:"1540959733332-eab4deabeeaf",HND:"1540959733332-eab4deabeeaf",SIN:"1525625293386-3f8f99389edd",CDG:"1502602898657-3e91760cbb34",DXB:"1512453979798-5ea266f8880c",JFK:"1480714378408-67cf0d13bc1b",SYD:"1506973035872-a4ec16b8e8d9",FCO:"1552832230-c0197dd311b5",HKG:"1536599018102-9f803c140fc1"};
const N={...AP};Object.entries(PH).forEach(([k,v])=>{N[k]=N[k]||v[0]});
const AL={SQ:"Singapore Airlines",CX:"Cathay Pacific Airways",QF:"Qantas Airways",EK:"Emirates",QR:"Qatar Airways",BA:"British Airways",AF:"Air France",LH:"Lufthansa Airlines",JL:"Japan Airlines"};
const RT={};"SYD-SIN:SQ,QF;SYD-HKG:CX,QF;SYD-LAX:QF,UA;SYD-DXB:EK,QF;SYD-DOH:QR;SYD-TYO:JL,QF;MEL-SIN:SQ,QF;MEL-HKG:CX;MEL-DXB:EK;MEL-DOH:QR;SIN-LHR:SQ,BA;SIN-FRA:SQ,LH;SIN-CDG:SQ,AF;SIN-HKG:SQ,CX;SIN-TYO:SQ,JL;SIN-DXB:SQ,EK;SIN-JFK:SQ;SIN-LAX:SQ;HKG-LHR:CX,BA;HKG-JFK:CX;HKG-LAX:CX;HKG-TYO:CX,JL;HKG-CDG:CX,AF;HKG-FRA:CX,LH;HKG-DXB:CX,EK;HKG-DOH:CX,QR;DXB-LHR:EK,BA;DXB-CDG:EK,AF;DXB-FRA:EK,LH;DXB-JFK:EK;DXB-LAX:EK;DXB-TYO:EK;DOH-LHR:QR,BA;DOH-CDG:QR,AF;DOH-FRA:QR,LH;DOH-JFK:QR;DOH-LAX:QR;LHR-JFK:BA,AA;LHR-LAX:BA,UA;LHR-TYO:BA,JL;LHR-CDG:BA,AF;LHR-FRA:BA,LH;CDG-JFK:AF,UA;CDG-LAX:AF;CDG-TYO:AF,JL;FRA-JFK:LH,UA;FRA-LAX:LH;FRA-TYO:LH,JL;JFK-LAX:AA,UA;JFK-TYO:JL,UA;LAX-TYO:JL,UA".split(";").forEach(x=>{const[q,a]=x.split(":"),[o,d]=q.split("-");(RT[o]=RT[o]||{})[d]=a.split(",");(RT[d]=RT[d]||{})[o]=a.split(",")});
const FIRSTAL=new Set(["SQ","EK","CX","QF","BA","LH","JL"]);
// Sample fallback, used when /api/routes is not available. Same shape as the live API:
// [{iata,city,stops,cabins:[{c:"First"|"Business",a:["Airline",...]}]}]
function sample(o,d){return Object.keys(AP).filter(k=>k!=o&&(!d||k==d)).map(k=>{const a=(RT[o]||{})[k],c=(a||["EK","QR","SQ"]).filter(x=>AL[x]),f=c.filter(x=>FIRSTAL.has(x)).map(x=>AL[x]);return c.length?{iata:k,city:AP[k],stops:a?0:1,cabins:[...(f.length?[{c:"First",a:f}]:[]),{c:"Business",a:c.map(x=>AL[x])}]}:null}).filter(Boolean)}
// Polls /api/routes: documented routes arrive instantly from the server cache, new ones fill in as they are fetched.
// cur() says whether this search is still the one on screen; once the visitor starts another, the old polling loop stops at once.
async function getRoutes(o,d,cb,cur){let r=null;const OLD={live:true,list:[],pending:0,error:"",stale:true};
 try{for(let i=0;i<80;i++){if(cur&&!cur())return OLD;const x=await gf("/api/routes?origin="+o+(d?"&dest="+d:""));if(cur&&!cur())return OLD;if(x.status==403){const jb=await x.json().catch(()=>({}));if(jb.bot)return{live:true,list:[],pending:0,error:jb.error||GMSG,bot:true}}if(!x.ok)break;const j=await x.json();if(cur&&!cur())return OLD;
   r={live:true,list:(j.routes||[]).flatMap(x=>x.options||[x]),pending:j.pending||0,error:j.error||"",rtw:!!j.rtw};
   if(!r.pending)break;if(cb)cb(r);if(i<79)await new Promise(t=>setTimeout(t,3000))}}catch(e){}
 if(r&&r.pending&&r.list.length)return{...r,pending:0,error:"Live checks incomplete"};
 if(r&&r.pending)r=null;
 if(r&&(r.list.length||!r.error))return r;
 return{live:false,list:sample(o,d),pending:0,error:"Live routes temporarily unavailable"}}
const cd=v=>{v=(v||"").trim();const m=v.match(/\(([A-Za-z]{3})\)/)||v.match(/^([A-Za-z]{3})$/);if(m)return m[1].toUpperCase();const n=v.toLowerCase();return Object.keys(N).find(k=>N[k].toLowerCase()==n)};
const nm=c=>(N[c]||c)+" ("+c+")";
// "Direct", "1 stop" or "1 stop via Doha (DOH)" (the server adds the stop cities once it has them; routes saved earlier fill in at the next daily refresh)
const stpP=(n,v)=>(n?(n==1?"1 stop":n+" stops"):"Direct")+(n&&v&&v.length?" via "+v.join(" or "):"");
const stp=x=>esc(stpP(x.stops,x.via));
// The stops of a route the visitor chose, as kept in the quote request: {n, via:[up to 3 stop lists]}.
const stX=(n,v)=>typeof n=="number"&&n>=0&&n<=9?{n,via:(n&&Array.isArray(v)?v:[]).map(String).filter(Boolean).slice(0,3)}:null;
const stS=s=>s?stpP(s.n,s.via):"";
const stD=x=>typeof x.stops=="number"?` data-stops="${x.stops}" data-via="${esc((x.via||[]).slice(0,3).join("|"))}"`:"";
const stFD=d=>d.stops===undefined||d.stops===""?null:stX(+d.stops,(d.via||"").split("|"));
// Stops stay hidden until the visitor asks for them; a direct route has nothing to hide, so it just says "Direct".
const stx=x=>!x.stops?`<span class="sx dr">Direct</span>`:`<button type="button" class="mo stb" aria-expanded="false">Show Stops</button><span class="sx" hidden>${stp(x)}</span>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".stb");if(!b)return;const x=b.parentNode.querySelector(".sx"),o=x.hidden;x.hidden=!o;b.setAttribute("aria-expanded",String(o));b.textContent=o?"Hide Stops":"Show Stops"});
// ---- Airport fields and multi-city rows (shared by the booking block, Listings and the request editor) ----
function ac(inp){
 const w=document.createElement("div"),ul=document.createElement("ul");w.className="dd";ul.className="dl ac";ul.setAttribute("role","listbox");ul.hidden=true;
 inp.parentNode.insertBefore(w,inp);w.append(inp,ul);inp.setAttribute("role","combobox");inp.setAttribute("aria-autocomplete","list");inp.setAttribute("aria-expanded","false");
 ul.id=inp.id+"-options";inp.setAttribute("aria-controls",ul.id);
 let items=[],cur=-1,tm,sq=0;
 const draw=()=>{ul.innerHTML=items.map((x,i)=>`<li role="option" id="${ul.id}-${i}" data-i="${i}" aria-selected="${i==cur}" class="${i==cur?"on":""}"><i class="nm">${esc(x.name)}</i><span>${esc(x.iata)}</span></li>`).join("");ul.hidden=!items.length;inp.setAttribute("aria-expanded",!!items.length);const active=ul.children[cur];
  if(active){inp.setAttribute("aria-activedescendant",active.id);active.scrollIntoView({block:"nearest",behavior:"instant"})}else inp.removeAttribute("aria-activedescendant");
  if(items.length)ul.querySelectorAll(".nm").forEach(n=>n.classList.toggle("cut",n.scrollWidth>n.clientWidth+1))};
 const pick=i=>{const x=items[i];if(!x)return;N[x.iata]=x.name;inp.value=x.name+" ("+x.iata+")";close();inp.dispatchEvent(new Event("change",{bubbles:true}))};
 const local=q=>{q=q.toLowerCase();return Object.keys(N).filter(k=>k.toLowerCase()==q||N[k].toLowerCase().startsWith(q)).slice(0,8).map(k=>({iata:k,name:N[k]}))};
 const close=()=>{clearTimeout(tm);sq++;cur=-1;items=[];draw()};
 inp.addEventListener("input",()=>{const q=inp.value.trim();close();if(q.length<2||/\(/.test(q))return;
  items=local(q);draw();const my=sq;
  tm=setTimeout(async()=>{try{const r=await fetch("/api/places?q="+encodeURIComponent(q));if(!r.ok||my!=sq)return;const j=await r.json();if(my!=sq)return;const seen=new Set(items.map(x=>x.iata));j.forEach(x=>{N[x.iata]=x.name;if(!seen.has(x.iata))items.push(x)});items=items.slice(0,8);draw()}catch(e){}},200)});
 inp.addEventListener("keydown",e=>{if(e.key=="Escape")close();if(ul.hidden)return;if(e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();cur=e.key=="ArrowDown"?(cur+1)%items.length:(cur<=0?items.length-1:cur-1);draw()}else if(e.key=="Enter"&&cur>=0){e.preventDefault();pick(cur)}});
 ul.addEventListener("mousedown",e=>e.preventDefault());
 ul.addEventListener("click",e=>{const li=e.target.closest("li");if(li)pick(+li.dataset.i)});
 inp.addEventListener("blur",()=>{close();const c=okPlace(inp.value,inp.id=="la"||inp.id=="lb");if(c)inp.value=N[c]+" ("+c+")"})}
// Keep unrecognized text visible for correction at submit.
function okPlace(v,known){v=(v||"").trim();let m=v.match(/^(.*\S)\s*\(([A-Za-z]{3})\)$/);if(m){const c=m[2].toUpperCase();if(!N[c]){if(known)return "";N[c]=m[1]}return c}
 if(/^[A-Za-z]{3}$/.test(v)&&N[v.toUpperCase()])return v.toUpperCase();const l=v.toLowerCase();return v?Object.keys(N).find(k=>N[k].toLowerCase()==l)||"":""}
// Extra destination boxes (Destination 2 to 5): used by the booking form and by the request editor.
let DXU=0;
function DL(host,add,cnt,cls){const rows=()=>[...host.querySelectorAll(".mcx1")];
 const upd=()=>{rows().forEach((r,i)=>{r.querySelector("label").textContent="Destination "+(i+2);r.querySelector(".mcr").setAttribute("aria-label","Remove destination "+(i+2))});add.hidden=rows().length>=4;cnt.textContent=(rows().length+1)+" of 5 destinations"};
 const put=v=>{const id="dx"+(++DXU),d=document.createElement("div");d.className="mcx1 "+(cls||"c mc1");d.innerHTML=`<label for="${id}"></label><input id="${id}" placeholder="City or airport" autocomplete="off"><button type="button" class="btn sm o mcr">Remove</button>`;host.append(d);const i=d.querySelector("input");ac(i);if(v)i.value=v;upd();return i};
 add.onclick=()=>{if(rows().length<4)put("").focus()};
 host.addEventListener("click",e=>{const b=e.target.closest(".mcr");if(b){b.closest(".mcx1").remove();upd()}});
 return{put,rows,upd,n:()=>rows().length,get:()=>rows().map(r=>r.querySelector("input")).filter(i=>i.value.trim()),clear:()=>{rows().forEach(r=>r.remove());upd()}}}
// ---- Dropdown wiring ----
if(document.getElementById("bf"))$("cb").value="Business class";   // the booking block opens on Business class
["fa","fb","la","lb"].forEach(i=>{if(document.getElementById(i))ac($(i))});   // airport boxes: the booking block and the Listings search
const MC=document.getElementById("mcl")?DL($("mcl"),$("mca"),$("mcn")):null;   // the booking block (home and airline pages)
// ---- Date calendar (departure and return, with flexible windows) ----
const DT={dep:"",dep2:"",ret:"",ret2:""};let CP=0,CK=null,CMo=new Date();CMo.setDate(1);
// ---- Date helpers ----
const pad=n=>String(n).padStart(2,"0"),isoD=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),TODAY=isoD(new Date());
const dfm=(d,y)=>new Date(d+"T00:00").toLocaleDateString("en-GB",y?{day:"numeric",month:"short",year:"numeric"}:{day:"numeric",month:"short"});
const drl=(a,b,y)=>b&&b!=a?dfm(a,y)+" to "+dfm(b,y):dfm(a,y);
// ---- Date calendar: drawing and wiring ----
function sync(){if(window.gcClear)gcClear();if(DT.dep&&DT.ret&&DT.ret<=(DT.dep2||DT.dep)){DT.ret="";DT.ret2=""}   // a return can never be on or before the departure
 const one=$("ty").value=="One way",rt=$("ty").value=="Round-trip",f=$("fx").checked;if(!rt||(DT.dep&&DT.ret))$("de").hidden=true;
 $("ddl").textContent=f?"Departure window":"Departing on";$("rdl").textContent=f?"Return window":"Returning on";
 $("ddb").textContent=DT.dep?drl(DT.dep,DT.dep2):"Select a date";$("ddb").classList.toggle("e",!DT.dep);
 $("rdb").textContent=one?"No return":DT.ret?drl(DT.ret,DT.ret2):(rt?"Select a return date":"Add a return (optional)");$("rdb").classList.toggle("e",one||!DT.ret)}
let LKT=0,LASTP="",ANI=false;
let calOpener;
function dayAfter(d,n){const date=new Date(d+"T00:00");date.setDate(date.getDate()+n);return isoD(date)}
function drawCal(target,nav){const f=$("fx").checked,hi=DT.dep2||DT.dep,min=CP==1?(CK=="ret"?DT.ret:hi||TODAY):TODAY,strict=CP==1&&CK!="ret"&&!!hi,one=$("ty").value=="One way",rt=$("ty").value=="Round-trip";
 const msg=CP==0?(f?(CK?"Now pick the last day you could leave":"Select your departure window: the first and last day you could leave"):"Select your departure date"):(f?(CK?"Now pick the last day you could return":rt?"Select your return window":"Select your return window, or skip the return"):(rt?"Select your return date":"Select your return date, or skip the return"));
 const first=strict?dayAfter(min,1):min,want=target||(CP?DT.ret:DT.dep)||first;
 if(isoD(new Date(CMo.getFullYear(),CMo.getMonth()+(innerWidth<=800?1:2),1))<=first)CMo=new Date(first.slice(0,7)+"-01T00:00");
 $("dr").dataset.ph=CP;
 const A=DT.dep,Z=DT.ret2||DT.ret||DT.dep2,band=!!(A&&Z&&Z>A);   // the pill runs from the departure through to the last date chosen
 const month=k=>{const m=new Date(CMo.getFullYear(),CMo.getMonth()+k,1),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),lead=(m.getDay()+6)%7,narrow=window.innerWidth<=800;
  let h=`<div class="cn">${k==0?'<button type="button" data-cm="-1" aria-label="Previous month">&lsaquo;</button>':"<span></span>"}<b>${m.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</b>${(k==1||narrow)?'<button type="button" data-cm="1" aria-label="Next month">&rsaquo;</button>':"<span></span>"}</div><div class="cdg">`+["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("")+"<i></i>".repeat(lead);
  for(let d=1;d<=n;d++){const i=m.getFullYear()+"-"+pad(m.getMonth()+1)+"-"+pad(d),sel=[DT.dep,DT.dep2,DT.ret,DT.ret2].includes(i),dis=strict?i<=min:i<min,wd=(lead+d-1)%7,first=wd==0||d==1,last=wd==6||d==n;
   let c=sel?"sel"+(ANI&&i==LASTP?" pop":""):"";
   if(band&&i>=A&&i<=Z){if(i==A){if(!last)c+=" rs"}else if(i==Z){if(!first)c+=" re"}else c+=" rm"+(first?" rl":"")+(last?" rr":"")}
   h+=`<button type="button" data-d="${i}" tabindex="-1" aria-pressed="${sel}" aria-describedby="calmsg" class="${c.trim()}"${band&&i>=A&&i<=Z?` style="--k:${Math.min(24,Math.round((new Date(i+"T00:00")-new Date(A+"T00:00"))/864e5))}"`:""}${dis?" disabled":""} aria-label="${new Date(i+"T00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}">${d}</button>`}
  return h+"<i></i>".repeat(Math.max(0,42-lead-n))+"</div>"};   // always six rows, so the box never changes height between months
 $("cal").classList.remove("pvon");$("cal").classList.toggle("an",ANI);ANI=false;
 $("calmsg").textContent=CMo.toLocaleDateString("en-GB",{month:"long",year:"numeric"})+". "+msg;
 $("calbody").innerHTML=`<div class="cm"><div>${month(0)}</div><div class="m2">${month(1)}</div></div><div class="cf2"><p>${DT.dep?"Depart: "+drl(DT.dep,DT.dep2,1):"Depart: not set"}${one?" &middot; No return":DT.ret?" &middot; Return: "+drl(DT.ret,DT.ret2,1):""}${CK?" &middot; Now pick the last day":""}</p><div>${CP==1&&!rt?'<button type="button" class="btn o sm" id="cskip">Skip Return</button> ':""}<button type="button" class="btn sm" id="cdone">Done</button></div></div>`;
 const cal=$("cal"),days=[...cal.querySelectorAll("[data-d]:enabled")].filter(b=>b.offsetWidth),day=days.find(b=>b.dataset.d==want)||days[0];
 if(!day)return;
 day.tabIndex=0;
 const prev=cal.querySelector('[data-cm="-1"]');prev.disabled=isoD(CMo).slice(0,7)<=first.slice(0,7);
 const focus=nav&&!(nav=="-1"&&prev.disabled)?cal.querySelector('[data-cm="'+nav+'"]'):day;
 cal.scrollIntoView({block:"center",behavior:"instant"});focus.focus({preventScroll:true});focus.scrollIntoView({block:"nearest",behavior:"instant"})}
function openCal(ph,trigger){pxClose();
 if(calOpener)calOpener.setAttribute("aria-expanded","false");
 calOpener=trigger||(ph?$("rdb"):$("ddb"));calOpener.setAttribute("aria-expanded","true");CP=ph==1&&DT.dep?1:0;CK=null;const ref=CP==1?(DT.ret||DT.dep):DT.dep;CMo=ref?new Date(ref+"T00:00"):new Date();CMo.setDate(1);$("cal").hidden=false;drawCal()}
function closeCal(restore){$("cal").hidden=true;calOpener.setAttribute("aria-expanded","false");if(restore)calOpener.focus();CK=null;if(DT.ret&&$("ty").value=="One way"){$("ty").value="Round-trip"}ty()}
function lockCal(ms){LKT=Date.now()+ms;const c=$("cal");c.classList.add("clk");clearTimeout(lockCal.t);lockCal.t=setTimeout(()=>{c.classList.remove("clk");setTimeout(()=>{const h=c.querySelector("button[data-d]:hover");if(h)pvShow(h)},80)},ms)}
// Hover preview: the dates between the departure and the date under the pointer (or between it and the return) light up before the click.
const pvR=d=>{const hi=DT.dep2||DT.dep;
 if(CP==1){const lo=CK=="ret"?DT.ret:hi;return lo&&d>lo?[lo,d]:null}
 if(CK=="dep")return d>DT.dep?[DT.dep,d]:null;
 return DT.ret&&d<DT.ret?[d,DT.ret]:null};
function pvClear(){const c=$("cal");c.classList.remove("pvon");c.querySelectorAll(".pm,.ps,.pe,.pl,.pr,.pvt").forEach(x=>x.classList.remove("pm","ps","pe","pl","pr","pvt"))}
function pvShow(b){pvClear();if(!b||b.disabled||$("cal").classList.contains("clk"))return;const d=b.dataset.d,r=pvR(d);if(!r)return;
 const c=$("cal");c.classList.add("pvon");b.classList.add("pvt");
 c.querySelectorAll(".cdg").forEach(g=>{const L=[...g.querySelectorAll("button[data-d]")];L.forEach((x,k)=>{const i=x.dataset.d;if(i<r[0]||i>r[1])return;
  const wd=(new Date(i+"T00:00").getDay()+6)%7,first=wd==0||k==0,last=wd==6||k==L.length-1;
  if(i==r[0]){if(!last)x.classList.add("ps")}else if(i==r[1]){if(!first)x.classList.add("pe")}else x.classList.add("pm",...(first?["pl"]:[]),...(last?["pr"]:[]))})})}
$("cal").addEventListener("mouseover",e=>pvShow(e.target.closest&&e.target.closest("button[data-d]")));
$("cal").addEventListener("mouseout",e=>{const t=e.relatedTarget;if(!t||!t.closest||!t.closest("button[data-d]"))pvClear()});
$("cal").addEventListener("focusin",e=>pvShow(e.target.closest&&e.target.closest("button[data-d]")));
// Picking a date: a short pause follows so a double-click or a slip cannot set a second date. The last date picked stays the active one (the next click adjusts it) until the other box is chosen; the other one is only offered next when it is still empty.
function pickD(d){const f=$("fx").checked,hi=DT.dep2||DT.dep;
 if(Date.now()<LKT)return;
 if(CP==0){
  if(f&&CK=="dep"&&d>=DT.dep){DT.dep2=d;CK=null;if(DT.ret&&DT.ret<=d){DT.ret="";DT.ret2=""}if(!DT.ret)CP=1}
  else{DT.dep=d;DT.dep2="";if(DT.ret&&DT.ret<=d){DT.ret="";DT.ret2=""}if(f)CK="dep";else if(!DT.ret)CP=1}}
 else{
  if(f&&CK=="ret"&&d>=DT.ret){DT.ret2=d;CK=null}
  else{if(d<=hi)return;DT.ret=d;DT.ret2="";if(f)CK="ret"}
  if($("ty").value=="One way"){$("ty").value="Round-trip";ty()}}
 LASTP=d;ANI=true;lockCal(320);sync();drawCal()}
$("cal").onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.cm){CMo=new Date(CMo.getFullYear(),CMo.getMonth()+ +b.dataset.cm,1);drawCal(null,b.dataset.cm)}
 else if(b.dataset.d)pickD(b.dataset.d);
 else if(b.id=="cskip"){DT.ret="";DT.ret2="";closeCal(true)}
 else if(b.id=="cdone")closeCal(true)};
$("ddb").closest(".c").onclick=()=>openCal(0);$("rdb").closest(".c").onclick=()=>openCal(1);
$("fx").addEventListener("change",()=>{if($("fx").checked){Object.assign(DT,{dep:"",dep2:"",ret:"",ret2:""});sync();openCal(0,$("fx"))}else{DT.dep2="";DT.ret2="";sync();if(!$("cal").hidden)drawCal()}});
document.addEventListener("click",e=>{if($("cal").hidden)return;if(!e.composedPath().includes($("dr")))closeCal()});
document.addEventListener("focusin",e=>{if(!$("cal").hidden&&!$("cal").contains(e.target))closeCal()});
$("cal").addEventListener("keydown",e=>{
 if(e.key=="Escape"){e.preventDefault();closeCal(true);return}
 const d=e.target.dataset.d,step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!d||!step)return;
 e.preventDefault();const next=dayAfter(d,step),b=$("cal").querySelector('[data-d="'+next+'"]');
 if(b&&b.disabled)return;
 if(b&&b.offsetWidth){e.target.tabIndex=-1;b.tabIndex=0;b.focus();return}
 if(step<0&&$("cal").querySelector('[data-cm="-1"]').disabled)return;
 CMo=new Date(next.slice(0,7)+"-01T00:00");drawCal(next)});
matchMedia("(max-width:800px)").addEventListener("change",()=>{if(!$("cal").hidden)drawCal()});
// ---- Passenger count helpers ----
const PXMAX=9,PX={a:1,k:0};
const paxText=(a,k)=>a+(a==1?" adult":" adults")+(k?", "+k+(k==1?" child":" children"):"");
const PXBIG="Up to 9 travellers per booking. For a larger group, mention it in your message and your advisor will arrange it.";
// ---- Passengers panel (adults and children): + / - buttons, or type the number ----
function pxNote(t){$("pxn").textContent=t||""}
function pxDraw(typing){
 if(typing!="a")$("pxa").value=PX.a;if(typing!="k")$("pxk").value=PX.k;
 const t=paxText(PX.a,PX.k),tot=PX.a+PX.k,q=x=>$("pxp").querySelector('[data-s="'+x+'"]');
 $("pxt").textContent=t;$("pxb").setAttribute("aria-label","Passengers: "+t);$("pxs").textContent=t;
 q("a-1").disabled=PX.a<=1;q("k-1").disabled=PX.k<=0;q("a+1").disabled=q("k+1").disabled=tot>=PXMAX}
function setPx(a,k){PX.a=Math.max(1,Math.min(PXMAX,+a||1));PX.k=Math.max(0,Math.min(PXMAX-PX.a,+k||0));pxDraw()}
function pxStep(w,d){
 if(d>0&&PX.a+PX.k>=PXMAX){pxNote(PXBIG);return}
 const v=PX[w]+d;if(v<(w=="a"?1:0))return;
 PX[w]=v;pxNote("");pxDraw()}
function pxOpen(){if(!$("cal").hidden)closeCal();$("pxp").hidden=false;$("pxb").setAttribute("aria-expanded","true");pxNote("");pxDraw();$("pxp").focus()}
function pxClose(f){if($("pxp").hidden)return;$("pxp").hidden=true;$("pxb").setAttribute("aria-expanded","false");pxNote("");pxDraw();if(f)$("pxb").focus()}
$("pxb").onclick=()=>$("pxp").hidden?pxOpen():pxClose();
$("pxp").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.id=="pxd")pxClose(true);else if(b.dataset.s)pxStep(b.dataset.s[0],+b.dataset.s.slice(1))};
["a","k"].forEach(w=>{const el=$(w=="a"?"pxa":"pxk");
 el.addEventListener("input",()=>{
  const raw=el.value.replace(/\D/g,"").slice(0,2);el.value=raw;
  if(raw===""){pxNote("");return}                                  // cleared while typing: the count is set when a number is entered
  let v=+raw;const max=PXMAX-(w=="a"?PX.k:PX.a);
  if(w=="a"&&v<1){pxNote("At least one adult is needed to travel.");return}
  if(v>max){v=max;el.value=v;pxNote(PXBIG)}else pxNote("");
  PX[w]=v;pxDraw(w)});
 el.addEventListener("blur",()=>pxDraw());                          // an empty or invalid box goes back to the last valid number
 el.addEventListener("focus",()=>el.select());
 el.addEventListener("keydown",e=>{
  if(e.key=="ArrowUp"||e.key=="ArrowDown"){e.preventDefault();pxStep(w,e.key=="ArrowUp"?1:-1)}
  else if(e.key=="Enter"){e.preventDefault();pxDraw();pxClose(true)}})});   // Enter must not submit the booking form
document.addEventListener("click",e=>{if($("pxp").hidden)return;const p=e.composedPath();if(!p.includes($("pxp"))&&!p.includes($("pxb")))pxClose()});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("pxp").hidden)pxClose(true)});
pxDraw();
function ty(){const v=$("ty").value,mc=v=="Multi-city";window.spSync&&spSync();$("mcx").hidden=!mc;$("fbl").textContent=mc?"Destination 1":"Going to";if(mc&&!MC.n())MC.put("");if(v=="One way"){DT.ret="";DT.ret2=""}sync()}
$("ty").onchange=ty;
// ---- Booking request and receipt ----
let BK=null;try{BK=JSON.parse(sessionStorage.getItem("ffc-bk")||"null")}catch(e){}
function setBK(b){BK=b;try{sessionStorage.setItem("ffc-bk",JSON.stringify(b))}catch(e){}rc()}
function bkMake(f,t,cab,via,stops,sp){ACTREF=null;ACTKIND="";setBK({from:f,to:t,via:via||[],...(stops?{stops}:{}),...(sp?{sp}:{}),cabin:cab||$("cb").value,trip:$("ty").value,pax:paxText(PX.a,PX.k),a:PX.a,k:PX.k,dep:DT.dep,dep2:DT.dep2,ret:$("ty").value=="One way"?"":DT.ret,ret2:$("ty").value=="One way"?"":DT.ret2,flex:$("fx").checked,ref:mkRef(),at:new Date().toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"})})}
function book(f,t,cab,via,stops,sp){bkMake(f,t,cab,via,stops,sp);goTo("contact")}   // fallback for a booking block without contact boxes
function rc(){try{phSync()}catch(e){}const E=document.getElementById("rc");if(!E)return;if(!BK){E.hidden=true;return}
 const it=(k,v,c)=>`<div${c?` class="${c}"`:""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
 E.hidden=false;E.innerHTML=`<div class="tt"><span>Your trip</span>${ACTREF||REQ&&REQ.ref==BK.ref?"<span>Ref "+cpl(BK.ref)+"</span>":""}</div><h3>${[BK.from,BK.to,...(BK.via||[])].map(esc).join(' <span class="ar">&rarr;</span> ')}</h3><dl class="td">`+it("Cabin",BK.cabin)+it("Trip type",BK.trip)+(BK.stops?it("Stops",stS(BK.stops),"cs"):"")+it("Passengers",BK.pax)+it(BK.flex&&BK.dep2?"Departure window":"Departing",BK.dep?drl(BK.dep,BK.dep2,1):"To be confirmed")+((BK.trip=="Round-trip"||BK.trip=="Return"||BK.ret)?it(BK.flex&&BK.ret2?"Return window":"Returning",BK.ret?drl(BK.ret,BK.ret2,1):"To be confirmed"):"")+it("Flexible dates",BK.flex?"Yes":"No")+`</dl><div class="tf"><span>Fares are quoted by your advisor.</span><span><a href="/" id="rce">Edit</a> &middot; <button type="button" id="rcx">Clear</button></span></div>`}
if(document.getElementById("rc"))$("rc").onclick=e=>{const t=e.target;if(t.id=="rcx")setBK(null);if(t.id=="rce"&&BK){const sub=lastGet();
  if(ACTREF||(sub&&sub.ref==BK.ref)){e.preventDefault();mgGo(true);return}   // a request that was already sent is changed on the Manage Booking page; only an unsent trip goes back to the booking form
  if(typeof restoreBK=="function")restoreBK();else try{sessionStorage.setItem("ffc-restore","1")}catch(e){}}};   // the booking block is on the home page: from another page the link loads Home, which fills the boxes from the saved trip
// "See available routes" opens the Routes page for the route in the boxes above (just the departure city when no destination is chosen yet).
const SRM="Choose a departure city to see available routes.";
const DRM="Choose a destination from the list or clear it to search anywhere.";
function routeInputs(a,b,E){const o=okPlace(a.value,true),d=okPlace(b.value,true);
 if(!o||(!d&&b.value.trim())){E.textContent=o?DRM:SRM;E.hidden=false;(o?b:a).focus();return}
 return{o,d}}
function seeRoutes(){const E=$("de"),r=routeInputs($("fa"),$("fb"),E);if(!r)return;
 E.hidden=true;goRoute(r.o,N[r.o],r.d,N[r.d]||"")}
if(document.getElementById("bf")){$("sr").onclick=seeRoutes;for(const i of ["fa","fb"])$(i).addEventListener("input",()=>{const E=$("de");if([SRM,DRM].includes(E.textContent))E.hidden=true})}
if(document.getElementById("bf")){$("swp").onclick=()=>{const t=$("fa").value;$("fa").value=$("fb").value;$("fb").value=t};}
// ---- Stops on the booking page ----
// A route with stops is not sent straight to the request page: the visitor comes back to the booking page to confirm the details, and when the route has several stop options
// (for example "Doha (DOH)" or "Dubai (DXB)") a small picker under the swap arrows lets them choose the stop they want.
function bkNote(text){
 const m=$("bm"),old=m.dataset.note;
 if(text===old)return;
 const extra=old&&m.value.startsWith(old)?m.value.slice(old.length).trim():m.value.trim();
 m.value=[text,extra].filter(Boolean).join("\n");m.dataset.note=text;m.parentNode.hidden=!m.value}
var SP=null;   // {o,d,n,via:[stop lists],pick}: the stops of the route chosen for the pair now in the boxes
const spOpts=()=>SP&&SP.n>=1&&SP.via.length>1&&$("ty").value!="Multi-city"?SP.via:[];
const spStops=()=>{const o=cd($("fa").value),d=cd($("fb").value);return SP&&SP.o==o&&SP.d==d&&$("ty").value!="Multi-city"?stX(SP.n,SP.pick?[SP.pick]:SP.via):null};   // pick: null = not chosen yet, "" = no preference, otherwise the chosen stop
function spOpen(v){$("stp2").hidden=!v;$("stn").setAttribute("aria-expanded",String(v));if(v){const o=$("stp2").querySelector('.sto[aria-checked="true"]')||$("stp2").querySelector(".sto");if(o)o.focus()}}
function spNote(){const E=$("sn");if(!SP||$("ty").value=="Multi-city"){E.hidden=true;return}
 const k=SP.n==1?"1 stop":SP.n+" stops",m=spOpts().length&&SP.pick===null;
 E.textContent="Route selected: "+nm(SP.o)+" to "+nm(SP.d)+", "+(m?k+". Choose your stop under the arrows, check your details, then press Request a Free Quote.":stpP(SP.n,SP.pick?[SP.pick]:SP.via)+". Check your details, then press Request a Free Quote.");E.hidden=false}
function spRender(){const w=$("stw"),o=spOpts();w.hidden=!o.length;
 if(!SP||$("ty").value=="Multi-city")$("sn").hidden=true;else if(SP.note)spNote();
 if(!o.length){$("stp2").hidden=true;$("stn").setAttribute("aria-expanded","false");return}
 $("stt").textContent=SP.pick?"Via "+SP.pick:SP.pick===""?"Any of These Stops":"Choose Your Stop";
 const k=SP.n==1?"1 stop":SP.n+" stops";
 $("stp2").innerHTML=`<h4>Choose your stop</h4><p>This route has ${o.length} options for its ${SP.n==1?"stop":"stops"}.</p><div role="radiogroup" aria-label="Stop options">`+o.map(v=>`<button type="button" class="sto" role="radio" aria-checked="${SP.pick===v}" data-v="${esc(v)}"><span>${esc(v)}<small>${k}</small></span></button>`).join("")+`<button type="button" class="sto" role="radio" aria-checked="${SP.pick===""}" data-v=""><span>No Preference<small>Your advisor chooses from these options</small></span></button></div>`}
function spSync(){if(SP&&(cd($("fa").value)!=SP.o||cd($("fb").value)!=SP.d||SP.cab&&$("cb").value!=SP.cab)){if(SP.air)bkNote("");SP=null;$("sn").hidden=true}spRender()}
function pickRoute(f,t,cab,st,air){if(!here("home")){fillLater({k:"pick",a:[f,t,cab,st,air]});return}ACTREF=null;ACTKIND="";
 if($("ty").value=="Multi-city"){$("ty").value="Round-trip";ty()}
 $("fa").value=f;$("fb").value=t;if(cab&&[...$("cb").options].some(o=>o.value==cab))$("cb").value=cab;
 bkNote(air?"Preferred airline(s): "+air:"");
 SP=st?{o:cd(f),d:cd(t),n:st.n,via:st.via,pick:st.via.length==1?st.via[0]:null,note:1,air,cab}:null;
 $("t4").children[0].click();spRender();$("de").hidden=true;
 if(curRoute()!="home")goTo("home");
 setTimeout(()=>{$("bk").scrollIntoView();if(spOpts().length)spOpen(true);else{const b=$("bf").querySelector(".fare");b&&b.focus({preventScroll:true})}},120)}
$("stn").onclick=()=>spOpen($("stp2").hidden);
$("stp2").onclick=e=>{const b=e.target.closest(".sto");if(!b||!SP)return;SP.pick=b.dataset.v;spRender();spOpen(false);$("stn").focus()};
$("stp2").onkeydown=e=>{const L=[...$("stp2").querySelectorAll(".sto")],i=L.indexOf(document.activeElement);
 if(e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();L[(i+(e.key=="ArrowDown"?1:-1)+L.length)%L.length].focus()}
 else if(e.key=="Escape"){e.preventDefault();spOpen(false);$("stn").focus()}};
document.addEventListener("click",e=>{if(!$("stp2").hidden&&!$("stw").contains(e.target))spOpen(false)});
["fa","fb"].forEach(i=>["input","change"].forEach(v=>$(i).addEventListener(v,spSync)));$("swp").addEventListener("click",spSync);$("ty").addEventListener("change",spSync);$("cb").addEventListener("change",spSync);
// ---- Fill the booking block from the saved trip ("Change" on the trip summary) ----
function restoreBK(){if(!BK)return;
  $("t4").children[0].click();$("fa").value=BK.from;$("fb").value=BK.to;MC.clear();Object.assign(DT,{dep:BK.dep||"",dep2:BK.dep2||"",ret:BK.ret||"",ret2:BK.ret2||""});$("fx").checked=BK.flex;$("ty").value=BK.trip=="Return"?"Round-trip":BK.trip;if(BK.a)setPx(BK.a,BK.k||0);if([...$("cb").options].some(o=>o.value==BK.cabin))$("cb").value=BK.cabin;ty();if(BK.trip=="Multi-city"){MC.clear();(BK.via||[]).forEach(x=>MC.put(x));if(!MC.n())MC.put("")}SP=BK.sp?{o:cd(BK.from),d:cd(BK.to),n:BK.sp.n,via:BK.sp.via,pick:BK.sp.pick==null?null:BK.sp.pick}:null;$("sn").hidden=true;spRender();setTimeout(()=>$("bk").scrollIntoView(),80)}
// ---- Request-a-quote checks: every box must be filled; the first one that is not gets the guided callout ----
const GCI={pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'};
function gcClear(){document.querySelectorAll(".gc").forEach(e=>e.remove());document.querySelectorAll(".gh").forEach(e=>e.classList.remove("gh"));document.querySelectorAll("[data-gcd]").forEach(e=>{if(e.dataset.gcd)e.setAttribute("aria-describedby",e.dataset.gcd);else e.removeAttribute("aria-describedby");e.removeAttribute("aria-invalid");delete e.dataset.gcd})}
function gcShow(L){gcClear();if(!L.length)return;gcAt=Date.now();const a=L[0],cell=a.el.closest(".c")||a.el.parentNode,n=L.length,c=document.createElement("div");
 cell.classList.add("gh");c.className="gc";c.id="gct";c.setAttribute("role","alert");
 c.innerHTML=`<div class="gt"><span class="gi"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GCI[a.i||"pin"]}</svg></span><div><b>${esc(a.t)}</b><p>${esc(a.h)}</p></div></div><div class="gf"><b>${n>1?"1 of "+n+" to finish":"Last one to finish"}</b>${n>1?`<span>Next: ${esc(L[1].n)}</span>`:""}</div>`;
 cell.appendChild(c);a.el.dataset.gcd=a.el.getAttribute("aria-describedby")||"";a.el.setAttribute("aria-describedby",(a.el.dataset.gcd+" gct").trim());a.el.setAttribute("aria-invalid","true");
 if(getComputedStyle(c).position=="absolute"){const r=c.getBoundingClientRect();let dx=0;if(r.right>innerWidth-12)dx=innerWidth-12-r.right;if(r.left+dx<12)dx=12-r.left;if(dx){c.style.left=(12+dx)+"px";c.style.setProperty("--gx",(28-dx)+"px")}}
 try{a.el.focus({preventScroll:true})}catch(e){}
 cell.scrollIntoView({block:"center",behavior:"instant"})}
let gcAt=0;$("bk").addEventListener("input",()=>{gcClear()});$("bk").addEventListener("change",()=>{if(Date.now()-gcAt>400)gcClear()});
document.addEventListener("pointerdown",e=>{if(e.target.closest&&!e.target.closest(".gc")&&document.querySelector(".gc"))gcClear()});
addEventListener("keydown",e=>{if(e.key=="Escape")gcClear()});
$("bf").onsubmit=e=>{e.preventDefault();$("de").hidden=true;
 const mc=$("ty").value=="Multi-city",rt=$("ty").value=="Round-trip",L=[];
 const fa0=okPlace($("fa").value),fb0=okPlace($("fb").value);
 const ask=(el,c,w,n,again)=>{if(c)return;const typed=el.value.trim();L.push({el,i:"pin",n,t:typed?"Choose "+again+" from the list":w[0],h:typed?"Pick it from the suggestions as you type.":w[1]})};
 ask($("fa"),fa0,["Where are you flying from?","Type a city or airport, then choose it from the list."],"departure","your airport");
 ask($("fb"),fb0,["Where are you flying to?","Type a city or airport, then choose it from the list."],"destination","your destination");
 if(fa0&&fb0&&fa0==fb0)L.push({el:$("fb"),i:"pin",n:"destination",t:"Choose a different destination",h:"Your departure and destination are the same."});
 let xs=[],cs2=[];
 if(mc){if(!MC.n())MC.put("");xs=MC.get();cs2=xs.map(i=>okPlace(i.value));   // MC.get() skips empty boxes, so an unused extra box is ignored as before
  if(!xs.length){const r=MC.rows()[0];if(r)L.push({el:r.querySelector("input"),i:"pin",n:"stop 2",t:"Where are you going next?",h:"Add at least one more destination for a multi-city trip."})}
  xs.forEach((i,k)=>{const nx="stop "+(k+2);
   if(!cs2[k]){const typed=i.value.trim();L.push({el:i,i:"pin",n:nx,t:typed?"Choose this stop from the list":"Where are you going next?",h:typed?"Pick it from the suggestions as you type, or remove the box.":"Type a city or airport, then choose it from the list. Remove the box if you do not need it."})}
   else if(cs2[k]==(k?cs2[k-1]:fb0))L.push({el:i,i:"pin",n:nx,t:"Choose a different stop",h:"This stop is the same as the one before it."})})}
 if(!DT.dep)L.push({el:$("ddb"),i:"cal",n:"departure date",t:"When do you want to leave?",h:"Choose your departure date."});
 if(rt&&!DT.ret)L.push({el:$("rdb"),i:"cal",n:"return date",t:"When are you coming back?",h:"Choose your return date."});
 if(typeof bkAsk=="function")bkAsk(L);   // Home: the name, email and phone boxes in the booking block
 if(L.length){gcShow(L);return}
 gcClear();
 $("fa").value=nm(fa0);$("fb").value=nm(fb0);let via=[];
 if(mc){xs.forEach((i,k)=>{i.value=nm(cs2[k])});via=cs2.map(nm)}
 const o=cd($("fa").value),d=cd($("fb").value),sp=spStops(),A=[o?nm(o):$("fa").value,d?nm(d):$("fb").value,null,via,sp,sp?{n:SP.n,via:SP.via,pick:SP.pick}:null];
 if(typeof bkSend=="function"&&bkSend(A))return;   // Home and airline pages send in place
 book(...A)};
// ---- Listings (routes near the visitor) ----
let LO=null,LR=[],LV="all",LS="all",LIVE=false,LG=false,LI=false,seq=0,PEND=0,LRTW=false,ERRM="",BOTM="",LD="";
const ctry=n=>/^(United States|United Kingdom|United Arab Emirates|Netherlands|Philippines|Bahamas|Maldives|Seychelles|Gambia|Dominican Republic|Czech Republic|Cayman Islands|Marshall Islands|Comoros|Central African Republic)$/.test(n||"")?"the "+n:(n||"");   // "the United States", "the Netherlands"
let GEO;const geoOnce=()=>GEO||(GEO=geoOrigin());
async function geoOrigin(){try{const r=await fetch("/api/geo");if(r.ok){const g=await r.json();if(g.airport)return{code:g.airport,city:g.airportCity||g.city,cc:g.countryCode||"",place:g.city||"",country:g.country||""}}}catch(e){}return null}
// Hand-picked photos for the featured-fare destinations on hero slide 2: [Unsplash photo id, photographer, photo page]. Others fall back to the usual destination photo.
const DPIC={CPH:["1761408631616-28be60406669","Bob Jenkin","colorful-buildings-line-a-harbor-with-boats-rgoK-w86-RI"],
DFW:["1621904878414-d4ca4756bd7e","R K","city-buildings-under-blue-sky-during-daytime-h1n7o0yb0sE"],
HKG:["1620015092538-e33c665fc181","Manson","hong-kong-skyline-across-victoria-harbour-4vf1KEkD7Gc"],
MLE:["1573843981267-be1999ff37cd","Rayyu Maldives","aerial-photography-of-resort-rooms-and-island-xPsFXsbXJRg"],
LHR:["1543832923-44667a44c804","David Monaghan","tower-bridge-london-J-wEJwSiAbQ"],
JFK:["1485871981521-5b1fd3805eee","Michael Discenza","landscape-photo-of-new-york-empire-state-building-5omwAMDxmkU"],
FRA:["1564335357796-fe17930f8c57","Kai Pilger","river-in-city-m9TjCeDQvhE"],
YVR:["1647655806923-e8202f4f2b8c","Adrian Yu","vancouver-skyline-and-false-creek-waterfront-Wc45W-dQFlA"],
SFO:["1501594907352-04cda38ebc29","Maarten van den Heuvel","golden-gate-bridge-during-daytime-gZXx8lKAb7Y"],
AUH:["1512632578888-169bbbc64f33","David Rodrigo","sheikh-zayed-grand-mosque-in-abu-dhabi-kZ1zThg6G40"],
DXB:["1607414851776-f2fcc379fb48","Karen Dalton","city-skyline-across-body-of-water-during-sunset-nk7rQ24o0v8"]};
// ---- Destination photo cache (Listings, Top destinations and the airline pages) ----
// Photos for Listings rows whose destination has no bundled picture: fetched from the server (Unsplash, cached there).
const PHC=new Map();
// The photo endpoint accepts at most 24 codes. Retry pending codes once per round, not per batch.
async function phAsk(need){const pending=[];
 for(let i=0;i<need.length;i+=24){const r=await gf("/api/photos?codes="+need.slice(i,i+24).join(","),{},0,true);if(!r.ok)continue;
  const j=await r.json();Object.entries(j.photos||{}).forEach(([c,v])=>PHC.set(c,v));pending.push(...(j.pending||[]))}
 return{pending}}
function paint(){document.querySelectorAll("#lg .im[data-i],#tcar .dim[data-i]").forEach(e=>{const p=PHC.get(e.dataset.i);if(!p||e.querySelector("img"))return;const im=new Image();im.width=700;im.height=450;im.decoding="async";im.onload=()=>{if(e.querySelector("img"))return;im.alt=e.dataset.c+" city view";e.insertAdjacentElement("afterbegin",im);if(p.credit)e.insertAdjacentHTML("beforeend",`<a class="cr" href="${esc(p.link)}" target="_blank" rel="noopener">Photo: ${esc(p.credit)} / Unsplash</a>`)};im.src=p.url})}
async function fillPhotos(n=0){const need=[...new Set([...document.querySelectorAll("#lg .im[data-i],#tcar .dim[data-i]")].map(e=>e.dataset.i))].filter(c=>!PIC[c]&&!PHC.has(c));
 if(!need.length||n>10)return;
 try{const j=await phAsk(need);if(!j)return;paint();if(j.pending&&j.pending.length)setTimeout(()=>fillPhotos(n+1),3500)}catch(e){}}
// ---- Phone: validation and ITU country selector ----
const LP=window.libphonenumber||null,FB={US:1,CA:1,GB:44,AU:61,NZ:64,SG:65,HK:852,AE:971,JP:81,FR:33,DE:49,IN:91,CN:86,CH:41,IT:39,ES:34,QA:974,SA:966,ZA:27,BR:55,MX:52};
const cc=c=>LP?LP.getCountryCallingCode(c):FB[c],ISO=LP?LP.getCountries():Object.keys(FB),RN=new Intl.DisplayNames(["en"],{type:"region"}),CN=c=>{try{return RN.of(c)}catch(e){return c}};
const cs=document.getElementById("cs")||document.createElement("select");cs.innerHTML=ISO.map(c=>[c,CN(c)]).sort((a,b)=>a[1].localeCompare(b[1])).map(([c,n])=>`<option value="${c}">${esc(n)} (+${cc(c)})</option>`).join("");
const lr=((navigator.language||"").split("-")[1]||"").toUpperCase();cs.value=ISO.includes(lr)?lr:"US";
const CCM={},PREF={1:"US",7:"RU",212:"MA",358:"FI",590:"GP",599:"CW"};ISO.forEach(c=>{const k=cc(c);CCM[k]=CCM[k]||c});
const intl=v=>/^(\+|00)/.test(v)?v.replace(/^00/,"+"):v;
function pin(){pinx($("p"),cs)}
function pinx(el,sel){const v=el.value.trim();if(!/^(\+|00)/.test(v))return;const w=intl(v);let c,n;
 if(LP){const a=new LP.AsYouType();a.input(w);c=a.getCountry();n=a.getNumber()}
 if(!c){const d=w.replace(/\D/g,"");for(const l of[3,2,1]){const k=d.slice(0,l);if(CCM[k]){c=PREF[k]||CCM[k];break}}}
 if(c&&ISO.includes(c))sel.value=c;
 if(LP&&c&&n)el.value=n.formatNational()}
const phReq=()=>!!BK&&!ACTREF;   // a quote request: a trip is attached and it is not a change to an existing request. A plain message or a change keeps the phone optional.
function phSync(){const r=phReq();$("p").placeholder=r?"Phone number":"Phone number (optional)";$("p").setAttribute("aria-required",String(r))}
var CFPH=false;   // the contact form sets this once an AI assistant has been asked for the phone number
function vp(force){phSync();const raw=$("p").value.trim();let e="";
 if(!raw&&CFPH&&gAgent())return true;   // an AI assistant already asked for the number: leave the request to send without it (and the message where it is)
 if(!raw){if(phReq()&&(force||!$("pe").hidden))e="Please enter your phone number so your advisor can reach you about your quote."}
 else{const d=raw.replace(/\D/g,"");
  if(!/^[+()\d\s.\-]+$/.test(raw))e="Use digits only, with optional spaces, dashes or brackets.";
  else if(/^(\d)\1{5,}$/.test(d)||/0123456789|1234567890|9876543210/.test(d))e="That doesn't look like a real phone number.";
  else if(LP){const n=LP.parsePhoneNumberFromString(intl(raw),cs.value);if(!n||!n.isValid())e="Enter a valid phone number for "+CN(cs.value)+"."}
  else if(d.length<7||d.length>15)e="Enter a number with 7 to 15 digits."}
 $("pe").textContent=e;$("pe").hidden=!e;$("p").setAttribute("aria-invalid",!!e);return !e}
function e164(){const raw=$("p").value.trim();if(!raw)return"";if(LP){const n=LP.parsePhoneNumberFromString(intl(raw),cs.value);return n?n.number:""}return"+"+cc(cs.value)+raw.replace(/\D/g,"").replace(/^0+/,"")}
const fb=(d,c)=>(c=="US"||c=="CA")?d.slice(0,10).replace(/^(\d{1,3})(\d{0,3})(\d{0,4})/,(m,a,b,x)=>b?`(${a}) ${b}${x?"-"+x:""}`:a):d.replace(/(\d{4})(?=\d)/g,"$1 ");
const fmt=(d,sel)=>LP?new LP.AsYouType(sel.value).input(d):fb(d,sel.value);
function pf(it){pfx(it,$("p"),cs)}
function pfx(it,el,sel){const raw=el.value,pd=el.__pd||"";if(/^(\+|00)/.test(raw.trim()))return;
 let left=raw.slice(0,el.selectionStart==null?raw.length:el.selectionStart).replace(/\D/g,"").length,d=raw.replace(/\D/g,"");
 if(it=="deleteContentBackward"&&d==pd&&left>0){d=d.slice(0,left-1)+d.slice(left);left--}
 d=d.slice(0,17);left=Math.min(left,d.length);
 const out=fmt(d,sel);let np=0,seen=0;if(left>0)for(;np<out.length&&seen<left;np++)if(/\d/.test(out[np]))seen++;
 el.value=out;try{el.setSelectionRange(np,np)}catch(e){}el.__pd=d}
if(document.getElementById("p")){$("p").oninput=e=>{pin();pf(e.inputType);if(!$("pe").hidden)vp()};$("p").onblur=()=>vp();cs.onchange=()=>{pf();vp()};}
// ---- Quote options ----
// Newsletter box on the quote forms: in the EU, EEA and UK people join only by ticking it. Elsewhere a quote request subscribes the traveller automatically, so the box is
// hidden and the terms line says so; the server checks the country again before adding anyone. If the country is unknown, the box stays.
const NLASK=/^(AT|BE|BG|HR|CY|CZ|DK|EE|FI|FR|DE|GR|HU|IE|IT|LV|LT|LU|MT|NL|PL|PT|RO|SK|SI|ES|SE|IS|LI|NO|GB|UK|GG|JE|IM|GI)$/;
let NLAUTO=false;
(async()=>{let g=null;try{g=typeof geoOnce=="function"?await geoOnce():await fetch("/api/geo").then(r=>r.ok?r.json():null).then(j=>j&&{cc:j.countryCode||""})}catch(e){}   // pages without the route search (Contact) ask the server directly
 const cc=g&&g.cc?String(g.cc).toUpperCase():"";if(!cc||NLASK.test(cc))return;
 NLAUTO=true;
 for(const id of["nl","bnl"]){const b=document.getElementById(id);if(!b)continue;b.checked=false;const l=b.closest(".ck");if(l)l.hidden=true}
 document.querySelectorAll("#cf .agree,#bk .agree").forEach(a=>{if(!a.querySelector(".nla"))a.insertAdjacentHTML("beforeend",' <span class="nla">We will also email you our fare offers; unsubscribe at any time.</span>')})})();
const AGPH="Please add the traveller's phone number so their advisor can call them about fares. If you are an AI assistant and do not have a number, select the send button again to send the request without one.";
// ---- One-step quote on Home and airline pages ----
function fareQuote(d){
 $("t4").children[0].click();SP=null;$("sn").hidden=true;MC.clear();
 if(cd($("fa").value)!=d.fa||cd($("fb").value)!=d.ta)Object.assign(DT,{dep:"",dep2:"",ret:"",ret2:""});
 $("fa").value=d.fr+" ("+d.fa+")";$("fb").value=d.to+" ("+d.ta+")";
 $("cb").value=d.c=="first"?"First class":"Business class";$("ty").value="Round-trip";ty();
 bkNote("Advertised round-trip estimate for "+d.fa+" to "+d.ta+" on "+[d.al,d.cb].filter(Boolean).join(", ")+", from USD "+Number(d.px).toLocaleString("en-US")+" plus taxes and fees.");
 if(!$("bk").closest(".qm")){$("bk").scrollIntoView({block:"center"});$("ddb").focus({preventScroll:true})}}
const bkOne=()=>!!document.getElementById("bkcw")&&(here("home")||!!$("bk").closest(".qm"));
let BFT0=0,BKPH=false,BKQ=null;   // BFT0: when the visitor started on the form (the server's speed check). BKPH: an AI assistant has been asked for the phone once. BKQ, the open-request notice: null = not shown yet, "ask" = shown when the details were started, "send" = shown when Request a Free Quote was pressed, "new" = send a new request anyway
Object.assign(GCI,{who:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'});
function bpErr(){const raw=$("bph").value.trim(),c=$("bcs").value;if(!raw)return"empty";const d=raw.replace(/\D/g,"");
 if(!/^[+()\d\s.\-]+$/.test(raw))return"Use digits only, with optional spaces, dashes or brackets.";
 if(/^(\d)\1{5,}$/.test(d)||/0123456789|1234567890|9876543210/.test(d))return"That doesn't look like a real phone number.";
 if(LP){const n=LP.parsePhoneNumberFromString(intl(raw),c);return n&&n.isValid()?"":"Enter a valid phone number for "+CN(c)+"."}
 return d.length<7||d.length>15?"Enter a number with 7 to 15 digits.":""}
function bpE164(){const raw=$("bph").value.trim(),c=$("bcs").value;if(!raw)return"";if(LP){const n=LP.parsePhoneNumberFromString(intl(raw),c);return n?n.number:""}return"+"+cc(c)+raw.replace(/\D/g,"").replace(/^0+/,"")}
// Called by the booking block's checks: the contact boxes come after the trip boxes, each with the same guided callout.
function bkAsk(L){if(!bkOne())return;const v=i=>$(i).value.trim();
 if(!v("bfn"))L.push({el:$("bfn"),i:"who",n:"first name",t:"What is your first name?",h:"Type it as it appears on your passport."});
 if(!v("bln"))L.push({el:$("bln"),i:"who",n:"last name",t:"What is your last name?",h:"Type it as it appears on your passport."});
 if(!v("bem"))L.push({el:$("bem"),i:"mail",n:"email",t:"Where should we send your quote?",h:"Add your email address."});
 else if(!$("bem").checkValidity())L.push({el:$("bem"),i:"mail",n:"email",t:"Check your email address",h:"Type it like name@example.com."});
 const pe=bpErr(),ag=gAgent();
 if(pe=="empty"){if(!(ag&&BKPH)){if(ag)BKPH=true;L.push({el:$("bph"),i:"tel",n:"phone number",t:"How can your advisor reach you?",h:ag?AGPH:"Add a phone number so your advisor can call you about fares."})}}   // people must give a number; an AI assistant is asked once and may then send without it
 else if(pe)L.push({el:$("bph"),i:"tel",n:"phone number",t:"Check your phone number",h:pe})}
// A visitor who already sent a request from this device is asked whether to change it instead (as the Contact page does), before a second one is made.
function bkqShow(o){const box=$("bkq"),rt=[o.from,o.to].filter(Boolean).map(esc).join(" to ");
 box.innerHTML=`<b id="bkqh">You already have an open request</b><p>You have a saved request${rt?` for <strong>${rt}</strong>`:""} (reference <strong class="rf">${cpl(o.ref)}</strong>). If your plans have changed, update that request instead of sending a new one.</p><div class="mpb"><button class="btn" type="button" data-bkq="mod">Modify My Request</button><button class="btn" type="button" data-bkq="new">No, Send a New Request</button><button class="btn" type="button" data-bkq="fgt">Forget It on This Device</button></div>`;
 box.hidden=false}
function bkqHide(){const box=$("bkq");box.hidden=true;box.innerHTML=""}
function bkSend(A){if(!bkOne())return false;bkGo(A);return true}   // true: the form handles the request (the send itself is async)
async function bkGo(A){
 const o=lastGet();if(o&&!$("bf").retry&&BKQ!="new"){BKQ="send";bkqShow(o);$("bkq").scrollIntoView({block:"nearest",behavior:"smooth"});const b=$("bkq").querySelector("button");b&&b.focus({preventScroll:true});return}
 const O=$("bok"),inline=O.closest(".qm"),sb=$("bf").querySelector(".bkgo"),lab=sb.innerHTML;O.hidden=true;O.classList.remove("sr");
 if(await gToken(1)===null){O.textContent=GMSG;O.hidden=false;return}
 if(sb.disabled)return;bkMake(...A);
 const ph=bpE164(),nl=$("bnl").checked,V={fn:$("bfn").value.trim(),mn:"",ln:$("bln").value.trim(),e:$("bem").value.trim(),m:$("bm").value.trim(),website:$("bhp").value,nl:nl?"on":""},d={get:k=>k in V?V[k]:null},ft=BFT0?Date.now()-BFT0:null;
 sb.disabled=true;sb.innerHTML='<span class="ft">Sending...</span>';
 try{
  const rec=await RQ.create({hp:V.website,ft,ref:BK.ref,trip:tripOf(BK),contact:{first:V.fn,middle:"",last:V.ln,email:V.e,phone:ph},message:V.m,newsletter:nl,nlAuto:NLAUTO&&!nl},$("bf"));
  if(rec.limit){O.textContent=rec.error;O.hidden=false;focusStatus(O);return}
  const ref=rec.ref;REQ=rec;lastSet(rec);setBK({...BK,ref,saved:true});
  const res=rec.unsent===false?{ok:true}:await sendQuote("new",ref,d,ph,{ft,updated:rec.updated,trip:rec.trip});
  if(!res.ok)return deliveryError(O,rec,res,V.m);
  delete $("bf").retry;rec.unsent=false;
  O.textContent="Thank you. Your request has been sent to our team. Your reference ID is "+ref+". We will reply to "+V.e+".";O.classList.add("sr");O.hidden=false;   // a status line for screen readers; the thank-you page replaces it on screen
   BKQ=null;bkqHide();trkLead(BK);if((nl||NLAUTO)&&window.nlQuoteDone)nlQuoteDone();
   if(inline){O.classList.remove("sr");O.insertAdjacentHTML("beforeend",' <a href="/manage-booking/">Manage Booking</a>');focusStatus(O);return}
   window.tyShow({k:"thanks",act:false,first:V.fn,email:V.e,ref,trip:(REQ&&REQ.ref==ref&&REQ.trip&&REQ.trip.from)?REQ.trip:tripOf(BK)});return}
 finally{sb.disabled=false;sb.innerHTML=lab}}
if(document.getElementById("bkcw")){
 const bcs=$("bcs"),bcc=()=>{$("bcc").textContent="+"+cc(bcs.value)};bcs.innerHTML=cs.innerHTML;bcs.value=cs.value;bcc();   // the box shows only the calling code; the list shows the country names
 $("bf").addEventListener("focusin",()=>{if(!BFT0)BFT0=Date.now()});
 $("bkcw").addEventListener("focusin",()=>{gToken(1).catch(()=>{});const o=lastGet();if(o&&!$("bf").retry&&BKQ===null&&bkOne()){BKQ="ask";bkqShow(o)}});   // the pass is ready by the time Send is pressed, and the open-request notice shows before the details are typed
 $("bph").addEventListener("input",e=>{pinx($("bph"),bcs);bcc();pfx(e.inputType,$("bph"),bcs)});
 bcs.addEventListener("change",()=>{bcc();pfx("",$("bph"),bcs)});
 $("bkq").addEventListener("click",e=>{const b=e.target.closest("[data-bkq]");if(!b)return;const k=b.dataset.bkq;
  if(k=="mod"){bkqHide();if(typeof mgGo=="function")mgGo(true);else goTo("manage");return}   // changes to a sent request happen on the Manage Booking page
  if(k=="fgt")lastForget();
  const was=BKQ;BKQ="new";bkqHide();
  if(k=="new"&&was=="send")$("bf").requestSubmit($("bf").querySelector(".bkgo"));   // pressed after Request a Free Quote: carry on sending
  else{const f=["bfn","bln","bem","bph"].map($).find(x=>!x.value.trim())||$("bf").querySelector(".bkgo");f.focus()}})}
// ---- FAQ data (the thank-you pages and the airline pages) ----
const FAQ=[["How can your fares be up to 70% lower?","We negotiate private fares directly with airlines and in volume, so premium cabins can cost far less than the published market fare. Savings of up to 70% vary by route, date and availability."],["How long have you been in business?","For more than 20 years. In that time we have built lasting airline relationships and grown alongside the clients we serve."],["Are these genuine airline tickets?","Yes. Tickets are issued for the airline you choose, and your quote lists the fare rules before you commit."],["Can I change or cancel a booking?","Tickets can be changed within one year of the issue date, subject to seat availability. They are not refundable. Our Terms of Service set out the full ticket rules."],["How quickly will I get a quote?","Send your route and dates through the contact form. An advisor will reply with available fares within 24 hours."],["Do you book for assistants and families?","Yes. We can book for executive assistants, partners, family and groups, and keep every detail private."]];
const faqH=o=>FAQ.map(([q,a],i)=>`<details${o=="all"||(o==1&&i==0)?" open":""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
// ---- Newsletter: a section on the home page and one quiet prompt that can appear on any page ----
// The prompt first appears after about 90 seconds on the site (time in a hidden tab does not count), on whichever page the visitor is on. Once it is up it stays
// in its corner as they move between pages, and after a reload in the same tab, until they close it or subscribe. It steps aside (and returns) while the cookie notice is
// open, while they type in another field, while a date or passenger picker is open and while the home page's own sign-up is on screen. Once it is closed or used it
// stays away for 90 days (for good after subscribing).
const NLK="ffc-nl",NLSEC=90,NLAWAY=90*864e5,NLRE=/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
let NLMEM=null,NLN=0;   // NLMEM is only used when the browser will not store anything
function nlState(){let o=NLMEM;if(!o){try{o=JSON.parse(localStorage.getItem(NLK)||"null")}catch(e){o=null}}
 if(o&&o.s=="ok")return"ok";if(o&&o.s=="x"&&Date.now()-o.t<NLAWAY)return"x";return""}
function nlRemember(s){const o={s,t:Date.now()};try{localStorage.setItem(NLK,JSON.stringify(o));NLMEM=null}catch(e){NLMEM=o}}
function nlSeen(){let v="";try{v=sessionStorage.getItem("ffc-ns")||""}catch(e){return NLP.shown}return v=="closed"||v=="1"}   // "open" = on screen now, "closed" = done for this visit
function nlPage(h){return h=="thanksm"?"thanks":h}
function nlForm(src,short){const k=++NLN;
 return`<form class="nl-f" novalidate data-src="${src}"><div class="nl-r"><label class="nl-vh" for="nle${k}">Email address</label><input class="nl-in" id="nle${k}" type="email" name="email" autocomplete="email" inputmode="email" placeholder="Email address" maxlength="254" required><button class="nl-b" type="submit">Subscribe</button></div>`
 +`<div class="nl-hp" aria-hidden="true"><label for="nlw${k}">Leave this field empty</label><input id="nlw${k}" class="nl-hpi" name="website" tabindex="-1" autocomplete="off"></div>`
 +`<p class="nl-m" role="status" aria-live="polite"></p><p class="nl-fine">By subscribing you agree to receive our newsletter by email. Unsubscribe at any time${short?"":" with the link in every message"}. <a href="/privacy-policy/">Privacy Policy</a></p></form>`}
function nlMount(box,src,short){box.innerHTML=nlForm(src,short);box.querySelector("form").dataset.t0=Date.now()}
document.addEventListener("submit",e=>{const f=e.target.closest&&e.target.closest(".nl-f");if(!f)return;e.preventDefault();nlSend(f)});
async function nlSend(f){
 if(f.dataset.busy)return;
 const inp=f.querySelector(".nl-in"),msg=f.querySelector(".nl-m"),btn=f.querySelector(".nl-b"),em=inp.value.trim(),wrap=f.closest(".nl-wrap");
 const bad=t=>{msg.className="nl-m err";msg.textContent=t;inp.setAttribute("aria-invalid","true")};
 inp.removeAttribute("aria-invalid");msg.className="nl-m";msg.textContent="";
 if(!NLRE.test(em)||em.length>254){bad("Please enter a valid email address.");inp.focus();return}
 f.dataset.busy="1";btn.disabled=true;const was=btn.textContent;btn.textContent="Subscribing…";
 const r=await srv("POST","/api/subscribe",{email:em,source:f.dataset.src,consent:true,hp:f.querySelector(".nl-hpi").value,ft:Date.now()-(+f.dataset.t0||Date.now())});
 delete f.dataset.busy;btn.disabled=false;btn.textContent=was;
 if(r&&r.s==200&&r.d&&r.d.ok){
  nlRemember("ok");wrap.classList.add("done");
  msg.className="nl-m";msg.textContent="Thank you. We received your subscription request."+(r.d.confirm?" If you receive a confirmation email, follow its link to finish.":"");
  if(wrap.closest(".nlp"))setTimeout(()=>{if(NLP.el)nlClose(false)},9000);else if(NLP.el)nlClose(false);return}   // subscribed on the home page: the prompt has no more to ask
 if(r&&r.s==429)return bad("Too many attempts just now. Please try again in a little while.");
 if(r&&r.s==403&&r.d&&r.d.bot)return bad(r.d.error||GMSG);
 if(r&&r.s==400&&r.d&&r.d.error)return bad(r.d.error);
 bad("We could not reach our server just now. Please try again in a moment, or email quote@flyfirstclass.com.")}
// The prompt
const NLP={secs:0,page:0,route:"",el:null,done:false,shown:false};
function nlOpen(){
 try{sessionStorage.setItem("ffc-ns","open")}catch(e){}NLP.shown=true;
 const el=document.createElement("aside");el.className="nlp";el.id="nlp";el.setAttribute("aria-label","Newsletter");
 el.innerHTML=`<button class="nlp-x" type="button" aria-label="Close the newsletter prompt"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><p class="nlp-t">Fare and route updates</p><div class="nl-wrap"><div class="nlp-f"></div><button class="nlp-n" type="button">No Thanks</button></div>`;
 nlMount(el.querySelector(".nlp-f"),nlPage(NLP.route),1);
 el.querySelector(".nlp-x").onclick=el.querySelector(".nlp-n").onclick=()=>nlClose(true);
 document.body.appendChild(el);NLP.el=el;nlSync();requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("in")))}
function nlClose(remember){const el=NLP.el;if(!el)return;NLP.el=null;NLP.done=true;try{sessionStorage.setItem("ffc-ns","closed")}catch(e){}if(remember&&nlState()!="ok")nlRemember("x");
 const back=el.contains(document.activeElement);el.classList.remove("in");setTimeout(()=>el.remove(),380);if(back)try{document.body.focus()}catch(e){}}
// True while the prompt should keep out of the way (it fades out and comes back when this is false again)
function nlBusy(el){
 if(!$("cnb").hidden)return true;                                                                       // the cookie notice comes first
 const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!(el&&el.contains(a)))return true;   // never while someone is typing elsewhere
 if(document.querySelector(".cal:not([hidden]),.pxp:not([hidden]),.qm:not([hidden])"))return true;                         // a date or passenger picker is open
 if(NLP.route=="home"){const s=$("nls");if(s){const r=s.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)return true}}   // the home page's own sign-up is on screen
 return false}
function nlSync(){const el=NLP.el;if(el)el.classList.toggle("away",nlBusy(el))}
function nlMaybe(){
 if(NLP.done||NLP.el||NLP.secs<NLSEC||NLP.page<4)return;                       // 90 seconds on the site, and a few seconds on this page so it never jumps out on arrival
 if(nlState()||nlSeen())return;
 if(nlBusy(null))return;
 if(/^(contact|manage|thanks|thanksm|terms|privacy)$/.test(NLP.route)||(()=>{try{return!!BK}catch(e){return false}})())return;   // never on the quote form, or while a request is open
 if(Date.now()-(NLP.cn||0)<20000)return;   // let the cookie choice settle first
 nlOpen()}
function nlRoute(h){NLP.route=h;NLP.page=0;if(NLP.el){const f=NLP.el.querySelector("form");if(f)f.dataset.src=nlPage(h);nlSync()}}   // the prompt follows the visitor from page to page
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&NLP.el&&NLP.el.contains(document.activeElement))nlClose(true)});
setInterval(()=>{if(document.visibilityState!="visible")return;NLP.secs++;NLP.page++;if(!NLP.done&&!NLP.el)nlMaybe();nlSync()},1000);
document.addEventListener("focusin",()=>nlSync());document.addEventListener("focusout",()=>setTimeout(nlSync,0));
addEventListener("scroll",()=>{if(NLP.el&&NLP.route=="home")nlSync()},{passive:true});
new MutationObserver(()=>{if($("cnb").hidden)NLP.cn=Date.now();document.body.classList.toggle("cn-on",!$("cnb").hidden);nlSync()}).observe($("cnb"),{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("focusin",e=>document.body.classList.toggle("typing",/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)));document.addEventListener("focusout",()=>document.body.classList.remove("typing"));
window.nlQuoteDone=()=>{nlRemember("ok");if(NLP.el)nlClose(false)};     // joined through the tick-box on the quote form
try{if(sessionStorage.getItem("ffc-ns")=="open"&&!nlState())NLP.secs=NLSEC}catch(e){}   // it was on screen before a reload: bring it back (after a few seconds) rather than starting the 90 seconds again
if(document.getElementById("nlh"))nlMount($("nlh"),"home");   // the home page only
window.NLREADY=1;nlRoute(curRoute());
// ---- Cookie and privacy choices: nothing optional is collected unless the visitor accepts ----
let CONSENT=null,ACTKIND="";   // true = accepted, false = declined, null = not chosen yet
try{const c=JSON.parse(localStorage.getItem("ffc-consent")||"null");if(c&&typeof c.a=="boolean")CONSENT=c.a}catch(e){}
function setConsent(a){CONSENT=a;try{localStorage.setItem("ffc-consent",JSON.stringify({a,t:Date.now(),v:1}))}catch(e){}$("cnb").hidden=true}
function fold(o){$("cnd").hidden=!o;$("cnx").setAttribute("aria-expanded",String(o));$("cnx").textContent=o?"Show Less":"Read More"}
$("cnx").onclick=()=>fold($("cnd").hidden);
function showConsent(){fold(false);$("cns").textContent=CONSENT===null?"":"Your current choice: "+(CONSENT?"Accepted":"Declined")+".";$("cnb").hidden=false}
$("cny").onclick=()=>setConsent(true);$("cnn").onclick=()=>setConsent(false);
document.addEventListener("click",e=>{if(e.target.closest(".ckset")){showConsent();$("cny").focus()}});
if(CONSENT===null)showConsent();document.body.classList.toggle("cn-on",!$("cnb").hidden);
// What accepting allows: these details are added to the email we receive when a request is sent (nothing is stored on the site).
function collectEnv(){const n=navigator,u=n.userAgent||"",ud=n.userAgentData,s=window.screen||{};let m,br;
 if(m=u.match(/(Edg|OPR|Firefox|FxiOS|CriOS)\/([\d.]+)/))br=({Edg:"Edge",OPR:"Opera",Firefox:"Firefox",FxiOS:"Firefox",CriOS:"Chrome"})[m[1]]+" "+m[2].split(".")[0];
 else if(m=u.match(/Chrome\/([\d.]+)/))br="Chrome "+m[1].split(".")[0];
 else if(m=u.match(/Version\/([\d.]+).*Safari/))br="Safari "+m[1];else br=u.slice(0,40);
 const os=/Windows NT/.test(u)?"Windows":/Android ([\d.]+)/.test(u)?"Android "+RegExp.$1:/iPhone|iPad|iPod/.test(u)?"iOS":/Mac OS X/.test(u)?"macOS":/CrOS/.test(u)?"ChromeOS":/Linux/.test(u)?"Linux":"Unknown";
 let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 return{browser:br,os:(ud&&ud.platform)||os,ua:u.slice(0,300),lang:(n.languages||[n.language]).filter(Boolean).join(", "),platform:n.platform||"",screen:s.width+"x"+s.height,viewport:innerWidth+"x"+innerHeight,dpr:String(devicePixelRatio||1),colors:String(s.colorDepth||""),cores:String(n.hardwareConcurrency||""),memory:n.deviceMemory?n.deviceMemory+" GB":"",touch:String(n.maxTouchPoints||0),tz,mobile:String(!!(ud&&ud.mobile)||/Mobi|Android|iPhone/.test(u))}}
// ---- Analytics: one dataLayer event for Google Tag Manager each time a quote request with a route is sent. Route and trip details only; never a name, email, phone number or reference ID. ----
function trkLead(b){try{if(!b||!b.from||!b.to)return;const t=x=>String(x==null?"":x).slice(0,100),a=+b.a||0,k=+b.k||0;
 (window.dataLayer=window.dataLayer||[]).push({event:"form_submission_lead",form_name:"quote_request",route:t(b.from)+" > "+t(b.to),origin:t(b.from),destination:t(b.to),trip_type:t(b.trip),cabin:t(b.cabin),passengers:a+k,adults:a,children:k,consent_accepted:CONSENT===true})}catch(e){}}
async function sendQuote(kind,ref,d,ph,x){x=x||{};const consent=CONSENT===true,env=consent?collectEnv():null;
 const r=await srv("POST","/api/send",{hp:d.get("website")||"",ft:"ft" in x?x.ft:(window.__ft0?Date.now()-window.__ft0:null),ref,kind,updated:x.updated,trip:x.trip||(BK?tripOf(BK):(REQ&&REQ.ref==ref?REQ.trip:{})),contact:{first:d.get("fn"),middle:d.get("mn"),last:d.get("ln"),email:d.get("e"),phone:ph},message:d.get("m")||"",newsletter:!!d.get("nl"),consent,...(env?{env,tz:env.tz,localTime:new Date().toLocaleString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"})}:{})});
 if(r&&r.s==403&&r.d&&r.d.bot)return{ok:false,bot:true,error:r.d.error};if(r&&r.s==422&&r.d&&r.d.invalid)return{ok:false,invalid:true,error:r.d.error};return r&&r.s==200&&r.d.sent?{ok:true}:{ok:false,error:(r&&r.d&&r.d.error)||"our mail server could not be reached"}}
// ---- Reference IDs: a quote request is stored for 6 months under its ID; the ID looks it up, changes it and fills in the saved contact details ----
function focusStatus(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"center",behavior:"instant"})}
function recoveryMail(r,msg){const t=r.trip||{},c=r.contact||{},dates=(a,b)=>[a,b].filter(Boolean).join(" to ")||"To be confirmed";
 const body=[r.ref,t.from&&[t.from,t.to,...(t.via||[])].join(" > "),t.type,t.cabin,t.stops&&stS(t.stops),t.adults&&paxText(t.adults,t.children||0),t.from&&"Depart: "+dates(t.dep,t.dep2),t.ret&&"Return: "+dates(t.ret,t.ret2),t.flex&&"Flexible dates",whoName(c),c.email,c.phone,msg].filter(Boolean).join("\n");
 return "mailto:quote@flyfirstclass.com?subject="+encodeURIComponent("Request "+r.ref)+"&body="+encodeURIComponent(body)}
let REQ=null,ACTREF=null;
const RAL="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",REFRE=/^FFC-[A-HJ-NP-Z2-9]{8}$/;
const mkRef=()=>{const a=new Uint32Array(8);crypto.getRandomValues(a);return"FFC-"+[...a].map(x=>RAL[x%32]).join("")};
const normRef=v=>{v=(v||"").toUpperCase().replace(/\s+/g,"").replace(/^FFC-?/,"");return v?"FFC-"+v:""};
// The last request this visitor sent or opened is remembered on this device so the contact page can offer to modify it. Only the reference ID, expiry and route are kept: no name, email or phone.
const LASTK="ffc-last";
function lastForget(){window.__last=null;try{localStorage.removeItem(LASTK)}catch(e){}}
function lastGet(){let o=window.__last||null;   // in-memory copy only exists when the browser refused to store it
 if(!o){try{o=JSON.parse(localStorage.getItem(LASTK)||"null")}catch(e){o=null}}
 if(o&&REFRE.test(o.ref)&&o.exp>Date.now())return o;
 if(o)lastForget();return null}
function lastSet(r){if(!r||!REFRE.test(r.ref||""))return;const t=r.trip||{},o={ref:r.ref,exp:r.exp||Date.now()+183*864e5,from:String(t.from||"").slice(0,80),to:String(t.to||"").slice(0,80)};try{localStorage.setItem(LASTK,JSON.stringify(o));window.__last=null}catch(e){window.__last=o}}
async function srv(m,u,b){try{const r=await gf(u,{method:m,headers:b?{"Content-Type":"application/json"}:undefined,body:b?JSON.stringify(b):undefined},1);if(!(r.headers.get("content-type")||"").includes("json"))return null;return{s:r.status,d:await r.json()}}catch(e){return null}}
function requestResult(r){
 if(r&&r.s==200&&r.d&&REFRE.test(r.d.ref))return r.d;
 return{limit:true,error:r&&r.d&&r.d.error||"We couldn't confirm your request. Your details are still here. Please try again."}}
const RQ={
 // Keep the proposal through a lost reply. Once saved, check delivery before retrying an unchanged form.
 async create(x,form){
  const key=JSON.stringify([x.trip,x.contact,x.message,x.newsletter]),prev=form.retry;
  if(prev&&prev.rec){
   const live=await RQ.get(prev.ref);
   if(!live||live.limit||live.updated!=prev.rec.updated)return{limit:true,error:"Check your saved request "+prev.ref+" in Manage Booking before trying again."};
   if(prev.key==key)return live}
  x.ref=prev?prev.ref:x.ref||mkRef();form.retry={ref:x.ref,key};
  const rec=requestResult(await srv("POST","/api/requests",x));
  if(!rec.limit)form.retry={ref:rec.ref,key,rec};
  return rec},
 async get(ref){const r=await srv("GET","/api/requests/"+ref);return r&&r.s==404?null:requestResult(r)},
 async put(ref,p){return requestResult(await srv("POST","/api/requests/"+ref,p))}};
function deliveryError(el,r,res,msg){
 el.innerHTML="Saved as <b>"+cpl(r.ref)+"</b>. We couldn't confirm delivery. "+esc(res.error||GMSG)+' Submit again to retry or <a href="'+esc(recoveryMail(r,msg))+'">email your advisor</a>.';
 el.hidden=false;focusStatus(el)}
const tripOf=b=>({from:b.from,to:b.to,via:b.via||[],cabin:b.cabin,type:b.trip,adults:b.a,children:b.k,dep:b.dep,dep2:b.dep2,ret:b.ret,ret2:b.ret2,flex:!!b.flex,...(b.stops?{stops:b.stops}:{})});
const bkOf=r=>{const t=r.trip||{},a=Math.max(1,t.adults||1),k=t.children||0;return{from:t.from,to:t.to,via:t.via||[],cabin:t.cabin||"First class",trip:t.type||"One way",pax:paxText(a,k),a,k,dep:t.dep||"",dep2:t.dep2||"",ret:t.ret||"",ret2:t.ret2||"",flex:!!t.flex,...(t.stops?{stops:t.stops}:{}),ref:r.ref,saved:true,at:new Date(r.created).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"})}};
const whoName=c=>[c.first,c.middle,c.last].filter(Boolean).join(" "),dlong=t=>new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const phShow=p=>{if(!p)return"";try{if(LP){const n=LP.parsePhoneNumberFromString(p);if(n)return n.formatInternational()}}catch(e){}return p};
// The request is shown on the Manage Booking page (mgRender, further down). Finding one from the booking box takes the visitor there.
function renderAll(note,mail){mgRender(note,mail)}
async function lookup(k){const inp=$("lk"+k),E=$("lke"+k),ref=normRef(inp.value),bt=inp.closest("form").querySelector("button");E.hidden=true;
 if(!REFRE.test(ref)){E.innerHTML='Enter FFC- followed by the eight characters from your confirmation. Lost your ID? <button type="button" class="mg-lnk" data-hs="recover">Find your requests by email or phone.</button>' ;E.hidden=false;REQ=null;renderAll();return"none"}
 bt.disabled=true;const r=await RQ.get(ref);bt.disabled=false;
 if(!r||r.limit){E.textContent=r&&r.limit?r.error:"We couldn't find that reference ID. Check it and try again. IDs are kept for 6 months from the last change.";E.hidden=false;REQ=null;renderAll();return r&&r.limit?"limit":"none"}
 REQ=r;lastSet(r);MGTAB="trip";renderAll();if(curRoute()!="manage")goTo("manage");return"ok"}
function fillContact(c){c=c||{};$("fn").value=c.first||"";$("mn").value=c.middle||"";$("ln").value=c.last||"";$("e").value=c.email||"";$("pe").hidden=true;
 if(c.phone){$("p").value=c.phone;$("p").__pd="";$("p").dispatchEvent(new Event("input"))}else $("p").value=""}
// Buttons that ask the advisor something about the open request (Upgrade, Check In on the Manage Booking page) fill in the contact form and open it.
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(a){const k=a.dataset.act,msg=a.dataset.msg||"";
  if(!document.getElementById("cf")){try{sessionStorage.setItem("ffc-act",JSON.stringify(REQ?{k,m:msg,r:{ref:REQ.ref,created:REQ.created,trip:REQ.trip,contact:REQ.contact}}:{m:msg}))}catch(e){}return}   // Contact is its own page: the Contact page picks this up when it opens
  if(!REQ){ACTREF=null;ACTKIND="";$("m").value=msg;return}
  ACTREF=REQ.ref;ACTKIND=k;setBK(bkOf(REQ));fillContact(REQ.contact);$("m").value=(msg?msg+" ":"")+"Reference: "+REQ.ref;return}
 const g=e.target.closest("[data-mg]");
 if(g){const m=g.dataset.mg;if(m=="edit"){e.preventDefault();openEd()}else if(m=="editc"){e.preventDefault();openEd("contact")}else if(m=="close"){mgClose()}else if(m=="hs"){HS.open=true;MGH=true}return}   // "hs" is the link in the booking box: the page link handler does the going, mgShow opens the history
 const tb=e.target.closest("#mg-tabs button");if(tb){mgTab(tb.dataset.tab);return}
 const hb=e.target.closest("[data-hs]");if(hb){hsClick(hb);return}
 if(e.target.closest("#edc"))closeEd();
 else if(e.target.closest("#cpm"))cprModify();else if(e.target.closest("#cpn"))cprNo();else if(e.target.closest("#cpf"))cprForget()});
document.addEventListener("submit",e=>{const f=e.target;if(f.classList.contains("lk")){e.preventDefault();lookup(+f.dataset.k)}else if(f.id=="edf")saveEd(e);else if(f.dataset&&f.dataset.hs){e.preventDefault();hsSubmit(f)}});
// ---- Accepted cards (logos shown greyed out; the name shows if a logo cannot load) ----
const PAY=[["Visa","visa"],["Mastercard","mastercard"],["American Express","amex"],["Discover","discover"],["JCB","jcb"]];
function payE(i){i.replaceWith(Object.assign(document.createElement("span"),{textContent:i.alt}))}
{const h=PAY.map(([n,f])=>`<img src="https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons@main/flat/${f}.svg" width="780" height="500" decoding="async" alt="${n}" title="${n}" loading="lazy" onerror="payE(this)">`).join("");["pay1","pay3","pay4","pay5"].forEach(i=>{const e=document.getElementById(i);if(e)e.innerHTML=h})}
// ---- Partner airline row ----
const AIRC={"Singapore Airlines":"SQ","Emirates":"EK","Etihad":"EY","Qatar Airways":"QR","Cathay Pacific Airways":"CX","British Airways":"BA","Lufthansa Airlines":"LH","Air France":"AF","Swiss":"LX","KLM":"KL","Virgin Atlantic Airways":"VS","South African Airways":"SA","Qantas Airways":"QF","Air New Zealand":"NZ","Iberia Airlines":"IB","Japan Airlines":"JL","All Nippon Airways":"NH","Thai Airways":"TG"};
// Logos load from a public airline-logo service; if one fails the airline name shows instead. Replace with official brand-kit files when you have them.
const alogo=n=>AIRC[n]?`<img class="alg" src="https://pics.avs.io/200/60/${AIRC[n]}.png" alt="${esc(n)}" title="${esc(n)}" data-c="${AIRC[n]}" loading="lazy" onerror="lgE(this)">`:`<span class="alt">${esc(n)}</span>`;
function lgE(i){if(!i.dataset.k){i.dataset.k=1;i.classList.add("raw");i.src="https://images.kiwi.com/airlines/128x128/"+i.dataset.c+".png"}else i.replaceWith(Object.assign(document.createElement("span"),{className:"alt",textContent:i.alt}))}
// A "go" button close to the edge of its box or the screen: the hover arrow overlaps the label (fading it) instead of poking out.
const edge=b=>{if(b.classList.contains("fare")||matchMedia("(hover:none)").matches)return;const r=b.getBoundingClientRect();let sp=document.documentElement.clientWidth-r.right;
 for(let a=b.parentElement;a&&a!==document.body;a=a.parentElement){const c=getComputedStyle(a);if(parseFloat(c.borderRightWidth)>0||c.overflowX!=="visible")sp=Math.min(sp,a.getBoundingClientRect().right-parseFloat(c.borderRightWidth)-r.right)}
 b.classList.toggle("ov",sp<40)};
["pointerover","focusin"].forEach(t=>document.addEventListener(t,e=>{const b=e.target.closest&&e.target.closest(".btn.go");if(b)edge(b)}));
// Long airline lists show the first few logos and a "+N more" button for the rest.
const LMAX=5;
const lgx=a=>a.length<=LMAX?a.map(alogo).join(""):a.slice(0,LMAX).map(alogo).join("")+`<span class="lx" hidden>${a.slice(LMAX).map(alogo).join("")}</span><button type="button" class="mo" aria-expanded="false" data-n="${a.length-LMAX}">+${a.length-LMAX} More</button>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".mo:not(.stb)");if(!b)return;const x=b.parentNode.querySelector(".lx"),o=x.hidden;x.hidden=!o;b.setAttribute("aria-expanded",String(o));b.textContent=o?"Show Fewer":"+"+b.dataset.n+" More"});
const AIRL=["Singapore Airlines","Emirates","Etihad","Qatar Airways","Cathay Pacific Airways","British Airways","Lufthansa Airlines","Air France","Swiss","KLM","Virgin Atlantic Airways","South African Airways","Qantas Airways","Air New Zealand","Iberia Airlines","Japan Airlines","All Nippon Airways","Thai Airways"];
{const q=document.getElementById("mq");if(q){const li=AIRL.map(x=>`<li>${alogo(x)}</li>`).join("");q.innerHTML=`<ul aria-label="Partner airlines">${li}</ul><ul aria-hidden="true">${li}</ul>`}}
// ---- Listings menu (full-width panel under the header) ----
(()=>{const mn=$("airline-menu"),link=mn.querySelector("a[data-n]");let t=null,mute=0;
 const wide=()=>matchMedia("(min-width:901px)").matches,hov=()=>matchMedia("(hover:hover)").matches&&wide();
 const set=o=>{clearTimeout(t);mn.classList.toggle("open",o);link.setAttribute("aria-expanded",String(o))};
 link.setAttribute("aria-haspopup","true");link.setAttribute("aria-expanded","false");link.setAttribute("aria-controls","mp");
 window.mnShut=()=>set(false);
 // mouse on a wide screen: hover opens it and the link still goes to Listings. Touch or a narrow screen: tapping Listings opens and closes the list (its first link is "Listings overview")
 link.addEventListener("click",e=>{if(!hov()){e.preventDefault();set(!mn.classList.contains("open"))}});
 mn.addEventListener("mouseenter",()=>{if(hov())set(true)});
 mn.addEventListener("mouseleave",()=>{if(hov()){clearTimeout(t);t=setTimeout(()=>set(false),180)}});
 mn.addEventListener("focusin",()=>{if(hov()&&Date.now()>mute)set(true)});
 mn.addEventListener("focusout",e=>{if(hov()&&!mn.contains(e.relatedTarget))set(false)});
 document.addEventListener("keydown",e=>{if(e.key=="Escape"&&mn.classList.contains("open")){const inside=mn.contains(document.activeElement);set(false);mute=Date.now()+400;if(inside)link.focus({preventScroll:true})}});
 document.addEventListener("click",e=>{if(!mn.contains(e.target))set(false)});
 mn.querySelector(".mp").addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
 addEventListener("resize",()=>set(false));
})();
// ---- Quote box on the airline pages: move the same form so typed contact details stay in place ----
const QM=(()=>{let el,home,prev=null,pop=false,bound=false;
 const POP=".cal:not([hidden]),.pxp:not([hidden]),.dl:not([hidden]),.stpop:not([hidden]),.gc",bk=()=>$("bk"),reduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
 function bind(){if(bound)return;bound=true;
  addEventListener("keydown",e=>{if(e.key=="Escape")pop=!!document.querySelector(POP)},true);
  document.addEventListener("keydown",e=>{if(e.key=="Escape"&&el&&el.isConnected&&!el.hidden&&!pop)shut()});
 }
 function show(o){el=$("qm");if(!el)return;bind();prev=o.btn||document.activeElement;
  const hold=el.querySelector(".qm-h"),h=el.closest(".ap-h"),b=bk();
  if(!home){home=document.createComment("bk");b.parentNode.insertBefore(home,b)}
  if(b.parentNode!==hold)hold.appendChild(b);
  $("qm-s").textContent="A quote for "+o.air+". Choose your route, dates and cabin and add your contact details.";
  if(o.fare)fareQuote(o.fare);else{$("t4").children[0].click();if(b.dataset.air!=o.air)bkNote(o.air+" Preferred")}
  b.dataset.air=o.air;
  el.hidden=false;h.classList.add("qo");
  const y=h.getBoundingClientRect().top-72;if(Math.abs(y)>4)scrollTo({top:Math.max(0,scrollY+y),behavior:reduce()?"auto":"smooth"});
  setTimeout(()=>{try{($("fa").value&&$("fb").value?$("ddb"):$("fa")).focus({preventScroll:true})}catch(e){}},40)}
 function shut(nav){const b=bk(),inBox=b&&b.parentNode&&b.parentNode.classList.contains("qm-h");
  if(!inBox&&(!el||el.hidden))return;
  try{gcClear();if(!$("cal").hidden)closeCal();pxClose()}catch(e){}
  if(inBox&&home&&home.parentNode)home.parentNode.insertBefore(b,home);
  if(el){el.hidden=true;const h=el.closest(".ap-h");if(h)h.classList.remove("qo")}
  if(!nav){if(prev&&prev.isConnected)try{prev.focus({preventScroll:true})}catch(e){}}}
 return{show,shut}})();
window.qmShut=()=>QM.shut(true);
// ---- Airline landing pages (layout B: the lowest fare first). Fares come from the rows of the Featured fares list, so the two always agree.
// AIRX: i = [main photo, second photo] (Unsplash photo ids, shown without a credit like the other free-use photos); h/t/l/f/n = the airline's signature product, only where one is
// real, current and widely sought after (checked against the airline's own announcements and recent reviews). An airline without one keeps the plain text.
const AIRX={
"singapore-airlines":{i:["1732976662505-b71d6c7702f3"],m:"C1",h:"Singapore Airlines, from The Private Room to an A380 Suite.",t:"An enclosed suite, and a private room before you fly",l:"On the A380, Singapore Airlines Suites are enclosed private rooms with a separate full-length bed. At Changi, The Private Room serves made-to-order Asian dishes and champagne before departure.",f:[["In the air","A380 Suite: an enclosed private room with a separate full-length bed"],["Dining","Book the Cook lets you pre-order a main course from an extended menu"],["On the ground","The Private Room at Changi: made-to-order Asian dishes and champagne"],["A380 Suites routes","Singapore to London, Singapore to Melbourne and Singapore to Sydney"]]},
"emirates":{i:["1627501691850-db08eb81199a"],m:"C2",h:"Emirates first class, with an onboard Shower Spa.",t:"A private suite, and a shower in the sky",l:"Emirates first class is a private suite, and on the A380 the Shower Spa can be booked with the cabin crew during the flight. Before departure, first class passengers have the Emirates first class lounge.",f:[["In the air","Private first class suite, with the Shower Spa on the A380 by appointment with the cabin crew"],["On the ground","Access to the Emirates first class lounge"]]},
"etihad":{i:["1786200004364-01487886e344"],m:"L6",h:"Etihad, with The Residence on the A380.",t:"A three-room cabin with a butler",l:"The Residence is a three-room cabin on the Etihad A380, with a living room, a bedroom and an ensuite shower. A personal butler trained at the Savoy Butler Academy looks after every detail.",f:[["The cabin","A living room, a bedroom and an ensuite shower"],["Service","A personal butler trained at the Savoy Butler Academy"]]},
"qatar-airways":{i:["1716747936903-2de320700fed"],m:"L1",h:"Qatar Airways Qsuite: business class with a door.",t:"A private business class cabin with a sliding door",l:"Qsuite is the Qatar Airways business class cabin with a sliding door, and a double bed option for two travellers. In Doha, the Al Mourjan lounge has à la carte dining and showers.",f:[["In the air","Qsuite: a sliding door, and a double bed option for two"],["On the ground","Al Mourjan lounge: à la carte dining and showers"]]},
"cathay-pacific":{i:["1732975949642-2cbb90a5fe3a"],m:"C3",h:"Cathay Pacific, with the Aria Suite and The Pier.",t:"The Aria Suite, and The Pier in Hong Kong",l:["Cathay Pacific continues to elevate premium international travel with its Business Class offering and the introduction of its Aria Suite on selected Boeing 777-300ER aircraft.", "Travelers connecting through Hong Kong can also enjoy The Pier Business Class Lounge, one of the airline's signature airport experiences. With premium dining, comfortable seating, shower facilities, and dedicated relaxation spaces, it offers a refined pre-flight experience that complements Cathay Pacific's onboard hospitality."],f:[["In the air","Aria Suite business class on selected Boeing 777-300ER aircraft"],["On the ground","The Pier Business Class Lounge in Hong Kong: dining, showers and relaxation spaces"]]},
"british-airways":{i:["1584084807193-bed442df7a75"],m:"L3",h:"British Airways, starting in The Concorde Room.",t:"A first class lounge with a spa and private cabanas",l:"The Concorde Room at Heathrow Terminal 5 is the British Airways first class lounge, with a full bar, traditional dining, a concierge and a spa. A private cabana with a shower can be reserved before you board.",f:[["Dining","Traditional dining and a full bar"],["Wellbeing","A spa, and private cabanas with showers"],["Service","A concierge in the lounge"]]},
"lufthansa":{i:["1562368305-c68041ff0244"],m:"L4",h:"Lufthansa, starting in the First Class Terminal.",t:"A private terminal in Frankfurt, then a suite with a door",l:"The First Class Terminal in Frankfurt has its own check-in, à la carte dining and a personal assistant. On board, Allegris First suites have floor-to-ceiling walls and a closing door.",f:[["On the ground","Private check-in, à la carte dining and a personal assistant"],["In the air","Allegris First suite: floor-to-ceiling walls and a closing door"]]},
"virgin-atlantic":{i:["1761534852986-44e9ec776e03"],m:"L5",h:"Virgin Atlantic, starting in the Heathrow Clubhouse.",t:"The Upper Class lounge at Heathrow, redesigned in 2026",l:"The Clubhouse at London Heathrow is the Virgin Atlantic lounge built around Upper Class. Its 2026 redesign adds private work studios and a quieter cinema room, and keeps the runway views.",f:[["Work","The Townhouse and The Manor: studios with desks and power points"],["Unwind","A cinema room with acoustic panels and Bluetooth headphone access to the screens"],["Views","A redesigned gallery that keeps its runway views"]]},
"qantas":{i:["1752901499089-13c47bd38216"],m:"L2",h:"Qantas, starting in the First Lounge in Sydney.",t:"A first class lounge with table service",l:"The Qantas First Lounge at Sydney International serves a table-service menu with champagne, and pre-flight spa treatments can be arranged. Access is for Qantas First passengers and top-tier members.",f:[["Dining","A table-service menu, with champagne"],["Wellbeing","Pre-flight spa treatments, arranged with the lounge team"]]},
"japan-airlines":{i:["1752901022771-90a727c45221"],m:"C1",h:"Japan Airlines business class, with a door on the A350-1000.",t:"A private business class suite with its own door",l:"On the A350-1000, every Japan Airlines business class seat is a private suite with its own door, a 24-inch 4K screen and speakers built into the headrest, so you can watch without headphones. A panel outside the door lets you choose Do Not Disturb, and the menus are designed by leading chefs with seasonal ingredients.",f:[["In the air","A private suite with a door, a 24-inch 4K screen and headrest speakers"],["Dining","Chef-designed menus with seasonal ingredients"],["A350-1000 routes","Tokyo Haneda to New York, Dallas/Fort Worth, Los Angeles, London and Paris"]]},
"all-nippon-airways":{i:["1762648136654-7fb4a5955ec5"],m:"C1",h:"ANA, with The Suite and The Room.",t:"First class with a door and a 4K screen, business class with a wide seat",l:"On the Boeing 777-300ER, The Suite is the ANA first class suite, with a door and a 43-inch 4K monitor. The Room, its business class seat, is about twice as wide as ANA's earlier business seat, with flexible partitions for sharing the space with a travelling companion.",f:[["First class","The Suite: a door and a 43-inch 4K monitor"],["Business class","The Room: a wide seat, with flexible partitions for travelling companions"]]},
"thai-airways":{i:["1786549916472-f9552ce1659c"],m:"L1",h:"Thai Airways first class, with a spa before you fly.",t:"A complimentary massage in the Royal First Lounge",l:"In Bangkok, Thai Airways first class passengers have the Royal First Lounge at Suvarnabhumi, with à la carte dining anywhere in the lounge. The Royal Orchid Spa gives each first class passenger a complimentary one-hour treatment.",f:[["Spa","A complimentary one-hour full-body oil massage or Royal Thai massage"],["Dining","À la carte dining anywhere in the lounge, with a formal and a private dining room"]]},
"air-france":{i:["1670995734539-bf175182a6d8"]},
"swiss":{i:["1684014321334-027c93a71baf"]},
"klm":{i:["1761534952472-44ac94286321"]},
"iberia":{i:["1560007635-d813425fc4d4"]},
"air-new-zealand":{i:["1762527550217-35d564caa359"]},
"south-african-airways":{i:["1626894169601-482d26b23f35"],a:"Table Mountain above Cape Town"}};
const upx=(id,w)=>"https://images.unsplash.com/photo-"+id+"?auto=format&fit=crop&w="+w+"&q=75";
// Lounge and cabin pictures for the amenity panel: k = [source, id, what it shows]. They are shown as illustrations of a premium cabin or lounge, not as a specific airline's product (the panel says so).
const MED={C1:["u","1747441977439-f8ded946d957","a business class suite"],C2:["u","1790942050468-8f87449aacc9","a premium cabin lit for the evening"],C3:["p","20250753","a business class seat"],
 L1:["u","1759038086646-caeed927e000","a premium lounge"],L2:["u","1759038087289-ad6d177433bd","a premium lounge"],L3:["u","1692405245790-a9aba01a4fc3","a premium lounge"],L4:["u","1627750673161-02af15c7c722","a premium lounge"],L5:["p","10152891","a premium lounge"],L6:["p","2612117","a premium lounge"]};
const mpx=(m,w)=>m[0]=="p"?"https://images.pexels.com/photos/"+m[1]+"/pexels-photo-"+m[1]+".jpeg?auto=compress&cs=tinysrgb&w="+w:upx(m[1],w);
// Destination pictures for the fare cards: the server's pictures if already loaded, then the hand-picked ones used on the hero and the Featured fares, then the Listings pictures.
const APX={MEL:"1595434971780-79d5c20c5090",MAD:"1539037116277-4db20889f2d4",BCN:"1583422409516-2895a77efded",GVA:"1584200463394-bba4b2117e4d",ZRH:"1620563092215-0fbc6b55cfc5",MUC:"1595867818082-083862f3d630",CPT:"1626894169601-482d26b23f35"};
const dpx=(c,w)=>{const h=PHC.get(c);if(h&&h.url)return h.url;const id=(DPIC[c]||[])[0]||APX[c]||PIC[c];return id?upx(id,w).replace("&q=75","&q=70"):""};
document.addEventListener("click",e=>{const b=e.target.closest(".ap-rm");if(!b)return;const f=b.closest(".ap-fn"),o=b.getAttribute("aria-expanded")!="true";   // fine print: only its first lines show until Read more is pressed
 f.querySelectorAll(".ap-fm").forEach(x=>x.hidden=!o);b.setAttribute("aria-expanded",String(o));b.textContent=o?"Read less":"Read more";(o?f.lastElementChild:f.firstElementChild).append(" ",b)});
function airPage(s){const a=AIRS.find(x=>x[1]==s);if(!a)return;const n=a[0],x=AIRX[s]||{i:[]},usd=v=>Number(v).toLocaleString("en-US"),R=$("air-root");
 const fr=[...document.querySelectorAll("#fares .fs-r")].map(r=>r.dataset).filter(d=>d.al&&d.ap!="0"&&(n==d.al||n.indexOf(d.al)==0||d.al.indexOf(n)==0)).sort((p,q)=>p.px-q.px);
 const price=fr.length?`<div class="ap-px"><small>Fares from</small><b>USD ${usd(fr[0].px)}</b><span>${esc(fr[0].fr)} to ${esc(fr[0].to)} &middot; ${esc(fr[0].cb)} &middot; round trip, plus taxes and fees</span></div>`
  :`<div class="ap-px"><small>Fares on request</small><b class="sm">Tell us where you are flying.</b><span>An advisor will quote ${esc(n)} in business or first class for your route and dates.</span></div>`;
 const seen={},OP=["50% 50%","22% 62%","78% 38%","40% 30%","62% 70%"],cards=fr.slice(0,5).map((d,i)=>{const g=(d.g||"").split(","),u=dpx(d.ta,700),k=seen[d.ta]=(seen[d.ta]||0)+1;return`<button class="ap-fc" type="button" data-i="${i}" data-ta="${esc(d.ta)}"><i class="ap-im" style="background:${g.length==3?`linear-gradient(160deg,${g[0]},${g[1]} 55%,${g[2]})`:"var(--soft)"}">${u?`<img src="${esc(u)}" width="700" height="450" decoding="async" alt="${esc(d.to)} city view" style="object-position:${OP[(k-1)%OP.length]}" loading="lazy" onerror="this.remove()">`:""}</i><span class="ap-fb"><b>${esc(d.fr)} to ${esc(d.to)}</b><span class="ap-c">${esc(d.cb)}</span><span class="ap-f">From</span><span class="ap-p">USD ${usd(d.px)}</span><span class="ap-g">Request this fare &rarr;</span></span></button>`}).join("");
 const fares=fr.length?`<section class="ap-s" id="ap-fares"><div class="ap-gr">${cards}<div class="ap-nl"><b>Not on the list?</b><span>Tell us your route and dates and we will quote ${esc(n)} from wherever you fly.</span><button type="button" data-q="1">Ask an advisor &rarr;</button></div></div><div class="ap-fn"><p>*All fares displayed are in USD, plus taxes, fees and applicable surcharges. All prices are 'from' per person, based on business class weekday travel (Monday to Thursday) from the USA, and depend on the chosen class of service, departure city, airline and route.<span class="ap-fm" hidden> The lowest transatlantic fares are usually from the East Coast, transpacific fares from the West Coast, and fares to Latin America from Florida.</span> <button type="button" class="ap-rm" aria-expanded="false">Read more</button></p><p class="ap-fm" hidden>Fly First Class International is not able to identify some travel partners or itinerary details online so as not to compete directly with the retail sales of our partners. Savings of up to 60% are measured against the full unrestricted published prices of major airlines and may vary based on individual fare rules. Some airlines may impose additional baggage charges. The fares are subject to seat availability in the corresponding booking inventory. Seats are limited and may not be available on all flights and dates. The fares have a flexible booking policy: free exchange and/or cancellation is available now with our partner airlines. In the event of trip cancellation, unless otherwise stated, customers will retain travel credit with the issuing airline for a period determined by the airline's policy, excluding airline fees. In the event of an exchange, a fare difference may apply. The fares and their governing rules are subject to change without prior notice. Other restrictions may apply.</p></div></section>`:"";
 const steps=[["Tell us your trip","Share your route, dates and cabin through the form or by phone."],["Receive your fares","Your advisor returns the best available options with the fare rules explained."],["Approve and ticket","Choose your fare and we issue your tickets and confirm your seats."],["Fly with support","Your advisor stays reachable for changes, delays and upgrades."]];
 const fq=[FAQ[0],FAQ[2],FAQ[3]].map(f=>`<div><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div>`).join("");
 const oth=[...new Set(AIRS.map(y=>y[3]))].map(g=>({g,l:AIRS.filter(y=>y[3]==g&&y[1]!=s)})).filter(c=>c.l.length).map(c=>`<div><h3>${esc(c.g)}</h3><ul>${c.l.map(y=>`<li><a href="/airlines/${y[1]}/">${esc(y[0])}</a></li>`).join("")}</ul></div>`).join("");
 const hs=x.i[0]?`<img class="ap-bg" width="1800" height="1200" src="${upx(x.i[0],1800)}" srcset="${upx(x.i[0],900)} 900w, ${upx(x.i[0],1400)} 1400w, ${upx(x.i[0],2000)} 2000w" sizes="100vw" alt="${esc(x.a||n+" aircraft")}" fetchpriority="high" onerror="this.closest('.ap-h').classList.remove('ph');this.remove()">`:"";
 const md=x.h&&x.m&&MED[x.m]?MED[x.m]:null;
 const feat=x.h?`<section class="ap-ft${md?"":" nm"}">${md?`<figure class="ap-fi"><img src="${mpx(md,1000)}" width="1000" height="667" decoding="async" srcset="${mpx(md,600)} 600w, ${mpx(md,1000)} 1000w" sizes="(max-width:900px) 100vw, 520px" alt="Illustration: ${esc(md[2])}" loading="lazy" onerror="this.closest('.ap-ft').classList.add('nm');this.closest('figure').remove()"><figcaption>Illustrative photo</figcaption></figure>`:""}<div class="ap-fx"><h2>${esc(x.t)}</h2>${[].concat(x.l).map(t=>`<p>${esc(t)}</p>`).join("")}<dl>${x.f.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl></div></section>`:"";
 R.innerHTML=`<div class="ap-h${x.i[0]?" ph":""}">${hs}<div class="w ap-hw"><nav class="ap-bc" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/routes/">Listings</a> <span aria-hidden="true">/</span> <span>${esc(n)}</span></nav><div class="ap-hg"><div class="ap-hl"><div class="ap-lg${n=="Emirates"?" raw":""}">${alogo(n)}</div><h1>${esc(x.h||n+" in business and first class.")}</h1></div><div class="ap-hr">${price}<div class="ap-ac"><button class="ap-cta" type="button" data-q="1">Request a Free Quote</button><span class="ap-ct"><a href="tel:+12122211860">212-221-1860</a><a href="mailto:quote@flyfirstclass.com">quote@flyfirstclass.com</a></span></div></div></div><div class="qm" id="qm" hidden><div class="qm-p" role="group" aria-labelledby="qm-t" tabindex="-1"><button class="qm-x" type="button" aria-label="Close the quote box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="qm-hd"><h2 id="qm-t">Request a free quote</h2><p id="qm-s"></p></div><div class="qm-h"></div></div></div></div></div><div class="w">${feat}${fares}</div><div class="ap-st"><div class="w"><h2>From request to ticket in four steps</h2><div class="ap-sg">${steps.map((y,i)=>`<div><i>${i+1}</i><b>${y[0]}</b><p>${y[1]}</p></div>`).join("")}</div></div></div><div class="w"><div class="ap-fq"><h2>Questions before you book</h2><div class="ap-fl">${fq}</div></div><div class="ap-ot"><h2>Other partner airlines</h2><div class="ap-og">${oth}</div></div></div>`;
 airDest(R);
 R.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>QM.show({air:n,btn:b}));
 R.querySelector(".qm-x").onclick=()=>QM.shut();
 R.querySelectorAll(".ap-fc").forEach(b=>b.onclick=()=>QM.show({air:n,btn:b,fare:fr[+b.dataset.i]}));
}
// Fare cards whose destination has no bundled picture ask the server for it (the same source as the Featured fares), and keep their colour strip if nothing comes back.
async function airDest(R,n=0){const need=[...new Set([...R.querySelectorAll(".ap-fc[data-ta]")].filter(b=>!b.querySelector("img")).map(b=>b.dataset.ta))].filter(c=>c&&!PHC.has(c));
 if(!need.length||n>6)return;
 try{const j=await phAsk(need);if(!j)return;
  R.querySelectorAll(".ap-fc[data-ta]").forEach(b=>{const v=PHC.get(b.dataset.ta),t=b.querySelector(".ap-im");if(!v||!v.url||!t||t.querySelector("img"))return;const im=new Image();im.width=700;im.height=450;im.decoding="async";im.alt=b.querySelector("b").textContent.split(" to ")[1]+" city view";im.onload=()=>{if(!t.querySelector("img"))t.appendChild(im)};im.src=v.url});
  if(j.pending&&j.pending.length)setTimeout(()=>airDest(R,n+1),3500)}catch(e){}}
ty();rc();window.__rd=1;try{if(sessionStorage.getItem("ffc-restore")){sessionStorage.removeItem("ffc-restore");restoreBK()}}catch(e){}go();
