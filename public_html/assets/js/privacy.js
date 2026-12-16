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
// ---- Legal pages: the index jumps to a clause and follows the reader ----
{const pages=["terms","privacy"];let until=0;   // after a click the clicked clause stays marked while the page scrolls to it
 document.addEventListener("click",e=>{const a=e.target.closest("[data-j]");if(!a)return;e.preventDefault();const t=$(a.dataset.j);if(t){until=Date.now()+1300;t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});mark(a.closest("ol"),a.closest("li"))}});
 const mark=(ol,li)=>{if(!ol||!li)return;[...ol.children].forEach(x=>x.classList.toggle("on",x==li))};
 const spy=()=>{if(Date.now()<until)return;pages.forEach(p=>{const pg=$("p-"+p);if(!pg||pg.hidden)return;const secs=[...pg.querySelectorAll(".lx-sec")];let cur=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<=140)cur=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=secs.length-1;const ol=pg.querySelector(".lx-idx ol");mark(ol,ol.children[cur])})};
 addEventListener("scroll",spy,{passive:true});addEventListener("hashchange",spy)}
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
window.__rd=1;go();
