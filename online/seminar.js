'use strict';
(() => {
  // All price boundaries are explicitly defined in Japan Standard Time.
  const phases = [
    {id:'first', end:Date.parse('2026-12-13T00:00:00+09:00'), offer:'12/12まで 超早割3,000円'},
    {id:'second', end:Date.parse('2026-12-18T00:00:00+09:00'), offer:'12/17まで 早割3,500円'},
    {id:'regular', end:Date.parse('2026-12-18T21:00:00+09:00'), offer:'当日価格5,000円｜12/18 21:00まで'}
  ];
  const futureLabels = ['受付前','12/13から','12/18当日'];
  function phaseIndex(now) { const i=phases.findIndex(p=>now<p.end); return i<0 ? phases.length : i; }
  function render() {
    const active=phaseIndex(Date.now());
    document.querySelectorAll('[data-current-offer]').forEach(el=>{ el.textContent=active<phases.length?phases[active].offer:'本講座の受付は終了しました'; });
    document.querySelectorAll('[data-stage]').forEach((el,i)=>{
      el.classList.toggle('is-current',i===active);
      el.classList.toggle('is-past',i<active);
      const badge=el.querySelector('[data-stage-badge]');
      if(badge)badge.textContent=i<active?'受付終了':i===active?'受付中':futureLabels[i];
    });
    document.querySelectorAll('[data-application]').forEach(el=>{
      if(active===phases.length){
        el.removeAttribute('href');el.setAttribute('aria-disabled','true');el.setAttribute('tabindex','-1');el.textContent='受付は終了しました';
      }
    });
    if(active===phases.length){
      const note=document.getElementById('registration');
      if(note)note.textContent='本講座の参加受付は終了しました。';
    }
  }
  render();
  setInterval(render,30000);
})();
