// Opening animation: a dark ceramic plate spins in, two pieces of otoro drop onto it, food drifts past, then the logo flies to the header.
// All of it is modelled in 3D. The marbling on the tuna is unwrapped from Ashen's own photo (otoro.webp).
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
const picture=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),out=k=>1-(1-k)**3,into=k=>k*k*k
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647

function scene(gl,icons,tuna){
 const prog=(v,f)=>{const p=gl.createProgram();for(const [k,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
 const quad='const vec2 q[6]=vec2[](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));'
 const view='uniform vec2 F;vec4 look(vec3 p){float d=6.-p.z;return vec4(p.xy*F,1.0513*d-1.0256,d);}'
 const common=`uniform vec3 L;in vec3 N,W;out vec4 o;
 float lit(vec3 n){return .5+.5*dot(n,L);}
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`
 const place='uniform mat3 R;uniform vec3 T,O;uniform float S,G;out vec3 N,W;'
 const fish=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 m;out vec2 c;void main(){N=R*n;W=R*(p*G+O)*S+T;c=m;gl_Position=look(W);}`,
 common+`uniform sampler2D M;uniform mat3 R;in vec2 c;
 float g(vec2 p){return dot(textureLod(M,p,1.2).rgb,vec3(.2,.6,.2));}
 void main(){
  vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);if(dot(n,v)<0.)n=-n;
  vec3 col=texture(M,c).rgb;col=mix(col,vec3(1.,.80,.78),.10);
  vec2 e=vec2(.004,.010);vec3 b=vec3(g(c-vec2(e.x,0))-g(c+vec2(e.x,0)),0.,g(c-vec2(0,e.y))-g(c+vec2(0,e.y)));
  vec3 w=normalize(n+R*b*1.7+(ns(c*vec2(90.,36.))-.5)*.16);
  vec3 r=reflect(-v,w);float sp=pow(max(dot(r,L),0.),46.)*.85+pow(max(dot(r,normalize(vec3(-.5,.8,.35))),0.),30.)*.4;
  float rim=pow(1.-max(dot(n,v),0.),3.);
  col=col*(.62+.52*lit(n))+vec3(1.,.42,.36)*rim*.10+sp*vec3(1.,.95,.92);
  o=vec4(min(col,1.),1);}`)
 const rice=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 g;layout(location=2)in vec3 u;layout(location=3)in vec3 t;out float ao;
 void main(){vec3 b=cross(u,t);vec3 q=t*p.x*.098+u*p.y*.060+b*p.z*.062;vec3 n=normalize(t*p.x*.6+u*p.y+b*p.z);N=R*n;W=R*((g+q)*G+O)*S+T;ao=(.55+.45*smoothstep(-.6,.6,p.y))*(.62+.38*smoothstep(-.34,.12,g.y));gl_Position=look(W);}`,
 common+`in float ao;void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);vec3 r=reflect(-v,n);float sp=pow(max(dot(r,L),0.),40.)*.75+pow(max(dot(r,normalize(vec3(-.4,.7,.6))),0.),60.)*.4;
 float rim=pow(1.-max(dot(n,v),0.),2.);
 vec3 col=mix(vec3(.66,.58,.50),vec3(.97,.94,.88),pow(lit(n),1.3))*ao+vec3(.95,.90,.82)*rim*.16;o=vec4(min(col+sp,1.),1);}`)
 const dish=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;out vec3 q;void main(){N=R*n;W=R*p*S+T;q=p;gl_Position=look(W);}`,
 common+`in vec3 q;uniform mat3 R;uniform vec4 A,B;
 float under(vec4 a){vec2 d=(q.xz-a.xy)/vec2(1.42,.62);return (1.-smoothstep(.45,1.25,length(d)))*a.w;}
 void main(){
  vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);if(dot(n,v)<0.)n=-n;
  float rad=length(q.xz),fine=ns(q.xz*118.),mid=ns(q.xz*43.+5.),big=ns(q.xz*3.+2.);
  float rim=smoothstep(1.80,1.93,rad);
  vec3 col=mix(vec3(.055,.042,.036),vec3(.25,.165,.10),smoothstep(.38,1.,fine*.55+mid*.35+big*.2));
  col=mix(col,vec3(.36,.25,.16),rim*.45*(.4+fine));
  vec3 w=normalize(n+R*vec3(fine-.5,0.,mid-.5)*.42);vec3 r=reflect(-v,w);
  float sp=pow(max(dot(r,L),0.),16.)*.55+pow(max(dot(r,normalize(vec3(-.6,.7,.4))),0.),22.)*.3;
  float shade=1.-.72*max(under(A),under(B));
  col=(col*(.55+.75*lit(n))+vec3(.95,.76,.56)*sp*(.3+.7*fine)*(.75+rim))*shade;
  o=vec4(min(col,1.),1);}`)
 // ---- Models
 const buf=(loc,data,step=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const n=loc[1];gl.enableVertexAttribArray(loc[0]);gl.vertexAttribPointer(loc[0],n,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(loc[0],step)}
 const index=list=>{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(list),gl.STATIC_DRAW);return list.length}
 const pw=(x,e)=>Math.sign(x)*Math.abs(x)**e,norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const grid=(A,B)=>{const l=[];for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*B+j,b=i*B+(j+1)%B;l.push(a,b,a+B,b,b+B,a+B)}return l}
 const fishVao=gl.createVertexArray();gl.bindVertexArray(fishVao)
 const A=120,B=64,pos=[],flat=[],nor=[],tri=grid(A,B)
 // Seen from above: a blunt back end, a nearly straight front edge, and a back edge that sweeps round to meet it in a point.
 for(let i=0;i<=A;i++)for(let j=0;j<B;j++){
  const u=i/A,q=j/B*Math.PI*2,x=-1.36+u*2.98,near=.50-.05*Math.sin(u*3.1)-.16*(1-Math.min(1,u/.12))**2,far=near-1.02*(1-Math.max(0,(u-.34)/.66)**2.1)*Math.min(1,.62+u*3.2)**1
  const mid=(near+far)/2,half=Math.max((near-far)/2,.0015),body=Math.min(1,(u/.045)**.5)*Math.min(1,.10+((1-u)/.22)**.6*.9)
  const zn=pw(Math.cos(q),.7),z=mid+half*zn,y=.125*body*pw(Math.sin(q),.8)
  const sag=x<0?.30*(-x/1.36)**2.6:.5*(x/1.62)**2.2
  pos.push([x+zn*.10*(1-u),y+.40-sag-.26*Math.abs(zn)**2.6*Math.min(1,half/.4)+.014*Math.sin(x*6+z*4),z]);flat.push(Math.min(.995,Math.max(.005,u)),.5+.485*zn);nor.push([0,0,0])
 }
 for(let i=0;i<tri.length;i+=3){const [a,b,c]=[tri[i],tri[i+1],tri[i+2]],n=cross(pos[b].map((v,k)=>v-pos[a][k]),pos[c].map((v,k)=>v-pos[a][k]));for(const o of [a,b,c])n.forEach((v,k)=>nor[o][k]+=v)}
 buf([0,3],pos.flat());buf([1,3],nor.flatMap(norm));buf([2,2],flat);const fishN=index(tri)
 const riceVao=gl.createVertexArray();gl.bindVertexArray(riceVao)
 const ball=[];for(let i=0;i<=8;i++)for(let j=0;j<10;j++){const f=(i/8-.5)*Math.PI,q=j/10*Math.PI*2;ball.push(Math.sin(f),Math.cos(f)*Math.cos(q),Math.cos(f)*Math.sin(q))}
 const G=[],U=[],D=[],GRAINS=640,SKIN=400
 for(let i=0;i<GRAINS;i++){
  const deep=i>=SKIN,y=1-2*((deep?i-SKIN:i)+.5)/(deep?GRAINS-SKIN:SKIN),r=Math.sqrt(1-y*y),a=i*2.39996,d=[r*Math.cos(a),y,r*Math.sin(a)],k=deep?(i%2?.84:.68):.93+rnd()*.08
  const gx=1.0*pw(d[0],.75)*k-.14,gz=.42*pw(d[2],.75)*k+.02,under=.21-(gx<0?.30*(-gx/1.36)**2.6:.5*(gx/1.62)**2.2)-.26*Math.min(1,Math.abs(gz)/.5)**2.6
  G.push(gx,Math.min(under,.29*pw(d[1],.62)*k-.02),gz)
  const n=norm([d[0]/1.06,d[1]/.42,d[2]/.5].map(v=>v+(rnd()-.5)*.5)),t=norm(cross(n,[rnd()-.5,rnd()-.5,rnd()-.5]));U.push(...n);D.push(...t)
 }
 buf([0,3],ball);buf([1,3],G,1);buf([2,3],U,1);buf([3,3],D,1);const ballN=index(grid(8,10)),plain=gl.createVertexArray()
 const dishVao=gl.createVertexArray();gl.bindVertexArray(dishVao)
 const line=[[0,0],[.5,.005],[1,.02],[1.35,.055],[1.6,.13],[1.78,.225],[1.87,.29],[1.925,.325],[1.965,.325],[1.985,.295],[1.965,.25],[1.86,.16],[1.6,.0],[1.3,-.08],[1.15,-.13],[0,-.13]],P=[],Q=[],K=96
 line.forEach(([r,y],i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],n=norm([-(b[1]-a[1]),b[0]-a[0],0]);for(let j=0;j<K;j++){const g=j/K*Math.PI*2,w=1+.008*Math.sin(g*3+1)+.006*Math.sin(g*5);P.push(r*w*Math.cos(g),y,r*w*Math.sin(g));Q.push(n[0]*Math.cos(g),n[1],n[0]*Math.sin(g))}})
 buf([0,3],P);buf([1,3],Q);const dishN=index(grid(line.length-1,K))
 const food=prog(quad+view+`uniform vec4 P;uniform vec3 A;uniform float C;out vec2 uv;
 void main(){vec2 c=q[gl_VertexID];uv=(vec2(c.x,-c.y)*.5+.5+vec2(mod(C,4.),floor(C/4.)))*vec2(.25,.5);
 vec2 r=vec2(c.x*cos(A.z)-c.y*sin(A.z),c.x*sin(A.z)+c.y*cos(A.z))*P.w;gl_Position=look(P.xyz+vec3(r.x*cos(A.y),r.y*cos(A.x),r.x*sin(A.y)+r.y*sin(A.x)));gl_Position.z=min(gl_Position.z,gl_Position.w*.999);}`,
 `uniform sampler2D M;uniform float B,O;in vec2 uv;out vec4 o;void main(){o=textureLod(M,uv,B)*O;}`)
 const shade=prog(quad+view+`uniform vec3 T;uniform vec2 S;out vec2 c;void main(){c=q[gl_VertexID];gl_Position=look(vec3(c*S,0)+T);gl_Position.z=gl_Position.w*.9995;}`,
 `uniform float O;in vec2 c;out vec4 o;void main(){float a=pow(max(1.-length(c),0.),1.7)*O;o=vec4(vec3(.03,.03,.35)*a,a);}`)
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x}
 const skin=tex(1024,512,g=>g.drawImage(tuna,0,0,1024,512))
 const atlas=tex(1024,512,g=>icons.forEach((im,i)=>g.drawImage(im,i%4*256+44,(i>>2)*256+44,168,168)))
 // Food sits in rings around the slice, so nothing covers the middle.
 const bits=[...Array(18)].map((_,i)=>({a:i*2.4+rnd()*.5,r:.75+rnd()*.85,z:-7+i/17*9.5,s:.3+rnd()*.14,c:i%8,w:(rnd()-.5)*2.4,p:rnd()*6})).sort((a,b)=>a.z-b.z)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 return t=>{
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const f=2.41,F=[f*h/w,f],halfW=6/F[0],size=Math.min(halfW*.455,.72)
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const enter=out(clamp(t/1.35)),go=into(clamp((t-LAND)/.74)),float=Math.sin(t*2.2)*.03
  const ry=-6.4*(1-enter)-.66+t*.11+go*.9,rx=.86-.75*(1-enter)-go*.12,rz=0
  const T=[(1-enter)*1.1,(size>.6?.66:.46)+float+(1-enter)*.9+go*.3,-9*(1-enter)+go*4.4]
  const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz)
  const R=[cy*cz,cx*sz+sx*sy*cz,sx*sz-cx*sy*cz,-cy*sz,cx*cz-sx*sy*sz,sx*cz+cx*sy*sz,sy,-sx*cy,cx*cy]
  const drawFood=near=>{
   gl.useProgram(food.p);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform2fv(food.u.F,F);gl.depthMask(false)
   for(const b of bits){
    const z=b.z+t*1.15+go*7;if((z>0)!==near||z>5.2)continue
    const spread=b.r*Math.max(halfW*1.02,1.25)*(1+go*.5),x=Math.cos(b.a+t*.16)*spread,y=.25+Math.sin(b.a+t*.16)*Math.max(spread*1.35,1.9)*(halfW>2?.75:1)
    gl.uniform4f(food.u.P,x,y,z,b.s*(halfW<2?.85:1.15));gl.uniform3f(food.u.A,Math.sin(t*1.3+b.p)*.6,Math.sin(t*1.1+b.p*2)*.7,b.p+t*b.w);gl.uniform1f(food.u.C,b.c)
    gl.uniform1f(food.u.B,clamp(Math.abs(z-.2)*.75-.7,0,4.4));gl.uniform1f(food.u.O,clamp((z+7.5)/3)*clamp((5-z)/1.4)*clamp(t*3))
    gl.drawArrays(gl.TRIANGLES,0,6)
   }}
  gl.bindVertexArray(plain);gl.disable(gl.DEPTH_TEST);drawFood(false)
  gl.useProgram(shade.p);gl.uniform2fv(shade.u.F,F);gl.uniform3f(shade.u.T,T[0]*.4,T[1]-size*1.62-float*2,0);gl.uniform2f(shade.u.S,size*2.25,.42*size);gl.uniform1f(shade.u.O,.3*enter**4*(1-clamp(go*3)));gl.drawArrays(gl.TRIANGLES,0,6)
  const fade=1-clamp((t-LAND-.42)/.26)
  canvas.style.opacity=fade
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
  const L=norm([.42+Math.sin(t*1.1)*.25,.78,.36])
  // Each piece falls onto the plate and gives one small bounce.
  const drop=at=>{const k=(t-at)/.34;return k<0?null:k<1?5*(1-k*k):.13*Math.abs(Math.sin(Math.min(1,(k-1)/.62)*Math.PI))}
  const pieces=[[.16,-.60,drop(.72)],[-.16,.56,drop(.94)]]
  const start=(o,vao)=>{gl.useProgram(o.p);gl.bindVertexArray(vao);gl.uniform2fv(o.u.F,F);gl.uniformMatrix3fv(o.u.R,false,R);gl.uniform3fv(o.u.T,T);gl.uniform1f(o.u.S,size);gl.uniform3fv(o.u.L,L)}
  start(dish,dishVao);pieces.forEach(([x,z,y],i)=>gl.uniform4f(dish.u[i?'B':'A'],x,z,0,y===null?0:clamp(1-y/1.6)))
  gl.drawElements(gl.TRIANGLES,dishN,gl.UNSIGNED_SHORT,0)
  gl.bindTexture(gl.TEXTURE_2D,skin)
  for(const [o,vao] of [[rice,riceVao],[fish,fishVao]]){
   start(o,vao);gl.uniform1f(o.u.G,.94)
   for(const [x,z,y] of pieces){
    if(y===null)continue
    gl.uniform3f(o.u.O,x,.335+y,z)
    if(o===rice)gl.drawElementsInstanced(gl.TRIANGLES,ballN,gl.UNSIGNED_SHORT,0,GRAINS);else gl.drawElements(gl.TRIANGLES,fishN,gl.UNSIGNED_SHORT,0)
   }
  }
  gl.bindVertexArray(plain)
  gl.disable(gl.DEPTH_TEST);drawFood(true)
 }
}
const wait=ms=>new Promise((_,no)=>setTimeout(()=>no(Error('slow connection')),ms))
Promise.race([Promise.all([picture('otoro.webp'),...['hamburger','pizza','croissant','taco','dumpling','steaming_bowl','doughnut','hot_pepper'].map(n=>picture(`food/${n}.webp`))]),wait(4000)]).then(([tuna,...icons])=>{
 if(over||leaving){if(!over)setTimeout(close,650);return}
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('no webgl')
 const draw=scene(gl,icons,tuna),began=performance.now()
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
