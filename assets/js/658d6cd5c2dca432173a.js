/* ===== CINEMATIC LAYER: live 3D sky, generated score, weather sound, decode headings ===== */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2;
const stage=document.getElementById('stage'),vp=document.getElementById('vp');
const cv=document.getElementById('gl3'),sky=document.getElementById('sky');
const pill=document.getElementById('sndpill');
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,R=Math.random;

/* ---------- 3D sky ---------- */
let G=null;
const SC={x:-300,z:-1700};           /* thunderstorm centre */
function glInit(){
  if(!window.THREE)return;
  let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  rd.setPixelRatio(1);rd.setSize(1600,900,false);rd.setClearColor(0x000000,0);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,16/9,1,30000);
  const P=[],C=[],SZ=[],AX=[];
  /* aux: group, kind (0 light, 1 puff, 2 star, 3 tracer, 4 radar echo, 5 sweep), phase, lag */
  const add=(x,y,z,c,s,g,k,ph=rnd(),lag=0)=>{P.push(x,y,z);C.push(c[0],c[1],c[2]);SZ.push(s);AX.push(g,k,ph,lag)};
  const mul=(c,m)=>[c[0]*m,c[1]*m,c[2]*m];
  /* 0 stars */
  for(let i=0;i<1700;i++){const u=rnd()*TAU,v=Math.acos(rnd()*.95),r=14000;const w=rnd();add(Math.cos(u)*Math.sin(v)*r,Math.cos(v)*r*.8+600,Math.sin(u)*Math.sin(v)*r,w<.2?[.75,.85,1]:w<.3?[1,.88,.7]:[1,1,1],1.2+rnd()*2.2,0,2)}
  /* 1 ground: terrain dots, a ridge, a coast and city lights */
  const hgt=(x,z)=>{const m=Math.max(0,(z-1900)/1500);return m*m*(380+220*Math.sin(x*.0021)+140*Math.sin(x*.0057+1.3))+12*Math.sin(x*.01)*Math.cos(z*.008)};
  for(let i=0;i<95;i++)for(let j=0;j<95;j++){const x=-4200+i*89+(rnd()-.5)*30,z=-4200+j*89+(rnd()-.5)*30;if(x<-2300+Math.sin(z*.0011)*500)continue;const h=hgt(x,z);add(x,h,z,h>120?[.16,.2,.3]:[.07,.1,.16],h>120?3.4:2.6,1,0)}
  for(let i=0;i<260;i++){const z=-4200+i*32,x=-2300+Math.sin(z*.0011)*500;add(x,2,z,[1,.6,.25],3,1,0)}
  [[-1500,500,700],[-900,-300,520],[600,1100,420],[1400,-900,300],[-1700,-1500,360]].forEach(([cx,cz,r])=>{for(let i=0;i<520;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r,w=rnd();add(cx+Math.cos(a)*d,2,cz+Math.sin(a)*d,w<.65?[1,.62,.25]:w<.85?[1,.92,.8]:[.55,.75,1],2.4+rnd()*3.2,1,0)}});
  for(let i=0;i<40;i++){add(700+i*18,3,380,[1,1,.92],3.2,1,0);add(700+i*18,3,410,[1,1,.92],3.2,1,0)}       /* KFMY runway edge lights */
  for(let i=0;i<5;i++)add(700-i*40,3,395,[1,1,1],5,1,0);
  /* 2 cumulus */
  for(let c=0;c<95;c++){let x=(rnd()-.5)*8000,z=(rnd()-.5)*8000;if(Math.hypot(x-SC.x,z-SC.z)<1400)z+=2600;const base=300+rnd()*110,R0=160+rnd()*260,n=14+(rnd()*18|0);
    for(let i=0;i<n;i++){const a=rnd()*TAU,d=rnd()*R0,h=rnd()*R0*1.15*(1-d/R0*.5);const top=h/(R0*1.15);add(x+Math.cos(a)*d,base+h,z+Math.sin(a)*d*.8,mul([.62+top*.38,.68+top*.32,.8+top*.2],.085),150+rnd()*230,2,1)}}
  /* 3 stratus layer */
  for(let i=0;i<1500;i++)add((rnd()-.5)*8400,230+rnd()*70,(rnd()-.5)*8400,mul([.56,.62,.72],.05),380+rnd()*180,3,1);
  /* 4 cirrus streaks */
  for(let s=0;s<70;s++){const x=(rnd()-.5)*8000,z=(rnd()-.5)*8000,y=2700+rnd()*500,L=300+rnd()*700;for(let i=0;i<10;i++)add(x+i*L/10,y+(rnd()-.5)*30,z+(rnd()-.5)*60+i*8,mul([.85,.9,1],.06),110+rnd()*110,4,1)}
  /* 5 cumulonimbus with anvil */
  for(let i=0;i<1150;i++){const y=280+Math.pow(rnd(),.8)*2700,r=(420+y*.07)*Math.sqrt(rnd()),a=rnd()*TAU;const t=(y-280)/2700;add(SC.x+Math.cos(a)*r,y,SC.z+Math.sin(a)*r,mul([.46+t*.4,.52+t*.38,.66+t*.3],.07),280+rnd()*260,5,1)}
  for(let i=0;i<650;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());const x=SC.x+Math.cos(a)*d*1700+d*900,z=SC.z+Math.sin(a)*d*1100;add(x,2950+rnd()*260-d*120,z,mul([.86,.9,1],.06),300+rnd()*240,5,1)}
  for(let i=0;i<120;i++){const a=rnd()*TAU,d=rnd()*500;add(SC.x+Math.cos(a)*d+400,260+rnd()*40,SC.z+Math.sin(a)*d,mul([.3,.34,.42],.09),260,5,1)}  /* roll cloud */
  /* 6 ground fog */
  for(let i=0;i<1300;i++)add((rnd()-.5)*5200,rnd()*60,(rnd()-.5)*3600+300,mul([.62,.66,.72],.14),240+rnd()*200,6,1);
  /* 7 wind tracers, 7 points each */
  for(let i=0;i<280;i++){const x=(rnd()-.5)*8000,z=(rnd()-.5)*7000,y=380+rnd()*2200,ph=rnd();for(let j=0;j<8;j++)add(x,y,z,[.35,.9,1],6-j*.5,7,3,ph,j*26)}
  /* 8 radar echoes, range rings and sweep */
  const blob=(cx,cz,r,n,core)=>{for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.pow(rnd(),.7)*r,q=1-d/r+(rnd()-.5)*.25;const c=q>.82&&core?[.95,.25,.95]:q>.62&&core?[1,.22,.2]:q>.4?[1,.85,.2]:[.15,.9,.35];add(cx+Math.cos(a)*d,6,cz+Math.sin(a)*d*.7,c,15,8,4)}};
  blob(SC.x,SC.z,900,900,1);for(let i=0;i<9;i++)blob(-1800+i*480,600+Math.sin(i)*300,330,170,1);blob(2300,-400,700,300,0);blob(-2600,-2200,600,240,0);
  [1000,2000,3000,4000].forEach(r=>{for(let i=0;i<220;i++){const a=i/220*TAU;add(Math.cos(a)*r,5,Math.sin(a)*r,[.2,.7,.4],7,8,4)}});
  for(let i=0;i<120;i++)add(i/120*4200,7,0,[.5,1,.7],11,8,5);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  geo.setAttribute('size',new THREE.Float32BufferAttribute(SZ,1));geo.setAttribute('aux',new THREE.Float32BufferAttribute(AX,4));
  const U={uT:{value:0},uScale:{value:965},uFog:{value:.00006},uGain:{value:1},uFlash:{value:0},uDrift:{value:22},uWS:{value:0},uWave:{value:.5},uVis:{value:[1,1,0,0,0,0,0,0,0,0]}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    vertexShader:`attribute vec3 color;attribute float size;attribute vec4 aux;uniform float uT,uScale,uFog,uGain,uFlash,uDrift,uWS,uWave;uniform float uVis[10];varying vec3 vC;varying float vA,vK;
    void main(){vec3 p=position;int g=int(aux.x+.5);float k=aux.y,ph=aux.z;float vis=0.;for(int i=0;i<10;i++){if(i==g)vis=uVis[i];}
      vec3 col=color;float a=1.;
      if(g==2||g==3||g==4||g==6){p.x=mod(p.x+uT*uDrift*(g==4?2.2:1.)+4200.,8400.)-4200.;}
      if(g==7){p.x=mod(p.x+uT*uWS*(.7+.6*ph)-aux.w*(.4+uWS/500.)+4200.,8400.)-4200.;p.y+=sin(p.x*.0016+ph*6.28+uT*.3)*130.*uWave;a*=1.-aux.w/210.;}
      if(k>3.5&&k<4.5){float an=atan(p.z,p.x);float dd=mod(uT*1.1-an,6.2832);a*=.22+1.5*exp(-dd*1.2);}
      if(k>4.5){float an=-uT*1.1;float r=p.x;p.x=cos(an)*r;p.z=-sin(an)*r;a*=1.;}
      if(g==5)col*=1.+uFlash*4.;else if(g>=2&&g<=6)col*=1.+uFlash*.9;
      if(k>1.5&&k<2.5)a*=.5+.5*sin(uT*(1.+ph*3.)+ph*40.);
      if(k<.5)a*=.78+.22*sin(uT*(.6+ph*2.)+ph*20.);
      vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;
      float f=(k>1.5&&k<2.5)?1.:exp(-d*uFog);
      vC=col;vK=k;vA=a*f*vis*uGain;
      if(k>.5&&k<1.5)vA*=smoothstep(40.,380.,d);
      float ps=(k>1.5&&k<2.5)?size:(k>.5&&k<1.5)?min(size*uScale/max(d,1.),420.):clamp(size*(uScale/max(d,1.))+size*.35,1.3,60.);
      gl_PointSize=(vA<.002||d<2.)?0.:ps;
      gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vC;varying float vA,vK;void main(){vec2 c=gl_PointCoord*2.-1.;float r2=dot(c,c);if(r2>1.)discard;vec3 col;
      if(vK>.5&&vK<1.5){col=vC*max(exp(-r2*3.)-.05,0.)*vA;}else{float core=exp(-r2*14.),halo=exp(-r2*3.);col=vC*(core*1.25+halo*.45)*vA;}
      gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));}`});
  sc.add(new THREE.Points(geo,mat));
  /* rain: a curtain under the storm plus a box of streaks that follows the camera */
  const RP=[],RE=[],RT=[];
  for(let i=0;i<3600;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*1100,x=SC.x+Math.cos(a)*d+200,z=SC.z+Math.sin(a)*d,y=rnd()*300,ph=rnd();for(let e=0;e<2;e++){RP.push(x,y,z);RE.push(e);RT.push(0,ph)}}
  for(let i=0;i<3000;i++){const x=rnd()*1600,y=rnd()*1600,z=rnd()*1600,ph=rnd();for(let e=0;e<2;e++){RP.push(x,y,z);RE.push(e);RT.push(1,ph)}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));rg.setAttribute('endp',new THREE.Float32BufferAttribute(RE,1));rg.setAttribute('rt',new THREE.Float32BufferAttribute(RT,2));
  const RU={uT:U.uT,uFog:U.uFog,uCam:{value:new THREE.Vector3()},uRS:{value:0},uRG:{value:0},uGain:U.uGain};
  const rmat=new THREE.ShaderMaterial({uniforms:RU,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    vertexShader:`attribute float endp;attribute vec2 rt;uniform float uT,uFog,uRS,uRG,uGain;uniform vec3 uCam;varying float vA;
    void main(){vec3 p=position;float a;
      if(rt.x<.5){p.y=mod(p.y-uT*520.*(.8+.4*rt.y),300.);p.y-=endp*34.;p.x-=endp*4.;a=uRS;}
      else{vec3 q=p;q.y-=uT*900.*(.8+.4*rt.y);p=uCam+mod(q-uCam,1600.)-800.;p.y-=endp*26.;p.x-=endp*6.;a=uRG*(1.-smoothstep(500.,800.,length(p-uCam)));}
      vec4 mv=modelViewMatrix*vec4(p,1.);vA=a*exp(-(-mv.z)*uFog)*uGain*(.55+.45*endp);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying float vA;void main(){vec3 c=vec3(.62,.74,.92)*vA*.5;gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}`});
  sc.add(new THREE.LineSegments(rg,rmat));
  /* lightning bolt: three offset lines */
  const BN=34,bpos=new Float32Array(BN*3),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bpos,3));
  const bmat=new THREE.LineBasicMaterial({color:0xe6efff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false});
  const bolts=[0,1,2].map(i=>{const l=new THREE.Line(bg,bmat);l.position.set(i*3-3,0,i*2);sc.add(l);return l});
  function newBolt(){let x=SC.x+(R()-.5)*700,z=SC.z+(R()-.5)*500,y=1500+R()*600;const tx=x+(R()-.5)*900,tz=z+(R()-.5)*500;
    for(let i=0;i<BN;i++){const u=i/(BN-1);bpos[i*3]=x+(tx-x)*u+(i&&i<BN-1?(R()-.5)*120:0);bpos[i*3+1]=y*(1-u)+2;bpos[i*3+2]=z+(tz-z)*u+(i&&i<BN-1?(R()-.5)*80:0)}
    bg.attributes.position.needsUpdate=true;return Math.hypot(cam.position.x-x,cam.position.z-z)}
  /* camera modes */
  const MODES={
    orbit:{P:170,f:s=>{const a=s*TAU;return[Math.cos(a)*4300,1450,Math.sin(a)*4300-500,0,650,-500]}},
    high:{P:220,f:s=>{const a=s*TAU;return[Math.cos(a)*2600,6400,Math.sin(a)*2600,0,0,-200]}},
    cruise:{P:120,f:s=>{const a=s*TAU,r=2500;const x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,600+Math.sin(a*3)*90,z,x-Math.sin(a)*700,560,z+Math.cos(a)*700]}},
    storm:{P:1e9,f:()=>{const w=Math.sin(performance.now()/9000)*.35;return[SC.x+Math.sin(w)*3700,330,SC.z+Math.cos(w)*3700,SC.x,1250,SC.z]}},
    fog:{P:70,wrap:1,f:s=>{const x=-1900+s*3600;return[x,42,445,x+600,26,410]}},
    dawn:{P:1e9,f:()=>{const w=Math.sin(performance.now()/11000);return[w*300,520,3900,w*500,760,-4000]}}
  };
  const T={mode:'orbit',fog:.00006,v:[1,1,.5,0,.4,.4,0,0,0,0],rs:0,rg:0,ws:0,wave:.5,storm:0},cur={p:new THREE.Vector3(0,2600,6200),l:new THREE.Vector3(0,600,-500)};
  let t0=performance.now(),last=t0,mt=0,nextStrike=4,strike=null;
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;mt+=dt;U.uT.value=t;
    const M=MODES[T.mode],s=(mt%M.P)/M.P,o=M.f(s);
    U.uGain.value=M.wrap?Math.min(1,s/.04,(1-s)/.04):1;
    const k=1-Math.exp(-dt*(RM?6:1.3)),k2=1-Math.exp(-dt*.9);
    cur.p.lerp(new THREE.Vector3(o[0],o[1],o[2]),k);cur.l.lerp(new THREE.Vector3(o[3],o[4],o[5]),k);
    cam.position.copy(cur.p);cam.lookAt(cur.l);RU.uCam.value.copy(cur.p);
    U.uFog.value+=(T.fog-U.uFog.value)*k2;U.uWS.value+=(T.ws-U.uWS.value)*k2;U.uWave.value+=(T.wave-U.uWave.value)*k2;
    const vv=U.uVis.value;for(let i=0;i<10;i++)vv[i]+=(T.v[i]-vv[i])*k2;
    RU.uRS.value+=(T.rs-RU.uRS.value)*k2;RU.uRG.value+=(T.rg-RU.uRG.value)*k2;
    /* lightning: never more than two flickers per strike, strikes several seconds apart */
    if(!RM&&T.storm>.3&&vv[5]>.3&&t>nextStrike&&!document.hidden){const d=newBolt();strike={t,d};nextStrike=t+(T.storm>.8?2.6:6)+R()*(T.storm>.8?4:9);WX.thunder(d)}
    let fl=0,bo=0;if(strike){const u=t-strike.t;if(u<.09){fl=1;bo=1}else if(u<.16){fl=.25}else if(u<.24){fl=.7;bo=.8}else if(u<.6){fl=.7*Math.exp(-(u-.24)*9)}else strike=null}
    U.uFlash.value=fl*Math.min(1,T.storm+.2)*vv[5];bmat.opacity=bo*vv[5];
    rd.render(sc,cam);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  G={set(st){if(st.mode!==T.mode){T.mode=st.mode;mt=0}Object.assign(T,st)}};
}
try{glInit()}catch(e){console.warn(e);G=null}

/* ---------- music + weather sound ---------- */
const A={c:null,on:false,muted:false,e:.3,s:0,nx:0,ch:0,rain:0,wind:0};
const CH=[[62,65,69,72],[58,62,65,69],[55,58,62,67],[57,61,64,69]],BS=[38,34,43,45];
const fq=m=>440*Math.pow(2,(m-69)/12);
function aInit(){
  if(A.c)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=new AC();A.c=c;A.out=c.createGain();A.out.gain.value=0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;A.out.connect(comp);comp.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;A.noise=nb;
  const len=c.sampleRate*3.6|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.pow(1-i/len,2.4)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.45;A.rev.connect(rg);rg.connect(A.out);
  A.dl=c.createDelay(1.5);A.dl.delayTime.value=.5;const fb=c.createGain();fb.gain.value=.36;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2000;A.dl.connect(df);df.connect(fb);fb.connect(A.dl);df.connect(A.out);
  A.padF=c.createBiquadFilter();A.padF.type='lowpass';A.padF.frequency.value=600;A.padF.Q.value=.8;const pg=c.createGain();pg.gain.value=.15;A.padF.connect(pg);pg.connect(A.out);pg.connect(A.rev);
  A.arp=c.createGain();A.arp.gain.value=.065;A.arp.connect(A.out);A.arp.connect(A.dl);A.arp.connect(A.rev);
  A.dr=c.createGain();A.dr.gain.value=.42;A.dr.connect(A.out);
  A.bF=c.createBiquadFilter();A.bF.type='lowpass';A.bF.frequency.value=240;const bg=c.createGain();bg.gain.value=.22;A.bF.connect(bg);bg.connect(A.out);
  /* rain and wind beds, always running, faded by the scene */
  const rs=c.createBufferSource();rs.buffer=nb;rs.loop=true;const rhp=c.createBiquadFilter();rhp.type='highpass';rhp.frequency.value=900;const rlp=c.createBiquadFilter();rlp.type='lowpass';rlp.frequency.value=6500;A.rainG=c.createGain();A.rainG.gain.value=0;rs.connect(rhp);rhp.connect(rlp);rlp.connect(A.rainG);A.rainG.connect(A.out);rs.start();
  const ws=c.createBufferSource();ws.buffer=nb;ws.loop=true;ws.playbackRate.value=.5;const wlp=c.createBiquadFilter();wlp.type='bandpass';wlp.frequency.value=420;wlp.Q.value=1.6;const lfo=c.createOscillator();lfo.frequency.value=.13;const lg=c.createGain();lg.gain.value=220;lfo.connect(lg);lg.connect(wlp.frequency);A.windG=c.createGain();A.windG.gain.value=0;ws.connect(wlp);wlp.connect(A.windG);A.windG.connect(A.out);A.windG.connect(A.rev);ws.start();lfo.start();
  A.nx=c.currentTime+.15;setInterval(tick,25);
}
function src(t,d){const s=A.c.createBufferSource();s.buffer=A.noise;s.loop=true;s.start(t);s.stop(t+d);return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function pad(ci,t,dur){const c=A.c;CH[ci].forEach(n=>[-8,8].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fq(n);o.detune.value=dt;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+2.2);g.gain.setValueAtTime(.05,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2.8);o.connect(g);g.connect(A.padF);o.start(t);o.stop(t+dur+2.9)}))}
function pluck(f,t,e){const c=A.c,o=c.createOscillator();o.type='triangle';o.frequency.value=f;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(700+e*3400,t);lp.frequency.exponentialRampToValueAtTime(280,t+.32);const g=c.createGain();env(g,t,.004,.5,.32);o.connect(lp);lp.connect(g);g.connect(A.arp);o.start(t);o.stop(t+.42)}
function kick(t){const c=A.c,o=c.createOscillator();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(40,t+.14);const g=c.createGain();env(g,t,.002,.85,.42);o.connect(g);g.connect(A.dr);o.start(t);o.stop(t+.5)}
function hat(t,d){const c=A.c,s=src(t,d+.05),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7800;const g=c.createGain();env(g,t,.001,.18,d);s.connect(hp);hp.connect(g);g.connect(A.dr)}
function bass(f,t,d){const c=A.c,o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();env(g,t,.01,.55,d);o.connect(g);g.connect(A.bF);o.start(t);o.stop(t+d+.1)}
function sched(s,t,e){
  if(s%32===0){A.ch=(s/32)%4;pad(A.ch,t,60/(76+e*44)*8)}
  const ch=CH[A.ch];
  if(e>.2){const ev=e>.6?1:2;if(s%ev===0){const seq=[0,2,1,3,2,0,3,1];pluck(fq(ch[seq[((s/ev)|0)%8]]+12),t,e)}}
  if(e>.3&&s%8===0)bass(fq(BS[A.ch]),t,.65);
  if(e>.5&&s%4===0)kick(t);
  if(e>.6&&s%4===2)hat(t,.06);
  if(e>.75&&s%2===1)hat(t,.025);
}
function tick(){if(!A.c)return;const sp=60/(76+A.e*44)/4;while(A.nx<A.c.currentTime+.12){sched(A.s,A.nx,A.e);A.nx+=sp;A.s++}}
const now=()=>A.c.currentTime;
function setE(e,rain,wind){A.e=e;A.rain=rain;A.wind=wind;if(!A.c)return;const t=now();A.padF.frequency.setTargetAtTime(380+e*e*3400,t,1.2);A.dl.delayTime.setTargetAtTime(60/(76+e*44)*.75,t,.4);A.rainG.gain.setTargetAtTime(rain*.16,t,1.4);A.windG.gain.setTargetAtTime(wind*.22,t,1.4)}
function squelch(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.2),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=2.5;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.005);g.gain.setValueAtTime(.13,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.15);s.connect(bp);bp.connect(g);g.connect(A.out)}
function whoosh(v){if(!A.on)return;const c=A.c,t=now(),s=src(t,1.1),bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(3600,t+.7);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(bp);bp.connect(g);g.connect(A.out);g.connect(A.rev)}
function chime(){if(!A.on)return;const c=A.c,t=now();[[587,0],[880,.16],[740,.34]].forEach(([f,d])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();env(g,t+d,.005,.22,.9);o.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t+d);o.stop(t+d+1.1)})}
function ping(){if(!A.on)return;const c=A.c,t=now();const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(1320,t);o.frequency.exponentialRampToValueAtTime(1180,t+1.2);const g=c.createGain();env(g,t,.004,.24,1.6);o.connect(g);g.connect(A.out);g.connect(A.rev);g.connect(A.dl);o.start(t);o.stop(t+1.8);whoosh(.1)}
function gust(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(2600,t+.8);lp.frequency.exponentialRampToValueAtTime(400,t+2.4);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.7);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function foghorn(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.4),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;lp.Q.value=4;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.9);g.gain.linearRampToValueAtTime(0,t+2.2);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function thunder(dist){if(!A.on)return;const c=A.c,d=Math.max(.15,Math.min(3,(dist||2000)/1800)),t=now()+d,near=d<1;
  const s=src(t,6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(near?900:420,t);lp.frequency.exponentialRampToValueAtTime(90,t+4.5);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(near?.95:.6,t+.12);g.gain.setTargetAtTime(.25,t+.5,.6);g.gain.exponentialRampToValueAtTime(.0001,t+5.6);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev);
  if(near){const k=src(t,.25),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=1800;const kg=c.createGain();env(kg,t,.002,.5,.2);k.connect(hp);hp.connect(kg);kg.connect(A.out)}}
function clatter(n){if(!A.on)return;const c=A.c,t0=now()+.2;for(let i=0;i<n;i++){const t=t0+i*.028+R()*.02,s=src(t,.03),hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2600+R()*1800;hp.Q.value=4;const g=c.createGain();env(g,t,.001,.11+R()*.07,.025);s.connect(hp);hp.connect(g);g.connect(A.out)}}
function ttick(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.03),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200+R()*900;bp.Q.value=6;const g=c.createGain();env(g,t,.001,.1,.02);s.connect(bp);bp.connect(g);g.connect(A.out)}
function sound(on){
  if(on){aInit();if(!A.c)return;A.c.resume&&A.c.resume();A.on=true;A.muted=false;A.out.gain.cancelScheduledValues(now());A.out.gain.setTargetAtTime(.8,now(),.6);setE(A.e,A.rain,A.wind)}
  else{A.muted=true;if(A.c){A.on=false;A.out.gain.setTargetAtTime(0,now(),.2)}}
  pill.textContent=A.on?'♪ Sound on · M to mute':'♪ Sound off · M to turn on';pill.classList.add('show');clearTimeout(pill._t);pill._t=setTimeout(()=>pill.classList.remove('show'),2600);
}
window.WX={thunder,tick:ttick,ping};
const first=()=>{if(!A.c&&!A.muted)sound(true)};
addEventListener('pointerdown',first,{once:true});
addEventListener('keydown',e=>{if(e.key==='m'||e.key==='M'){if(e.target.matches&&e.target.matches('input,textarea'))return;sound(!A.on);return}first()});
pill.addEventListener('click',e=>{e.stopPropagation();sound(!A.on)});
setTimeout(()=>{if(!A.c)pill.classList.add('show')},600);

/* ---------- decode headings ---------- */
const CHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-';
function decode(h){
  if(RM)return;const nodes=[];const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.textContent.trim())nodes.push([n,n.textContent]);
  const D=620,th=nodes.map(([n,s])=>[...s].map((c,i)=>(i/s.length)*.6+R()*.4));let t0=0;
  const run=now=>{if(!h.isConnected)return;if(!t0)t0=now;const f=(now-t0)/D;nodes.forEach(([n,s],j)=>{let o='';for(let i=0;i<s.length;i++){const c=s[i];o+=(c===' '||f>=th[j][i])?c:CHS[(R()*CHS.length)|0]}n.textContent=o});if(f<1)requestAnimationFrame(run);else nodes.forEach(([n,s])=>n.textContent=s)};
  setTimeout(()=>requestAnimationFrame(run),140);
}

/* ---------- weather direction for every slide ---------- */
/* vis order: stars, ground, cumulus, stratus, cirrus, cumulonimbus, fog, wind, radar */
const V=(...a)=>a.concat([0,0,0,0,0,0,0,0,0,0]).slice(0,10);
function scene(sl){
  const t=sl.title,m=sl.mod,n=sl.n;let st;
  switch(m){
    case 1:st={mode:'high',sky:'space',v:V(1,1,.35,0,.7,0,0,0,0),rs:0,rg:0,storm:0,fog:.00004,ws:0,wave:.5,e:.26};break;
    case 2:st={mode:'cruise',sky:'night',v:V(1,1,.5,0,.4,0,0,1,0),rs:0,rg:0,storm:0,fog:.00007,ws:260,wave:.6,e:.36};break;
    case 3:st={mode:'orbit',sky:'storm',v:V(.4,1,.8,.55,.6,.75,0,0,0),rs:.5,rg:0,storm:.55,fog:.00007,ws:90,wave:.5,e:.46};break;
    case 4:st={mode:'cruise',sky:'overcast',v:V(.3,1,.85,.35,.6,0,0,0,0),rs:0,rg:0,storm:0,fog:.00009,ws:0,wave:.5,e:.4};break;
    case 5:st={mode:'storm',sky:'storm',v:V(.2,1,.55,.25,.3,1,0,0,0),rs:1,rg:.15,storm:1,fog:.00006,ws:0,wave:.5,e:.64};break;
    case 6:st={mode:'high',sky:'radar',v:V(.6,1,.3,0,.3,.45,0,0,1),rs:.3,rg:0,storm:.35,fog:.00004,ws:0,wave:.5,e:.44};break;
    case 7:st={mode:'dawn',sky:'dawn',v:V(.25,1,.55,0,.6,.35,0,0,0),rs:0,rg:0,storm:.15,fog:.00006,ws:0,wave:.5,e:.4};break;
    default:st={mode:'orbit',sky:'night',v:V(1,1,.55,.1,.45,.55,0,0,0),rs:.3,rg:0,storm:.45,fog:.00006,ws:0,wave:.5,e:.3};
  }
  const set=(o)=>Object.assign(st,o);
  if(/[Hh]ighs and lows|[Hh]igh and a low/.test(t))set({v:V(1,1,.8,0,.5,.3,0,m===2?.7:0,0)});
  if(/[Ii]nversion/.test(t))set({v:V(1,1,.2,.6,.3,0,.6,0,0),fog:.00012});
  if(/[Jj]et|[Gg]lobal wind/.test(t))set({mode:'high',ws:720,wave:.3,v:V(1,1,.3,0,.6,0,0,1,0),e:.5});
  if(/[Ff]riction|[Ss]urface heating/.test(t))set({wave:1.4,ws:200});
  if(m===3&&/[Ww]arm front|[Ss]tationary/.test(t))set({mode:'cruise',v:V(.2,1,.3,1,.7,0,0,0,0),rs:0,rg:.55,storm:0,sky:'overcast'});
  if(m===3&&/[Cc]old front|[Oo]ccluded|[Cc]yclone/.test(t))set({storm:.85,rs:.9,e:.55});
  if(/[Hh]igh and middle/.test(t))set({mode:'orbit',v:V(.5,1,.3,0,1,0,0,0,0)});
  if(/[Ll]ow clouds/.test(t))set({v:V(0,1,.3,1,.2,0,0,0,0),rg:.25});
  if(/[Cc]umulus and towering|[Cc]loud classification/.test(t))set({mode:'orbit',v:V(.3,1,1,.2,.7,.6,0,0,0)});
  if(/[Ll]enticular|[Mm]echanical/.test(t))set({mode:'orbit',v:V(.4,1,.4,0,.4,0,0,1,0),ws:420,wave:1.6,storm:0,rs:0});
  if(/[Ff]og|[Mm]ist|visibility|[Ff]rost/.test(t))set({mode:'fog',v:V(0,1,0,.6,0,0,1,0,0),fog:.0011,rs:0,rg:0,storm:0,sky:/[Ff]rost|[Ff]reezing/.test(t)?'ice':'overcast',e:.3});
  if(/^Precipitation and|[Pp]recipitation \(frontal\)/.test(t))set({rg:.8});
  if(/[Tt]hermal|[Cc]lear-air|[Cc]onvective currents/.test(t))set({mode:'cruise',v:V(.6,1,.8,0,.5,0,0,1,0),ws:380,wave:1.3,storm:0,rs:0,rg:0});
  if(/[Ii]cing|[Rr]ime|[Ww]here each type/.test(t))set({mode:'cruise',sky:'ice',v:V(0,1,.4,1,.3,0,0,0,0),storm:0,rs:0,rg:.3,e:.5});
  if(/[Mm]icroburst|[Ww]ind shear/.test(t))set({rs:1,rg:.4,storm:1,e:.75});
  if(m===6&&/[Ww]ater vapor|[Rr]idges|clear-air/.test(t))set({v:V(.8,1,.3,0,1,0,0,.8,0),ws:600,wave:.4,sky:'space'});
  if(n===94)set({mode:'orbit',sky:'night',v:V(1,1,.5,0,.3,0,0,0,0),storm:0,rs:0});
  if(n===95||n===104)set({mode:'storm',sky:'storm',v:V(0,1,.5,.4,0,1,0,0,0),storm:1,rs:1,rg:.5,e:.72});
  if(n===100)set({mode:'cruise',sky:'ice',v:V(0,1,.3,1,.2,0,0,0,0),storm:0,rs:0,rg:.2});
  if(n===131)set({storm:.6,v:V(.2,1,.5,0,.4,.8,0,0,0)});
  if(n===133)set({mode:'orbit',sky:'night',v:V(1,1,.8,.3,.7,.8,0,.6,.5),storm:.7,rs:.6,ws:300,e:.85});
  if(sl.type==='sum'&&n!==133)set({e:Math.min(.9,st.e+.15)});
  return st;
}
let lastSky='';
addEventListener('deck:go',ev=>{
  const{fx,sl,el}=ev.detail,st=scene(sl);
  if(G)G.set(st);
  if(st.sky!==lastSky){sky.querySelectorAll('i').forEach(i=>i.classList.toggle('on',i.dataset.k===st.sky));lastSky=st.sky}
  cv.classList.toggle('full',sl.type==='div'||sl.type==='title');
  setE(st.e,Math.min(1,st.rs*.7+st.rg),Math.min(1,st.ws/500+(st.mode==='fog'?.4:0)));
  if(fx!=='none'){squelch();
    if(fx==='taxi'||fx==='back')whoosh(.12);
    else if(fx==='hold')chime();
    else if(fx==='beacon')ping();
    else if(fx==='rush'){gust();if(!RM)vp.animate([{transform:'none'},{transform:'translate(-7px,3px)'},{transform:'translate(6px,-3px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],{duration:560,delay:200})}
    else if(fx==='fog')foghorn();
    else if(fx==='flash'){thunder(600);if(!RM)vp.animate([{transform:'none'},{transform:'translate(-6px,4px)'},{transform:'translate(5px,-3px)'},{transform:'translate(-2px,1px)'},{transform:'none'}],{duration:520,delay:300})}
    else whoosh(.09);
  }
  if(sl.type==='div')clatter(54);
  else el.querySelectorAll('h1,h2.t').forEach(h=>decode(h));
});
}
