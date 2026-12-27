const $=s=>document.querySelector(s),modal=$('#sheet'),main=$('main')
const paths={Guide:'M4 5h16v15H4zM8 3v4m8-4v4M8 11h8m-8 4h5',Map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',Journal:'M5 3h12a2 2 0 0 1 2 2v16H6a3 3 0 0 1-3-3V6a3 3 0 0 1 2-3M3 18q0-3 3-3h13M8 7h7m-7 4h4',plus:'M12 4v16M4 12h16',close:'M6 6l12 12M6 18L18 6',more:'M5 12h.1M12 12h.1M19 12h.1',next:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',bowl:'M2 11h20q-1 8-10 8T2 11ZM8 21h8M10 11l10-9M13 11l9-6M6 8q2-1 0-3M10 6q2-1 0-3',fish:'M2 12q6-10 15-2l5-4v12l-5-4Q8 22 2 12ZM8 7.8q4 4.2 0 8.4M6 11.7h.3M11 7l-1-3 5 4M11 17l-1 3 5-4',pasta:'M2 13h20q-2 7-10 7T2 13ZM8 13V6q0-2 2-2h5M11 13V8q0-2 2-2h2M14 13V9h1M14 4h8m-8 3h8',grill:'M3 13h18q-1 6-9 6t-9-6ZM9 19l-2 3m8-3 2 3M7 10c3-3-3-3 0-6m5 6c3-3-3-4 0-8m5 8c3-3-3-3 0-6M3 10h1m16 0h1',bread:'M3 11q0-8 9-8t9 8ZM3 14h18M3 17h18q0 4-4 4H7q-4 0-4-4ZM8 8h.2m4-2h.2m4 2h.2',plate:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M2 4v6l2 2 2-2V4M4 4v16M21 20V4q-3 4-2 9h2',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}" ${k==='more'?'stroke-width="3.5"':''}/></svg>`
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const canon=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
const select=(name,items,val,attrs='')=>`<span class="select"><select name="${name}" ${attrs}>${items.map(i=>`<option ${val===i?'selected':''}>${esc(i)}</option>`).join('')}</select>${icon('down')}</span>`
let rows=structuredClone(seed),tab='Guide',filter='All',query='',kind='All food',sort='Default',area='CBD',toastid,dirty=false,editing=null
const states=['To try','Tried','Archive'],trips=['Decide later','Worth the trip','If nearby','Skip'],find=id=>rows.find(x=>x.id===id)
const score=r=>r.food!==''&&r.value!==''?(Math.round((Math.round(r.food*10)*65+Math.round(r.value*10)*35)/100)/10).toFixed(1):''
const status=r=>r.state
const mine=r=>score(r)||r.food
const number=r=>mine(r)!==''?`<span class="score">${esc(mine(r))}<i>/10</i></span>`:''
const image=r=>r.photos[0]||(r.id==='0'?'slice.webp':'')
const photo=r=>`<span class="pic${r.photos.length?'':' cut'}"><img src="${esc(image(r))}" alt="${esc(r.dish||r.name)}">${!r.photos.length?'<em>Sample image</em>':''}</span>`
function glyph(r){let k=({1:'fish',2:'bowl',3:'pasta',4:'grill'})[r.id]||(/Burgers|Sandwiches|Bakery|Vietnamese/.test(r.type)?'bread':/Korean|Chinese|Thai|Japanese/.test(r.type)?'bowl':'plate');return image(r)?`<img class="thumb${r.photos.length?'':' cutthumb'}" alt="" src="${esc(image(r))}">`:`<span class="glyph">${icon(k)}</span>`}
function row(r,short=false){
 const a=assessment(r)
 const info=short?[r.sub,r.type]:[r.sub,r.dish||a.items[0]?.[0]||r.type,r.paid?'$'+r.paid+' paid':r.expected?'$'+r.expected:r.price]
 let side=`<span class="status">${status(r)}</span>`
 if(a.value)side=`<strong>${a.value}<span class="tiny">/10</span></strong><small>${r.state==='Tried'?'Rating':'Indicative'}</small>`
 if(r.state==='Tried'&&mine(r)&&sort!=='Indicative score')side=number(r)+`<small>${score(r)?'My score':'Food'}</small>`
 if(sort==='My value')side=`<strong>${esc(r.value)}/10</strong><small>My value</small>`
 return `<button class="row" onclick="details('${r.id}')">${glyph(r)}<span class="copy"><strong>${esc(r.name)}</strong><small>${info.filter(Boolean).map(esc).join(' · ')}</small></span>${short?'':`<span class="right summary">${side}${r.trip?`<small>${esc(r.trip)}</small>`:''}</span>`}${icon('next')}</button>`}
function change(f,scroll=false){filter=f;sort='Default';query='';render();if(scroll)$('#places').scrollIntoView()}
function tabs(){return `<div class="tabs">${['All','To try','Tried','Favourites','Archive'].map(f=>`<button aria-pressed="${filter===f}" class="${filter===f?'active':''}" onclick="change('${f}')">${f}</button>`).join('')}</div>`}
function filtered(){
let list=rows.filter(r=>(filter==='All'?r.state!=='Archive':filter==='Favourites'?r.star==='yes'&&r.state!=='Archive':filter===r.state)&&matches(r)&&canon([r.name,r.sub,r.type,r.dish,r.note,r.skip||'',r.occasion||'',r.trip,r.tip,r.address,dishSearch(r)].join(' ')).includes(canon(query.trim())))
if(sort==='My score')list=list.filter(r=>r.state==='Tried'&&score(r)).sort((a,b)=>score(b)-score(a))
if(sort==='My value')list=list.filter(r=>r.state==='Tried'&&r.value!=='').sort((a,b)=>b.value-a.value)
if(sort==='Indicative score')list=list.filter(r=>assessment(r).value).sort((a,b)=>assessment(b).value-assessment(a).value)

if(sort==='Worth the trip')list=list.filter(r=>r.trip==='Worth the trip'&&r.state==='Tried')
return list}
function render(){
tab=({map:'Map',journal:'Journal'})[location.hash.slice(1)]||'Guide'
$('nav').innerHTML=['Guide','Map','Journal'].map(k=>`<a href="#${k.toLowerCase()}" onclick="if(location.hash===this.hash){event.preventDefault();openGuide()}" ${tab===k?'aria-current="page"':''}>${icon(k)}${k==='Guide'?'My list':k}</a>`).join('')
main.innerHTML=`<div class="wrap"><header><div class="mast"><h1>${tab==='Guide'?'<span class="logo">Table<i>Notes</i></span>':tab==='Map'?'Food map':'My journal'}</h1></div><div class="flex"><button class="circle mobile" aria-label="More options" onclick="more()">${icon('more')}</button><button class="primary add" aria-label="Add place" onclick="edit()">${icon('plus')}<span>Add place</span></button></div></header>${tab==='Journal'?journal():`${tab==='Guide'&&stage<3?explore():''}<section id="places"><div class="between sectionhead"><h2>${tab==='Map'?'Browse by area':'My restaurants'}</h2><span class="meta" aria-live="polite" id="count"></span></div>${choices()}${controls()}${tabs()}<div id="list"></div></section>`}<div class="foot"><button onclick="plan()">How to use</button><button onclick="backup()">Data & backups</button></div></div>`;results()}
function results(){if(!$('#list'))return;let x=filtered();if($('#count'))$('#count').textContent=x.length+' '+(filter==='All'?'active':'results')
let note=({'My score':'Only visits with both food and value ratings.','My value':'Sorted by your value rating.','Indicative score':'Highest first. Includes estimates. Unscored entries are hidden.'})[sort]||''
$('#list').innerHTML=`<div class="between help">${x.length&&filter!=='Archive'?`<button class="drawbutton" onclick="pick()"> Pick for me</button>`:''}<span class="tiny">${note||''}</span><button onclick="method()">Scoring guide</button></div>`+(x.length?tab==='Map'?drawMap(x):x.map(r=>row(r)).join(''):'<div class="empty"><h3>No matching places</h3><p>Try another search or clear the filters.</p><button onclick="clearAll(true)">Clear filters</button></div>')}
function journal(){let list=rows.filter(r=>r.state==='Tried');return `<section class="journal"><p class="meta">${list.length} tried · ${list.filter(r=>r.trip==='Worth the trip').length} worth the trip · ${list.filter(r=>!rated(r)).length} awaiting a rating</p><h2>My visits</h2>${list.map(r=>row(r)).join('')||empty('Your first review will appear here.')}<h2>How I rate</h2><p>Food counts for 65% and value for 35%. A single rating stays separate until both are in.</p><button onclick="method()">See the scoring guide</button></section>`}
function openGuide(){
 if(modal.open)modal.close()
 clearAll(false);window.scrollTo(0,0)
}
window.onhashchange=openGuide


const areas={'West':[15,25,['Yarraville','Footscray','Moonee Ponds','Seddon','Sunshine','Maribyrnong','Williamstown','Spotswood','Essendon','Essendon Fields','Flemington']],'North':[39,11,['Brunswick East','Brunswick','Fitzroy','Carlton','Fairfield','Thornbury','Northcote','Collingwood','Preston','Coburg','Fitzroy North','Abbotsford','Carlton North','North Melbourne']],'CBD':[38,31,['CBD','Melbourne CBD','Melbourne City','City','West Melbourne']],'East':[72,28,['Kew','Camberwell','Hawthorn','Burwood','Ferny Creek','Box Hill','Ringwood','Doncaster','Richmond','Balwyn','Balwyn North','Box Hill South','Burwood East','Vermont','Deepdene','Kew East','Nunawading','Surrey Hills','Wantirna South','Cremorne','Ashburton','Glen Iris']],'Inner south':[55,49,['Malvern','Glen Huntly','South Yarra','Malvern East','Chadstone','Carnegie','Windsor','Prahran','St Kilda','Elsternwick','Caulfield','South Melbourne']],'South east':[68,68,['Moorabbin','Mordialloc','Springvale','Dandenong','Dandenong South','Clayton South','Clayton','Dandenong North','Mulgrave','Oakleigh','Noble Park','Glen Waverley','Keysborough','Malvern East / Moorabbin','Dandenong / Dandenong South']],'Daylesford':[20,90,['Daylesford']],'Unplaced':[79,90,[]]}
function zone(r){return Object.keys(areas).find(k=>areas[k][2].some(s=>canon(s)===canon(r.sub)))||'Unplaced'}
function drawMap(x){
let active=Object.keys(areas).filter(k=>x.some(r=>zone(r)===k));if(!active.includes(area))area=active[0]
return `<div class="maplayout"><div><div class="mapbox">
<svg viewBox="0 0 400 348" stroke="none" aria-label="Schematic of Melbourne regions around Port Phillip Bay" role="img"><defs><pattern id="grid" width="26" height="34" patternTransform="rotate(10)" patternUnits="userSpaceOnUse"><path d="M0 34V0H26" stroke="#fff" stroke-width="2.5"/></pattern></defs>
<path fill="url(#grid)" d="M0 0h400v348H0z"/><path fill="#dce7d7" d="M345 0l-9 37 18 35 46-15V0ZM83 0l-9 51 25-2L120 0M321 151l45-11 34 35v28l-38-16-33 7zM201 307l25-12 12 53h-24Z"/>
<g stroke="white" stroke-width="5"><path d="M0 72l103 10 89 16 210-47M37 0l18 87 24 95M143-3l-3 121 41 77 24 160M204-2l-44 101 70 85 170 118M307 0l-29 106-8 90 14 164M0 118l162-1 91 23 147 3M4 23l136 83 260 145M6 148l128-18 93 57 111 26 63 1"/></g>
<path d="M400 70q-69-18-123 34t-56 11-46 3-65 16-35 37" stroke="#b6d6e2" stroke-width="8"/><path d="M0 168L34 155 67 180 74 152 113 149 139 172 142 203 164 239 156 263 181 281 186 319 216 348H0Z" fill="#c8dfe8"/>
<text x="26" y="245" font-size="15" fill="#426275" stroke="none" font-style="italic">Port Phillip</text></svg>
${active.filter(k=>k!=='Daylesford').map(k=>`<button class="pin" style="left:${areas[k][0]}%;top:${areas[k][1]}%" aria-pressed="${k===area}" onclick="area='${k}';results();$('.pin[aria-pressed=true]').focus({preventScroll:true})"><span>${k} · ${x.filter(r=>zone(r)===k).length}</span></button>`).join('')}</div>
${active.includes('Daylesford')?`<button class="outside secondary" aria-pressed="${area==='Daylesford'}" onclick="area='Daylesford';results()">Daylesford · Outside Melbourne</button>`:''}<p class="tiny">Regions are approximate. Open a place in Maps for directions. Unplaced entries need a suburb or branch.</p></div><section><h2>${area}</h2><div class="list">${x.filter(r=>zone(r)===area).map(r=>row(r)).join('')}</div></section></div>`}
function show(title,html,action=''){dirty=false;editing=null;modal.className='';modal.innerHTML=`<div class="toolbar"><h2 id="title">${title}</h2><div class="flex">${action}<button aria-label="Close" class="circle" onclick="exitDialog()">${icon('close')}</button></div></div><div class="body">${html}</div>`;if(!modal.open)modal.showModal();modal.tabIndex=-1;modal.focus({preventScroll:true});modal.scrollTop=0}
function ask(text,yes){return new Promise(done=>{
 const box=$('#ask');box.innerHTML=`<p id="asktext">${esc(text)}</p><div class="actions"><button class="secondary" value="no">Cancel</button><button class="primary" value="yes">${esc(yes)}</button></div>`
 const end=v=>{box.close();done(v)};box.querySelectorAll('button').forEach(b=>b.onclick=()=>end(b.value==='yes'));box.oncancel=e=>{e.preventDefault();end(false)};box.showModal()})}
async function exitDialog(){if(!dirty||await ask('Discard unsaved changes?','Discard')){dirty=false;editing=null;modal.close()}}
modal.oncancel=e=>{e.preventDefault();exitDialog()}
function details(id){let r=find(id);if(r.state==='Tried')return entry(r);let map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([r.name,r.address,r.sub,'Melbourne VIC'].filter(Boolean).join(', '))
show(status(r),`${r.photos.length?`<div class="gallery">${r.photos.map(p=>`<img src="${esc(p)}" alt="Visit photo">`).join('')}</div><br>`:image(r)?photo(r):''}
<h2>${esc(r.name)}</h2><p class="meta">${esc([r.address,r.sub,r.type].filter(Boolean).join(' · '))}</p>
${r.dish?`<h3>${r.state==='Tried'?'My order':r.state==='Archive'?'Dish':'On the list'}</h3><p>${esc(r.dish)}</p>`:''}
${r.tip?`<p>${esc(r.tip)}</p>`:''}
${r.skip?`<h3>Skip</h3><p>${esc(r.skip)}</p>`:""}${r.occasion?`<h3>Best for</h3><p>${esc(r.occasion)}</p>`:""}
${r.note?`<h3>My notes</h3><p style="white-space:pre-line">${esc(r.note)}</p>`:''}
${r.price||r.expected?`<p class="meta">Indicative price · ${esc(r.expected?'$'+r.expected:r.price)}</p>`:''}
${reviewPanel(r)}
<div class="actions">${r.state==='Archive'?`<button class="secondary" onclick="move('${id}','To try')">Restore to list</button>`:`<button class="primary" onclick="edit('${id}',true)">Log visit</button>`}<a class="secondary" href="${map}" target="_blank" rel="noopener">Open in Maps</a></div>${r.state!=='Archive'?`<button onclick="move('${id}','Archive')">Archive place</button>`:''}`,heart(r)+`<button onclick="edit('${id}')">Edit</button>`)}
function toast(msg,undo){clearTimeout(toastid);$('#message').textContent=msg;if(undo){let b=document.createElement('button');b.textContent='Undo';b.onclick=undo;$('#message').append(b)}toastid=setTimeout(()=>$('#message').replaceChildren(),5500)}
async function move(id,state){let old=rows;try{await save(rows.map(r=>r.id===id?{...r,state}:r));modal.close();render();toast(state==='Archive'?'Archived':'Restored',async()=>{await save(old);render();toast('Change undone')})}catch(e){toast(e.message||'Couldn’t save. Check browser storage and try again.')}}
function edit(id,visit=false){
let r=find(id)||{name:'',sub:'',state:'To try',photos:[],food:'',value:'',type:'',dish:'',trip:'',note:'',paid:''}
let field=(key,label,attrs='')=>`<label>${label}<input name="${key}" value="${esc(r[key])}" ${attrs}></label>`
let rate='type="number" min="0" max="10" step=".1" inputmode="decimal" placeholder="0 to 10"'
show(id?(visit?'Log visit':'Edit place'):'Add place',`<form id="edit">
${field('name','Restaurant','required maxlength="120" pattern=".*\\S.*"')}<div class="two keep">${field('sub','Suburb','placeholder="Melbourne"')+field('type','Cuisine or style','placeholder="Italian"')}</div>${field('address','Street address (optional)')}${field('expected','Estimated price in A$ (optional)','type="number" min="0" step=".01" inputmode="decimal"')}<label>List${select('state',states,visit?'Tried':r.state)}</label>
${field('dish','Dish or order','placeholder="What would you order?"')}
<section id="rating">${field('date','Visit date','type="date"')}${field('caption','Postcard caption','maxlength="96" placeholder="One line to remember the meal"')}<div class="two keep">${field('food','Food / 10',rate)+field('value','Value / 10',rate)}</div>
<p class="meta" id="calc" aria-live="polite"></p>${field('paid','Amount paid (A$)','type="number" min="0" step=".01" inputmode="decimal"')}<label>Would you make the trip?${select('trip',trips,r.trip||trips[0])}</label></section>
${field('skip','What to skip (optional)')}${field('occasion','Best for (optional)','placeholder="Quick lunch, date night, groups"')}<label>My notes<textarea name="note" rows="3" placeholder="What stood out? What would you skip?">${esc(r.note)}</textarea></label>
<label>Add photos<input type="file" multiple name="photo" accept="image/*"></label>
<div id="previews" class="flex" style="flex-wrap:wrap"></div><p id="err" class="error" role="alert"></p><button class="primary" type="submit" style="width:100%">Save place</button></form>`)
let f=$('#edit');editing={id,visit};if(visit&&!r.date)f.elements.date.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Melbourne'}).format(new Date());let photos=r.photos.slice(),btn=f.querySelector('[type=submit]')
function calc(){let a=Object.fromEntries(new FormData(f));$('#rating').hidden=a.state!=='Tried';$('#calc').textContent=score(a)?'My score   '+score(a)+'/10':'Add both ratings for a score. Food 65% · Value 35%.'}
function previews(){$('#previews').innerHTML=photos.map((p,i)=>`<button type="button" aria-label="Remove photo ${i+1}"><img class="thumb" src="${esc(p)}" alt="">${icon('close')}</button>`).join('');$('#previews').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{photos.splice(i,1);dirty=true;previews()})}
calc();previews();f.oninput=()=>{dirty=true;calc()}
f.photo.onchange=async()=>{btn.disabled=true;$('#err').textContent='';try{for(let file of f.photo.files){if(photos.length>=6)throw Error('Up to six photos per place.');photos.push(await compress(file))}}catch(e){$('#err').textContent=e.message||'Choose another photo.'}finally{f.photo.value='';previews();btn.disabled=false}}
f.onsubmit=async e=>{e.preventDefault();if(btn.disabled)return;btn.disabled=true;let a=Object.fromEntries(new FormData(f));delete a.photo;for(let k in a)a[k]=a[k].trim()
if(!a.name){$('#err').textContent='Enter a restaurant name.';btn.disabled=false;return}
if(a.trip===trips[0])a.trip=''
let item={...r,...a,photos,id:id||crypto.randomUUID(),sub:a.sub||'Melbourne',type:a.type||'Other'}
try{await save([item,...rows.filter(x=>x.id!==id)]);modal.close();render();if(item.state==='Tried'){details(item.id)}else toast('Place saved')}catch(e){$('#err').textContent=e.message||'Couldn’t save. Check storage or try fewer photos.';btn.disabled=false}}
}
async function compress(file){let img=new Image(),url=URL.createObjectURL(file);try{img.src=url;await img.decode();let c=document.createElement('canvas'),s=Math.min(1,1440/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(url)}}


function more(){show('Options','<div class="actions"><button class="secondary" onclick="plan()">How to use</button><button class="secondary" onclick="backup()">Data & backups</button></div>')}
function plan(){show('How to use',`<h2>Table Notes</h2><h3>Pick a place</h3><p>Choose an area, cuisine and price. Tap any step to change it. Use “Pick for me” to draw a restaurant from the matches.</p><h3>Keep a memory</h3><p>Open a place and tap Log visit. Add photos, the order and your verdict. Make a postcard to keep a copy of the meal. Only the postcard caption is shared. Private notes and spend stay off the postcard.</p><h3>Keep a backup</h3><p>${savedWhere()} Data & backups makes a copy you can restore later.</p><button onclick="method()">Scoring guide</button>`)}
const download=Store.download
const savedWhere=()=>Store.mode==='cloud'?'Your edits and photos save to your Claude account, so they follow you between phone and computer. Only you can see them.':'Your edits and photos live in this browser on this device. Clearing site data removes them.'
async function saveBackup(){try{await download('Worth-the-Trip.json',JSON.stringify(await Store.exportRows(rows)),'application/json')}catch{$('#err').textContent='Couldn’t read one of your photos. Try again.'}}
function csv(){let keys=['name','sub','address','type','state','dish','food','value','weighted','paid','trip','skip','occasion','note','caption','date','star','refValue','price','tip']
let line=a=>a.map(v=>{let s=String(v??'');return '"'+(/^\s*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'}).join(',')
download('Melbourne-places.csv','\ufeff'+[line(['Place','Suburb','Address','Style','List','Order','My food','My value','My score','Paid AUD','Trip verdict','Skip','Best for','My notes','Postcard caption','Visit date','Favourite','Indicative value','Indicative price','Tip','Dish ratings','Indicative /10']),...rows.map(r=>{const a=assessment(r);return line([...keys.map(k=>k==='weighted'?score(r):k==='price'&&r.expected?'$'+r.expected:r[k]),a.raw,a.value])})].join('\r\n'),'text/csv;charset=utf-8')}
function backup(){show('Data & backups',`<h2>Keep a copy</h2><p>${savedWhere()}</p>
<p>${rows.length} entries · ${rows.reduce((n,r)=>n+r.photos.length,0)} added photos</p><div class="actions"><button class="primary" onclick="saveBackup()">Back up with photos</button><button onclick="csv()" class="secondary">Export CSV</button></div><hr><label>Restore a backup<input type="file" id="restore" accept=".json"></label><p class="meta">Restore replaces your saved entries after confirmation. New guide listings are added to older backups. CSV is for spreadsheets only.</p><p id="err" class="error" role="alert"></p>`)
$('#restore').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data)||!data.length||new Set(data.map(r=>r.id)).size!==data.length||!data.every(r=>Object.values(r).every(v=>typeof v==='string'||v===r.photos)&&/^[a-z0-9-]{1,48}$/.test(r.id)&&r.name&&r.type&&r.sub&&typeof r.state==='string'&&Array.isArray(r.photos)&&r.photos.every(p=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p))&&['food','value','note','dish'].every(k=>typeof r[k]==='string')))throw Error()
if(await ask('Replace this list with '+data.length+' backed-up entries?','Replace')){await save(mergeCatalogue(data),true);modal.close();clearAll(false);toast('Backup restored')}}catch{$('#err').textContent='Couldn’t restore. Choose a valid JSON backup and check available storage.'}}}
async function save(next,replace=false){rows=await Store.save(next.map(settle),rows,replace)}
// Fresh rows can arrive from another device. Leave an open sheet or a search in progress alone.
function receive(next){
 if(JSON.stringify(next)===JSON.stringify(rows))return
 rows=next
 if(document.activeElement?.type==='search'){results();return}
 const y=scrollY;render();scrollTo(0,y)
}
// Keeps a half-filled form if the page updates while it is open.
function draft(){const f=$('#edit');return editing&&f?{...editing,fields:Object.fromEntries([...new FormData(f)].filter(([k])=>k!=='photo'))}:{}}
async function start(saved){
 openGuide()
 try{await Store.open(receive)}catch(e){console.error(e);toast('Storage unavailable. Changes can’t be saved.')}
 if(saved?.fields&&!modal.open){edit(saved.id,saved.visit);const f=$('#edit');for(const k in saved.fields)if(f.elements[k])f.elements[k].value=saved.fields[k];f.oninput()}
}
