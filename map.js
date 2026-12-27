// The Map tab: a full-screen street map with cuisine pins, grouping, search and a list of what's in view.
const RED='#c5221f',ORANGE='#d9480f',BROWN='#9a5b00',GREEN='#188038',TEAL='#00796b',PURPLE='#7b2cbf',WINE='#a50e5c',BLUE='#1967d2'
const cuisines={
 Korean:['pot-steam',RED],Chinese:['rice',RED],Cantonese:['rice',RED],Japanese:['fish',BLUE],'Asian fusion':['noodles',BLUE],
 Vietnamese:['noodles',TEAL],Thai:['chili-hot',TEAL],Malaysian:['bowl-mix',TEAL],Indonesian:['chili-mild',TEAL],Filipino:['food-turkey',TEAL],
 Seafood:['fish',BLUE],'Modern Australian':['silverware-fork-knife',ORANGE],
 Italian:['pasta',GREEN],Pizza:['pizza',GREEN],Mediterranean:['leaf',GREEN],Greek:['leaf',GREEN],
 Burgers:['hamburger',ORANGE],Sandwiches:['baguette',ORANGE],Mexican:['taco',ORANGE],Steakhouse:['food-steak',ORANGE],Argentinian:['grill',ORANGE],Pub:['glass-mug-variant',ORANGE],
 Bakery:['food-croissant',BROWN],'Café':['coffee',BROWN],Dessert:['cupcake',BROWN],Market:['storefront',BROWN],
 Uyghur:['grill',PURPLE],'Sri Lankan':['chili-mild',PURPLE],Cambodian:['bowl-mix',TEAL],
 Turkish:['sausage',PURPLE],Lebanese:['sausage',PURPLE],French:['glass-wine',WINE],'Wine bar':['glass-wine',WINE]
}
const cuisine=type=>cuisines[type]||['silverware-fork-knife','#5f6368']
const foodIcon=type=>`<svg class="food" viewBox="0 0 24 24" aria-hidden="true"><path d="${foodIcons[cuisine(type)[0]]}"/></svg>`
const foodBadge=type=>`<span class="glyph badge" style="--c:${cuisine(type)[1]}">${foodIcon(type)}</span>`

let map,pins=new Map(),labels=[],picked='',sheetOpen=false,camera={center:[145.04,-37.835],zoom:innerWidth<=920?9.7:10.4},plainMap=false,suburbShapes,mapRun=0,fitTimer

// ---- Where a place is
function suburbPoint(sub){
 const k=canon(sub.split(' / ')[0]).trim()
 return ['cbd','city','melbourne city'].includes(k)?suburbs['melbourne cbd']:k==='melbourne'?null:suburbs[k]
}
function locate(r){
 const home=indexById.get(r.id)
 if(spots[r.id]&&home&&canon(home.sub)===canon(r.sub))return {at:spots[r.id].slice(0,2),exact:!spots[r.id][2]}
 const p=suburbPoint(r.sub);if(!p)return null
 // Fan out places that only have a suburb, so they don't sit on top of each other.
 let h=0;for(const c of r.id+r.name)h=(h*31+c.charCodeAt(0))>>>0
 const a=h%360*Math.PI/180,d=.0012+(h>>9)%100/100*.0032
 return {at:[p[0]+Math.cos(a)*d*1.26,p[1]+Math.sin(a)*d],exact:false}
}
const mapped=()=>filtered().map(r=>({r,...locate(r)})).filter(p=>p.at)
const rating=r=>Number(mine(r)||assessment(r).value||0)
const inView=r=>{const p=locate(r);return !!(map&&p&&map.getBounds().contains(p.at))}

// ---- Screen
function mapView(){
 main.className='ismap'
 if(!$('.gmap')){
  main.innerHTML=`<section class="gmap" aria-label="Food map"><div id="map"></div>
  <div class="gtop"><label class="gsearch">${icon('search')}<input type="search" aria-label="Search the map" placeholder="Search places, dishes, suburbs" oninput="query=this.value;results();fitSoon()"><button class="gclear" aria-label="Clear search" onclick="query='';mapView();fitMap()">${icon('close')}</button></label><div class="gchips"></div></div>
  <div class="gctl">${Store.hosted?'':`<button aria-label="Show my location" onclick="locateMe()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v3m0 14v3M2 12h3m14 0h3M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0"/></svg></button>`}<span><button aria-label="Zoom in" onclick="map?.zoomIn()">${icon('plus')}</button><button aria-label="Zoom out" onclick="map?.zoomOut()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg></button></span></div>
  <div class="gsheet"></div></section>`
  startMap()
 }
 $('.gsearch input').value=query
 drawChips();mapResults()
}
function leaveMap(){
 main.className=''
 if(!map)return
 camera={center:map.getCenter().toArray(),zoom:map.getZoom()}
 mapRun++;map.remove();map=null;pins=new Map();labels=[];picked='';sheetOpen=false
}
function drawChips(){
 const count={};rows.filter(r=>r.state!=='Archive').forEach(r=>count[r.type]=(count[r.type]||0)+1)
 const types=Object.keys(count).sort((a,b)=>count[b]-count[a]||a.localeCompare(b))
 const pickBox=(label,items,val,on)=>`<span class="gchip pick ${val===items[0]?'':'on'}"><select aria-label="${label}" onchange="${on}">${items.map(i=>`<option ${i===val?'selected':''}>${esc(i)}</option>`).join('')}</select>${icon('down')}</span>`
 const bar=$('.gchips'),x=bar.scrollLeft
 bar.innerHTML=pickBox('List',['All','To try','Tried','Favourites','Archive'],filter,'filter=this.value;chipped()')+pickBox('Price',['Any price',...bands],budget||'Any price',"budget=this.value==='Any price'?'':this.value;chipped()")
  +types.map(t=>`<button class="gchip ${kind===t?'on':''}" aria-pressed="${kind===t}" style="--c:${cuisine(t)[1]}" data-type="${esc(t)}" onclick="kind=kind===this.dataset.type?'All food':this.dataset.type;chipped()">${foodIcon(t)}${esc(t)}</button>`).join('')
 bar.scrollLeft=x
}
function chipped(){picked='';drawChips();mapResults();if(!mapped().some(p=>inView(p.r)))fitMap()}
function fitSoon(){clearTimeout(fitTimer);picked='';if(query.trim())fitTimer=setTimeout(fitMap,500)}
function fitMap(){
 const all=mapped(),list=all.filter(p=>p.r.sub!=='Daylesford');const use=list.length?list:all
 if(!map||!use.length)return
 const b=use.reduce((b,p)=>b.extend(p.at),new maplibregl.LngLatBounds(use[0].at,use[0].at))
 map.fitBounds(b,{padding:{top:150,bottom:130,left:50,right:70},maxZoom:15,duration:600})
}

// ---- Map engine
const load=(tag,props)=>new Promise((ok,bad)=>{const el=Object.assign(document.createElement(tag),props);el.onload=ok;el.onerror=bad;document.head.append(el)})
let engine
const darkMap=()=>getComputedStyle(document.documentElement).colorScheme.includes('dark')&&(document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches)
async function startMap(){
 const run=++mapRun
 try{
  engine??=Promise.all([load('link',{rel:'stylesheet',href:'vendor/maplibre-gl.css'}),load('script',{src:'vendor/maplibre-gl.js'})])
  await engine
  // Streets come from OpenFreeMap. If they can't be reached, use the suburb outlines that ship with the site.
  plainMap=Store.hosted||!await fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(6000)}).then(r=>r.ok,()=>false)
  if(plainMap)suburbShapes??=await fetch('suburbs.json').then(r=>r.json())
  if(run!==mapRun||!$('#map'))return
  map=new maplibregl.Map({container:'map',style:mapStyle(darkMap()),...camera,minZoom:7,maxZoom:19,maxPitch:0,dragRotate:false,pitchWithRotate:false,attributionControl:false,maxBounds:[[142.6,-39.4],[147.4,-36.2]]})
  map.touchZoomRotate.disableRotation();map.keyboard.disableRotation()
  map.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:plainMap?'© OpenStreetMap contributors, Geoscape':'© <a href="https://openfreemap.org">OpenFreeMap</a>'}),'bottom-left')
  map.on('zoom',()=>$('#map')?.style.setProperty('--z',map.getZoom()))
  map.on('moveend',()=>{placePins();drawSheet()})
  map.on('click',()=>openPin(''))
  map.once('load',()=>$('#map .maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'))
  placePins();drawSheet()
 }catch(e){console.error(e);engine=null;if($('#map'))$('#map').innerHTML='<p class="gfail">The map couldn’t load. Your places are listed below.</p>';sheetOpen=true;drawSheet()}
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>map?.setStyle(mapStyle(darkMap())))

function mapStyle(dark){
 const c=dark?{land:'#22262e',built:'#262b34',park:'#1f3a30',water:'#0f2f44',building:'#2d333d',road:'#3c4452',edge:'#1b1f26',main:'#4b5566',motor:'#5d6b84',rail:'#4a5160',text:'#c3c8d1',halo:'#1b1f26',faint:'#8f97a5',wtext:'#6fa8c9'}
  :{land:'#f6f5f3',built:'#f1f0ee',park:'#cdeed3',water:'#8fd6ee',building:'#e8e7ea',road:'#ffffff',edge:'#dcdfe5',main:'#ffffff',motor:'#a9bbd8',rail:'#c9ccd3',text:'#3c4043',halo:'#ffffff',faint:'#70757a',wtext:'#2f7f9e'}
 if(plainMap)return {version:8,sources:{s:{type:'geojson',data:suburbShapes}},layers:[{id:'bg',type:'background',paint:{'background-color':c.water}},{id:'land',type:'fill',source:'s',paint:{'fill-color':c.land}},{id:'edge',type:'line',source:'s',paint:{'line-color':c.edge,'line-width':['interpolate',['linear'],['zoom'],9,.6,14,2]}}]}
 const L=(id,type,src,filter,paint,extra={})=>({id,type,source:'o','source-layer':src,...(filter?{filter}:{}),paint,...extra})
 const is=(...v)=>['match',['get','class'],v,true,false]
 const w=(...s)=>['interpolate',['exponential',1.6],['zoom'],...s]
 const name=['coalesce',['get','name:en'],['get','name']],font=b=>['Noto Sans '+(b?'Bold':'Regular')]
 const roads=[['minor',['minor','service'],12.5,[12.5,.4,15,3.5,18,16]],['mid',['tertiary','secondary'],9.5,[9.5,.6,13,3,15,7,18,24]],['big',['primary','trunk'],7,[7,.6,11,2.2,14,7,18,30]],['motor',['motorway'],5,[5,.8,10,2.4,14,8,18,32]]]
 const colour={minor:c.road,mid:c.road,big:c.main,motor:c.motor},wider=s=>s.map((v,i)=>i%2?v+(v<2?.8:1.8):v)
 const words=(id,src,filter,size,paint,layout={},extra={})=>L(id,'symbol',src,filter,{'text-color':c.text,'text-halo-color':c.halo,'text-halo-width':1.4,...paint},{layout:{'text-field':name,'text-font':font(),'text-size':size,'text-max-width':8,...layout},...extra})
 return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{o:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:[
  {id:'bg',type:'background',paint:{'background-color':c.land}},
  L('built','fill','landuse',is('residential','commercial','retail','industrial','school','hospital'),{'fill-color':c.built}),
  L('green','fill','landcover',is('grass','wood'),{'fill-color':c.park,'fill-opacity':.55}),
  L('park','fill','park',null,{'fill-color':c.park}),
  L('pitch','fill','landuse',is('pitch','cemetery'),{'fill-color':c.park,'fill-opacity':.8}),
  L('water','fill','water',null,{'fill-color':c.water}),
  L('river','line','waterway',null,{'line-color':c.water,'line-width':w(9,1,14,3,18,14)}),
  L('building','fill','building',null,{'fill-color':c.building,'fill-opacity':['interpolate',['linear'],['zoom'],14,0,15,1]},{minzoom:14}),
  L('rail','line','transportation',is('rail','transit'),{'line-color':c.rail,'line-width':w(11,.6,16,2)},{minzoom:11}),
  L('path','line','transportation',is('path','pedestrian'),{'line-color':c.edge,'line-width':1.2,'line-dasharray':[2,1.5]},{minzoom:15}),
  ...roads.map(([id,cl,z,s])=>L(id+'-edge','line','transportation',is(...cl),{'line-color':c.edge,'line-width':w(...wider(s))},{minzoom:Math.max(z,11),layout:{'line-cap':'round','line-join':'round'}})),
  ...roads.map(([id,cl,z,s])=>L(id,'line','transportation',is(...cl),{'line-color':id==='motor'||dark?colour[id]:['interpolate',['linear'],['zoom'],10,c.edge,12,colour[id]],'line-width':w(...s)},{minzoom:z,layout:{'line-cap':'round','line-join':'round'}})),
  words('street','transportation_name',is('minor','service'),12,{'text-color':c.faint},{'symbol-placement':'line'},{minzoom:15}),
  words('street-main','transportation_name',is('primary','secondary','tertiary','trunk','motorway'),12,{'text-color':c.faint},{'symbol-placement':'line'},{minzoom:12.5}),
  words('water-name','water_name',null,13,{'text-color':c.wtext,'text-halo-width':0},{'text-font':['Noto Sans Italic']}),
  words('station','poi',['all',['==',['get','class'],'railway'],['==',['get','subclass'],'station']],11.5,{'text-color':dark?'#8ab4f8':'#1a5fb4'},{},{minzoom:13}),
  words('suburb','place',is('suburb','quarter','neighbourhood','village','town'),['interpolate',['linear'],['zoom'],10,11,15,15],{},{'text-padding':6},{minzoom:10,maxzoom:16}),
  words('city','place',is('city'),['interpolate',['linear'],['zoom'],7,14,11,20],{},{'text-font':font(true)},{maxzoom:11.5})
 ]}
}

// ---- Pins
const flat=(at,z)=>{const s=512*2**z,q=at[1]*Math.PI/180;return [(at[0]+180)/360*s,(1-Math.log(Math.tan(q)+1/Math.cos(q))/Math.PI)/2*s]}
function groups(list,z){
 const near=z>=16.5?14:z>=14?30:44,out=[]
 for(const p of list.sort((a,b)=>(b.r.id===picked)-(a.r.id===picked)||rating(b.r)-rating(a.r))){
  const [x,y]=flat(p.at,z),g=p.r.id!==picked&&out.find(g=>g.items[0].r.id!==picked&&Math.hypot(g.x-x,g.y-y)<near)
  if(g)g.items.push(p);else out.push({x,y,items:[p]})
 }
 return out
}
function placePins(){
 if(!map)return
 const z=map.getZoom(),list=groups(mapped(),z),keep=new Set(),boxes=list.map(g=>[g.x-17,g.y-17,g.x+17,g.y+17])
 for(const [i,g] of list.entries()){
  const one=g.items.length===1,r=g.items[0].r,key=one?r.id+(r.id===picked?'*':'')+r.type+r.name:g.items.map(p=>p.r.id).join()
  keep.add(key)
  let pin=pins.get(key)
  if(!pin){
   const el=document.createElement('button')
   if(one){
    el.className='gpin'+(r.id===picked?' picked':'');el.style.setProperty('--c',cuisine(r.type)[1]);el.setAttribute('aria-label',r.name+', '+r.type)
    el.innerHTML=`<span class="dot">${foodIcon(r.type)}</span><span class="tag">${esc(shortName(r))}${rating(r)?`<i>${rating(r).toFixed(1)}</i>`:''}</span>`
    el.onclick=e=>{e.stopPropagation();openPin(r.id)}
   }else{
    el.className='gpin many';el.setAttribute('aria-label',g.items.length+' places. Zoom in');el.innerHTML=`<span class="dot" style="--s:${Math.min(56,34+g.items.length)}px">${g.items.length}</span>`
    el.onclick=e=>{e.stopPropagation();openGroup(g.items)}
   }
   const at=g.items[0].at
   pin={el,marker:new maplibregl.Marker({element:el,anchor:one&&r.id===picked?'bottom':'center'}).setLngLat(at).addTo(map)}
   pins.set(key,pin)
  }
  if(one){
   const wide=shortName(r).length*7+(rating(r)?34:10),box=[g.x+17,g.y-9,g.x+20+wide,g.y+9]
   const clear=r.id!==picked&&z>=11.5&&!boxes.some((b,j)=>j!==i&&b[0]<box[2]&&b[2]>box[0]&&b[1]<box[3]&&b[3]>box[1])
   pin.el.classList.toggle('named',clear);if(clear)boxes.push(box)
  }
 }
 for(const [key,pin] of pins)if(!keep.has(key)){pin.marker.remove();pins.delete(key)}
 if(plainMap)nameSuburbs(z)
}
function nameSuburbs(z){
 labels.forEach(m=>m.remove());labels=[]
 if(z<10.5)return
 const b=map.getBounds(),used=[]
 for(const [n,at] of Object.entries(suburbs)){
  if(n==='melbourne cbd'||!b.contains(at))continue
  const [x,y]=flat(at,z);if(used.some(u=>Math.abs(u[0]-x)<92&&Math.abs(u[1]-y)<30))continue
  used.push([x,y]);const el=document.createElement('span');el.className='gsub';el.textContent=n.replace(/\b[a-z]/g,c=>c.toUpperCase())
  labels.push(new maplibregl.Marker({element:el}).setLngLat(at).addTo(map))
 }
}
function openGroup(items){
 const b=items.reduce((b,p)=>b.extend(p.at),new maplibregl.LngLatBounds(items[0].at,items[0].at)),z=map.getZoom()
 const cam=map.cameraForBounds(b,{padding:{top:150,bottom:190,left:60,right:90},maxZoom:18})
 map.easeTo({center:cam?.center||items[0].at,zoom:Math.min(18.5,Math.max(cam?.zoom||0,z+1.2)),duration:500})
}
function openPin(id){
 if(!id&&!picked)return
 picked=id;sheetOpen=false;placePins();drawSheet()
 if(id){const p=locate(find(id));map.easeTo({center:p.at,zoom:Math.max(map.getZoom(),14),offset:innerWidth<=920?[0,-70]:[190,0],duration:500})}
}
function showOnMap(id){
 const p=locate(find(id));if(!p)return
 modal.close();if(tab!=='Map'){camera={center:p.at,zoom:15};picked=id;history.pushState(null,'','#map');region=budget=query='';kind='All food';filter='All';sort='Default';render();picked=id;mapResults()}else{picked='';openPin(id)}
}
function locateMe(){
 if(!navigator.geolocation){toast('Location isn’t available in this browser.');return}
 navigator.geolocation.getCurrentPosition(p=>{
  if(!map)return
  const at=[p.coords.longitude,p.coords.latitude];window.meDot?.remove()
  const el=document.createElement('span');el.className='gme';window.meDot=new maplibregl.Marker({element:el}).setLngLat(at).addTo(map);map.easeTo({center:at,zoom:14,duration:700})
 },()=>toast('Couldn’t get your location. Check location access for this site.'),{enableHighAccuracy:true,timeout:10000})
}

// ---- Bottom sheet
function mapResults(){placePins();drawSheet()}
function drawSheet(){
 const box=$('.gsheet');if(!box)return
 const r=picked&&find(picked),p=r&&locate(r)
 if(r&&p){
  const n=rating(r),price=r.paid?'$'+r.paid:r.expected?'$'+r.expected:r.price
  box.className='gsheet card'
  box.innerHTML=`<div class="gcard">${image(r)?`<img class="thumb${r.photos.length?'':' cutthumb'}" alt="" src="${esc(image(r))}">`:foodBadge(r.type)}<div class="copy"><h2>${esc(r.name)}</h2><p class="meta">${n?`<b>${n.toFixed(1)}</b> · `:''}${[r.type,r.sub,price].filter(Boolean).map(esc).join(' · ')}</p>${r.dish?`<p>${esc(r.dish)}</p>`:''}${p.exact?'':'<p class="tiny">Approximate spot. Tap Directions for the exact address.</p>'}</div><button class="circle" aria-label="Close" onclick="openPin('')">${icon('close')}</button></div>
  <div class="actions"><button class="primary" onclick="details('${r.id}')">View place</button><a class="secondary" target="_blank" rel="noopener" href="${esc(mapsLink(r))}">Directions</a></div>`
  return
 }
 const all=filtered(),seen=map?mapped().filter(p=>inView(p.r)).map(p=>p.r):all,off=all.filter(r=>!locate(r))
 seen.sort((a,b)=>rating(b)-rating(a))
 const top=box.querySelector('.list')?.scrollTop||0
 box.className='gsheet'+(sheetOpen?' open':'')
 box.innerHTML=`<div class="gbar"><button class="ghandle" aria-expanded="${sheetOpen}" onclick="sheetOpen=!sheetOpen;drawSheet()"><b>${seen.length} ${seen.length===1?'place':'places'} in view</b></button>${seen.length&&filter!=='Archive'?'<button class="gpick" onclick="pick()">Pick for me</button>':all.length>off.length?'<button class="gpick" onclick="fitMap()">Show results</button>':''}</div>
 <div class="list">${seen.map(r=>`<button class="row" onclick="openPin('${r.id}')">${foodBadge(r.type)}<span class="copy"><strong>${esc(r.name)}</strong><small>${[r.type,r.sub,r.dish].filter(Boolean).map(esc).join(' · ')}</small></span>${rating(r)?`<span class="right summary"><strong>${rating(r).toFixed(1)}</strong></span>`:''}</button>`).join('')||`<p class="meta">${all.length?'Nothing here. Move the map or tap Show results.':'No matching places. Try another filter.'}</p>`}${off.length?`<p class="tiny">Not on the map yet, no suburb: ${off.map(r=>esc(r.name)).join(', ')}.</p>`:''}</div>`
 box.querySelector('.list').scrollTop=top
 let y0;const bar=box.querySelector('.gbar');bar.ontouchstart=e=>{y0=e.touches[0].clientY};bar.ontouchend=e=>{const d=e.changedTouches[0].clientY-y0;if(Math.abs(d)>24&&sheetOpen===d>0){e.preventDefault();sheetOpen=d<0;drawSheet()}}
}
