/* Knowledge task lessons: scenario switcher and planning calculators. Loaded after ../_deck/deck.js. No outside requests.
   <div class="scn" data-auto="5"> ... <button class="btn" data-set="a">A</button> ...
       any element inside with data-only="a b" is shown only while state a or b is selected;
       data-hl="a" gets the class hl (highlighted table row) while state a is selected.
   data-auto (seconds) steps through the states while the slide is on screen, until a button is pressed.
   R (replay) restarts the cycle from the first state.
   Calculators (built from markup, numbers only, no outside data):
     <div class="vfralt"></div>                       14 CFR 91.159(a) cruising altitude from magnetic course
     <div class="fuelcalc" data-taxi data-climb data-cruise data-usable></div>   fuel required with 91.151(a) reserve
     <div class="wtri"></div>                         wind triangle: TC, TAS, wind (true) to WCA, TH, MH, CH, GS
     <div class="gscheck" data-gph></div>             groundspeed check between checkpoints, ETE and fuel
     <div class="altchoose"></div>                    altitude chooser: 91.159, POH Fig. 5-17/5-23/5-27/5-39, FB winds
*/
(function(){
'use strict';
function each(list,fn){for(var i=0;i<list.length;i++)fn(list[i],i);}
function Scn(box){
  var self=this;this.box=box;this.btns=box.querySelectorAll('[data-set]');this.parts=box.querySelectorAll('[data-only]');
  this.states=[];each(this.btns,function(b){var s=b.getAttribute('data-set');if(self.states.indexOf(s)<0)self.states.push(s);});
  if(!this.states.length)return;
  this.auto=parseFloat(box.getAttribute('data-auto')||'0');this.manual=false;this.slide=box.closest?box.closest('section.s'):null;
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
  each(this.box.querySelectorAll('[data-hl]'),function(p){var list=(p.getAttribute('data-hl')||'').split(/\s+/);p.classList.toggle('hl',list.indexOf(s)>=0);});
};
Scn.prototype.tick=function(){
  if(this.manual)return;if(this.slide&&!this.slide.classList.contains('on'))return;
  var i=this.states.indexOf(this.cur);this.show(this.states[(i+1)%this.states.length]);
};
var all=[];each(document.querySelectorAll('.scn'),function(b){all.push(new Scn(b));});
function reset(){
  each(all,function(s){if(s.states&&s.states.length&&(!s.slide||s.slide.classList.contains('on'))){s.manual=false;s.show(s.states[0]);}});
}
document.addEventListener('keydown',function(e){if(e.key==='r'||e.key==='R')reset();});
var rb=document.getElementById('bReplay');if(rb)rb.addEventListener('click',reset);

/* ---------- shared helpers ---------- */
function slider(label,min,max,step,val,unit){
  return '<div class="lbl2"><span>'+label+'</span><b data-v></b></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" aria-label="'+label+'" data-u="'+(unit||'')+'">';
}
function hook(el,fn){
  var ins=el.querySelectorAll('input[type=range]');
  each(ins,function(r){r.addEventListener('input',fn);r.addEventListener('keydown',function(e){e.stopPropagation();});});
  fn();return ins;
}
function showVals(el){each(el.querySelectorAll('input[type=range]'),function(r){var b=r.previousElementSibling.querySelector('[data-v]');if(b&&!b.hasAttribute('data-custom'))b.textContent=r.value+(r.getAttribute('data-u')||'');});}
function n360(a){a=Math.round(a)%360;if(a<=0)a+=360;return a;}
function d3(a){return ('00'+n360(a)).slice(-3)+'°';}
function fmt1(x){return (Math.round(x*10)/10).toFixed(1);}

/* ---------- 91.159 VFR cruising altitude ---------- */
each(document.querySelectorAll('.vfralt'),function(el){
  el.innerHTML=slider('Magnetic course',0,359,1,95,'°')+
    '<div class="card cy" style="margin-top:14px"><small class="dim">MORE THAN 3,000 FT AGL, BELOW 18,000 FT MSL</small><div class="big va" style="font-size:44px;margin-top:6px"></div><p class="vt" style="margin-top:8px"></p></div>';
  var va=el.querySelector('.va'),vt=el.querySelector('.vt');
  hook(el,function(){showVals(el);var c=+el.querySelector('input').value;
    if(c<=179){va.textContent='ODD + 500';vt.textContent='0° to 179°: any odd thousand foot MSL altitude + 500 ft, such as 3,500, 5,500 or 7,500.';}
    else{va.textContent='EVEN + 500';vt.textContent='180° to 359°: any even thousand foot MSL altitude + 500 ft, such as 4,500, 6,500 or 8,500.';}
  });
});

/* ---------- fuel required with reserve ---------- */
each(document.querySelectorAll('.fuelcalc'),function(el){
  var taxi=parseFloat(el.getAttribute('data-taxi')||'0'),climb=parseFloat(el.getAttribute('data-climb')||'0'),cruise=parseFloat(el.getAttribute('data-cruise')||'0'),usable=parseFloat(el.getAttribute('data-usable')||'0');
  el.innerHTML=slider('Climb time',0,30,1,12,' min')+slider('Cruise time',0,240,5,90,' min')+
    '<div class="ctl" style="margin:10px 0 4px"><button class="btn on" data-r="30" type="button">Day · 30 min</button><button class="btn" data-r="45" type="button">Night · 45 min</button></div>'+
    '<div class="grid2" style="margin-top:12px"><div class="card cy"><small class="dim">FUEL REQUIRED</small><div class="big ft" style="font-size:52px"></div><p class="fb" style="font-size:18px;margin-top:6px"></p></div>'+
    '<div class="card am"><small class="dim">USABLE ON BOARD, FULL</small><div class="big" style="font-size:52px">'+usable+'<small>GAL</small></div><p class="fm" style="font-size:18px;margin-top:6px"></p></div></div>';
  var res=30,ft=el.querySelector('.ft'),fb=el.querySelector('.fb'),fm=el.querySelector('.fm');
  var btns=el.querySelectorAll('[data-r]');
  function up(){showVals(el);var ins=el.querySelectorAll('input');var cm=+ins[0].value,crm=+ins[1].value;
    var c=climb*cm/60,cr=cruise*crm/60,r=cruise*res/60,t=taxi+c+cr+r;
    ft.innerHTML=fmt1(t)+'<small>GAL</small>';
    fb.textContent='start/taxi/run-up '+fmt1(taxi)+' + climb '+fmt1(c)+' + cruise '+fmt1(cr)+' + reserve '+fmt1(r);
    var m=usable-t;fm.textContent=m>=0?'margin above the plan: '+fmt1(m)+' gal':'short by '+fmt1(-m)+' gal: plan a fuel stop';
    fm.style.color=m>=0?'':'#ff4545';}
  each(btns,function(b){b.addEventListener('click',function(e){e.stopPropagation();res=+b.getAttribute('data-r');each(btns,function(x){x.classList.toggle('on',x===b);});up();});});
  hook(el,up);
});

/* ---------- wind triangle ---------- */
each(document.querySelectorAll('.wtri'),function(el){
  el.innerHTML='<div class="row" style="gap:28px;flex:none;align-items:flex-start">'+
    '<div class="col" style="width:46%;flex:none;gap:2px">'+slider('True course',0,359,1,90,'°')+slider('True airspeed',60,160,1,110,' kt')+slider('Wind from (true)',0,359,5,180,'°')+slider('Wind speed',0,40,1,20,' kt')+
    '<div class="lbl2"><span>Variation</span><b data-v data-custom></b></div><input type="range" min="-20" max="20" step="1" value="5" aria-label="Variation, west positive">'+
    '<div class="lbl2"><span>Deviation (compass card)</span><b data-v data-custom></b></div><input type="range" min="-5" max="5" step="1" value="-2" aria-label="Deviation">'+
    '</div><div class="col" style="flex:1">'+
    '<svg viewBox="0 0 520 330" style="width:100%;height:380px" role="img" aria-label="Wind triangle: heading and airspeed vector, wind vector, and resulting track and groundspeed"></svg>'+
    '<table class="tb sm" style="margin-top:6px"><tr><td>WCA</td><td class="v o-wca"></td><td>TH</td><td class="v o-th"></td><td>GS</td><td class="v o-gs"></td></tr><tr><td>MH</td><td class="v o-mh"></td><td>CH</td><td class="v o-ch"></td><td></td><td></td></tr></table>'+
    '</div></div>';
  var svg=el.querySelector('svg');
  function up(){
    var r=el.querySelectorAll('input');var tc=+r[0].value,tas=+r[1].value,wd=+r[2].value,ws=+r[3].value,vr=+r[4].value,dv=+r[5].value;
    var lb=el.querySelectorAll('[data-v]');
    lb[0].textContent=d3(tc);lb[1].textContent=tas+' kt';lb[2].textContent=d3(wd);lb[3].textContent=ws+' kt';
    lb[4].textContent=vr===0?'0°':Math.abs(vr)+'° '+(vr>0?'W':'E');lb[5].textContent=(dv>0?'+':'')+dv+'°';
    var a=(wd-tc)*Math.PI/180,x=ws*Math.sin(a)/tas;x=Math.max(-1,Math.min(1,x));
    var wca=Math.asin(x)*180/Math.PI,gs=tas*Math.cos(wca*Math.PI/180)-ws*Math.cos(a);
    var th=tc+wca,mh=th+vr,ch=mh+dv;
    el.querySelector('.o-wca').textContent=(wca>=0?'+':'')+Math.round(wca)+'°';
    el.querySelector('.o-th').textContent=d3(th);el.querySelector('.o-mh').textContent=d3(mh);el.querySelector('.o-ch').textContent=d3(ch);
    el.querySelector('.o-gs').textContent=Math.round(gs)+' kt';
    /* draw: course to the right, scale so TAS fits */
    var k=Math.min(330/Math.max(tas,1),140/Math.max(Math.abs(tas*Math.sin(wca*Math.PI/180)),1)),ox=40,oy=170;
    function pt(dirDeg,len){var t=(dirDeg-tc)*Math.PI/180;return [Math.cos(t)*len*k,Math.sin(t)*len*k];}
    var h=pt(th,tas),w=pt(wd+180,ws),gx=h[0]+w[0],gy=h[1]+w[1];
    var s='<defs><marker id="wtC" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#26dcf2"/></marker><marker id="wtA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffb21e"/></marker><marker id="wtM" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff4fd8"/></marker></defs>';
    s+='<line x1="'+ox+'" y1="'+oy+'" x2="510" y2="'+oy+'" stroke="#3a4656" stroke-width="2" stroke-dasharray="6 8"/>';
    s+='<line x1="'+ox+'" y1="'+oy+'" x2="'+(ox+h[0])+'" y2="'+(oy+h[1])+'" stroke="#26dcf2" stroke-width="5" marker-end="url(#wtC)"/>';
    s+='<line x1="'+(ox+h[0])+'" y1="'+(oy+h[1])+'" x2="'+(ox+gx)+'" y2="'+(oy+gy)+'" stroke="#ffb21e" stroke-width="5" marker-end="url(#wtA)"/>';
    s+='<line x1="'+ox+'" y1="'+oy+'" x2="'+(ox+gx)+'" y2="'+(oy+gy)+'" stroke="#ff4fd8" stroke-width="5" marker-end="url(#wtM)"/>';
    var hb=h[1]>=0?1:-1;s+='<text x="'+(ox+h[0]/2)+'" y="'+(oy+h[1]/2+hb*34)+'" fill="#26dcf2" font-size="20" text-anchor="middle">heading · TAS</text>';
    s+='<text x="'+(ox+h[0]+w[0]/2+12)+'" y="'+(oy+h[1]+w[1]/2+6)+'" fill="#ffb21e" font-size="20">wind</text>';
    s+='<text x="'+(ox+gx/2)+'" y="'+(oy+gy/2-hb*18)+'" fill="#ff4fd8" font-size="20" text-anchor="middle">track · GS</text>';
    s+='<text x="10" y="320" fill="#8d9aab" font-size="17">course drawn to the right; vectors to scale</text>';
    svg.innerHTML=s;
  }
  hook(el,up);
});

/* ---------- groundspeed check ---------- */
each(document.querySelectorAll('.gscheck'),function(el){
  var gph=parseFloat(el.getAttribute('data-gph')||'0');
  el.innerHTML=slider('Distance between checkpoints',5,40,1,18,' NM')+slider('Time between them',3,30,1,10,' min')+slider('Distance remaining',5,150,1,60,' NM')+
    '<div class="grid3" style="margin-top:12px"><div class="card cy"><small class="dim">GROUNDSPEED</small><div class="big g1" style="font-size:44px"></div></div><div class="card mg"><small class="dim">TIME TO GO</small><div class="big g2" style="font-size:44px"></div></div><div class="card am"><small class="dim">FUEL AT '+gph+' GPH</small><div class="big g3" style="font-size:44px"></div></div></div>';
  hook(el,function(){showVals(el);var r=el.querySelectorAll('input');var d=+r[0].value,t=+r[1].value,rem=+r[2].value;
    var gs=d/(t/60),ete=rem/gs*60;
    el.querySelector('.g1').innerHTML=Math.round(gs)+'<small>KT</small>';
    el.querySelector('.g2').innerHTML=Math.round(ete)+'<small>MIN</small>';
    el.querySelector('.g3').innerHTML=fmt1(gph*ete/60)+'<small>GAL</small>';});
});

/* ---------- altitude chooser (POH Section 5, 91.159) ----------
   Climb: POH Fig. 5-17 read at ISA at each 1,000 ft (raw chart values: minutes, gallons incl. start/taxi/takeoff allowance, NM still air);
   the chart's sea-level line is its bottom edge, so the sea-level entry is not zero. The field value is always subtracted.
   TAS: 65% power at ISA. Fig. 5-23 table interpolated between its printed rows, or Fig. 5-27 speed power graph (ISA) read as a straight line.
   Glide: Fig. 5-39 straight line, 11.2 NM from 6,000 ft (no wind, 2,250 lb). */
var ALT_K=[0,1,2,3,4,5,6,7,8,9,10];
var CL_T=[0.8,2,3.5,5,6.6,8.7,10.9,13.1,15.8,18.6,22.2];
var CL_F=[1.5,1.8,2.2,2.6,3,3.5,4,4.5,5.1,6,6.8];
var CL_D=[1.2,2.7,5,6.6,8.9,11.7,14.8,18.2,21.9,26.5,31.9];
var TAS23_A=[0,2,4,6,8,9,10],TAS23=[111,112,113,114,114.9,115.3,116];
function lerp(xs,ys,x){if(x<=xs[0])return ys[0];for(var i=1;i<xs.length;i++){if(x<=xs[i]){var f=(x-xs[i-1])/(xs[i]-xs[i-1]);return ys[i-1]+f*(ys[i]-ys[i-1]);}}return ys[ys.length-1];}
function fbDecode(s){
  s=String(s||'').replace(/\s/g,'');var m=/^(\d{2})(\d{2})([+-]\d{1,2})?$/.exec(s);if(!m)return null;
  var dd=+m[1],ff=+m[2],t=m[3]!==undefined?+m[3]:null;
  if(dd===99&&ff===0)return {dir:0,spd:0,t:t};
  if(dd>=51&&dd<=86){dd-=50;ff+=100;}
  if(dd<1||dd>36)return null;
  return {dir:dd*10,spd:ff,t:t};
}
function altModel(p){
  var mc=((p.tc+p.varW)%360+360)%360,lv=[];
  [3000,6000,9000].forEach(function(a){var d=fbDecode(p.fb[a]);if(d){var r=d.dir*Math.PI/180;lv.push({alt:a,x:d.spd*Math.sin(r),y:d.spd*Math.cos(r)});}});
  if(!lv.length)lv=[{alt:3000,x:0,y:0}];
  var la=lv.map(function(o){return o.alt;}),lx=lv.map(function(o){return o.x;}),ly=lv.map(function(o){return o.y;});
  function comp(h){var x=lerp(la,lx,h),y=lerp(la,ly,h),spd=Math.sqrt(x*x+y*y),dir=spd<0.05?0:(Math.atan2(x,y)*180/Math.PI+360)%360;
    return {dir:dir,spd:spd,head:spd*Math.cos((dir-p.tc)*Math.PI/180),cross:spd*Math.sin((dir-p.tc)*Math.PI/180)};}
  var rows=[];
  for(var h=2500;h<=9500;h+=1000){
    var agl=h-p.elev;if(agl<1000)continue;
    var hemi=agl<=3000?'na':(((Math.floor(h/1000)%2===1)===(mc<180))?'yes':'no');
    var tas=p.tasSrc==='27'?113.8+0.52*h/1000:lerp(TAS23_A,TAS23,h/1000);
    var w=comp(h),x=Math.max(-1,Math.min(1,w.cross/tas)),gs=tas*Math.cos(Math.asin(x))-w.head;
    var e=p.elev/1000,k=h/1000;
    var ct=lerp(ALT_K,CL_T,k)-lerp(ALT_K,CL_T,e),cf=lerp(ALT_K,CL_F,k)-lerp(ALT_K,CL_F,e),cd=lerp(ALT_K,CL_D,k)-lerp(ALT_K,CL_D,e);
    var wm=comp((h+p.elev)/2),cdg=Math.max(0,cd-wm.head*ct/60);
    var reach=cdg<p.dist&&gs>0,crd=Math.max(0,p.dist-cdg),crt=crd/gs*60,crf=crt/60*p.gph;
    rows.push({alt:h,agl:agl,hemi:hemi,tas:tas,wdir:w.dir,wspd:w.spd,head:w.head,gs:gs,ct:ct,cf:cf,cd:cdg,reach:reach,time:ct+crt,fuel:cf+crf,glide:11.2/6000*agl,fzm:p.fzl-h});
  }
  var t6=fbDecode(p.fb[6000]),t9=fbDecode(p.fb[9000]),fzlEst=null;
  if(t6&&t9&&t6.t!==null&&t9.t!==null&&t9.t<t6.t){fzlEst=6000+t6.t/((t6.t-t9.t)/3000);}
  return {mc:mc,rows:rows,fzlEst:fzlEst};
}
window.altModel=altModel;
each(document.querySelectorAll('.altchoose'),function(el){
  var inp='width:100%;font:700 22px \'B612 Mono\',monospace;background:#0d131b;color:#dce5ee;border:2px solid #334052;border-radius:8px;padding:6px 10px;box-sizing:border-box';
  function fbBox(a,v){return '<div style="flex:1"><div class="lbl2"><span>'+a.toLocaleString('en-US')+' ft</span></div><input type="text" data-fb="'+a+'" value="'+v+'" maxlength="7" aria-label="FB group at '+a+' ft" style="'+inp+'"></div>';}
  el.innerHTML='<div class="row" style="gap:30px;flex:none;align-items:flex-start">'+
    '<div class="col" style="width:470px;flex:none;gap:0">'+
      slider('True course',0,359,1,50,'°')+
      '<div class="lbl2"><span>Variation (from the chart)</span><b data-v data-custom></b></div><input type="range" min="-20" max="20" step="1" value="0" aria-label="Variation, west positive">'+
      slider('Leg distance',20,300,5,100,' NM')+
      slider('Terrain or field elevation',0,3000,100,0,' ft')+
      slider('Freezing level',2000,16000,500,12000,' ft')+
      '<div class="lbl2" style="margin-top:6px"><span>Winds aloft, FB groups (made-up defaults)</span></div>'+
      '<div style="display:flex;gap:10px">'+fbBox(3000,'2215')+fbBox(6000,'2422+12')+fbBox(9000,'2528+06')+'</div>'+
      '<div class="ctl" style="margin-top:12px;gap:8px"><button class="btn on" data-tas="23" type="button" style="min-height:44px;font-size:18px;padding:6px 12px">TAS Fig. 5-23</button><button class="btn" data-tas="27" type="button" style="min-height:44px;font-size:18px;padding:6px 12px">TAS Fig. 5-27</button></div>'+
      '<div class="ctl" style="margin-top:8px;gap:8px"><button class="btn on" data-gph="9.5" type="button" style="min-height:44px;font-size:18px;padding:6px 12px">POH 9.5 gph</button><button class="btn" data-gph="10.5" type="button" style="min-height:44px;font-size:18px;padding:6px 12px">Paragon 10.5 gph</button></div>'+
    '</div>'+
    '<div class="col" style="flex:1;gap:8px">'+
      '<table class="tb sm ac-t" style="font-size:17px"></table>'+
      '<p class="ac-s" style="margin:4px 0 0;font-size:19px;color:#c4cfdb;line-height:1.4"></p>'+
      '<p class="figcap" style="margin:0;font-size:16px">ISA, 2,550 lb charts, 65% power. Climb from Fig. 5-17 (field value subtracted, wind at mid-climb added); descent flown as cruise; start, taxi and reserve not included. Glide from Fig. 5-39, no wind, above the elevation entered. Planning aid only: use the POH and the briefing.</p>'+
    '</div></div>';
  var tasSrc='23',gph=9.5,tbl=el.querySelector('.ac-t'),sum=el.querySelector('.ac-s');
  function f0(x){return Math.round(x).toLocaleString('en-US');}
  function up(){
    showVals(el);
    var r=el.querySelectorAll('input[type=range]'),lb=el.querySelectorAll('[data-v]');
    var tc=+r[0].value,vr=+r[1].value;
    lb[0].textContent=d3(tc);lb[1].textContent=vr===0?'0°':Math.abs(vr)+'° '+(vr>0?'W':'E');
    lb[2].textContent=r[2].value+' NM';lb[3].textContent=f0(+r[3].value)+' ft';lb[4].textContent=f0(+r[4].value)+' ft';
    var fb={};each(el.querySelectorAll('[data-fb]'),function(i){var ok=fbDecode(i.value)!==null;i.style.borderColor=ok?'#334052':'#ff4545';fb[i.getAttribute('data-fb')]=i.value;});
    var m=altModel({tc:tc,varW:vr,fb:fb,dist:+r[2].value,elev:+r[3].value,fzl:+r[4].value,tasSrc:tasSrc,gph:gph});
    var legal=m.rows.filter(function(o){return o.hemi!=='no'&&o.reach;});
    var bt=null,bf=null;legal.forEach(function(o){if(!bt||o.time<bt.time)bt=o;if(!bf||o.fuel<bf.fuel)bf=o;});
    var h='<tr><th>Alt</th><th>91.159</th><th>TAS</th><th>Wind</th><th>Comp</th><th>GS</th><th>Climb</th><th>Leg time</th><th>Fuel</th><th>Glide</th><th>To 0 °C</th></tr>';
    m.rows.forEach(function(o){
      var dim=o.hemi==='no'?' style="opacity:.42"':'',hl=(o===bt)?' class="hl"':'';
      var comp=Math.abs(o.head)<0.5?'0':(o.head>0?'HW '+Math.round(o.head):'TW '+Math.round(-o.head));
      var wind=o.wspd<0.5?'calm':('00'+Math.round(o.wdir/10)*10).slice(-3)+'/'+Math.round(o.wspd);
      h+='<tr'+hl+dim+'><td>'+f0(o.alt)+'</td><td>'+(o.hemi==='na'?'n/a':o.hemi==='yes'?'yes':'no')+'</td><td class="v">'+Math.round(o.tas)+'</td><td>'+wind+'</td><td>'+comp+'</td><td class="v">'+Math.round(o.gs)+'</td><td>'+Math.round(o.ct)+' min · '+fmt1(o.cf)+' gal</td>'+
        (o.reach?'<td class="v">'+fmt1(o.time)+' min</td><td class="v">'+fmt1(o.fuel)+' gal</td>':'<td colspan="2" style="color:#ffb21e">climb longer than the leg</td>')+
        '<td>'+fmt1(o.glide)+' NM</td><td'+(o.fzm<=0?' style="color:#ff4545;font-weight:700"':'')+'>'+(o.fzm<=0?'above':f0(o.fzm))+'</td></tr>';
    });
    tbl.innerHTML=h;
    var s='Magnetic course '+d3(m.mc)+': '+(m.mc<180?'odd':'even')+' thousands + 500 above 3,000 ft AGL.';
    if(bt)s+=' Fastest legal: <b style="color:#fff">'+f0(bt.alt)+' ft</b>, '+fmt1(bt.time)+' min. Least fuel: <b style="color:#fff">'+f0(bf.alt)+' ft</b>, '+fmt1(bf.fuel)+' gal.';
    if(m.fzlEst!==null)s+=' FB temperatures suggest 0 °C near '+f0(Math.round(m.fzlEst/500)*500)+' ft (extrapolated from the 6,000 and 9,000 ft temperatures, estimate only).';
    sum.innerHTML=s;
  }
  each(el.querySelectorAll('[data-tas]'),function(b){b.addEventListener('click',function(e){e.stopPropagation();tasSrc=b.getAttribute('data-tas');each(el.querySelectorAll('[data-tas]'),function(x){x.classList.toggle('on',x===b);});up();});});
  each(el.querySelectorAll('[data-gph]'),function(b){b.addEventListener('click',function(e){e.stopPropagation();gph=+b.getAttribute('data-gph');each(el.querySelectorAll('[data-gph]'),function(x){x.classList.toggle('on',x===b);});up();});});
  each(el.querySelectorAll('[data-fb]'),function(i){i.addEventListener('input',up);i.addEventListener('keydown',function(e){e.stopPropagation();});});
  hook(el,up);
});
})();
