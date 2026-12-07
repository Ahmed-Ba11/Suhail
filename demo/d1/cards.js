/* D1 A06: the list card ('feature' variant) becomes cards-v2 ListCard model A; uses the place-page helpers (window.__dp) */
{
let uid=0;const prevCard=placeCard;
placeCard=function(k,v,o){if(v!=='feature'||!window.__dp)return prevCard(k,v,o);
  const P=AGP[k],E=X[k],d=__dp.model(k),id='more-'+k+'-'+(++uid),one=P.type.split(' · ')[0];
  const extra=(d.about?'<p class="ab2">'+esc(d.about)+'</p>':'')+(d.items.length?'<p class="its"><b>'+__dp.itemsLabel(d)+':</b> '+esc(d.items.join('، '))+'</p>':'')+(d.fit.length>1?'<p class="its"><b>يناسب:</b> '+esc(d.fit.slice(1).map(__fit).join('، '))+'</p>':'');
  return '<article class="lca" data-id="'+k+'"><button type="button" class="lca-hit" tabindex="-1" aria-hidden="true" data-place="'+k+'"></button>'+
    '<div class="media"><img src="img/'+P.img+'.jpg" alt="" loading="lazy" decoding="async"></div>'+
    '<div class="bd"><h3>'+esc(P.n)+'</h3><p class="sub">'+esc(one)+(E.d?' · '+esc(E.d):'')+(d.fit[0]?' · يناسب '+esc(__fit(d.fit[0])):'')+'</p>'+__dp.facts(d)+
    (extra?'<div class="more" id="'+id+'" aria-hidden="true"><div>'+extra+'</div></div>':'')+
    '<div class="cacts">'+(extra?'<button type="button" class="xa" aria-expanded="false" aria-controls="'+id+'" data-lcx>عرض المزيد'+icon('down','s16')+'</button>':'<span></span>')+
    '<button type="button" data-place="'+k+'" aria-label="التفاصيل، '+esc(P.n)+'">التفاصيل'+icon('back','s16')+'</button></div></div></article>';};
document.addEventListener('click',e=>{const b=e.target.closest('[data-lcx]');if(!b)return;e.stopPropagation();
  const c=b.closest('.lca'),on=!c.classList.contains('x');c.classList.toggle('x',on);b.setAttribute('aria-expanded',on);
  c.querySelector('.more').setAttribute('aria-hidden',!on);b.firstChild.textContent=on?'عرض أقل':'عرض المزيد';},true);
}
