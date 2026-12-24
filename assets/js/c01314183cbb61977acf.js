{
/* ===================== CINEMATIC LAYER: synthetic-vision flight, GPS constellation, sound ===================== */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,D=Math.PI/180;
const cv=document.getElementById('gl3'),veil=document.getElementById('veil');
let G=null;
function hash(x,z){let h=Math.sin(x*127.1+z*311.7)*43758.5453;return h-Math.floor(h)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
  const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z){let s=0,a=1,f=1,n=0;for(let i=0;i<6;i++){s+=a*vnoise(x*f,z*f);n+=a;a*=.5;f*=2.03}return s/n}
function terrainH(x,z){
  const r=Math.hypot(x*.7,z*.35);const flat=Math.min(1,Math.max(0,(r-1800)/4200));
  let h=fbm(x/5200+7.3,z/5200+2.1);h=Math.pow(Math.max(0,h-.32),1.6)*5200;
  const ridge=1-Math.abs(fbm(x/9000,z/9000)*2-1);h+=Math.pow(ridge,3)*900;
  return h*flat*flat;
}
function glInit(){
  if(!window.THREE)return;
  let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){return}
  rd.setPixelRatio(1);rd.setSize(1600,900,false);
  const cam=new THREE.PerspectiveCamera(56,16/9,2,90000);
  /* ---------- world scene ---------- */
  const sc=new THREE.Scene();
  const U={uFog:{value:.00006},uFogC:{value:new THREE.Color('#1a2638')},uNight:{value:0},uT:{value:0},uCloud:{value:0},uSky1:{value:new THREE.Color('#0a1830')},uSky2:{value:new THREE.Color('#3b5d86')}};
  const skyM=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 uSky1,uSky2,uFogC;uniform float uCloud;varying vec3 vP;void main(){float y=vP.y;vec3 c=mix(uSky2,uSky1,smoothstep(-.02,.45,y));c=mix(c,uFogC,uCloud*.9);gl_FragColor=vec4(c,1.);}`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(80000,32,16),skyM);sc.add(sky);
  const N=220,SZ=60000,tg=new THREE.PlaneGeometry(SZ,SZ,N,N);tg.rotateX(-Math.PI/2);
  const tp=tg.attributes.position;for(let i=0;i<tp.count;i++){tp.setY(i,terrainH(tp.getX(i),tp.getZ(i)))}
  tg.computeVertexNormals();
  const terM=new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},
    vertexShader:`varying vec3 vW;varying vec3 vN;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uFog,uNight,uCloud;uniform vec3 uFogC;varying vec3 vW;varying vec3 vN;varying float vD;
    void main(){float h=vW.y;vec3 lo=vec3(.16,.33,.15),mid=vec3(.42,.34,.21),hi=vec3(.58,.52,.44),sn=vec3(.86,.88,.9);
      vec3 c=mix(lo,mid,smoothstep(150.,900.,h));c=mix(c,hi,smoothstep(900.,1700.,h));c=mix(c,sn,smoothstep(1900.,2500.,h));
      float l=clamp(dot(normalize(vN),normalize(vec3(-.5,.8,.3))),0.,1.)*.75+.3;c*=l;
      vec2 g=abs(fract(vW.xz/600.-.5)-.5)/fwidth(vW.xz/600.);float line=1.-min(min(g.x,g.y),1.);
      c=mix(c,vec3(.75,.9,1.),line*.22*(1.-uNight));
      vec3 nc=c*.12+vec3(.05,.55,.65)*line*.55;c=mix(c,nc,uNight);
      float f=1.-exp(-uFog*vD);gl_FragColor=vec4(mix(c,uFogC,clamp(f,0.,1.)),1.);}`});
  sc.add(new THREE.Mesh(tg,terM));
  const rwy=new THREE.Mesh(new THREE.PlaneGeometry(45,2400).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x15181c}));rwy.position.set(0,1.2,-450);sc.add(rwy);
  /* light points */
  const P=[],C=[],SZs=[],K=[],PH=[];const add=(x,y,z,c,s,k,ph)=>{P.push(x,y,z);C.push(...c);SZs.push(s);K.push(k||0);PH.push(ph||0)};
  const W=[1,.94,.82],GR=[.3,1,.55],RD=[1,.2,.16],AM=[1,.7,.2],BL=[.35,.55,1];
  const TH=750,END=-1650;
  for(let z=TH;z>=END;z-=60){add(-25,2,z,z<END+600?AM:W,1.1);add(25,2,z,z<END+600?AM:W,1.1)}
  for(let x=-24;x<=24;x+=3){add(x,2,TH+3,GR,1.3);add(x,2,END-3,RD,1.3)}
  for(let z=TH-20;z>END;z-=15)add(0,1.6,z,W,.7);
  for(let z=TH+30;z<=TH+900;z+=30){for(let k=-2;k<=2;k++)add(k*1.3,2,z,W,1.1);if(z>=TH+300)add(0,3,z,W,2.6,1,(TH+900-z)/600)}
  for(let x=-16;x<=16;x+=1.6)add(x,2,TH+300,W,1.1);
  for(let i=0;i<4;i++)add(-38-i*6,2,TH-300,RD,1.6,3,i);
  for(let i=0;i<1800;i++){const a=Math.random()*TAU,r=6000+Math.pow(Math.random(),.7)*16000,x=Math.cos(a)*r,z=Math.sin(a)*r;add(x,terrainH(x,z)+6,z,Math.random()<.75?AM:W,1.4+Math.random()*1.4,5,Math.random())}
  for(let i=0;i<900;i++){const u=.08+Math.random()*.92,t=Math.random()*TAU,s=Math.sqrt(1-u*u),r=60000;add(Math.cos(t)*s*r,u*r,Math.sin(t)*s*r,[.85,.9,1],5+Math.random()*6,7,Math.random())}
  const pg=new THREE.BufferGeometry();
  pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));pg.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  pg.setAttribute('size',new THREE.Float32BufferAttribute(SZs,1));pg.setAttribute('kind',new THREE.Float32BufferAttribute(K,1));pg.setAttribute('ph',new THREE.Float32BufferAttribute(PH,1));
  const PU={uT:U.uT,uFog:U.uFog,uNight:U.uNight,uCloud:U.uCloud,uPapi:{value:0}};
  const ptsVS=`attribute float size,kind,ph;uniform float uT,uFog,uNight,uCloud,uPapi;varying vec3 vC;varying float vA;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float d=max(1.,-mv.z);float a=.35+.65*uNight,big=1.;vC=color;
   if(kind>.5&&kind<1.5){float f=fract(uT*.5+ph);a=pow(max(0.,1.-f*9.),2.)*2.;big=1.+a*.5;}
   else if(kind>2.5&&kind<3.5){vC=ph<uPapi?vec3(1.,.95,.86):vec3(1.,.18,.15);a=1.;}
   else if(kind>4.5&&kind<5.5){a=(.5+.3*sin(uT*1.5+ph*50.))*uNight;}
   else if(kind>6.5){a=(.3+.2*sin(uT*1.1+ph*70.))*uNight*(1.-uCloud);d=1.;}
   vA=a*exp(-uFog*d*.85);gl_PointSize=clamp(size*(2600./d+2.),1.5,70.)*big;}`;
  const ptsFS=`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float core=smoothstep(.35,0.,r),halo=smoothstep(1.,0.,r);vec3 col=vC*(core*1.3+halo*halo*.5)*vA;gl_FragColor=vec4(col,1.);}`;
  const addMat=u=>new THREE.ShaderMaterial({uniforms:u,vertexShader:ptsVS,fragmentShader:ptsFS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true});
  const lp=new THREE.Points(pg,addMat(PU));lp.frustumCulled=false;sc.add(lp);
  /* cloud puffs that stream past the camera in IMC */
  const cn=900,cp=new Float32Array(cn*3);for(let i=0;i<cn;i++){cp[i*3]=(Math.random()-.5)*1600;cp[i*3+1]=(Math.random()-.5)*700;cp[i*3+2]=Math.random()*3000}
  const cgeo=new THREE.BufferGeometry();cgeo.setAttribute('position',new THREE.BufferAttribute(cp,3));
  const cmat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`uniform float uT;varying float vA;void main(){vec3 p=position;p.z=-mod(p.z-uT*260.,3000.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=smoothstep(3000.,1400.,d)*smoothstep(20.,160.,d);gl_PointSize=clamp(90000./d,4.,480.);}`,
    fragmentShader:`uniform float uCloud;uniform vec3 uFogC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(uFogC*1.35+.05,(1.-r)*(1.-r)*.16*vA*uCloud);}`});
  const clouds=new THREE.Points(cgeo,cmat);clouds.frustumCulled=false;cam.add(clouds);sc.add(cam);
  /* ---------- space scene: GPS constellation ---------- */
  const sp=new THREE.Scene();const RE=1000;
  const earthM=new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},
    vertexShader:`varying vec3 vN;varying vec3 vP;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uT;varying vec3 vN;varying vec3 vP;varying vec3 vV;
     float hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
     void main(){vec3 n=normalize(vP);float lat=asin(n.y),lon=atan(n.z,n.x);
      vec2 g=abs(fract(vec2(lat,lon)/0.2617994-.5)-.5)/fwidth(vec2(lat,lon)/0.2617994);float line=1.-min(min(g.x,g.y),1.);
      float land=step(.56,hs(n*7.)*.5+hs(n*3.3)*.5);
      vec3 c=mix(vec3(.01,.04,.09),vec3(.03,.12,.14),land)+vec3(.1,.7,.85)*line*.6;
      float rim=pow(1.-max(dot(vN,vV),0.),3.);c+=vec3(.15,.55,1.)*rim*.9;gl_FragColor=vec4(c,1.);}`});
  sp.add(new THREE.Mesh(new THREE.SphereGeometry(RE,64,48),earthM));
  const atmM=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vN;varying vec3 vV;void main(){float r=1.-abs(dot(vN,vV));float a=pow(r,2.6)*1.25;gl_FragColor=vec4(mix(vec3(.15,.45,1.),vec3(.55,.85,1.),r)*a,1.);}`});
  sp.add(new THREE.Mesh(new THREE.SphereGeometry(RE*1.035,96,64),atmM));
  const OR=RE*(1+20200/6371),sats=[],ringM=new THREE.LineBasicMaterial({color:0x26dcf2,transparent:true,opacity:.45});
  const satP=new Float32Array(27*3),satC=[],satS=[],satK=[],satPh=[];
  for(let p=0;p<6;p++){const raan=p*60*D,inc=55*D;const pts=[];
    for(let i=0;i<=128;i++){const a=i/128*TAU;pts.push(orb(a,raan,inc,OR))}
    
    for(let s=0;s<4;s++){sats.push({raan,inc,a0:s*TAU/4+p*.45,r:OR});satC.push(1,.31,.85);satS.push(8);satK.push(1);satPh.push(Math.random())}}
  for(let g=0;g<3;g++){sats.push({raan:0,inc:0,a0:g*1.1-2.2,r:RE*6.6,geo:1});satC.push(1,.7,.12);satS.push(9);satK.push(1);satPh.push(.5)}
  function orb(a,raan,inc,r){const x=Math.cos(a)*r,y=Math.sin(a)*r;const y2=y*Math.cos(inc),z2=y*Math.sin(inc);return new THREE.Vector3(x*Math.cos(raan)-z2*Math.sin(raan),y2,x*Math.sin(raan)+z2*Math.cos(raan))}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(satP,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(satC,3));
  sg.setAttribute('size',new THREE.Float32BufferAttribute(satS,1));sg.setAttribute('kind',new THREE.Float32BufferAttribute(satK.map(()=>0),1));sg.setAttribute('ph',new THREE.Float32BufferAttribute(satPh,1));
  const SU={uT:U.uT,uFog:{value:0},uNight:{value:1},uCloud:{value:0},uPapi:{value:0}};
  const satPts=new THREE.Points(sg,addMat(SU));satPts.frustumCulled=false;
  const stars=[];for(let i=0;i<2500;i++){const v=new THREE.Vector3().randomDirection?new THREE.Vector3().randomDirection():new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();stars.push(v.multiplyScalar(60000))}
  sp.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(stars),new THREE.PointsMaterial({color:0x9fb8d8,size:1.6,sizeAttenuation:false})));
  /* ---------- camera paths ---------- */
  const tan3=Math.tan(3*D);
  const MODES={
    cruise:{P:260,f:s=>{const a=s*TAU,R=14000;return{p:[Math.cos(a)*R,3200,Math.sin(a)*R],l:[Math.cos(a+.12)*R,2900,Math.sin(a+.12)*R],roll:-9}}},
    low:{P:200,f:s=>{const a=-s*TAU,R=9000;return{p:[Math.cos(a)*R,1500+Math.sin(s*TAU*3)*120,Math.sin(a)*R],l:[Math.cos(a-.15)*R,1300,Math.sin(a-.15)*R],roll:14}}},
    approach:{P:46,f:s=>{const z=TH+11000-s*11300,y=Math.max(4,(z-TH+300)*tan3+15);return{p:[Math.sin(s*9)*6,y,z],l:[0,Math.max(0,y-170),z-3000],roll:Math.sin(s*7)*2}}},
    high:{P:300,f:s=>{const a=s*TAU,R=15000;return{p:[Math.cos(a)*R,10500,Math.sin(a)*R],l:[Math.cos(a+.95)*R,9300,Math.sin(a+.95)*R],roll:-3}}},
    limb:{P:400,f:s=>{const a=s*TAU;return{p:[Math.sin(a*2)*6,1050,Math.cos(a*2)*6],l:[Math.cos(a)*3000,420,Math.sin(a)*3000],roll:0}}},
    space:{P:200,f:s=>{const a=s*TAU;return{p:[Math.cos(a)*9800,3000+Math.sin(a*2)*1200,Math.sin(a)*9800],l:[-Math.sin(a)*3600,0,Math.cos(a)*3600],roll:0}}}
  };
  const LOOK={
    cruise:{fog:.000045,fc:'#3a5373',s1:'#0b1a33',s2:'#56789e',night:0,cloud:0},
    dusk:{fog:.00005,fc:'#2a3346',s1:'#0a1124',s2:'#7a5a63',night:.35,cloud:0},
    night:{fog:.00004,fc:'#05080e',s1:'#01030a',s2:'#0b1426',night:1,cloud:0},
    imc:{fog:.0011,fc:'#4b5663',s1:'#3b4450',s2:'#59636f',night:.1,cloud:1},
    ice:{fog:.0016,fc:'#7d8a97',s1:'#5c6874',s2:'#8a96a2',night:0,cloud:1},
    strato:{fog:.00012,fc:'#7fa9d6',s1:'#01061a',s2:'#4f8fdc',night:0,cloud:0},
    space:{},limb:{}
  };
  const T={mode:'cruise',look:'dusk'},cur={p:new THREE.Vector3(14000,3200,0),l:new THREE.Vector3(0,0,0),roll:0},tgt={fog:.00005,fc:new THREE.Color(),s1:new THREE.Color(),s2:new THREE.Color(),night:0,cloud:0};
  let last=performance.now(),mt=0,space=false;
  function setLook(n){const L=LOOK[n]||LOOK.cruise;if(L.fog==null)return;tgt.fog=L.fog;tgt.fc.set(L.fc);tgt.s1.set(L.s1);tgt.s2.set(L.s2);tgt.night=L.night;tgt.cloud=L.cloud}
  setLook('dusk');U.uFogC.value.copy(tgt.fc);U.uSky1.value.copy(tgt.s1);U.uSky2.value.copy(tgt.s2);
  const v3=new THREE.Vector3(),l3=new THREE.Vector3();
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;mt+=dt;const t=now/1000;U.uT.value=t;
    const M=MODES[T.mode],s=(mt%M.P)/M.P,o=M.f(s);const k=1-Math.exp(-dt*(RM?8:1.3));
    cur.p.lerp(v3.set(...o.p),k);cur.l.lerp(l3.set(...o.l),k);cur.roll+=(o.roll-cur.roll)*k;
    cam.position.copy(cur.p);cam.up.set(0,1,0);cam.lookAt(cur.l);cam.rotateZ(cur.roll*D);
    U.uFog.value+=(tgt.fog-U.uFog.value)*k;U.uNight.value+=(tgt.night-U.uNight.value)*k;U.uCloud.value+=(tgt.cloud-U.uCloud.value)*k;
    U.uFogC.value.lerp(tgt.fc,k);U.uSky1.value.lerp(tgt.s1,k);U.uSky2.value.lerp(tgt.s2,k);
    if(T.mode==='approach'){const dz=cam.position.z-(TH-300),ang=Math.atan2(cam.position.y,Math.max(1,dz))/D;PU.uPapi.value=[3.5,3.17,2.83,2.5].filter(a=>ang>a).length}
    cam.updateMatrixWorld();
    if(space){sats.forEach((q,i)=>{const a=q.a0+(q.geo?t*.004:t*.03);const v=q.geo?new THREE.Vector3(Math.cos(a)*q.r,0,Math.sin(a)*q.r):orb(a,q.raan,q.inc,q.r);satP[i*3]=v.x;satP[i*3+1]=v.y;satP[i*3+2]=v.z});sg.attributes.position.needsUpdate=true;rd.render(sp,cam)}
    else rd.render(sc,cam);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  G={set(mode,look){const wantSpace=mode==='space'||mode==='limb';
      const apply=()=>{if(mode!==T.mode){T.mode=mode;mt=0;const o=MODES[mode].f(0);if(wantSpace!==space||mode==='approach'){cur.p.set(...o.p);cur.l.set(...o.l)}}space=wantSpace;if(look)setLook(look)};
      if(wantSpace!==space){cv.classList.add('off');setTimeout(()=>{apply();cv.classList.remove('off')},460)}else apply()}};
}
try{glInit()}catch(e){console.warn(e);G=null}

/* ===================== SOUND: engine drone, ambient score, avionics tones ===================== */
const A={c:null,on:false,muted:false,e:.3};
const pill=document.getElementById('sndpill');
function aInit(){
  if(A.c)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=new AC();A.c=c;A.out=c.createGain();A.out.gain.value=0;A.fx=c.createGain();A.fx.gain.value=0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;A.out.connect(comp);A.fx.connect(comp);comp.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;A.noise=nb;
  const len=c.sampleRate*3|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.5;A.rev.connect(rg);rg.connect(A.out);
  /* piston drone: four-cylinder firing at ~2,400 rpm */
  const e1=c.createOscillator();e1.type='sawtooth';e1.frequency.value=80;const e2=c.createOscillator();e2.type='square';e2.frequency.value=40;
  const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=230;A.eng=c.createGain();A.eng.gain.value=.04;
  const wh=c.createOscillator();wh.type='sine';wh.frequency.value=2950;const whg=c.createGain();whg.gain.value=.006;const wl=c.createOscillator();wl.frequency.value=.07;const wlg=c.createGain();wlg.gain.value=30;wl.connect(wlg);wlg.connect(wh.frequency);wh.connect(whg);whg.connect(A.out);wh.start();wl.start();
  const lfo=c.createOscillator();lfo.frequency.value=.13;const lg=c.createGain();lg.gain.value=1.4;lfo.connect(lg);lg.connect(e1.frequency);
  e1.connect(ef);e2.connect(ef);ef.connect(A.eng);A.eng.connect(A.out);e1.start();e2.start();lfo.start();
  const ws=c.createBufferSource();ws.buffer=nb;ws.loop=true;const wf=c.createBiquadFilter();wf.type='bandpass';wf.frequency.value=700;wf.Q.value=.6;A.wind=c.createGain();A.wind.gain.value=.018;ws.connect(wf);wf.connect(A.wind);A.wind.connect(A.out);ws.start();
  A.padF=c.createBiquadFilter();A.padF.type='lowpass';A.padF.frequency.value=700;const pg=c.createGain();pg.gain.value=.13;A.padF.connect(pg);pg.connect(A.out);pg.connect(A.rev);
  A.arp=c.createGain();A.arp.gain.value=.05;A.arp.connect(A.out);A.arp.connect(A.rev);
  A.nx=c.currentTime+.2;A.st=0;setInterval(tick,30);
}
const CH=[[50,57,62,65,69],[46,53,58,62,65],[43,50,55,58,62],[45,52,57,61,64]];let ci=0;
const fq=m=>440*Math.pow(2,(m-69)/12);
function pad(t,dur){const c=A.c;CH[ci].forEach((n,j)=>[-6,6].forEach(dt=>{const o=c.createOscillator();o.type=j?'triangle':'sawtooth';o.frequency.value=fq(n);o.detune.value=dt;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+2.2);g.gain.setValueAtTime(.045,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+3);o.connect(g);g.connect(A.padF);o.start(t);o.stop(t+dur+3.1)}))}
function pluck(f,t){const c=A.c,o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(A.arp);o.start(t);o.stop(t+1)}
function tick(){if(!A.c)return;const sp=.42-A.e*.12;while(A.nx<A.c.currentTime+.15){const s=A.st++;if(s%24===0){ci=(s/24)%4;pad(A.nx,sp*22)}
  if(A.e>.25&&s%(A.e>.6?2:3)===0){const ch=CH[ci];pluck(fq(ch[[4,2,3,1,4,3][s%6]]+12),A.nx)}A.nx+=sp}}
function setE(e){A.e=e;if(A.c)A.padF.frequency.setTargetAtTime(500+e*e*3000,A.c.currentTime,1.5)}
function tone(f,t,d,v=.18,type='sine',dest){const c=A.c,o=c.createOscillator();o.type=type;o.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+Math.max(.007,d-.01));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(dest||A.fx);o.start(t);o.stop(t+d+.02)}
function noiseHit(t,d,f,q,v){const c=A.c,s=c.createBufferSource();s.buffer=A.noise;const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(A.fx);s.start(t);s.stop(t+d+.02)}
const ok=f=>()=>{if(!A.c||(!A.on&&!f))return false;return true};
const SND={
  ensure(){aInit();if(A.c&&A.c.resume)A.c.resume();if(A.c&&!A.on){A.fx.gain.setTargetAtTime(.9,A.c.currentTime,.05)}return !!A.c},
  on:()=>A.on,
  click(){if(!A.on)return;const t=A.c.currentTime;noiseHit(t,.03,3200,6,.5);noiseHit(t+.035,.025,2200,6,.3)},
  chime(){if(!A.on)return;const t=A.c.currentTime;tone(1320,t,.18,.12);tone(990,t+.2,.3,.12)},
  whoosh(){if(!A.on)return;const c=A.c,t=c.currentTime,s=c.createBufferSource();s.buffer=A.noise;const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=1.2;b.frequency.setValueAtTime(300,t);b.frequency.exponentialRampToValueAtTime(2600,t+.35);b.frequency.exponentialRampToValueAtTime(500,t+.7);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.25);g.gain.linearRampToValueAtTime(0,t+.75);s.connect(b);b.connect(g);g.connect(A.fx);s.start(t);s.stop(t+.8)},
  warp(){if(!A.on)return;const c=A.c,t=c.currentTime,o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(60,t);o.frequency.exponentialRampToValueAtTime(900,t+.9);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(5000,t+.9);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.6);g.gain.linearRampToValueAtTime(0,t+1.1);o.connect(f);f.connect(g);g.connect(A.fx);o.start(t);o.stop(t+1.2)},
  frost(){if(!A.on)return;const t=A.c.currentTime;for(let i=0;i<26;i++)noiseHit(t+i*.03+Math.random()*.02,.05,4000+Math.random()*4000,9,.12)},
  boot(){if(!A.on)return;const t=A.c.currentTime;tone(220,t,.08,.1,'square');tone(440,t+.1,.08,.1,'square');tone(880,t+.2,.16,.09,'square')},
  alert(){if(!A.on)return;const t=A.c.currentTime;for(let i=0;i<3;i++){tone(1000,t+i*.3,.12,.14,'square');tone(800,t+i*.3+.13,.12,.14,'square')}},
  apdisc(f){if(!A.c||(!A.on&&!f))return;const t=A.c.currentTime;for(let i=0;i<4;i++){tone(1568,t+i*.34,.15,.14,'triangle');tone(1175,t+i*.34+.16,.15,.14,'triangle')}},
  /* Morse ident: VOR/LOC idents use a 1,020 Hz tone (AIM 1-1-8 / 1-1-9) */
  morse(word,freq=1020,force){if(!A.c||(!A.on&&!force))return 0;const M={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
    const u=.085;let t=A.c.currentTime+.05;for(const ch of word){for(const s of (M[ch]||'')){const d=s==='.'?u:u*3;tone(freq,t,d,.13);t+=d+u}t+=u*2}return t-A.c.currentTime},
  /* Marker beacons on 75 MHz: OM 400 Hz dashes 2/s, MM 1,300 Hz dot-dash 95/min, IM 3,000 Hz dots 6/s */
  marker(kind,force){if(!A.c||(!A.on&&!force))return ()=>{};let on=true,t=A.c.currentTime+.03;
    const pat={OM:[[400,.375,.125]],MM:[[1300,.12,.07],[1300,.36,.08]],IM:[[3000,.1,.067]]}[kind];
    const run=()=>{if(!on)return;while(t<A.c.currentTime+.4){for(const[f,d,g]of pat){tone(f,t,d,.12,'sine');t+=d+g}}};run();const id=setInterval(run,120);
    return ()=>{on=false;clearInterval(id)}},
  bang(f){if(!A.c||(!A.on&&!f))return;const c=A.c,t=c.currentTime;
    const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(30,t+.5);const g=c.createGain();g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(A.fx);o.start(t);o.stop(t+.8);
    noiseHit(t,.5,900,.4,1.2);
    const s=c.createBufferSource();s.buffer=A.noise;s.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(5000,t);lp.frequency.exponentialRampToValueAtTime(380,t+5);const rg=c.createGain();rg.gain.setValueAtTime(.0001,t);rg.gain.exponentialRampToValueAtTime(.55,t+.08);rg.gain.exponentialRampToValueAtTime(.06,t+4);rg.gain.exponentialRampToValueAtTime(.0001,t+7);s.connect(lp);lp.connect(rg);rg.connect(A.fx);s.start(t);s.stop(t+7.2)},
  hiss(f){if(!A.c||(!A.on&&!f))return;const t=A.c.currentTime;noiseHit(t,1.6,5200,1.5,.25)},
  /* cabin altitude warning: intermittent horn until stopped */
  horn(f){if(!A.c||(!A.on&&!f))return ()=>{};let on=true,t=A.c.currentTime+.02;const run=()=>{if(!on)return;while(t<A.c.currentTime+.5){tone(620,t,.32,.1,'sawtooth');tone(930,t,.32,.05,'square');t+=.5}};run();const id=setInterval(run,150);return ()=>{on=false;clearInterval(id)}},
  pop(){if(!A.on)return;const t=A.c.currentTime;for(let i=0;i<6;i++)noiseHit(t+i*.045,.06,1800+i*200,4,.25)},
  beat(){if(!A.on)return;const t=A.c.currentTime;tone(55,t,.12,.3,'sine');tone(48,t+.18,.14,.25,'sine')},
  speak(txt){try{if(!A.on||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(txt);u.rate=1.05;u.pitch=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
};
window.SND=SND;
function sound(on){
  if(on){aInit();if(!A.c)return;A.c.resume&&A.c.resume();A.on=true;A.muted=false;const t=A.c.currentTime;A.out.gain.cancelScheduledValues(t);A.out.gain.setTargetAtTime(.8,t,.8);A.fx.gain.setTargetAtTime(.9,t,.1);setE(A.e)}
  else{A.muted=true;A.on=false;if(A.c){A.out.gain.setTargetAtTime(0,A.c.currentTime,.2);A.fx.gain.setTargetAtTime(0,A.c.currentTime,.2)}}
  pill.textContent=A.on?'♪ Sound on · M to mute':'♪ Sound off · M to turn on';pill.classList.add('show');clearTimeout(pill._t);pill._t=setTimeout(()=>pill.classList.remove('show'),2600);
}
const first=()=>{if(!A.c&&!A.muted)sound(true)};
addEventListener('pointerdown',first,{once:true});
addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('input,textarea'))return;if(e.key==='m'||e.key==='M'){sound(!A.on);return}first()});
pill.addEventListener('click',e=>{e.stopPropagation();sound(!A.on)});
setTimeout(()=>{if(!A.c)pill.classList.add('show')},700);

/* ---------- decode headings ---------- */
const CHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-°';
function decode(h){if(RM)return;const nodes=[],w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.textContent.trim())nodes.push([n,n.textContent]);
  const DUR=650,th=nodes.map(([n,s])=>[...s].map((c,i)=>(i/s.length)*.6+Math.random()*.4));let t0=0;
  const run=now=>{if(!t0)t0=now;const f=(now-t0)/DUR;nodes.forEach(([n,s],j)=>{let o='';for(let i=0;i<s.length;i++){const c=s[i];o+=(c===' '||f>=th[j][i])?c:CHS[(Math.random()*CHS.length)|0]}n.textContent=o});if(f<1)requestAnimationFrame(run);else nodes.forEach(([n,s])=>n.textContent=s)};
  setTimeout(()=>requestAnimationFrame(run),120);setTimeout(()=>nodes.forEach(([n,s])=>n.textContent=s),2500)}

/* ---------- per-slide direction ---------- */
addEventListener('deck:go',ev=>{
  const{fx,sl,el}=ev.detail;const sc=sl.scene||['cruise','dusk',.3];
  if(G)G.set(sc[0],sc[1]);setE(sc[2]??.3);
  const div=(sl.cls||'').includes('div')||sl.full;cv.classList.toggle('full',!!div);veil.classList.toggle('full',!!div);
  if(fx!=='none'){SND.click();if(fx==='warp')SND.warp();else if(fx==='decomp'){SND.bang()}else if(fx==='frost')SND.frost();else if(fx==='boot'||fx==='redx')SND.boot();else SND.whoosh();
    if(fx==='redx'&&!RM){const r=document.getElementById('redfl');r.classList.remove('go');void r.offsetWidth;r.classList.add('go')}}
  el.querySelectorAll('.t,h1').forEach(h=>{if(!h.closest('svg'))decode(h)});
});
}