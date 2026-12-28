// Opening animation: a dark ceramic plate spins in, two pieces of otoro drop onto it, then the logo flies to the header.
(()=>{
const box=document.getElementById('intro'),root=document.documentElement
if(!box)return
let over=false
const close=()=>{if(over)return;over=true;root.classList.remove('intro');box.remove()}
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!['','#','#guide'].includes(location.hash)){close();return}
root.classList.add('intro')
const LAND=2.55,END=3.35
const canvas=box.querySelector('canvas'),word=box.querySelector('.logo')
word.innerHTML=[...word.textContent].map((c,i)=>`<b style="--i:${i}" class="${i>4?'it':''}">${c}</b>`).join('')
let t=0,last=0,leaving=false
const leave=()=>{if(!leaving){leaving=true;t=Math.max(t,LAND);flyLogo()}}
box.addEventListener('pointerdown',leave);addEventListener('keydown',leave,{once:true})
function flyLogo(){
 const to=document.querySelector('header .logo'),a=word.getBoundingClientRect(),b=to?.getBoundingClientRect()
 box.classList.add('leaving')
 if(b?.width&&b.top>=0)word.animate([{transform:'none'},{transform:`translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width})`}],{duration:620,easing:'cubic-bezier(.6,0,.15,1)',fill:'forwards'})
 else word.animate({opacity:0},{duration:300,fill:'forwards'})
 setTimeout(()=>root.classList.remove('intro'),330)
}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),out=k=>1-(1-k)**3,into=k=>k*k*k
function scene(gl,tuna){
 const kit=Kitchen(gl,tuna)
 return t=>{
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const f=2.41,F=[f*h/w,f],size=Math.min(6/F[0]*.455,.72)
  const enter=out(clamp(t/1.35)),go=into(clamp((t-LAND)/.74)),float=Math.sin(t*2.2)*.03
  const T=[(1-enter)*1.1,(size>.6?.66:.46)+float+(1-enter)*.9+go*.3,-9*(1-enter)+go*4.4]
  kit.begin({F,T,S:size,R:spinView(.86-.75*(1-enter)-go*.12,-6.4*(1-enter)-.66+t*.11+go*.9),L:[.42+Math.sin(t*1.1)*.25,.78,.36]},w,h)
  kit.floor([T[0]*.4,T[1]-size*1.62-float*2,0],[size*2.25,.42*size],.3*enter**4*(1-clamp(go*3)))
  canvas.style.opacity=1-clamp((t-LAND-.42)/.26)
  // Each piece falls onto the plate and gives one small bounce.
  const drop=at=>{const k=(t-at)/.34;return k<0?null:k<1?5*(1-k*k):.13*Math.abs(Math.sin(Math.min(1,(k-1)/.62)*Math.PI))}
  const pieces=[[.16,-.60,drop(.72)],[-.16,.56,drop(.94)]]
  kit.plate({},false,pieces.map(([x,z,y])=>[x,z,y===null?0:clamp(1-y/1.6)]))
  kit.otoro(pieces.filter(p=>p[2]!==null).map(([x,z,y])=>({at:[x,.335+y,z],size:.94})))
 }
}
const wait=ms=>new Promise((_,no)=>setTimeout(()=>no(Error('slow connection')),ms))
Promise.race([loadPicture('otoro.webp'),wait(4000)]).then(tuna=>{
 if(over||leaving){if(!over)setTimeout(close,650);return}
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('no webgl')
 const draw=scene(gl,tuna),began=performance.now()
 box.classList.add('on')
 const tick=now=>{
  if(over)return
  t+=Math.min(leaving?.2:.05,last?(now-last)/1000:0);last=now
  // A phone that can't keep up shouldn't be held here.
  if(now-began>5000)leave()
  if(t>=LAND)leave()
  if(t>=END||now-began>6500){gl.getExtension('WEBGL_lose_context')?.loseContext();close();return}
  draw(t);requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}).catch(e=>{console.warn('Intro skipped:',e.message);if(!over){leave();setTimeout(close,650)}})
})()
