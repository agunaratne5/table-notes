let region='',budget='',stage=0
const locations=['CBD','South east','East','North','West','Inner south','Daylesford','Unplaced']
const bands=['Under $20','$20–40','$40–80','$80+','Price unknown']
function priceBand(r){
 const val=r.paid||r.expected||r.price||''
 if(val==='Under $20')return bands[0]
 const m=val.match(/^\$?(\d+(?:\.\d+)?)(?:–(\d+))?(\+)?$/)
 if(!m||m[3])return bands[4]
 let n=Number(m[1]);return bands[n<20?0:n<40?1:n<80?2:3]
}
function matches(r,depth=3){
 return (!region||zone(r)===region)&&(depth<2||kind==='All food'||kind===r.type)&&(depth<3||!budget||priceBand(r)===budget)
}
const candidates=()=>rows.filter(r=>r.state!=='Archive'&&matches(r,stage))
const names=['Area','Cuisine','Budget']
const chosen=()=>[region||'Anywhere',kind==='All food'?'Any food':kind,budget||'Any price']
function options(){
 let list=candidates()
 const choices=stage===0?locations:stage===1?[...new Set(list.map(r=>r.type))].sort():bands
 const key=r=>stage===0?zone(r):stage===1?r.type:priceBand(r)
 return choices.map(label=>({label,n:list.filter(r=>key(r)===label).length})).filter(v=>v.n)
}
function clearAll(toList=false){
 region='';budget='';kind='All food';filter='All';query='';sort='Default';stage=toList?3:0;render()
 if(toList)$('#places')?.scrollIntoView()
}
function step(s,idx){
 const val=idx===-1?'':options()[idx].label
 if(s===0){region=val;kind='All food';budget=''}
 if(s===1){kind=val||'All food';budget=''}
 if(s===2)budget=val
 stage=s+1;filter='All';query='';sort='Default'
 render();topFocus()
}
function topFocus(){window.scrollTo(0,0);let el=$('.picker h2')||$('#places h2');if(el){el.tabIndex=-1;el.focus({preventScroll:true})}}
function revise(s){
 stage=s;filter='All';query='';sort='Default'
 if(s===0)region=''
 if(s<2)kind='All food'
 budget=''
 render();topFocus()
}
function shortcut(){stage=3;query='';sort='Default';filter='All';render();topFocus();$('.search input').focus({preventScroll:true})}
function choices(){
 if(tab!=='Guide'||stage!==3)return ''
 return `<div class="chosen">${chosen().map((v,i)=>`<button onclick="revise(${i})" aria-label="Change ${names[i]} · ${esc(v)}">${esc(v)}${icon('down')}</button>`).join('')}<button class="clear" onclick="clearAll()">Start over</button></div>`
}
function controls(){return `<div class="filters"><label class="search">${icon('search')}<input type="search" aria-label="Search places" value="${esc(query)}" placeholder="Place, dish or suburb" oninput="query=this.value;results()"></label>${tab==='Map'?select('type',['All food',...new Set(rows.map(r=>r.type).sort())],kind,'aria-label="Food category" onchange="kind=this.value;results()"')+select('price',['Any price',...bands],budget||'Any price','aria-label="Budget" onchange="budget=this.value===\'Any price\'?\'\':this.value;results()"'):''}${select('sort',['Default','Indicative score','My score','My value','Worth the trip'],sort,'aria-label="Sort or narrow results" onchange="sort=this.value;results()"')}</div>`}
function featured(){
 let r=rows.find(r=>r.state==='Tried'&&image(r))||rows.find(r=>r.state==='Tried')
 if(!r)return preview()
 return `<article class="feature"><button class="hero" onclick="details('${r.id}')">
 <span class="featurephoto">${image(r)?photo(r):'<span class="noPic">Table Notes</span>'}</span>
 <span class="between"><b>${esc(shortName(r))}</b><i>${esc(r.sub)}</i></span><span>${esc(r.dish||r.type)}</span>
 <span class="meta">${esc([mine(r)?mine(r)+'/10 '+(score(r)?'overall':'for food'):'My journal',r.trip].filter(Boolean).join(' · '))}</span></button></article>`
}
function preview(){
 const list=candidates()
 return `<article class="matches"><div class="between"><h2>${list.length} ${list.length===1?'match':'matches'}</h2><button onclick="step(2,-1)">See all</button></div>${list.slice(0,4).map(r=>row(r)).join('')}</article>`
}
function explore(){
 const list=candidates(),opts=options()
 const heading=['Where are you eating?','What are you craving?','What’s your budget?'][stage]
 return `<section class="explore phase${stage}"><div class="picker">
 <div class="steps">${names.map((n,i)=>i<stage?`<button onclick="revise(${i})">${esc(chosen()[i])}</button>`:`<span ${i===stage?'aria-current="step"':''}>${n}</span>`).join(icon('next'))}<button class="direct" aria-label="Search all places" onclick="clearAll();shortcut()">${icon('search')}</button></div>
 <div class="ask"><h2 class="big">${heading}</h2></div>
 ${stage===2?'<p class="meta budgetnote">Based on the listed dish or the lower end of a price range. Any price includes unknowns.</p>':''}
 <div class="options">${opts.map(({label,n},i)=>`<button onclick="step(${stage},${i})"><span>${label==='Unplaced'?'Suburb unknown':esc(label)}</span><small>${n}</small></button>`).join('')}</div>
 <div class="pickerfoot"><button onclick="step(${stage},-1)">${['Any area','Any cuisine','Any price'][stage]}</button>${stage===0?'<button onclick="step(2,-1)">Browse all '+list.length+'</button>':'<button onclick="revise('+(stage-1)+')">Back</button>'}</div></div>
 ${stage===0?featured():preview()}</section>`
}
let previousDraw=''
function pick(){
 const all=filtered().filter(r=>r.state!=='Archive'&&(tab!=='Map'||zone(r)===area))
 const list=all.length>1?all.filter(r=>r.id!==previousDraw):all
 if(!list.length){toast('No matching places. Try a different filter.');return}
 const r=list[Math.floor(Math.random()*list.length)];previousDraw=r.id
 show('Pick for me',`<div class="draw"><p class="meta">${esc(r.sub)} · ${esc(r.type)}</p><h2>${esc(r.name)}</h2><p>${esc(r.dish||'Explore the menu')}${r.paid||r.price||r.expected?' · '+esc(r.paid||r.expected?'$'+(r.paid||r.expected):r.price):''}</p><div class="actions"><button class="primary" onclick="details('${r.id}')">View place</button>${all.length>1?'<button onclick="pick()">Pick another</button>':''}</div></div>`)
}
