// When places are open. LISTED holds published hours, looked up in December 2026: some from OpenStreetMap
// (© OpenStreetMap contributors, ODbL), the rest from venue guides. Anywhere else gets the usual pattern
// for its kind of place, and the page always says when that is a guess.
const LISTED={
 0:"Mo-Th 17:00-22:00; Fr-Sa 12:00-24:00; Su 12:00-23:00",
 11:"Mo-Su 06:00-18:00",
 12:"Fr-Su 10:00-18:30",
 19:"Su-Th 17:00-22:00; Fr-Sa 17:00-23:00",
 21:"We-Sa 10:30-14:30",
 40:"Tu-Su 10:30-20:00",
 45:"Mo,We-Su 07:00-16:00",
 48:"Su-Th 12:00-23:00; Fr-Sa 12:00-24:00",
 52:"Mo-Fr 11:30-22:00; Sa,Su 11:30-22:30",
 57:"Mo-We 11:30-14:00; Mo-Tu 17:30-21:00; Th-Su 11:30-14:30; We-Th,Su 17:30-22:30; Fr 17:30-22:30; Sa 17:30-22:00",
 72:"Mo-Fr 18:00-22:30; Sa,Su 12:00-15:00,17:00-22:30",
 75:"Tu-Sa 07:00-15:30; Su 07:30-15:30",
 80:"Mo-Fr 07:30-15:00; Sa-Su 08:30-15:00",
 85:"Mo-Fr 07:00-16:30; Sa-Su 07:00-15:00",
 87:"Mo-Su 09:00-20:00",
 93:"Mo-Su 09:00-21:00",
 96:"Mo-Fr 06:30-16:00; Sa-Su 07:00-15:00",
 97:"Mo-Fr 08:00-19:00; Sa-Su 08:00-18:00",
 102:"Mo-Sa 11:00-14:30,16:00-20:45; Su 11:00-15:30",
 103:"Tu-Sa 17:00-22:00; Su 17:00-21:00",
 104:"We-Th 17:00-23:00; Fr-Sa 17:00-24:30; Su 16:00-23:00",
 105:"Mo-Th 17:30-21:00; Fr-Sa 11:30-14:30,17:30-22:30; Su 12:00-14:30,17:30-21:00",
 110:"Mo-Sa 12:00-15:00,17:00-21:30",
 119:"Fr-Su 08:00-12:00",
 121:"Tu-Fr 07:00-16:00; Sa-Su 08:00-16:00",
 124:"Mo-Su 12:00-23:00",
 127:"Mo-Th,Su 11:00-15:00,17:00-22:00; Fr-Sa 11:00-15:00,17:00-23:00",
 128:"Mo-Su 11:00-15:00,17:00-22:00",
 133:"Mo-Su 12:00-24:00",
 154:"Mo-Su 10:00-24:00",
 155:"Mo-Su 07:00-15:00",
 157:"Mo-Sa 07:00-16:00",
 159:"Mo-Su 07:30-14:30",
 161:"Mo,We-Su 09:00-16:00",
 163:"Mo-Su 09:00-18:00",
 166:"We-Su 19:00-21:30; Sa-Su 12:30-14:30",
 167:"Tu-Sa 11:30-14:30,17:30-21:30; Su 11:30-14:30,17:30-21:00",
 168:"Tu-Sa 18:00-22:30",
 169:"Mo,We-Su 17:30-23:00",
 171:"Th,Su 16:00-21:00; Fr-Sa 16:00-22:00"
}
const DAY_SHORT=['Su','Mo','Tu','We','Th','Fr','Sa'],DAY_NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const USUAL={
 day:['Mo-Su 08:00-15:00','breakfast and lunch, then shut by mid-afternoon'],
 roll:['Mo-Su 08:30-16:30','daytime only'],
 allday:['Mo-Su 11:30-21:00','lunch through to dinner'],
 meals:['Mo-Su 11:30-14:30,17:30-21:30','lunch and dinner'],
 night:['Mo-Su 17:30-22:00','dinner only'],
 late:['Mo-Su 17:00-24:00','dinner until late'],
 pub:['Mo-Su 12:00-23:00','lunch until late']
}
// Places whose style alone would give the wrong idea.
const KIND={2:'late',11:'roll',87:'roll',97:'roll',4:'night',7:'night',18:'night',25:'roll',27:'roll',47:'roll',54:'roll',61:'meals',64:'night',65:'roll',68:'late',106:'roll',123:'late',130:'late',132:'night',134:'late',138:'day',145:'roll',150:'allday',151:'roll',164:'pub',170:'night'}
function kindOf(r){
 if(Object.hasOwn(KIND,r.id))return KIND[r.id]
 if(['Bakery','Café','Sandwiches','Dessert','Market'].includes(r.type))return 'day'
 return {Burgers:'allday',Pub:'pub','Wine bar':'late'}[r.type]||'meals'
}
const minutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m}
const weekCache={}
function week(text){ // seven days, Sunday first, each a list of [opens, shuts] in minutes
 return weekCache[text]||=text.split(';').reduce((out,part)=>{
  const [days,times]=part.trim().split(' '),slots=times.split(',').map(x=>x.split('-').map(minutes))
  for(const d of days.split(',')){const [a,b]=d.split('-').map(x=>DAY_SHORT.indexOf(x));for(let i=a;;i=(i+1)%7){out[i].push(...slots);if(b===undefined||i===b)break}}
  return out
 },DAY_SHORT.map(()=>[])).map(d=>d.sort((a,b)=>a[0]-b[0]))
}
function hoursOf(r){const listed=Object.hasOwn(LISTED,r.id);return {listed,week:week(listed?LISTED[r.id]:USUAL[kindOf(r)][0])}}
function clock(m){m%=1440;const h=Math.floor(m/60),x=m%60;return m===0?'midnight':m===720?'noon':`${h%12||12}${x?'.'+String(x).padStart(2,'0'):''}${h<12?'am':'pm'}`}
function melbourneNow(){ // Melbourne time, wherever the phone is
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'long',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]))
 return {day:DAY_NAMES.indexOf(p.weekday),min:Number(p.hour)*60+Number(p.minute),holiday:(p.month==='12'&&p.day>=24)||(p.month==='1'&&p.day<=4)}
}
// The meals people name: label, from, to, how long a place must be open inside that window.
const MEALS={breakfast:['breakfast',450,660,60],brunch:['brunch',540,720,75],lunch:['lunch',720,900,75],latelunch:['a late lunch',840,960,45],afternoon:['the afternoon',900,1020,60],early:['an early dinner',1020,1110,45],dinner:['dinner',1080,1260,75],late:['late',1320,1410,45],any:['',0,1620,60]}
/* w.when = {meal, days, day, at, now}. Returns the slot that suits, or null. */
function openFor(r,when){
 const {listed,week}=hoursOf(r),days=when.days
 for(const d of days){
  if(when.at!==undefined){
   const s=week[d].find(([a,b])=>a<=when.at&&b-when.at>=30);if(s)return {listed,d,s}
   if(when.now){const y=(d+6)%7,p=week[y].find(([a,b])=>b-(when.at+1440)>=30);if(p)return {listed,d,s:p}}
  }else{
   const [,from,to,need]=MEALS[when.meal],start=when.day==='today'?Math.max(from,Math.min(when.time,to-need)):from
   const s=week[d].find(([a,b])=>Math.min(b,to)-Math.max(a,start)>=need);if(s)return {listed,d,s}
  }
 }
 return null
}
// Which days it would suit, for when no day was named: "Thursday to Sunday".
function dayRange(list){
 if(list.length===7)return 'every day'
 const mon=[1,2,3,4,5,6,0].filter(d=>list.includes(d)),runs=[]
 for(const d of mon){const last=runs.at(-1);if(last&&(last.at(-1)+1)%7===d)last.push(d);else runs.push([d])}
 return runs.map(x=>x.length>2?`${DAY_NAMES[x[0]]} to ${DAY_NAMES[x.at(-1)]}`:x.map(d=>DAY_NAMES[d]).join(' and ')).join(', ').replace(/, ([^,]*)$/,' and $1')
}
function openWhy(r,when,hit){
 const meal=when.meal&&MEALS[when.meal][0]
 if(!hit.listed)return when.at!==undefined?'usually open then, but check':meal==='late'?'usually open late, but check':meal?`usually does ${meal}`:'usually open that day, but check'
 if(when.any){const days=when.days.filter(d=>openFor(r,{...when,days:[d]}));return `open for ${meal} ${dayRange(days)}`}
 if(when.meal==='any')return `${DAY_NAMES[hit.d]}, ${hoursOf(r).week[hit.d].map(([a,b])=>clock(a)+' to '+clock(b)).join(' and ')}`
 return `${when.day==='today'||when.now?'open':DAY_NAMES[hit.d]+','} ${when.now?'till '+clock(hit.s[1]):clock(hit.s[0])+' to '+clock(hit.s[1])}`
}
function readWhen(take,has){ // called by readWish with its word-taker
 const now=melbourneNow(),x={days:null,meal:''}
 const all=[0,1,2,3,4,5,6],add=d=>{x.days=[...new Set([...(x.days||[]),...d])]}
 take(/\b(?:late lunch)\b/g,()=>{x.meal='latelunch'})
 take(/\b(?:early dinner|early bird)\b/g,()=>{x.meal='early'})
 take(/\b(?:(?:open |until |till )?late(?: night)?|late-night|after midnight|after hours)\b/g,()=>{x.meal='late'})
 take(/\b(?:after|post)[ -]work\b/g,()=>{x.meal='dinner'})
 take(/\b(?:dinner|dinners|dinnertime|supper)\b/g,()=>{x.meal=x.meal||'dinner'})
 take(/\b(?:lunch|lunches|lunchtime|midday|noon)\b/g,()=>{x.meal=x.meal||'lunch'})
 take(/\btonight\b|\bthis evening\b/g,()=>{x.meal=x.meal||'dinner';x.day='today'})
 take(/\btomorrow\b/g,()=>{add([(now.day+1)%7]);x.day='tomorrow'})
 take(/\btoday\b/g,()=>{x.day='today'})
 take(/\b(?:this |on the |next )?weekends?\b/g,()=>{add([6,0])})
 take(/\bweek ?(?:days?|nights?)\b/g,s=>{add([1,2,3,4,5]);if(s.includes('night'))x.meal=x.meal||'dinner'})
 take(/\b(?:on |this |next )?(sun|mon|tue|wed|thu|fri|sat)(?:s|rs|day|sday|nesday|rsday|urday)?s?\b(?! roast)/g,(_,d)=>{add([['sun','mon','tue','wed','thu','fri','sat'].indexOf(d)])})
 take(/\b(?:in the )?(?:night|evening|nights|evenings)\b/g,()=>{x.meal=x.meal||'dinner'})
 take(/\b(?:in the |this )?(?:arvo|afternoon)\b/g,()=>{x.meal=x.meal||'afternoon'})
 take(/\b(?:in the |this )?morning\b/g,()=>{x.meal=x.meal||'breakfast'})
 const at=(h,m,half)=>{h=Number(h);m=Number(m||0);if(h>23||m>59)return
  if(half==='pm'&&h<12)h+=12;else if(half==='am'&&h===12)h=24;else if(half==='am'&&h<5)h+=24;else if(!half&&h<12&&!(x.meal==='breakfast'||has(/\b(?:breakfast|brunch)\b/)))h+=h<11||x.meal==='dinner'?12:0
  x.at=h*60+m}
 take(/(?:\b(?:at|around|about|after|by|from|past|for)\s+)?\b(\d{1,2})(?:[:.](\d\d))?\s*(am|pm)\b/g,(_,h,m,half)=>at(h,m,half))
 take(/\b(?:at|after|around|by|for)\s+(\d{1,2}):(\d\d)\b/g,(_,h,m)=>at(h,m))
 take(/\b(?:at|after|by)\s+(\d|1[0-2])\b(?!\s*(?:\d|\$|people|ppl|pax|of us|k?m\b|min|dollars|bucks|per|pp|each|a head|-|to\b))/g,(_,h)=>at(h))
 take(/\bmidnight\b/g,()=>{x.at=1440})
 let isNow=false
 take(/\b(?:(?:that(?:s| is| are)|whats|what is|still|currently)\s+)?open(?:\s+(?:right )?now)?\b|\b(?:right )?now\b|\basap\b/g,()=>{isNow=true})
 if(!x.meal&&x.at===undefined&&!x.days&&!x.day&&!isNow){ // brunch and breakfast stay as food words too
  if(has(/\bbrunch\b/))x.meal='brunch';else if(has(/\bbre(?:akfast|k?kie?|ky)\b/))x.meal='breakfast';else return null
 }else if(!x.meal){if(has(/\bbrunch\b/))x.meal='brunch';else if(has(/\bbreakfast\b/))x.meal='breakfast'}
 if(x.at===undefined&&!x.meal&&!x.days&&x.day!=='today'&&isNow){x.at=now.min;x.now=true;x.days=[now.day];return {...x,time:now.min,holiday:now.holiday}}
 const m=x.meal&&MEALS[x.meal]
 if(!x.days){
  const tail=x.at===undefined&&m&&now.min>m[2]-m[3],over=x.at!==undefined?x.at<now.min:tail&&now.min>m[2]+(x.meal==='dinner'?30:-15)
  if(x.day==='today'||!over){x.auto=x.day!=='today';x.tail=tail;x.days=[now.day];x.day='today'
   if(tail){x.at=now.min;x.now=true}}       // dinner at eight o’clock means now
  else{x.days=all;x.any=true}                                   // the meal is over for today, so any day will do
 }
 if(!x.meal&&x.at===undefined){if(x.day==='today'&&x.days.length===1){x.at=now.min;x.now=true}else x.meal='any'}
 if(x.at!==undefined&&!x.now&&x.any)x.anyTime=true
 return {...x,time:now.min,holiday:now.holiday}
}
function whenLabel(when){
 const meal=when.meal&&MEALS[when.meal][0].replace(/^an? |^the /,''),cap=s=>s[0].toUpperCase()+s.slice(1)
 if(when.now)return meal&&when.meal!=='any'?cap(meal)+', open now':'Open now'
 const day=when.any?'':when.day==='today'?(['dinner','late','early'].includes(when.meal)||when.at>=1020?'tonight':'today'):when.day==='tomorrow'&&when.days.length===1?'tomorrow':when.days.length===2&&when.days.includes(0)&&when.days.includes(6)?'at the weekend':when.days.length===5?'on a weekday':dayRange(when.days)
 if(when.at!==undefined)return cap(`open at ${clock(when.at)} ${day}`.trim())
 return cap(`${meal==='late'?'open late':meal||'open'} ${day}`.trim())
}
function hoursPanel(r){
 if(r.state==='Archive'||/permanently closed/i.test(r.tip||''))return ''
 const {listed,week}=hoursOf(r),now=melbourneNow()
 const check=`<a href="${esc(mapsLink(r))}" target="_blank" rel="noopener">Check today’s hours</a>`
 if(!listed)return `<h3>Hours</h3><p>Not confirmed. A place like this is usually open for ${USUAL[kindOf(r)][1]}. ${check}</p>`
 const line=d=>week[d].length?week[d].map(([a,b])=>`${clock(a)} to ${clock(b)}`).join(', '):'Shut',runs=[]
 for(const d of [1,2,3,4,5,6,0]){const l=line(d),last=runs.at(-1);if(last&&last.l===l)last.d.push(d);else runs.push({l,d:[d]})}
 const short=d=>DAY_NAMES[d].slice(0,3)
 return `<h3>Hours</h3><dl class="hours">${runs.map(x=>`<div${x.d.includes(now.day)?' class="today"':''}><dt>${x.d.length===7?'Every day':short(x.d[0])+(x.d.length>1?'–'+short(x.d.at(-1)):'')}</dt><dd>${x.l}</dd></div>`).join('')}</dl><p class="meta">Looked up December 2026. ${now.holiday?'Holiday hours can differ. ':''}${check}</p>`
}
