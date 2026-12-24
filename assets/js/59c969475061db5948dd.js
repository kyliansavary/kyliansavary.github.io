{
/* ===== CINEMATIC LAYER: 3D night airfield, generated score, cockpit sound effects, decode headings ===== */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,R=Math.random,TAU=Math.PI*2;
const stage=document.getElementById('stage'),vp=document.getElementById('vp');
const cv=document.createElement('canvas');cv.id='gl3';stage.insertBefore(cv,document.getElementById('fx'));
const spot=document.createElement('div');spot.id='spot';document.body.appendChild(spot);
const redfl=document.createElement('div');redfl.id='redfl';document.body.appendChild(redfl);
const pill=document.createElement('button');pill.id='sndpill';pill.type='button';pill.textContent='♪ Sound starts when you begin · M to mute';document.body.appendChild(pill);
addEventListener('pointermove',e=>{spot.style.setProperty('--mx',e.clientX+'px');spot.style.setProperty('--my',e.clientY+'px')},{passive:true});

/* ---------- 3D airfield ---------- */
let G=null;
function glInit(){
  if(!window.THREE)return;
  let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  rd.setPixelRatio(1);rd.setSize(1600,900,false);rd.setClearColor(0x000000,0);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,16/9,.5,12000);
  const P=[],C=[],SZ=[],K=[],PH=[];
  const add=(x,y,z,c,s,k,ph)=>{P.push(x,y,z);C.push(c[0],c[1],c[2]);SZ.push(s);K.push(k||0);PH.push(ph||0)};
  const WHT=[1,.93,.8],AMB=[1,.68,.18],GRN=[.25,1,.55],RED=[1,.16,.14],BLU=[.32,.52,1],YEL=[1,.82,.28],SOD=[1,.55,.2];
  const RL=2400,HW=22.5;
  for(let z=0;z>=-RL;z-=60){const c=z<-RL+600?AMB:WHT;add(-HW-2,1,z,c,1.1);add(HW+2,1,z,c,1.1)}
  for(let x=-HW;x<=HW;x+=3){add(x,.6,3,GRN,1.2);add(x,.6,-RL-3,RED,1.2)}
  for(let z=-20;z>-RL;z-=15){const d=RL+z;const c=d<300?RED:(d<900?((Math.round(z/15)&1)?RED:WHT):WHT);add(0,.4,z,c,.8)}
  for(let z=-30;z>-900;z-=30)for(const sx of[-1,1])for(let k=0;k<3;k++)add(sx*(6+k*1.5),.4,z,WHT,.7);
  for(let z=30;z<=900;z+=30){for(let k=-2;k<=2;k++)add(k*1.2,.8,z,WHT,1);if(z>=300)add(0,1.2,z,WHT,2.4,1,(900-z)/900)}
  for(let x=-15;x<=15;x+=1.5)add(x,.8,300,WHT,1);
  for(let x=-8;x<=8;x+=1)add(x,.8,150,WHT,.9);
  const TX=200;
  for(let z=150;z>=-2600;z-=40){add(TX-12,.6,z,BLU,.9);add(TX+12,.6,z,BLU,.9)}
  for(let z=150;z>=-2600;z-=15)add(TX,.3,z,GRN,.55);
  for(const cz of[-300,-1200,-2100]){
    for(let x=HW+10;x<TX-12;x+=20){add(x,.6,cz-12,BLU,.9);add(x,.6,cz+12,BLU,.9)}
    for(let x=6;x<TX;x+=8)add(x,.3,cz,x<70?((Math.round(x/8)&1)?YEL:GRN):GRN,.6);
    for(let z=-10;z<=10;z+=2.5)add(58,.5,cz+z,RED,.9,3);
    for(let x=HW+3;x<52;x+=6)add(x,.3,cz,RED,.8,3);
    add(62,1.4,cz-15,YEL,1.6,4,0);add(62,1.4,cz-13,YEL,1.6,4,.5);add(62,1.4,cz+13,YEL,1.6,4,0);add(62,1.4,cz+15,YEL,1.6,4,.5);
  }
  add(330,46,-900,GRN,7,2,0);add(330,46,-900,WHT,7,2,.5);
  for(let i=0;i<10;i++)add(322+R()*16,38+R()*4,-905+R()*10,AMB,.8,5,R());
  for(let i=0;i<140;i++)add(300+R()*320,4+R()*10,-1150-R()*600,SOD,1,5,R());
  for(let i=0;i<1400;i++){const a=R()*TAU,r=3200+Math.pow(R(),.6)*4200;add(Math.cos(a)*r,0,-1200+Math.sin(a)*r,R()<.7?SOD:(R()<.5?WHT:[.8,.85,1]),1.6+R()*1.6,5,R())}
  for(let i=0;i<900;i++){const u=.06+R()*.94,t=R()*TAU,s=Math.sqrt(1-u*u),r=9000;add(Math.cos(t)*s*r,u*r,Math.sin(t)*s*r-1200,[.85,.88,1],6+R()*7,7,R())}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  g.setAttribute('size',new THREE.Float32BufferAttribute(SZ,1));g.setAttribute('kind',new THREE.Float32BufferAttribute(K,1));g.setAttribute('ph',new THREE.Float32BufferAttribute(PH,1));
  const U={uT:{value:0},uStop:{value:0},uFog:{value:.00005},uScale:{value:3200},uGain:{value:1}};
  const vs=`attribute float size,kind,ph;uniform float uT,uStop,uFog,uScale,uGain;varying vec3 vC;varying float vA;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float d=max(1.,-mv.z);float a=1.,big=1.;
  if(kind>.5&&kind<1.5){float f=fract(uT+ph);a=pow(max(0.,1.-f*10.),2.)*1.8;big=1.+a*.6;}
  else if(kind>1.5&&kind<2.5){float f=fract(uT*.5+ph);a=pow(max(0.,cos(f*6.2832)),26.)*2.6;big=1.+a;}
  else if(kind>2.5&&kind<3.5){a=uStop;}
  else if(kind>3.5&&kind<4.5){a=.08+step(.5,fract(uT*.9+ph))*1.1;}
  else if(kind>4.5&&kind<5.5){a=.65+.35*sin(uT*1.7+ph*60.);}
  else if(kind>5.5&&kind<6.5){a=step(.93,fract(uT*1.05+ph))*2.5;big=1.+a*.5;}
  else if(kind>6.5){a=(.32+.22*sin(uT*1.3+ph*80.))/exp(-uFog*d);}
  vA=a*exp(-uFog*d)*uGain;vC=color;gl_PointSize=clamp(size*(uScale/d+2.4),1.8,90.)*big;}`;
  const fs=`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float core=smoothstep(.32,0.,r),halo=smoothstep(1.,0.,r);vec3 col=vC*(core*1.3+halo*halo*.55)*vA;gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));}`;
  const mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexColors:true});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;sc.add(pts);
  /* aircraft: nav lights, strobes, landing light */
  const AP=new Float32Array(7*3),ag=new THREE.BufferGeometry();
  ag.setAttribute('position',new THREE.BufferAttribute(AP,3));
  ag.setAttribute('color',new THREE.Float32BufferAttribute([1,.15,.12, .2,1,.45, 1,1,1, 1,1,1, 1,1,1, 1,.95,.85, 1,.2,.2],3));
  ag.setAttribute('size',new THREE.Float32BufferAttribute([1.6,1.6,1.4,2.2,2.2,9,1.4],1));
  ag.setAttribute('kind',new THREE.Float32BufferAttribute([0,0,0,6,6,0,6],1));
  ag.setAttribute('ph',new THREE.Float32BufferAttribute([0,0,0,0,.08,0,.5],1));
  const ap=new THREE.Points(ag,mat);ap.frustumCulled=false;sc.add(ap);
  /* PAPI, colors follow the camera's real glidepath angle */
  const PP=new Float32Array([-38,1,-300,-44,1,-300,-50,1,-300,-56,1,-300]),pc=new Float32Array(12),pg=new THREE.BufferGeometry();
  pg.setAttribute('position',new THREE.BufferAttribute(PP,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
  pg.setAttribute('size',new THREE.Float32BufferAttribute([2,2,2,2],1));pg.setAttribute('kind',new THREE.Float32BufferAttribute([0,0,0,0],1));pg.setAttribute('ph',new THREE.Float32BufferAttribute([0,0,0,0],1));
  const pp=new THREE.Points(pg,mat);pp.frustumCulled=false;sc.add(pp);
  const PAPI=[3.5,3.17,2.83,2.5];
  /* camera paths */
  const tan3=Math.tan(3*Math.PI/180);
  const MODES={
    approach:{P:40,f:s=>{const z=1900-s*2500,y=z>-300?Math.max(3,(z+300)*tan3):3+(-300-z)*.09;return[Math.sin(s*7)*4,y,z,0,0,z-900]}},
    orbit:{P:120,f:s=>{const a=s*TAU;return[Math.cos(a)*1500,380,-1200+Math.sin(a)*1500,0,0,-1200]}},
    taxi:{P:70,f:s=>{const z=180-s*2700;return[TX,4.5,z,TX-30,1.5,z-260]}},
    hold:{P:1e9,f:s=>{const w=Math.sin(performance.now()/5200)*6;return[86,5,-1200+w,-20,6,-1340]}},
    takeoff:{P:24,f:s=>{const u=Math.min(1,s/.75),z=-30-2500*u*u,y=3+Math.max(0,u-.62)*520+(s>.75?(s-.75)*900:0);return[0,y,z-(s>.75?(s-.75)*2200:0),0,y*.7,z-600]}},
    dive:{P:30,f:s=>{const a=s*TAU*.5-1;return[Math.cos(a)*520,90+Math.sin(s*TAU)*30,-1200+Math.sin(a)*520,0,0,-1200]}}
  };
  const T={mode:'orbit',fog:.00005,stop:0},cur={p:new THREE.Vector3(0,600,2400),l:new THREE.Vector3(0,0,-1200)};
  let t0=performance.now(),last=t0,mt=0;
  function plane(t){
    const tt=t%38;let x=0,y=2.5,z=-40,on=1;
    if(tt<7){z=-40}else if(tt<23){const u=(tt-7)/16;z=-40-2200*u*u;y=2.5+Math.max(0,u-.62)*300}
    else{const u=tt-23;z=-2240-u*95;y=116+u*40}
    const s=[[-17,0,4],[17,0,4],[0,3,22],[-17,0,4],[17,0,4],[0,-1,-14],[0,4,10]];
    s.forEach((o,i)=>{AP[i*3]=x+o[0];AP[i*3+1]=y+o[1];AP[i*3+2]=z+o[2]});ag.attributes.position.needsUpdate=true;
  }
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;mt+=dt;U.uT.value=t;
    const M=MODES[T.mode],s=(mt%M.P)/M.P,o=M.f(s);
    U.uGain.value=M.P<1e8?Math.min(1,s/.035,(1-s)/.035):1;
    const k=1-Math.exp(-dt*(RM?6:1.6));
    cur.p.lerp(new THREE.Vector3(o[0],o[1],o[2]),k);cur.l.lerp(new THREE.Vector3(o[3],o[4],o[5]),k);
    cam.position.copy(cur.p);cam.lookAt(cur.l);
    U.uFog.value+=(T.fog-U.uFog.value)*k;U.uStop.value+=(T.stop-U.uStop.value)*k;
    plane(t);
    const dz=cam.position.z-(-300),ang=Math.atan2(cam.position.y-1,Math.max(1,dz))*180/Math.PI;
    for(let i=0;i<4;i++){const wht=dz>0&&ang>PAPI[i];pc[i*3]=1;pc[i*3+1]=wht?.95:.15;pc[i*3+2]=wht?.85:.13}
    pg.attributes.color.needsUpdate=true;
    rd.render(sc,cam);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  G={set(mode,fog,stop){if(mode!==T.mode){T.mode=mode;mt=0}T.fog=fog;T.stop=stop}};
}
try{glInit()}catch(e){G=null}

/* ---------- music + sound effects ---------- */
const A={c:null,on:false,muted:false,e:.3,s:0,nx:0,ch:0};
const CH=[[57,60,64,69],[53,57,60,65],[55,60,64,67],[55,59,62,67]],BS=[45,41,48,43];
const fq=m=>440*Math.pow(2,(m-69)/12);
function aInit(){
  if(A.c)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=new AC();A.c=c;A.out=c.createGain();A.out.gain.value=0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;A.out.connect(comp);comp.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;A.noise=nb;
  const len=c.sampleRate*3.2|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.pow(1-i/len,2.6)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.4;A.rev.connect(rg);rg.connect(A.out);
  A.dl=c.createDelay(1.5);A.dl.delayTime.value=.5;const fb=c.createGain();fb.gain.value=.34;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2200;A.dl.connect(df);df.connect(fb);fb.connect(A.dl);df.connect(A.out);
  A.padF=c.createBiquadFilter();A.padF.type='lowpass';A.padF.frequency.value=600;A.padF.Q.value=.8;const pg=c.createGain();pg.gain.value=.15;A.padF.connect(pg);pg.connect(A.out);pg.connect(A.rev);
  A.arp=c.createGain();A.arp.gain.value=.07;A.arp.connect(A.out);A.arp.connect(A.dl);A.arp.connect(A.rev);
  A.dr=c.createGain();A.dr.gain.value=.45;A.dr.connect(A.out);
  A.bF=c.createBiquadFilter();A.bF.type='lowpass';A.bF.frequency.value=260;const bg=c.createGain();bg.gain.value=.22;A.bF.connect(bg);bg.connect(A.out);
  /* idling turbine hum under everything */
  const eo=c.createOscillator();eo.type='sawtooth';eo.frequency.value=55;const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=180;A.eng=c.createGain();A.eng.gain.value=.03;eo.connect(ef);ef.connect(A.eng);A.eng.connect(A.out);eo.start();
  const wo=c.createOscillator();wo.type='sine';wo.frequency.value=3150;A.whine=c.createGain();A.whine.gain.value=.004;wo.connect(A.whine);A.whine.connect(A.out);wo.start();
  A.nx=c.currentTime+.15;setInterval(tick,25);
}
function src(t,d){const s=A.c.createBufferSource();s.buffer=A.noise;s.loop=true;s.start(t);s.stop(t+d);return s}
function env(g,t,a,p,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function pad(ci,t,dur){const c=A.c;CH[ci].forEach(n=>[-7,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fq(n);o.detune.value=dt;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+2);g.gain.setValueAtTime(.05,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2.6);o.connect(g);g.connect(A.padF);o.start(t);o.stop(t+dur+2.7)}))}
function pluck(f,t,e){const c=A.c,o=c.createOscillator();o.type='triangle';o.frequency.value=f;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(800+e*3600,t);lp.frequency.exponentialRampToValueAtTime(300,t+.3);const g=c.createGain();env(g,t,.004,.5,.3);o.connect(lp);lp.connect(g);g.connect(A.arp);o.start(t);o.stop(t+.4)}
function kick(t){const c=A.c,o=c.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);const g=c.createGain();env(g,t,.002,.9,.4);o.connect(g);g.connect(A.dr);o.start(t);o.stop(t+.5)}
function hat(t,d){const c=A.c,s=src(t,d+.05),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7500;const g=c.createGain();env(g,t,.001,.2,d);s.connect(hp);hp.connect(g);g.connect(A.dr)}
function bass(f,t,d){const c=A.c,o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();env(g,t,.01,.55,d);o.connect(g);g.connect(A.bF);o.start(t);o.stop(t+d+.1)}
function sched(s,t,e){
  if(s%32===0){A.ch=(s/32)%4;pad(A.ch,t,60/(80+e*40)*8)}
  const ch=CH[A.ch];
  if(e>.2){const ev=e>.6?1:2;if(s%ev===0){const seq=[0,2,1,3,2,1,3,0];pluck(fq(ch[seq[((s/ev)|0)%8]]+12),t,e)}}
  if(e>.3&&s%8===0)bass(fq(BS[A.ch]),t,.6);
  if(e>.5&&s%4===0)kick(t);
  if(e>.6&&s%4===2)hat(t,.06);
  if(e>.75&&s%2===1)hat(t,.025);
}
function tick(){if(!A.c)return;const sp=60/(80+A.e*40)/4;while(A.nx<A.c.currentTime+.12){sched(A.s,A.nx,A.e);A.nx+=sp;A.s++}}
function setE(e){A.e=e;if(!A.c)return;const t=A.c.currentTime;A.padF.frequency.setTargetAtTime(400+e*e*3600,t,1.2);A.dl.delayTime.setTargetAtTime(60/(80+e*40)*.75,t,.4)}
const now=()=>A.c.currentTime;
function squelch(){if(!A.on)return;const c=A.c,t=now(),s=src(t,.2),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=2.5;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.005);g.gain.setValueAtTime(.16,t+.09);g.gain.exponentialRampToValueAtTime(.0001,t+.16);s.connect(bp);bp.connect(g);g.connect(A.out);
  const o=c.createOscillator();o.type='square';o.frequency.value=1200;const og=c.createGain();env(og,t,.001,.05,.03);o.connect(og);og.connect(A.out);o.start(t);o.stop(t+.06)}
function whoosh(v){if(!A.on)return;const c=A.c,t=now(),s=src(t,1.1),bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(3800,t+.7);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(bp);bp.connect(g);g.connect(A.out);g.connect(A.rev)}
function chime(){if(!A.on)return;const c=A.c,t=now();[[659,0],[523,.38]].forEach(([f,d])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2.01;const g=c.createGain();env(g,t+d,.005,.32,.9);const g2=c.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t+d);o2.start(t+d);o.stop(t+d+1.1);o2.stop(t+d+1.1)})}
function sweep(){if(!A.on)return;const c=A.c,t=now(),o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(380,t);o.frequency.exponentialRampToValueAtTime(1500,t+1.1);const lfo=c.createOscillator();lfo.frequency.value=9;const lg=c.createGain();lg.gain.value=.08;lfo.connect(lg);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);lg.connect(g.gain);o.connect(g);g.connect(A.out);g.connect(A.rev);o.start(t);lfo.start(t);o.stop(t+1.5);lfo.stop(t+1.5);whoosh(.12)}
function jet(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(250,t);lp.frequency.exponentialRampToValueAtTime(3200,t+.9);lp.frequency.exponentialRampToValueAtTime(380,t+2.4);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev);
  const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(820,t);o.frequency.exponentialRampToValueAtTime(520,t+2.2);const of=c.createBiquadFilter();of.type='bandpass';of.frequency.value=900;of.Q.value=3;const og=c.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.05,t+.8);og.gain.exponentialRampToValueAtTime(.0001,t+2.3);o.connect(of);of.connect(og);og.connect(A.out);o.start(t);o.stop(t+2.4)}
function wind(){if(!A.on)return;const c=A.c,t=now(),s=src(t,2.4),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=4;const lfo=c.createOscillator();lfo.frequency.value=.7;const lg=c.createGain();lg.gain.value=250;lfo.connect(lg);lg.connect(lp.frequency);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.9);g.gain.linearRampToValueAtTime(0,t+2.2);s.connect(lp);lp.connect(g);g.connect(A.out);g.connect(A.rev);lfo.start(t);lfo.stop(t+2.4)}
function clatter(n){if(!A.on)return;const c=A.c,t0=now()+.2;for(let i=0;i<n;i++){const t=t0+i*.028+R()*.02,s=src(t,.03),hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2600+R()*1800;hp.Q.value=4;const g=c.createGain();env(g,t,.001,.12+R()*.08,.025);s.connect(hp);hp.connect(g);g.connect(A.out)}}
function sound(on){
  if(on){aInit();if(!A.c)return;A.c.resume&&A.c.resume();A.on=true;A.muted=false;A.out.gain.cancelScheduledValues(now());A.out.gain.setTargetAtTime(.8,now(),.6);setE(A.e)}
  else{A.muted=true;if(A.c){A.on=false;A.out.gain.setTargetAtTime(0,now(),.2)}}
  pill.textContent=A.on?'♪ Sound on · M to mute':'♪ Sound off · M to turn on';pill.classList.add('show');clearTimeout(pill._t);pill._t=setTimeout(()=>pill.classList.remove('show'),2600);
}
const first=()=>{if(!A.c&&!A.muted)sound(true)};
addEventListener('pointerdown',first,{once:true});
addEventListener('keydown',e=>{if(e.key==='m'||e.key==='M'){if(e.target.matches&&e.target.matches('input,textarea'))return;sound(!A.on);return}first()});
pill.addEventListener('click',e=>{e.stopPropagation();sound(!A.on)});
setTimeout(()=>{if(!A.c)pill.classList.add('show')},600);

/* ---------- decode headings ---------- */
const CHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/-';
function decode(h){
  if(RM)return;const nodes=[];const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.textContent.trim())nodes.push([n,n.textContent]);
  let f=0;const tot=34;const th=nodes.map(([n,s])=>[...s].map((c,i)=>(i/s.length)*tot*.6+R()*tot*.4));
  const run=()=>{nodes.forEach(([n,s],j)=>{let o='';for(let i=0;i<s.length;i++){const c=s[i];o+=(c===' '||c===' '||f>=th[j][i])?c:CHS[(R()*CHS.length)|0]}n.textContent=o});f++;if(f<=tot)requestAnimationFrame(run);else nodes.forEach(([n,s])=>n.textContent=s)};
  setTimeout(run,140);
}

/* ---------- per-slide direction ---------- */
function scene(sl){
  const p=sl.part||'',t=sl.title||'';const div=(sl.cls||'').includes('div');
  let mode='orbit',fog=.00005,stop=0,e=.3;
  if(p==='Title'){mode='approach';e=.35}
  else if(p==='Lesson plan'||p==='Overview'){mode='orbit';e=.2}
  else if(p==='Knowledge'){mode='hold';stop=1;e=.32}
  else if(p.includes('Markings')){mode=div?'dive':'taxi';e=.38}
  else if(p.includes('Signs')){mode=div?'dive':'taxi';e=.42}
  else if(p.includes('Lighting')){mode='approach';e=.48}
  else if(p.includes('RWSL')){mode='hold';stop=1;e=.56}
  else if(p.includes('Taxi ops')){mode=div?'takeoff':'taxi';e=.6}
  else if(p.includes('Risk')){mode='hold';stop=.6;e=.52}
  else if(p==='Synthesis'){mode='takeoff';e=.82}
  else if(p==='Close'){mode='approach';e=.3}
  if(/Night/.test(t)){mode='taxi';fog=.0006}
  if(/[Ll]ow-visibility|LAX|fog/.test(t)){mode='taxi';fog=.004;stop=1}
  if(/Stop bar|holding position|LUAW|Line up/.test(t))stop=1;
  if(/beacon/i.test(t))mode='dive';
  return{mode,fog,stop,e,div};
}
addEventListener('deck:go',ev=>{
  const{fx,sl,el}=ev.detail,S=scene(sl);
  if(G)G.set(S.mode,S.fog,S.stop);
  cv.classList.toggle('full',S.div);
  setE(S.e);
  if(fx!=='none'){squelch();
    if(fx==='taxi'||fx==='back')whoosh(.13);
    else if(fx==='hold'){chime();if(!RM){redfl.classList.remove('go');void redfl.offsetWidth;redfl.classList.add('go')}}
    else if(fx==='beacon')sweep();
    else if(fx==='rush'){jet();if(!RM)vp.animate([{transform:'none'},{transform:'translate(-8px,4px)'},{transform:'translate(7px,-4px)'},{transform:'translate(-4px,2px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:620,delay:220})}
    else if(fx==='fog')wind();
    else whoosh(.1);
  }
  if(S.div)clatter(46);
  else el.querySelectorAll('h1,h2,.t').forEach(h=>{if(!h.closest('svg'))decode(h)});
});
}
