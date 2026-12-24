/* ===== CINEMATIC LAYER: live 3D airspace, generated score, radio sound, decode headings ===== */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,R=Math.random;
const stage=document.getElementById('stage'),vp=document.getElementById('vp'),cv=document.getElementById('gl3'),sky=document.getElementById('sky'),pill=document.getElementById('sndpill');
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
/* scale: 1 NM = 25 units across, 1,000 ft = 30 units up (vertical exaggerated so the layers read) */
const NM=25,KFT=50;
const AP={B:[0,0],C:[1700,-650],D:[-1500,700],E:[950,1250]};
const SUA={P:[-1950,-350],R:[-650,-1700],W:[-3200,0],MOA:[1150,-2000],A:[-1700,1750],NSA:[1950,1050],TFR:[350,1550],CFA:[-2300,-1350]};
/* group ids */
const Gi={stars:0,ground:1,A:2,B:3,C:4,D:5,E:6,G:7,veil:8,P:9,R:10,W:11,MOA:12,A2:13,NSA:14,TFR:15,MTR:16,ADIZ:17,TRSA:18,SFRA:19,VFR:20,JUMP:21,TRAF:22,AP:23};
const NG=24;
let G=null;
function glInit(){
  if(!window.THREE)return;
  let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  rd.setPixelRatio(1);rd.setSize(1600,900,false);rd.setClearColor(0,0);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(48,16/9,1,40000);
  const P=[],C=[],SZ=[],AX=[];
  const add=(x,y,z,c,s,g,k=0,ph=rnd())=>{P.push(x,y,z);C.push(c[0],c[1],c[2]);SZ.push(s);AX.push(g,k,ph,0)};
  const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
  const COL={A:hex('#9b7bff'),B:hex('#3d8bff'),C:hex('#e04bd8'),D:hex('#4fc3ff'),E:hex('#ff8fd0'),G:hex('#aab6c6'),blue:hex('#5b8cff'),mag:hex('#e04bd8'),red:hex('#ff3b4f'),amb:hex('#ffb547'),wht:[1,1,1]};
  /* primitives made of glowing points */
  const ring=(cx,cz,r,y,g,c,s=3.2,dash=0)=>{const n=Math.max(24,Math.round(TAU*r/7));for(let i=0;i<n;i++){if(dash&&(i%dash)>=dash/2)continue;const a=i/n*TAU;add(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r,c,s,g)}};
  const vline=(x,z,y0,y1,g,c,s=2.6)=>{for(let y=y0;y<=y1;y+=7)add(x,y,z,c,s,g)};
  const seg=(a,b,g,c,s=3,step=7,dash=0)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(2,Math.round(d/step));for(let i=0;i<=n;i++){if(dash&&(i%dash)>=dash/2)continue;const u=i/n;add(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,c,s,g)}};
  const haze=(cx,cz,r,y0,y1,g,c,n)=>{for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r;add(cx+Math.cos(a)*d,y0+rnd()*(y1-y0),cz+Math.sin(a)*d,[c[0]*.04,c[1]*.04,c[2]*.04],70+rnd()*60,g,1)}};
  const cyl=(cx,cz,r,y0,y1,g,c,dash=0,nv=10)=>{ring(cx,cz,r,y0,g,c,3.2,dash);ring(cx,cz,r,y1,g,c,3.2,dash);for(let i=0;i<nv;i++){const a=i/nv*TAU;vline(cx+Math.cos(a)*r,cz+Math.sin(a)*r,y0,y1,g,c,2.2)}haze(cx,cz,r,y0,y1,g,c,Math.round(r*r*(y1-y0)/9e5)+20)};
  const box=(cx,cz,w,d,y0,y1,g,c,hatch=1)=>{const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([a,b,e,f])=>{seg([a,y0,b],[e,y0,f],g,c);seg([a,y1,b],[e,y1,f],g,c)});[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].forEach(([x,z])=>vline(x,z,y0,y1,g,c,2.6));
    if(hatch)for(let t=0;t<w+d;t+=34){const p0=[x0+Math.min(t,w),z0+Math.max(0,t-w)],p1=[x0+Math.max(0,t-d),z0+Math.min(t,d)];seg([p0[0],y1,p0[1]],[p1[0],y1,p1[1]],g,[c[0]*.6,c[1]*.6,c[2]*.6],2.2,9)}
    for(let i=0;i<Math.round(w*d/9000);i++)add(x0+rnd()*w,y0+rnd()*(y1-y0),z0+rnd()*d,[c[0]*.07,c[1]*.07,c[2]*.07],80+rnd()*60,g,1)};
  /* stars */
  for(let i=0;i<1500;i++){const u=rnd()*TAU,v=Math.acos(rnd()*.9),r=20000;add(Math.cos(u)*Math.sin(v)*r,Math.cos(v)*r*.7+500,Math.sin(u)*Math.sin(v)*r,rnd()<.2?[.75,.85,1]:[1,1,1],1.2+rnd()*2,Gi.stars,2)}
  /* ground: land grid, coastline, water, city lights */
  const coast=z=>-2600+Math.sin(z*.0012)*220;
  for(let i=0;i<110;i++)for(let j=0;j<110;j++){const x=-4400+i*80+(rnd()-.5)*24,z=-4400+j*80+(rnd()-.5)*24;if(x<coast(z)){if(rnd()<.25)add(x,0,z,[.05,.12,.24],2.4,Gi.ground,0);continue}add(x,0,z,[.08,.13,.12],2.6,Gi.ground,0)}
  for(let z=-4400;z<4400;z+=22)add(coast(z),1,z,[.35,.55,.75],2.6,Gi.ground,0);
  [[0,0,620,1400],[1700,-650,260,420],[-1500,700,200,300],[950,1250,140,160],[-700,-300,260,300]].forEach(([cx,cz,r,n])=>{for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r,w=rnd();add(cx+Math.cos(a)*d,1,cz+Math.sin(a)*d,w<.6?[1,.62,.26]:w<.85?[1,.92,.8]:[.6,.78,1],2+rnd()*3,Gi.ground,0)}});
  /* airports: runway light pairs and beacons */
  Object.entries(AP).forEach(([k,[x,z]],idx)=>{const a=idx*.7;for(let i=-10;i<=10;i++){const u=i*9;add(x+Math.cos(a)*u-Math.sin(a)*5,2,z+Math.sin(a)*u+Math.cos(a)*5,[1,1,.9],3,Gi.AP,0);add(x+Math.cos(a)*u+Math.sin(a)*5,2,z+Math.sin(a)*u-Math.cos(a)*5,[1,1,.9],3,Gi.AP,0)}add(x+20,14,z+20,[.3,1,.55],7,Gi.AP,3)});
  /* Class A: floor sheet at 18,000 and a thinner one higher to suggest FL600 */
  for(let i=0;i<60;i++)for(let j=0;j<60;j++){const x=-4200+i*142,z=-4200+j*142;add(x,18*KFT,z,COL.A,3.4,Gi.A,0);if(i%2===0&&j%2===0)add(x,30*KFT,z,[COL.A[0]*.6,COL.A[1]*.6,COL.A[2]*.6],2.6,Gi.A,0)}
  /* Class B: three-tier upside-down wedding cake (stylised) */
  {const [x,z]=AP.B,top=10*KFT;[[10,0],[20,3],[30,6]].forEach(([r,f],i)=>{const rr=r*NM;ring(x,z,rr,f*KFT,Gi.B,COL.B,3.6);ring(x,z,rr,top,Gi.B,COL.B,3.6);for(let k=0;k<16;k++){const a=k/16*TAU;vline(x+Math.cos(a)*rr,z+Math.sin(a)*rr,f*KFT,top,Gi.B,COL.B,2.2)}if(i)ring(x,z,[10,20][i-1]*NM,f*KFT,Gi.B,COL.B,3.2)});haze(x,z,30*NM,0,top,Gi.B,COL.B,700)}
  /* Mode C veil 30 NM, dashed, near the surface */
  ring(AP.B[0],AP.B[1],30*NM+18,4,Gi.veil,[.45,.65,1],3,6);ring(AP.B[0],AP.B[1],30*NM+18,10*KFT,Gi.veil,[.45,.65,1],2.4,6);
  /* Class C: 5 NM core SFC-4,000 + 10 NM shelf 1,200-4,000 */
  {const [x,z]=AP.C;cyl(x,z,5*NM,0,4*KFT,Gi.C,COL.C,0,10);ring(x,z,10*NM,1.2*KFT,Gi.C,COL.C);ring(x,z,10*NM,4*KFT,Gi.C,COL.C);for(let k=0;k<14;k++){const a=k/14*TAU;vline(x+Math.cos(a)*10*NM,z+Math.sin(a)*10*NM,1.2*KFT,4*KFT,Gi.C,COL.C,2.2)}haze(x,z,10*NM,1.2*KFT,4*KFT,Gi.C,COL.C,160)}
  /* Class D: ~4 NM SFC-2,500, dashed; TRSA rings around it */
  {const [x,z]=AP.D;cyl(x,z,4*NM,0,2.5*KFT,Gi.D,COL.D,6,10);[[9,2.5,6],[14,4,7]].forEach(([r,f,t])=>{ring(x,z,r*NM,f*KFT*.6,Gi.TRSA,[.85,.88,.95],2.6);ring(x,z,r*NM,t*KFT*.9,Gi.TRSA,[.85,.88,.95],2.6)})}
  /* Class E: surface area dashed + 700 ft vignette + 1,200 ft floor sheet everywhere */
  {const [x,z]=AP.E;cyl(x,z,4*NM,0,7,Gi.E,COL.E,6,8);for(let r=4*NM;r<9*NM;r+=7)ring(x,z,r,.7*KFT,Gi.E,[COL.E[0]*(1-(r/NM-4)/6),COL.E[1]*(1-(r/NM-4)/6),COL.E[2]*(1-(r/NM-4)/6)],2.2,0);
    for(let i=0;i<70;i++)for(let j=0;j<70;j++){const px=-4200+i*122+(j%2)*61,pz=-4200+j*122;if(px<coast(pz)-900)continue;add(px,1.2*KFT,pz,[COL.E[0]*.55,COL.E[1]*.55,COL.E[2]*.55],2.4,Gi.E,0)}}
  /* Class G: low haze below the E floor */
  for(let i=0;i<1800;i++){const x=-4200+rnd()*8400,z=-4200+rnd()*8400;if(x<coast(z))continue;add(x,rnd()*1.1*KFT,z,[.04,.045,.055],90+rnd()*60,Gi.G,1)}
  /* special use airspace */
  cyl(...SUA.P,2.5*NM,0,2*KFT,Gi.P,COL.blue,0,8);
  box(...SUA.R,24*NM,16*NM,0,10*KFT,Gi.R,COL.blue);
  box(...SUA.W,26*NM,60*NM,0,12*KFT,Gi.W,COL.mag);
  box(...SUA.MOA,36*NM,20*NM,.5*KFT,17.99*KFT,Gi.MOA,COL.mag);
  box(...SUA.A,20*NM,14*NM,0,5*KFT,Gi.A2,COL.mag);
  cyl(...SUA.NSA,5*NM,0,3*KFT,Gi.NSA,COL.mag,4,8);
  cyl(...SUA.TFR,3*NM,0,3*KFT,Gi.TFR,COL.red,0,14);
  /* ADIZ curtain offshore */
  for(let z=-4400;z<4400;z+=14){if((z/14|0)%6<3){const x=coast(z)-1500;add(x,6,z,COL.blue,3,Gi.ADIZ);add(x,6*KFT,z,[COL.blue[0]*.5,COL.blue[1]*.5,COL.blue[2]*.5],2.4,Gi.ADIZ)}}
  /* MTR route (low level) */
  const MTRP=[[-3800,1.2*KFT,2600],[-1400,1.2*KFT,2300],[0,1.2*KFT,3400],[2400,1.2*KFT,2600],[3800,1.2*KFT,800]];
  for(let i=0;i<MTRP.length-1;i++)seg(MTRP[i],MTRP[i+1],Gi.MTR,[.85,.9,1],2.6,10,4);
  /* published VFR flyway under the Class B shelves */
  const VFRP=[[-1400,2.2*KFT,-900],[-500,2.2*KFT,-600],[500,2.2*KFT,-640],[1300,2.2*KFT,-300]];
  for(let i=0;i<VFRP.length-1;i++)seg(VFRP[i],VFRP[i+1],Gi.VFR,[1,.4,.5],3,9,3);
  /* SFRA ring and FRZ around the primary airport */
  ring(AP.B[0],AP.B[1],32*NM,2,Gi.SFRA,[.35,.6,1],4.5);ring(AP.B[0],AP.B[1],15*NM,2,Gi.SFRA,[1,.35,.45],4);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  geo.setAttribute('size',new THREE.Float32BufferAttribute(SZ,1));geo.setAttribute('aux',new THREE.Float32BufferAttribute(AX,4));
  const U={uT:{value:0},uScale:{value:965},uGain:{value:1},uVis:{value:new Array(NG).fill(0)},uHi:{value:new Array(NG).fill(0)}};
  const VS=`attribute vec3 color;attribute float size;attribute vec4 aux;uniform float uT,uScale,uGain;uniform float uVis[${NG}],uHi[${NG}];varying vec3 vC;varying float vA,vK;
    void main(){vec3 p=position;int g=int(aux.x+.5);float k=aux.y,ph=aux.z,vis=0.,hi=0.;for(int i=0;i<${NG};i++){if(i==g){vis=uVis[i];hi=uHi[i];}}
      float a=1.;if(k>1.5&&k<2.5)a*=.5+.5*sin(uT*(1.+ph*3.)+ph*40.);if(k>2.5&&k<3.5)a*=step(.5,fract(uT*.75+ph));
      if(g==15)a*=.65+.35*sin(uT*4.);
      vec3 col=color*(1.+hi*(1.4+.6*sin(uT*3.2+p.y*.02)));
      vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;
      vC=col;vK=k;vA=a*vis*uGain;
      if(k>.5&&k<1.5){vA*=smoothstep(30.,300.,d);vC=color*(1.+hi*.5);}
      float ps=(k>1.5&&k<2.5)?size:(k>.5&&k<1.5)?min(size*uScale/max(d,1.),360.):clamp(size*(uScale/max(d,1.))*.55+size*.45,1.2,40.);
      gl_PointSize=(vA<.003||d<2.)?0.:ps;gl_Position=projectionMatrix*mv;}`;
  const FS=`varying vec3 vC;varying float vA,vK;void main(){vec2 c=gl_PointCoord*2.-1.;float r2=dot(c,c);if(r2>1.)discard;vec3 col;
      if(vK>.5&&vK<1.5)col=vC*max(exp(-r2*3.)-.05,0.)*vA;else{col=vC*(exp(-r2*14.)*1.25+exp(-r2*3.)*.45)*vA;}
      gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));}`;
  const mk=()=>new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
  sc.add(new THREE.Points(geo,mk()));
  /* live traffic, parachutists and fast movers, updated on the CPU */
  const TR=[],TL=9;
  const circ=(cx,cz,r,alt,sp,c)=>TR.push({f:t=>{const a=t*sp;return[cx+Math.cos(a)*r,alt,cz+Math.sin(a)*r]},c});
  const path=(pts,sp,c)=>{let L=0;const seglen=pts.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1],p[2]-pts[i][2]);L+=d;return d});TR.push({f:t=>{let s=(t*sp)%L;for(let i=0;i<seglen.length;i++){if(s<=seglen[i]){const u=s/seglen[i],a=pts[i],b=pts[i+1];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]}s-=seglen[i]}return pts[0]},c})};
  for(let i=0;i<9;i++)circ(AP.B[0],AP.B[1],(6+i*2.6)*NM,(2+i*.9)*KFT,(i%2?1:-1)*(.05+i*.006),[.4,.95,1]);
  for(let i=0;i<4;i++)circ(AP.C[0],AP.C[1],(3+i*2)*NM,(1.5+i*.6)*KFT,(i%2?1:-1)*.09,[.4,.95,1]);
  for(let i=0;i<3;i++)circ(AP.D[0],AP.D[1],(1.5+i)*NM,(.8+i*.4)*KFT,(i%2?1:-1)*.16,[.4,.95,1]);
  circ(AP.E[0],AP.E[1],2*NM,.9*KFT,.2,[.4,.95,1]);
  for(let i=0;i<6;i++){const z=-3600+i*1300;path([[-4200,(7+i*1.5)*KFT,z],[4200,(7+i*1.5)*KFT,z+500]],180+i*20,[.4,.95,1])}
  for(let i=0;i<5;i++){const z=-3000+i*1500;path([[4200,(20+i*3)*KFT,z],[-4200,(20+i*3)*KFT,z-400]],320,[.75,.65,1])}
  const mo=SUA.MOA;for(let i=0;i<2;i++)circ(mo[0],mo[1],(4+i*3)*NM,(6+i*5)*KFT,(i?1:-1)*.55,[1,.45,.9]);
  path(MTRP,720,[1,.85,.5]);path(MTRP.slice().reverse(),640,[1,.85,.5]);
  path(VFRP,140,[1,.6,.65]);
  const JN=40,J=[];for(let i=0;i<JN;i++)J.push({x:AP.E[0]+(R()-.5)*160,z:AP.E[1]+(R()-.5)*160,o:R()});
  const NT=TR.length*TL+JN,tp=new Float32Array(NT*3),tc=new Float32Array(NT*3),ts=new Float32Array(NT),ta=new Float32Array(NT*4);
  TR.forEach((o,i)=>{for(let j=0;j<TL;j++){const q=i*TL+j,f=1-j/TL;tc.set([o.c[0]*f,o.c[1]*f,o.c[2]*f],q*3);ts[q]=j?3.2:7;ta.set([Gi.TRAF,0,0,0],q*4)}});
  for(let i=0;i<JN;i++){const q=TR.length*TL+i;tc.set([1,.8,.3],q*3);ts[q]=4;ta.set([Gi.JUMP,0,0,0],q*4)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('color',new THREE.BufferAttribute(tc,3));tg.setAttribute('size',new THREE.BufferAttribute(ts,1));tg.setAttribute('aux',new THREE.BufferAttribute(ta,4));
  const tpts=new THREE.Points(tg,mk());tpts.frustumCulled=false;sc.add(tpts);
  /* camera: orbit around a target */
  const T={c:[0,200,0],r:3600,h:1700,sp:.03,v:new Array(NG).fill(0),hi:new Array(NG).fill(0),flash:''};
  const cur={p:new THREE.Vector3(0,3000,7000),l:new THREE.Vector3(0,200,0)};let last=performance.now(),t0=last,ang=.6;
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;U.uT.value=t;ang+=dt*T.sp*(RM?.3:1);
    const k=1-Math.exp(-dt*(RM?6:1.1)),k2=1-Math.exp(-dt*1.6);
    const tgt=new THREE.Vector3(T.c[0]+Math.cos(ang)*T.r,T.h,T.c[2]+Math.sin(ang)*T.r);
    cur.p.lerp(tgt,k);cur.l.lerp(new THREE.Vector3(T.c[0],T.c[1],T.c[2]),k);cam.position.copy(cur.p);cam.lookAt(cur.l);
    const vv=U.uVis.value,hh=U.uHi.value,flash=G.flash;
    for(let i=0;i<NG;i++){const hv=flash&&flash===i?1:T.hi[i];vv[i]+=((flash===i?1:T.v[i])-vv[i])*k2;hh[i]+=(hv-hh[i])*k2}
    TR.forEach((o,i)=>{for(let j=0;j<TL;j++){const p=o.f(t-j*.18);tp.set(p,(i*TL+j)*3)}});
    J.forEach((p,i)=>{const u=(t*.05+p.o)%1;tp.set([p.x+Math.sin(t+i)*6,(1-u)*12*KFT,p.z],(TR.length*TL+i)*3)});
    tg.attributes.position.needsUpdate=true;
    rd.render(sc,cam);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  G={flash:null,set(st){Object.assign(T,st)}};
}
try{glInit()}catch(e){console.warn(e);G=null}

/* ---------- music + radio sound ---------- */
const A={c:null,on:false,muted:false,e:.3,s:0,nx:0,ch:0};
const CH=[[57,60,64,71],[53,57,60,64],[50,53,57,64],[52,56,59,64]],BS=[45,41,38,40];
const fq=m=>440*Math.pow(2,(m-69)/12);
function aInit(){
  if(A.c)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=new AC();A.c=c;A.out=c.createGain();A.out.gain.value=0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;A.out.connect(comp);comp.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;A.noise=nb;
  const len=c.sampleRate*3.4|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.pow(1-i/len,2.5)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.42;A.rev.connect(rg);rg.connect(A.out);
  A.dl=c.createDelay(1.5);A.dl.delayTime.value=.5;const fb=c.createGain();fb.gain.value=.34;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2200;A.dl.connect(df);df.connect(fb);fb.connect(A.dl);df.connect(A.out);
  A.padF=c.createBiquadFilter();A.padF.type='lowpass';A.padF.frequency.value=600;const pg=c.createGain();pg.gain.value=.15;A.padF.connect(pg);pg.connect(A.out);pg.connect(A.rev);
  A.arp=c.createGain();A.arp.gain.value=.065;A.arp.connect(A.out);A.arp.connect(A.dl);A.arp.connect(A.rev);
  A.dr=c.createGain();A.dr.gain.value=.42;A.dr.connect(A.out);
  A.bF=c.createBiquadFilter();A.bF.type='lowpass';A.bF.frequency.value=250;const bg=c.createGain();bg.gain.value=.22;A.bF.connect(bg);bg.connect(A.out);
  const eo=c.createOscillator();eo.type='sawtooth';eo.frequency.value=82;const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=160;const eg=c.createGain();eg.gain.value=.025;eo.connect(ef);ef.connect(eg);eg.connect(A.out);eo.start();
  A.nx=c.currentTime+.15;setInterval(tick,25);
}
function src(t,d){const s=A.c.createBufferSource();s.buffer=A.noise;s.loop=true;s.start(t);s.stop(t+d);return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function pad(ci,t,dur){const c=A.c;CH[ci].forEach(n=>[-7,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fq(n);o.detune.value=dt;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+2);g.gain.setValueAtTime(.05,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2.6);o.connect(g);g.connect(A.padF);o.start(t);o.stop(t+dur+2.7)}))}
function pluck(f,t,e){const c=A.c,o=c.createOscillator();o.type='triangle';o.frequency.value=f;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(800+e*3400,t);lp.frequency.exponentialRampToValueAtTime(300,t+.3);const g=c.createGain();env(g,t,.004,.5,.3);o.connect(lp);lp.connect(g);g.connect(A.arp);o.start(t);o.stop(t+.4)}
function kick(t){const c=A.c,o=c.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);const g=c.createGain();env(g,t,.002,.85,.4);o.connect(g);g.connect(A.dr);o.start(t);o.stop(t+.5)}
function hat(t,d){const c=A.c,s=src(t,d+.05),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7600;const g=c.createGain();env(g,t,.001,.18,d);s.connect(hp);hp.connect(g);g.connect(A.dr)}
function bass(f,t,d){const c=A.c,o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();env(g,t,.01,.55,d);o.connect(g);g.connect(A.bF);o.start(t);o.stop(t+d+.1)}
function sched(s,t,e){if(s%32===0){A.ch=(s/32)%4;pad(A.ch,t,60/(80+e*40)*8)}const ch=CH[A.ch];
  if(e>.2){const ev=e>.6?1:2;if(s%ev===0){const seq=[0,2,1,3,2,1,3,0];pluck(fq(ch[seq[((s/ev)|0)%8]]+12),t,e)}}
  if(e>.3&&s%8===0)bass(fq(BS[A.ch]),t,.6);if(e>.5&&s%4===0)kick(t);if(e>.6&&s%4===2)hat(t,.06);if(e>.75&&s%2===1)hat(t,.025)}
function tick(){if(!A.c)return;const sp=60/(80+A.e*40)/4;while(A.nx<A.c.currentTime+.12){sched(A.s,A.nx,A.e);A.nx+=sp;A.s++}}
const now=()=>A.c.currentTime;
function setE(e){A.e=e;if(!A.c)return;const t=now();A.padF.frequency.setTargetAtTime(400+e*e*3500,t,1.2);A.dl.delayTime.setTargetAtTime(60/(80+e*40)*.75,t,.4)}
function squelch(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.2),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=2.5;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14,t+.005);g.gain.setValueAtTime(.14,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.15);s.connect(bp);bp.connect(g);g.connect(A.out)}
function whoosh(v){if(!A.on)return;const c=A.c,t=now(),s=src(t,1.1),bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(3600,t+.7);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(bp);bp.connect(g);g.connect(A.out);g.connect(A.rev)}
function chime(){if(!A.on)return;const c=A.c,t=now();[[659,0],[523,.38]].forEach(([f,d])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();env(g,t+d,.005,.3,.9);o.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t+d);o.stop(t+d+1.1)})}
function ping(){if(!A.on)return;const c=A.c,t=now(),o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(1320,t);o.frequency.exponentialRampToValueAtTime(1180,t+1.2);const g=c.createGain();env(g,t,.004,.24,1.6);o.connect(g);g.connect(A.out);g.connect(A.rev);g.connect(A.dl);o.start(t);o.stop(t+1.8);whoosh(.1)}
function jet(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(250,t);lp.frequency.exponentialRampToValueAtTime(3200,t+.9);lp.frequency.exponentialRampToValueAtTime(380,t+2.4);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function wind(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.4),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=4;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.33,t+.9);g.gain.linearRampToValueAtTime(0,t+2.2);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function alarm(){if(!A.on)return;const c=A.c,t=now();[0,.32].forEach((d,i)=>{const o=c.createOscillator();o.type='square';o.frequency.value=i?620:880;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;const g=c.createGain();env(g,t+d,.01,.07,.26);o.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t+d);o.stop(t+d+.32)})}
function ttick(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.03),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200+R()*900;bp.Q.value=6;const g=c.createGain();env(g,t,.001,.1,.02);s.connect(bp);bp.connect(g);g.connect(A.out)}
function sound(on){
  if(on){aInit();if(!A.c)return;A.c.resume&&A.c.resume();A.on=true;A.muted=false;A.out.gain.cancelScheduledValues(now());A.out.gain.setTargetAtTime(.8,now(),.6);setE(A.e)}
  else{A.muted=true;if(A.c){A.on=false;A.out.gain.setTargetAtTime(0,now(),.2)}}
  pill.textContent=A.on?'♪ Sound on · M to mute':'♪ Sound off · M to turn on';pill.classList.add('show');clearTimeout(pill._t);pill._t=setTimeout(()=>pill.classList.remove('show'),2600)}
window.WX={tick:ttick,ping};
const first=()=>{if(!A.c&&!A.muted)sound(true)};
addEventListener('pointerdown',first,{once:true});
addEventListener('keydown',e=>{if(e.key==='m'||e.key==='M'){if(e.target.matches&&e.target.matches('input,textarea'))return;sound(!A.on);return}first()});
pill.addEventListener('click',e=>{e.stopPropagation();sound(!A.on)});
setTimeout(()=>{if(!A.c)pill.classList.add('show')},600);

/* ---------- decode headings ---------- */
const CHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-';
function decode(h){if(RM)return;const nodes=[];const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.textContent.trim())nodes.push([n,n.textContent]);
  const D=620,th=nodes.map(([n,s])=>[...s].map((c,i)=>(i/s.length)*.6+R()*.4));let t0=0;
  const run=now=>{if(!h.isConnected)return;if(!t0)t0=now;const f=(now-t0)/D;nodes.forEach(([n,s],j)=>{let o='';for(let i=0;i<s.length;i++){const c=s[i];o+=(c===' '||f>=th[j][i])?c:CHS[(R()*CHS.length)|0]}n.textContent=o});if(f<1)requestAnimationFrame(run);else nodes.forEach(([n,s])=>n.textContent=s)};
  setTimeout(()=>requestAnimationFrame(run),140)}

/* ---------- airspace direction for every slide ---------- */
const base=()=>{const v=new Array(NG).fill(0);[Gi.stars,Gi.ground,Gi.AP,Gi.TRAF].forEach(i=>v[i]=1);return v};
const CLS3={A:{c:[0,18*KFT,0],r:4200,h:28*KFT,sp:.025},B:{c:[0,4*KFT,0],r:2300,h:14*KFT,sp:.04},C:{c:[1700,2*KFT,-650],r:950,h:7*KFT,sp:.06},D:{c:[-1500,1*KFT,700],r:640,h:4*KFT,sp:.07},E:{c:[950,1*KFT,1250],r:1100,h:4.5*KFT,sp:.05},G:{c:[300,.6*KFT,1000],r:1400,h:1.4*KFT,sp:.04}};
function scene(sl){const n=sl.g3||0,v=base(),hi=new Array(NG).fill(0);let cam={c:[0,300,0],r:4300,h:2200,sp:.03},sky='night',e=.3;
  const show=(...ks)=>ks.forEach(k=>v[Gi[k]]=1),dim=(x,...ks)=>ks.forEach(k=>v[Gi[k]]=Math.max(v[Gi[k]],x)),H=(...ks)=>ks.forEach(k=>hi[Gi[k]]=1);
  if(sl.sec===0){dim(.6,'A','B','C','D','E');sky='blue';e=.28}
  if(n===1){cam={c:[0,300,0],r:5200,h:3000,sp:.03};dim(.8,'A','B','C','D','E','MOA','R','TFR');e=.3}
  if(sl.sec===1){sky='blue';e=.36+(sl.cls?'ABCDEG'.indexOf(sl.cls)*.05:.1)}
  if(n===5){dim(.85,'A','B','C','D','E','G');cam={c:[0,400,0],r:5000,h:2600,sp:.03}}
  if(sl.cls){const i='ABCDEG'.indexOf(sl.cls);'ABCDEG'.slice(0,i+1).split('').forEach(k=>dim(.45,k));show(sl.cls);H(sl.cls);cam=CLS3[sl.cls];if(sl.cls==='B')show('veil');if(sl.cls==='G')dim(.6,'E')}
  if(n===12){dim(.7,'A','B','C','D','E','G');e=.5}
  if(n===13){show('veil','A','B','C');dim(.4,'E');H('veil');cam={c:[0,4*KFT,0],r:2800,h:16*KFT,sp:.035};e=.55}
  if(n===14){dim(.7,'B','C','D','E','G');cam={c:[600,2*KFT,300],r:3200,h:9*KFT,sp:.03};sky='night';e=.45}
  if(n===15){show('D','E');H('D');cam={c:[-1500,1*KFT,700],r:900,h:3*KFT,sp:.05};sky='night';e=.35}
  if(n===16){show('B','C','D','VFR');dim(.5,'veil');H('VFR');cam={c:[0,3*KFT,0],r:2000,h:6*KFT,sp:.05};e=.62}
  const sua={17:'P',18:'R',19:'W',20:'MOA',21:'A2',23:'NSA'};
  if(sl.sec===2){sky='night';e=.5;dim(.25,'B','C','D');['P','R','W','MOA','A2','NSA'].forEach(k=>dim(.35,k));if(sua[n]){const k=sua[n];show(k);H(k);const p=SUA[k==='A2'?'A':k];cam={c:[p[0],(k==='MOA'?8:k==='W'?5:k==='R'?4:2)*KFT,p[1]],r:k==='W'?2600:k==='MOA'?1900:k==='R'?1500:900,h:(k==='MOA'?18:k==='W'?14:k==='R'?12:5)*KFT,sp:.05}}
    if(n===22){cam={c:[SUA.CFA[0],200,SUA.CFA[1]],r:900,h:4*KFT,sp:.05}}if(n===20)e=.7}
  if(sl.sec===3){sky='blue';e=.45;dim(.3,'B','C','D','E')}
  if(n===24){show('E');H('AP');cam={c:[950,200,1250],r:700,h:3*KFT,sp:.06}}
  if(n===25){show('MTR');H('MTR');cam={c:[0,1.5*KFT,2600],r:3000,h:9*KFT,sp:.03};e=.7}
  if(n===26){show('JUMP','E');H('JUMP');cam={c:[950,4*KFT,1250],r:800,h:6*KFT,sp:.06}}
  if(n===27){show('VFR','B');H('VFR');cam={c:[0,3*KFT,-500],r:1800,h:8*KFT,sp:.04}}
  if(n===28){show('TRSA','D');H('TRSA');cam={c:[-1500,1.5*KFT,700],r:1300,h:7*KFT,sp:.05}}
  if(n===29){show('ADIZ','W');H('ADIZ');cam={c:[-3600,2*KFT,0],r:2600,h:10*KFT,sp:.03};sky='night'}
  if(n===30){cam={c:[1200,1*KFT,2400],r:2000,h:4*KFT,sp:.03};sky='dawn';e=.3}
  if(n===31){show('SFRA','B');H('SFRA');cam={c:[0,500,0],r:3000,h:16*KFT,sp:.03};e=.55}
  if(n===32){show('R','MOA');dim(.6,'B');cam={c:[300,3*KFT,-1300],r:2600,h:12*KFT,sp:.03}}
  if(n===33){show('TFR');H('TFR');cam={c:[SUA.TFR[0],1.5*KFT,SUA.TFR[1]],r:750,h:5*KFT,sp:.06};sky='alert';e=.66}
  if(n===34){dim(.7,'A','B','C','D','E','P','R','W','MOA','A2','NSA','TFR','MTR','ADIZ');cam={c:[0,300,0],r:5600,h:6000,sp:.025};sky='night';e=.5}
  if(n===35){dim(.55,'A','B','C','D','E','G','TFR','MOA');H('G');cam={c:[300,1*KFT,800],r:2600,h:4*KFT,sp:.03};sky='night';e=.6}
  if(n===36){for(let i=2;i<NG;i++)dim(.85,Object.keys(Gi).find(k=>Gi[k]===i));v[Gi.G]=.4;cam={c:[-200,600,0],r:5400,h:3600,sp:.04};sky='blue';e=.85}
  return{v,hi,...cam,sky,e}}
let lastSky='',hiTimer=0;
const CLK={A:Gi.A,B:Gi.B,C:Gi.C,D:Gi.D,E:Gi.E,G:Gi.G};
addEventListener('nas:hi',e=>{if(!G)return;G.flash=e.detail?CLK[e.detail]:null});
addEventListener('deck:go',ev=>{const{fx,sl,el}=ev.detail,st=scene(sl);
  if(G){G.flash=null;G.set(st)}
  if(st.sky!==lastSky){sky.querySelectorAll('i').forEach(i=>i.classList.toggle('on',i.dataset.k===st.sky));lastSky=st.sky}
  cv.classList.toggle('full',sl.type==='title');setE(st.e);
  if(fx!=='none'){squelch();
    if(fx==='taxi'||fx==='back')whoosh(.12);else if(fx==='hold')chime();else if(fx==='beacon')ping();
    else if(fx==='rush'){jet();if(!RM)vp.animate([{transform:'none'},{transform:'translate(-7px,3px)'},{transform:'translate(6px,-3px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],{duration:560,delay:200})}
    else if(fx==='fog')wind();else if(fx==='flash')alarm();else whoosh(.09)}
  el.querySelectorAll('h1,h2.t').forEach(h=>decode(h))});
}
