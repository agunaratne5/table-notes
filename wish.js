// "What do you feel like?" Reads a sentence such as "team lunch under $30 in the CBD" and ranks the list against it.
// Everything happens in the page: it matches words against the list, nothing is sent anywhere.
let wish=null,wishText=''
const EXAMPLES=['Pizza in the CBD','Dinner tonight under $40','Team lunch under $30 a head in the city','Bánh mì in Springvale','Date night, not Italian','Something spicy near Box Hill','Best burger I haven’t tried']

// [words people use, label, icon, styles of place, words to look for in the dish or name]
const FOODS=[
 [/pizzas?/,'pizza','pizza',['Pizza'],/pizza/],
 [/pastas?|spaghetti|lasagn[ea]|gnocchi|carbonara/,'pasta','spaghetti',[],/pasta|pappardelle|spaghetti|lasagne|gnocchi/],
 [/(smash )?burgers?/,'burgers','hamburger',['Burgers'],/burger/],
 [/s[ch]*nitt?z?[ey]?l?s?|schnitz?els?|schnitt(y|ies)|snitz?els?|parmas?|parmi|cotoletta/,'schnitzel','poultry_leg',[],/schnitzel|cotoletta|parma\b(?! pizza)/],
 [/ba?nh mi/,'bánh mì','baguette_bread',[],/banh mi|half and half pork/],
 [/sandwich(es)?|sangas?|sandos?|toasties?|deli|focaccia|panini|subs?|cheesesteak/,'sandwiches','sandwich',['Sandwiches'],/sandwich|sando|toastie|focaccia|baguette|lobster roll/],
 [/ramen/,'ramen','steaming_bowl',[],/ramen/],
 [/sushi|sashimi|nigiri|otoro|toro|maki|omakase/,'sushi','sushi',[],/sushi|maki|salmon/],
 [/pho/,'pho','steaming_bowl',[],/\bpho\b/],
 [/laksa/,'laksa','steaming_bowl',[],/laksa/],
 [/noodles?|noods|mee goreng|kway teow|ckt/,'noodles','steaming_bowl',[],/noodle|ramen|\bmee\b|teow|laksa|\bpho\b|bun with/],
 [/dumplings?|bao|xlb|xiao ?long ?bao|soup dumplings|yum ?cha|dim sum|gyozas?/,'dumplings','dumpling',[],/dumpling|jian ?bao/],
 [/fried chicken|kfc|wings|chicken tenders/,'fried chicken','poultry_leg',[],/fried chicken|cane|gimme dat chicken/],
 [/k ?bbq|bbq|barbe(c|q)ue|grill(ed)?|galbi/,'BBQ','cut_of_meat',[],/bbq|galbi|grill|charcoal|mansae/],
 [/steaks?/,'steak','cut_of_meat',['Steakhouse','Argentinian'],/\bsteak|asado/],
 [/seafood|fish and chips|fish|prawns?|crabs?|lobster|oysters?/,'seafood','fish',['Seafood'],/seafood|fish|prawn|crab|lobster|barramundi/],
 [/curry|curries/,'curry','curry_rice',['Sri Lankan'],/\bcurry(?! pie)|laksa|padang/],
 [/duck/,'duck','poultry_leg',[],/duck/],
 [/fried rice|rice/,'rice','cooked_rice',[],/\brice(?! rolls| pudding)|bibimbap|nasi/],
 [/tacos?|burritos?|mexican|nachos/,'Mexican','taco',['Mexican'],/taco/],
 [/kebabs?|souvlakis?|souvas?|gyros|gozleme|hsp/,'kebabs and souvlaki','stuffed_flatbread',[],/kebab|souvlaki|gyros|gozleme/],
 [/croissants?|past(ry|ries)|baker(y|ies)|baked|bread|sourdough|cinnamon rolls?|scrolls?/,'bakery','croissant',['Bakery'],/croissant|pain au|suisse/],
 [/coffees?|cafes?|latte|flat white|matcha|tea/,'coffee','hot_beverage',['Café'],/coffee|brew|matcha|with tea/],
 [/brunch|breakfast|brekk?ie|hotcakes|pancakes/,'brunch','cooking',['Café'],/brunch|hotcakes|croissant|toastie/],
 [/desserts?|cakes?|sweets?|sweet tooth|ice cream|gelato|cookies?|doughnuts?|donuts?|something sweet/,'something sweet','shortcake',['Dessert'],/cake|cookie|mochi|doughnut|croffle|sticky date|praline|pudding|crookie|sweet|scroll|cinnamon/],
 [/spicy|chilli|heat|mala/,'something spicy','hot_pepper',['Thai'],/hunan|chong ?qing|sichuan|chuan|spic|crying tiger/],
 [/wine/,'wine','wine_glass',['Wine bar','French'],/wine/],
 [/pubs?|beers?|pints?|drinks|cocktails?|bars?/,'drinks','clinking_beer_mugs',['Pub','Wine bar'],/pocha|izakaya|cocktail|bar mercado|rooftop/],
 [/korean|kimchi/,'Korean','pot_of_food',['Korean'],/korean/],
 [/japanese|izakaya|katsu|donburi/,'Japanese','bento_box',['Japanese'],/japanese|katsu/],
 [/chinese|sichuan|szechuan/,'Chinese','dumpling',['Chinese','Cantonese','Uyghur'],/chinese/],
 [/cantonese|hong kong/,'Cantonese','takeout_box',['Cantonese'],/cantonese|hong kong/],
 [/vietnamese|viet/,'Vietnamese','steaming_bowl',['Vietnamese'],/vietnamese/],
 [/thai/,'Thai','hot_pepper',['Thai'],/\bthai\b/],
 [/malaysian?|roti|nasi lemak/,'Malaysian','curry_rice',['Malaysian'],/malaysian|nasi lemak/],
 [/indonesian?|indo|padang/,'Indonesian','cooked_rice',['Indonesian'],/indonesian|gado/],
 [/filipino|pinoy/,'Filipino','poultry_leg',['Filipino'],/filipino/],
 [/cambodian|khmer/,'Cambodian','coconut',['Cambodian'],/cambod/],
 [/sri lankan|hoppers|kottu|kotthu/,'Sri Lankan','curry_rice',['Sri Lankan'],/sri lankan|hoppers/],
 [/indian/,'Indian','curry_rice',[],/\bindian|butter chicken/],
 [/uyghur|skewers?/,'skewers','oden',['Uyghur'],/skewer|robata/],
 [/italian/,'Italian','spaghetti',['Italian','Pizza'],/italian|focaccia/],
 [/greek/,'Greek','stuffed_flatbread',['Greek'],/greek/],
 [/turkish/,'Turkish','stuffed_flatbread',['Turkish'],/turkish/],
 [/lebanese|middle eastern|mezze|falafel|hummus/,'Middle Eastern','falafel',['Lebanese','Turkish','Mediterranean'],/hummus|fatteh/],
 [/mediterranean/,'Mediterranean','green_salad',['Mediterranean','Greek','Lebanese','Turkish'],/mediterranean/],
 [/french/,'French','baguette_bread',['French'],/french|patisserie/],
 [/argentinian|argentine/,'Argentinian','cut_of_meat',['Argentinian'],/argentin/],
 [/asian/,'Asian','steaming_bowl',['Asian fusion','Japanese','Korean','Chinese','Cantonese','Uyghur','Vietnamese','Malaysian','Thai','Indonesian','Filipino','Cambodian'],/asian/]
]
const ZONES=[[/(melbourne )?cbd|the city|in city|melbourne city|city ?cent(re|er)|chinatown|(in|around) town|downtown|(near |on )?(flinders|collins|bourke|swanston|elizabeth|spencer|lonsdale|little la ?trobe|russell|exhibition)( st(reet)?)?( station)?|southern cross|melbourne central|state library|fed(eration)? square|rmit|parliament station/,'CBD'],[/south ?-?east(ern)?( suburbs)?/,'South east'],[/inner ?-?south/,'Inner south'],[/(the )?north(ern)?( side| suburbs)?|northside/,'North'],[/(the )?west(ern)?( suburbs)?|westside/,'West'],[/(the )?east(ern)?( suburbs)?|eastside/,'East'],[/daylesford/,'Daylesford']]
const STREETS=[[/chapel st(reet)?/,'windsor'],[/lygon st(reet)?/,'carlton'],[/glenferrie( rd| road)?/,'hawthorn'],[/smith st(reet)?/,'collingwood'],[/brunswick st(reet)?/,'fitzroy'],[/sydney r(oa)?d/,'brunswick'],[/victoria st(reet)?/,'richmond'],[/chadstone/,'chadstone']]
const GRAB=['Bakery','Café','Dessert','Sandwiches','Market'],SHARE=['Chinese','Cantonese','Korean','Malaysian','Thai','Italian','Indonesian','Pub','Vietnamese','Asian fusion','Uyghur','Sri Lankan','Cambodian','Filipino','Greek','Turkish','Lebanese','Mediterranean','Argentinian'],ROMANCE=['French','Wine bar','Mediterranean','Asian fusion','Italian','Japanese','Argentinian','Steakhouse']
const plainText=s=>canon(s).replace(/[-–—]/g,'-').replace(/\s+/g,' ').trim()
const whole=re=>new RegExp('(?<![a-z])(?:'+re.source+')(?![a-z])','g')
function nearlySame(a,b){ // one letter wrong, missing, extra or swapped
 if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false
 let i=0;while(i<a.length&&a[i]===b[i])i++
 const A=a.slice(i),B=b.slice(i);return A.slice(1)===B||A===B.slice(1)||A.slice(1)===B.slice(1)||(A[0]===B[1]&&A[1]===B[0]&&A.slice(2)===B.slice(2))
}
function readWish(text){
 let t=' '+plainText(text)+' ';const w={foods:[],not:[],max:0,min:0,zone:'',suburb:'',near:false,group:false,date:false,quick:false,dinner:false,state:'',best:false,name:'',either:/\bor\b|,|\//.test(t),extra:[]}
 const take=(re,fn)=>{t=t.replace(re,(...a)=>{fn(...a);return ' | '})}
 // When: before money, so that 7.30pm isn’t read as a price
 w.when=readWhen(take,re=>re.test(t))
 // Money
 take(/(?:between )?\$?(\d+)\s*(?:-|to|and)\s*\$?(\d+)(?!\s*(?:people|ppl|pax|of us|k?m\b|min))/g,(_,a,b)=>{w.min=Math.min(a,b);w.max=Math.max(a,b)})
 take(/(?:party|group|team|table) of (\d+)|(?:for )?(\d+)\s*(?:people|ppl|pax|of us|mates|friends)/g,(_,a,b)=>{w.people=Number(a||b);if(w.people>=5)w.group=true})
 take(/(?:under|below|less than|max(?:imum)?(?: of)?|up to|within|no more than|cheaper than|<)\s*\$?(\d+)(?!\s*(?:k?m\b|min))(?:\s*(?:dollars|bucks))?/g,(_,a)=>{w.max=Number(a)})
 take(/(?:over|above|at least|more than|from)\s*\$?(\d+)(?!\s*(?:k?m\b|min))(?:\s*(?:dollars|bucks))?/g,(_,a)=>{w.min=Number(a)})
 take(/(?:around|about|roughly|~)?\s*(?:\$(\d+)|(\d+)\s*(?:dollars|bucks|pp|per|a head|each))/g,(_,a,b)=>{w.max=w.max||Number(a||b)})
 take(/per (?:person|head)|\bpp\b|a head|each/g,()=>{})
 take(/\b(?:not too expensive|cheap(?:er)?|cheap eats|budget|affordable|inexpensive)\b/g,()=>{w.max=w.max||20;w.cheap=true})
 take(/\b(?:fancy|fine dining|splurge|special occasion|treat|upmarket|high end|bougie)\b/g,()=>{w.min=w.min||40})
 // Occasion
 take(/\b(?:date(?: night)?|romantic|anniversary|girlfriend|boyfriend|partner|wife|husband)\b/g,()=>{w.date=true})
 take(/\b(?:team|work|colleagues|coworkers|group|crew|mates|friends|family|parents|birthday|office)\b/g,()=>{w.group=true})
 take(/\b(?:quick|grab|takeaway|take away|on the go|fast)\b/g,()=>{w.quick=true})
 if(w.when?.auto&&(w.when.at===undefined||w.when.tail)&&(w.date||w.group))Object.assign(w.when,{days:[0,1,2,3,4,5,6],any:true,day:'',at:undefined,now:false})
 w.dinner=!!w.when&&(['dinner','early','late'].includes(w.when.meal)||w.when.at>=1050)
 take(/\b(?:havent tried|not tried|havent been|never been|never tried|somewhere new|something new|new|to try)\b/g,()=>{w.state='To try'})
 take(/\b(?:ive tried|already tried|been before|tried|favourites?|favorites?)\b/g,()=>{w.state='Tried'})
 take(/\b(?:best|top|highest rated|top rated|really good|amazing)\b/g,()=>{w.best=true})
 // Place
 take(/\b(?:near(?:by| me| here| us)|close (?:by|to me)|around (?:me|here)|walking distance|closest|nearest)\b/g,()=>{w.near=true})
 take(/(?:within )?(\d+)\s*(?:km|kms|kilomet\w+)\b(?: (?:of|from))?/g,(_,a)=>{w.km=Number(a)})
 for(const [re,k] of STREETS)if(!w.suburb&&suburbs[k])take(whole(re),()=>{w.suburb=k})
 for(const k of Object.keys(suburbs).sort((a,b)=>b.length-a.length)){
  if((w.suburb&&w.suburb!==k)||['city','melbourne','cbd','melbourne cbd'].includes(k))continue
  take(whole(new RegExp(canon(k))),()=>{w.suburb=k})
 }
 if(!w.suburb)for(const [re,z] of ZONES)if(!w.zone)take(whole(re),()=>{w.zone=z})
 // Food, and food they don't want
 const no=/(?:\bno|\bnot|\bwithout|\bexcept|\banything but|\bdont (?:want|feel like|like)|\bhate|\bsick of|\bavoid)(?: any| more| another| a| an)?\s*$/
 for(const f of FOODS){const re=whole(f[0]);let hit;while((hit=re.exec(t))){(no.test(t.slice(0,hit.index).replace(/\|\s*$/,''))?w.not:w.foods).push(f);const gap=' '+'|'.padStart(hit[0].length-1)+' ';t=t.slice(0,hit.index)+gap+t.slice(hit.index+hit[0].length);re.lastIndex=0;break}}
 // A misspelt suburb after "in" or "near"
 if(!w.suburb&&!w.zone&&!w.near){const m=t.match(/\b(?:in|near|at|around|by)\s+(?:the\s+)?([a-z]+(?: [a-z]+)?)/);if(m)for(const c of [m[1],m[1].split(' ')[0]]){const k=c.length>4&&Object.keys(suburbs).find(s=>s!=='melbourne cbd'&&nearlySame(c,canon(s)));if(k){w.suburb=k;t=t.replace(c,' | ');break}}}
 // Anything left: a place by name, or a word from its notes
 const stop=new Set('i im me my we us our you the a an and or for of to in on at by with is it its be do does feel feeling like want wanna need craving crave some something somewhere anything any place places food foods eat eating meal lunch dinner breakfast serving serve hours time times still early good nice great yum yummy tasty decent please pls recommend recommendation suggest suggestion find show give where what whats should can could would go going get got day today tomorrow weekend that this has have no not without but really very kinda sort just around near area melbourne suburb restaurant restaurants spot spots person people budget price options option casual out up from after before maybe about then there here if so more less ok hey hungry bit am are will let lets'.split(' '))
 w.extra=[...new Set((t.match(/[a-z\u00c0-\uffff]{3,}/g)||[]).filter(x=>!stop.has(x)))]
 return w
}
const searchable=r=>plainText([r.name,r.type,r.dish,r.tip,r.occasion,dishSearch(r)].join(' '))
function costs(r){
 const m=String(r.paid||r.expected||r.price||'').match(/\d+(\.\d+)?/g)
 if(m){const n=m.map(Number);return r.price==='Under $20'&&!r.paid&&!r.expected?[0,20,true]:[n[0],n[1]||n[0],true]}
 return [[0,20],[20,40],[40,80],[80,150]][bands.indexOf(priceBand(r))].concat(false)
}
const WIDE=4 // km around a suburb that still counts
function kmFrom(at,r){const was=me;me={at};const d=km(r);me=was;return d}
function judge(r,w,loose={}){
 if(r.state==='Archive'||/permanently closed/i.test(r.tip||''))return null
 const text=searchable(r),dish=plainText([r.dish,r.name].join(' ')),why=[];let s=0
 for(const f of w.not)if(f[3].includes(r.type)||f[4].test(dish))return null
 if(w.foods.length){
  let hits=0
  for(const f of w.foods){const a=f[4].test(dish),b=f[3].includes(r.type),c=!a&&!b&&f[4].test(text);if(a||b||c){hits++;s+=a&&b?34:a?30:b?24:12}}
  if(!hits)return null
  if(!w.either&&hits<w.foods.length)s-=22
  why.push(r.dish&&w.foods.some(f=>f[4].test(plainText(r.dish)))?r.dish:r.type)
 }else if(r.dish)why.push(r.dish)
 if(w.extra.length){
  const n=w.extra.filter(x=>text.includes(x)),named=w.extra.filter(x=>plainText(r.name).split(/[\s&.]+/).some(p=>p===x||(x.length>4&&!w.known?.has(x)&&nearlySame(x,p))))
  s+=n.length*14+named.length*40;if(!w.foods.length&&!w.place&&w.only&&!n.length&&!named.length)return null
 }
 if(loose.place&&w.at){const d=kmFrom(w.at,r);if(d===Infinity||d>(loose.within||200))return null;s-=Math.min(d,40)*1.2}
 const same=w.suburb&&canon(r.sub).split(' / ').includes(canon(w.suburb))
 if(!loose.place){
  if(w.zone){if(zone(r)!==w.zone)return null}
  else if(w.suburb){const d=km(r);if(w.km?d>w.km:!same&&!(d<=WIDE))return null;s+=same?26:14-d*3}
  else if(w.near){const d=km(r);if(d>(w.km||10))return null;s+=22-d*2.4}
 }
 if(w.zone&&loose.place)why.push('in '+r.sub);if(w.zone&&!loose.place)why.push(w.zone==='CBD'?'in the CBD':'in the '+w.zone.toLowerCase())
 else if(me&&(w.suburb||w.near)&&away(r))why.push(same?'in '+suburbName(w.suburb):away(r)+(w.near?' away':' from '+suburbName(w.suburb)))
 const [lo,hi,known]=costs(r)
 if(!loose.price){
  if(w.max){if(known?lo>w.max:lo>=w.max)return null;const fits=hi<=w.max;s+=fits?14:known?8:2;why.push(known?(hi>lo&&!fits?`from $${lo}, but can go to $${hi}`:`listed at ${r.price==='Under $20'&&!r.paid?'under $20':'$'+lo+(hi>lo?'–'+hi:'')}`):fits?`should come in under $${w.max}`:`roughly ${lo?`$${lo}–${hi}`:'$20 or less'}, so check the menu`)}
  if(w.min&&hi<=w.min)return null
 }
 if(w.group){if(!w.foods.length&&GRAB.includes(r.type))return null;if(/no seating|food truck/i.test(r.tip||''))s-=30;if(SHARE.includes(r.type)){s+=12;why.push('easy to share')}if(/good for groups|good to share/i.test(r.tip||''))s+=8}
 if(w.date){if(!w.foods.length&&(GRAB.includes(r.type)||r.type==='Burgers'))return null;if(ROMANCE.includes(r.type)){s+=16;why.push('good for a date')}if(!w.max&&lo>=40)s+=8}
 if(w.quick&&(GRAB.includes(r.type)||['Burgers','Vietnamese'].includes(r.type))){s+=14;why.push('quick')}
 if(w.dinner&&!w.foods.length){const k=kindOf(r);if(k==='day'||(GRAB.includes(r.type)&&k!=='pub'))return null;if(k==='roll')s-=16}
 if(w.when){
  const hit=openFor(r,w.when)
  if(hit){if(hit.listed)s+=8;why.push(openWhy(r,w.when,hit))}
  else if(!loose.time)return null
  else{s-=30;why.push(hoursOf(r).listed?'listed as shut then':'usually shut by then')}
 }
 if(w.state==='To try'&&r.state!=='To try')return null
 if(w.state==='Tried'&&r.state!=='Tried')return null
 if(r.star==='yes')s+=6
 const n=rating(r);s+=n?(n-7)*(w.best?9:4):w.best?0:4
 if(n>=8)why.push(`rated ${n.toFixed(1)}`)
 return {id:r.id,s,why:[...new Set(why)]}
}
function answer(w){
 w.known=new Set(w.extra.filter(x=>rows.some(r=>new RegExp('(^|\\W)'+x).test(searchable(r)))))
 const run=l=>rows.map(r=>judge(r,w,l)).filter(Boolean).sort((a,b)=>b.s-a.s)
 w.only=w.extra.length>0&&!w.foods.length&&!w.zone&&!w.suburb&&!w.near&&!w.max&&!w.min&&!w.group&&!w.date&&!w.quick&&!w.when&&!w.state&&!w.best
 let list=run({}),note=''
 const place=w.zone||w.suburb||w.near,money=w.max||w.min
 if(w.zone){const p=rows.filter(r=>zone(r)===w.zone).map(locate).filter(Boolean);if(p.length)w.at=[0,1].map(i=>p.reduce((n,x)=>n+x.at[i],0)/p.length)}else if(place&&me)w.at=me.at
 if(!list.length&&money&&(list=run({price:true})).length)note=`Nothing fits that price, so these go ${w.max?'over':'under'} it.`
 if(!list.length&&place&&(list=run({place:true})).length)note=w.near?'Nothing like that near you, so I looked further out.':'Nothing like that there, so I looked everywhere.'
 if(!list.length&&place&&money&&(list=run({place:true,price:true})).length)note='Nothing fits the area or the price, so these are the closest matches.'
 else if(place&&w.at&&!note&&list.length&&list.length<3){
  const have=new Set(list.map(x=>x.id)),more=run({place:true,within:9}).filter(x=>!have.has(x.id)).slice(0,4)
  if(more.length){note=`Only ${list.length===1?'one place fits':'two places fit'} there, so I’ve added the next closest.`;list=list.concat(more)}
 }
 // Only if nothing at all is open: show what matched, and say so.
 if(!list.length&&w.when&&(list=run({time:true})).length)note='Nothing like that is open then. These match, but check the hours first.'
 // The favourites that were left out only because they’re shut
 let shut=[]
 if(w.when&&!w.when.any&&note.indexOf('Nothing like that is open')){const have=new Set(list.map(x=>x.id));shut=run({time:true}).filter(x=>!have.has(x.id)).map(x=>find(x.id)).filter(r=>hoursOf(r).listed&&rating(r)>=8.5&&!openFor(r,w.when)&&!(w.dinner&&!w.foods.length&&['day','roll'].includes(kindOf(r)))).sort((a,b)=>rating(b)-rating(a)).slice(0,3)}
 return {list,note,shut}
}
function wishChips(w){
 const c=[]
 if(w.zone)c.push(['',w.zone]);if(w.suburb)c.push(['','Near '+suburbName(w.suburb)]);if(w.near)c.push(['','Near you'])
 w.foods.forEach(f=>c.push([f[2],f[1][0].toUpperCase()+f[1].slice(1)]));w.not.forEach(f=>c.push([f[2],'Not '+f[1]]))
 if(w.min&&w.max)c.push(['',`$${w.min}–${w.max}`]);else if(w.max)c.push(['',`Under $${w.max}`]);else if(w.min)c.push(['',`$${w.min} and up`])
 if(w.when)c.push(['',whenLabel(w.when)])
 if(w.group)c.push(['',w.people?`Group of ${w.people}`:'Good for a group']);if(w.date)c.push(['wine_glass','Date']);if(w.quick)c.push(['takeout_box','Quick']);if(w.state)c.push(['fork_and_knife_with_plate',w.state==='Tried'?'Tried before':'Not tried yet']);if(w.best)c.push(['','Best rated'])
 return c
}
const CANT=/\b(vegan|vegetarian|veggie|halal|kosher|gluten|coeliac|celiac|allerg\w*|dairy|nut free|bookings?|parking|kid friendly|wheelchair|outdoor)\b/
async function makeWish(text,el){
 text=text.trim().slice(0,160);if(!text){$('.wish input')?.focus();return}
 const w=readWish(text);buzz(10);document.activeElement?.blur()
 if(w.near){
  const btn=$('.wish button');btn?.classList.add('finding')
  try{if(Store.hosted)throw 0;me={at:await getPosition(),label:'you'}}catch{w.near=false;w.lost=true}
  btn?.classList.remove('finding');if(tab!=='Guide')return
 }else if(w.suburb)me={at:suburbs[w.suburb],label:suburbName(w.suburb)}
 const {list,note,shut}=answer(w),odd=plainText(text).match(CANT),lost=w.only?[]:w.extra.filter(x=>x!==odd?.[0]&&!list.some(l=>searchable(find(l.id)).includes(x)))
 reset();wishText=text
 const guess=w.when&&list.slice(0,8).some(x=>!hoursOf(find(x.id)).listed)
 const notes=[note,shut.length&&`${w.when.now?'Shut right now':'Shut then'}: ${shut.map(shortName).join(', ')}.`,guess&&!note.startsWith('Nothing like that is open')&&'“Usually” is my guess from the kind of place, so check before you go.',w.when?.holiday&&list.length&&!w.when.any&&'Holiday hours can differ this week.',w.lost&&'I couldn’t get your location, so this covers all of Melbourne. Add a suburb to narrow it.',odd&&`The list doesn’t record “${odd[0]}”, so check with the place first.`,lost.length&&list.length&&`I didn’t recognise “${lost.join(' ')}”, so I left that out.`,!list.length&&'Nothing on the list matches that. Try a dish, a suburb or a price.',list.length&&!wishChips(w).length&&!w.only&&'I didn’t catch a dish, area or price, so these are just the best rated.'].filter(Boolean)
 wish={text,w,notes,order:new Map(list.map((x,i)=>[x.id,i])),why:new Map(list.map(x=>[x.id,x.why]))}
 stage=3;render();window.scrollTo(0,0);countUp($('#count'),filtered().length,'place')
 const top=$('.toppick .ico');if(top)setTimeout(()=>burst(top,placeIcon(find(list[0].id)),10,100),250)
}
function wishBox(){
 return `<form class="wish" onsubmit="event.preventDefault();makeWish(this.q.value)"><label><span>${wish?'You asked for':'What do you feel like?'}</span><input name="q" value="${esc(wish?wishText:'')}" maxlength="160" autocomplete="off" enterkeyhint="search" placeholder="Pizza in the CBD under $30"></label><button class="primary" aria-label="Find places">${icon('next')}</button></form>
 ${wish?'':`<div class="pills eg" role="group" aria-label="Examples">${EXAMPLES.map(e=>`<button data-e="${esc(e)}" onclick="makeWish(this.dataset.e)">${esc(e)}</button>`).join('')}</div>`}`
}
function wishResult(){
 const ids=[...wish.order.keys()],r=find(ids[0]),chips=wishChips(wish.w)
 return `${wishBox()}${chips.length?`<div class="chosen read" aria-label="What I understood">${chips.map(([i,l])=>`<span>${pic(i)}${esc(l)}</span>`).join('')}</div>`:''}
 ${wish.notes.map(n=>`<p class="meta wishnote">${esc(n)}</p>`).join('')}
 ${r?`<button class="toppick" onclick="details('${r.id}')">${pic(placeIcon(r))}<span><small>I’d go with</small><b>${esc(r.name)}</b><span class="why">${esc(sentence(wish.why.get(r.id)||[]))}</span><small>${esc([r.sub,priceText(r)].join(' · '))}</small></span></button>`:''}`
}
function sentence(list){const s=list.join(', ');return s?s[0].toUpperCase()+s.slice(1)+'.':''}
