/* Performance and Limitations: density altitude calculator, weight and balance calculator.
   Each feature is wrapped in its own scope so nothing collides with the deck engine. */
(function(){
'use strict';

function fmt(n,d){return Number(n).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});}
function stop(el){el.addEventListener('keydown',function(e){e.stopPropagation();});}

/* ---------- density altitude calculator ---------- */
(function(){
  var root=document.getElementById('dacalc');if(!root)return;
  root.innerHTML='<div class="calc">'+
   '<div class="ctrls">'+
    '<div class="ctl"><button class="btn" data-p="30,29.82,33">30 ft · 33°C</button><button class="btn" data-p="5515,29.72,40">5,515 ft · 40°C</button><button class="btn" data-p="9934,29.68,36">9,934 ft · 36°C</button></div>'+
    '<div class="fld"><label>Field elevation <b class="ve"></b></label><input type="range" min="0" max="10000" step="5" class="ie" aria-label="Field elevation in feet"></div>'+
    '<div class="fld"><label>Altimeter setting <b class="va"></b></label><input type="range" min="28.80" max="30.80" step="0.01" class="ia" aria-label="Altimeter setting in inches of mercury"></div>'+
    '<div class="fld"><label>OAT <b class="vt"></b></label><input type="range" min="-20" max="45" step="1" class="it" aria-label="Outside air temperature in degrees Celsius"></div>'+
    '<p class="figcap">Presets are example conditions. PA = elevation + 1,000 × (29.92 − altimeter). Density altitude calculated from the standard atmosphere (PHAK Fig. 4-3), dry air; humidity raises it further.</p>'+
   '</div>'+
   '<div class="out">'+
    '<div class="tiles"><div class="tile"><small>Pressure altitude</small><b class="opa"></b></div><div class="tile"><small>ISA · deviation</small><b class="oisa"></b></div><div class="tile"><small>Air density</small><b class="osig"></b></div></div>'+
    '<div class="tiles" style="grid-template-columns:1fr"><div class="tile"><small>Density altitude, standard atmosphere (calculated)</small><b class="ode" style="color:var(--gn)"></b></div></div>'+
    '<div class="flags" style="display:flex;flex-direction:column;gap:8px"></div>'+
   '</div></div>';
  var q=function(c){return root.querySelector(c)};
  var ie=q('.ie'),ia=q('.ia'),it=q('.it');[ie,ia,it].forEach(stop);
  function exact(pa,oat){var T0=288.15,L=0.0065,g=9.80665,R=287.053;var p=101325*Math.pow(1-L*pa*0.3048/T0,g/(R*L));var rho=p/(R*(oat+273.15));var s=rho/1.225;return {da:(T0/L)*(1-Math.pow(s,1/(g/(R*L)-1)))/0.3048,s:s};}
  function flag(name,ok,why){return '<div class="flag '+(ok?'ok':'no')+'">'+(ok?'Inside ':'Off chart: ')+name+(ok?'':' · '+why)+'</div>';}
  function up(){
    var e=+ie.value,a=+ia.value,T=+it.value;
    q('.ve').textContent=fmt(e)+' ft';q('.va').textContent=a.toFixed(2)+' inHg';q('.vt').textContent=T+' °C';
    var pa=e+1000*(29.92-a),isa=15-2*pa/1000,dev=T-isa,x=exact(pa,T);
    q('.opa').textContent=fmt(pa)+' ft';q('.oisa').textContent=isa.toFixed(1)+' · '+(dev>=0?'+':'')+dev.toFixed(1);
    q('.osig').textContent=Math.round(x.s*100)+' %';q('.ode').textContent='≈ '+fmt(Math.round(x.da/100)*100)+' ft';
    var lo=dev>=-15,f='';
    function rng(maxpa,hi){var r=[];if(pa>maxpa)r.push('PA above '+fmt(maxpa)+' ft');if(dev>hi)r.push('hotter than ISA+'+hi+'°C ('+(isa+hi).toFixed(1)+'°C here)');if(!lo)r.push('colder than ISA−15°C');return r;}
    var c=[['Takeoff, Figs. 5-7 and 5-11',8000,35],['Climb, Fig. 5-15',13000,35],['Landing over 50 ft, Fig. 5-41',7000,35],['Landing roll, Fig. 5-43',7000,30]];
    c.forEach(function(k){var r=rng(k[1],k[2]);f+=flag(k[0],!r.length,r.join(', '));});
    f+=x.da>14085?'<div class="flag no">Density altitude above the 14,085-ft service ceiling (Fig. 5-15, 2,550 lb)</div>':'';
    q('.flags').innerHTML=f;
  }
  function set(p){var v=p.split(',');ie.value=v[0];ia.value=v[1];it.value=v[2];up();}
  [].slice.call(root.querySelectorAll('[data-p]')).forEach(function(b){b.addEventListener('click',function(){set(b.getAttribute('data-p'));});});
  [ie,ia,it].forEach(function(i){i.addEventListener('input',up);});
  set('30,29.82,33');
})();

/* ---------- weight and balance calculator: sample airplane basic empty weight, POH stations only ---------- */
(function(){
  var root=document.getElementById('wbcalc');if(!root)return;
  var BEW=1626.2,BARM=87.33,FR=80.5,RR=118.1,FU=95.0;
  var NS='http://www.w3.org/2000/svg';
  root.innerHTML='<div class="calc">'+
   '<div class="ctrls">'+
    '<div class="fld"><label>Pilot (front, 80.5) <b class="v1"></b></label><input type="range" min="90" max="300" step="5" value="200" class="i1" aria-label="Pilot weight"></div>'+
    '<div class="fld"><label>Front passenger (80.5) <b class="v2"></b></label><input type="range" min="0" max="300" step="5" value="170" class="i2" aria-label="Front passenger weight"></div>'+
    '<div class="fld"><label>Rear seat (118.1) <b class="v3"></b></label><input type="range" min="0" max="300" step="5" value="160" class="i3" aria-label="Rear seat weight"></div>'+
    '<div class="fld"><label>Fuel (95.0) <b class="v4"></b></label><input type="range" min="0" max="48" step="1" value="48" class="i4" aria-label="Fuel in gallons"></div>'+
    '<div class="fld"><label>Fuel burned <b class="v5"></b></label><input type="range" min="0" max="40" step="1" value="12" class="i5" aria-label="Fuel burned in gallons"></div>'+
    '<p class="figcap">Sample airplane: basic empty weight 1,626.2 lb at 87.33 in (for a real flight, use the current W&amp;B record of the airplane you fly). 8 lb start, taxi and run-up at 95.0 (POH Fig. 6-9).</p>'+
   '</div>'+
   '<div class="out" style="flex-direction:row;gap:20px">'+
    '<div style="flex:1;min-width:0"><table class="tb sm"><tr><th>Phase</th><th>lb</th><th>CG in</th><th>fwd · aft</th><th></th></tr><tbody class="rows"></tbody></table><div class="msg" style="margin-top:12px;font-size:19px"></div></div>'+
    '<div style="flex:1;min-width:0;position:relative"><svg viewBox="0 0 520 560" class="dg wbsvg" style="width:100%;height:100%"></svg></div>'+
   '</div></div>';
  var q=function(c){return root.querySelector(c)};
  var ins=[q('.i1'),q('.i2'),q('.i3'),q('.i4'),q('.i5')];ins.forEach(stop);
  var svg=q('.wbsvg');
  var X=function(cg){return 60+(cg-80)*30},Y=function(w){return 500-(w-1500)*0.4};
  var g='<rect x="'+X(80)+'" y="'+Y(2650)+'" width="'+(X(95)-X(80))+'" height="'+(Y(1500)-Y(2650))+'" fill="#070b11" stroke="#2a3646"/>';
  for(var c=80;c<=95;c+=2)g+='<line x1="'+X(c)+'" y1="'+Y(2650)+'" x2="'+X(c)+'" y2="'+Y(1500)+'" stroke="#18212c"/><text x="'+X(c)+'" y="'+(Y(1500)+22)+'" font-size="14" fill="#8d9aab" text-anchor="middle">'+c+'</text>';
  for(var w=1500;w<=2650;w+=250)g+='<line x1="'+X(80)+'" y1="'+Y(w)+'" x2="'+X(95)+'" y2="'+Y(w)+'" stroke="#18212c"/><text x="'+(X(80)-6)+'" y="'+(Y(w)+5)+'" font-size="14" fill="#8d9aab" text-anchor="end">'+fmt(w)+'</text>';
  g+='<path d="M'+X(82)+' '+Y(1500)+' L'+X(82)+' '+Y(2050)+' L'+X(88.6)+' '+Y(2550)+' L'+X(93)+' '+Y(2550)+' L'+X(93)+' '+Y(1500)+'" fill="#3dff8f14" stroke="#3dff8f" stroke-width="3"/>';
  g+='<line x1="'+X(80)+'" y1="'+Y(2558)+'" x2="'+X(95)+'" y2="'+Y(2558)+'" stroke="#ffb21e" stroke-dasharray="5 5"/><text x="'+(X(95)-4)+'" y="'+(Y(2558)-6)+'" font-size="13" fill="#ffb21e" text-anchor="end">ramp 2,558</text>';
  g+='<text x="'+X(87.5)+'" y="'+(Y(1500)+46)+'" font-size="14" fill="#8d9aab" text-anchor="middle">CG, inches aft of datum</text><g class="pts"></g>';
  svg.innerHTML=g;
  function fwd(w){return w<=2050?82.0:82.0+(w-2050)*6.6/500;}
  function up(){
    var p=+ins[0].value,f=+ins[1].value,r=+ins[2].value,gal=+ins[3].value,burn=Math.min(+ins[4].value,Math.max(gal-1.4,0));
    q('.v1').textContent=p+' lb';q('.v2').textContent=f+' lb';q('.v3').textContent=r+' lb';q('.v4').textContent=gal+' gal';q('.v5').textContent=burn+' gal';
    var w=BEW+p+f+r+gal*6,m=BEW*BARM+(p+f)*FR+r*RR+gal*6*FU;
    var ph=[['Ramp',w,m,2558],['Takeoff',w-8,m-8*FU,2550],['Landing',w-8-burn*6,m-8*FU-burn*6*FU,2550]];
    var rows='',pts='',bad=[],cols=['#fff','#3dff8f','#ff4fd8'];
    ph.forEach(function(k,i){var cg=k[2]/k[1],fl=fwd(k[1]),ok=k[1]<=k[3]&&cg>=fl&&cg<=93.0;
      if(!ok)bad.push(k[0]+(k[1]>k[3]?' over '+fmt(k[3])+' lb':cg<fl?' ahead of the forward limit':' behind the aft limit'));
      rows+='<tr><td>'+k[0]+'</td><td class="v">'+fmt(k[1],1)+'</td><td class="v">'+cg.toFixed(2)+'</td><td>'+fl.toFixed(1)+' · 93.0</td><td style="color:'+(ok?'var(--gn)':'var(--rd)')+'">'+(ok?'OK':'OUT')+'</td></tr>';
      pts+='<circle cx="'+X(Math.max(80,Math.min(95,cg)))+'" cy="'+Y(Math.max(1500,Math.min(2650,k[1])))+'" r="8" fill="'+(ok?cols[i]:'#ff4545')+'" stroke="#000" stroke-width="2"/>';});
    q('.rows').innerHTML=rows;svg.querySelector('.pts').innerHTML=pts;
    q('.msg').innerHTML=bad.length?'<span style="color:var(--rd)">Not legal: '+bad.join('; ')+'. Shift, add or remove weight, then re-run.</span>':'<span style="color:var(--gn)">Legal in all three phases: weight and CG.</span>';
  }
  ins.forEach(function(i){i.addEventListener('input',up);});up();
})();
})();
