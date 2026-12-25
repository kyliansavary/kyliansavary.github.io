/* Principles of Flight: two teaching interactives. Loaded after ../../maneuvers/_deck/deck.js. No outside requests.
   <div class="liftx"></div>   lift equation explorer: airspeed (KCAS, sea level) → C_L and an illustrative AOA (W 2,550 lb, S 170 ft² from POH wing loading, C_Lmax ≈ 1.41 from the POH stall speed)
   <div class="bankx"></div>   bank explorer: n = 1/cos(bank), stall 50 KIAS × √n, +3.8 G limit (POH §2.19)
*/
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
function each(l,f){for(var i=0;i<l.length;i++)f(l[i],i);}
function guard(el){el.addEventListener('keydown',function(e){e.stopPropagation();});}
function fmt(n,d){return n.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});}

/* ---------- lift equation explorer ---------- */
(function(){
  var W=2550,S=170,RHO=0.002377,K=1.688,CLMAX=1.415,SLOPE=(1.41-0.08)/16;
  each(document.querySelectorAll('.liftx'),function(el){
    el.innerHTML='<div class="lx">'+
      '<div class="col" style="gap:16px">'+
        '<div class="lbl2"><span>Airspeed (KCAS, sea level)</span><b class="sv">100 kt</b></div>'+
        '<input type="range" min="45" max="130" step="1" value="100" aria-label="Airspeed in knots">'+
        '<div class="card cy math"></div>'+
        '<div class="ro"><div class="card"><small>C<sub>L</sub> NEEDED</small><b class="clv"></b></div><div class="card"><small>AOA (ILLUSTRATIVE)</small><b class="aov"></b></div></div>'+
        '<div><div class="gauge" style="--ok:'+(0.7/1.9*100)+'%;--near:'+(1.1/1.9*100)+'%;--max:'+(CLMAX/1.9*100)+'%"><i></i><s style="left:'+(CLMAX/1.9*100)+'%"></s></div><div class="lbl2" style="margin-top:6px;position:relative"><span>C<sub>L</sub> 0</span><span style="position:absolute;left:'+(CLMAX/1.9*100)+'%;transform:translateX(-50%);white-space:nowrap">C<sub>Lmax</sub> ≈ 1.41</span></div></div>'+
        '<p class="msg"></p>'+
      '</div>'+
      '<div class="svgw"><svg viewBox="0 0 760 620" class="dg" role="img" aria-label="Wing at the angle of attack needed for the chosen airspeed">'+
        '<path d="M40 330 L740 330" class="gl"/><text x="48" y="312" class="sm td mo">FLIGHT PATH (LEVEL) →</text>'+
        '<g class="rw"></g><g class="wing"></g><g class="lift"></g>'+
        '<text x="380" y="600" text-anchor="middle" class="sm td">lift must equal 2,550 lb at every speed</text>'+
      '</svg></div></div>';
    var r=el.querySelector('input'),sv=el.querySelector('.sv'),m=el.querySelector('.math'),clv=el.querySelector('.clv'),aov=el.querySelector('.aov'),
        gi=el.querySelector('.gauge i'),msg=el.querySelector('.msg'),wing=el.querySelector('.wing'),lift=el.querySelector('.lift'),rw=el.querySelector('.rw');
    var rwh='';for(var i=0;i<4;i++){var y=200+i*80;rwh+='<path class="v vs th" d="M740 '+y+' L640 '+y+'"/>';}
    rw.innerHTML=rwh+'<text x="600" y="190" class="sm ts" text-anchor="end">relative wind</text>';
    guard(r);
    function up(){
      var V=+r.value,f=V*K,f2=f*f,q=0.5*RHO*f2,qS=q*S,cl=W/qS,st=cl>CLMAX,aoa=(cl-0.08)/SLOPE;
      sv.textContent=V+' kt';
      m.innerHTML='V = '+V+' × 1.688 = '+fmt(f,1)+' ft/s<br>½ρV² = 0.0011885 × '+fmt(f2)+' = '+fmt(q,2)+'<br>× S 170 = '+fmt(qS)+' lb<br><b style="color:#fff">C<sub>L</sub> = 2,550 ÷ '+fmt(qS)+' = '+fmt(cl,2)+'</b>';
      clv.textContent=fmt(cl,2);clv.style.color=st?'#ff5a5a':'#fff';
      aov.textContent=st?'past 16°':'≈ '+fmt(aoa)+'°';aov.style.color=st?'#ff5a5a':'#fff';
      gi.style.clipPath='inset(0 '+(100-Math.min(100,cl/1.9*100))+'% 0 0)';
      msg.textContent=st?'The wing cannot reach this C_L: it is past the critical AOA. Stall. Reduce AOA and accept the lower lift, or add speed.'.replace('C_L','CL'):
        cl>1.1?'Slow: the wing is working at a high AOA, close to critical.':cl>0.7?'Moderate AOA: the wing is working harder than at cruise speed.':'Fast: a small AOA is enough.';
      var a=st?18:aoa;
      wing.innerHTML='<g transform="translate(470 330) rotate('+(-a)+') scale(.9)"><path d="M-470 0 L130 0" stroke="#fff" stroke-width="2.5" stroke-dasharray="12 9"/><use href="#pAF" class="af"'+(st?' style="stroke:#ff5a5a"':'')+'/></g>';
      var L=st?95:170,x=380;
      lift.innerHTML='<path class="v '+(st?'vr':'vc')+'" d="M'+x+' 320 L'+x+' '+(320-L)+'"/><text x="'+(x+18)+'" y="'+(330-L)+'" class="'+(st?'tr':'tc')+'">'+(st?'lift collapses':'LIFT = 2,550 lb')+'</text>';
    }
    r.addEventListener('input',up);up();
  });
})();

/* ---------- bank and load factor explorer ---------- */
(function(){
  var VS=50,LIM=3.8;
  each(document.querySelectorAll('.bankx'),function(el){
    el.innerHTML='<div class="lx">'+
      '<div class="col" style="gap:16px">'+
        '<div class="lbl2"><span>Bank angle</span><b class="bv">30°</b></div>'+
        '<input type="range" min="0" max="80" step="1" value="30" aria-label="Bank angle in degrees">'+
        '<div class="ro"><div class="card"><small>LOAD FACTOR</small><b class="nv2"></b></div><div class="card"><small>STALL (CLEAN)</small><b class="vsv"></b></div></div>'+
        '<div class="card am math"></div>'+
        '<div><div class="gauge" style="--ok:'+(1/6*100)+'%;--near:'+(2/6*100)+'%;--max:'+(LIM/6*100)+'%"><i></i><s style="left:'+(LIM/6*100)+'%"></s></div><div class="lbl2" style="margin-top:6px;position:relative"><span style="position:relative;left:'+(1/6*100)+'%;transform:translateX(-50%)">1 G</span><span style="position:absolute;left:'+(LIM/6*100)+'%;transform:translateX(-50%);white-space:nowrap">+3.8 G limit</span></div></div>'+
        '<p class="msg"></p>'+
      '</div>'+
      '<div class="svgw"><svg viewBox="0 0 760 620" class="dg" role="img" aria-label="Rear view of the airplane banked, with total lift, vertical and horizontal components, and weight">'+
        '<text x="20" y="34" class="sm td mo">VIEW FROM BEHIND</text><g class="gb"></g>'+
      '</svg></div></div>';
    var r=el.querySelector('input'),bv=el.querySelector('.bv'),nv=el.querySelector('.nv2'),vsv=el.querySelector('.vsv'),m=el.querySelector('.math'),
        gi=el.querySelector('.gauge i'),msg=el.querySelector('.msg'),g=el.querySelector('.gb');
    guard(r);
    function up(){
      var b=+r.value,rad=b*Math.PI/180,c=Math.cos(rad),n=1/c,sq=Math.sqrt(n),vs=VS*sq;
      bv.textContent=b+'°';nv.textContent=n.toFixed(2)+' G';vsv.textContent=Math.round(vs)+' KIAS';
      nv.style.color=n>LIM?'#ff5a5a':n>=1.9995?'#ffb21e':'#fff';
      m.innerHTML='n = 1 ÷ cos '+b+'° = 1 ÷ '+c.toFixed(3)+' = '+n.toFixed(2)+'<br>√n = '+sq.toFixed(3)+'<br>stall ≈ 50 × '+sq.toFixed(3)+' = '+vs.toFixed(1)+' KIAS';
      gi.style.clipPath='inset(0 '+(100-Math.min(100,n/6*100))+'% 0 0)';
      msg.textContent=n>LIM?'Past the +3.8 G limit load factor: structural damage possible.':n>=1.9995?'2 G or more: stall speed is at least 41 percent higher than wings level.':b>30?'Steeper than 30°: the AFH advises against this at low altitude.':'Shallow to medium bank: small change in load.';
      var cx=380,cy=420,k=110,L=Math.min(n,3.2)*k,ux=Math.sin(rad),uy=-Math.cos(rad);
      var ex=cx+ux*L,ey=cy+uy*L,vt=cy-k;
      g.innerHTML='<path d="M'+cx+' '+vt+' L'+ex.toFixed(1)+' '+vt+' L'+ex.toFixed(1)+' '+cy+'" class="gl"/>'+
        '<use href="#pRear" transform="translate('+cx+' '+cy+') rotate('+b+') scale(1.4)" color="#fff"/>'+
        '<path class="v vc" d="M'+cx+' '+cy+' L'+ex.toFixed(1)+' '+ey.toFixed(1)+'"/>'+
        '<path class="v vc th dsh" d="M'+cx+' '+cy+' L'+cx+' '+(vt+8)+'"/>'+
        (b>3?'<path class="v vc th dsh" d="M'+cx+' '+cy+' L'+(ex-6).toFixed(1)+' '+cy+'"/>':'')+
        '<path class="v va" d="M'+cx+' '+(cy+20)+' L'+cx+' '+(cy+k+20)+'"/>'+
        '<text x="20" y="70" class="sm tc">dashed: vertical part = weight; horizontal part turns you</text>'+
        '<text x="'+(cx-14)+'" y="'+(cy+k+20)+'" text-anchor="end" class="sm ta">WEIGHT</text>'+
        '<text x="740" y="34" text-anchor="end" class="tc">'+(n>3.2?'total lift (off scale)':'total lift = n × weight')+'</text>';
    }
    r.addEventListener('input',up);up();
  });
})();
})();
