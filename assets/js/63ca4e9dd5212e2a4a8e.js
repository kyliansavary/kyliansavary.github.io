{
const D=JSON.parse(document.getElementById('data').textContent);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
/* CFII cards sit under their Area of Operation (FAA-S-8081-9E titles) */
const AREA={II:'Technical Subject Areas',III:'Preflight Preparation',IV:'Preflight Lesson on a Maneuver to be Performed in Flight',V:'Air Traffic Control Clearances and Procedures',VI:'Flight by Reference to Instruments',VII:'Navigation Aids',VIII:'Instrument Approach Procedures',IX:'Emergency Operations',X:'Postflight Procedures'};
const codes=x=>x.g==='cfii'&&x.c?['CFII.'+x.c,...(x.m||[]).filter(c=>c!=='CFII.'+x.c)]:(x.m||[]);
function draw(q){
  q=q.trim().toLowerCase();let shown=0;
  document.querySelectorAll('.grid[data-g]').forEach(g=>{
    let area0=null;const items=D.filter(x=>x.g===g.dataset.g).map(x=>{
      const inT=!q||x.t.toLowerCase().includes(q)||codes(x).some(c=>c.toLowerCase().includes(q))||(x.g==='cfii'&&x.c&&(AREA[x.c.split('.')[0]]||'').toLowerCase().includes(q));
      const hits=q?x.k.filter(k=>k.toLowerCase().includes(q)).slice(0,4):[];
      if(!inT&&!hits.length) return '';
      shown++;
      const hl=s=>{const i=s.toLowerCase().indexOf(q);return i<0||!q?esc(s):esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))};
      const man=x.g==='man',cf=x.g==='cfii';const mt=man||(!x.c&&(x.m||[]).length);
      const code=x.c?x.c.split('.').pop():'WX';
      const area=x.c?'Area '+x.c.split('.')[0]+', Task '+code:'Weather';
      const badge=cf?(x.c||'IR'):mt?x.m[0].split('.').slice(-2).join('.'):(x.c||'WX');
      const line=cf||mt?codes(x).join(' · '):(['foi','cfi','pre'].includes(x.g)?'CFI · '+area:'General');
      const href=esc(x.d||(man?'maneuvers':'lessons'))+'/'+esc(x.s)+'/index.html';
      let head='';if(cf){const a=x.c?x.c.split('.')[0]:'IR';if(a!==area0){area0=a;head=`<h3 class="area"><b>${a}</b>${esc(AREA[a]||'Instrument Rating: Aircraft Systems')}</h3>`}}
      return head+`<a class="card ${x.g}" href="${href}"><span class="code">${esc(badge)}</span><span><h3>${hl(x.t)}</h3><p>${esc(line)} · ${x.n} ${mt||cf?'slides':'topics'}</p>${hits.length?'<ul class="hits">'+hits.map(h=>'<li>'+hl(h)+'</li>').join('')+'</ul>':''}</span></a>`;
    }).join('');
    g.innerHTML=items; g.closest('section').style.display=items?'':'none';
  });
  document.getElementById('none').style.display=shown?'none':'block';
}
const q=document.getElementById('q');
q.addEventListener('input',()=>draw(q.value));
/* a link to a section that the search has hidden clears the search first */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),t=a&&document.getElementById(a.hash.slice(1));if(t&&t.style.display==='none'){q.value='';draw('')}});
draw(q.value);
}