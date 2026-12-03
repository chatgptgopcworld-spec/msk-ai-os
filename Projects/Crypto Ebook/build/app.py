"""SK Command Center: one self-contained offline HTML app (calculators, scorecard, checklist, journal, quiz)."""
import base64
import json
import os
import pathlib
import sys

os.environ["SKTHEME"] = "dark"
sys.dont_write_bytecode = True

import kit
import coins
import build as book
from c4 import SCORE

HERE = pathlib.Path(__file__).parent
DEST = HERE.parent / "deliverables" / "SK-Command-Center.html"


def font(name):
    return base64.b64encode((HERE / "fonts" / f"{name}.ttf").read_bytes()).decode()


CHECKS = [("Context", ["Cycle phase identified", "BTC weekly support band checked", "BTC.D, DXY and stock indices reviewed", "No major event inside my window"]),
          ("Location", ["HTF zones and levels marked", "Trend line with three touches, or none drawn", "Price is at a level, not in the middle"]),
          ("Trigger", ["Pattern, RSI or divergence condition present", "Candle close and volume confirm", "Scorecard 60 or higher"]),
          ("Risk", ["Invalidation price written", "Position sized from the formula", "Reward to risk at least 1.5 : 1", "Total open risk within 5%", "Stop order ready"]),
          ("Self", ["Calm, rested, not chasing, not recovering a loss"])]
VETO = ["No invalidation price defined", "First target pays less than 1.5 times the risk", "Daily loss limit already reached",
        "Reason for entry is FOMO or revenge", "Major scheduled event inside the trade window", "I cannot explain the trade in two sentences"]

CSS = """
:root{--bg:#0B0E11;--card:#12161C;--line:#252B35;--ink:#F2F4F7;--ink2:#B9C1CD;--muted:#848E9C;--gold:#F0B90B;--gold2:#FCD535;--up:#0ECB81;--dn:#F6465D}
*{box-sizing:border-box;margin:0;padding:0}
body{background:radial-gradient(80% 50% at 100% 0%,#2A2206 0%,rgba(11,14,17,0) 65%),var(--bg);color:var(--ink);font-family:ISans,system-ui,sans-serif;min-height:100vh;overflow-x:hidden}
.wm{position:fixed;right:-140px;bottom:-140px;width:520px;opacity:.06;pointer-events:none}
.wrap{max-width:980px;margin:0 auto;padding:22px 16px 60px;position:relative;z-index:1}
header{display:flex;align-items:center;gap:14px;margin-bottom:20px}header .coin{width:58px;height:58px;flex:none}
h1{font-family:Gloock,serif;font-weight:400;font-size:clamp(22px,4.5vw,31px)}header p{color:var(--gold2);font-size:11px;letter-spacing:.24em;text-transform:uppercase}
nav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px;border-bottom:1px solid var(--line);padding-bottom:12px}
nav button{background:var(--card);color:var(--ink2);border:1px solid var(--line);border-radius:30px;padding:9px 16px;font:700 13px ISans;cursor:pointer}
nav button[aria-selected=true]{background:var(--gold);border-color:var(--gold);color:#0B0E11}
section{display:none}section.on{display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0}
h2{font-family:Gloock,serif;font-weight:400;font-size:19px;margin-bottom:12px}
label{display:block;font-size:12px;color:var(--muted);margin:10px 0 4px}
input,select{width:100%;background:#07090C;border:1px solid #333B47;color:var(--ink);border-radius:9px;padding:10px 11px;font:15px JBM,monospace}
input:focus,select:focus,button:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
input[type=checkbox]{width:18px;height:18px;accent-color:var(--gold);flex:none}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.out{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px dashed var(--line);font-size:14px;color:var(--ink2)}
.out b{font-family:JBM,monospace;color:var(--ink);text-align:right}.out.big b{color:var(--gold2);font-size:21px}
.msg{margin-top:12px;border-radius:10px;padding:11px 13px;font-size:13px;line-height:1.5;border:1px solid var(--line)}
.msg.ok{background:#0C1D18;border-color:#15624A}.msg.bad{background:#1F1115;border-color:#6B2C38}.msg.mid{background:#241D08;border-color:#7A5F0C}
.chk{display:flex;gap:11px;align-items:flex-start;padding:9px 0;border-bottom:1px dashed var(--line);font-size:14px;color:var(--ink2);cursor:pointer}
.chk span{flex:1}.chk em{font-style:normal;font-family:JBM;color:var(--gold2)}
.btn{background:var(--gold);color:#0B0E11;border:0;border-radius:9px;padding:11px 18px;font:700 13px ISans;cursor:pointer;margin:12px 8px 0 0}
.btn.ghost{background:transparent;color:var(--ink2);border:1px solid #3A414D}
.score{font:700 64px JBM,monospace;color:var(--gold2);line-height:1}
.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:12.5px;min-width:620px}
th{text-align:left;color:var(--gold2);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;padding:8px;border-bottom:1px solid #7A5F0C}
td{padding:8px;border-bottom:1px solid var(--line);font-family:JBM,monospace;color:var(--ink2)}
.up{color:var(--up)}.dn{color:var(--dn)}
.q{font-size:20px;line-height:1.45;min-height:90px}.a{margin-top:12px;color:var(--gold2);font-size:16px;line-height:1.5;min-height:48px}
footer{margin-top:26px;font-size:11.5px;color:var(--muted);line-height:1.6}
@media(max-width:560px){.row{grid-template-columns:1fr 1fr}}
"""

JS = r"""
const $=id=>document.getElementById(id), num=id=>parseFloat($(id).value);
const usd=v=>isFinite(v)?'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'-';
const pct=v=>isFinite(v)?(v*100).toFixed(2)+'%':'-';
const store={get(k,d){try{const v=localStorage.getItem('skcc.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
             set(k,v){try{localStorage.setItem('skcc.'+k,JSON.stringify(v))}catch(e){}}};
function say(id,cls,text){const e=$(id);e.className='msg '+cls;e.textContent=text}

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',x===b));
  document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===b.dataset.t));});

function sizer(){
  const acc=num('s_acc'),risk=num('s_risk')/100,en=num('s_entry'),st=num('s_stop'),lev=num('s_lev'),fee=num('s_fee')/100;
  const dist=Math.abs(en-st)/en, money=acc*risk, size=money/(dist+fee), valid=[acc,risk,en,st,lev,fee].every(isFinite)&&acc>0&&en>0&&st>0&&risk>0&&lev>=1&&dist>0;
  $('s_dir').textContent=valid?(st<en?'LONG':'SHORT'):'-';
  $('s_money').textContent=valid?usd(money):'-';$('s_dist').textContent=valid?pct(dist):'-';
  $('s_size').textContent=valid?usd(size):'-';$('s_qty').textContent=valid?(size/en).toFixed(6):'-';
  $('s_margin').textContent=valid?usd(size/lev):'-';
  $('s_tp').textContent=valid?[1.5,2,3].map(r=>r+'R '+(st<en?en+r*(en-st):en-r*(st-en)).toPrecision(6)).join('  ·  '):'-';
  if(!valid)return say('s_msg','bad','Enter positive numbers, and a stop that differs from the entry.');
  if(lev>1&&dist>=0.8/lev)return say('s_msg','bad','Danger: the stop is too close to the approximate liquidation distance for this leverage.');
  if(size/lev>acc)return say('s_msg','bad','The position needs more margin than the account holds. Reduce risk.');
  if(risk>0.02)return say('s_msg','mid','Risk above 2% per trade. The book default is 0.5% to 1%.');
  say('s_msg','ok','If the stop fills at its price, the loss including fees is about '+usd(money)+'. Slippage can make it larger.');}

function three(){
  const dir=$('t_dir').value,acc=num('t_acc'),risk=num('t_risk')/100,st=num('t_stop'),tp=num('t_tp'),p=[num('t_e1'),num('t_e2'),num('t_e3')],w=[.2,.2,.6];
  const nums=[acc,risk,st,tp,...p].every(v=>isFinite(v)&&v>0);
  const order=dir==='LONG'?(p[0]>p[1]&&p[1]>p[2]&&st<p[2]&&tp>p[0]):(p[0]<p[1]&&p[1]<p[2]&&st>p[2]&&tp<p[0]);
  const ids=['t_avg','t_dist','t_total','t_orders','t_rr','t_l1','t_l2','t_l3'];
  if(!nums||!order){ids.forEach(i=>$(i).textContent='-');
    return say('t_msg','bad',dir==='LONG'?'A long needs falling entries, a stop below entry 3 and a target above entry 1.':'A short needs rising entries, a stop above entry 3 and a target below entry 1.');}
  const avg=1/w.reduce((s,x,i)=>s+x/p[i],0),dist=Math.abs(avg-st)/avg,total=acc*risk/dist,o=w.map(x=>x*total);
  const loss=n=>o.slice(0,n).reduce((s,x,i)=>s+x*Math.abs(p[i]-st)/p[i],0),rr=Math.abs(tp-avg)/Math.abs(avg-st);
  $('t_avg').textContent=avg.toPrecision(6);$('t_dist').textContent=pct(dist);$('t_total').textContent=usd(total);
  $('t_orders').textContent=o.map(usd).join('  ·  ');$('t_rr').textContent=rr.toFixed(2)+' : 1';
  $('t_l1').textContent=usd(loss(1));$('t_l2').textContent=usd(loss(2));$('t_l3').textContent=usd(loss(3));
  rr<1.5?say('t_msg','mid','Target pays under 1.5 : 1. The book rule is to skip this trade.'):say('t_msg','ok','Worst case with all three filled equals your risk budget, before fees and slippage.');}

function score(){
  const t=[...document.querySelectorAll('.sc')].reduce((s,c)=>s+(c.checked?+c.dataset.p:0),0),v=[...document.querySelectorAll('.vt')].some(c=>c.checked);
  $('score').textContent=t;
  if(v)say('verdict','bad','VETOED. No trade.');else if(t>=75)say('verdict','ok','Full planned risk. Never more.');
  else if(t>=60)say('verdict','mid','Half size, take profit sooner.');else say('verdict','bad','No trade. Log it and watch.');}

function checks(){
  const all=[...document.querySelectorAll('.pc')],n=all.filter(c=>c.checked).length;store.set('checks',all.map(c=>c.checked));
  say('ck_msg',n===all.length?'ok':'mid',n===all.length?'All '+n+' ticked. Cleared to plan the order.':n+' of '+all.length+' ticked. No tick, no trade.');}

let trades=store.get('trades',[]);
function journal(){
  const body=$('j_body');body.textContent='';
  trades.forEach((t,i)=>{const tr=document.createElement('tr');
    [t.date,t.pair,t.dir,t.r.toFixed(2)+' R',t.score||'-',t.note||''].forEach((v,k)=>{const td=document.createElement('td');td.textContent=v;if(k===3)td.className=t.r>0?'up':t.r<0?'dn':'';tr.appendChild(td)});
    const td=document.createElement('td'),b=document.createElement('button');b.textContent='Remove';b.className='btn ghost';b.style.margin=0;
    b.onclick=()=>{if(confirm('Remove this trade?')){trades.splice(i,1);store.set('trades',trades);journal()}};td.appendChild(b);tr.appendChild(td);body.appendChild(tr)});
  const n=trades.length,w=trades.filter(t=>t.r>0),l=trades.filter(t=>t.r<0),sum=a=>a.reduce((s,t)=>s+t.r,0);
  let cum=0,peak=0,dd=0;trades.forEach(t=>{cum+=t.r;peak=Math.max(peak,cum);dd=Math.min(dd,cum-peak)});
  $('j_n').textContent=n;$('j_wr').textContent=n?pct(w.length/n):'-';$('j_ex').textContent=n?(sum(trades)/n).toFixed(2)+' R':'-';
  $('j_tot').textContent=sum(trades).toFixed(2)+' R';$('j_pf').textContent=l.length?(sum(w)/-sum(l)).toFixed(2):'-';$('j_dd').textContent=dd.toFixed(2)+' R';}
$('j_add').onclick=()=>{const r=num('j_r');if(!$('j_pair').value.trim()||!isFinite(r))return say('j_msg','bad','Enter at least a pair and the result in R.');
  trades.push({date:$('j_date').value||new Date().toISOString().slice(0,10),pair:$('j_pair').value.trim(),dir:$('j_dir').value,r:r,score:$('j_score').value,note:$('j_note').value.trim()});
  store.set('trades',trades);['j_pair','j_r','j_score','j_note'].forEach(i=>$(i).value='');say('j_msg','ok','Trade saved in this browser.');journal();};
$('j_csv').onclick=()=>{const q=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s)&&isNaN(+s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const csv=['Date,Pair,Direction,R,Score,Note',...trades.map(t=>[t.date,t.pair,t.dir,t.r,t.score,t.note].map(q).join(','))].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='sk-journal.csv';a.click();URL.revokeObjectURL(a.href);};

let qi=0,order=QA.map((_,i)=>i);
function card(){const q=QA[order[qi]];$('qm').textContent=q[0]+'  ·  '+(qi+1)+' / '+QA.length;$('qq').textContent=q[1];$('qa').textContent='';}
$('qshow').onclick=()=>$('qa').textContent=QA[order[qi]][2];
$('qnext').onclick=()=>{qi=(qi+1)%QA.length;card()};
$('qshuf').onclick=()=>{for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}qi=0;card()};

const saved=store.get('checks',[]);document.querySelectorAll('.pc').forEach((c,i)=>{c.checked=!!saved[i];c.onchange=checks});
$('ck_reset').onclick=()=>{document.querySelectorAll('.pc').forEach(c=>c.checked=false);checks()};
document.querySelectorAll('.sc,.vt').forEach(c=>c.onchange=score);
$('sc_reset').onclick=()=>{document.querySelectorAll('.sc,.vt').forEach(c=>c.checked=false);score()};
document.querySelectorAll('#sizer input').forEach(i=>i.oninput=sizer);
document.querySelectorAll('#three input,#three select').forEach(i=>i.oninput=three);
$('t_dir').onchange=()=>{const v=$('t_dir').value==='LONG'?[100,97,93,91,103]:[100,103,107,110,96];['t_e1','t_e2','t_e3','t_stop','t_tp'].forEach((id,i)=>$(id).value=v[i]);three()};
sizer();three();score();checks();journal();card();
"""


def field(i, label, value="", kind="number", extra='step="any"'):
    return f'<div><label for="{i}">{label}</label><input id="{i}" type="{kind}" value="{value}" {extra}></div>'


def out(i, label, big=False):
    return f'<div class="out{" big" if big else ""}"><span>{label}</span><b id="{i}">-</b></div>'


def build():
    book.assemble()
    qa = []
    for title, pairs in kit.QA:
        qa += [[title, q, a] for q, a in pairs]
    sc = "".join(f'<label class="chk"><input type="checkbox" class="sc" data-p="{p}"><span>{t}</span><em>{p}</em></label>' for t, p, _ in SCORE)
    vt = "".join(f'<label class="chk"><input type="checkbox" class="vt"><span>{t}</span></label>' for t in VETO)
    ck = "".join(f'<div class="card"><h2>{g}</h2>' + "".join(f'<label class="chk"><input type="checkbox" class="pc"><span>{t}</span></label>' for t in items) + "</div>" for g, items in CHECKS)
    faces = "".join(f"@font-face{{font-family:{fam};font-weight:{w};src:url(data:font/ttf;base64,{font(n)})}}" for fam, w, n in
                    (("Gloock", 400, "Gloock-Regular"), ("ISans", 400, "InstrumentSans-Regular"), ("ISans", 700, "InstrumentSans-Bold"), ("JBM", 400, "JetBrainsMono-Regular")))
    tabs = [("sizer", "Position sizer"), ("three", "3-entry planner"), ("scoreT", "Signal score"), ("check", "Pre-trade check"), ("journalT", "Journal"), ("quiz", "Quiz")]
    nav = "".join(f'<button data-t="{k}" aria-selected="{"true" if n == 0 else "false"}">{v}</button>' for n, (k, v) in enumerate(tabs))
    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SK Command Center</title><style>{faces}{CSS}</style></head><body>{coins.DEFS}{coins.outline("BTC")}
<div class="wrap"><header>{coins.medallion("BTC")}<div><p>SK Holdings · Advanced Crypto Trading</p><h1>Command Center</h1></div></header>
<nav>{nav}</nav>
<section id="sizer" class="on"><div class="grid"><div class="card"><h2>Inputs</h2>{field("s_acc", "Account size ($)", 5000)}{field("s_risk", "Risk per trade (%)", 1)}
{field("s_entry", "Entry price", 100)}{field("s_stop", "Stop-loss price", 92)}{field("s_lev", "Leverage (1 = spot)", 3)}{field("s_fee", "Round-trip fees (% of position)", 0.1)}</div>
<div class="card"><h2>Result</h2>{out("s_size", "Position size", True)}{out("s_dir", "Direction")}{out("s_money", "Money at risk")}{out("s_dist", "Stop distance")}
{out("s_qty", "Quantity")}{out("s_margin", "Margin required")}{out("s_tp", "Targets")}<div id="s_msg" class="msg"></div></div></div></section>
<section id="three"><div class="grid"><div class="card"><h2>20 / 20 / 60 plan</h2><label for="t_dir">Direction</label><select id="t_dir"><option>LONG</option><option>SHORT</option></select>
<div class="row">{field("t_e1", "Entry 1", 100)}{field("t_e2", "Entry 2", 97)}{field("t_e3", "Entry 3", 93)}</div><div class="row">{field("t_stop", "Stop", 91)}{field("t_tp", "Target", 103)}</div>
<div class="row">{field("t_acc", "Account ($)", 1000)}{field("t_risk", "Risk (%)", 1)}</div></div>
<div class="card"><h2>Result</h2>{out("t_total", "Maximum total position", True)}{out("t_avg", "Average if all fill")}{out("t_dist", "Stop distance")}{out("t_orders", "Orders")}
{out("t_rr", "Reward : risk")}{out("t_l1", "Loss if only entry 1 fills")}{out("t_l2", "Loss if 1-2 fill")}{out("t_l3", "Loss if all fill")}<div id="t_msg" class="msg"></div></div></div></section>
<section id="scoreT"><div class="grid"><div class="card"><h2>Conditions</h2>{sc}</div><div class="card"><h2>Verdict</h2><div class="score" id="score">0</div><div id="verdict" class="msg"></div>
<h2 style="margin-top:18px">Hard vetoes</h2>{vt}<button class="btn ghost" id="sc_reset">Reset</button></div></div></section>
<section id="check"><div id="ck_msg" class="msg" style="margin:0 0 14px"></div><div class="grid">{ck}</div><button class="btn ghost" id="ck_reset">Clear all</button></section>
<section id="journalT"><div class="grid"><div class="card"><h2>Add a closed trade</h2><div class="row">{field("j_date", "Date", "", "date", "")}{field("j_pair", "Pair", "", "text", 'maxlength="20"')}
<div><label for="j_dir">Direction</label><select id="j_dir"><option>Long</option><option>Short</option></select></div></div>
<div class="row">{field("j_r", "Result (R)")}{field("j_score", "Score")}</div>{field("j_note", "Lesson", "", "text", 'maxlength="140"')}
<button class="btn" id="j_add">Save trade</button><button class="btn ghost" id="j_csv">Export CSV</button><div id="j_msg" class="msg">Saved only in this browser. Export regularly.</div></div>
<div class="card"><h2>Statistics</h2>{out("j_ex", "Expectancy per trade", True)}{out("j_n", "Trades")}{out("j_wr", "Win rate")}{out("j_tot", "Total")}{out("j_pf", "Profit factor (R)")}{out("j_dd", "Max drawdown")}</div></div>
<div class="card scroll" style="margin-top:14px"><table><thead><tr><th>Date</th><th>Pair</th><th>Side</th><th>Result</th><th>Score</th><th>Lesson</th><th></th></tr></thead><tbody id="j_body"></tbody></table></div></section>
<section id="quiz"><div class="card"><h2 id="qm"></h2><div class="q" id="qq"></div><div class="a" id="qa"></div>
<button class="btn" id="qshow">Show answer</button><button class="btn ghost" id="qnext">Next</button><button class="btn ghost" id="qshuf">Shuffle</button></div></section>
<footer>Education only, not financial advice. Calculations ignore funding, slippage and maintenance margin, and exchanges can fill stops at worse prices.
Crypto trading carries a high risk of loss. © 2026 SK Holdings.</footer></div>
<script>const QA={json.dumps(qa).replace("</", "<\\/")};{JS}</script></body></html>"""
    DEST.write_text(html, encoding="utf-8")
    print("saved", DEST.name, round(DEST.stat().st_size / 1e3), "KB,", len(qa), "quiz cards")


if __name__ == "__main__":
    build()
