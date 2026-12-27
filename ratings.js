const indexById=new Map(seed.map(r=>[r.id,r]))
function mergeCatalogue(saved){
 const seen=new Set(saved.map(r=>r.id))
 const merged=saved.map(r=>{
   const item=indexById.get(r.id)
   const out={...r}
   // Reuse the saved visit fields and refresh built-in menu and price notes.
   for(const k of Object.keys(out))if(!Object.hasOwn(seed[0],k)&&!['skip','occasion','date','caption','star','expected'].includes(k))delete out[k]
   if(item){
     for(const k of ['tip','price','ref','refValue','graze'])out[k]=item[k]
     if(item.id==='5'&&!r.dish&&r.state!=='Tried')out.dish=item.dish
   }
   return out
 })
 for(const item of seed)if(!seen.has(item.id))merged.push(structuredClone(item))
 return merged.map(settle)
}
// Anything with a rating has been tried. Archive is left alone.
const rated=r=>!!(r.food||r.value||assessment(r).value)
function settle(r){if(wishlist.has(r.id)&&r.state!=='Archive'&&![r.food,r.value,r.date,r.note,r.paid].some(Boolean))return r.state==='To try'?r:{...r,state:'To try'}
 const state=!states.includes(r.state)||r.state==='To try'?(rated(r)?'Tried':'To try'):r.state;return state===r.state?r:{...r,state}}
function assessment(r){
 const s=indexById.get(r.id)||r
 const items=Object.hasOwn(menus,r.id)?menus[r.id]:[]
 const food=items.filter(d=>!d[3])
 const value=food.length?(Math.round(food.reduce((sum,d)=>sum+Math.round(d[2]*10),0)/food.length)/10).toFixed(1):s.ref||''
 const raw=items.map(d=>d[0]+' '+d[2]+'/10'+(d[1]?' ('+d[1]+')':'')).join(' | ')
 return {items,value,raw}
}
function dishSearch(r){return assessment(r).items.map(d=>d[0]).join(' ')}
function pricedOrder(r){return assessment(r).items.find(d=>!d[3]&&/^\$\d+(\.\d+)?$/.test(d[1])&&Number(d[1].slice(1))<20)}
function reviewPanel(r){
 const a=assessment(r)
 if(!a.value)return ''
 const dishes=a.items.map(([dish,price,n,extra])=>`<li><span>${esc(dish)}<small>${[price,extra].filter(Boolean).map(esc).join(' · ')}</small></span><span class="right">${n.toFixed(1)}/10</span></li>`).join('')
 return `<section class="review"><div class="between result"><strong>Rating</strong><span class="score">${esc(a.value)}<i>/10</i></span></div>
 ${dishes?`<p class="meta">Average of ${a.items.filter(d=>!d[3]).length} dishes</p><ul class="dishes">${dishes}</ul>`:''}
 ${r.graze?`<p class="meta">Graze score ${esc(r.graze)}/10</p>`:''}
 ${r.refValue?`<p class="meta">Indicative value ${esc(r.refValue)}/10</p>`:''}
 <button onclick="method('${r.id}')">Scoring guide</button></section>`
}
function method(from=''){
 show('Scoring guide',`<h3>Ratings</h3><p>Ratings come from Melbourne food creators: Bangin Sangas, BeanEatsMelbs, Delish Dump and GrazeWithJake. Graze scores run high, so 0.4 comes off to line them up with the rest. Where a review had no number, the rating is an estimate from what they said. Where several dishes have ratings, each food dish counts once. Drinks and separately rated ingredients stay out of the average. Places without a score stay blank.</p>
 <h3>My score</h3><p>Food counts for 65% and value for 35%. Your score appears once you’ve rated both. Only your own ratings go into it.</p>
 <h3>Worth the trip?</h3><p>Choose “Worth the trip” if you’d plan a day around it, “If nearby” if you’d stop on the way, or “Skip” if you’d spend your money elsewhere.</p>`,from?`<button onclick="details('${from}')">Back</button>`:'')
}
