// The picker: where, what, how much. Every place has exactly one answer at each step, so nothing repeats and nothing drops out.
let region='',crave='',budget='',stage=0,me=null,radius=5,busy=false
const names=['Where','What','How much']

// ---- Icons
const typeIcons={Bakery:'croissant','Café':'hot_beverage',Dessert:'shortcake',Burgers:'hamburger',Sandwiches:'sandwich',Japanese:'sushi',Korean:'pot_of_food',Chinese:'dumpling',Cantonese:'takeout_box',Uyghur:'meat_on_bone',
 Vietnamese:'steaming_bowl',Malaysian:'curry_rice',Thai:'hot_pepper',Indonesian:'cooked_rice',Filipino:'poultry_leg',Cambodian:'coconut','Sri Lankan':'curry_rice',
 Italian:'spaghetti',Pizza:'pizza',Greek:'stuffed_flatbread',Mediterranean:'green_salad',Turkish:'stuffed_flatbread',Lebanese:'falafel',
 Pub:'clinking_beer_mugs',Steakhouse:'cut_of_meat',Argentinian:'cut_of_meat',Seafood:'shrimp','Wine bar':'wine_glass',French:'baguette_bread',Mexican:'taco',Market:'shopping_bags','Asian fusion':'oden','Modern Australian':'fork_and_knife_with_plate'}
const typeIcon=type=>typeIcons[type]||'fork_and_knife_with_plate'
// A place's own icon follows what you'd order there: the dish first, then the name, then the style of place. First match wins.
const dishIcons=[
 [/crookie|cookie/,'cookie'],[/croissant|pain au|suisse|morning bun/,'croissant'],[/doughnut|donut/,'doughnut'],[/croffle|waffle/,'waffle'],[/hotcake|(?<!chive )pancake/,'pancakes'],[/curry pie|meat pie|\bpie\b/,'pie'],[/bagel/,'bagel'],
 [/lobster roll/,'lobster'],[/praline|chocolate bar/,'chocolate_bar'],[/rice pudding/,'custard'],[/hot dog/,'hot_dog'],[/katsu sandwich|egg sando|sando\b|toastie|la veneta|focaccia|^sandwich$|(cold cut|salumi|chicken|gado-gado) sandwich/,'sandwich'],
 [/banh mi|baguette|cheesesteak|\bsub\b|rocco roll/,'baguette_bread'],
 [/canes\b|schnitzel|cotoletta|markos special|fried chicken(?! (thigh )?burger)|tenders|braised duck|soy-braised|peking duck|roast duck/,'poultry_leg'],
 [/smash|burger/,'hamburger'],[/pizza/,'pizza'],
 [/fish and chips|seafood chowder|barramundi/,'fish'],[/fries|chips/,'french_fries'],
 [/taco/,'taco'],[/burrito/,'burrito'],[/souvlaki|gyros|kebab|gozleme/,'stuffed_flatbread'],[/fatteh|hummus|falafel/,'falafel'],[/crab curry/,'curry_rice'],[/pork chop rice/,'cooked_rice'],[/^flatbread|^roti|naan/,'flatbread'],
 [/tsukune|skewer|robata/,'oden'],[/ribs?\b|galbi|lamb skewer/,'meat_on_bone'],
 [/pasta|pappardelle|spaghetti|lasagne|gnocchi/,'spaghetti'],
 [/dumpling|bao\b/,'dumpling'],[/rice rolls/,'takeout_box'],[/shengjian/,'dumpling'],
 [/ramen|noodle|laksa|\bmee\b|teow|pho\b|bun with|soup/,'steaming_bowl'],
 [/sushi|maki|salmon/,'sushi'],[/tonkatsu|teishoku|chawanmushi/,'bento_box'],[/hamburg/,'cooking'],
 [/bibimbap|haejang|chive pancake|jjigae|stew/,'pot_of_food'],[/curry|padang/,'curry_rice'],[/fried rice|with rice|hoppers/,'cooked_rice'],
 [/bbq|crying tiger|tartare|cumin|crispy pork|roast|steak|beef/,'cut_of_meat'],[/hunan|chong ?qing|sichuan|spice/,'hot_pepper'],
 [/castella|cake|mont blanc|sticky date|pudding|sweet|praline|dessert/,'shortcake'],[/cinnamon|scroll/,'croissant'],[/mochi/,'dango'],[/canele|sourdough|bread/,'bread'],
 [/brunch/,'cooking'],[/coffee|brew|filter/,'hot_beverage'],[/kare/,'pot_of_food']
]
const iconByDish=text=>{const t=canon(text||'');return t&&dishIcons.find(([k])=>k.test(t))?.[1]}
// Places whose dish line doesn't say it.
const iconFixes={46:'shopping_bags',125:'poultry_leg'}
const placeIcon=r=>(indexById.get(r.id)?.dish===r.dish&&iconFixes[r.id])||iconByDish(r.dish)||iconByDish(shortName(r))||typeIcon(r.type)
const pic=(name,cls='')=>`<img class="ico ${cls}" src="food/${name}.webp" alt="" width="72" height="72" draggable="false">`
const foodBadge=r=>`<span class="glyph badge">${pic(placeIcon(r))}</span>`

// ---- Where
const NEAR='Near me',radii=[2,5,10,20]
const locations=['CBD','Inner south','North','East','South east','West','Daylesford','Unplaced']
const zoneIcons={CBD:'cityscape','Inner south':'tram',North:'artist_palette',East:'deciduous_tree','South east':'beach_with_umbrella',West:'ship',Daylesford:'mountain',Unplaced:'world_map',[NEAR]:'round_pushpin'}
const zoneName=z=>z==='Unplaced'?'No suburb yet':z
function km(r){
 const p=me&&locate(r);if(!p)return Infinity
 const R=Math.PI/180,a=Math.sin((p.at[1]-me.at[1])*R/2)**2+Math.cos(me.at[1]*R)*Math.cos(p.at[1]*R)*Math.sin((p.at[0]-me.at[0])*R/2)**2
 return 12742*Math.asin(Math.sqrt(a))
}
const away=r=>{const d=km(r);return d===Infinity?'':(locate(r).exact?'':'~')+(d<1?Math.max(50,Math.round(d*20)*50)+' m':d<10?d.toFixed(1)+' km':Math.round(d)+' km')}

// ---- What: the first group that lists the style wins, and the last one takes whatever is left.
const cravings=[
 ['Coffee & bakes','croissant',['Bakery','Café','Dessert']],
 ['Burgers & sandwiches','hamburger',['Burgers','Sandwiches']],
 ['Japanese & Korean','sushi',['Japanese','Korean']],
 ['Chinese','dumpling',['Chinese','Cantonese','Uyghur']],
 ['South & South-East Asian','curry_rice',['Vietnamese','Malaysian','Thai','Indonesian','Filipino','Cambodian','Sri Lankan']],
 ['Italian & pizza','spaghetti',['Italian','Pizza']],
 ['Greek & Middle Eastern','stuffed_flatbread',['Greek','Mediterranean','Turkish','Lebanese']],
 ['Everything else','fork_and_knife_with_plate',[]]
]
const craving=r=>(cravings.find(c=>c[2].includes(r.type))||cravings.at(-1))[0]
const craveIcon=c=>cravings.find(x=>x[0]===c)?.[1]||'fork_and_knife_with_plate'

// ---- How much, per person. A listed or paid price wins. Otherwise it's an estimate from the style of place, always shown with a ~.
const bands=['Under $20','$20–40','$40–80','$80+']
const bandIcons=['coin','dollar_banknote','money_with_wings','gem_stone']
const bandNotes=['Quick and cheap','Casual sit-down','Proper dinner','Special occasion']
const cheap=['Bakery','Café','Dessert','Sandwiches','Burgers','Vietnamese','Market'],dear=['French','Wine bar','Argentinian','Steakhouse','Mediterranean','Asian fusion','Modern Australian']
const guesses={61:3,64:3,133:3,48:2,76:2,82:2,116:2,125:2,19:2,132:2,20:0,40:0,56:0,97:0,101:0,129:0,136:0,143:0,150:0}
function knownBand(r){
 const m=String(r.paid||r.expected||r.price||'').match(/\d+(\.\d+)?/);if(!m)return -1
 if(r.price==='Under $20'&&!r.paid&&!r.expected)return 0
 const n=Number(m[0]);return n<20?0:n<40?1:n<80?2:3
}
function priceBand(r){
 const k=knownBand(r);if(k>=0)return bands[k]
 return bands[guesses[r.id]??(cheap.includes(r.type)?0:dear.includes(r.type)?2:1)]
}
const priceText=r=>(r.paid?'$'+r.paid:r.expected?'$'+r.expected:r.price||(priceBand(r)===bands[0]?'~$20 or less':'~'+priceBand(r))).replace('–','\u2060–\u2060')

// ---- Matching
function matches(r,depth=3){
 return (!wish||wish.order.has(r.id))&&(!region||(region===NEAR?km(r)<=radius:zone(r)===region))&&(depth<2||((!crave||craving(r)===crave)&&(kind==='All food'||kind===r.type)))&&(depth<3||!budget||priceBand(r)===budget)
}
const live=()=>rows.filter(r=>r.state!=='Archive')
const candidates=()=>live().filter(r=>matches(r,stage))
const chosen=()=>[region===NEAR?`Within ${radius} km`:region?zoneName(region):'Anywhere',kind!=='All food'?kind:crave||'Any food',budget||'Any price']
const chosenIcons=()=>[zoneIcons[region]||'compass',kind!=='All food'?typeIcon(kind):craveIcon(crave),bandIcons[bands.indexOf(budget)]||'coin']
function options(){
 const list=candidates(),tally=(key,v)=>list.filter(r=>key(r)===v).length
 const common=(items,key,n)=>{const c={};items.forEach(r=>c[key(r)]=(c[key(r)]||0)+1);return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,n).join(', ')}
 if(stage===0)return locations.map(z=>({val:z,label:zoneName(z),n:tally(zone,z),icon:zoneIcons[z],note:z==='CBD'?'City and Docklands':z==='Unplaced'?'Not on the map':z==='Daylesford'?'Regional Victoria':common(list.filter(r=>zone(r)===z),r=>r.sub.split(' / ')[0],2)})).filter(o=>o.n)
 if(stage===1)return cravings.map(([c,i,t])=>({val:c,label:c,n:tally(craving,c),icon:i,note:t.length>2||!t.length?common(list.filter(r=>craving(r)===c),r=>r.type,3)||(t.length?t.slice(0,3).join(', '):'Pubs, bars, seafood'):''})).sort((a,b)=>!a.n-!b.n)
 return bands.map((b,i)=>({val:b,label:b,n:tally(priceBand,b),icon:bandIcons[i],note:bandNotes[i]}))
}
function reset(){wish=null;region=crave=budget=query='';kind='All food';filter='All';sort='Default'}
function clearAll(toList=false){
 reset();stage=toList?3:0;busy=false;render()
 if(toList)$('#places')?.scrollIntoView()
 if(tab==='Map'){picked='';mapView()}
}
function step(s,idx){
 const val=idx===-1?'':options()[idx].val
 if(s===0){region=val;crave='';kind='All food';budget=''}
 if(s===1){crave=val;kind='All food';budget=''}
 if(s===2)budget=val
 stage=s+1;filter='All';query='';sort='Default'
 render();topFocus();if(stage===3)countUp($('#count'),filtered().length,'place')
}
function topFocus(){window.scrollTo(0,0);const el=$('.picker h2')||$('#places h2');if(el){el.tabIndex=-1;el.focus({preventScroll:true})}}
function revise(s){
 stage=s;filter='All';query='';sort='Default'
 if(s===0)region=''
 if(s<2){crave='';kind='All food'}
 budget=''
 render();topFocus()
}
function shortcut(){stage=3;query='';sort='Default';filter='All';render();topFocus();$('.search input').focus({preventScroll:true})}

// ---- Feel
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const buzz=ms=>{try{navigator.vibrate?.(ms)}catch{}}
function burst(el,icon,n=9,reach=90){
 if(calm()||!el?.animate)return
 const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,home=modal.open?modal:document.body
 for(let i=0;i<n;i++){
  const p=document.createElement('img');p.src=`food/${Array.isArray(icon)?icon[i%icon.length]:icon}.webp`;p.className='bit';p.alt='';p.style.left=x+'px';p.style.top=y+'px';home.append(p)
  const a=Math.PI*2*i/n+Math.random()*.5,d=reach*(.6+Math.random()*.6),dx=Math.cos(a)*d,dy=Math.sin(a)*d,turn=(Math.random()-.5)*300
  p.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy-26}px)) rotate(${turn*.6}deg) scale(1)`,opacity:1,offset:.45},{transform:`translate(calc(-50% + ${dx*1.15}px),calc(-50% + ${dy+70}px)) rotate(${turn}deg) scale(.6)`,opacity:0}],{duration:700+Math.random()*250,easing:'cubic-bezier(.2,.7,.4,1)'}).finished.finally(()=>p.remove())
 }
}
// Tap a tile: it pops, throws its icon about, then the next question slides in.
function choose(el,s,i){
 if(busy)return
 const o=options()[i];if(!o?.n)return
 buzz(10);if(calm()){step(s,i);return}
 busy=true;el.classList.add('hit');burst(el.querySelector('.ico'),o.icon)
 setTimeout(()=>{if(!busy)return;busy=false;if(tab==='Guide'&&stage===s)step(s,i)},380)
}
function countUp(el,to,word){
 if(!el)return
 const say=n=>el.textContent=n+' '+(n===1?word:word+'s');if(calm()){say(to);return}
 const t0=performance.now(),run=t=>{if(!el.isConnected)return;const k=Math.min(1,(t-t0)/500);say(Math.round(to*(1-(1-k)**3)));if(k<1)requestAnimationFrame(run)};say(0);requestAnimationFrame(run)
}
document.addEventListener('click',e=>{const h=e.target.closest?.('.heart');if(h&&h.getAttribute('aria-pressed')!=='true'){burst(h,'star',8,60);buzz(10)}},true)

// Things below the fold wait, then slide up and pop as they scroll into view. What's already on screen just shows.
let watcher
function reveal(){
 watcher?.disconnect();if(calm()||!window.IntersectionObserver)return
 watcher=new IntersectionObserver(list=>{
  let n=0
  for(const e of list)if(e.isIntersecting){
   const el=e.target;watcher.unobserve(el);el.style.setProperty('--d',Math.min(n++,8)*45+'ms');el.classList.replace('wait','come')
   el.addEventListener('animationend',v=>{if(v.target===el)el.classList.remove('come')})
  }
 },{rootMargin:'0px 0px -5% 0px'})
 const els=[...document.querySelectorAll('#list .row,.journal .row,.journal h2,.feature,.sectionhead')],low=els.map(el=>el.getBoundingClientRect().top>innerHeight)
 els.forEach((el,i)=>{if(low[i]){el.classList.add('wait');watcher.observe(el)}})
}
let turning=false
addEventListener('scroll',()=>{
 if(turning||calm())return
 turning=true;requestAnimationFrame(()=>{turning=false;const el=$('.feature .cut img');if(!el)return;const b=el.parentElement.getBoundingClientRect(),k=Math.max(-1,Math.min(1,(b.top+b.height/2-innerHeight/2)/innerHeight));el.style.transform=`rotate(${(k*-22).toFixed(2)}deg) scale(${(1-Math.abs(k)*.14).toFixed(3)})`})
},{passive:true})

// ---- Near me. The position stays in this tab: it is never saved or sent anywhere.
const suburbName=k=>k.replace(/(^|[\s-])[a-z]/g,c=>c.toUpperCase()).replace('Cbd','CBD')
function getPosition(){return new Promise((ok,no)=>{
 if(!navigator.geolocation){no();return}
 navigator.geolocation.getCurrentPosition(p=>ok([p.coords.longitude,p.coords.latitude]),no,{enableHighAccuracy:true,timeout:12000,maximumAge:60000})})}
function goNear(at,label){
 me={at,label}
 const near=live().map(km),fit=radii.find(k=>near.filter(d=>d<=k).length>=6)
 if(!fit&&!near.some(d=>d<=20)){me=null;toast('Nothing on the list within 20 km of there. Pick an area instead.');return false}
 radius=fit||20;region=NEAR;crave=budget=query='';kind='All food';filter='All';sort='Default';stage=1
 render();topFocus();return true
}
async function nearMe(el){
 if(el.disabled)return
 el.disabled=true;el.classList.add('finding');el.querySelector('b').textContent='Finding you…';buzz(10)
 try{const at=await getPosition();if(tab!=='Guide'||stage!==0)return;if(goNear(at,'you'))return}
 catch{toast('Couldn’t get your location. Type a suburb instead.')}
 if(!el.isConnected)return
 el.disabled=false;el.classList.remove('finding');el.querySelector('b').textContent='Use my location';$('.from input')?.focus()
}
function fromSuburb(input,sure){
 const k=canon(input.value.trim()),hit=Object.keys(suburbs).find(s=>canon(s)===(['cbd','city','melbourne'].includes(k)?'melbourne cbd':k))
 if(hit)goNear(suburbs[hit],suburbName(hit));else if(sure&&k)toast('Can’t find that suburb. Check the spelling.')
}
function setRadius(k){radius=k;render()}

// ---- Screens
function choices(){
 if(tab!=='Guide'||stage!==3)return ''
 const go=`<div class="go"><button class="primary" onclick="pick()">${pic('game_die')}Pick for me</button><button class="secondary" onclick="resultsMap()">${icon('Map')}See on map</button></div>`
 if(wish)return wishResult()+(wish.order.size>1?go:'')
 const icons=chosenIcons(),types=crave?[...new Set(live().filter(r=>craving(r)===crave&&matches({...r,type:kind==='All food'?r.type:kind},1)&&(!budget||priceBand(r)===budget)).map(r=>r.type))].sort():[]
 return `<div class="chosen">${chosen().map((v,i)=>`<button onclick="revise(${i})" aria-label="Change ${names[i].toLowerCase()}: ${esc(v)}">${pic(icons[i])}${esc(v)}${icon('down')}</button>`).join('')}</div>
 ${region===NEAR?`<div class="pills" role="group" aria-label="Distance">${radii.map(k=>`<button aria-pressed="${k===radius}" onclick="setRadius(${k})">${k} km</button>`).join('')}</div>`:''}
 ${types.length>1?`<div class="pills" role="group" aria-label="Style">${['All food',...types].map(t=>`<button aria-pressed="${kind===t}" data-t="${esc(t)}" onclick="kind=this.dataset.t;render()">${t==='All food'?'All':pic(typeIcon(t))+esc(t)}</button>`).join('')}</div>`:''}
 ${go}`
}
function controls(){return `<div class="filters"><label class="search">${icon('search')}<input type="search" aria-label="Search places" value="${esc(query)}" placeholder="Dish or place" oninput="query=this.value;results()"></label>${select('sort',['Default','Indicative score','My score','My value','Worth the trip'],sort,'aria-label="Sort or narrow results" onchange="sort=this.value;results()"')}</div>`}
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
 const list=candidates(),opts=options(),icons=chosenIcons()
 const heading=['Where are you eating?','What are you craving?','How much per person?'][stage]
 return `${stage===0?wishBox()+'<p class="orpick meta">Or pick it in three taps</p>':''}<section class="explore phase${stage}"><div class="picker">
 <div class="steps">${names.map((n,i)=>i<stage?`<button onclick="revise(${i})" aria-label="Change ${n.toLowerCase()}: ${esc(chosen()[i])}">${pic(icons[i])}<span>${esc(region===NEAR&&!i?NEAR:chosen()[i])}</span></button>`:`<span class="${i===stage?'now':''}" ${i===stage?'aria-current="step"':''}>${n}</span>`).join('')}<button class="direct" aria-label="Search all places" onclick="clearAll();shortcut()">${icon('search')}</button></div>
 <div class="ask"><h2 class="big">${heading}</h2>${stage===2?'<p class="meta">Most are estimates from the style of place, marked with ~.</p>':''}</div>
 ${stage===0?`<div class="near">${Store.hosted?'':`<button class="nearbtn" onclick="nearMe(this)"><span class="radar">${pic('round_pushpin')}</span><span><b>Use my location</b><small>Closest places first</small></span></button>`}
 <label class="from">${icon('search')}<input list="subs" autocomplete="off" enterkeyhint="go" aria-label="Start from a suburb" placeholder="${Store.hosted?'Start from a suburb':'Suburb'}" oninput="if(event.inputType!=='insertText'&&event.inputType!=='deleteContentBackward')fromSuburb(this)" onchange="fromSuburb(this,true)"></label><datalist id="subs">${Object.keys(suburbs).sort().map(s=>`<option value="${esc(suburbName(s))}">`).join('')}</datalist></div>`:''}
 <div class="tiles">${opts.map((o,i)=>`<button class="tile" style="--i:${i}" ${o.n?'':'disabled'} onclick="choose(this,${stage},${i})">${pic(o.icon)}<span class="n">${o.n}</span><b>${esc(o.label)}</b>${o.note?`<small>${esc(o.note)}</small>`:''}</button>`).join('')}</div>
 <div class="pickerfoot"><button onclick="step(${stage},-1)">${['Anywhere','Any food','Any price'][stage]}</button><button class="primary" onclick="step(2,-1)">See ${list.length===1?'1 place':'all '+list.length}${icon('next')}</button></div></div>
 ${stage===0?featured():preview()}</section>`
}
function resultsMap(){history.pushState(null,'','#map');fitNext=true;picked='';render()}

// ---- Pick for me: a reel of the matching places that slows down on one.
let previousDraw=''
function pick(){
 const all=filtered().filter(r=>r.state!=='Archive'&&(tab!=='Map'||!map||inView(r)))
 const list=all.length>1?all.filter(r=>r.id!==previousDraw):all
 if(!list.length){toast('No matching places. Try a different filter.');return}
 const r=list[Math.floor(Math.random()*list.length)];previousDraw=r.id
 const still=calm()||all.length<2,strip=still?[r]:[...Array(17)].map((_,i)=>all[Math.floor(Math.random()*all.length)]).concat(r)
 show('Pick for me',`<div class="draw${still?' done':''}"><div class="reel"><div class="strip">${strip.map(x=>`<div>${pic(placeIcon(x))}</div>`).join('')}</div></div>
 <div class="landed" aria-live="polite"><p class="meta">${esc([r.type,r.sub,priceText(r),away(r)].filter(Boolean).join(' · '))}</p><h2>${esc(r.name)}</h2><p>${esc(r.dish||'Explore the menu')}</p><div class="actions"><button class="primary" onclick="details('${r.id}')">View place</button>${all.length>1?'<button class="secondary" onclick="pick()">Spin again</button>':''}<a class="secondary" href="${esc(mapsLink(r))}" target="_blank" rel="noopener">Directions</a></div></div></div>`)
 if(still)return
 const box=$('.draw'),s=box.querySelector('.strip'),spin=s.animate([{transform:'translateY(0)'},{transform:`translateY(-${(strip.length-1)*100/strip.length}%)`}],{duration:1500,easing:'cubic-bezier(.15,.75,.2,1)',fill:'forwards'})
 spin.finished.then(()=>{if(!box.isConnected)return;box.classList.add('done');buzz([12,40,18]);burst(box.querySelector('.reel'),[placeIcon(r),'party_popper','star'],14,140)},()=>{})
}
