// The 3D kitchen: every dish on the site is modelled here from maths, apart from the tuna, whose marbling is unwrapped from Ashen's own photo.
// Used by the opening (intro.js) and the belt (belt.js).
function Kitchen(gl,tuna){
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const prog=(v,f)=>{const p=gl.createProgram();for(const [k,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
 const quad='const vec2 q[6]=vec2[](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));'
 const view='uniform vec2 F;vec4 look(vec3 p){float d=6.-p.z;return vec4(p.xy*F,1.0513*d-1.0256,d);}'
 const common=`uniform vec3 L;in vec3 N,W;out vec4 o;
 float lit(vec3 n){return .5+.5*dot(n,L);}
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`
 const place='uniform mat3 R;uniform vec3 T,O;uniform vec2 Y;uniform float S,G,X;out vec3 N,W;vec3 tw(vec3 p){return vec3(p.x*Y.x+p.z*Y.y,p.y,p.z*Y.x-p.x*Y.y);}vec3 put(vec3 p){return R*(tw(p*G)+O)*S+T;}'
 const fish=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 m;out vec2 c;void main(){vec3 p2;N=R*tw(n);p2=p+vec3(0,X*1.5,0);W=put(p2);c=m;gl_Position=look(W);}`,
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
 void main(){vec3 b=cross(u,t);vec3 q=t*p.x*.098+u*p.y*.060+b*p.z*.062;vec3 n=normalize(t*p.x*.6+u*p.y+b*p.z);N=R*tw(n);float k=fract(sin(dot(g.xz,vec2(91.7,37.3)))*4371.5);vec3 away=normalize(g+vec3(.01,.02,0))*(1.+k*2.2)*X*1.1;W=put(g+q+away+vec3(0,X*k*.9,0));ao=(.55+.45*smoothstep(-.6,.6,p.y))*(.62+.38*smoothstep(-.34,.12,g.y));gl_Position=look(W);}`,
 common+`in float ao;void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);vec3 r=reflect(-v,n);float sp=pow(max(dot(r,L),0.),40.)*.75+pow(max(dot(r,normalize(vec3(-.4,.7,.6))),0.),60.)*.4;
 float rim=pow(1.-max(dot(n,v),0.),2.);
 vec3 col=mix(vec3(.66,.58,.50),vec3(.97,.94,.88),pow(lit(n),1.3))*ao+vec3(.95,.90,.82)*rim*.16;o=vec4(min(col+sp,1.),1);}`)
 const dish=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;out vec3 q;void main(){N=R*tw(n);W=put(p);q=p;gl_Position=look(W);}`,
 common+`in vec3 q;uniform mat3 R;uniform vec4 A,B;uniform vec2 K;uniform float C;
 float under(vec4 a){vec2 d=(q.xz-a.xy)/K;return (1.-smoothstep(.45,1.25,length(d)))*a.w;}
 void main(){
  vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);if(dot(n,v)<0.)n=-n;
  float rad=length(q.xz),fine=ns(q.xz*118.),mid=ns(q.xz*43.+5.),big=ns(q.xz*3.+2.);
  float rim=smoothstep(1.80,1.93,rad);
  vec3 col=mix(vec3(.055,.042,.036),vec3(.25,.165,.10),smoothstep(.38,1.,fine*.55+mid*.35+big*.2));
  col=mix(col,vec3(.36,.25,.16),rim*.45*(.4+fine));
  vec3 w=normalize(n+R*vec3(fine-.5,0.,mid-.5)*.42);vec3 r=reflect(-v,w);
  float sp=pow(max(dot(r,L),0.),16.)*.55+pow(max(dot(r,normalize(vec3(-.6,.7,.4))),0.),22.)*.3;
  if(C>.5){
   float ring=smoothstep(1.79,1.80,rad)-smoothstep(1.855,1.865,rad),lip=smoothstep(1.915,1.93,rad),a=atan(q.z,q.x);
   vec2 g=vec2(fract(a*7.0028)-.5,(rad-1.66)*7.);float petal=1.-smoothstep(.30,.36,length(g*vec2(1.,1.2)));petal*=smoothstep(.12,.18,length(g*vec2(1.,1.2)));
   col=mix(vec3(.93,.935,.945),vec3(.063,.063,.73),clamp(ring+lip+petal,0.,1.));
   r=reflect(-v,n);sp=pow(max(dot(r,L),0.),60.)*.9+pow(max(dot(r,normalize(vec3(-.6,.7,.4))),0.),30.)*.2;fine=1.;
   o=vec4(min((col*(.66+.42*lit(n))+sp*.55)*(1.-.45*max(under(A),under(B))),1.),1);return;
  }
  float shade=1.-.72*max(under(A),under(B));
  col=(col*(.55+.75*lit(n))+vec3(.95,.76,.56)*sp*(.3+.7*fine)*(.75+rim))*shade;
  o=vec4(min(col,1.),1);}`)
 const solid=prog(view+place+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;layout(location=3)in vec2 e;out vec4 k;out vec3 q;out float ru;void main(){N=R*tw(n);W=put(p+vec3(0,e.x*X,0));k=c;q=p;ru=e.y;gl_Position=look(W);}`,
 common+`in vec4 k;in vec3 q;in float ru;void main(){
  vec3 n=normalize(N),v=normalize(vec3(0,0,6)-W);if(dot(n,v)<0.)n=-n;
  float a=ns(q.xz*17.+q.y*13.),b=ns(q.zx*53.+q.y*41.);vec3 w=normalize(n+vec3(a-.5,b-.5,a*b-.25)*ru*.55);
  vec3 r=reflect(-v,w);float sp=(pow(max(dot(r,L),0.),42.)*.8+pow(max(dot(r,normalize(vec3(-.5,.75,.45))),0.),26.)*.28)*k.a;
  float rim=pow(1.-max(dot(n,v),0.),3.);
  vec3 col=k.rgb*(1.+ru*(a*.7+b*.5-.6))*(.58+.56*lit(w))*(.80+.20*smoothstep(0.,.3,q.y))+k.rgb*rim*.18+sp;
  o=vec4(min(col,1.),1);}`)
 // ---- Models
 const buf=(loc,data,step=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const n=loc[1];gl.enableVertexAttribArray(loc[0]);gl.vertexAttribPointer(loc[0],n,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(loc[0],step)}
 const index=list=>{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(list),gl.STATIC_DRAW);return list.length}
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
 const shade=prog(quad+view+`uniform vec3 T;uniform vec2 S;out vec2 c;void main(){c=q[gl_VertexID];gl_Position=look(vec3(c*S,0)+T);gl_Position.z=gl_Position.w*.9995;}`,
 `uniform float O;in vec2 c;out vec4 o;void main(){float a=pow(max(1.-length(c),0.),1.7)*O;o=vec4(vec3(.03,.03,.35)*a,a);}`)
 const cast=prog(quad+view+place+`uniform vec2 Z;out vec2 c;void main(){c=q[gl_VertexID];N=vec3(0);W=put(vec3(c.x*Z.x,0.,c.y*Z.y));gl_Position=look(W);}`,`uniform float A;in vec2 c;out vec4 o;void main(){float a=smoothstep(1.,.55,length(c))*A;o=vec4(vec3(.01,.01,.16)*a,a);}`)
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x}
 const skin=tex(1024,512,g=>g.drawImage(tuna,0,0,1024,512))

 // ---- A small modeller: bend sheets into shapes, colour them, and note how far each layer floats up when the dish comes apart.
 const wob=(x,y,z=0)=>(Math.sin(x*5.1+z*2.3)+Math.sin(y*6.7+x*2.9)+Math.sin(z*7.3+y*3.1+1.7))/3
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*clamp(k))
 function build(make){
  const P=[],N=[],C=[],E=[],I=[]
  const sheet=(f,A,B,wrap,colour,lift=0,rough=0,gloss=.2)=>{
   const base=P.length,pts=[],W=wrap?B:B+1
   for(let i=0;i<=A;i++)for(let j=0;j<W;j++){const p=f(i/A,j/B);pts.push(p);const c=typeof colour==='function'?colour(p,i/A,j/B):colour;P.push(p);N.push([0,0,0]);C.push(c[0],c[1],c[2],c[3]??gloss);E.push(lift,rough)}
   for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*W+j,b=i*W+(wrap?(j+1)%B:j+1);for(const [x,y,z] of [[a,b,a+W],[b,b+W,a+W]]){
    const n=cross(pts[y].map((v,k)=>v-pts[x][k]),pts[z].map((v,k)=>v-pts[x][k]));for(const o of [x,y,z])n.forEach((v,k)=>N[base+o][k]+=v);I.push(base+x,base+y,base+z)}}
  }
  const turn=(r,y,K=56,...rest)=>sheet((u,v)=>{const a=v*Math.PI*2;return [r(u,a)*Math.cos(a),y(u,a),r(u,a)*Math.sin(a)]},rest[0],K,true,...rest.slice(1))
  const blob=(o,[a,b,c],colour,lift,rough,gloss,X=[1,0,0],Y=[0,1,0],A=7,B=10)=>{const Z=cross(X,Y);sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*Math.PI*2,x=a*Math.sin(f),y=b*Math.cos(f)*Math.cos(q),z=c*Math.cos(f)*Math.sin(q);return o.map((w,k)=>w+X[k]*x+Y[k]*y+Z[k]*z)},A,B,true,colour,lift,rough,gloss)}
  const tube=(f,r,colour,lift,rough,gloss,A=22,B=6)=>sheet((u,v)=>{const p=f(u),t=norm(f(Math.min(1,u+.01)).map((x,k)=>x-f(Math.max(0,u-.01))[k])),n=norm(cross(t,[.01,1,.02])),b=cross(n,t),a=v*Math.PI*2;const q=typeof r==='function'?r(u):r;return p.map((x,k)=>x+q*(n[k]*Math.cos(a)+b[k]*Math.sin(a)))},A,B,true,colour,lift,rough,gloss)
  make({sheet,turn,blob,tube})
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);buf([0,3],P.flat());buf([1,3],N.flatMap(norm));buf([2,4],C);buf([3,2],E);return {vao,n:index(I)}
 }
 const TAU=Math.PI*2,side=e=>u=>Math.max(0,Math.cos((u-.5)*Math.PI))**e
 const recipes={
  hamburger({sheet,turn,blob}){
   const r=side(.36)
   turn(u=>.97*r(u),u=>.14+.14*pw(Math.sin((u-.5)*Math.PI),.6),56,14,p=>mix([.90,.68,.40],[.74,.43,.18],1-p[1]/.28),0,.25,.12)
   sheet((u,v)=>{const a=v*TAU,q=.72+u*.42+.03*Math.sin(a*7);return [q*Math.cos(a),.33+u*u*(.085*Math.sin(a*11)+.05*Math.sin(a*19+1))-.05*u,q*Math.sin(a)]},7,170,true,(p,u)=>mix([.70,.83,.38],[.30,.56,.13],u),.35,.25,.35)
   turn((u,a)=>(.97+.014*Math.sin(a*9)+.008*Math.sin(a*23))*side(.3)(u),u=>.47+.12*pw(Math.sin((u-.5)*Math.PI),.6),70,14,[.27,.135,.075],.7,1.1,.4)
   sheet((u,v)=>{const x=(u*2-1)*.96,z=(v*2-1)*.96,d=Math.max(0,Math.hypot(x,z)-1.03);return [x*(1-d*.16),.625-d*.95-d*d*.3,z*(1-d*.16)]},22,22,false,[1,.69,.14],1.05,.05,.55)
   for(const [x,z] of [[-.38,-.3],[.42,-.16],[-.04,.42]])turnAt(blob,[x,.655,z],[.47,.05,.47],[.86,.17,.10],1.4)
   turn(u=>1.0*side(.5)(u),u=>{const q=Math.sin((u-.5)*Math.PI);return .74+(q>0?.56*q**.9:.07*q)},64,24,p=>mix([.90,.63,.33],[.66,.32,.10],(p[1]-.72)/.42),2,.12,.55)
   for(let i=0;i<64;i++){const a=i*2.39996,k=.16+.62*Math.sqrt(i/64),q=Math.PI/2*k,c=Math.cos(q)**.9,rr=Math.sin(q)**1*1.0*.93,n=norm([Math.cos(a)*Math.sin(q)*.75,Math.cos(q),Math.sin(a)*Math.sin(q)*.75]);blob([rr*Math.cos(a),.755+.56*Math.sqrt(Math.max(0,1-(rr/1.0)**4))**.95,rr*Math.sin(a)],[.052,.02,.033],[.98,.91,.74],2,0,.4,norm(cross(n,[rnd()-.5,rnd()-.5,rnd()-.5])),n,5,7)}
  },
  doughnut({sheet,turn,blob}){
   const ring=(a,q,r)=>[(.80+r*Math.cos(q))*Math.cos(a),.38+r*.88*Math.sin(q),(.80+r*Math.cos(q))*Math.sin(a)]
   sheet((u,v)=>ring(v*TAU,u*TAU,.44+.008*wob(v*9,u*7)),30,72,true,(p,u)=>mix([.93,.76,.47],[.76,.45,.17],Math.abs(Math.sin(u*TAU))*1.5),0,.35,.15)
   sheet((u,v)=>{const a=v*TAU,lo=-.02+.17*Math.sin(a*6+1)+.09*Math.sin(a*11),hi=Math.PI+.05-.16*Math.sin(a*5)-.06*Math.sin(a*9),k=u;return ring(a,lo+(hi-lo)*k,.44+.05*Math.min(1,Math.sin(k*Math.PI)*4)**.6-.012)},26,140,true,[.95,.52,.62],.9,.03,1)
   const dye=[[.10,.12,.78],[1,.98,.95],[1,.80,.20],[.85,.16,.14],[.30,.62,.36]]
   for(let i=0;i<92;i++){const a=i*2.39996,q=Math.PI/2+(rnd()-.5)*1.9,n=norm([Math.cos(q)*Math.cos(a),Math.sin(q),Math.cos(q)*Math.sin(a)]);blob(ring(a,q,.492),[.062,.019,.019],dye[i%5],1.35,0,.5,norm(cross(n,[rnd()-.5,rnd()-.5,rnd()-.5])),n,5,6)}
  },
  pizza({sheet,turn,blob}){
   turn((u,a)=>u*1.52*(1+.012*Math.sin(a*5)+.008*Math.sin(a*11)),(u,a)=>{const k=clamp((u-.83)/.17);return .05+.012*wob(u*4,a*2)+.19*Math.sin(k*Math.PI)**.7*(1+.28*wob(a*3,k*2))},110,46,(p,u)=>{
    const a=Math.atan2(p[2],p[0]),n=wob(p[0]*2.3,p[2]*2.1,1),m=wob(p[0]*6,p[2]*6.4,3)
    if(u<.82)return [...mix([.98,.84,.50],[.90,.50,.16],.5+n*.9+m*.35),.55]
    if(u<.865)return [.74,.17,.06,.5]
    return [...mix([.88,.62,.31],[.24,.12,.06],wob(a*4,u*9,2)*1.5-.35),.1]},0,.3,.3)
   for(let i=0;i<9;i++)blobFlat(blob,i*2.39996,.95*Math.sqrt((i+.3)/9),.10,[.13+.07*rnd(),.035,.11+.06*rnd()],[.99,.95,.86],.45,.6)
   for(let i=0;i<12;i++){const a=i*2.39996+.6,q=1.06*Math.sqrt((i+.35)/12),x=q*Math.cos(a),z=q*Math.sin(a),t=rnd()*6;sheet((u,v)=>{const g=v*TAU;return [x+.205*u*Math.cos(g),.115+.05*u**3+.008*Math.sin(g*3+t)*u,z+.205*u*Math.sin(g)]},6,22,true,(p,u)=>mix([.80,.21,.11],[.48,.07,.04],(u-.55)*2),.95,.22,.8)}
   for(let i=0;i<7;i++){const a=i*2.39996+2,q=1.0*Math.sqrt((i+.5)/7),x=q*Math.cos(a),z=q*Math.sin(a),t=rnd()*6;sheet((u,v)=>{const l=(u*2-1)*.19,w=(v*2-1)*.095*Math.sqrt(Math.max(0,1-(u*2-1)**2)),h=.17+.05*Math.abs(v*2-1)-.03*(u*2-1)**2;return [x+l*Math.cos(t)-w*Math.sin(t),h,z+l*Math.sin(t)+w*Math.cos(t)]},10,6,false,[.16,.42,.12],1.5,.12,.45)}
  },
  dumpling({sheet,turn,blob}){
   const wall=[[1.50,0],[1.56,.02],[1.56,.56],[1.53,.60],[1.44,.60],[1.41,.56],[1.41,.10]],at=(u,k)=>{const f=u*(wall.length-1),i=Math.min(wall.length-2,Math.floor(f));return wall[i][k]+(wall[i+1][k]-wall[i][k])*(f-i)}
   turn(u=>at(u,0),u=>at(u,1),90,36,(p)=>{const b=p[1]>.18&&p[1]<.23||p[1]>.40&&p[1]<.45;return b?[.55,.34,.14]:[.84,.64,.36]},0,.28,.2)
   turn(u=>u*1.42,()=>.10,60,10,p=>Math.abs(((p[0]*5.5)%1+1)%1-.5)<.1?[.50,.32,.15]:[.80,.62,.36],0,.2,.1)
   for(let d=0;d<5;d++){const a=d/5*TAU+.3,ox=.83*Math.cos(a),oz=.83*Math.sin(a),lift=.7+d*.25
    sheet((u,v)=>{const q=v*TAU,f=u,body=f<.62?.30+.19*Math.sin(clamp(f/.62)*Math.PI*.62+.25):0,r=f<.62?body:f<.9?.455-(f-.62)/.28*.39:.065+.02*Math.sin((f-.9)*31),pl=.045*clamp((f-.35)*3)*clamp((.93-f)*8)*Math.sin(q*16+f*7),y=.12+(f<.62?.40*Math.sin(f/.62*Math.PI/2)**1.25:.40+.17*Math.sin(clamp((f-.62)/.38)*Math.PI/2));return [ox+(r+pl)*Math.cos(q),y,oz+(r+pl)*Math.sin(q)]},34,96,true,(p,u)=>mix([.80,.72,.60],[.86,.81,.73],u*1.2),lift,.08,.3)}
  },
  steaming_bowl({sheet,turn,blob,tube}){
   const line=[[0,0],[.55,0],[.58,.10],[.86,.24],[1.16,.52],[1.36,.86],[1.40,.90],[1.35,.91],[1.24,.70]],at=(u,k)=>{const f=u*(line.length-1),i=Math.min(line.length-2,Math.floor(f));return line[i][k]+(line[i+1][k]-line[i][k])*(f-i)}
   turn(u=>at(u,0),u=>at(u,1),90,64,p=>p[1]>.60&&p[1]<.68||p[1]>.72&&p[1]<.745||p[1]>.895?[.063,.063,.73,.9]:[.95,.95,.96,.9],0,0,.9)
   turn(u=>u*1.27,(u,a)=>.715+.006*wob(u*5,a),70,20,p=>{const n=wob(p[0]*7,p[2]*7,2);return n>.42?[.95,.68,.28,1]:mix([.80,.46,.15],[.66,.33,.10],.5+n).concat(1)},0,.02,1)
   for(let i=0;i<34;i++){const a=.5+(i%5-2)*.17+rnd()*.1,o=(i/34-.5)*1.5,ph=rnd()*6,len=Math.sqrt(Math.max(.05,1.05-o*o))*.95;tube(u=>{const s=(u*2-1)*len,w=o+.05*Math.sin(s*7+ph);return [s*Math.cos(a)-w*Math.sin(a),.725+.075*Math.sqrt(Math.max(0,1-(u*2-1)**2))+.025*Math.sin(s*5+ph),s*Math.sin(a)+w*Math.cos(a)]},.034,[.97,.82,.47],.35+(i%4)*.12,.02,.6)}
   for(const [x,z,t] of [[.62,.52,.5],[.26,.80,.9]]){const c=Math.cos(t),s=Math.sin(t),X=[c,0,s];blob([x,.80,z],[.29,.13,.22],[.98,.96,.92],1.1,0,.6,X,[0,1,0],10,18);blob([x,.905,z],[.155,.045,.14],[.98,.56,.10],1.1,0,1,X,[0,1,0],8,16)}
   for(const [x,z,t,l] of [[-.60,.38,.12,.8],[-.42,.74,.2,1]])sheet((u,v)=>{const g=v*TAU,q=u<.85?u/.85*.40:.40;return [x+q*Math.cos(g),.86+t*q*Math.sin(g)-(u<.85?0:.07),z+q*Math.sin(g)]},18,40,true,(p,u,v)=>{const k=Math.sin(u*17+v*TAU);return mix([.72,.45,.33],[.96,.85,.74],k*1.4)},l,.25,.5)
   for(const [x,l] of [[-.12,1.3],[.30,1.55]])sheet((u,v)=>[x+(u-.5)*.66,.66+v*.82,-.98+.10*Math.sin(u*3)-v*.12],8,8,false,[.055,.10,.06],l,.8,.35)
   for(const [x,z,l] of [[.74,-.22,1.2],[-.80,-.12,1.4]])sheet((u,v)=>{const g=v*TAU,q=(u<.88?u/.88:1)*(.225+.018*Math.cos(g*12));return [x+q*Math.cos(g),.87-(u<.88?0:.06),z+q*Math.sin(g)]},18,72,true,(p,u,v)=>u>.2&&u<.72&&Math.sin(u*13-v*TAU)>.35?[.93,.36,.52]:[.985,.975,.97],l,0,.45)
   for(let i=0;i<22;i++){const a=rnd()*6.3,q=.45*Math.sqrt(rnd()),x=.05+q*Math.cos(a),z=-.18+q*Math.sin(a);sheet((u,v)=>{const g=v*TAU,w=u*TAU,r=.058+.016*Math.cos(w);return [x+r*Math.cos(g),.86+rnd()*0+.02*Math.sin(w)+(i%3)*.018,z+r*Math.sin(g)]},6,14,true,i%2?[.36,.66,.22]:[.66,.84,.45],1.6,0,.4)}
  },
  slat({sheet}){ // one link of the belt: a flat plate with a soft edge
   sheet((u,v)=>{const a=v*TAU,k=side(.2)(u);return [2.18*pw(Math.cos(a),.12)*k,-.05+.05*pw(Math.sin((u-.5)*Math.PI),.4),.71*pw(Math.sin(a),.14)*k]},10,40,true,p=>p[1]>-.012?[.075,.075,.74,.25]:[.33,.35,.92,.1],0,0,.25)
  },
  bed({sheet}){sheet((u,v)=>[(u*2-1)*2.02,-.1,(v*2-1)*1.05],1,1,false,[.035,.035,.42],0,0,0)}
 }
 function turnAt(blob,o,r,c,l){blob(o,r,p=>Math.hypot(p[0]-o[0],p[2]-o[2])>r[0]*.9?[.72,.10,.07]:c,l,.12,.7,[1,0,0],[0,1,0],14,22)}
 function blobFlat(blob,a,q,y,r,c,l,g){blob([q*Math.cos(a),y,q*Math.sin(a)],r,c,l,.05,g,[1,0,0],[0,1,0],8,12)}
 Object.assign(recipes,moreRecipes({mix,wob,side,clamp,pw,norm,rnd}))
 const made={},get=k=>made[k]??=build(recipes[k])
 // ---- Drawing
 let cam
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 const start=(o,vao,{at=[0,0,0],turn:y=0,size=1,apart=0}={})=>{gl.useProgram(o.p);gl.bindVertexArray(vao);const u=o.u;gl.uniform2fv(u.F,cam.F);gl.uniformMatrix3fv(u.R,false,cam.R);gl.uniform3fv(u.T,cam.T);gl.uniform1f(u.S,cam.S);u.L&&gl.uniform3fv(u.L,cam.L);gl.uniform3fv(u.O,at);gl.uniform2f(u.Y,Math.cos(y),Math.sin(y));u.G&&gl.uniform1f(u.G,size);u.X&&gl.uniform1f(u.X,apart)}
 return {
  // The page behind shows through; w and h are in real pixels.
  begin(c,w,h){cam={...c,L:norm(c.L)};gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)},
  aim(c){cam={...cam,...c}},
  knows:k=>k==='sushi'||!!recipes[k],
  warm:k=>recipes[k]&&get(k),
  floor(T,S,O){gl.disable(gl.DEPTH_TEST);gl.useProgram(shade.p);gl.bindVertexArray(plain);gl.uniform2fv(shade.u.F,cam.F);gl.uniform3fv(shade.u.T,T);gl.uniform2fv(shade.u.S,S);gl.uniform1f(shade.u.O,O);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.DEPTH_TEST)},
  cast(o,rx,rz,a){start(cast,plain,o);gl.uniform2f(cast.u.Z,rx,rz);gl.uniform1f(cast.u.A,a);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true)},
  // under: up to two dark patches [x,z,strength] beneath the food; spread is their size
  plate(o,china,under=[],spread=[1.42,.62]){start(dish,dishVao,o);gl.uniform1f(dish.u.C,china?1:0);gl.uniform2fv(dish.u.K,spread);['A','B'].forEach((n,i)=>{const s=under[i]||[0,0,0];gl.uniform4f(dish.u[n],s[0],s[1],0,s[2])});gl.drawElements(gl.TRIANGLES,dishN,gl.UNSIGNED_INT,0)},
  otoro(list){for(const o of list){start(rice,riceVao,o);gl.drawElementsInstanced(gl.TRIANGLES,ballN,gl.UNSIGNED_INT,0,GRAINS)}
   gl.bindTexture(gl.TEXTURE_2D,skin);for(const o of list){start(fish,fishVao,o);gl.drawElements(gl.TRIANGLES,fishN,gl.UNSIGNED_INT,0)}},
  model(k,o){const m=get(k);start(solid,m.vao,o);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
 }
}
const spinView=(rx,ry)=>{const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry);return [cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]}
const loadPicture=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})
