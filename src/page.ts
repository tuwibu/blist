// String.raw keeps regex backslashes intact; the page must not contain backticks or ${.
export const PAGE = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BIN Checker</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>&#x1F4B3;</text></svg>">
<style>
*,::before,::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,sans-serif;background:#060a13;color:#c9d1d9;min-height:100vh}
body::before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(88,166,255,.06),transparent);pointer-events:none;z-index:-1}
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:#21262d;border-radius:3px}
::-webkit-scrollbar-thumb:hover{background:#30363d}
.w{max-width:1440px;margin:0 auto;padding:20px}
.hd{display:flex;align-items:baseline;gap:12px;margin-bottom:16px}
.hd h1{font-size:22px;font-weight:800;letter-spacing:-.3px;color:#f0f6fc}
.hd h1 span{background:linear-gradient(135deg,#58a6ff,#bc8cff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hd .sub{font-size:12px;color:#484f58;font-weight:400}
.pn{background:rgba(13,17,23,.7);border:1px solid #1b2130;border-radius:12px;padding:16px;backdrop-filter:blur(12px)}
textarea{width:100%;height:130px;padding:12px 14px;font:13px/1.7 Consolas,'Courier New',monospace;color:#e6edf3;background:#010409;border:1px solid #21262d;border-radius:8px;resize:vertical;outline:none;transition:border .2s,box-shadow .2s}
textarea:focus{border-color:#58a6ff;box-shadow:0 0 0 3px rgba(88,166,255,.08)}
textarea::placeholder{color:#30363d}
.bar{display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap}
.btn{padding:7px 18px;font-size:13px;font-weight:600;border:0;border-radius:8px;cursor:pointer;line-height:20px;font-family:inherit;transition:all .15s;outline:none;white-space:nowrap}
.btn:active{transform:scale(.97)}
.bp{color:#fff;background:linear-gradient(135deg,#238636,#2ea043);box-shadow:0 1px 3px rgba(0,0,0,.3)}
.bp:hover{filter:brightness(1.1)}
.bp:disabled{opacity:.4;cursor:not-allowed;transform:none;filter:none}
.bs{color:#c9d1d9;background:#161b22;border:1px solid #21262d}
.bs:hover{background:#1c2129;border-color:#30363d}
.ba{color:#d2a8ff;background:rgba(210,168,255,.08);border:1px solid rgba(210,168,255,.15)}
.ba:hover{background:rgba(210,168,255,.12)}
.ba:disabled{opacity:.3;cursor:not-allowed;transform:none}
.sel{padding:7px 10px;font-size:13px;font-weight:600;color:#c9d1d9;background:#161b22;border:1px solid #21262d;border-radius:8px;outline:none;font-family:inherit;cursor:pointer}
.sel:hover{border-color:#30363d}
.sel:focus{border-color:#58a6ff}
.st{font-size:12px;color:#6e7681;margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}
.si{padding:2px 8px;border-radius:4px;font-weight:500}
.so{background:rgba(63,185,80,.1);color:#3fb950}
.se{background:rgba(248,81,73,.1);color:#f85149}
.sc{background:rgba(210,168,255,.1);color:#d2a8ff}
.sa{color:#6e7681}
.pg{height:2px;background:#0d1117;border-radius:2px;overflow:hidden;margin-top:12px;opacity:0;transition:opacity .3s}
.pg.on{opacity:1}
.pg em{display:block;height:100%;width:0;background:linear-gradient(90deg,#58a6ff,#bc8cff);transition:width .3s ease;font-style:normal;border-radius:2px}
.ep{display:none;margin-top:12px;background:#0d1117;border:1px solid #1b2130;border-radius:10px;padding:16px;overflow:hidden}
.ep.on{display:block;animation:si .2s ease}
@keyframes si{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
.ep-t{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.ep-t h3{font-size:13px;font-weight:600;color:#e6edf3}
.ep-x{background:none;border:0;color:#484f58;cursor:pointer;font-size:18px;line-height:1;padding:2px 6px;border-radius:4px}
.ep-x:hover{color:#c9d1d9;background:#161b22}
.ef{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.ef label{display:flex;align-items:center;gap:7px;font-size:13px;color:#8b949e;cursor:pointer;padding:7px 10px;border-radius:7px;border:1px solid transparent;transition:all .15s;user-select:none}
.ef label:hover{background:rgba(177,186,196,.04);color:#c9d1d9}
.ef input{accent-color:#58a6ff;width:14px;height:14px;cursor:pointer}
.ef label:has(input:checked){border-color:rgba(88,166,255,.2);background:rgba(88,166,255,.04);color:#c9d1d9}
.ep-f{display:flex;align-items:center;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid #161b22;flex-wrap:wrap}
.ep-f select{padding:6px 10px;font-size:12px;color:#c9d1d9;background:#161b22;border:1px solid #21262d;border-radius:6px;outline:none;font-family:inherit;cursor:pointer}
.ep-f select:focus{border-color:#58a6ff}
.ec{margin-left:auto;font-size:12px;color:#484f58}
.tw{overflow-x:auto;overflow-y:auto;max-height:calc(100vh - 320px);border:1px solid #1b2130;border-radius:10px;margin-top:12px;display:none;background:rgba(13,17,23,.5)}
table{width:100%;border-collapse:collapse;font-size:13px}
thead{position:sticky;top:0;z-index:1}
th{padding:10px 12px;text-align:left;font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#484f58;border-bottom:1px solid #1b2130;white-space:nowrap;background:#0d1117}
td{padding:7px 12px;border-bottom:1px solid #111827;white-space:nowrap}
tbody tr{transition:background .1s}
tbody tr:hover{background:rgba(88,166,255,.02)}
.ro td:first-child{border-left:3px solid #3fb950}
.re td:first-child{border-left:3px solid #f85149}
.rl td:first-child{border-left:3px solid #58a6ff}
.rw td:first-child{border-left:3px solid transparent}
.re{background:rgba(248,81,73,.02)}
.cn{font-family:Consolas,'Courier New',monospace;letter-spacing:.3px}
.cn b{color:#58a6ff;font-weight:600}
.cn .dm{color:#2d333b}
.bg{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:600;letter-spacing:.3px}
.bo{background:rgba(63,185,80,.1);color:#3fb950}
.bf{background:rgba(248,81,73,.1);color:#f85149}
.bl{background:rgba(88,166,255,.1);color:#58a6ff}
.bc{background:rgba(210,168,255,.1);color:#d2a8ff}
.bw{background:rgba(110,118,129,.06);color:#484f58}
.sp{width:10px;height:10px;border:1.5px solid transparent;border-top-color:currentColor;border-radius:50%;animation:spin .6s linear infinite;display:inline-block}
@keyframes spin{to{transform:rotate(360deg)}}
.rb{padding:1px 7px;font-size:11px;color:#f85149;background:transparent;border:1px solid rgba(248,81,73,.25);border-radius:4px;cursor:pointer;font-family:inherit;margin-left:6px;transition:all .15s}
.rb:hover{background:rgba(248,81,73,.1)}
.mt{text-align:center;padding:60px 20px;color:#2d333b}
.mt svg{width:48px;height:48px;margin-bottom:16px;opacity:.4;stroke:#484f58}
.mt p{font-size:14px;color:#484f58}
.mt b{color:#58a6ff;font-weight:600}
@media(max-width:768px){.w{padding:12px}.ef{grid-template-columns:repeat(2,1fr)}.hd .sub{display:none}}
</style>
</head>
<body>
<div class="w">
<div class="hd">
<h1><span>BIN</span> Checker</h1>
<span class="sub">Bulk lookup &middot; Paste &amp; check</span>
</div>
<div class="pn">
<textarea id="inp" placeholder="Paste cards &mdash; one per line&#10;&#10;card|exp|cvv  or  card|mm|yy|cvv|info&#10;&#10;4571736012345678|12/27|123&#10;5212345678901234|08|25|456|John Doe" spellcheck="false"></textarea>
<div class="bar">
<button class="btn bp" id="go">Check</button>
<button class="btn bs" id="clr">Clear</button>
<button class="btn ba" id="exp" disabled>Export</button>
<select class="sel" id="cc" title="Concurrent lookups">
<option value="1">x1</option>
<option value="5">x5</option>
<option value="10" selected>x10</option>
<option value="20">x20</option>
<option value="50">x50</option>
<option value="100">x100</option>
</select>
<div class="st" id="st"></div>
</div>
</div>
<div class="pg" id="pg"><em id="pf"></em></div>
<div class="ep" id="ep">
<div class="ep-t">
<h3>Export Settings</h3>
<button class="ep-x" onclick="toggleExport()">&times;</button>
</div>
<div class="ef" id="efc">
<label><input type="checkbox" value="card" checked><span>Card</span></label>
<label><input type="checkbox" value="exp" checked><span>Exp</span></label>
<label><input type="checkbox" value="cvv" checked><span>CVV</span></label>
<label><input type="checkbox" value="info" checked><span>Info</span></label>
<label><input type="checkbox" value="scheme"><span>Scheme</span></label>
<label><input type="checkbox" value="type"><span>Type</span></label>
<label><input type="checkbox" value="brand"><span>Brand</span></label>
<label><input type="checkbox" value="bank"><span>Bank</span></label>
<label><input type="checkbox" value="country" checked><span>Country</span></label>
</div>
<div class="ep-f">
<select id="sep">
<option value="|">Pipe ( | )</option>
<option value="tab">Tab</option>
<option value=",">Comma</option>
</select>
<button class="btn bp" style="padding:6px 14px" onclick="doExport()">Download</button>
<button class="btn bs" style="padding:6px 14px" id="cpb" onclick="copyExport()">Copy</button>
<span class="ec" id="ec"></span>
</div>
</div>
<div class="tw" id="tw">
<table>
<thead><tr>
<th>#</th><th>Card</th><th>Exp</th><th>CVV</th><th>Info</th>
<th>Scheme</th><th>Type</th><th>Brand</th><th>Bank</th><th>Country</th><th>Status</th>
</tr></thead>
<tbody id="tb"></tbody>
</table>
</div>
<div class="mt" id="mt">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
<p>Paste card data above and click <b>Check</b></p>
</div>
</div>
<script>
var rows=[],binRes={},busy=false

function esc(s){
if(!s)return ''
return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}

function parseLine(line){
line=(line||'').trim()
if(!line)return null
var parts
if(line.indexOf('|')!==-1)parts=line.split('|')
else if(line.indexOf('\t')!==-1)parts=line.split('\t')
else parts=[line]
if(!parts.length)return null
var card=parts[0].replace(/\D/g,'')
if(card.length<6)return null
var bin=card.slice(0,6),exp='',cvv='',info=''
if(parts.length===2){
if(/^\d{3,4}$/.test(parts[1].trim()))cvv=parts[1].trim()
else exp=parts[1].trim()
}else if(parts.length===3){
exp=parts[1].trim();cvv=parts[2].trim()
}else if(parts.length>=4){
var p1=parts[1].trim(),p2=parts[2].trim(),p3=parts[3].trim()
if(/^\d{1,2}$/.test(p1)&&/^\d{2,4}$/.test(p2)&&/^\d{3,4}$/.test(p3)){
exp=p1+'/'+p2;cvv=p3
info=parts.slice(4).map(function(x){return x.trim()}).join('|')
}else{
exp=p1;cvv=p2
info=parts.slice(3).map(function(x){return x.trim()}).join('|')
}
}
return{card:card,bin:bin,exp:exp,cvv:cvv,info:info}
}

function bdg(s,err,bin,note){
if(s==='w')return '<span class="bg bw">Waiting</span>'
if(s==='l')return '<span class="bg bl"><span class="sp"></span> '+(note||'Loading')+'</span>'
if(s==='o')return '<span class="bg bo">OK</span>'
if(s==='c')return '<span class="bg bc">Cached</span>'
if(s==='e')return '<span class="bg bf">'+esc(err||'Error')+'</span><button class="rb" onclick="retryBin(\''+bin+'\')">Retry</button>'
return ''
}

function renderTable(){
var h=''
for(var i=0;i<rows.length;i++){
var r=rows[i]
h+='<tr id="r'+i+'" class="rw">'
h+='<td>'+(i+1)+'</td>'
h+='<td class="cn"><b>'+esc(r.card.slice(0,6))+'</b><span class="dm">'+esc(r.card.slice(6))+'</span></td>'
h+='<td>'+esc(r.exp)+'</td>'
h+='<td>'+esc(r.cvv)+'</td>'
h+='<td>'+esc(r.info)+'</td>'
h+='<td class="cs">-</td><td class="ct">-</td><td class="cb">-</td><td class="ck">-</td><td class="cc">-</td>'
h+='<td class="cx">'+bdg('w')+'</td>'
h+='</tr>'
}
document.getElementById('tb').innerHTML=h
document.getElementById('tw').style.display=h?'block':'none'
document.getElementById('mt').style.display=h?'none':''
}

function updateRow(idx,data,st,err,note){
var tr=document.getElementById('r'+idx)
if(!tr)return
tr.className=st==='e'?'re':st==='l'?'rl':st==='w'?'rw':'ro'
var td=tr.querySelectorAll('td')
if(data){
var bk=data.bank||{},co=data.country||{}
td[5].textContent=data.scheme||'-'
td[6].textContent=data.type||'-'
td[7].textContent=data.brand||'-'
td[8].textContent=bk.name||'-'
td[9].textContent=co.name?(co.emoji?co.emoji+' ':'')+co.name:'-'
}
td[10].innerHTML=bdg(st,err,rows[idx].bin,note)
}

function forBin(bin,fn){for(var i=0;i<rows.length;i++)if(rows[i].bin===bin)fn(i)}
function setBinLoading(bin,note){forBin(bin,function(i){updateRow(i,null,'l',null,note)})}
function setBinResult(bin,data,st,err){forBin(bin,function(i){updateRow(i,data,st,err)})}

function updateStats(){
var ok=0,fail=0,cached=0
for(var i=0;i<rows.length;i++){
var r=binRes[rows[i].bin]
if(!r)continue
if(r.error)fail++;else if(r.cached)cached++;else ok++
}
var p=''
p+='<span class="si sa">Total: '+rows.length+'</span>'
if(ok)p+='<span class="si so">OK: '+ok+'</span>'
if(cached)p+='<span class="si sc">Cached: '+cached+'</span>'
if(fail)p+='<span class="si se">Failed: '+fail+'</span>'
document.getElementById('st').innerHTML=p
document.getElementById('exp').disabled=!rows.length
}

function showProg(on){document.getElementById('pg').classList.toggle('on',on)}
function setProg(pct){document.getElementById('pf').style.width=pct+'%'}

var MAX_TRIES=5

async function lookupBin(bin){
setBinLoading(bin,'Loading')
var lastErr='Error'
for(var t=1;t<=MAX_TRIES;t++){
try{
var res=await fetch('/api/'+bin)
var body=await res.json()
var fc=res.headers.get('X-Cache')==='HIT'
if(res.ok){
binRes[bin]={data:body,cached:fc}
setBinResult(bin,body,fc?'c':'o',null)
return
}
if(res.status===400||res.status===404){
binRes[bin]={error:body.error||'Error '+res.status}
setBinResult(bin,null,'e',binRes[bin].error)
return
}
lastErr=body.error||'Error '+res.status
}catch(e){
lastErr='Network error'
}
if(t<MAX_TRIES){
setBinLoading(bin,'Try '+(t+1)+'/'+MAX_TRIES)
await sleep(400*t)
}
}
binRes[bin]={error:lastErr}
setBinResult(bin,null,'e',lastErr)
}

async function runPool(bins,cc){
var idx=0,done=0,total=bins.length
async function worker(){
while(idx<total){
var my=idx++
await lookupBin(bins[my])
done++
updateStats()
setProg(Math.round((done/total)*100))
}
}
var ws=[],n=Math.min(cc,total)
for(var w=0;w<n;w++)ws.push(worker())
await Promise.all(ws)
}

async function startCheck(){
if(busy)return
var input=document.getElementById('inp').value.trim()
if(!input)return
busy=true
document.getElementById('go').disabled=true

rows=[]
var lines=input.split('\n')
for(var i=0;i<lines.length;i++){
var p=parseLine(lines[i])
if(p)rows.push(p)
}
if(!rows.length){
document.getElementById('st').innerHTML='<span class="si se">No valid cards</span>'
busy=false;document.getElementById('go').disabled=false
return
}

renderTable()

var bins=[],seen={}
for(var i=0;i<rows.length;i++){
var bin=rows[i].bin
if(!seen[bin]){
seen[bin]=1
if(binRes[bin]&&binRes[bin].data){
var s=binRes[bin].cached?'c':'o'
setBinResult(bin,binRes[bin].data,s,null)
}else{
delete binRes[bin]
bins.push(bin)
}
}
}
updateStats()

if(bins.length){
showProg(true);setProg(0)
var cc=parseInt(document.getElementById('cc').value,10)||5
await runPool(bins,cc)
showProg(false)
}
busy=false;document.getElementById('go').disabled=false
}

async function retryBin(bin){
delete binRes[bin]
await lookupBin(bin)
updateStats()
}

function clearAll(){
rows=[];binRes={}
document.getElementById('inp').value=''
document.getElementById('tb').innerHTML=''
document.getElementById('tw').style.display='none'
document.getElementById('mt').style.display=''
document.getElementById('st').innerHTML=''
document.getElementById('exp').disabled=true
document.getElementById('ep').classList.remove('on')
showProg(false)
}

function toggleExport(){
document.getElementById('ep').classList.toggle('on')
var n=rows.length
document.getElementById('ec').textContent=n?n+' rows':'No data'
}

function buildExportText(){
var cbs=document.querySelectorAll('#efc input')
var fields=[]
for(var i=0;i<cbs.length;i++){
if(cbs[i].checked)fields.push(cbs[i].value)
}
if(!fields.length||!rows.length)return ''
var sep=document.getElementById('sep').value
if(sep==='tab')sep='\t'
var lines=[]
for(var i=0;i<rows.length;i++){
var r=rows[i],d=binRes[r.bin],vals=[]
for(var j=0;j<fields.length;j++){
var f=fields[j],v=''
if(f==='card')v=r.card
else if(f==='exp')v=r.exp
else if(f==='cvv')v=r.cvv
else if(f==='info')v=r.info
else if(d&&d.data){
var dd=d.data
if(f==='scheme')v=dd.scheme||''
else if(f==='type')v=dd.type||''
else if(f==='brand')v=dd.brand||''
else if(f==='bank')v=(dd.bank||{}).name||''
else if(f==='country')v=(dd.country||{}).name||''
}
vals.push(v)
}
lines.push(vals.join(sep))
}
return lines.join('\n')
}

function doExport(){
var text=buildExportText()
if(!text)return
var blob=new Blob([text],{type:'text/plain;charset=utf-8'})
var url=URL.createObjectURL(blob)
var a=document.createElement('a')
a.href=url;a.download='bin-export.txt'
document.body.appendChild(a);a.click()
document.body.removeChild(a)
URL.revokeObjectURL(url)
}

function copyExport(){
var text=buildExportText()
if(!text)return
navigator.clipboard.writeText(text).then(function(){
var b=document.getElementById('cpb')
var orig=b.textContent
b.textContent='Copied!'
setTimeout(function(){b.textContent=orig},1500)
})
}

document.getElementById('go').addEventListener('click',startCheck)
document.getElementById('clr').addEventListener('click',clearAll)
document.getElementById('exp').addEventListener('click',toggleExport)
document.getElementById('inp').addEventListener('keydown',function(e){
if((e.ctrlKey||e.metaKey)&&e.key==='Enter')startCheck()
})
</script>
</body>
</html>`
