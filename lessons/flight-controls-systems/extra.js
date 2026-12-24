/* Aircraft Flight Controls and Operation of Systems: interactive parts. Loaded after ../../maneuvers/_deck/deck.js.
   No outside requests. Each feature runs in its own closure; shared helpers and the reset registry sit in the outer one.
   1. .scn      scenario switcher: <div class="scn" data-auto="5"> with <button class="btn" data-set="a">; parts with data-only="a b".
   2. .stroke4  four-stroke cycle animation (piston, valves, spark) with a synced step list.
   3. .gauge    POH 2.9 instrument markings with a slider and the POH response for each band.
   4. .leansim  a teaching model of Lean Assist: four EGT bars, first cylinder to peak, delta from peak.
   5. .pss      pitot-static blockage simulator. Error directions from PHAK pp. 8-3, 8-10 to 8-11 and IFH pp. 5-2 to 5-3; sizes illustrative.
   6. .fcsim    control wheel, pedals and trim moving the aileron, stabilator, tab and rudder sections (deflections illustrative; no published travel data in the POH).
      .flapsim  wing section redrawn for the flap setting chosen in its .scn switcher.
*/
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function each(list,fn){for(var i=0;i<list.length;i++)fn(list[i],i);}
function onSlide(el){var s=el.closest?el.closest('section.s'):null;return !s||s.classList.contains('on');}
function mk(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
var REG={scns:[],strokes:[],sims:[],fcs:[]};

(function(){
/* ---------- 1. scenario switcher ---------- */
function Scn(box){
  var self=this;this.box=box;this.btns=box.querySelectorAll('[data-set]');this.parts=box.querySelectorAll('[data-only]');
  this.states=[];each(this.btns,function(b){var s=b.getAttribute('data-set');if(self.states.indexOf(s)<0)self.states.push(s);});
  if(!this.states.length)return;
  this.auto=parseFloat(box.getAttribute('data-auto')||'0');this.manual=false;
  each(this.btns,function(b){
    b.setAttribute('type','button');
    b.addEventListener('click',function(e){e.stopPropagation();self.manual=true;self.show(b.getAttribute('data-set'));});
  });
  this.show(this.states[0]);
  if(this.auto>0)setInterval(function(){self.tick();},this.auto*1000);
}
Scn.prototype.show=function(s){
  this.cur=s;this.box.setAttribute('data-scn',s);
  each(this.btns,function(b){var on=b.getAttribute('data-set')===s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  each(this.parts,function(p){var list=(p.getAttribute('data-only')||'').split(/\s+/);p.style.display=list.indexOf(s)>=0?'':'none';});
};
Scn.prototype.tick=function(){
  if(this.manual||!onSlide(this.box))return;
  var i=this.states.indexOf(this.cur);this.show(this.states[(i+1)%this.states.length]);
};
each(document.querySelectorAll('.scn'),function(b){REG.scns.push(new Scn(b));});
})();

(function(){
/* ---------- 2. four-stroke cycle ---------- */
function Stroke(box){
  var svg=box.querySelector('svg');this.box=box;
  this.pis=svg.querySelector('.pis');this.rod=svg.querySelector('.rod');this.pin=svg.querySelector('.pin');
  this.crk=svg.querySelector('.crk');this.gas=svg.querySelector('.gas');this.iv=svg.querySelector('.iv');this.ev=svg.querySelector('.ev');
  this.spk=svg.querySelector('.spk');this.name=svg.querySelector('.sname');
  this.steps=box.querySelectorAll('[data-s]');this.t0=0;this.dur=8000;this.paused=false;
  var self=this,pb=box.querySelector('.pp');
  if(pb){pb.setAttribute('type','button');pb.addEventListener('click',function(e){e.stopPropagation();self.paused=!self.paused;pb.textContent=self.paused?'Play':'Pause';if(!self.paused)self.t0=performance.now()-self.last*self.dur;});}
  this.last=0;this.draw(reduce?0.55:0);
}
Stroke.prototype.draw=function(f){ /* f = 0..1 of 720 degrees of crank rotation */
  var th=f*4*Math.PI,cx=300,cy=520,r=60,L=200;
  var px=cx+r*Math.sin(th),py=cy-r*Math.cos(th);
  var pinY=cy-(r*Math.cos(th)+Math.sqrt(L*L-Math.pow(r*Math.sin(th),2)));
  var top=pinY-40;
  this.pis.setAttribute('y',top);this.pin.setAttribute('cy',pinY);
  this.rod.setAttribute('x1',300);this.rod.setAttribute('y1',pinY);this.rod.setAttribute('x2',px);this.rod.setAttribute('y2',py);
  this.crk.setAttribute('cx',px);this.crk.setAttribute('cy',py);
  this.gas.setAttribute('height',Math.max(0,top-150));
  var deg=f*720,s=deg<180?0:deg<360?1:deg<540?2:3;
  var col=['#26dcf2','#1f8fb0','#ff8a1e','#6d7684'][s];
  if(deg>=356&&deg<380)col='#ffe14a';
  this.gas.setAttribute('fill',col);this.gas.setAttribute('fill-opacity',s===3?.45:.55);
  this.iv.setAttribute('transform','translate(0,'+(s===0?Math.sin(deg/180*Math.PI)*22:0)+')');
  this.ev.setAttribute('transform','translate(0,'+(s===3?Math.sin((deg-540)/180*Math.PI)*22:0)+')');
  this.spk.style.opacity=(deg>=350&&deg<385)?1:0;
  this.name.textContent=['1 INTAKE','2 COMPRESSION','3 POWER','4 EXHAUST'][s];
  this.name.setAttribute('fill',['#26dcf2','#9fd8ff','#ffb21e','#cfd8e2'][s]);
  each(this.steps,function(li){var k=+li.getAttribute('data-s');li.classList.toggle('now',k===s);li.classList.toggle('done',k<s);});
};
Stroke.prototype.tick=function(now){
  if(reduce||this.paused||!onSlide(this.box)){return;}
  if(!this.t0)this.t0=now;
  this.last=((now-this.t0)%this.dur)/this.dur;this.draw(this.last);
};
each(document.querySelectorAll('.stroke4'),function(b){REG.strokes.push(new Stroke(b));});
})();

(function(){
/* ---------- 3. gauges (POH VB-2960 2.9 markings; responses from POH 3.1 and 3.5c) ---------- */
var G={
  rpm:{label:'TACHOMETER',unit:'RPM',min:0,max:3000,val:2400,step:10,
    bands:[[500,2700,'#3dff8f']],lines:[2700],
    rules:[[0,499,'Below the green arc.','dim'],
           [500,2700,'Green arc, 500 to 2700 RPM: normal operating range (POH 2.9). 2700 is the red line.','g'],
           [2701,3000,'Red RPM warning CAS: propeller RPM greater than 2700 (POH 3.1 p. 3-2). Reduce power.','r']]},
  op:{label:'OIL PRESSURE',unit:'PSI',min:0,max:130,val:75,step:1,
    bands:[[25,55,'#ffb21e'],[55,95,'#3dff8f'],[95,115,'#ffb21e']],lines:[25,115],
    rules:[[0,24,'OIL PRESS red warning, less than 25 PSI. Throttle minimum required; with high oil temperature land as soon as possible, with normal oil temperature land as soon as practical (POH p. 3-17).','r'],
           [25,54,'Yellow band 25 to 55 PSI: caution range (idle). The POH CAS table shows an amber EIS caution from 26 to 55 PSI (POH 2.9; p. 3-4).','a'],
           [55,95,'Green band 55 to 95 PSI: normal operating range (POH 2.9).','g'],
           [96,115,'Yellow band 95 to 115 PSI: ground warm-up. Amber EIS caution (POH 2.9; p. 3-4).','a'],
           [116,130,'OIL PRESS red warning, greater than 115 PSI. Throttle minimum required, land as soon as practical (POH p. 3-17).','r']]},
  ot:{label:'OIL TEMPERATURE',unit:'°F',min:0,max:280,val:190,step:1,
    bands:[[75,245,'#3dff8f']],lines:[245],
    rules:[[0,74,'Below the green band. The POH marks no range here.','dim'],
           [75,245,'Green band 75 to 245 °F: normal operating range (POH 2.9).','g'],
           [246,280,'OIL TEMP red warning, greater than 245 °F. Throttle minimum required, mixture full rich, increase airspeed if practical, land as soon as possible, prepare for a power-off landing (POH p. 3-18).','r']]},
  cht:{label:'CYLINDER HEAD TEMP',unit:'°F',min:100,max:560,val:360,step:1,
    bands:[[200,489,'#3dff8f'],[490,499,'#ffb21e']],lines:[500],
    rules:[[100,199,'Below the green band.','dim'],
           [200,489,'Green band 200 to 489 °F (POH 2.9).','g'],
           [490,499,'Amber CHT TEMP caution, 490 to 499 °F. Consider reducing throttle, enriching the mixture, increasing airspeed (POH p. 3-19).','a'],
           [500,500,'Red line 500 °F (POH 2.7, 2.9).','r'],
           [501,560,'Red CHT TEMP warning, greater than 500 °F. Throttle minimum required, mixture rich, increase airspeed; if it stays in the warning range, land as soon as possible and prepare for a power-off landing (POH p. 3-19).','r']]}
};
var COL={g:'#3dff8f',a:'#ffb21e',r:'#ff4545',dim:'#8d9aab'};
function Gauge(el){
  var c=G[el.getAttribute('data-g')];if(!c)return;
  var A0=-210,A1=30,cx=150,cy=150,R=110;
  function ang(v){return (A0+(v-c.min)/(c.max-c.min)*(A1-A0))*Math.PI/180;}
  function pt(v,rr){var a=ang(v);return [cx+rr*Math.cos(a),cy+rr*Math.sin(a)];}
  function arc(v0,v1,rr){var p0=pt(v0,rr),p1=pt(v1,rr),big=(ang(v1)-ang(v0))>Math.PI?1:0;return 'M'+p0[0].toFixed(1)+' '+p0[1].toFixed(1)+' A'+rr+' '+rr+' 0 '+big+' 1 '+p1[0].toFixed(1)+' '+p1[1].toFixed(1);}
  var svg=mk('svg',{viewBox:'0 0 300 262',role:'img','aria-label':c.label+' gauge with POH markings'});
  mk('path',{d:arc(c.min,c.max,R),stroke:'#212b38','stroke-width':16,fill:'none'},svg);
  c.bands.forEach(function(b){mk('path',{d:arc(b[0],b[1],R),stroke:b[2],'stroke-width':16,fill:'none'},svg);});
  c.lines.forEach(function(v){var p0=pt(v,R-14),p1=pt(v,R+12);mk('line',{x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],stroke:'#ff4545','stroke-width':6},svg);});
  [c.min,c.max].forEach(function(v){var p=pt(v,R-34);var t=mk('text',{x:p[0],y:p[1]+6,'text-anchor':'middle',fill:'#8d9aab','font-size':15},svg);t.textContent=v;});
  var nd=mk('line',{x1:cx,y1:cy,x2:cx,y2:cy-R+10,stroke:'#fff','stroke-width':5,'stroke-linecap':'round'},svg);
  mk('circle',{cx:cx,cy:cy,r:9,fill:'#fff'},svg);
  var vt=mk('text',{x:cx,y:cy+74,'text-anchor':'middle',fill:'#fff','font-size':34,'font-weight':700},svg);
  var lt=mk('text',{x:cx,y:cy+100,'text-anchor':'middle',fill:'#8d9aab','font-size':15},svg);lt.textContent=c.label+' · '+c.unit;
  var wrap=document.createElement('div');wrap.style.cssText='height:200px';wrap.appendChild(svg);svg.style.cssText='width:100%;height:100%';
  var inp=document.createElement('input');inp.type='range';inp.min=c.min;inp.max=c.max;inp.step=c.step;inp.value=c.val;inp.setAttribute('aria-label',c.label);
  var out=document.createElement('p');out.style.cssText='margin:4px 0 0;font-size:17px;line-height:1.35;min-height:94px';
  el.appendChild(wrap);el.appendChild(inp);el.appendChild(out);
  function up(){var v=+inp.value,a=ang(Math.max(c.min,Math.min(c.max,v)));
    nd.setAttribute('x2',cx+(R-10)*Math.cos(a));nd.setAttribute('y2',cy+(R-10)*Math.sin(a));
    var rule=null;c.rules.forEach(function(r){if(v>=r[0]&&v<=r[1]+0.999)rule=r;});
    vt.textContent=v;vt.setAttribute('fill',rule?COL[rule[3]]:'#fff');
    out.textContent=rule?rule[2]:'';out.style.color=rule?(rule[3]==='dim'?'#8d9aab':'#dfe6ee'):'#dfe6ee';
    out.style.borderLeft='4px solid '+(rule?COL[rule[3]]:'#333');out.style.paddingLeft='10px';}
  inp.addEventListener('input',up);inp.addEventListener('keydown',function(e){e.stopPropagation();});
  inp.addEventListener('click',function(e){e.stopPropagation();});
  up();
}
each(document.querySelectorAll('.gauge'),Gauge);
})();

(function(){
/* ---------- 4. Lean Assist teaching model ----------
   Peak rule and 100 F rich of peak from POH 4.5k and 7.15 (pp. 4-18, 7-18, 7-19). The 7 F detection rule is from
   POH p. 7-19. Curve shape and cylinder spacing are illustrative only. */
function Lean(el){
  var peaks=[0.70,0.66,0.62,0.74],rich=420,lean=700,base=1500; /* cylinder 3 peaks first in this model */
  var svg=el.querySelector('svg'),inp=el.querySelector('input'),out=el.querySelector('.lo'),mv=el.querySelector('.mv');
  var bars=[],tx=[],dl=[];
  for(var i=0;i<4;i++){var x=60+i*110;
    mk('rect',{x:x,y:40,width:60,height:300,fill:'#0b1017',stroke:'#212b38'},svg);
    bars.push(mk('rect',{x:x,y:340,width:60,height:0,fill:'#3dff8f'},svg));
    var n=mk('text',{x:x+30,y:372,'text-anchor':'middle',fill:'#cfd8e2','font-size':20},svg);n.textContent=i+1;
    var bx=mk('rect',{x:x-6,y:384,width:72,height:34,rx:4,fill:'none',stroke:'#26dcf2','stroke-width':3},svg);bx.style.display='none';
    var d=mk('text',{x:x+30,y:408,'text-anchor':'middle',fill:'#fff','font-size':20},svg);
    tx.push(bx);dl.push(d);}
  var peaked=[false,false,false,false];
  function egt(i,m){var p=peaks[i];return m<=p?base-(p-m)*rich:base-(m-p)*lean;}
  function up(){var m=+inp.value/100;if(m<0.08)peaked=[false,false,false,false];
    for(var i=0;i<4;i++){var e=egt(i,m);if(m>=peaks[i]+7/lean)peaked[i]=true;
      var h=Math.max(10,(e-1200)/320*300);bars[i].setAttribute('y',340-h);bars[i].setAttribute('height',h);
      bars[i].setAttribute('fill',peaked[i]?'#26dcf2':'#3dff8f');
      dl[i].textContent=peaked[i]?Math.round(e-base):'';dl[i].setAttribute('fill',peaked[i]?'#26dcf2':'#fff');}
    var first=-1,fp=9;for(i=0;i<4;i++)if(peaked[i]&&peaks[i]<fp){fp=peaks[i];first=i;}
    for(i=0;i<4;i++)tx[i].style.display=i===first?'':'none';
    mv.textContent=m<0.05?'FULL RICH':Math.round(m*100)+'% of travel';
    var msg,cls;
    if(first<0){msg='Leaning. No cylinder has peaked yet. Keep pulling the mixture slowly and watch for the first bar to turn blue.';cls='#8d9aab';}
    else{var d=Math.round(egt(first,m)-base),side=m<fp?'rich of':(m>fp?'lean of':'at');
      msg='First cylinder to peak: '+(first+1)+'. Its EGT is '+Math.abs(d)+' °F '+side+' peak.';
      if(m<fp&&Math.abs(d+100)<=8){msg+=' This is best power: 100 °F rich of peak (POH 4-18).';cls='#3dff8f';}
      else if(Math.abs(d)<=4){msg+=' This is best economy: peak EGT of the first cylinder to peak (POH 4-18, 7-18).';cls='#26dcf2';}
      else if(m>fp){msg+=' Lean of the first peak: enrich back toward peak or 100 °F rich of peak.';cls='#ffb21e';}
      else cls='#dfe6ee';}
    out.textContent=msg;out.style.borderLeft='4px solid '+cls;}
  inp.addEventListener('input',up);inp.addEventListener('keydown',function(e){e.stopPropagation();});inp.addEventListener('click',function(e){e.stopPropagation();});
  up();
}
each(document.querySelectorAll('.leansim'),Lean);
})();

(function(){
/* ---------- pitot-static simulator ---------- */
/* profile in simulated minutes: level 3000 (1), climb +500 fpm (2), level 4000 (1), descend -500 fpm (4), level 2000 (1), climb +500 fpm (2) */
var SEG=[[1,0],[2,500],[1,0],[4,-500],[1,0],[2,500]];
var TOTAL=0;each(SEG,function(s){TOTAL+=s[0];});
var SEC_PER_MIN=3; /* real seconds per simulated minute */
var H0=3000,TAS=100;
function truth(m){ /* m = simulated minutes since start, looping */
  m=m%TOTAL;var h=H0,t=0;
  for(var i=0;i<SEG.length;i++){var d=SEG[i][0],v=SEG[i][1];
    if(m<=t+d){h+=v*(m-t);return {h:h,vs:v};}
    h+=v*d;t+=d;}
  return {h:h,vs:0};
}
function fmt(n){n=Math.round(n);var s=Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');return (n<0?'-':'')+s;}
function Pss(box){
  var self=this;this.box=box;this.btns=box.querySelectorAll('[data-mode]');this.mode='norm';this.t0=performance.now();
  this.q=function(c){return box.querySelector(c);};
  each(this.btns,function(b){b.setAttribute('type','button');b.addEventListener('click',function(e){e.stopPropagation();self.set(b.getAttribute('data-mode'));});});
  /* draw the profile line */
  var pts=[],W=670,X0=40;
  for(var k=0;k<=110;k++){var m=TOTAL*k/110,tr=truth(m);pts.push((X0+W*m/TOTAL).toFixed(1)+','+(100-(tr.h-H0)*0.06).toFixed(1));}
  var pl=this.q('.pss-prof');if(pl)pl.setAttribute('points',pts.join(' '));
  this.set('norm');
  var loop=function(now){if(onSlide(box))self.frame(now);requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
}
Pss.prototype.set=function(m){
  this.mode=m;this.t0=performance.now();
  each(this.btns,function(b){var on=b.getAttribute('data-mode')===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  each(this.box.querySelectorAll('[data-x]'),function(p){var l=(p.getAttribute('data-x')||'').split(/\s+/);p.style.display=l.indexOf(m)>=0?'':'none';});
};
Pss.prototype.ind=function(m,tr,sec){
  var ias=TAS,alt=tr.h,vsi=tr.vs,dh=tr.h-H0;
  switch(this.mode){
    case 'ram': ias=TAS*Math.exp(-sec/4);break;                 /* pressure bleeds out the drain: reads zero */
    case 'both': ias=TAS+dh*0.03;break;                            /* trapped pitot pressure: acts like an altimeter */
    case 'stat': alt=H0;vsi=0;ias=Math.max(0,TAS-dh*0.03);break;   /* frozen altimeter, zero VSI, ASI low above, high below */
    case 'alt': alt=tr.h+40;ias=TAS+4;vsi=tr.vs+500*Math.exp(-sec/1.2);break; /* slightly high, greater, momentary climb */
  }
  return {ias:ias,alt:alt,vsi:vsi};
};
Pss.prototype.frame=function(now){
  var sec=(now-this.t0)/1000,m=sec/SEC_PER_MIN,tr=truth(m),ind=this.ind(m,tr,sec);
  var set=function(c,v){var e=this.q(c);if(e&&e.textContent!==v)e.textContent=v;}.bind(this);
  set('.pss-ias',fmt(ind.ias)+' KT');set('.pss-alt',fmt(Math.round(ind.alt/10)*10)+' FT');set('.pss-vsi',fmt(Math.round(ind.vsi/50)*50)+' FPM');
  set('.pss-tias',fmt(TAS)+' KT');set('.pss-talt',fmt(Math.round(tr.h/10)*10)+' FT');set('.pss-tvsi',fmt(tr.vs)+' FPM');
  var bad=function(a,b,tol){return Math.abs(a-b)>tol;};
  var col=function(c,isBad){var e=this.q(c);if(e)e.style.color=isBad?'var(--rd)':'';}.bind(this);
  col('.pss-ias',bad(ind.ias,TAS,1.5));col('.pss-alt',bad(ind.alt,tr.h,15));col('.pss-vsi',bad(ind.vsi,tr.vs,60));
  var dot=this.q('.pss-dot');if(dot){var mm=m%TOTAL;dot.setAttribute('cx',(40+670*mm/TOTAL).toFixed(1));dot.setAttribute('cy',(100-(tr.h-H0)*0.06).toFixed(1));}
};
each(document.querySelectorAll('.pss'),function(b){REG.sims.push(new Pss(b));});
})();

(function(){
/* ---------- 5. flight control simulator and flap section ----------
   Illustrative deflections (not POH data): ailerons 25 up / 12.5 down, stabilator 14 up / 2 down,
   rudder 28 each way, stabilator tab 3 up / 12 down, flaps 10 / 25 / 40 (also POH 7.11).
   Airfoil shapes, the antiservo share of the tab motion and intermediate positions are a teaching model. */
var FC=(function(){
  function naca(m,p,t,n){var U=[],L=[];for(var i=0;i<=n;i++){var b=i/n*Math.PI,x=(1-Math.cos(b))/2;
    var yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1015*x*x*x*x);
    var yc=m?(x<p?m/(p*p)*(2*p*x-x*x):m/((1-p)*(1-p))*((1-2*p)+2*p*x-x*x)):0;
    U.push([x,yc+yt]);L.push([x,yc-yt]);}return {U:U,L:L};}
  var CAM=naca(.02,.4,.12,60),SYM=naca(0,.4,.12,60);
  function path(pts,c){return 'M'+pts.map(function(q){return (q[0]*c).toFixed(1)+' '+(-q[1]*c).toFixed(1);}).join('L')+'Z';}
  function piece(f,x0,x1){var u=f.U.filter(function(q){return q[0]>=x0-1e-9&&q[0]<=x1+1e-9;}),l=f.L.filter(function(q){return q[0]>=x0-1e-9&&q[0]<=x1+1e-9;}).reverse();return u.concat(l);}
  function camberY(f,x){var best=f.U[0],bl=f.L[0];for(var i=0;i<f.U.length;i++){if(Math.abs(f.U[i][0]-x)<Math.abs(best[0]-x)){best=f.U[i];bl=f.L[i];}}return (best[1]+bl[1])/2;}
  /* draw a section into group g: chord c px, hinge xh, surface deflection d (deg, + = trailing edge down) */
  function section(g,f,c,xh,d,col){
    var hy=-camberY(f,xh)*c;
    g.innerHTML='<path d="'+path(piece(f,0,xh),c)+'" fill="#9aa3ae" stroke="#dfe6ef" stroke-width="1.5"/>'+
      '<g transform="rotate('+d.toFixed(2)+' '+(xh*c).toFixed(1)+' '+hy.toFixed(1)+')"><path d="'+path(piece(f,xh,1),c)+'" fill="'+col+'" stroke="#fff" stroke-width="1.5"/></g>'+
      '<circle cx="'+(xh*c).toFixed(1)+'" cy="'+hy.toFixed(1)+'" r="3.5" fill="#fff"/>';
  }
  return {naca:naca,CAM:CAM,SYM:SYM,path:path,piece:piece,camberY:camberY,section:section};
})();

function FcSim(box){
  var svg=box.querySelector('.fc-view');if(!svg)return;
  var q=function(c){return box.querySelector(c);};
  var roll=q('.fc-roll'),pitch=q('.fc-pitch'),trim=q('.fc-trim'),out=q('.fc-out'),yk=q('.fc-yk');
  var ped=0;
  function g(tag,attrs,parent){return mk(tag,attrs,parent||svg);}
  function txt(x,y,s,fill,size,anchor,parent){var t=g('text',{x:x,y:y,fill:fill||'#cfd8e2','font-size':size||18,'text-anchor':anchor||'start'},parent);t.textContent=s;return t;}
  /* panels */
  var P=[{x:20,y:20,lab:'LEFT AILERON (seen from the left)'},{x:465,y:20,lab:'RIGHT AILERON (seen from the left)'},{x:20,y:275,lab:'STABILATOR AND TAB (seen from the left)'},{x:465,y:275,lab:'RUDDER (seen from above, nose left)'}];
  var grp=[],deg=[];
  P.forEach(function(p,i){
    g('rect',{x:p.x,y:p.y,width:415,height:230,rx:12,fill:'#0b1017',stroke:'#212b38'});
    txt(p.x+14,p.y+28,p.lab,'#8d9aab',16);
    g('path',{d:'M'+(p.x+20)+' '+(p.y+130)+' H'+(p.x+395),stroke:'#3a4656','stroke-width':1.5,'stroke-dasharray':'5 6'});
    var gg=g('g',{transform:'translate('+(p.x+50)+' '+(p.y+130)+')'});grp.push(gg);
    deg.push(txt(p.x+400,p.y+214,'','#fff',22,'end'));
  });
  txt(465+14,275+52,'right side ↑','#8d9aab',15);
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function fmt(d,upWord,downWord){d=Math.round(d*10)/10;if(Math.abs(d)<0.05)return 'neutral';return d<0?upWord:downWord;}
  function draw(){
    var r=+roll.value/100,p=+pitch.value/100,t=+trim.value/100;
    /* ailerons: + roll = right. Illustrative deflections (up 25, down 12.5 drawing units). + deflection = trailing edge down */
    var dR=r>0?-25*r:12.5*-r, dL=r>0?12.5*r:-25*-r;
    /* stabilator: + pitch = pull = trailing edge up (negative) 14 max; push = down 2 max */
    var dS=p>0?-14*p:2*-p;
    /* tab relative to stabilator: trim nose up = tab trailing edge down (12 max), nose down = tab up (3 max);
       antiservo share follows the stabilator in the same direction (illustrative 0.2) */
    var tabTrim=t>0?12*t:3*t, dT=clamp(tabTrim+0.2*dS,-3,12);
    var dRud=28*ped;
    FC.section(grp[0],FC.CAM,320,.76,dL,'#ff4fd8');
    FC.section(grp[1],FC.CAM,320,.76,dR,'#26dcf2');
    /* stabilator: whole slab about a pivot at 25% chord, tab beyond 82% */
    var c=300,piv=.25,xt=.82,s='';
    s+='<g transform="rotate('+dS.toFixed(2)+' '+(piv*c)+' 0)">';
    s+='<path d="'+FC.path(FC.piece(FC.SYM,0,xt),c)+'" fill="#26dcf2" fill-opacity=".85" stroke="#fff" stroke-width="1.5"/>';
    s+='<g transform="rotate('+dT.toFixed(2)+' '+(xt*c)+' 0)"><path d="'+FC.path(FC.piece(FC.SYM,xt,1),c)+'" fill="#ff4fd8" stroke="#fff" stroke-width="1.5"/></g>';
    s+='<circle cx="'+(piv*c)+'" cy="0" r="6" fill="#fff"/></g>';
    grp[2].innerHTML=s;
    /* rudder: + pedal = right; right side is screen up, so trailing edge up = negative rotation */
    FC.section(grp[3],FC.SYM,320,.68,-dRud,'#ffb21e');
    deg[0].textContent=fmt(dL,'up','down');deg[1].textContent=fmt(dR,'up','down');
    deg[2].textContent='stab '+fmt(dS,'TE up','TE down')+' · tab '+fmt(dT,'up','down');
    deg[3].textContent=ped?(ped>0?'right':'left'):'neutral';
    if(yk)yk.setAttribute('transform','translate(200 '+(128-p*12).toFixed(1)+') rotate('+(r*25).toFixed(1)+') scale('+(.72+p*.06).toFixed(3)+')');
    q('.fc-vr').textContent=Math.abs(r)<.01?'NEUTRAL':(r>0?'RIGHT ':'LEFT ')+Math.round(Math.abs(r)*100)+'%';
    q('.fc-vp').textContent=Math.abs(p)<.01?'NEUTRAL':(p>0?'PULL ':'PUSH ')+Math.round(Math.abs(p)*100)+'%';
    q('.fc-vt').textContent=Math.abs(t)<.01?'NEUTRAL':(t>0?'NOSE UP ':'NOSE DOWN ')+Math.round(Math.abs(t)*100)+'%';
    each(box.querySelectorAll('[data-ped]'),function(b){b.classList.toggle('on',+b.getAttribute('data-ped')===ped);});
    var msg=[];
    if(r)msg.push('Wheel '+(r>0?'right':'left')+': '+(r>0?'right':'left')+' aileron up, '+(r>0?'left':'right')+' aileron down, roll '+(r>0?'right':'left')+'. In this model the up aileron moves farther than the down aileron (differential ailerons, PHAK p. 6-4).');
    if(p)msg.push((p>0?'Pull':'Push')+': stabilator trailing edge '+(p>0?'up, tail down, nose up':'down, tail up, nose down')+'. The tab follows in the same direction (antiservo).');
    if(t)msg.push('Trim '+(t>0?'nose up: tab trailing edge down':'nose down: tab trailing edge up')+', so the airflow holds the stabilator for you.');
    if(ped)msg.push((ped>0?'Right':'Left')+' pedal: rudder '+(ped>0?'right':'left')+', nose yaws '+(ped>0?'right':'left')+'.');
    if(!msg.length)msg.push('All surfaces neutral. Move a slider or a pedal button. Deflections are illustrative, not rigging data.');
    out.textContent=msg.join(' ');
  }
  [roll,pitch,trim].forEach(function(inp){
    inp.addEventListener('input',draw);
    inp.addEventListener('keydown',function(e){e.stopPropagation();});
    inp.addEventListener('click',function(e){e.stopPropagation();});
  });
  each(box.querySelectorAll('[data-ped]'),function(b){b.setAttribute('type','button');b.addEventListener('click',function(e){e.stopPropagation();ped=+b.getAttribute('data-ped');draw();});});
  var cb=q('.fc-c');if(cb){cb.setAttribute('type','button');cb.addEventListener('click',function(e){e.stopPropagation();roll.value=0;pitch.value=0;trim.value=0;ped=0;draw();});}
  this.reset=function(){roll.value=0;pitch.value=0;trim.value=0;ped=0;draw();};
  this.box=box;
  draw();
}
each(document.querySelectorAll('.fcsim'),function(b){REG.fcs.push(new FcSim(b));});

function FlapSim(box){
  var svg=box.querySelector('.fl-view');if(!svg)return;
  var gg=mk('g',{transform:'translate(70 120)'},svg);
  var lab=mk('text',{x:560,y:228,'text-anchor':'end',fill:'#fff','font-size':26,'font-weight':700},svg);
  var cap=mk('text',{x:20,y:30,fill:'#8d9aab','font-size':17},svg);cap.textContent='WING SECTION (schematic), leading edge left';
  function draw(){var s=box.getAttribute('data-scn')||'f0',d=+s.slice(1)||0;
    FC.section(gg,FC.CAM,440,.74,d,'#ff4fd8');lab.textContent=d?'FLAPS '+d+'°':'FLAPS UP';}
  new MutationObserver(draw).observe(box,{attributes:true,attributeFilter:['data-scn']});
  draw();
}
each(document.querySelectorAll('.flapsim'),function(b){new FlapSim(b);});
})();

/* ---------- animation loop and replay ---------- */
function loop(now){REG.strokes.forEach(function(s){s.tick(now);});requestAnimationFrame(loop);}
if(REG.strokes.length&&!reduce)requestAnimationFrame(loop);
function reset(){
  each(REG.scns,function(s){if(s.states&&s.states.length&&onSlide(s.box)){s.manual=false;s.show(s.states[0]);}});
  REG.strokes.forEach(function(s){if(onSlide(s.box)){s.t0=0;}});
  REG.sims.forEach(function(p){if(onSlide(p.box))p.set(p.mode);});
  REG.fcs.forEach(function(f){if(f.reset&&onSlide(f.box))f.reset();});
}
document.addEventListener('keydown',function(e){if(e.key==='r'||e.key==='R')reset();});
var rb=document.getElementById('bReplay');if(rb)rb.addEventListener('click',reset);
})();
