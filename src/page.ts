// String.raw keeps regex backslashes intact; the page must not contain backticks or ${.
export const PAGE = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BIN Checker</title>
<link rel="icon" href="data:,">
<style>
*,::before,::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0d1117;color:#e6edf3;min-height:100vh}
.w{max-width:1400px;margin:0 auto;padding:24px 16px}
h1{font-size:20px;font-weight:600;margin-bottom:16px;color:#f0f6fc}
h1 b{color:#58a6ff;font-weight:700}
textarea{width:100%;height:150px;padding:10px 12px;font:13px/1.6 Consolas,Monaco,'Courier New',monospace;color:#e6edf3;background:#0d1117;border:1px solid #30363d;border-radius:6px;resize:vertical;outline:none}
textarea:focus{border-color:#58a6ff;box-shadow:0 0 0 3px rgba(88,166,255,.15)}
textarea::placeholder{color:#484f58}
.bar{display:flex;align-items:center;gap:10px;margin:10px 0;flex-wrap:wrap}
.btn{padding:6px 16px;font-size:13px;font-weight:500;color:#fff;background:#238636;border:1px solid rgba(240,246,252,.1);border-radius:6px;cursor:pointer;line-height:20px;font-family:inherit}
.btn:hover{background:#2ea043}
.btn:disabled{opacity:.5;cursor:default}
.bd{background:#21262d;border-color:#30363d;color:#c9d1d9}
.bd:hover{background:#30363d;border-color:#8b949e}
.bx{padding:1px 8px;font-size:12px}
.st{font-size:12px;color:#8b949e}
.st i{font-style:normal;margin-right:12px}
.so{color:#3fb950}.se{color:#f85149}.sc{color:#d2a8ff}
.pg{height:2px;background:#21262d;border-radius:1px;overflow:hidden;opacity:0;transition:opacity .2s}
.pg.on{opacity:1}
.pg em{display:block;height:100%;width:0;background:#58a6ff;transition:width .3s;font-style:normal}
.tw{overflow-x:auto;overflow-y:auto;max-height:calc(100vh - 280px);border:1px solid #21262d;border-radius:6px;margin-top:12px;display:none}
table{width:100%;border-collapse:collapse;font-size:13px}
thead{background:#161b22;position:sticky;top:0;z-index:1}
th{padding:8px 10px;text-align:left;font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#8b949e;border-bottom:1px solid #21262d;white-space:nowrap;background:#161b22}
td{padding:5px 10px;border-bottom:1px solid #161b22;white-space:nowrap}
tbody tr:hover{background:rgba(177,186,196,.04)}
.ro td:first-child{border-left:2px solid #3fb950}
.re td:first-child{border-left:2px solid #f85149}
.rl td:first-child{border-left:2px solid #58a6ff}
.rw td:first-child{border-left:2px solid transparent}
.re{background:rgba(248,81,73,.04)}
.cn{font-family:Consolas,Monaco,monospace}
.cn b{color:#58a6ff;font-weight:600}
.cn .m{color:#484f58}
.bg{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:500}
.bo{background:rgba(63,185,80,.12);color:#3fb950}
.be{background:rgba(248,81,73,.12);color:#f85149}
.bl{background:rgba(88,166,255,.12);color:#58a6ff}
.bc{background:rgba(210,168,255,.12);color:#d2a8ff}
.bw{background:rgba(139,148,158,.08);color:#8b949e}
.sp{width:10px;height:10px;border:1.5px solid transparent;border-top-color:currentColor;border-radius:50%;animation:sp .5s linear infinite;display:inline-block}
@keyframes sp{to{transform:rotate(360deg)}}
.mt{text-align:center;padding:48px 16px;color:#484f58;font-size:14px}
</style>
</head>
<body>
<div class="w">
<h1><b>BIN</b> Checker</h1>
<textarea id="inp" placeholder="Paste cards here, one per line&#10;&#10;card|exp|cvv  or  card|mm|yy|cvv|info&#10;&#10;4571736012345678|12/27|123&#10;5212345678901234|08|25|456|John Doe"></textarea>
<div class="bar">
<button class="btn" id="go">Check</button>
<button class="btn bd" id="clr">Clear</button>
<span class="st" id="st"></span>
</div>
<div class="pg" id="pg"><em id="pf"></em></div>
<div class="tw" id="tw">
<table>
<thead><tr>
<th>#</th><th>Card</th><th>Exp</th><th>CVV</th><th>Info</th>
<th>Scheme</th><th>Type</th><th>Brand</th><th>Bank</th><th>Country</th><th>Status</th>
</tr></thead>
<tbody id="tb"></tbody>
</table>
</div>
<div class="mt" id="mt">Paste card data above and click <b>Check</b></div>
</div>
<script>
var rows=[], binRes={}, busy=false

function esc(s) {
  if (!s) return ''
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

function sleep(ms) { return new Promise(function(r){setTimeout(r,ms)}) }

function parseLine(line) {
  line = (line||'').trim()
  if (!line) return null
  var parts
  if (line.indexOf('|') !== -1) parts = line.split('|')
  else if (line.indexOf('\t') !== -1) parts = line.split('\t')
  else parts = [line]
  if (!parts.length) return null
  var card = parts[0].replace(/\D/g,'')
  if (card.length < 6) return null
  var bin = card.slice(0,6), exp='', cvv='', info=''
  if (parts.length === 2) {
    if (/^\d{3,4}$/.test(parts[1].trim())) cvv = parts[1].trim()
    else exp = parts[1].trim()
  } else if (parts.length === 3) {
    exp = parts[1].trim(); cvv = parts[2].trim()
  } else if (parts.length >= 4) {
    var p1=parts[1].trim(), p2=parts[2].trim(), p3=parts[3].trim()
    if (/^\d{1,2}$/.test(p1) && /^\d{2,4}$/.test(p2) && /^\d{3,4}$/.test(p3)) {
      exp = p1+'/'+p2; cvv = p3
      info = parts.slice(4).map(function(x){return x.trim()}).join(' ')
    } else {
      exp = p1; cvv = p2
      info = parts.slice(3).map(function(x){return x.trim()}).join(' ')
    }
  }
  return {card:card, bin:bin, exp:exp, cvv:cvv, info:info}
}

function bdg(s, err, bin) {
  if (s==='w') return '<span class="bg bw">Waiting</span>'
  if (s==='l') return '<span class="bg bl"><span class="sp"></span> Loading</span>'
  if (s==='o') return '<span class="bg bo">OK</span>'
  if (s==='c') return '<span class="bg bc">Cached</span>'
  if (s==='e') return '<span class="bg be">'+esc(err||'Error')+'</span> <button class="btn bd bx" onclick="retryBin(\''+bin+'\')">Retry</button>'
  return ''
}

function renderTable() {
  var h=''
  for (var i=0; i<rows.length; i++) {
    var r=rows[i]
    h+='<tr id="r'+i+'" class="rw">'
    h+='<td>'+(i+1)+'</td>'
    h+='<td class="cn"><b>'+esc(r.card.slice(0,6))+'</b><span class="m">'+esc(r.card.slice(6))+'</span></td>'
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

function updateRow(idx, data, st, err) {
  var tr=document.getElementById('r'+idx)
  if (!tr) return
  tr.className = st==='e'?'re': st==='l'?'rl': st==='w'?'rw': 'ro'
  var td=tr.querySelectorAll('td')
  if (data) {
    var bk=data.bank||{}, co=data.country||{}
    td[5].textContent = data.scheme||'-'
    td[6].textContent = data.type||'-'
    td[7].textContent = data.brand||'-'
    td[8].textContent = bk.name||'-'
    td[9].textContent = co.name ? (co.emoji?co.emoji+' ':'')+co.name : '-'
  }
  td[10].innerHTML = bdg(st, err, rows[idx].bin)
}

function updateStats() {
  var ok=0, fail=0, cached=0
  for (var i=0; i<rows.length; i++) {
    var r=binRes[rows[i].bin]
    if (!r) continue
    if (r.error) fail++; else if (r.cached) cached++; else ok++
  }
  var p=[]
  p.push('<i>Total: '+rows.length+'</i>')
  if (ok) p.push('<i class="so">OK: '+ok+'</i>')
  if (cached) p.push('<i class="sc">Cached: '+cached+'</i>')
  if (fail) p.push('<i class="se">Failed: '+fail+'</i>')
  document.getElementById('st').innerHTML=p.join('')
}

function showProg(on){document.getElementById('pg').classList.toggle('on',on)}
function setProg(pct){document.getElementById('pf').style.width=pct+'%'}

async function lookupBin(bin) {
  for (var i=0;i<rows.length;i++) {
    if (rows[i].bin===bin) updateRow(i,null,'l',null)
  }
  try {
    var res = await fetch('/api/'+bin)
    var body = await res.json()
    var fc = res.headers.get('X-Cache')==='HIT'
    if (!res.ok) {
      binRes[bin]={error: body.error||'Error '+res.status}
      for (var i=0;i<rows.length;i++) {
        if (rows[i].bin===bin) updateRow(i,null,'e',binRes[bin].error)
      }
      return
    }
    binRes[bin]={data:body, cached:fc}
    var s=fc?'c':'o'
    for (var i=0;i<rows.length;i++) {
      if (rows[i].bin===bin) updateRow(i,body,s,null)
    }
  } catch(e) {
    binRes[bin]={error:'Network error'}
    for (var i=0;i<rows.length;i++) {
      if (rows[i].bin===bin) updateRow(i,null,'e','Network error')
    }
  }
}

async function startCheck() {
  if (busy) return
  var input=document.getElementById('inp').value.trim()
  if (!input) return
  busy=true
  document.getElementById('go').disabled=true

  rows=[]
  var lines=input.split('\n')
  for (var i=0;i<lines.length;i++) {
    var p=parseLine(lines[i])
    if (p) rows.push(p)
  }
  if (!rows.length) {
    document.getElementById('st').innerHTML='<i class="se">No valid cards found</i>'
    busy=false; document.getElementById('go').disabled=false
    return
  }

  renderTable()

  var bins=[], seen={}
  for (var i=0;i<rows.length;i++) {
    var bin=rows[i].bin
    if (!seen[bin]) {
      seen[bin]=1
      if (binRes[bin] && binRes[bin].data) {
        var s=binRes[bin].cached?'c':'o'
        for (var k=0;k<rows.length;k++) {
          if (rows[k].bin===bin) updateRow(k,binRes[bin].data,s,null)
        }
      } else {
        delete binRes[bin]
        bins.push(bin)
      }
    }
  }
  updateStats()

  if (bins.length) {
    showProg(true); setProg(0)
    for (var j=0;j<bins.length;j++) {
      await lookupBin(bins[j])
      updateStats()
      setProg(Math.round(((j+1)/bins.length)*100))
      if (j<bins.length-1) await sleep(300)
    }
    showProg(false)
  }
  busy=false; document.getElementById('go').disabled=false
}

async function retryBin(bin) {
  delete binRes[bin]
  await lookupBin(bin)
  updateStats()
}

function clearAll() {
  rows=[]; binRes={}
  document.getElementById('inp').value=''
  document.getElementById('tb').innerHTML=''
  document.getElementById('tw').style.display='none'
  document.getElementById('mt').style.display=''
  document.getElementById('st').innerHTML=''
  showProg(false)
}

document.getElementById('go').addEventListener('click',startCheck)
document.getElementById('clr').addEventListener('click',clearAll)
document.getElementById('inp').addEventListener('keydown',function(e){
  if ((e.ctrlKey||e.metaKey) && e.key==='Enter') startCheck()
})
</script>
</body>
</html>`
