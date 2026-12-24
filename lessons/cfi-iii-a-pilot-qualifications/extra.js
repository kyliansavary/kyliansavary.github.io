/* Pilot Qualifications lesson: interactive pieces. Loaded after ../../maneuvers/_deck/deck.js. No outside requests.
   Each feature lives in its own block and only touches its own container, so none can collide with another.
   1 Scenario switcher  <div class="scn" data-auto="5"> + buttons [data-set] + parts [data-only]
   2 PQ: pure rule logic (61.23(d), 61.113(i), 61.23(c)(3), 61.56(c), 61.57, 61.197) exposed as window.PQ for testing
   3 Medical duration calculator   #medCalc
   4 BasicMed flight checker       #bmCheck
   5 Currency calculator           #curCalc
   6 CFI recent experience timeline #cfiTl
*/

/* ---------- 1 scenario switcher ---------- */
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
})();

/* ---------- 2 rule logic (pure functions) ---------- */
(function(){
'use strict';
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* month index = year*12 + month(0..11) */
function mIdx(s){var p=String(s||'').split('-');if(p.length<2)return NaN;return (+p[0])*12+(+p[1]-1);}
function mName(i){return MON[((i%12)+12)%12]+' '+Math.floor(i/12);}
function mEnd(i){var y=Math.floor(i/12),m=((i%12)+12)%12;return MON[m]+' '+new Date(Date.UTC(y,m+1,0)).getUTCDate()+', '+y;}
function dParse(s){var p=String(s||'').split('-');if(p.length<3)return null;return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));}
function dAdd(d,n){return new Date(d.getTime()+n*86400000);}
function dStr(d){return MON[d.getUTCMonth()]+' '+d.getUTCDate()+', '+d.getUTCFullYear();}
function dIdx(d){return d.getUTCFullYear()*12+d.getUTCMonth();}

/* 14 CFR 61.23(d): expires at the end of the last day of the Nth month after the month of the exam.
   cls 1, 2 or 3; over40 = age 40 or older on the date of the exam. */
function medical(cls,over40,examI,flyI){
  var rows=[];
  if(cls===1)rows.push({op:'ATP pilot in command (first class)',n:over40?6:12});
  if(cls<=2)rows.push({op:'Commercial pilot privileges',n:12});
  rows.push({op:'Private, recreational, student, sport on a medical, CFI as PIC',n:over40?24:60});
  rows.forEach(function(r){r.end=examI+r.n;r.endStr=mEnd(r.end);r.ok=flyI>=examI&&flyI<=r.end;r.before=flyI<examI;});
  return rows;
}

/* 14 CFR 61.113(i)(1), (2); 61.113(a); 61.23(c)(3) course 24 and exam 48 calendar months */
function basicMed(x){
  var c=[];
  function add(ok,t,lim){c.push({ok:ok,t:t,lim:lim});}
  add(x.occ<=7,'Aircraft authorized for '+x.occ+' occupants','not more than 7 · (i)(1)');
  add(x.mtow<=12500,'Max takeoff weight '+Number(x.mtow).toLocaleString('en-US')+' lb','not more than 12,500 lb · (i)(1)');
  add(x.pax<=6,x.pax+' passenger'+(x.pax===1?'':'s'),'not more than 6 · (i)(1)');
  add(!x.p29,x.p29?'Part 29 transport category rotorcraft':'Not a part 29 transport rotorcraft','(i)(1)');
  add(x.alt<=18000,Number(x.alt).toLocaleString('en-US')+' ft MSL','not above 18,000 ft MSL · (i)(2)(i)');
  add(!x.abroad||x.auth,x.abroad?(x.auth?'Abroad, authorized by that country':'Abroad, not authorized'):'Within the U.S.','outside only if that country authorizes · (i)(2)(ii)');
  add(x.ias<=250,x.ias+' KIAS','not more than 250 KIAS · (i)(2)(iii)');
  add(!x.hire,x.hire?'Commercial pilot privileges':'Private pilot privileges','commercial needs a second-class medical · 61.23(a)(2)');
  var cOk=x.courseI<=x.flyI&&x.flyI<=x.courseI+24, eOk=x.examI<=x.flyI&&x.flyI<=x.examI+48;
  add(cOk,'Course '+(x.courseI>x.flyI?'dated after the flight':'good through '+mEnd(x.courseI+24)),'24 calendar months · 61.23(c)(3)');
  add(eOk,'Exam '+(x.examI>x.flyI?'dated after the flight':'good through '+mEnd(x.examI+48)),'48 calendar months · 61.23(c)(3)');
  return {ok:c.every(function(i){return i.ok;}),checks:c};
}

/* 61.56(c), 61.57(a)(1), (b)(1), (c)(1), (d)(1). Landings: a landing on day D counts through D + 90 days. */
function currency(x){
  var r=[],fly=x.fly,flyI=dIdx(fly);
  if(!isNaN(x.frI)){var e=x.frI+24;r.push({k:'fr',ok:x.frI<=flyI&&flyI<=e,t:'Flight review: good for PIC through '+mEnd(e),s:'61.56(c)'});}
  if(x.day){var dE=dAdd(x.day,90);r.push({k:'day',ok:x.day<=fly&&fly<=dE,t:'Carrying persons, day: through '+dStr(dE)+(x.tw?' (tailwheel: only if all three were full stops in a tailwheel airplane)':''),s:'61.57(a)(1)'});}
  if(x.night){var nE=dAdd(x.night,90);r.push({k:'night',ok:x.night<=fly&&fly<=nE,t:'Carrying persons, night: through '+dStr(nE)+' (full stops, 1 h after sunset to 1 h before sunrise)',s:'61.57(b)(1)'});}
  if(!isNaN(x.ifrI)){
    var cur=x.ifrI+6, grace=x.ifrI+12, st, t;
    if(flyI<x.ifrI){st='no';t='Instrument: tasks dated after the flight';}
    else if(flyI<=cur){st='ok';t='Instrument: current through '+mEnd(cur);}
    else if(flyI<=grace){st='wn';t='Instrument: not current. Fly the 61.57(c) tasks again (safety pilot, instructor or device) by '+mEnd(grace)+' to avoid an IPC';}
    else {st='no';t='Instrument: lapsed more than 6 calendar months: only an IPC restores currency';}
    r.push({k:'ifr',ok:st==='ok',st:st,t:t,s:st==='no'&&flyI>grace?'61.57(d)(1)':'61.57(c)(1)'});
  }
  return r;
}

/* 61.197(a): period of 24 calendar months from issue; a (b) item done in the 3 calendar months before the last month
   starts the new period from the last month, otherwise from the month it was done. Lapse: 61.199(a)(1) refresher course
   within 3 calendar months after the last month, (a)(2) practical test after that. Months counted from the start index. */
function cfi(start,now){
  var end=start+24;
  if(now<start)return {state:'before',end:end};
  if(now<=end)return {state:now>=end-3&&now<end?'early':'valid',end:end};
  return {state:now-end<=3?'refresher':'test',end:end,lapsed:now-end};
}
function cfiDo(start,now){var end=start+24;if(now<start||now>end)return start;return (now>=end-3&&now<end)?end:now;}

window.PQ={mIdx:mIdx,mName:mName,mEnd:mEnd,dParse:dParse,dStr:dStr,medical:medical,basicMed:basicMed,currency:currency,cfi:cfi,cfiDo:cfiDo};
})();

/* shared helper for the UI blocks: inputs stop the deck from reacting to arrow keys while they have focus */
(function(){
'use strict';
var sel='#medCalc select,#medCalc input,#bmCheck input,#curCalc input,#cfiTl input';
[].forEach.call(document.querySelectorAll(sel),function(el){el.addEventListener('keydown',function(e){e.stopPropagation();});});
})();

/* ---------- 3 medical duration calculator ---------- */
(function(){
'use strict';
var box=document.getElementById('medCalc');if(!box||!window.PQ)return;
function q(k){return box.querySelector('[data-k="'+k+'"]');}
function up(){
  var P=window.PQ,ex=P.mIdx(q('exam').value),fl=P.mIdx(q('fly').value);
  if(isNaN(ex)||isNaN(fl)){q('out').innerHTML='<li class="wn">Enter the exam month and the flight month.</li>';return;}
  var rows=P.medical(+q('cls').value,q('age').value==='o',ex,fl);
  q('out').innerHTML=rows.map(function(r){
    var st=r.before?'wn':(r.ok?'ok':'no');
    return '<li class="'+st+'"><b class="w">'+r.op+'</b>: '+r.n+(r.n===1?'st':'th')+' month after '+P.mName(ex)+', valid through '+r.endStr+'. <span class="'+(st==='ok'?'g':st==='no'?'r':'a')+'">'+(r.before?'flight is before the exam':(r.ok?'Valid in '+P.mName(fl):'Expired for this operation in '+P.mName(fl)))+'</span></li>';
  }).join('');
}
['cls','age','exam','fly'].forEach(function(k){q(k).addEventListener('input',up);q(k).addEventListener('change',up);});
q('ex54').addEventListener('click',function(e){e.stopPropagation();q('cls').value='1';q('age').value='o';q('exam').value='2026-03';q('fly').value='2026-10';up();});
up();
})();

/* ---------- 4 BasicMed checker ---------- */
(function(){
'use strict';
var box=document.getElementById('bmCheck');if(!box||!window.PQ)return;
function q(k){return box.querySelector('[data-k="'+k+'"]');}
function up(){
  var P=window.PQ;
  var r=P.basicMed({occ:+q('occ').value,mtow:+q('mtow').value,pax:+q('pax').value,alt:+q('alt').value,ias:+q('ias').value,
    abroad:q('abroad').checked,auth:q('auth').checked,hire:q('hire').checked,p29:q('p29').checked,
    courseI:P.mIdx(q('course').value),examI:P.mIdx(q('exam').value),flyI:P.mIdx(q('fly').value)});
  var v=q('vd');v.className='vd '+(r.ok?'ok':'no');v.textContent=r.ok?'Legal under BasicMed (other 61.23(c)(3) items met)':'Not legal under BasicMed';
  q('out').innerHTML=r.checks.map(function(c){return '<li class="'+(c.ok?'ok':'no')+'">'+c.t+' <span class="dim">· '+c.lim+'</span></li>';}).join('');
}
[].forEach.call(box.querySelectorAll('input'),function(el){el.addEventListener('input',up);el.addEventListener('change',up);});
up();
})();

/* ---------- 5 currency calculator ---------- */
(function(){
'use strict';
var box=document.getElementById('curCalc');if(!box||!window.PQ)return;
function q(k){return box.querySelector('[data-k="'+k+'"]');}
function up(){
  var P=window.PQ,fly=P.dParse(q('fly').value);
  if(!fly){q('out').innerHTML='<li class="wn">Enter the date of the flight.</li>';return;}
  var r=P.currency({fly:fly,frI:P.mIdx(q('fr').value),day:P.dParse(q('day').value),night:P.dParse(q('night').value),ifrI:P.mIdx(q('ifr').value),tw:q('tw').checked});
  q('out').innerHTML='<li class="ok" style="background:none;border:0;padding-left:0"><b class="w">Flight on '+P.dStr(fly)+'</b></li>'+r.map(function(i){var st=i.st||(i.ok?'ok':'no');return '<li class="'+st+'">'+i.t+' <span class="dim">· '+i.s+'</span></li>';}).join('');
}
[].forEach.call(box.querySelectorAll('input'),function(el){el.addEventListener('input',up);el.addEventListener('change',up);});
up();
})();

/* ---------- 6 CFI recent experience timeline (certificate issued January 2025) ---------- */
(function(){
'use strict';
var box=document.getElementById('cfiTl');if(!box||!window.PQ)return;
var NS='http://www.w3.org/2000/svg',BASE=2025*12,st=0,MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function q(k){return box.querySelector('[data-k="'+k+'"]');}
function mn(m){var i=BASE+m;return MS[i%12]+' '+Math.floor(i/12);}
function up(){
  var P=window.PQ,now=+q('now').value,r=P.cfi(st,now),end=r.end,W=1080/48,g='';
  q('nowv').textContent=mn(now);
  for(var m=0;m<48;m++){
    var inP=m>=st&&m<=end,early=m>=end-3&&m<end,last=m===end,lap=m>end&&m<=end+3,lap2=m>end+3;
    var c=last?'#26dcf2':early?'#ffb21e':inP?'#3dff8f':lap?'#ff8a3d':lap2?'#ff4545':'#1b2430';
    g+='<rect x="'+(10+m*W+1)+'" y="40" width="'+(W-2)+'" height="70" rx="3" fill="'+c+'" opacity="'+(m<st?.3:.85)+'"/>';
    if((BASE+m)%12===0)g+='<text x="'+(10+m*W+2)+'" y="134" font-size="18" class="d">'+Math.floor((BASE+m)/12)+'</text>';
  }
  g+='<path d="M'+(10+now*W+W/2)+' 26V118" stroke="#fff" stroke-width="4"/><text x="'+(10+now*W+W/2)+'" y="20" text-anchor="middle" font-size="16" class="w">now</text>';
  var L=[['#3dff8f','period'],['#ffb21e','early window'],['#26dcf2','last month'],['#ff8a3d','lapsed ≤ 3 mo'],['#ff4545','lapsed > 3 mo']];
  L.forEach(function(l,i){g+='<rect x="'+(10+i*215)+'" y="160" width="20" height="20" rx="4" fill="'+l[0]+'"/><text x="'+(38+i*215)+'" y="177" font-size="17">'+l[1]+'</text>';});
  q('svg').innerHTML=g;
  var v=q('vd'),b=q('do');b.disabled=now>end||now<st;
  if(r.state==='before'){v.className='vd';v.textContent='Before the current period';}
  else if(r.state==='valid'){v.className='vd ok';v.textContent='Privileges valid through '+mn(end)+' (end of the month)';}
  else if(r.state==='early'){v.className='vd wn';v.textContent='Valid through '+mn(end)+'. A (b) item now rolls the period forward from '+mn(end);}
  else if(r.state==='refresher'){v.className='vd no';v.textContent='Lapsed '+r.lapsed+' mo: application + refresher course, 61.199(a)(1)';}
  else {v.className='vd no';v.textContent='Lapsed '+r.lapsed+' mo: application + CFI practical test, 61.199(a)(2)';}
}
q('now').addEventListener('input',up);
q('do').addEventListener('click',function(e){e.stopPropagation();st=window.PQ.cfiDo(st,+q('now').value);up();});
q('rs').addEventListener('click',function(e){e.stopPropagation();st=0;q('now').value=10;up();});
up();
})();
