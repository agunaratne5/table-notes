// The sushi train: a stretch of the front page where scrolling runs the belt. Each plate carries the best rated place for that dish,
// arrives in pieces, and puts itself together as it reaches you.
const COURSES=['sushi','hamburger','steaming_bowl','pizza','dumpling','doughnut']
const Train=(()=>{
 let canvas,kit,gl,loading,stops=[],raf=0,seen=false,began=0,watch,failed=false
 const GAP=4.6,smooth=k=>k*k*(3-2*k),clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const bend=z=>z<0?.052*z*z:-.05*z*z,lean=z=>z<0?-.104*z:.10*z
 const best=()=>COURSES.map(k=>{const r=live().filter(r=>placeIcon(r)===k&&!/permanently closed/i.test(r.tip||'')).sort((a,b)=>rating(b)-rating(a))[0];return r&&{k,r}}).filter(Boolean)
 function html(){
  if(calm()||failed||!window.WebGL2RenderingContext)return ''
  stops=best();if(stops.length<3)return ''
  return `<section class="train" style="--n:${stops.length}" aria-label="Best rated by dish"><div class="stage"><div class="names">${stops.map(({r},i)=>`<button data-i="${i}" onclick="details('${r.id}')" ${i?'tabindex="-1"':''}><b>${esc(shortName(r))}</b><span>${esc(r.dish||r.type)}<br>${esc(r.sub)}</span>${rating(r)?`<em>${rating(r)===10?10:rating(r).toFixed(1)}</em>`:''}</button>`).join('')}</div></div></section>`
 }
 async function boot(){
  if(kit||failed)return
  return loading??=(async()=>{
   try{
    const tuna=await loadPicture('otoro.webp');canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true')
    gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('no webgl')
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();kit=null;loading=null;canvas.remove()})
    kit=Kitchen(gl,tuna)
    // Model one dish at a time so the page never locks up.
    for(const k of ['slat',...COURSES]){kit.warm(k);await new Promise(r=>setTimeout(r,30))}
    attach()
   }catch(e){console.warn('Train skipped:',e.message);failed=true;$('.train')?.remove();reveal()}
  })()
 }
 function attach(){const s=$('.train .stage');if(s&&canvas&&canvas.parentNode!==s)s.append(canvas);wake()}
 function mount(){
  watch?.disconnect();cancelAnimationFrame(raf);raf=0;seen=false
  const el=$('.train');if(!el)return
  watch=new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){boot();wake()}},{rootMargin:'60% 0px'});watch.observe(el);attach()
 }
 function wake(){if(seen&&kit&&!raf&&canvas.isConnected)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;const el=$('.train');if(!seen||!kit||!el||document.hidden)return
  began||=now;draw(el,(now-began)/1000);raf=requestAnimationFrame(frame)
 }
 function draw(el,t){
  const box=el.getBoundingClientRect(),stage=canvas.parentNode,W=stage.clientWidth,H=stage.clientHeight
  if(box.top>H*1.1||box.bottom<0)return
  // -1 to n: which plate is in front of you, with a pause at each.
  const run=clip((-box.top+H*.45)/(box.height-H+H*.45)),raw=run*(stops.length-.15)-.75,whole=Math.floor(raw),bit=raw-whole,f=whole+bit+(smooth(bit)-bit)*.75
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(W*dpr),h=Math.round(H*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const F=[2.41*h/w,2.41],S=Math.min(6/F[0]*.50,.74)
  kit.begin({F,S,T:[S>.7?.45:.02,-.62,0],R:spinView(.50,0),L:[.45+Math.sin(t*.5)*.12,.80,.34]},w,h)
  const step=.56,shift=(f*GAP)%step,near=S>.7?3.6:5.4
  for(let z=-15;z<near;z+=step){const q=z-(z%step)+shift;kit.model('slat',{at:[bend(q),-.16,q],turn:lean(q)})}
  stops.forEach(({k},i)=>{
   const z=(f-i)*GAP;if(z<-14.5||z>near+1)return
   const x=bend(z),bare=k==='dumpling'||k==='steaming_bowl',apart=smooth(clip((-z-.9)/4.6)),turn=(k==='sushi'?-.62:-.35)+(f-i)*(k==='sushi'?.35:.9)+Math.sin(t*.7+i)*.06,at=[x,0,z],g=.92
   kit.cast({at:[x+.12,-.10,z+.10]},bare?1.62:1.9,bare?1.62:1.9,.5)
   if(k==='sushi'){
    const c=Math.cos(turn),s=Math.sin(turn),put=(a,b)=>[x+(a*c+b*s)*g,.335*g,z+(b*c-a*s)*g]
    kit.plate({at,turn,size:g},false,[[.16,-.60,1-apart],[-.16,.56,1-apart]])
    kit.otoro([[.16,-.6],[-.16,.56]].map(([a,b])=>({at:put(a,b),turn,size:.94*g,apart})))
   }else{
    if(!bare)kit.plate({at,turn,size:g},true,[[0,0,1]],[1.32,1.32])
    kit.model(k,{at:[x,bare?-.10:.03,z],turn,size:g*(bare?1.02:1),apart:apart*1.15})
   }
  })
  // The names sit behind the food and slide with the belt.
  for(const b of stage.querySelectorAll('.names button')){
   const i=+b.dataset.i,d=f-i,on=Math.abs(d)<.5,show=clip((.5-Math.abs(d))*8)
   b.style.opacity=show;b.style.transform=`translate3d(${(d*-46).toFixed(1)}px,0,0)`;b.style.visibility=show?'':'hidden';b.tabIndex=on?0:-1
  }
 }
 document.addEventListener('visibilitychange',wake)
 return {html,mount}
})()
const trainSection=()=>Train.html(),mountTrain=()=>Train.mount()
