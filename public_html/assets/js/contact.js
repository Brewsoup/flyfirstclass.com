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
// ---- Date helpers ----
const pad=n=>String(n).padStart(2,"0"),isoD=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),TODAY=isoD(new Date());
const dfm=(d,y)=>new Date(d+"T00:00").toLocaleDateString("en-GB",y?{day:"numeric",month:"short",year:"numeric"}:{day:"numeric",month:"short"});
const drl=(a,b,y)=>b&&b!=a?dfm(a,y)+" to "+dfm(b,y):dfm(a,y);
// ---- Passenger count helpers ----
const PXMAX=9,PX={a:1,k:0};
const paxText=(a,k)=>a+(a==1?" adult":" adults")+(k?", "+k+(k==1?" child":" children"):"");
const PXBIG="Up to 9 travellers per booking. For a larger group, mention it in your message and your advisor will arrange it.";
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
// ---- Contact page: the message box hint follows the trip ----
// Message box hint follows the trip: one wording when a route is chosen (the trip summary box is showing), another (with a booking page link) when it is not.
{const m=$("m"),rc=$("rc");if(m&&rc){const PH_T="Anything else we should know? Tell us about flexible dates, a preferred airline, seat or cabin preferences, or any special assistance you need.";const w=document.createElement("div");w.className="mw";m.parentNode.insertBefore(w,m);w.appendChild(m);const ov=document.createElement("div");ov.className="mph";ov.id="mph";m.setAttribute("aria-describedby","mph");ov.innerHTML='Need help or have a question? Ask us anything here. If you would like a quote, please choose your route on the <a href="/#bk" tabindex="-1">booking page</a>.';w.appendChild(ov);const sbt=document.querySelector("#cf button[type=submit]");const pad=()=>{const c=getComputedStyle(m);ov.style.padding=c.paddingTop+" "+c.paddingRight+" "+c.paddingBottom+" "+c.paddingLeft;ov.style.border=c.borderTopWidth+" solid transparent";ov.style.font=c.font;ov.style.lineHeight=c.lineHeight;ov.style.letterSpacing=c.letterSpacing};let none=true;const vis=()=>{ov.hidden=!(none&&!m.value)};const upd=()=>{const t=!rc.hidden&&rc.textContent.trim();none=!t;m.placeholder=t?PH_T:"";pad();vis();if(sbt&&!sbt.disabled)sbt.textContent=t?"Send My Request":"Send"};window.ffcHint=upd;upd();addEventListener("resize",pad);m.addEventListener("input",vis);setInterval(vis,400);ov.querySelector("a").addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();if(location.pathname.replace(/index\.html$/,"").replace(/\/*$/,"/")==="/"){const b=$("bk");if(b)b.scrollIntoView({behavior:"smooth",block:"center"})}else location.href="/#bk"});new MutationObserver(upd).observe(rc,{attributes:true,attributeFilter:["hidden"],childList:true,subtree:true,characterData:true})}}
// What another page left for the Contact page.
function applyContactHints(){if(curRoute()!="contact")return;
 let v=null;try{v=JSON.parse(sessionStorage.getItem("ffc-act")||"null");sessionStorage.removeItem("ffc-act")}catch(e){}
 if(!v)return;
 if(!v.r){ACTREF=null;ACTKIND="";$("m").value=v.m||"";return}
 ACTREF=v.r.ref;ACTKIND=v.k;setBK(bkOf(v.r));fillContact(v.r.contact);$("m").value=(v.m?v.m+" ":"")+"Reference: "+v.r.ref}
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
// ---- Contact submit ----
// The contact page is the one place that may check as soon as the visitor starts using the form, so the pass is ready by the time Send is pressed.
$("cf").addEventListener("focusin",()=>{gToken(1).catch(()=>{})},{once:true});
// Required boxes on the contact form: every empty or wrong one turns red with a "!" beside its label; the first is focused.
function cfMark(el,on){el.classList.toggle("bad",on);el.setAttribute("aria-invalid",String(on));const l=document.querySelector(`label[for="${el.id}"]`);if(l)l.classList.toggle("bad",on)}
function cfCheck(noPhoneOk){const bad=[];
 for(const i of["fn","ln","e"]){const el=$(i),ok=!!el.value.trim()&&(i!="e"||el.checkValidity());cfMark(el,!ok);if(!ok)bad.push(el)}
 const pOk=noPhoneOk&&!$("p").value.trim()?($("pe").hidden=true,true):vp(true);cfMark($("p"),!pOk);if(!pOk)bad.push($("p"));
 return bad}
$("cf").addEventListener("input",e=>{const el=e.target;if(!el.classList||!el.classList.contains("bad"))return;
 if(el.id=="p"){if($("pe").hidden)cfMark(el,false)}else if(el.value.trim()&&(el.id!="e"||el.checkValidity()))cfMark(el,false)});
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
// ---- Contact submit handler ----
$("cf").onsubmit=async e=>{e.preventDefault();
 // The phone number is required from people. An AI assistant is asked for it once (AGPH) and may then send without it.
 let ag=0;if(!$("p").value.trim()&&phReq()){try{if(await gToken(1))ag=gAgent()}catch(x){}}
 const bad=cfCheck(ag&&CFPH);
 if(bad.length){if(ag&&!CFPH&&bad.includes($("p"))){CFPH=true;$("pe").textContent=AGPH;$("pe").hidden=false}bad[0].focus();return}
 if(await gToken(1)===null){$("ok").classList.remove("sr");$("ok").textContent=GMSG;$("ok").hidden=false;return}
 const d=new FormData($("cf")),ph=e164(),sb=$("cf").querySelector("button[type=submit]"),lab=sb.textContent;
 if(sb.disabled)return;sb.disabled=true;sb.textContent="Sending...";$("ok").hidden=true;$("ok").classList.remove("sr");
 try{
  const act=!!ACTREF,trip=!act&&!!BK;   // a quote request has a trip; a plain message does not
  let ref=ACTREF||"",rec=REQ;
  if(!ref){rec=await RQ.create({hp:d.get("website")||"",ft:window.__ft0?Date.now()-window.__ft0:null,ref:BK&&!BK.saved?BK.ref:"",trip:BK?tripOf(BK):{},contact:{first:d.get("fn"),middle:d.get("mn"),last:d.get("ln"),email:d.get("e"),phone:ph},message:d.get("m")||"",newsletter:!!d.get("nl"),nlAuto:NLAUTO&&!d.get("nl")},$("cf"));if(rec.limit){$("ok").classList.remove("sr");$("ok").textContent=rec.error;$("ok").hidden=false;focusStatus($("ok"));return}ref=rec.ref;
   if(trip){REQ=rec;lastSet(rec);setBK({...BK,ref,saved:true})}}   // only a quote request is shown to the visitor with its reference ID
  const res=!act&&rec.unsent===false?{ok:true}:await sendQuote(act?(ACTKIND||"adv"):"new",ref,d,ph,act?{}:{updated:rec.updated,trip:rec.trip});
  if(!res.ok){
   if(act){$("ok").textContent="We could not confirm delivery. "+(res.error||GMSG);$("ok").hidden=false;focusStatus($("ok"));return}
   return deliveryError($("ok"),rec,res,d.get("m"))}
  delete $("cf").retry;if(!act)rec.unsent=false;
  $("ok").textContent=(act?"Thank you. Your message about "+ref+" has been sent to our team.":trip?"Thank you. Your request has been sent to our team. Your reference ID is "+ref+".":"Thank you. Your message has been sent to our team.")+" We will reply to "+d.get("e")+".";$("ok").classList.add("sr");   // not shown on screen: the thank-you page replaces it; kept as a status line for screen readers
   if(trip)trkLead(BK);   // analytics: quote request with a route
   if(act&&d.get("nl"))srv("POST","/api/subscribe",{email:(d.get("e")||"").trim(),first:(d.get("fn")||"").trim(),source:"contact",consent:true,hp:"",ft:window.__ft0?Date.now()-window.__ft0:null}).catch(()=>{});   // a message about an existing request makes no new request, so the ticked box subscribes on its own
   if((d.get("nl")||NLAUTO&&!act)&&window.nlQuoteDone)nlQuoteDone();
   tyShow({k:trip?"thanks":"thanksm",act,first:(d.get("fn")||"").trim(),email:(d.get("e")||"").trim(),ref,trip:trip?((REQ&&REQ.ref==ref&&REQ.trip&&REQ.trip.from)?REQ.trip:tripOf(BK)):null})
  $("ok").hidden=false;ACTREF=null;ACTKIND="";window.__cprNo=1;$("cpr").hidden=true
 }finally{sb.disabled=false;sb.textContent=lab;if(window.ffcHint)window.ffcHint()}};
setTimeout(()=>{try{phSync()}catch(e){}},0);
// ---- Thank-you pages: shown after Send my request. Nothing is stored for them; opening one directly goes back to the home page ----
window.TY=null;
// Same questions as the FAQ on the Services page (keep them in step).
// ---- FAQ data (the thank-you pages and the airline pages) ----
const FAQ=[["How can your fares be up to 70% lower?","We negotiate private fares directly with airlines and in volume, so premium cabins can cost far less than the published market fare. Savings of up to 70% vary by route, date and availability."],["How long have you been in business?","For more than 20 years. In that time we have built lasting airline relationships and grown alongside the clients we serve."],["Are these genuine airline tickets?","Yes. Tickets are issued for the airline you choose, and your quote lists the fare rules before you commit."],["Can I change or cancel a booking?","Tickets can be changed within one year of the issue date, subject to seat availability. They are not refundable. Our Terms of Service set out the full ticket rules."],["How quickly will I get a quote?","Send your route and dates through the contact form. An advisor will reply with available fares within 24 hours."],["Do you book for assistants and families?","Yes. We can book for executive assistants, partners, family and groups, and keep every detail private."]];
const faqH=o=>FAQ.map(([q,a],i)=>`<details${o=="all"||(o==1&&i==0)?" open":""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
// ---- Thank-you pages: FAQ and clauses ----
$("ty-faq").innerHTML=faqH(1);$("tm-faq").innerHTML=faqH("all");
if($("lx-t6c")){$("ty-c6").innerHTML=$("lx-t6c").innerHTML;$("ty-c7").innerHTML=$("lx-t7c").innerHTML}   // pages that do not carry the Terms get the clauses printed in by the build   // clauses 6 and 7 are printed in full from the Terms, so they always match
const tyAt=()=>new Date().toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
function tyShow(T){T.at=tyAt();window.TY=T;const nm=T.first?", "+T.first:"";
 if(T.k=="thanks"){const t=T.trip||{},it=(k,v)=>v?`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`:"";
  $("ty-nm").textContent=nm;$("ty-em").textContent=T.email;$("ty-id").textContent=T.ref;$("ty-cp").dataset.copy=T.ref;
  $("ty-dl").innerHTML=it("Route",[t.from,t.to,...(t.via||[])].filter(Boolean).join(" \u2192 "))+it("Stops",stS(t.stops))+it("Cabin",t.cabin)+it("Trip type",t.type)+it(t.flex&&t.dep2?"Departure window":"Departing",t.dep?drl(t.dep,t.dep2,1):"To be confirmed")+((t.ret||t.type=="Round-trip")?it(t.flex&&t.ret2?"Return window":"Returning",t.ret?drl(t.ret,t.ret2,1):"To be confirmed"):"")+it("Travellers",t.adults?paxText(t.adults,t.children||0):"");
  $("ty-at").textContent="Sent "+T.at+". Save your reference ID before you leave this page."}
 else{$("tm-nm").textContent=nm;$("tm-em").textContent=T.email;$("tm-at").textContent="Sent "+T.at;$("tm-q").hidden=!!T.act}   // a message about an existing request already has its ID, so it is not asked about a quote
 history.pushState(null,"","#"+T.k);go();$(T.k=="thanks"?"ty-h":"tm-h").focus({preventScroll:true})}
document.addEventListener("click",e=>{if(!e.target.closest("[data-quote]"))return;e.preventDefault();if(!here("home")){fillLater({k:"focus"});return}hs("pushState",RP.home,"home");go();$("t4").children[0].click();setTimeout(()=>{$("fa").scrollIntoView({block:"center"});$("fa").focus()},60)});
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
// ---- Contact page: a visitor who already sent a request is offered the chance to modify it instead of sending another ----
window.cprShow=function(){const box=$("cpr");if(!box)return;const o=lastGet();
 if(!o||ACTREF||window.__cprNo){box.hidden=true;box.innerHTML="";return}
 const rt=[o.from,o.to].filter(Boolean).map(esc).join(" to ");
 box.innerHTML=`<b id="cprh">Would you like to modify your booking request?</b><p>You have a saved request${rt?` for <strong>${rt}</strong>`:""} (reference <strong class="rf">${cpl(o.ref)}</strong>). If your plans have changed, update that request instead of sending a new one.</p><div class="mpb"><button class="btn" type="button" id="cpm">Modify My Request</button><button class="btn" type="button" id="cpn">No, Send a New Request</button><button class="btn" type="button" id="cpf">Forget It on This Device</button></div>`;
 box.setAttribute("role","group");box.setAttribute("aria-labelledby","cprh");box.hidden=false};
const cprNo=()=>{window.__cprNo=1;$("cpr").hidden=true;$("fn").focus()};
function cprForget(){lastForget();cprNo()}
function cprModify(){if(!lastGet())return window.cprShow();mgGo(true)}   // editing a request always happens on the Manage Booking page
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
// ---- Modify request ----
let ED=null;
const edHTML=r=>{const t=r.trip||{},c=r.contact||{},v=x=>esc(x||"");
 return`<form class="ed" id="edf" novalidate><h4>Modify your request</h4><div class="eg"><div><label for="efa">Leaving from</label><input id="efa" value="${v(t.from)}" autocomplete="off"></div><div><label for="efb">Destination 1</label><input id="efb" value="${v(t.to)}" autocomplete="off"></div>
<div class="edx" id="edx"><div class="egd" id="edl"></div><div class="mca"><button type="button" class="btn sm" id="eda">Add Another Destination</button><span id="edn"></span></div></div>
<div><label for="ety">Trip type</label><select id="ety"><option value="One way">One way</option><option value="Multi-city">Multi-city</option><option value="Round-trip">Round-trip</option></select></div><div><label for="ecb">Cabin</label><select id="ecb"><option value="First class">First class</option><option value="Business class">Business class</option></select></div>
<div><label for="eac">Adults</label><input id="eac" type="number" min="1" max="9" value="${t.adults||1}"></div><div><label for="eck">Children</label><input id="eck" type="number" min="0" max="8" value="${t.children||0}"></div>
<div><label for="edd">Departing</label><input id="edd" type="date" min="${TODAY}" value="${v(t.dep)}"></div><div><label for="erd">Returning</label><input id="erd" type="date" min="${TODAY}" value="${v(t.ret)}"></div>
<div class="ec1"><label for="efn">First name</label><input id="efn" value="${v(c.first)}" autocomplete="off"></div><div><label for="emn">Middle name <span>(optional)</span></label><input id="emn" value="${v(c.middle)}" autocomplete="off"></div><div><label for="eln">Last name</label><input id="eln" value="${v(c.last)}" autocomplete="off"></div>
<div class="sp2"><label for="eem">Email</label><input id="eem" type="email" value="${v(c.email)}" autocomplete="off"></div><div><label for="eph">Phone</label><input id="eph" type="tel" placeholder="+852 1234 5678" value="${v(phShow(c.phone))}" autocomplete="off"></div></div>
<div class="ecm"><label for="ecm">Comments for your advisor <span>(optional)</span></label><textarea id="ecm" rows="3" maxlength="1500" placeholder="Anything your advisor should know about these changes"></textarea><p>Sent to your advisor when you choose Save and Send.</p></div>
<p class="err" id="ede" role="alert" hidden></p><div class="edb"><button class="btn" type="submit" id="eds">Save and Send</button><button class="btn o" type="button" id="edc">Cancel</button></div></form>`};
function openEd(f){if(!REQ)return;if(curRoute()!="manage"){mgGo(true);return}   // changing a request always happens on the Manage Booking page
 const old=$("edf");if(old)old.remove();$("mg-nt").hidden=true;$("mg-ed").innerHTML=edHTML(REQ);$("mg-ed").hidden=false;$("mg-card").classList.add("editing");const t=REQ.trip||{};
 ["efa","efb"].forEach(i=>ac($(i)));ED=DL($("edl"),$("eda"),$("edn"),"ec");(t.via||[]).forEach(x=>ED.put(x));
 $("ety").value=["One way","Multi-city","Round-trip"].includes(t.type)?t.type:(t.type=="Return"?"Round-trip":"One way");if([...$("ecb").options].some(o=>o.value==t.cabin))$("ecb").value=t.cabin;
 const tg=()=>{const m=$("ety").value=="Multi-city";$("edx").hidden=!m;if(m&&!ED.n())ED.put("");$("erd").disabled=$("ety").value=="One way"};$("ety").onchange=tg;tg();
 const fld=$(f=="contact"?"efn":"efa");$("mg-card").scrollIntoView({block:"start"});if(f=="contact")fld.scrollIntoView({block:"center"});fld.focus({preventScroll:true})}
function closeEd(){$("mg-nt").hidden=!$("mg-nt").textContent;const f=$("edf");if(f)f.remove();$("mg-ed").hidden=true;$("mg-card").classList.remove("editing");const b=document.querySelector('#mg-pn-trip [data-mg="edit"]');if(b)b.focus()}
// What changed between two versions of a request: [label, was, now].
function chgList(o,n){const a=o.trip||{},b=n.trip||{},c=o.contact||{},d=n.contact||{},L=[],ch=(k,x,y)=>{if((x||"")!==(y||""))L.push([k,x||"not set",y||"not set"])},rt=t=>[t.from,t.to,...(t.via||[])].filter(Boolean).join(" > "),px=t=>t.adults?paxText(t.adults,t.children||0):"",dt=(x,y)=>x?drl(x,y,1):"";
 ch("Route",rt(a),rt(b));ch("Stops",stS(a.stops),stS(b.stops));ch("Cabin",a.cabin,b.cabin);ch("Trip type",a.type,b.type);ch("Passengers",px(a),px(b));ch("Departing",dt(a.dep,a.dep2),dt(b.dep,b.dep2));ch("Returning",dt(a.ret,a.ret2),dt(b.ret,b.ret2));ch("Name",whoName(c),whoName(d));ch("Email",c.email,d.email);ch("Phone",c.phone,d.phone);return L}
async function saveEd(e){e.preventDefault();if($("eds").disabled)return;
 const E=$("ede"),err=m=>{E.textContent=m;E.hidden=false;focusStatus(E)},old=REQ.trip||{};E.hidden=true;
 const fa=okPlace($("efa").value),fb=okPlace($("efb").value);if(!fa||!fb)return err("Please choose the departure and destination from the list.");
 const ty2=$("ety").value,xs=ty2=="Multi-city"?ED.get():[],xc=xs.map(i=>okPlace(i.value));if(xc.some(c=>!c))return err("Please choose each extra destination from the list, or remove it.");
 if(ty2=="Multi-city"&&!xc.length)return err("Please add at least one more destination for a multi-city trip.");
 const route=[fa,fb,...xc];if(route.some((c,i)=>i&&route[i-1]==c))return err("Choose a different airport for each consecutive stop.");
 const dep=$("edd").value,ret=ty2=="One way"?"":$("erd").value;
 if(ty2=="Round-trip"&&(!dep||!ret))return err("Please select a date to leave and a date to return.");
 if(dep&&ret&&ret<dep)return err("The return date must be on or after the departure date.");
 const a=$("eac").valueAsNumber,k=$("eck").valueAsNumber,em=$("eem").value.trim();
 if(!Number.isInteger(a)||a<1||a>9)return err("Enter a whole number of adults from 1 to 9.");
 if(!Number.isInteger(k)||k<0||k>8)return err("Enter a whole number of children from 0 to 8.");
 if(a+k>9)return err("Choose up to 9 passengers in total.");
 if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return err("Please enter a valid email address.");
 if(!em)return err("Please enter your email address so your advisor can reply.");
 let ph=$("eph").value.trim();if(ph){const dg=ph.replace(/\D/g,"");let n=null;try{if(LP)n=LP.parsePhoneNumberFromString(intl(ph),cs.value)}catch(x){}
  if(LP){if(!n||!n.isValid())return err("Please enter a valid phone number, with the country code if it is not in "+CN(cs.value)+".");ph=n.number}else{if(dg.length<7||dg.length>15)return err("Please enter a phone number with 7 to 15 digits.");ph=(/^(\+|00)/.test(ph)?"+":"+"+cc(cs.value))+dg.replace(/^0+/,"")}}
 const dep2=dep&&dep==old.dep?old.dep2||"":"",ret2=ret&&ret==old.ret?old.ret2||"":"";
 const patch={trip:{from:nm(fa),to:nm(fb),via:xc.map(nm),...(old.stops&&cd(old.from)==fa&&cd(old.to)==fb&&!xc.length?{stops:old.stops}:{}),cabin:$("ecb").value,type:ty2,adults:a,children:k,dep,dep2,ret,ret2,flex:!!(dep2||ret2)},contact:{first:$("efn").value.trim(),middle:$("emn").value.trim(),last:$("eln").value.trim(),email:em,phone:ph}};
 const L=chgList(REQ,patch),cm=$("ecm").value.trim();
 if(cm){patch.message=[REQ.message,"Comments:\n"+cm].filter(Boolean).join("\n\n");
  if([...patch.message].length>3000)return err("Your saved message and comments exceed 3,000 characters. Please shorten the comment or contact your advisor separately.")}
 if(!L.length&&!cm&&!REQ.unsent)return err("Change a detail or add a comment first, then choose Save and Send.");
 const bs=[...$("edf").querySelectorAll(".edb button")],sb=$("eds"),lab=sb.textContent;bs.forEach(x=>x.disabled=true);sb.textContent="Sending...";
 const before=REQ,live=await RQ.get(before.ref);
 if(REQ!==before)return;
 if(live&&!live.limit&&live.updated!=before.updated){bs.forEach(x=>x.disabled=false);sb.textContent=lab;return err("This request changed elsewhere. Reopen it to review the latest details before editing.")}
 const r=(!live||live.limit||!L.length&&!cm)?live:await RQ.put(before.ref,{...patch,updated:before.updated});
 if(REQ!==before)return;
 if(!r||r.limit){bs.forEach(x=>x.disabled=false);sb.textContent=lab;return err(r?r.error:"We couldn't save your changes. Please check your request and try again.")}
 REQ=r;lastSet(r);if(!r.unsent)return renderAll("Your advisor already has this request.");await deliverEd(r,L)}
async function retryEd(b){if(!REQ||b.disabled)return;b.disabled=true;const ref=REQ.ref,r=await RQ.get(ref);
 if(!REQ||REQ.ref!=ref||$("edf")){b.disabled=false;return}
 if(!r||r.limit)return renderAll(r?r.error:"We couldn't check delivery. Please try again.");
 if(r.updated!=REQ.updated||!r.unsent){REQ=r;return renderAll(r.unsent?"Your request changed. Review it before sending.":"Your advisor already has this request.")}
 REQ=r;await deliverEd(r,[])}
async function deliverEd(r,L){
 const c=r.contact||{},kind=L.length||r.change?"chg":"new";
 const msg=[r.message,L.length?"Changes:\n"+L.map(x=>"- "+x[0]+": was "+x[1]+", now "+x[2]).join("\n"):""].filter(Boolean).join("\n\n");
 const d=new FormData();d.set("fn",c.first||"");d.set("mn",c.middle||"");d.set("ln",c.last||"");d.set("e",c.email||"");d.set("m",msg);
 const res=await sendQuote(kind,r.ref,d,c.phone||"",{trip:r.trip,ft:null,updated:r.updated});
 if(REQ!==r)return;
 if(res.ok){r.unsent=false;renderAll("Saved and sent. Your advisor has your request and will reply to "+c.email+".")}
 else{r.unsent=true;renderAll("Saved. We couldn't confirm delivery. "+res.error,recoveryMail(r,msg))}}
// ---- Manage Booking page (/manage-booking/): the open request, its editor, and Request History ----
// Every route to changing a request ends here: the booking box, the contact page's "Modify My Request" and "Edit" links, and the Change button.
const MGTY={"One way":"One-Way","Round-trip":"Round-Trip","Multi-city":"Multi-City","Return":"Round-Trip"};
const mgCab=c=>String(c||"").replace(/\b\w/g,m=>m.toUpperCase());
const mgPlace=p=>{p=String(p||"");return{code:cd(p)||"",city:p.replace(/\s*\([A-Za-z]{3}\)\s*$/,"").trim()||p}};
const mgDay=d=>new Date(d+"T00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).replace(",","");
const mgWhen=(a,b,fl)=>!a?"To be confirmed":(fl&&b&&b!=a?drl(a,b,1):mgDay(a));
const ARW='<svg class="ar" width="16" height="12" viewBox="0 0 18 12" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h15M11 1l5 5-5 5"/></svg>';
const MGLOGO='<svg width="18" height="18" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 21 27 5 21 25 15 18Z" fill="#c9b27c"/><path d="M15 18 27 5 11 16Z" fill="#8a6d2f"/></svg>';
let MGTAB="trip",MGEDIT=false,MGH=false;
function mgRoute(t){const ps=[t.from,t.to,...(t.via||[])].filter(Boolean).map(mgPlace);
 if(!ps.length)return`<div class="mg-none">Trip details to be confirmed.</div>`;
 const pt=(p,r)=>`<div class="mg-pt${r?" r":""}"><b>${esc(p.code||p.city)}</b>${p.code?`<span>${esc(p.city)}</span>`:""}</div>`,cn=`<div class="mg-cn" aria-hidden="true"><i></i>${MGLOGO}<i></i></div>`;
 if(ps.length==1)return`<div class="mg-route one">${pt(ps[0])}</div>`;
 if(ps.length==2)return`<div class="mg-route">${pt(ps[0])}${cn}${pt(ps[1],1)}</div>`;
 return`<div class="mg-chain">${ps.map((p,i)=>(i?cn:"")+pt(p)).join("")}</div>`}
function mgDetails(r){const t=r.trip||{},legs=[t.from,t.to,...(t.via||[])].filter(Boolean).length-1,multi=t.type=="Multi-city"||(t.via||[]).length>0,rt=t.type=="Round-trip"||t.type=="Return",it=(k,v)=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
 return`<dl class="mg-dl">`+it(t.flex&&t.dep2?"Departure window":"Departing",mgWhen(t.dep,t.dep2,t.flex))
  +(multi?it("Trip","Multi-city, "+Math.max(1,legs)+(legs==1?" flight":" flights")):"")
  +(rt||t.ret?it(t.flex&&t.ret2?"Return window":"Returning",mgWhen(t.ret,t.ret2,t.flex)):multi?"":it("Trip","One way"))
  +it("Cabin",mgCab(t.cabin)||"To be confirmed")+it("Travellers",t.adults?paxText(t.adults,t.children||0):"To be confirmed")+it("Flexible dates",t.flex?"Yes":"No")+it("Stops",t.stops?stS(t.stops):"No preference")+`</dl>`}
function mgContact(r){const c=r.contact||{},it=(k,v)=>`<div><dt>${k}</dt><dd>${v?esc(v):"Not given"}</dd></div>`;
 return`<dl class="mg-dl first">`+it("Name",whoName(c))+it("Email",c.email)+it("Phone",phShow(c.phone))+(r.message?`<div class="all"><dt>Your message</dt><dd class="msg">${esc(r.message)}</dd></div>`:"")+`</dl><div class="mg-strip"><span>Your advisor replies to this email address.</span><button type="button" class="mg-go" data-mg="editc">Edit Contact Details${ARW}</button></div>`}
function mgRender(note,mail){const has=!!REQ,f=$("edf");if(f)f.remove();$("mg-ed").hidden=true;$("mg-card").classList.remove("editing");
 $("mg-find").hidden=has;$("mg-view").hidden=!has;$("mg-ref").hidden=!has;$("mg-bcr").hidden=!has;
 const nt=$("mg-nt"),pending=has&&REQ.unsent;if(note||pending){nt.innerHTML=esc(note||"Your latest request is saved. Delivery has not been confirmed.")+(pending?' <button type="button" class="mg-go" data-mg="send">Send to your advisor</button>':"")+(mail?` <a href="${esc(mail)}">Email it to quote@flyfirstclass.com</a>`:"");nt.hidden=false;if(pending){const b=nt.querySelector("[data-mg=send]");b.onclick=()=>retryEd(b)}}else{nt.hidden=true;nt.textContent=""}
 if(!has){$("mg-eb").textContent="Manage Booking";$("mg-h").textContent="Manage your booking";$("mg-hsw").appendChild($("mg-hs"));$("mg-hsw").hidden=!HS.open;$("mg-hst").setAttribute("aria-expanded",String(HS.open));hsRender();return}
 const r=REQ,t=r.trip||{};
 $("mg-eb").textContent=[MGTY[t.type]||t.type,mgCab(t.cabin),t.adults?paxText(t.adults,t.children||0):""].filter(Boolean).join(" · ");
 $("mg-h").textContent=[t.from,t.to,...(t.via||[])].filter(Boolean).map(p=>mgPlace(p).city).join(" to ")||"Your request";
 $("mg-rid").textContent=r.ref;$("mg-cp").dataset.copy=r.ref;$("mg-bcv").textContent=r.ref;$("mg-adv-r").textContent=r.ref;
 $("mg-pn-trip").innerHTML=mgRoute(t)+mgDetails(r)+`<div class="mg-strip"><span>Saved until ${dlong(r.exp)}</span><button type="button" class="mg-go" data-mg="edit">Edit Trip Details${ARW}</button></div>`;
 $("mg-pn-contact").innerHTML=mgContact(r);$("mg-pn-hist").appendChild($("mg-hs"));$("mg-hsw").hidden=true;hsRender();mgTab(MGTAB);if(note)focusStatus(nt)}
function mgTab(n){MGTAB=n;["trip","contact","hist"].forEach(k=>{const on=k==n,b=$("mgt-"+k);b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;$("mg-pn-"+k).hidden=!on})}
if(document.getElementById("mg-tabs")){$("mg-tabs").addEventListener("keydown",e=>{if(e.key!="ArrowRight"&&e.key!="ArrowLeft")return;const L=["trip","contact","hist"],i=L.indexOf(MGTAB),n=L[(i+(e.key=="ArrowRight"?1:-1)+L.length)%L.length];e.preventDefault();mgTab(n);$("mgt-"+n).focus()});}
function mgGo(edit){MGEDIT=!!edit;if(curRoute()=="manage")window.mgShow();else{try{sessionStorage.setItem("ffc-mgedit",edit?"1":"")}catch(e){}goTo("manage")}}   // the Manage page is its own address: the wish to edit is kept across the page load
function mgClose(){REQ=null;ACTREF=null;ACTKIND="";lastForget();MGTAB="trip";mgRender();$("mg-h").focus({preventScroll:true});scrollTo(0,0)}
// Called each time the page is shown. A request already open stays; otherwise the last one opened on this device is loaded; otherwise the lookup box is shown.
window.mgShow=async function(){let edit=MGEDIT;const hist=MGH;MGEDIT=false;MGH=false;try{if(sessionStorage.getItem("ffc-mgedit")){edit=true;sessionStorage.removeItem("ffc-mgedit")}}catch(e){}
 if(!REQ){const o=lastGet();if(o){$("mg-find").hidden=true;$("mg-view").hidden=true;$("mg-h").textContent="Loading your request";
   const r=await RQ.get(o.ref);if(r&&!r.limit){REQ=r;lastSet(r)}else if(!r)lastForget()}}
 if(hist&&REQ)MGTAB="hist";   // arrived by "No Reference ID?": show the history, even when a request is already open
 mgRender();if(REQ&&edit)openEd();
 else if(hist||(!REQ&&HS.open))setTimeout(()=>{const f=$("hsq");if(f)f.focus({preventScroll:true})},60);
 else{const h=$("mg-h");if(h)h.focus({preventScroll:true})}};
// ---- Accepted cards (logos shown greyed out; the name shows if a logo cannot load) ----
const PAY=[["Visa","visa"],["Mastercard","mastercard"],["American Express","amex"],["Discover","discover"],["JCB","jcb"]];
function payE(i){i.replaceWith(Object.assign(document.createElement("span"),{textContent:i.alt}))}
{const h=PAY.map(([n,f])=>`<img src="https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons@main/flat/${f}.svg" width="780" height="500" decoding="async" alt="${n}" title="${n}" loading="lazy" onerror="payE(this)">`).join("");["pay1","pay3","pay4","pay5"].forEach(i=>{const e=document.getElementById(i);if(e)e.innerHTML=h})}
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
rc();window.__rd=1;try{applyContactHints()}catch(e){}go();
