"""Apply the audit fixes to the mirrored Fareed demo build.

Copies source-mirror/original -> source-mirror/fixed, then patches app.js, app.css,
index.html and sw.js. Every patch must match exactly the expected number of times,
otherwise the script stops, so nothing is changed in the wrong place.

Run:  python -I tools/apply_fixes.py   (from source-mirror/)
"""
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORIG = ROOT / "original"
FIXED = ROOT / "fixed"
BUILD = "fix8-20261203"

NL = "\n"


def patch(text, name, old, new, count=1):
    found = text.count(old)
    if found != count:
        sys.exit(f"[FAIL] {name}: expected {count} match(es), found {found}")
    print(f"[ok] {name}")
    return text.replace(old, new)


JS = [
    # --- Print -----------------------------------------------------------------
    ("Print footer shows &amp;amp; (CSS string was HTML-escaped)",
     'a=Je(oe().print.footerText);return`',
     r'a=String(oe().print.footerText??"").replace(/["\\]/g,"").replace(/\s+/g," ");return`'),
    ("Print waits for the Poppins font (blank text in Chrome print preview)",
     'Promise.all(c.map(u=>u.complete?Promise.resolve():new Promise(m=>(u.onload=()=>m(),u.onerror=()=>m())))).then(',
     'Promise.all([...c.map(u=>u.complete?Promise.resolve():new Promise(m=>(u.onload=()=>m(),u.onerror=()=>m()))),Promise.race([Promise.all([r.document.fonts.load("9.5pt Poppins"),r.document.fonts.load("bold 9.5pt Poppins")]).then(()=>r.document.fonts.ready).catch(()=>{}),new Promise(m=>setTimeout(m,4000))])]).then(()=>new Promise(m=>setTimeout(m,150))).then('),
    ("Print font falls back to Arial instead of invisible text",
     "@font-face { font-family: Poppins; src:",
     "@font-face { font-family: Poppins; font-display: swap; src:"),
    ("Print bold font falls back too",
     "@font-face { font-family: Poppins; font-weight: 700; src:",
     "@font-face { font-family: Poppins; font-weight: 700; font-display: swap; src:"),
    ("Thermal 80mm receipt layout",
     '.chart svg { max-width: 100%; height: auto; }',
     '.chart svg { max-width: 100%; height: auto; }${e==="80mm"?" .ph{flex-direction:column;text-align:center;gap:4px} .pl{height:44px} .pm{text-align:center;white-space:normal} .kv b{min-width:84px} .sig{gap:14px;margin-top:34px} @page{@bottom-left{content:none} @bottom-right{content:none}}":""}'),
    ("Printed charts cut off (SVG without viewBox)",
     'n.getAttribute("height")||n.setAttribute("height",String(a.getBoundingClientRect().height||200)),',
     'n.getAttribute("height")||n.setAttribute("height",String(a.getBoundingClientRect().height||200)),n.getAttribute("viewBox")||n.setAttribute("viewBox",`0 0 ${n.getAttribute("width")} ${n.getAttribute("height")}`),'),
    ("CEO portfolio print includes the CEO photo",
     'n=[{pairs:[["Name",e.name]',
     'n=[{html:`<img class="photo" src="${new URL(bd(e),location.href).href}" alt="">`},{pairs:[["Name",e.name]'),
    ("Client statement shows cheque / reference no.",
     'description:String(i.data.method??"")+(i.data.project?',
     'description:String(i.data.method??"")+(i.data.reference?` #${i.data.reference}`:"")+(i.data.project?'),
    ("Client statement shows statement date",
     '["Balance",F(R)]]},{title:"Account statement"',
     '["Balance",F(R)],["Statement date",Xe(He())]]},{title:"Account statement"'),

    # --- Dashboard and charts --------------------------------------------------
    ("Count charts: whole-number axis ticks (no missing 2)",
     'let d=sh(Math.max(1,...t.flatMap(v=>v.values)))',
     'let __mx=Math.max(1,...t.flatMap(v=>v.values)),d=t.every(v=>v.values.every(S=>Number.isInteger(S)))&&__mx<=40?Math.ceil(__mx/4)*4:sh(__mx)'),
    ("Line charts: whole-number axis ticks too",
     'let d=sh(Math.max(1,...t.flatMap(b=>b.values)))',
     'let __mx=Math.max(1,...t.flatMap(b=>b.values)),d=t.every(b=>b.values.every(N=>Number.isInteger(N)))&&__mx<=40?Math.ceil(__mx/4)*4:sh(__mx)'),
    ("Recent Transactions sorted by date (newest first)",
     '.sort((b,N)=>N.r.createdAt.localeCompare(b.r.createdAt)).slice(0,10),v=e.installments',
     '.sort((b,N)=>String(N.r.data.date??"").localeCompare(String(b.r.data.date??""))||N.r.createdAt.localeCompare(b.r.createdAt)).slice(0,10),v=e.installments'),
    ("KPI trend chip says what it compares",
     '(0,D.jsx)("small",{children:"vs last month"})',
     '(0,D.jsx)("small",{children:"this month vs last"})'),

    # --- Reports ---------------------------------------------------------------
    ("Module report detailed list sorted by date",
     'rows:b.rows,rowKey:k=>k.id,columns:cr(b.mod)',
     'rows:b.rows,rowKey:k=>k.id,initialSort:b.mod.dateField?{key:b.mod.dateField,dir:-1}:null,columns:cr(b.mod)'),
    ("Project-wise: remaining = price of sold/booked units minus money received",
     'H=Me(ee.filter(Y=>Y.data.status!=="Available").reduce((Y,de)=>Y+pe(Ms(de,a.installments,v).remaining),0))',
     'H=Me(ee.filter(Y=>Y.data.status!=="Available").reduce((Y,de)=>Y+Math.max(0,pe(Q(de.data.price))-Math.max(a.deposits.filter(x=>x.data.property===de.id).reduce((s,x)=>s+pe(Q(x.data.amount)),0),pe(Ms(de,a.installments,v).paid))),0))'),

    # --- Lists -----------------------------------------------------------------
    ("Installments list: overdue first, then nearest due date",
     'initialSort:r?{key:r,dir:-1}:{key:"_created",dir:-1},',
     'initialSort:r?{key:r,dir:t.key==="installments"?1:-1}:{key:"_created",dir:-1},priority:t.key==="installments"?s=>({Overdue:2,Unpaid:1})[fa(s.data,He())]??0:void 0,'),
    ("Table sort supports a status priority",
     'Y=[...Y].sort((at,rw)=>{let Sd=ne(at)??"",kd=ne(rw)??"";',
     'Y=[...Y].sort((at,rw)=>{if(e.priority&&e.initialSort&&r.key===e.initialSort.key){let __p=e.priority(rw)-e.priority(at);if(__p)return __p}let Sd=ne(at)??"",kd=ne(rw)??"";'),
    ("Account Portfolio gets an Account holder (client) column",
     '{key:"accountNo",label:"Account no.",type:"autonumber",list:!0,search:!0,half:!0},',
     '{key:"accountNo",label:"Account no.",type:"autonumber",list:!0,search:!0,half:!0},{key:"client",label:"Account holder",type:"ref",ref:"clients",list:!0,filter:!0,half:!0},'),

    # --- Data safety -----------------------------------------------------------
    ("Block deleting a record that other records still use",
     'let l=a.titleOf(n.data)||a.singular,o=async()=>{if(await Ea({title:`Delete this',
     'let l=a.titleOf(n.data)||a.singular,o=async()=>{let __n=__refs(n.id);if(__n){Ea({title:`This ${a.singular.toLowerCase()} is still in use`,message:`"${l}" is linked to ${__n} other record(s) (deposits, withdrawals, properties, installments or commissions). Delete or change those first so every total stays correct.`,confirm:"OK"});return}if(await Ea({title:`Delete this'),
    ("Cheque / bank deposits need a reference no.; project required",
     'deposits:{key:"deposits",title:"Business Deposits",singular:"Deposit",',
     'deposits:{key:"deposits",title:"Business Deposits",singular:"Deposit",validate:e=>/cheque|bank|pay order/i.test(String(e.method??""))&&!String(e.reference??"").trim()?"Enter the cheque / reference number for this payment method.":String(e.project??"").trim()?null:"Choose the project for this deposit.",'),

    # --- WhatsApp sharing ------------------------------------------------------
    ("WhatsApp receipts/vouchers use the right phone number",
     'String(p?.data.whatsapp||p?.data.phone||"")',
     '__ph(n)'),
    ("WhatsApp share for installments/commissions sends full details",
     'let h=await zs(`${a.singular}: ${l}`,r());await yd(`${oe().company.name}' + NL + '${a.singular}: ${l}`,h,l,String(n.data.whatsapp||n.data.phone||p?.data.whatsapp||""))',
     'let h=await zs(`${a.singular}: ${l}`,r()),__t=r().flatMap(T=>(T.pairs??[]).map(([f,g])=>`${f}: ${g}`)).filter(T=>!/: -?$|^(Added on|Last updated):/.test(T)).map(T=>T==="Status: Unpaid"&&n.data.dueDate&&String(n.data.dueDate)<He()?"Status: Overdue":T).join(String.fromCharCode(10));await yd(`${oe().company.name}' + NL + '${a.singular}: ${l}' + NL + '${__t}`,h,l,__ph(n))'),
    ("Desktop share: download the PDF so it can be attached",
     'return}}catch(o){if(o instanceof DOMException&&o.name==="AbortError")return}let i=(n??"").replace(',
     'return}}catch(o){if(o instanceof DOMException&&o.name==="AbortError")return}if(t)try{let __b=await t.blob(),__a=document.createElement("a");__a.href=URL.createObjectURL(__b);__a.download=`${Gi(a)}.pdf`;document.body.appendChild(__a);__a.click();__a.remove();W("PDF downloaded. Attach it in the WhatsApp chat that opens.","ok")}catch{}let i=(n??"").replace('),

    # --- Login -----------------------------------------------------------------
    ("Login error clears when a demo card is tapped",
     'onClick:()=>(t(p.username),n(p.password))',
     'onClick:()=>(t(p.username),n(p.password),r(""))'),
    ("After login, open the Dashboard (not the last user's page)",
     'try{await Ld(e,a)}catch(p)',
     'try{await Ld(e,a),location.hash="#/"}catch(p)'),

    # --- Readability -----------------------------------------------------------
    ("Notifications use the app date format",
     'was due on ${T}',
     'was due on ${Xe(T)}'),
    ("Toasts don't stack duplicates",
     'bl=[...bl,i].slice(-4)',
     'bl=[...bl.filter(l=>l.text!==e),i].slice(-4)'),
    ("Audit log old/new values readable",
     'let l=o=>Object.entries(o).map(([r,s])=>`${r}: ${typeof s=="object"?JSON.stringify(s):String(s??"")}`).join("; ");',
     'let l=o=>{let __e=Object.entries(o||{});if(!__e.length)return"-";let __s=__e.slice(0,4).map(([r,s])=>`${r.replace(/([A-Z])/g," $1").toLowerCase()}: ${__fv(r,s)}`).join("; ");return __e.length>4?__s+` (+${__e.length-4} more)`:__s};'),
    ("Audit filter: action names capitalised",
     'options:a.map(o=>({value:o,label:o})),test:(o,r)=>o.data.action===r}',
     'options:a.map(o=>({value:o,label:__cap(o)})),test:(o,r)=>o.data.action===r}'),
    ("Audit filter: section names readable",
     'label:Te[o]?.title??o})),test:(o,r)=>o.data.collection===r}',
     'label:__sec(o)})),test:(o,r)=>o.data.collection===r}'),
    ("Audit column: section names readable",
     'text:o=>Te[o.data.collection]?.title??o.data.collection}',
     'text:o=>__sec(o.data.collection)}'),
    ("Audit column: action names capitalised",
     'children:o.data.action})}',
     'children:__cap(o.data.action)})}'),
    ("Recycle bin shows who deleted by name",
     '{key:"by",label:"Deleted by",text:a=>a.updatedBy}',
     '{key:"by",label:"Deleted by",text:a=>__uname(a.updatedBy)}'),
    ("Delete forever names the record",
     'message:"This cannot be undone.",danger:!0,confirm:"Delete forever"',
     'message:`"${Qu(a)}" will be removed permanently. This cannot be undone.`,danger:!0,confirm:"Delete forever"'),
    ("Change history: money shown as Rs.",
     '(0,x.jsx)("s",{children:String(l.data.before[o]??"-")})," to ",(0,x.jsx)("b",{children:String(l.data.after[o]??"-")})',
     '(0,x.jsx)("s",{children:__fv(o,l.data.before[o])})," to ",(0,x.jsx)("b",{children:__fv(o,l.data.after[o])})'),

    # --- Excel -----------------------------------------------------------------
    ("Excel: Pakistani lakh format, no trailing dot; date format",
     '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.##"/></numFmts>',
     '<numFmts count="2"><numFmt numFmtId="164" formatCode="[&gt;=10000000]##\\\\,##\\\\,##\\\\,##0;[&gt;=100000]##\\\\,##\\\\,##0;##,##0"/><numFmt numFmtId="165" formatCode="dd mmm yyyy"/></numFmts>'),
    ("Excel: date style",
     '<cellXfs count="6">',
     '<cellXfs count="7">'),
    ("Excel: date style entry",
     'applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs>',
     'applyNumberFormat="1" applyFont="1" applyFill="1"/><xf numFmtId="165" applyNumberFormat="1"/></cellXfs>'),
    ("Excel: dates saved as real dates",
     ':o(T,l,w.text)).join("")}</row>`),l++;',
     ':__xd(w.text)?r(T,l,__xd(w.text),6):o(T,l,w.text)).join("")}</row>`),l++;'),

    # Demo-data changes removed in fix3: the demo keeps exactly the same seed data as fareedestate-demo.pages.dev.
    ("Demo seed dated 2 Dec 2026, so every browser gets the same records as the owner's pages.dev copy",
     'async function Fl(){sd=7;let e=He(),', 'async function Fl(){sd=7;let e="2026-12-02",'),
]

HELPERS = r'''
;/* ---- audit fixes (fix1) ---- */
function __refs(id){let n=0;for(let c of["deposits","withdrawals","accountWithdrawals","portfolios","properties","installments","commissions","clients"]){try{n+=fe.list(c).filter(x=>x.id!==id&&!x.deleted&&Object.values(x.data||{}).includes(id)).length}catch{}}return n}
function __ph(n){let g=x=>x?fe.get(String(x)):null,d=n.data||{},c=g(d.client)||g(g(d.account)?.data?.client),ag=g(d.agent);return String(d.whatsapp||d.phone||c?.data?.whatsapp||c?.data?.phone||ag?.data?.whatsapp||ag?.data?.phone||"")}
function __xd(s){let m=/^(\d{2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/.exec(String(s||""));return m?Date.UTC(+m[3],"JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[2])/3,+m[1])/864e5+25569:0}
function __fv(k,v){if(v==null||v==="")return"-";if(typeof v=="object")return Array.isArray(v)?`${v.length} item(s)`:"(changed)";if(/amount|price|invested|commission|payment$|paid$/i.test(k)&&!isNaN(Number(v)))return F(Q(v));return String(v).slice(0,60)}
function __un(f){let s=globalThis.__us||(globalThis.__us=new Set),n=f(),k=0;for(;s.has(n)&&k<60;k++)n=f();s.add(n);return n}
function __cap(s){s=String(s??"");return s.charAt(0).toUpperCase()+s.slice(1)}
function __sec(k){return Te[k]?.title??({ceoProfile:"CEO Portfolio",settings:"Settings",users:"Users & permissions",audit:"Audit log"})[k]??k}
function __uname(u){try{let x=fe.list("users").find(r=>r.data?.username===u);if(x?.data?.name)return x.data.name}catch{}return u==="manager"?"Demo Manager":u==="ceo"?"Muhammad Mazhar Fareed Subhani":u}
'''

CSS = r'''
/* ---- audit fixes (fix1) ---- */
.menu-item{color:var(--text)}
.menu-item.danger{color:var(--bad)}
.splash-3d,.cw-3d,.medal-3d{-webkit-mask-image:radial-gradient(closest-side,#000 68%,transparent 100%);mask-image:radial-gradient(closest-side,#000 68%,transparent 100%)}
.auth-scene-text{left:0;right:0;bottom:0;padding:70px 36px 30px;background:linear-gradient(0deg,rgba(8,28,52,.85),rgba(8,28,52,0))}
.tb-logo{width:48px;height:48px}
.tb-name small{font-size:.72rem}
'''


def main():
    if FIXED.exists():
        shutil.rmtree(FIXED)
    shutil.copytree(ORIG, FIXED)

    js = (FIXED / "app.js").read_text(encoding="utf-8")
    for item in JS:
        name, old, new = item[:3]
        count = item[3] if len(item) > 3 else 1
        js = patch(js, name, old, new, count)
    js = js.rstrip() + HELPERS
    (FIXED / "app.js").write_text(js, encoding="utf-8")

    css = (FIXED / "app.css").read_text(encoding="utf-8")
    (FIXED / "app.css").write_text(css.rstrip() + CSS, encoding="utf-8")

    html = (FIXED / "index.html").read_text(encoding="utf-8")
    html = patch(html, "Cache-bust CSS/JS", "?v=4c14ff33eb45", f"?v={BUILD}", 2)
    # Browsers that opened an earlier fixed build log in again once (their old session belonged to the old database).
    html = patch(html, "One-time sign-out for the new demo database",
                 '    <script type="module" src="app.js',
                 "    <script>try{if(localStorage.getItem('fre.seedFix')!=='7'){localStorage.removeItem('fre.session');localStorage.setItem('fre.seedFix','7')}}catch(e){}</script>\n"
                 '    <script type="module" src="app.js')
    (FIXED / "index.html").write_text(html, encoding="utf-8")

    # New local database name: every browser starts a fresh database and seeds the same demo data
    # as fareedestate-demo.pages.dev, even if it still holds data from an earlier fixed build.
    # (Deleting the old database is unreliable: it is blocked while another tab has it open.)
    ch = FIXED / "chunks" / "chunk-7BJCSJ2Y.js"
    ctext = patch(ch.read_text(encoding="utf-8"), "Fresh local database name",
                  'var st="fareed-real-estate";', 'var st="fareed-real-estate-demo2";')
    ch.write_text(ctext, encoding="utf-8")

    # Give every chunk a per-build file name, so a browser's old service-worker cache can never
    # mix old and new chunks (the cache is keyed by URL).
    tag = BUILD.split("-")[0]
    olds = sorted(p.name for p in (FIXED / "chunks").glob("*.js"))
    texts = [FIXED / "app.js", FIXED / "sw.js"] + [FIXED / "chunks" / n for n in olds]
    for f in texts:
        t = f.read_text(encoding="utf-8")
        for n in olds:
            t = t.replace(n, n[:-3] + "-" + tag + ".js")
        f.write_text(t, encoding="utf-8")
    for n in olds:
        (FIXED / "chunks" / n).rename(FIXED / "chunks" / (n[:-3] + "-" + tag + ".js"))
    print(f"[ok] {len(olds)} chunks renamed with -{tag}")

    # Same for app.js / app.css: the old service worker matches cached files ignoring "?v=",
    # so only a new file name guarantees the new code loads on the first visit.
    idx = FIXED / "index.html"
    h = idx.read_text(encoding="utf-8")
    h = patch(h, "index.html loads per-build app.js", 'src="app.js?v=', f'src="app-{tag}.js?v=')
    h = patch(h, "index.html loads per-build app.css", 'href="app.css?v=', f'href="app-{tag}.css?v=')
    idx.write_text(h, encoding="utf-8")
    s = (FIXED / "sw.js").read_text(encoding="utf-8")
    s = patch(s, "sw precaches per-build app files", '"./app.css","./app.js"', f'"./app-{tag}.css","./app-{tag}.js"')
    (FIXED / "sw.js").write_text(s, encoding="utf-8")
    (FIXED / "app.js").rename(FIXED / f"app-{tag}.js")
    (FIXED / "app.css").rename(FIXED / f"app-{tag}.css")

    sw = (FIXED / "sw.js").read_text(encoding="utf-8")
    sw = patch(sw, "Service worker version", "const VERSION = '4c14ff33eb45';", f"const VERSION = '{BUILD}';")
    sw = patch(sw, "Service worker: drop missing _headers from precache", '"./_headers",', "")
    (FIXED / "sw.js").write_text(sw, encoding="utf-8")
    print(f"\nDone: {len(JS)} JS fixes, CSS fixes, build {BUILD} in {FIXED}")


if __name__ == "__main__":
    main()
