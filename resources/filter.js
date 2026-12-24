/* Resources page: document filter. External file because the site CSP (script-src 'self') blocks inline scripts. */
(function(){
  var q=document.getElementById('q'),count=document.getElementById('count'),none=document.getElementById('none');
  var rows=[].slice.call(document.querySelectorAll('tbody tr'));
  var tables=[].slice.call(document.querySelectorAll('table'));
  var sections=[].slice.call(document.querySelectorAll('main section'));
  var notes=[].slice.call(document.querySelectorAll('section > p.note'));
  rows.forEach(function(r){r._t=r.textContent.toLowerCase().replace(/\s+/g,' ');});
  function run(){
    var words=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean),shown=0;
    rows.forEach(function(r){
      var ok=words.every(function(w){return r._t.indexOf(w)>-1;});
      r.classList.toggle('hide',!ok); if(ok)shown++;
    });
    tables.forEach(function(t){
      var vis=t.querySelectorAll('tbody tr:not(.hide)').length>0;
      t.classList.toggle('hide',!vis);
      var h=t.previousElementSibling; if(h&&h.tagName==='H3')h.classList.toggle('hide',!vis);
    });
    var histHit=0;
    notes.forEach(function(n){
      var t=n.textContent.toLowerCase(),hit=words.length>0&&n.classList.contains('hist')&&words.every(function(w){return t.indexOf(w)>-1;});
      if(hit)histHit++;
      n.classList.toggle('hide',words.length>0&&!hit);
    });
    sections.forEach(function(s){s.classList.toggle('hide',!s.querySelector('table:not(.hide)')&&!s.querySelector('p.hist:not(.hide)'));});
    none.style.display=(shown||histHit)?'none':'block';
    count.textContent=words.length?('Showing '+shown+' of '+rows.length+' documents'):(rows.length+' documents');
  }
  q.addEventListener('input',run);
  run();
})();
