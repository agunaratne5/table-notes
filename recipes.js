// The rest of the menu. Each dish is a few bent sheets, blobs and tubes. The number after a colour is how far that layer floats up before the dish drops together.
const moreRecipes=({mix,wob,side,clamp,pw,norm,rnd})=>{
 const TAU=Math.PI*2,S=Math.sin,C=Math.cos,frac=x=>x-Math.floor(x),bump=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const GOLD=[.88,.60,.26],BAKED=[.62,.33,.12],CRUMB=[.95,.84,.62],HERB=[.24,.52,.16],LEAF=[.45,.70,.22],RED=[.82,.15,.09],CREAM=[.98,.95,.88],COAL=[.07,.065,.065],COBALT=[.063,.063,.73]
 // Shared shapes
 const kit=m=>{
  const slab=(o,[a,b,c],col,lift=0,rough=0,gloss=.2,turn=0,e=.22,lean=0)=>m.sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,y=b*pw(S(f),e),x=a*pw(C(f),e)*pw(C(q),e)+y*lean,z=c*pw(C(f),e)*pw(S(q),e);return [o[0]+x*C(turn)+z*S(turn),o[1]+y,o[2]+z*C(turn)-x*S(turn)]},10,28,true,col,lift,rough,gloss)
  const leaf=(o,l,w,t,col,lift,up=.05)=>m.sheet((u,v)=>{const x=(u*2-1)*l,z=(v*2-1)*w*Math.sqrt(Math.max(0,1-(u*2-1)**2));return [o[0]+x*C(t)-z*S(t),o[1]+up*Math.abs(v*2-1)-.04*(u*2-1)**2,o[2]+x*S(t)+z*C(t)]},8,6,false,col,lift,.12,.35)
  const ball=(o,r,col,lift,rough=0,gloss=.3)=>m.blob(o,Array.isArray(r)?r:[r,r,r],col,lift,rough,gloss,[1,0,0],[0,1,0],9,14)
  const disc=(o,r,h,col,lift,rough=0,gloss=.3,wave=()=>1,e=.35)=>m.sheet((u,v)=>{const a=v*TAU,f=(u-.5)*Math.PI,q=r*pw(C(f),e)*wave(a);return [o[0]+q*C(a),o[1]+h*pw(S(f),.7),o[2]+q*S(a)]},14,44,true,col,lift,rough,gloss)
  const top=(o,r,y,col,lift=0,rough=0,gloss=.3)=>m.sheet((u,v)=>{const a=v*TAU;return [o[0]+u*r*C(a),o[1]+y(u,a),o[2]+u*r*S(a)]},18,56,true,col,lift,rough,gloss)
  const lathe=(line,col,lift=0,rough=0,gloss=.5,K=56)=>{const at=(u,k)=>{const f=u*(line.length-1),i=Math.min(line.length-2,Math.floor(f));return line[i][k]+(line[i+1][k]-line[i][k])*(f-i)};m.sheet((u,v)=>{const a=v*TAU;return [at(u,0)*C(a),at(u,1),at(u,0)*S(a)]},(line.length-1)*4,K,true,col,lift,rough,gloss)}
  const scatter=(n,r,y,put)=>{for(let i=0;i<n;i++){const a=i*2.39996+rnd()*.4,q=r*Math.sqrt((i+.5)/n);put(q*C(a),typeof y==='function'?y(q):y,q*S(a),i,a)}}
  const onions=(n,r,y,lift)=>scatter(n,r,y,(x,h,z,i)=>m.sheet((u,v)=>{const g=v*TAU,w=u*TAU,q=.062+.017*C(w);return [x+q*C(g),h+.02*S(w),z+q*S(g)]},5,12,true,i%2?[.36,.66,.22]:[.66,.84,.45],lift,0,.4))
  const seeds=(n,r,y,lift,col=[.97,.90,.72])=>scatter(n,r,y,(x,h,z,i,a)=>m.blob([x,h,z],[.045,.017,.026],col,lift,0,.3,[C(a*3),0,S(a*3)],[0,1,0],4,6))
  const bowl=(outer,inner)=>lathe([[0,0],[.55,0],[.58,.10],[.90,.24],[1.20,.50],[1.38,.80],[1.41,.84],[1.36,.85],[1.22,.62]],p=>Math.hypot(p[0],p[2])<1.375&&p[1]>.6&&p[1]<.835?inner:p[1]>.62&&p[1]<.70?(outer===COAL?outer:COBALT):outer,0,outer===COAL?.5:0,outer===COAL?.25:.9)
  return {...m,slab,leaf,ball,disc,top,lathe,scatter,onions,seeds,bowl}
 }
 const R={
  sandwich({slab,sheet,disc}){
   const toast=p=>{const e=Math.max(Math.abs(p[0]),Math.abs(p[2]));return e>.93?[.60,.33,.13]:mix([.93,.76,.47],[.74,.46,.19],.5+wob(p[0]*5,p[2]*5)*.8)}
   slab([0,.12,0],[1,.12,1],toast,0,.35,.12)
   sheet((u,v)=>{const x=(u*2-1)*1.07,z=(v*2-1)*1.07;return [x,.28+.05*S(x*13)*S(z*11),z]},26,26,false,(p)=>mix(LEAF,[.72,.86,.42],.5+wob(p[0]*7,p[2]*7)),.35,.2,.35)
   for(let i=0;i<5;i++)sheet((u,v)=>[(u*2-1)*.98,.37+i*.028+.03*S(u*9+i*2)+.02*S(v*12+i),(v*2-1)*.98-.0*i],14,14,false,i%2?[.88,.48,.44]:[.80,.36,.33],.65+i*.06,.15,.5)
   sheet((u,v)=>{const x=(u*2-1)*1.05,z=(v*2-1)*1.05,d=Math.max(0,Math.max(Math.abs(x),Math.abs(z))-.95);return [x,.53-d*1.4,z]},16,16,false,[1,.76,.24],1.05,.03,.5)
   for(const [x,z] of [[-.45,-.42],[.45,.42],[.45,-.45],[-.45,.45]])disc([x,.56,z],.40,.04,[.86,.18,.11],1.3,.1,.7)
   slab([0,.77,0],[1,.12,1],toast,1.8,.35,.12)
  },
  croissant({sheet,leaf}){
   sheet((u,v)=>{const a=(u-.5)*3.5,k=Math.abs(u-.5)*2,seg=frac(Math.abs(u-.5)*9+.5),r=(.50*(1-k**2.1)**.75+.05)*(.90+.16*(1-seg)),q=v*TAU;const cx=.86*S(a),cz=.86*C(a)-.42,nx=S(a),nz=C(a);return [cx+nx*r*C(q),.40-.16*k+r*.86*S(q),cz+nz*r*C(q)]},126,24,true,(p,u,v)=>{const seg=frac(Math.abs(u-.5)*9+.5);return mix(mix([.96,.76,.40],[.70,.36,.10],seg*1.1),[.50,.24,.07],clamp(S(v*TAU))*.45*seg)},.0,.22,.6)
   for(let i=0;i<26;i++){const a=(rnd()-.5)*2.6,s=.04+.05*rnd();leaf([.86*S(a)+(rnd()-.5)*.4,.80-.1*Math.abs(a),.86*C(a)-.42+(rnd()-.5)*.4],s*1.6,s,rnd()*6,[.97,.87,.62],1.2,.01)}
  },
  baguette_bread({sheet,tube,leaf,slab,ball}){
   const loaf=(y,h,lift,flip,dz)=>sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=pw(C(f),.55);return [1.42*pw(S(f),.85),y+h*r*pw(S(q),.8),dz+.50*r*C(q)]},40,26,true,p=>flip&&p[1]>y+.1?mix(mix([.90,.62,.28],[.66,.34,.11],.5+wob(p[0]*4,p[2]*5)),[.97,.84,.55],bump(.86,.97,S(p[0]*9+p[2]*5))):p[1]>y+h*.55&&!flip?CRUMB:mix([.88,.60,.28],[.70,.40,.16],.4),lift,.35,.2)
   loaf(.24,.24,0,false,0)
   for(let i=0;i<9;i++)slab([-1.08+i*.27,.46,.06],[.17,.035,.40],p=>Math.abs(p[2]-.06)>.30?[.70,.30,.15]:[.90,.62,.52],.5,.25,.5,.25*S(i*3),.3)
   for(let i=0;i<8;i++)slab([-1.0+i*.29,.53,.36],[.15,.02,.17],p=>[.62,.80,.42],.8,.05,.6,.2,.6)
   for(let i=0;i<46;i++){const x=(rnd()*2-1)*1.15,z=(rnd()-.4)*.7,t=rnd()*3;tube(u=>[x+(u-.5)*.42*C(t),.56+.05*S(u*5+i)+.03*rnd()*0,z+(u-.5)*.42*S(t)],.019,i%3?[.98,.52,.12]:[.97,.95,.90],1.1,0,.4,7,5)}
   for(let i=0;i<12;i++)leaf([-1.1+i*.2,.62,.42+.1*S(i*4)],.13,.075,rnd()*6,HERB,1.35)
   for(let i=0;i<5;i++)ball([-.9+i*.45,.63,.40],[.06,.03,.06],RED,1.5,0,.7)
   loaf(.78,.26,2,true,-.10)
  },
  cut_of_meat({sheet,blob,leaf,tube}){
   // Slices fanned over each other, rare in the middle.
   for(let i=0;i<6;i++){const x=-.86+i*.33,tl=.42;sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,k=pw(C(f),.28),a=.40*k*pw(C(q),.75),n=.075*pw(S(f),.5),z=(.74-.03*Math.abs(i-2.5))*k*pw(S(q),.75);return [x+a*C(tl)-n*S(tl),.25+a*S(tl)+n*C(tl)+i*.012,z+.05*S(i*2)]},16,40,true,(p,u,v)=>{const q=v*TAU,e=pw(C((u-.5)*Math.PI),.28)*(1+.06*wob(q*3,i));return u<.45?[.25,.11,.06]:mix(mix([.88,.24,.24],[.80,.42,.33],bump(.45,.80,e)),[.22,.10,.05],bump(.84,.95,e))},.15+i*.25,.3,.6)}
   for(let i=0;i<34;i++)blob([(rnd()*2-1)*.95,.47+rnd()*.02,(rnd()*2-1)*.4],[.026,.022,.026],[1,1,1],2,0,.9,[1,0,0],[0,1,0],4,5)
   tube(u=>[-.75+u*1.3,.58+.05*S(u*4),.50-u*.15],.022,[.35,.28,.14],2.2,.1,.2);for(let i=0;i<22;i++)leaf([-.7+i*.056,.60+.05*S(i*.2),.5-i*.0065],.13,.02,1.57+(i%2?.7:-.7)+3.14*(i%2),[.27,.42,.20],2.2,.02)
  },
  poultry_leg({sheet,leaf,ball}){
   const leg=(ox,oz,t,lift,y=0)=>sheet((u,v)=>{const q=v*TAU,l=u*1.75-.72,r=u<.72?.47*Math.sqrt(Math.max(0,1-((u-.30)/.42)**2*(u<.30?1.96:1)*(u<.3?1:.86)))*(1+.09*wob(u*16,q*2.2,ox*4)):u<.90?.085:.085+.075*S(clamp((u-.90)/.10)*Math.PI*.86);return [ox+l*C(t)-r*C(q)*S(t),.42+y+r*S(q)*.92,oz+l*S(t)+r*C(q)*C(t)]},58,30,true,(p,u,v)=>u<.715?mix([.88,.54,.20],[.56,.26,.08],.5+wob(p[0]*6,p[2]*6,p[1]*6)*1.3):[.96,.92,.84],lift,.6,.35)
   leg(-.30,-.52,.25,.2);leg(-.05,.55,-.35,.7);leg(-.15,.0,2.75,1.3,.42)
   for(let i=0;i<9;i++)leaf([(rnd()*2-1)*1.1,.10,(rnd()*2-1)*1.1],.16,.09,rnd()*6,HERB,.1)
   ball([1.05,.12,-.55],[.24,.16,.24],CREAM,.6,0,.6)
  },
  spaghetti({tube,blob,leaf,ball,scatter}){
   for(let i=0;i<46;i++){const ph=rnd()*TAU,Rr=.28+.72*rnd(),ox=(rnd()-.5)*.3,oz=(rnd()-.5)*.3,tl=(rnd()-.5)*.25,len=1.1+rnd()*.7,h=.10+.52*(1-Rr*.82)*(.55+.45*rnd());tube(u=>{const a=ph+u*TAU*len*.6;return [ox+Rr*C(a)*(1+.05*S(a*5+i)),h+tl*C(a)*.5+.05*S(a*3+i),oz+Rr*S(a)*(1+.05*S(a*4))]},.042,mix([.97,.80,.42],[.93,.62,.26],rnd()),(i%6)*.12,.03,.55,34,6)}
   blob([0,.56,0],[.62,.17,.58],[.74,.17,.06],1.2,.6,.7,[1,0,0],[0,1,0],14,30)
   scatter(15,.55,q=>.70-q*.22,(x,y,z)=>ball([x,y,z],.075+.04*rnd(),[.42,.19,.10],1.4,.8,.4))
   for(let i=0;i<4;i++)leaf([.10*C(i*1.6),.78,.10*S(i*1.6)],.22,.12,i*1.6,HERB,1.9);scatter(40,.6,q=>.75-q*.2,(x,y,z,i,a)=>blob([x,y,z],[.05,.012,.014],[1,.96,.82],1.7,0,.3,[C(a*5),0,S(a*5)],[0,1,0],3,5))
  },
  hot_beverage({lathe,top,tube,ball}){
   lathe([[0,.02],[.48,.02],[.52,.08],[.74,.30],[.88,.66],[.92,.92],[.90,.95],[.86,.93],[.82,.80]],p=>p[1]>.78&&p[1]<.85&&Math.hypot(p[0],p[2])>.86?COBALT:[.96,.96,.965],0,0,1)
   tube(u=>{const a=(u-.5)*2.75;return [.86+.36*C(a),.50+.29*S(a),0]},.06,[.96,.96,.965],0,0,1,24,10)
   top([0,0,0],.845,()=>.84,(p,u)=>{const x=p[0]*1.25,z=p[2]*1.25+.08,q=Math.hypot(x,z),a=Math.atan2(x,z),leafy=Math.abs(x)<.52*(1-Math.abs(z)**1.7)&&S((z+Math.abs(x)*.9)*17)>-.15&&Math.abs(z)<.82,heart=Math.hypot(x,z+.56)<.17;return leafy||heart?[.99,.93,.82,.5]:mix([.60,.33,.14],[.44,.21,.08],q).concat(.5)},1.3,.02,.5)
   ball([-1.25,.12,.55],[.15,.09,.11],[.36,.18,.08],.8,.2,.5);ball([-1.05,.12,.85],[.15,.09,.11],[.32,.15,.07],1,.2,.5)
  },
  shortcake({sheet,ball,leaf,seeds}){
   const A=.46,L=1.95,H=.86,ox=-1.05,ribs=y=>{const k=frac(y/H*2.999);return k>.72?[.995,.965,.92]:mix([.97,.80,.46],[.93,.70,.34],wob(y*20,y*3)+.5)}
   for(const s of [-1,1])sheet((u,v)=>[ox+u*L*C(A*s),v*H,u*L*S(A*s)],24,30,false,p=>{const k=frac(p[1]/H*2.999);return k>.76&&Math.hypot(p[0]-ox,p[2])%.42>.2&&k<.98&&k>.80?[.88,.18,.14]:ribs(p[1])},0,.3,.15)
   sheet((u,v)=>{const a=(u*2-1)*A;return [ox+L*C(a)*(1+.02*S(a*40)),v*(H+.06),L*S(a)*(1+.02*S(a*40))]},24,8,false,CREAM,0,.05,.35)
   sheet((u,v)=>{const a=(v*2-1)*A*1.02;return [ox+u*L*1.01*C(a),H+.05+.02*S(u*14),u*L*1.01*S(a)]},14,18,false,CREAM,.5,.06,.35)
   for(let i=0;i<4;i++){const a=(i/3*2-1)*A*.72;sheet((u,v)=>{const g=v*TAU,r=.17*(1-u)*(1+.16*S(g*6+u*5));return [ox+1.72*C(a)+r*C(g),H+.06+u*.26,1.72*S(a)+r*S(g)]},10,36,true,[1,.98,.94],1,0,.3)}
   sheet((u,v)=>{const g=v*TAU,r=.30*Math.sqrt(Math.max(0,S(Math.PI*u**.62)));return [.02+r*C(g),H+.05+(1-u)*.52,r*S(g)]},20,24,true,[.88,.10,.08],1.7,.05,1)
   for(let i=0;i<5;i++)leaf([.02+.12*C(i*1.26),H+.56,.12*S(i*1.26)],.13,.05,i*1.26,HERB,1.8,.02)
  },
  pot_of_food({bowl,top,tube,ball,blob,seeds,disc}){
   bowl(COAL,COAL);const cols=[[.96,.50,.12],[.16,.36,.10],[.36,.18,.09],[.95,.92,.72],[.55,.34,.18],[.80,.22,.10]]
   top([0,0,0],1.25,(u,a)=>.70+.10*(1-u*u),(p,u)=>cols[Math.floor(frac(Math.atan2(p[2],p[0])/TAU)*6)],.2,.5,.3)
   for(let s=0;s<6;s++)for(let i=0;i<17;i++){const a=(s+.12+.76*rnd())/6*TAU,q=.55+.5*rnd(),t=a+(rnd()-.5)*.8,l=.22+.12*rnd(),h=.80+.06*rnd();tube(u=>[q*C(a)+(u-.5)*2*l*C(t),h+.05*S(u*Math.PI)-.06*Math.max(0,q-.8),q*S(a)+(u-.5)*2*l*S(t)],s===3?.026:.034,mix(cols[s],[1,.9,.7],rnd()*.18),.5+s*.18,.1,.5,8,5)}
   disc([0,.88,0],.42,.05,[.99,.98,.95],1.8,0,.6,a=>1+.10*S(a*3)+.05*S(a*5));ball([0,.93,0],[.20,.11,.20],[1,.62,.08],1.8,0,1);ball([.42,.92,.34],[.15,.09,.13],[.72,.08,.04],2,.05,.9);seeds(30,.95,.94,2.2)
  },
  curry_rice({blob,top,ball,slab,leaf,onions,scatter}){
   top([0,0,0],1.42,(u,a)=>.12*(1-bump(.86,1,u))+.02+.01*wob(u*6,a*2),p=>mix([.80,.44,.10],[.58,.25,.06],.5+wob(p[0]*4,p[2]*4)),0,.05,1)
   blob([-.55,.12,-.28],[.72,.46,.62],[.97,.95,.90],.5,.25,.2,[1,0,0],[0,1,0],16,30)
   for(let i=0;i<150;i++){const a=rnd()*TAU,q=Math.acos(rnd()*.98),t=rnd()*6;blob([-.55+.73*S(q)*C(a),.12+.47*C(q),-.28+.63*S(q)*S(a)],[.075,.028,.030],[1,.99,.95],.5,0,.4,norm([C(t),.2*S(t*3),S(t)]),[0,1,0],4,6)}
   const bits=[[.95,.50,.10],[.94,.80,.46],[.50,.24,.12],[.94,.80,.46],[.50,.24,.12],[.95,.50,.10],[.50,.24,.12],[.94,.80,.46]];bits.forEach((c,i)=>{const a=-.9+i*.42;slab([.72*C(a)+.22*S(i*5),.20,.72*S(a)+.35],[.17,.14,.15],c,.8+i*.12,.25,.7,i,.5)})
   for(let i=0;i<5;i++)leaf([-.5+.13*C(i*1.3),.62,-.25+.13*S(i*1.3)],.14,.08,i*1.3,HERB,1.9);ball([.35,.2,-.75],[.10,.05,.10],RED,1.6,0,.8);ball([.62,.2,-.6],[.10,.05,.10],RED,1.7,0,.8)
  },
  stuffed_flatbread({sheet,ball,leaf,slab}){
   for(const [oz,t,l] of [[-.48,.16,0],[.50,-.10,.7]]){
    const put=(x,y,z)=>[x*C(t)-z*S(t),.45+y,oz+x*S(t)+z*C(t)]
    sheet((u,v)=>{const q=v*TAU*1.12,r=(.17+.33*u**.8)*(1+.035*v)+.012*S(q*5+u*9);return put(-1.25+u*2.0,r*S(q)*.86,r*C(q))},36,34,false,p=>{const n=wob(p[0]*5,p[2]*5,p[1]*4);return n>.30?[.50,.28,.12]:mix([.96,.85,.62],[.86,.66,.38],.5+n)},l,.25,.15)
    for(let i=0;i<9;i++)slab(put(.62+.22*rnd(),(rnd()-.4)*.42,(rnd()-.5)*.55),[.17,.055,.11],[.46,.23,.11],l+.4+i*.05,.6,.5,rnd()*3,.4)
    for(let i=0;i<7;i++)leaf(put(.74+.2*rnd(),.18+.22*rnd(),(rnd()-.5)*.7),.22,.13,rnd()*6,LEAF,l+.7,.08)
    for(let i=0;i<4;i++)ball(put(.80,.10+.2*S(i*2),(i-1.5)*.20),[.10,.12,.12],RED,l+.9,.05,.8)
    ball(put(.86,.28,0),[.16,.08,.26],[.99,.98,.95],l+1.2,0,.6)
   }
  },
  hot_pepper({sheet,tube,leaf,ball}){
   for(const [ox,oz,t,c,l] of [[0,-.55,.2,1,0],[-.05,.05,-.15,-1,.5],[.05,.62,.1,1,1]]){
    const cur=u=>{const x=(u*2-1)*1.12,b=c*.30*(1-(u*2-1)**2);return [ox+x*C(t)-b*S(t),.26,oz+x*S(t)+b*C(t)]}
    sheet((u,v)=>{const p=cur(u),q=v*TAU,r=.235*Math.min(1,(u*9)**.5)*(1-u**2.4)**.8+.002;return [p[0]-S(t)*r*C(q),p[1]+r*S(q),p[2]+C(t)*r*C(q)]},46,22,true,(p,u)=>mix([.90,.10,.05],[.70,.03,.03],u),l,.02,1)
    const e=cur(0);ball([e[0]+.02,e[1],e[2]],[.09,.17,.17],[.30,.52,.16],l,.1,.5);tube(u=>[e[0]-u*.32*C(t),e[1]+u*u*.18,e[2]-u*.32*S(t)-u*u*.1],u=>.045-.012*u,[.34,.55,.18],l,.05,.4,10,8)
   }
   for(let i=0;i<8;i++)leaf([(rnd()*2-1)*1.0,.12,(rnd()*2-1)*1.1],.21,.12,rnd()*6,[.18,.42,.14],.2)
  },
  oden({tube,sheet,ball,seeds,onions}){
   for(let k=0;k<3;k++){const oz=-.62+k*.62,t=.12-.12*k,l=k*.55,put=(x,y,z)=>[x*C(t)-z*S(t),.30+y,oz+x*S(t)+z*C(t)]
    tube(u=>put(-1.55+u*2.95,0,0),u=>u>.93?.04*(1-u)/.07+.004:.04,[.86,.68,.40],l,.1,.2,20,8)
    for(let i=0;i<4;i++){const x=-.55+i*.48;sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=1+.07*wob(u*9+i,q*2,k);return put(x+.24*pw(S(f),.8)*r,.24*pw(C(f),.7)*S(q)*r,.26*pw(C(f),.7)*C(q)*r)},14,22,true,p=>S(p[0]*15+p[2]*7)>.72?[.17,.07,.035]:mix([.62,.29,.11],[.42,.17,.06],.5+wob(p[0]*6,p[2]*6)),l+.25+i*.12,.35,1)}}
   seeds(46,1.0,.57,2);onions(12,.95,.56,2.1)
  },
  bento_box({slab,ball,blob,sheet,leaf,seeds,scatter}){
   const box=[.13,.10,.10],red=[.62,.07,.05];slab([0,.07,0],[1.52,.07,1.12],box,0,0,.9,0,.12)
   for(const [x,z,a,c] of [[0,1.08,1.52,.05],[0,-1.08,1.52,.05],[1.47,0,.05,1.1],[-1.47,0,.05,1.1],[.12,0,.03,1.05],[.80,-.10,.68,.03]])slab([x,.28,z],[a,.24,c],p=>p[1]>.48?red:box,0,0,.9,0,.12)
   slab([-.68,.30,0],[.72,.14,.98],[.98,.97,.93],.3,.55,.25,0,.3);seeds(26,.55,.45,1.6,[.10,.09,.08]);ball([-.68,.46,-.45],.13,[.78,.10,.14],1.7,.1,.8)
   for(let i=0;i<5;i++)slab([.36+i*.23,.36,.48],[.09,.19,.40],p=>Math.abs(p[1]-.36)>.12||Math.abs(p[2]-.48)>.32?[.80,.50,.18]:[.95,.82,.70],.5+i*.16,.5,.2,0,.28,.45)
   scatter(26,.30,.34,(x,y,z,i)=>leaf([.46+x,y+.05*rnd()+.1,-.62+z],.17,.035,rnd()*6,mix([.80,.92,.60],LEAF,rnd()),.8,.05))
   for(let i=0;i<3;i++)slab([1.10,.34,-.88+i*.27],[.23,.14,.11],p=>Math.abs(p[1]-.34)>.10?[.90,.62,.18]:[1,.82,.32],1+i*.15,.15,.5,0,.3)
  },
  fish({sheet,ball,leaf,disc}){
   const h=u=>.50*Math.max(0,S(Math.PI*Math.min(1,u*1.02)**.72))**.8*(1-.55*bump(.62,.95,u))+.03
   sheet((u,v)=>{const q=v*TAU,x=-1.38+u*2.25,r=h(u);return [x,.27+.24*S(q)*Math.min(1,r*2.4),r*C(q)+.05*S(u*3)]},60,30,true,(p,u,v)=>{const s=S(p[0]*17)>.80&&u>.28&&u<.86&&p[1]>.3,g=u<.24;return s?[.24,.12,.06]:g?[.62,.46,.30]:mix([.90,.70,.42],[.66,.42,.20],.5+.5*S(p[0]*36+S(p[2]*36)*1.6)*.5+wob(p[0]*3,p[2]*4)*.4)},.1,.3,.7)
   for(const s of [-1,1])sheet((u,v)=>[.80+u*.62,.27+.03*S(v*22)*u,s*(.03+u*.46*v+.04)+.04],10,20,false,p=>mix([.74,.46,.20],[.42,.22,.09],.5+.5*S(p[2]*50)),.1,.2,.4)
   sheet((u,v)=>[-.35+v*.8,.30,-.36-u*.26*S(v*Math.PI)],6,24,false,p=>mix([.72,.46,.20],[.42,.22,.09],.5+.5*S(p[0]*50)),.1,.2,.4)
   ball([-1.13,.44,.10],[.075,.05,.075],[.97,.95,.88],.1,0,1);ball([-1.13,.48,.10],[.04,.03,.04],[.05,.04,.04],.1,0,1)
   for(const [x,z,l] of [[.05,.80,.9],[.55,.68,1.2],[-.48,.82,1.5]])disc([x,.15,z],.30,.05,p=>{const a=Math.atan2(p[2]-z,p[0]-x),q=Math.hypot(p[2]-z,p[0]-x);return q>.26?[.98,.80,.10]:q>.22||Math.abs(S(a*4))<.16?[1,.97,.80]:[1,.88,.30]},l,.03,.7,()=>1,.2)
   for(let i=0;i<9;i++)leaf([-.55+i*.12,.53,.02+.08*S(i*3)],.12,.045,i*2,HERB,1.8)
  },
  flatbread({sheet,leaf,ball}){
   for(const [x,z,r,l,s,y] of [[-.12,-.10,1.22,0,1,.05],[.16,.12,1.08,1,5,.22]])for(const f of [0,.07])sheet((u,v)=>{const a=v*TAU,q=u*r*(1+.05*S(a*3+s)+.03*S(a*5+s*2));return [x+q*C(a)*1.12,y+f+.075*Math.max(0,wob(u*7*C(a)+s,u*7*S(a)))*(1-u**5)-f*u**8,z+q*S(a)*.92]},30,64,true,(p,u)=>{const n=wob(p[0]*5.5+s,p[2]*5.5,2);return n>.30?mix([.60,.34,.13],[.22,.10,.05],(n-.3)*3):mix([.97,.86,.62],[.90,.68,.36],.4+n)},l,.25,.45)
   for(let i=0;i<14;i++)leaf([(rnd()*2-1)*.8,.38,(rnd()*2-1)*.7],.10,.05,rnd()*6,HERB,1.7,.02);ball([.2,.36,.1],[.17,.07,.14],[1,.90,.52],2,0,.9)
  },
  cooking({lathe,tube,disc,ball,sheet,leaf}){
   lathe([[0,.03],[1.12,.03],[1.32,.10],[1.46,.34],[1.42,.35],[1.27,.14],[1.08,.10],[0,.10]],COAL,0,.25,.6);tube(u=>[1.40+u*1.0,.30+u*.16,0],u=>.10+.03*S(u*3),[.10,.09,.09],0,0,.5,14,12)
   for(const [x,z,l,s] of [[-.45,-.38,.6,0],[.42,.30,1.0,2]]){disc([x,.16,z],.62,.055,p=>Math.hypot(p[0]-x,p[2]-z)>.60?[.86,.62,.30]:[.995,.985,.96],l,0,.6,a=>1+.08*S(a*3+s)+.06*S(a*5+s*3));ball([x+.04,.20,z],[.23,.15,.23],[1,.64,.08],l+.2,0,1)}
   for(const [z,l] of [[.62,1.3],[.86,1.5]])sheet((u,v)=>[-.95+u*1.05,.20+.05*S(u*17+l),z-.0+(v-.5)*.21+.03*S(u*9)-.10],34,6,false,(p,u,v)=>Math.abs(v-.42+.1*S(u*8))<.16?[.96,.72,.60]:[.70,.18,.12],l,.2,.7)
   for(let i=0;i<9;i++)leaf([(rnd()-.5)*1.3,.27,(rnd()-.5)*1.1],.075,.035,rnd()*6,HERB,1.9,.01)
  },
  cookie({disc,slab,scatter}){
   for(const [x,z,y,l,s] of [[-.52,-.42,.14,0,1],[.62,-.18,.14,.4,2],[-.05,.52,.16,.8,3],[.08,-.05,.42,1.4,4]]){
    disc([x,y,z],.68,.135,p=>mix([.86,.58,.27],[.62,.35,.13],.5+wob(p[0]*7+s,p[2]*7)*1.2),l,.7,.15,a=>1+.03*S(a*4+s)+.02*S(a*7),.45)
    scatter(9,.52,y+.12,(a,h,b,i)=>slab([x+a,h,z+b],[.085,.055,.075],[.20,.095,.05],l+.25,.05,.8,i*2,.5))}
  },
  meat_on_bone({sheet,tube,ball,seeds,onions}){
   for(let i=0;i<4;i++){const x=-.80+i*.53,l=i*.4;tube(u=>[x,.30+.04*S(u*3),-1.25+u*2.5],u=>.085+.05*(bump(.05,0,u)+bump(.95,1,u))+.03*Math.abs(u-.5),[.95,.90,.80],l,.05,.4,28,12)
    sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=1+.05*wob(u*8,q*2,i);return [x+.29*pw(C(f),.35)*pw(C(q),.75)*r,.32+.25*pw(C(f),.35)*pw(S(q),.75)*r,.86*pw(S(f),.6)]},20,26,true,p=>S(p[2]*11+p[0]*3)>.82&&p[1]>.4?[.13,.05,.025]:mix([.58,.20,.07],[.34,.10,.035],.5+wob(p[0]*5,p[2]*5)),l+.2,.4,1)}
   seeds(50,.95,.58,2);onions(16,.9,.57,2.2)
  },
  cooked_rice({blob,ball,slab,onions,leaf,sheet}){
   const at=(a,q,s=1)=>[1.02*S(q)*C(a)*s,.06+.72*C(q)*s,1.02*S(q)*S(a)*s];blob([0,.06,0],[1,.70,1],[.93,.80,.50],0,.5,.3,[1,0,0],[0,1,0],18,34)
   for(let i=0;i<430;i++){const a=i*2.39996,q=Math.acos(1-(i+.5)/430*.97),t=rnd()*6;blob(at(a,q),[.082,.031,.033],mix([.99,.92,.72],[.93,.74,.40],rnd()),.15+.3*rnd(),0,.55,norm([C(t),(rnd()-.5)*.8,S(t)]),[0,1,0],4,6)}
   for(let i=0;i<54;i++){const p=at(rnd()*TAU,Math.acos(rnd()),1.03),k=i%4;k===0?ball(p,.062,[.40,.70,.20],.8,0,.6):k===1?slab(p,[.055,.055,.055],[.97,.50,.10],.9,0,.5,rnd()*3,.4):k===2?slab(p,[.11,.035,.07],[1,.84,.35],1,.1,.4,rnd()*3,.5):slab(p,[.08,.05,.06],[.62,.27,.15],1.1,.3,.6,rnd()*3,.5)}
   onions(12,.45,q=>.84-q*.35,1.9)
  },
  bagel({sheet,blob,leaf}){
   const ring=(lo,hi,y,k,col,l,rough,gloss,B=40)=>sheet((u,v)=>{const a=v*TAU,q=lo+(hi-lo)*u;return [(.74+.46*C(q))*C(a),y+k*S(q),(.74+.46*C(q))*S(a)]},22,72,true,col,l,rough,gloss)
   const crust=p=>mix([.86,.54,.20],[.60,.30,.09],.5+wob(p[0]*3,p[2]*3));ring(Math.PI,TAU,.36,.34,crust,0,.12,.7);ring(0,Math.PI,.36,.03,CRUMB,0,.4,.1)
   sheet((u,v)=>{const a=v*TAU,q=u*TAU,r=.50+.04*S(a*7);return [(.74+r*C(q))*C(a),.46+.09*S(q),(.74+r*C(q))*S(a)]},14,72,true,[.995,.985,.96],.6,0,.4)
   sheet((u,v)=>{const a=v*TAU;return [(.22+u*1.08)*C(a),.58+.05*S(a*9+u*4),(.22+u*1.08)*S(a)]},10,90,true,p=>S(Math.hypot(p[0],p[2])*30+wob(p[0]*3,p[2]*3)*3)>.55?[1,.80,.68]:[.97,.50,.32],1,.05,.8)
   for(let i=0;i<8;i++)leaf([1.05*C(i*.8),.64,1.05*S(i*.8)],.17,.08,i*2.2,HERB,1.3);ring(0,Math.PI,.70,.42,crust,2,.12,.7);ring(Math.PI,TAU,.70,.03,CRUMB,2,.4,.1)
   for(let i=0;i<120;i++){const a=i*2.39996,q=Math.PI/2+(rnd()-.5)*1.8,r=.465;blob([(.74+r*C(q))*C(a),.70+.43*S(q),(.74+r*C(q))*S(a)],[.036,.016,.022],i%3?[.97,.92,.78]:[.08,.07,.07],2,0,.4,norm([-S(a),0,C(a)]),[0,1,0],4,5)}
  },
  takeout_box({sheet,ball,onions,top,seeds}){ // rice rolls
   top([0,0,0],1.4,(u)=>.05*(1-bump(.85,1,u)),[.28,.12,.04],0,0,1)
   for(let i=0;i<4;i++){const z=-.75+i*.50,l=.2+i*.4;sheet((u,v)=>{const q=v*TAU,f=(u-.5)*Math.PI,r=pw(C(f),.18);return [1.12*pw(S(f),.8),.24+.17*r*pw(S(q),.8)*(1+.07*S(u*31+i)),z+.225*r*pw(C(q),.8)]},44,22,true,p=>{const s=S(p[0]*5.2+.6);return mix([.965,.955,.93],[.97,.66,.52],bump(.35,.9,s)*.75)},l,.03,1)}
   onions(26,1.0,.44,2);seeds(40,1.0,.43,2.2)
  },
  lobster({sheet,ball,leaf,blob,tube}){ // lobster roll
   for(const [z,l] of [[-.36,0],[.36,.15]])sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=pw(C(f),.32);return [1.36*pw(S(f),.8),.42+.40*r*pw(S(q),.85),z+.27*r*pw(C(q),.8)*(1+.0*q)]},30,24,true,p=>p[1]>.74?[.70,.38,.12]:Math.abs(p[2])<.2?[.98,.88,.62]:mix([.95,.72,.34],[.80,.50,.18],p[1]),l,.18,.55)
   for(let i=0;i<9;i++)leaf([-1.1+i*.28,.62,.12*S(i*4)],.24,.17,i*1.7,LEAF,.6,.12)
   for(let i=0;i<15;i++){const x=-1.1+i*.157,s=S(i*5);sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=1+.12*wob(u*5+i,q*2);return [x+.20*S(f)*r,.78+.05*s+.15*C(f)*S(q)*r,.13*S(i*3.1)+.18*C(f)*C(q)*r]},9,14,true,p=>wob(p[0]*9,p[2]*9,i)>.02?[.90,.24,.12]:[1,.90,.84],1+.06*i,.12,.8)}
   for(let i=0;i<34;i++){const x=(rnd()*2-1)*1.1,z=(rnd()-.5)*.35,t=rnd()*6;tube(u=>[x+(u-.5)*.13*C(t),.95,z+(u-.5)*.13*S(t)],.013,[.30,.56,.18],1.9,0,.3,3,5)}
  },
  falafel({ball,top,leaf,sheet,scatter}){
   top([0,0,0],1.42,(u,a)=>.17*(1-bump(.80,1,u))+.055*S(u*15-a)*(1-u),p=>mix([.94,.82,.58],[.88,.72,.44],.5+wob(p[0]*4,p[2]*4)),0,.12,.4);top([.05,.03,.05],.40,(u)=>.17,[.82,.60,.08],.4,0,1)
   for(let i=0;i<6;i++){const a=i*1.047+.3,x=.86*C(a),z=.86*S(a);sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=.33*(1+.10*wob(u*9+i,q*2.4,i));return [x+r*C(f)*C(q),.36+r*.86*S(f),z+r*C(f)*S(q)]},16,24,true,p=>mix([.58,.34,.12],[.34,.18,.06],.5+wob(p[0]*8,p[2]*8,p[1]*8)*1.2),.5+i*.2,1,.15)}
   scatter(9,.42,.25,(x,y,z)=>ball([x,y,z],.085,[.93,.78,.48],1.5,.05,.5));for(let i=0;i<14;i++)leaf([(rnd()-.5)*1.4,.26,(rnd()-.5)*1.4],.11,.06,rnd()*6,HERB,1.8);scatter(60,1.2,.2,(x,y,z)=>ball([x,y+.02,z],[.022,.012,.022],[.72,.15,.06],1.9,0,.2))
  },
  chocolate_bar({slab,ball,scatter}){
   const c=p=>mix([.33,.17,.09],[.23,.11,.055],.5+wob(p[0]*3,p[2]*3));slab([0,.12,0],[1.28,.09,.92],c,0,0,.8,.12,.12)
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-.93+i*.62,z=-.58+j*.58;slab([x*C(.12)+z*S(.12),.25+(i===3&&j===2?.12:0),z*C(.12)-x*S(.12)],[.27,.085,.25],c,.3+(i+j)*.22,0,.9,.12+(i===3&&j===2?.4:0),.28)}
   scatter(9,1.15,.42,(x,y,z,i)=>ball([x,y,z],[.13,.12,.13],i%2?[.74,.46,.20]:[.86,.66,.38],1.8,.2,.5))
  },
  dango({sheet,ball,scatter}){ // mochi, one cut open
   [[-.60,-.42,[.99,.72,.76],0],[.52,-.55,[.98,.96,.92],.4],[-.52,.58,[.72,.82,.52],.8],[.62,.42,[.50,.32,.22],1.2]].forEach(([x,z,c,l],i)=>{sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=.53*pw(C(f),.72);return [x+r*C(q),.33+.33*pw(S(f),.8)*(1-.05*C(f)),z+r*S(q)]},20,32,true,p=>mix(c,[1,.99,.97],bump(.1,.6,wob(p[0]*6+i,p[2]*6)+(p[1]-.35)*.7)),l,.08,.12)})
   ball([0,.62,.02],[.40,.32,.40],[.24,.11,.06],1.9,.05,.8);scatter(24,.30,.90,(x,y,z)=>ball([x,y-.25*Math.hypot(x,z),z],[.02,.014,.02],[1,.86,.55],2.1,0,.9))
  },
  pie({sheet,lathe,top,ball,tube}){
   sheet((u,v)=>{const a=v*TAU,r=.88+u*.30;return [r*C(a),u*.56,r*S(a)]},10,60,true,p=>mix([.80,.52,.22],[.90,.66,.32],p[1]),0,.3,.25)
   sheet((u,v)=>{const a=v*TAU,q=u*TAU,r=1.17+.13*C(q)*(1+.35*S(a*22));return [r*C(a),.58+.085*S(q)+.03*S(a*22),r*S(a)]},12,176,true,p=>mix([.90,.60,.24],[.64,.34,.11],.5+.5*S(Math.atan2(p[2],p[0])*22)),.6,.15,.6)
   top([0,0,0],1.12,(u,a)=>.60+.20*(1-u*u)+.012*wob(u*8,a*3),p=>{const a=Math.atan2(p[2],p[0]),q=Math.hypot(p[0],p[2]);return q>.18&&q<.52&&Math.abs(S(a*2))<.09/q?[.30,.13,.05]:mix([.93,.65,.27],[.70,.38,.12],.5+wob(p[0]*4,p[2]*4)*1.1)},1.1,.25,.7)
   sheet((u,v)=>{const a=v*TAU,f=u*Math.PI/2,r=.40*S(f)*(1+.10*S(a*3)+.07*S(a*5));return [.05+r*C(a),.80+.13*C(f)-.04*S(f),.05+r*S(a)]},12,40,true,[.80,.09,.05],2,0,1)
  },
  waffle({sheet,ball,tube,leaf,disc}){
   sheet((u,v)=>{const a=v*TAU,r=Math.min(1,u*1.12)*1.26*(1+.02*S(a*9)),x=r*C(a),z=r*S(a),g=Math.max(bump(.45,.8,Math.abs(S(x*6.2))),0)*Math.max(bump(.45,.8,Math.abs(S(z*6.2))),0),e=u>.89?(1-u)/.11:1;return [x,(.32-.17*g*bump(1.2,1.05,r))*e+.02,z]},84,132,true,p=>mix([.94,.66,.28],[.62,.34,.11],bump(.30,.16,p[1])*.9+.15*wob(p[0]*3,p[2]*3)),0,.18,.45)
   ball([.0,.58,-.05],[.46,.42,.46],[1,.965,.88],1.2,.25,.4);disc([0,.36,-.05],.56,.05,[1,.965,.88],1.1,.1,.5,a=>1+.1*S(a*5))
   for(let i=0;i<5;i++)tube(u=>[-1.05+u*2.1,.37+(Math.hypot(-1.05+u*2.1,-.7+i*.35)<.46?Math.sqrt(.46**2-Math.hypot(-1.05+u*2.1,-.65+i*.35)**2)*.95+.22:0),-.7+i*.35+.16*S(u*13+i)],.032,[.44,.20,.05],1.6,0,1,44,6);
   [[.72,.45],[.62,-.55],[-.70,.42]].forEach(([x,z],i)=>ball([x,.45,z],[.17,.15,.17],i===1?[.22,.24,.52]:[.86,.10,.12],1.9,.1,.8));leaf([.1,1.0,-.1],.16,.09,.6,HERB,2.1)
  },
  taco({sheet,ball,leaf,slab}){
   for(const [oz,l] of [[-.55,0],[.52,.7]]){
    sheet((u,v)=>{const x=(u*2-1)*1.16,H=.88*Math.sqrt(Math.max(0,1-(x/1.17)**2)),t=v*2-1,k=Math.abs(t);return [x,.05+H*k**1.25+.012*S(x*17+t*9),oz+Math.sign(t)*.37*Math.min(1,k*1.9)**.7*(H/.88*.6+.4)]},40,34,false,p=>{const n=wob(p[0]*7,p[1]*7,p[2]*5);return n>.36?[.62,.38,.14]:mix([.98,.84,.48],[.92,.68,.30],.5+n)},l,.2,.25)
    for(let i=0;i<22;i++){const x=(rnd()*2-1)*.85,h=.42+.36*Math.sqrt(1-(x/1.1)**2);slab([x,h,oz+(rnd()-.5)*.34],[.15,.07,.09],mix([.58,.28,.13],[.76,.42,.20],rnd()),l+.5,.6,.5,rnd()*3,.5)}
    for(let i=0;i<20;i++){const x=(rnd()*2-1)*.8,h=.56+.38*Math.sqrt(1-(x/1.05)**2);i%2?slab([x,h,oz+(rnd()-.5)*.32],[.055,.045,.055],i%4===1?[.99,.97,.96]:RED,l+.9,0,.6,rnd()*3,.4):leaf([x,h,oz+(rnd()-.5)*.36],.12,.07,rnd()*6,HERB,l+1)}}
   ball([1.25,.20,0],[.19,.17,.26],[.52,.74,.18],1.6,.05,.7)
  },
  clinking_beer_mugs({lathe,sheet,tube,ball}){
   for(const [ox,s,l] of [[-.66,-1,0],[.66,1,.5]]){
    sheet((u,v)=>{const a=v*TAU,r=.50*(1-.05*S(u*Math.PI))+(u<.06?.05:0),f=1+.028*Math.abs(S(a*5));return [ox+r*f*C(a),.04+u*1.12,r*f*S(a)]},22,60,true,(p,u)=>u<.09?[.93,.90,.80]:mix([.98,.66,.10],[.92,.50,.05],.5+.5*C(Math.atan2(p[2],p[0]-ox)*10)*.6),l,0,1)
    tube(u=>{const a=(u-.5)*2.9;return [ox+s*(.48+.36*C(a)),.60+.34*S(a),0]},.075,[.95,.88,.68],l,0,1,24,10)
    ball([ox,1.17,0],[.53,.17,.53],[1,.985,.95],l+.9,.05,.3);for(let i=0;i<14;i++){const a=i*2.4,q=.42*Math.sqrt((i+.5)/14);ball([ox+q*C(a),1.27+.05*rnd(),q*S(a)],.12+.06*rnd(),[1,.99,.96],l+1,.05,.3)}
    sheet((u,v)=>[ox+.525*C(1.2*s+v*.45+1),1.16-u*.34*S(v*Math.PI),.525*S(1.2*s+v*.45+1)],8,10,false,[1,.985,.95],l+1,0,.4)}
  },
  pancakes({disc,slab,sheet,ball,leaf}){
   for(let i=0;i<4;i++)disc([.05*S(i*2.2),.13+i*.205,.05*C(i*3)],1.12-.02*i,.112,p=>{const r=Math.hypot(p[0],p[2]),y=(p[1]-.13-i*.205)/.112;return Math.abs(y)<.55?[.99,.88,.62]:r>1.0?[.90,.62,.28]:mix([.80,.48,.18],[.66,.35,.11],.5+wob(p[0]*4+i,p[2]*4))},i*.45,.12,.3,a=>1+.015*S(a*3+i),.3)
   sheet((u,v)=>{const a=v*TAU,ed=.86+.12*S(a*3+1)+.08*S(a*5),d=ed+.26*Math.max(0,S(a*4+.5))**3,r=u*d*1.05,dr=Math.max(0,r-1.09);return [Math.min(r,1.15)*C(a)+.02,.875-dr*3.4,Math.min(r,1.15)*S(a)]},34,90,true,[.62,.28,.05],1.9,0,1)
   slab([0,.98,0],[.22,.09,.20],[1,.90,.50],2.3,0,.7,.5,.3);[[.45,.28],[.52,-.18],[-.48,.32],[-.30,-.48]].forEach(([x,z],i)=>ball([x,.98,z],.125,i%2?[.20,.22,.50]:[.86,.10,.14],2.4,.1,.7));leaf([.14,1.10,-.14],.15,.08,2,HERB,2.5)
  },
  bread({sheet,lathe}){ // a sourdough and three canelés
   sheet((u,v)=>{const f=(u-.5)*Math.PI,q=v*TAU,r=.92*pw(C(f),.6);return [-.42+r*C(q)*1.02,.40+.42*pw(S(f),.75)*(f<0?.9:1.05),-.28+r*S(q)*.86]},36,56,true,p=>{const x=p[0]+.42,z=p[2]+.28,cut=Math.abs(z-.18*S(x*2.2))<.085*(1-(x/.85)**2)&&p[1]>.6,b=Math.abs(S((x*.7+z)*11))<.16&&p[1]>.55;return cut?[.97,.86,.62]:b?[.96,.90,.80]:mix([.72,.42,.17],[.42,.21,.08],.5+wob(p[0]*4,p[2]*4)*1.2)},0,.5,.2)
   for(const [ox,oz,l] of [[.85,-.15,.6],[.62,.72,1],[-.18,.92,1.4]])sheet((u,v)=>{const a=v*TAU,fl=1+.075*C(a*12)*bump(0,.1,u)*bump(.97,.80,u),r=u<.80?.36-.09*u/.8:.27*(1-(u-.8)/.2);return [ox+r*fl*C(a),u<.80?.03+u/.8*.60:.63-.09*S((u-.8)/.2*1.57),oz+r*fl*S(a)]},26,84,true,(p,u)=>mix([.40,.17,.05],[.22,.085,.03],u),l,.08,1)
  },
  custard({bowl,top,ball,scatter,tube}){
   bowl([.95,.95,.96],[.95,.95,.96]);top([0,0,0],1.27,(u,a)=>.68+.02*wob(u*8,a*4)+.05*(1-u),p=>{const n=wob(p[0]*6,p[2]*6,1)+wob(p[0]*15,p[2]*15)*.5,q=Math.hypot(p[0],p[2]);return q<.72&&n>-.02?mix([.86,.62,.36],[.56,.29,.11],n*1.7):[.99,.955,.86]},.4,.5,.5)
   scatter(70,1.1,.72,(x,y,z,i,a)=>ball([x,y,z],[.07,.03,.034],[1,.975,.90],.5,0,.5));for(const [t,z] of [[.35,.1],[-.25,.28]])tube(u=>[-.55+u*1.2,.83+(u-.5)*t*.3,z-.1+(u-.5)*t],.055,[.50,.25,.10],1.6,.35,.2,12,10)
  },
  fork_and_knife_with_plate({slab,tube,sheet}){
   const steel=[.78,.79,.82];tube(u=>[-.50,.13+.05*S(u*3.1),1.25-u*1.55],u=>.075-.025*S(u*3.1),steel,.3,0,1,20,10);sheet((u,v)=>[-.50+(v-.5)*(.16+.24*bump(0,.6,u)),.14-.05*S(u*3.1),-.28-u*.34],10,8,false,steel,.3,0,1)
   for(let i=0;i<4;i++)tube(u=>[-.65+i*.10,.14+.05*S(u*2),-.60-u*.62],u=>.034-.016*u,steel,.3,0,1,10,8)
   tube(u=>[.50,.13,1.25-u*1.1],u=>.085-.02*u,steel,1,0,1,14,10);sheet((u,v)=>[.50+(v-.35)*.34*Math.sqrt(1-Math.max(0,(u-.55)/.45)**2),.14,.18-u*1.45],20,6,false,steel,1,0,1)
  }
 }
 return Object.fromEntries(Object.entries(R).map(([k,f])=>[k,m=>f(kit(m))]))
}
