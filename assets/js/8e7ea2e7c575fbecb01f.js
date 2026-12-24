/* ===== CINEMATIC LAYER: live 3D view from the pilot's seat, generated score, sound, decode headings ===== */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,R=Math.random,D2R=Math.PI/180;
const vp=document.getElementById('vp'),cv=document.getElementById('gl3'),pill=document.getElementById('sndpill');
const panel=document.getElementById('panel'),tunnel=document.getElementById('tunnel'),rain=document.getElementById('rain'),scanSvg=document.getElementById('scan');
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
let G=null;
function glInit(){
  if(!window.THREE)return;
  let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  rd.setPixelRatio(1);rd.setSize(1600,900,false);rd.setClearColor(0,0);
  const W=1600,H=900,sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,W/H,1,60000);cam.rotation.order='YXZ';
  const NG=14;
  const mkMat=U=>new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    vertexShader:`attribute vec3 color;attribute float size;attribute vec4 aux;uniform float uT,uScale,uFog,uGain;uniform float uVis[${NG}];varying vec3 vC;varying float vA,vK;
    void main(){vec3 p=position;int g=int(aux.x+.5);float k=aux.y,ph=aux.z,vis=0.;for(int i=0;i<${NG};i++){if(i==g)vis=uVis[i];}
      float a=1.;if(k>1.5&&k<2.5)a*=.5+.5*sin(uT*(1.+ph*3.)+ph*40.);if(k>2.5&&k<3.5)a*=step(.82,fract(uT*.9+ph));if(k>3.5&&k<4.5)a*=step(.5,fract(uT*1.+ph));
      vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;float f=(k>1.5&&k<2.5)?1.:exp(-d*uFog);
      vC=color;vK=k;vA=a*vis*uGain*f;if(k>.5&&k<1.5)vA*=smoothstep(20.,200.,d);
      float ps=(k>1.5&&k<2.5)?size:(k>.5&&k<1.5)?min(size*uScale/max(d,1.),360.):clamp(size*(uScale/max(d,1.))+size*.35,1.2,70.);
      gl_PointSize=(vA<.003||d<1.)?0.:ps;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vC;varying float vA,vK;void main(){vec2 c=gl_PointCoord*2.-1.;float r2=dot(c,c);if(r2>1.)discard;vec3 col;
      if(vK>.5&&vK<1.5)col=vC*max(exp(-r2*3.)-.05,0.)*vA;else col=vC*(exp(-r2*14.)*1.25+exp(-r2*3.)*.45)*vA;
      gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));}`});
  const U={uT:{value:0},uScale:{value:965},uFog:{value:.00008},uGain:{value:1},uVis:{value:new Array(NG).fill(1)}};
  const mat=mkMat(U);
  /* groups: 0 stars 1 terrain 2 city 3 runway 4 approach 5 PAPI 6 road 7 sloped deck 8 clouds 9 traffic 10 lone light 11 water 12 mountains */
  const build=(fill)=>{const P=[],C=[],S=[],A=[];fill((x,y,z,c,s,g,k=0,ph=rnd())=>{P.push(x,y,z);C.push(...c);S.push(s);A.push(g,k,ph,0)});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('size',new THREE.Float32BufferAttribute(S,1));geo.setAttribute('aux',new THREE.Float32BufferAttribute(A,4));
    const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;return pts};
  const world=build(add=>{
    for(let i=0;i<1800;i++){const u=rnd()*TAU,v=Math.acos(rnd()*.95),r=40000;add(Math.cos(u)*Math.sin(v)*r,Math.cos(v)*r*.7+800,Math.sin(u)*Math.sin(v)*r,rnd()<.2?[.75,.85,1]:[1,1,1],1.2+rnd()*2.2,0,2)}
    for(let i=0;i<160;i++)for(let j=0;j<160;j++){const x=-12000+i*150+(rnd()-.5)*60,z=-14000+j*150+(rnd()-.5)*60;if(x<-6000+Math.sin(z*.0003)*800){if(rnd()<.18)add(x,0,z,[.05,.12,.22],3,11,0);continue}add(x,0,z,[.09,.14,.12],3.2,1,0)}
    [[2500,-3500,1400,1500],[-2600,-6000,1100,900],[3800,3500,900,700],[-1800,2500,700,500],[700,-9500,1800,1400]].forEach(([cx,cz,r,n])=>{for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r,w=rnd();add(cx+Math.cos(a)*d,1,cz+Math.sin(a)*d,w<.6?[1,.62,.26]:w<.85?[1,.92,.8]:[.6,.78,1],4+rnd()*4,2,0)}});
    for(let z=900;z<12000;z+=40)add(-220+z*.02,2,z,[1,.85,.55],5,6,0);                 /* straight road of lights under the approach */
    for(let i=0;i<500;i++){const x=(rnd()-.5)*30000,z=-6000-rnd()*24000,y=2000+(x/15000)*2400;add(x,y+(rnd()-.5)*60,z,[.9,.95,1],5,7,0)}   /* tilted cloud tops lit by city glow */
    for(let i=0;i<900;i++){const x=(rnd()-.5)*24000,z=(rnd()-.5)*24000;add(x,1300+rnd()*300,z,[.06,.065,.08],700+rnd()*500,8,1)}
    for(let i=0;i<60;i++){const x=-12000+i*400;add(x,500+Math.max(0,Math.sin(i*.4))*900*rnd(),-18000,[.12,.14,.2],6,12,0)}
    add(0,600,-5000,[1,.95,.85],22,10,0);
  });sc.add(world);
  /* runway, approach lights and PAPI: rebuilt when width or slope change */
  let rwy=null;const RL=1400;
  const papiG=new THREE.BufferGeometry(),papiP=new Float32Array(12),papiC=new Float32Array(12);
  papiG.setAttribute('position',new THREE.BufferAttribute(papiP,3));papiG.setAttribute('color',new THREE.BufferAttribute(papiC,3));papiG.setAttribute('size',new THREE.Float32BufferAttribute([7,7,7,7],1));papiG.setAttribute('aux',new THREE.Float32BufferAttribute([5,0,0,0,5,0,0,0,5,0,0,0,5,0,0,0],4));
  const papi=new THREE.Points(papiG,mat);papi.frustumCulled=false;sc.add(papi);
  const RW={w:45,slope:0};
  function buildRwy(w,slope){if(rwy)sc.remove(rwy);RW.w=w;RW.slope=slope;const t=Math.tan(slope*D2R);const hy=z=>-z*t;
    rwy=build(add=>{for(let z=0;z>=-RL;z-=30){add(-w/2,hy(z)+1,z,[1,.97,.88],5,3,0);add(w/2,hy(z)+1,z,[1,.97,.88],5,3,0)}
      for(let x=-w/2;x<=w/2;x+=w/10){add(x,1,0,[.3,1,.5],6,3,0);add(x,hy(-RL)+1,-RL,[1,.2,.2],6,3,0)}
      for(let z=-60;z>=-RL+60;z-=30)add(0,hy(z)+.5,z,[.9,.95,1],2.5,3,0);
      for(let d=60;d<=900;d+=30){add(0,1,d,[1,1,.9],5,4,0);if(d%150===0)for(let x=-15;x<=15;x+=5)add(x,1,d,[1,1,.9],4,4,0);add(0,1.2,d,[1,1,1],7,4,3,d/900)}});
    sc.add(rwy);for(let i=0;i<4;i++)papiP.set([-w/2-18-i*9,hy(-300)+1,-300],i*3);papiG.attributes.position.needsUpdate=true}
  buildRwy(45,0);
  /* traffic: collision-course target and a crossing target, in world coordinates */
  const TN=2*7,tP=new Float32Array(TN*3),tC=new Float32Array(TN*3),tS=new Float32Array(TN),tA=new Float32Array(TN*4);
  for(let a=0;a<2;a++){const c=[[1,.2,.2],[.2,1,.4],[1,1,1],[1,1,1],[.85,.85,.9],[.85,.85,.9],[1,.25,.25]];for(let j=0;j<7;j++){const q=a*7+j;tC.set(c[j],q*3);tS[q]=j<3?6:j===6?7:3;tA.set([9,j===2?3:j===6?4:0,0,0],q*4)}}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tP,3));tg.setAttribute('color',new THREE.BufferAttribute(tC,3));tg.setAttribute('size',new THREE.BufferAttribute(tS,1));tg.setAttribute('aux',new THREE.BufferAttribute(tA,4));
  const traf=new THREE.Points(tg,mat);traf.frustumCulled=false;sc.add(traf);
  const placeAC=(a,pos,heading)=>{/* simple wingtip/tail geometry, 10 m span */const cx=Math.cos(heading),sx=Math.sin(heading);const pts=[[0,0,-5],[0,0,5],[-4,1,0],[3,0,0],[0,0,-2.5],[0,0,2.5],[0,-.4,0]];pts.forEach((p,j)=>{const x=p[0]*cx-p[2]*sx,z=p[0]*sx+p[2]*cx;tP.set([pos.x+x,pos.y+p[1],pos.z+z],(a*7+j)*3)})};
  /* state */
  const T={mode:'cruise',fog:.00008,v:new Array(NG).fill(1),glide:3,traffic:'',speed:1};let mt=0,t0=performance.now(),last=t0;
  const cur={p:new THREE.Vector3(0,900,9000),yaw:0,pitch:0,roll:0};
  function setView(p,yaw,pitch,roll,k){cur.p.lerp(p,k);const L=(a,b)=>a+(b-a)*k;cur.yaw=L(cur.yaw,yaw);cur.pitch=L(cur.pitch,pitch);cur.roll=L(cur.roll,roll);cam.position.copy(cur.p);cam.rotation.set(cur.pitch,cur.yaw,cur.roll)}
  const colMem={t0:0};
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;mt+=dt;U.uT.value=t;
    const k=1-Math.exp(-dt*(RM?6:1.6)),k2=1-Math.exp(-dt*1.4);
    for(let i=0;i<NG;i++)U.uVis.value[i]+=(T.v[i]-U.uVis.value[i])*k2;U.uFog.value+=(T.fog-U.uFog.value)*k2;
    let p=new THREE.Vector3(),yaw=0,pitch=0,roll=0,gain=1;const m=T.mode;
    if(m==='cruise'||m==='scan'||m==='cockpit'||m==='climb'){const P=90,s=(mt%P)/P;gain=Math.min(1,s/.04,(1-s)/.04);const alt=m==='climb'?T.alt||900:900;p.set(Math.sin(s*3)*300,alt,9000-s*16000);pitch=-.035;if(m==='cockpit')roll=T.bank||0}
    else if(m==='approach'){const P=34,s=(mt%P)/P;gain=Math.min(1,s/.05,(1-s)/.08);const d=4200*(1-s)+120,ga=T.glide*D2R,base=Math.tan(RW.slope*D2R)*300;p.set(0,Math.max(4,d*Math.tan(ga)+base),d-300);pitch=-ga*.9}
    else if(m==='inversion'){const P=7,s=(mt%P)/P;p.set(0,900,9000-mt*60);pitch=s<.55?.22:s<.62?.22-(s-.55)/.07*.22:0}
    else if(m==='coriolis'){yaw=mt*.25;p.set(Math.sin(yaw)*-2000,900,Math.cos(yaw)*-2000+3000);roll=.35+((mt%6)<.6?Math.sin((mt%6)/.6*Math.PI)*.35:0);pitch=-.05+((mt%6)<.6?Math.sin((mt%6)/.6*Math.PI)*.25:0)}
    else if(m==='elevator'){p.set(0,900+Math.sin(mt*1.1)*70,9000-mt*60);pitch=-.03+Math.cos(mt*1.1)*.06}
    else if(m==='falseh'){p.set(0,1500,6000-mt*40);roll=-.16;pitch=-.02}
    else if(m==='leans'){const P=10,s=(mt%P)/P;p.set(0,900,9000-mt*60);roll=s<.75?s/.75*.22:.22*(1-(s-.75)/.06);if(s>.81)roll=0}
    else if(m==='auto'){p.set(0,600,-1500);pitch=0;yaw=Math.sin(mt*.3)*.002}
    else if(m==='spiral'){const a=mt*.35,r=1100;p.set(Math.cos(a)*r,Math.max(300,2600-((mt*60)%2300)),Math.sin(a)*r-3000);yaw=-a;roll=.6;pitch=-.28}
    else if(m==='soma'){const P=8,s=(mt%P)/P;p.set(0,900,9000-mt*(60+s*140));pitch=-.03;roll=0}
    else if(m==='orbit'){const a=mt*.03;p.set(Math.cos(a)*6000,2400,Math.sin(a)*6000-2000);yaw=Math.PI/2-a;pitch=-.18}
    if(T.mode!=='approach'&&T.mode!=='spiral'&&T.mode!=='orbit'&&T.mode!=='coriolis'){p.z=((p.z+14000)%24000+24000)%24000-14000}
    U.uGain.value=gain;
    if(T.mode!=='spiral'&&T.mode!=='coriolis'&&T.mode!=='orbit')yaw=Math.PI*0+yaw;
    setView(p,yaw,pitch,roll,T.snap?1:k);T.snap=0;
    /* PAPI: white when above each light's angle */
    const pp=new THREE.Vector3(papiP[0],papiP[1],papiP[2]);const dz=cam.position.z-pp.z,ang=Math.atan2(cam.position.y-pp.y,Math.max(1,dz))/D2R;const A=[3.5,3.17,2.83,2.5];
    for(let i=0;i<4;i++){const wh=dz>0&&ang>A[i];papiC.set(wh?[1,.95,.85]:[1,.15,.13],i*3)}papiG.attributes.color.needsUpdate=true;
    /* traffic */
    if(T.traffic){const fwd=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(0,cur.yaw,0));const right=new THREE.Vector3(1,0,0).applyEuler(new THREE.Euler(0,cur.yaw,0));
      const P=16,s=((t-colMem.t0)%P)/P;
      if(T.traffic==='collide'||T.traffic==='both'){const brg=T.brg??.45,dist=3200*(1-s)+60;const dir=fwd.clone().multiplyScalar(Math.cos(brg)).add(right.clone().multiplyScalar(Math.sin(brg)));placeAC(0,cam.position.clone().add(dir.multiplyScalar(dist)).add(new THREE.Vector3(0,T.relAlt||0,0)),cur.yaw+Math.PI*.5-brg)}else placeAC(0,new THREE.Vector3(0,-9e5,0),0);
      if(T.traffic==='cross'||T.traffic==='both'){const along=(s-.5)*2600;placeAC(1,cam.position.clone().add(fwd.clone().multiplyScalar(1600)).add(right.clone().multiplyScalar(along)).add(new THREE.Vector3(0,80,0)),cur.yaw+Math.PI/2)}else placeAC(1,new THREE.Vector3(0,-9e5,0),0);
      tg.attributes.position.needsUpdate=true}
    traf.visible=!!T.traffic;
    rd.render(sc,cam);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  G={set(st){if(st.mode!==T.mode){mt=0;T.snap=1}if(st.traffic)colMem.t0=(performance.now()-t0)/1000;Object.assign(T,st);if(st.rwy&&(st.rwy[0]!==RW.w||st.rwy[1]!==RW.slope))buildRwy(st.rwy[0],st.rwy[1])},
    project(){/* screen position of the collision target, 0..1 */const v=new THREE.Vector3(tP[6],tP[7],tP[8]).project(cam);return{x:(v.x+1)/2,y:(1-v.y)/2,vis:v.z<1}},T};
}
try{glInit()}catch(e){console.warn(e);G=null}
window.WORLD=G;

/* ---------- music + sound ---------- */
const A={c:null,on:false,muted:false,e:.3,s:0,nx:0,ch:0};
const CH=window.CHORDS||[[57,60,64,69],[53,57,60,65],[55,60,64,67],[52,55,59,64]],BS=window.BASS||[45,41,48,40];
const fq=m=>440*Math.pow(2,(m-69)/12);
function aInit(){
  if(A.c)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=new AC();A.c=c;A.out=c.createGain();A.out.gain.value=0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;A.out.connect(comp);comp.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;A.noise=nb;
  const len=c.sampleRate*3.4|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.pow(1-i/len,2.5)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.42;A.rev.connect(rg);rg.connect(A.out);
  A.dl=c.createDelay(1.5);A.dl.delayTime.value=.5;const fb=c.createGain();fb.gain.value=.33;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2200;A.dl.connect(df);df.connect(fb);fb.connect(A.dl);df.connect(A.out);
  A.padF=c.createBiquadFilter();A.padF.type='lowpass';A.padF.frequency.value=600;const pg=c.createGain();pg.gain.value=.15;A.padF.connect(pg);pg.connect(A.out);pg.connect(A.rev);
  A.arp=c.createGain();A.arp.gain.value=.06;A.arp.connect(A.out);A.arp.connect(A.dl);A.arp.connect(A.rev);
  A.dr=c.createGain();A.dr.gain.value=.42;A.dr.connect(A.out);
  A.bF=c.createBiquadFilter();A.bF.type='lowpass';A.bF.frequency.value=250;const bg=c.createGain();bg.gain.value=.22;A.bF.connect(bg);bg.connect(A.out);
  /* heartbeat bed, used by the hypoxia and stress slides */
  A.hb=c.createGain();A.hb.gain.value=0;A.hb.connect(A.out);
  const eo=c.createOscillator();eo.type='sawtooth';eo.frequency.value=80;const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=200;const eg=c.createGain();eg.gain.value=.028;eo.connect(ef);ef.connect(eg);eg.connect(A.out);eo.start();
  A.nx=c.currentTime+.15;setInterval(tick,25);
}
function src(t,d){const s=A.c.createBufferSource();s.buffer=A.noise;s.loop=true;s.start(t);s.stop(t+d);return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function pad(ci,t,dur){const c=A.c;CH[ci].forEach(n=>[-7,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fq(n);o.detune.value=dt;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+2);g.gain.setValueAtTime(.05,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2.6);o.connect(g);g.connect(A.padF);o.start(t);o.stop(t+dur+2.7)}))}
function pluck(f,t,e){const c=A.c,o=c.createOscillator();o.type='triangle';o.frequency.value=f;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(800+e*3400,t);lp.frequency.exponentialRampToValueAtTime(300,t+.3);const g=c.createGain();env(g,t,.004,.5,.3);o.connect(lp);lp.connect(g);g.connect(A.arp);o.start(t);o.stop(t+.4)}
function kick(t,gn){const c=A.c,o=c.createOscillator();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(40,t+.13);const g=c.createGain();env(g,t,.002,.85,.4);o.connect(g);g.connect(gn||A.dr);o.start(t);o.stop(t+.5)}
function hat(t,d){const c=A.c,s=src(t,d+.05),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7600;const g=c.createGain();env(g,t,.001,.18,d);s.connect(hp);hp.connect(g);g.connect(A.dr)}
function bass(f,t,d){const c=A.c,o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();env(g,t,.01,.55,d);o.connect(g);g.connect(A.bF);o.start(t);o.stop(t+d+.1)}
function sched(s,t,e){if(s%32===0){A.ch=(s/32)%4;pad(A.ch,t,60/(80+e*40)*8)}const ch=CH[A.ch];
  if(e>.2){const ev=e>.6?1:2;if(s%ev===0){const seq=[0,2,1,3,2,1,3,0];pluck(fq(ch[seq[((s/ev)|0)%8]]+12),t,e)}}
  if(e>.3&&s%8===0)bass(fq(BS[A.ch]),t,.6);if(e>.5&&s%4===0)kick(t);if(e>.6&&s%4===2)hat(t,.06);if(e>.75&&s%2===1)hat(t,.025);
  if(s%4===0){kick(t,A.hb);kick(t+.16,A.hb)}}
function tick(){if(!A.c)return;const sp=60/(80+A.e*40)/4;while(A.nx<A.c.currentTime+.12){sched(A.s,A.nx,A.e);A.nx+=sp;A.s++}}
const now=()=>A.c.currentTime;
function setE(e,hb){A.e=e;A.hbv=hb||0;if(!A.c)return;const t=now();A.padF.frequency.setTargetAtTime(400+e*e*3500,t,1.2);A.dl.delayTime.setTargetAtTime(60/(80+e*40)*.75,t,.4);A.hb.gain.setTargetAtTime(A.hbv*.5,t,.8)}
function squelch(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.2),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=2.5;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.005);g.gain.setValueAtTime(.12,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.15);s.connect(bp);bp.connect(g);g.connect(A.out)}
function whoosh(v){if(!A.on)return;const c=A.c,t=now(),s=src(t,1.1),bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(3600,t+.7);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(bp);bp.connect(g);g.connect(A.out);g.connect(A.rev)}
function chime(){if(!A.on)return;const c=A.c,t=now();[[659,0],[523,.38]].forEach(([f,d])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();env(g,t+d,.005,.3,.9);o.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t+d);o.stop(t+d+1.1)})}
function ping(){if(!A.on)return;const c=A.c,t=now(),o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(1320,t);o.frequency.exponentialRampToValueAtTime(1180,t+1.2);const g=c.createGain();env(g,t,.004,.22,1.6);o.connect(g);g.connect(A.out);g.connect(A.rev);g.connect(A.dl);o.start(t);o.stop(t+1.8);whoosh(.1)}
function jet(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(250,t);lp.frequency.exponentialRampToValueAtTime(3000,t+.9);lp.frequency.exponentialRampToValueAtTime(380,t+2.4);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function wind(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.4),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=4;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.9);g.gain.linearRampToValueAtTime(0,t+2.2);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev)}
function alarm(){if(!A.on)return;const c=A.c,t=now();[0,.22,.44].forEach(d=>{const o=c.createOscillator();o.type='square';o.frequency.value=1180;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;const g=c.createGain();env(g,t+d,.005,.06,.14);o.connect(lp);lp.connect(g);g.connect(A.out);o.start(t+d);o.stop(t+d+.2)})}
function ttick(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.03),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200+R()*900;bp.Q.value=6;const g=c.createGain();env(g,t,.001,.1,.02);s.connect(bp);bp.connect(g);g.connect(A.out)}
function sound(on){
  if(on){aInit();if(!A.c)return;A.c.resume&&A.c.resume();A.on=true;A.muted=false;A.out.gain.cancelScheduledValues(now());A.out.gain.setTargetAtTime(.8,now(),.6);setE(A.e,A.hbv)}
  else{A.muted=true;if(A.c){A.on=false;A.out.gain.setTargetAtTime(0,now(),.2)}}
  pill.textContent=A.on?'♪ Sound on · M to mute':'♪ Sound off · M to turn on';pill.classList.add('show');clearTimeout(pill._t);pill._t=setTimeout(()=>pill.classList.remove('show'),2600)}
window.WX={tick:ttick,ping,alarm,chime};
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

/* ---------- apply each slide's scene ---------- */
const NG=14,ALL=()=>new Array(NG).fill(1);
window.applyVision=(o)=>{/* o: {hyp:0..1, night, rain} */const h=o.hyp||0;cv.style.filter=h?`grayscale(${Math.min(1,h*1.1)}) blur(${(h*1.6).toFixed(2)}px) brightness(${1-h*.25})`:'';tunnel.style.opacity=Math.min(.95,h*1.1);tunnel.style.setProperty('--r',(70-h*42)+'%');rain.classList.toggle('on',!!o.rain)};
addEventListener('deck:go',ev=>{const{fx,sl,el}=ev.detail,s=Object.assign({mode:'cruise',fog:.00008,glide:3,traffic:'',rwy:[45,0]},sl.scene||{});
  const v=ALL();(s.hide||[]).forEach(i=>v[i]=0);if(s.only){v.fill(0);s.only.forEach(i=>v[i]=1)}s.v=v;
  if(G)G.set(s);
  const live=sl.type==='live'||sl.type==='title';cv.style.opacity=live?1:s.dim?.32:.5;
  panel.classList.toggle('on',!!s.panel&&live);scanSvg.classList.toggle('on',!!s.scanGrid);
  applyVision({hyp:s.hyp||0,rain:s.rain});
  document.querySelectorAll('#sky i').forEach(i=>i.classList.toggle('on',i.dataset.k===(s.sky||'dusk')));
  setE(s.e??.35,s.hb);
  if(fx!=='none'){if(fx!=='dip')squelch();
    if(fx==='taxi'||fx==='back')whoosh(.12);else if(fx==='hold')chime();else if(fx==='beacon')ping();
    else if(fx==='rush'){jet();if(!RM)vp.animate([{transform:'none'},{transform:'translate(-7px,3px)'},{transform:'translate(6px,-3px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],{duration:560,delay:200})}
    else if(fx==='fog')wind();else if(fx==='flash')alarm();else whoosh(.06)}
  if(fx!=='dip')el.querySelectorAll('h1,h2.t').forEach(h=>decode(h))});
}

addEventListener('deck:go',ev=>{const s=ev.detail.sl.scene||{};document.getElementById('wings').classList.toggle('on',!!s.wings&&ev.detail.sl.type==='live')});