/* Teach view, flight lessons (maneuvers and Airworthiness): what a block of text is. Used by teach.js; styles in teach.css and teach-flight.css. */
window.__teachFamily = {
  size: 'var',
  units: '.lead,ul.b>li,ol.b>li,.proc>div,.card,.call,.el,.er,.stats,.q,table tr:has(td)',
  heads: '.lead',
  skip: el => el.matches('.title,.section')
};
