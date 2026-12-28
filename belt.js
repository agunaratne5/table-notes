// One belt, one plate, the whole way down the front page. The belt is part of the page (it scrolls with it) and runs behind the icons.
// The plate stays with you: it rides from the first row to the last, takes on the dish it's passing, and swings out wide at the big ones.
const DISHES=['sushi','hamburger','steaming_bowl','pizza','dumpling','doughnut']
const Belt=(()=>{
 const LANE=25,PITCH=1.52,clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),mixn=(a,b,k)=>a+(b-a)*k
 let canvas,gl,kit,loading,failed=false,road=[],icons=[],bands=[],raf=0,until=0,dish='',since=0,lit=null,watch,spin=0,last=0,moved=0,held=false
 // Model the dishes on this page ahead of time, one per idle moment.
 let queue=[]
 const cook=()=>{const k=queue.shift();if(!k||!kit)return;kit.warm(k);(window.requestIdleCallback||setTimeout)(cook)}
 const off=()=>calm()||failed||!window.WebGL2RenderingContext
 const best=k=>live().filter(r=>placeIcon(r)===k&&rating(r)&&!/permanently closed/i.test(r.tip||'')).sort((a,b)=>rating(b)-rating(a))[0]
 // The two big moments: the best rated places whose dish we can put on a plate. Sushi already has the opening.
 const stars=()=>DISHES.slice(1).map(k=>({k,r:best(k)})).filter(x=>x.r).sort((a,b)=>rating(b.r)-rating(a.r))
 function band(i){
  if(off())return '';const s=stars()[i];if(!s)return ''
  const n=rating(s.r);return `<section class="band${i?" last":""}" data-k="${s.k}"><button onclick="details('${s.r.id}')"><b>${esc(shortName(s.r))}</b><span>${esc(s.r.dish||s.r.type)}<br>${esc(s.r.sub)}</span><em>${n===10?10:n.toFixed(1)}</em></button></section>`
 }
 async function boot(){
  return loading??=(async()=>{
   try{
    while(document.documentElement.classList.contains('intro'))await new Promise(r=>setTimeout(r,120))
    const tuna=await loadPicture('otoro.webp');canvas=document.createElement('canvas');canvas.className='belt';canvas.setAttribute('aria-hidden','true')
    gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('no webgl')
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();kit=null;loading=null;canvas.remove();main.classList.remove('belted')})
    const made=Kitchen(gl,tuna);for(const k of ['slat','bed',...stars().slice(0,2).map(x=>x.k)]){made.warm(k);await new Promise(r=>setTimeout(r,20))}
    kit=made;mount()
   }catch(e){console.warn('Belt skipped:',e.message);failed=true;main.classList.remove('belted')}
  })()
 }
 function mount(){
  watch?.disconnect();main.classList.remove('belted');road=[]
  if(tab!=='Guide'||off())return
  if(!kit){boot();return}
  main.prepend(canvas);main.classList.add('belted');measure();watch=new ResizeObserver(measure);watch.observe($('.wrap'))
 }
 // Trace the road from where things really are on the page: [y, x, half width].
 function measure(){
  const m=main.getBoundingClientRect(),W=main.clientWidth,at=el=>{const b=el.getBoundingClientRect();return {y:b.top-m.top,b:b.bottom-m.top,h:b.height,x:b.left-m.left+b.width/2}}
  icons=[...document.querySelectorAll('.tile>:first-child,#list .row>:first-child')].map(el=>{const p=at(el);return {el,x:p.x,y:p.y+p.h/2,k:el.dataset.k||(el.classList.contains('area')?'sushi':'')}})
  road=[];bands=[];if(!icons.length)return
  const lane=icons[0].x,P=[],near=$('.near'),foot=$('.pickerfoot'),all=[...document.querySelectorAll('.band')],list=$('#list')
  const wide=el=>{const p=at(el),t=at(el.querySelector('em')),y=t.b+Math.min(250,W*.6)-20;bands.push({y,k:el.dataset.k,h:p.h,r:Math.min(150,W*.35)});P.push([t.b-30,lane,LANE],[y,W>900?lane+300:W*.58,46])}
  if($('.tiles')){P.push([near?at(near).b-1:at($('.tiles')).y,lane,LANE],[at(foot).b,lane,LANE]);if(all[0])wide(all[0])}
  const rows=[...list.querySelectorAll('.row')];if(rows.length){P.push([at(P.length?$('#places'):rows[0]).y+(P.length?6:0),lane,LANE],[at(rows.at(-1)).b+(all[1]?40:0),lane,LANE])}
  if(all[1]){wide(all[1]);const p=at(all[1]);P.push([p.b+40,W+90,46])}
  let u=0,q=null
  for(let i=0;i<P.length-1;i++)for(let y=P[i][0];y<P[i+1][0];y+=4){
   const k=ease((y-P[i][0])/(P[i+1][0]-P[i][0])),n={y,x:mixn(P[i][1],P[i+1][1],k),w:mixn(P[i][2],P[i+1][2],k)}
   if(q)u+=Math.hypot(n.x-q.x,n.y-q.y)/(PITCH/2.18*n.w);n.u=u;road.push(q=n)
  }
  const busy=queue.length;queue=[...new Set(icons.map(p=>p.k))].filter(k=>k&&kit.knows(k));if(!busy)cook()
  road.start=icons[0].y;road.end=bands[1]?.y??icons.at(-1).y
  wake()
 }
 // In the lane the plate hops from row to row instead of drifting between them.
 const hop=y=>{const i=icons.findIndex(p=>p.y>y);if(i<1)return y;const a=icons[i-1].y,b=icons[i].y;return b-a>170?y:a+(b-a)*ease(ease((y-a)/(b-a)))}
 const find=(key,v)=>{let a=0,b=road.length-1;while(b-a>1){const c=a+b>>1;road[c][key]<=v?a=c:b=c}const p=road[a],q=road[b],k=clip((v-p[key])/((q[key]-p[key])||1));return {x:mixn(p.x,q.x,k),y:mixn(p.y,q.y,k),w:mixn(p.w,q.w,k),u:mixn(p.u,q.u,k),a:Math.atan2(q.x-p.x,q.y-p.y)}}
 function wake(){until=performance.now()+9000;if(!raf&&kit&&road.length)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(!kit||!road.length||tab!=='Guide'||!canvas.isConnected||document.hidden||modal.open)return
  // Full speed while moving or landing. Once it's just turning, every second frame will do.
  held=!held&&now-moved>900&&now-since>1200;if(!held)draw(now);if(now<until)raf=requestAnimationFrame(frame)
 }
 function draw(now){
  const W=main.clientWidth,H=innerHeight,top0=main.getBoundingClientRect().top,full=main.offsetHeight
  // The canvas is a window a bit taller than the screen, pinned to the page, so quick flicks never show a gap.
  const h=Math.min(full,Math.round(H*1.5)),top=clip(Math.round(-top0-H*.25),0,full-h),dpr=Math.min(devicePixelRatio||1,W>900?1.5:2),cw=Math.round(W*dpr),ch=Math.round(h*dpr)
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;canvas.style.height=h+'px'}
  canvas.style.transform=`translateY(${top}px)`
  const F=[2.41*h/W,2.41],cam=(x,y,px,z,R)=>{const d=6-z;return {T:[(x/W*2-1)*d/F[0],(1-(y-top)/h*2)*d/F[1],z],S:px/(F[1]/d*h/2),R}}
  const L=[.42,.80,.38],flat=spinView(1.2,0)
  kit.begin({F,L,T:[0,0,0],S:1,R:flat},cw,ch)
  const room=Math.max(1,document.documentElement.scrollHeight-H),p=clip(scrollY/room),me=find('y',hop(mixn(road.start,road.end,p)))
  // The links run with the plate.
  const from=find('y',Math.max(road[0].y,top-60)).u,to=find('y',Math.min(road.at(-1).y,top+h+60)).u,carry=me.u%1
  for(let u=Math.ceil(from-carry)+carry;u<=to;u++){const s=find('u',u);kit.aim(cam(s.x,s.y,s.w/2.18,-1.4,flat));kit.model('bed',{turn:s.a});kit.aim(cam(s.x,s.y,s.w/2.18,-1.2,flat));kit.model('slat',{turn:s.a})}
  // What's on the plate: the big dish near a big moment, otherwise whatever this row serves.
  const big=bands.find(b=>Math.abs(b.y-me.y)<250);let k,icon=null,apart=0
  if(big){k=big.k;apart=ease(clip((big.y-me.y-26)/190))}
  else{icon=icons.reduce((a,b)=>Math.abs(b.y-me.y)<Math.abs(a.y-me.y)?b:a);if(Math.abs(icon.y-me.y)>48)icon=null;k=icon?(kit.knows(icon.k)?icon.k:'bare'):bands.find(b=>b.y>me.y)?.k||dish||'sushi'}
  if(k!==dish){dish=k;since=now}
  if(lit!==(icon?.el||null)){if(icon)since=now;lit?.classList.remove('plated','under');lit=icon?.el||null}
  if(lit){const on=Math.abs(icon.y-me.y)<24;lit.classList.toggle('under',on&&k!=='bare');lit.classList.toggle('plated',on&&k==='bare')}
  // Landing: the plate dips, and the dish drops onto it layer by layer while it spins to a stop. Then it keeps turning slowly.
  const t=clip((now-since)/950),fall=(1-t)**3,pop=1-(1-clip(t*2.2))**3,dip=big?0:Math.sin(clip(t*2.4)*Math.PI)*.10
  spin+=Math.min(60,now-(last||now))*.00055;last=now;if(!big)apart=fall*2.1
  const grow=big?ease(clip(1.12-Math.abs(big.y-me.y)/230)):0,r=mixn(35*(1-dip),big?.r||35,grow),turn=-.62+spin+me.u*mixn(0,.09,grow)+(big?0:fall*3.4),size=mixn(1.16,1,grow)*(.72+.28*pop)
  kit.aim(cam(me.x,me.y,r/1.98,0,spinView(mixn(.90,.74,grow),0)))
  const bowl=['steaming_bowl','pot_of_food','custard'].includes(k),basket=['dumpling','cooking','bento_box'].includes(k)
  kit.cast({at:[.16,-.5,.22]},2.05,2.05,.5)
  if(!bowl&&!basket)kit.plate({turn},k!=='sushi',k==='bare'||apart>.8?[]:k==='sushi'?[[.16,-.6,1],[-.16,.56,1]]:[[0,0,1]],k==='sushi'?undefined:[1.32,1.32])
  if(k==='sushi'){const c=Math.cos(turn),s=Math.sin(turn);kit.otoro([[.16,-.6],[-.16,.56]].map(([a,b])=>({at:[(a*c+b*s)*size,.335*size+(big?0:fall*2.6),(b*c-a*s)*size],turn,size:.94*size,apart:apart*.5})))}
  else if(k!=='bare')kit.model(k,{at:[0,(bowl||basket?-.1:.03)+(big?0:fall*1.5),0],turn,size:size*(bowl?1.24:basket?1.18:1.1),apart:apart*1.2})
 }
 addEventListener('scroll',()=>{moved=performance.now();wake()},{passive:true});addEventListener('resize',()=>{if(kit&&canvas.isConnected)measure()})
 document.addEventListener('visibilitychange',wake);modal.addEventListener('close',wake)
 return {band,mount}
})()
