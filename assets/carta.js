/* Carta de Letty's: lee ../menu.json y arma el menú en formato carta.
   Lo usan /opcion-a/ y /opcion-b/; cada página trae su propio diseño (CSS). */
(function(){
const T={
 es:{reserve:'Reservar mesa',call:'Llamar',fav:'Favorito de la casa',food:'Comida',weekend:'Fin de semana',bar:'La Barra',
  kicker:'Humble, Texas',h1:'La Carta',sub:'Recetas de familia, brunch de fin de semana y cócteles con alma.',
  add:'Agrega',size:'Para',confirm:'CONFIRMAR',visit:'Visítanos',cta_a:'Reserva tu mesa',cta_b:'hoy',
  note:'Precios sujetos a cambio. Avísanos de cualquier alergia antes de ordenar.',directions:'Cómo llegar',menu:'Menú',specials:'Especiales',jobs:'Trabaja con nosotros'},
 en:{reserve:'Reserve a table',call:'Call',fav:'House favorite',food:'Food',weekend:'Weekends',bar:'The Bar',
  kicker:'Humble, Texas',h1:'The Menu',sub:'Family recipes, weekend brunch, and cocktails with alma.',
  add:'Add',size:'For',confirm:'CONFIRM',visit:'Visit us',cta_a:'Reserve your table',cta_b:'today',
  note:'Prices subject to change. Please tell us about any allergies before ordering.',directions:'Directions',menu:'Menu',specials:'Specials',jobs:'Join our team'}
};
const GROUPS=[
 {id:'comida',k:'food',cats:['entradas','sopas','mar','tacos','fuertes','enchiladas','especialidades','sides']},
 {id:'finde',k:'weekend',cats:['finde']},
 {id:'bar',k:'bar',cats:['barra','bebidas']}
];
const REEL=['trompo','aguachile-ribeye','botanero','ceviche-clasico','chicharron-carnudo','oaxaca','aguachile-camaron','chilaquiles','tacos-ensenada','pulpo','enmoladas','hamburguesa'];
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=p=>p===undefined||p===null||p===''?'':typeof p==='number'?(Number.isInteger(p)?p:p.toFixed(2)):String(p);
const review=new URLSearchParams(location.search).has('revisar');
let L=(()=>{try{return localStorage.getItem('lettys-lang')||((navigator.language||'').startsWith('es')?'es':'en')}catch(e){return 'es'}})();
let M=null;
const nm=i=>L==='es'&&i.es_name?i.es_name:i.name;

function render(){
 const t=T[L];document.documentElement.lang=L;
 document.querySelectorAll('[data-t]').forEach(e=>{if(t[e.dataset.t])e.textContent=t[e.dataset.t]});
 document.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l===L));
 if(!M)return;
 const cats=id=>M.categories.find(c=>c.id===id);
 $('#groups').innerHTML=GROUPS.map(g=>`<a href="#g-${g.id}">${t[g.k]}</a>`).join('');
 $('#subnav').innerHTML=GROUPS.flatMap(g=>g.cats).map(id=>`<a href="#${id}">${esc(cats(id)[L])}</a>`).join('');
 $('#carta').innerHTML=GROUPS.map(g=>`<div class="group" id="g-${g.id}"><p class="group-t">${t[g.k]}</p><div class="cols">${g.cats.map(id=>section(cats(id))).join('')}</div></div>`).join('');
 $('#reel .track').innerHTML=(x=>x+x.replace(/<a /g,'<a aria-hidden="true" tabindex="-1" '))(REEL.map(id=>{
   const r=find(id);if(!r||!r.i.img)return '';
   return `<a data-img="${r.i.id}"><img src="../img/menu/${r.i.img}" alt="" loading="lazy"><span class="lab"><small>${esc(r.c[L])}</small><b>${esc(nm(r.i))}</b></span></a>`}).join(''));
 $('#hours').innerHTML=M.hours[L].map(h=>`<li>${esc(h)}</li>`).join('');
 $('#addr').textContent=M.address+' · '+M.phone;
 reveal();
}
function find(id){for(const c of M.categories)for(const i of c.items)if(i.id===id)return{c,i};return null}
function section(c){
 const o=L==='es'?'en':'es';
 const feat=c.items.find(i=>i.img&&(i.tags||[]).includes('fav'))||c.items.find(i=>i.img)||null;
 const cover=c.cover?'../img/menu/'+c.cover:(feat?'../img/menu/'+feat.img:'');
 return `<section class="sec" id="${c.id}">
  ${cover?`<div class="band" style="background-image:url('${cover}')"><div class="band-t"><h2>${esc(c[L])}</h2><em>${esc(c[o])}</em></div></div>`:''}
  <header class="sec-h"><h2>${esc(c[L])} <em>${esc(c[o])}</em></h2>${c.note?`<p class="note">${esc(c.note[L])}</p>`:''}</header>
  ${c.note?`<p class="note band-note">${esc(c.note[L])}</p>`:''}
  ${feat?`<figure class="feat" data-img="${feat.id}"><img src="../img/menu/${feat.img}" alt="${esc(nm(feat))}" loading="lazy"><figcaption><span class="badge">${T[L].fav}</span><span>${esc(nm(feat))}</span></figcaption></figure>`:''}
  <ul class="items">${c.items.map(row).join('')}</ul></section>`;
}
function row(i){
 const add=(i.add||[]).map(a=>`${esc(a[L])} +$${money(a.price)}`).join(' · ');
 const sizes=i.sizes?`<table class="sizes"><tr><th></th><th>1</th><th>2</th><th>4</th></tr>${i.sizes.map(s=>`<tr><td>${esc(s[L])}</td>${s.p.map(p=>`<td>${p}</td>`).join('')}</tr>`).join('')}</table>`:'';
 const flag=review&&i.confirm?`<span class="flag">${T[L].confirm}</span>`:'';
 return `<li class="it${i.img?' has-img':''}"${i.img?` data-img="${i.id}"`:''}>
  ${i.img?`<img class="th" src="../img/menu/${i.img}" alt="" loading="lazy">`:''}
  <div class="it-b"><div class="it-top"><h3>${esc(nm(i))}${flag}</h3><span class="dots"></span><span class="pr">${money(i.price)}</span></div>
  ${i[L]?`<p>${esc(i[L])}</p>`:''}${add?`<p class="add">${T[L].add}: ${add}</p>`:''}${sizes}</div></li>`;
}
/* foto grande al tocar */
function lightbox(id){const r=find(id);if(!r||!r.i.img)return;
 $('#lb img').src='../img/menu/'+r.i.img;$('#lb .cap b').textContent=nm(r.i);$('#lb .cap span').textContent=r.i.price?'$'+money(r.i.price):'';
 $('#lb .cap p').textContent=r.i[L]||'';$('#lb').hidden=false;requestAnimationFrame(()=>$('#lb').classList.add('on'));document.body.style.overflow='hidden'}
function closeLb(){$('#lb').classList.remove('on');setTimeout(()=>{$('#lb').hidden=true},200);document.body.style.overflow=''}
document.addEventListener('click',e=>{
 const l=e.target.closest('[data-l]');if(l){L=l.dataset.l;try{localStorage.setItem('lettys-lang',L)}catch(x){}render();return}
 if(e.target.closest('[data-close]')){closeLb();return}
 const im=e.target.closest('[data-img]');if(im)lightbox(im.dataset.img);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLb()});
let rvo;function reveal(){if(rvo)rvo.disconnect();rvo=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('seen');rvo.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.sec-h,.band,.feat,.it,.cta,.visit-in>*').forEach(el=>{el.classList.add('rv');rvo.observe(el)})}
/* movimiento suave de las fotos de sección (opción B) */
const bands=()=>document.querySelectorAll('.band');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)addEventListener('scroll',()=>{const h=innerHeight;bands().forEach(b=>{const r=b.getBoundingClientRect();if(r.bottom<0||r.top>h)return;b.style.backgroundPositionY=`${50+((r.top+r.height/2-h/2)/h)*-18}%`})},{passive:true});
fetch('../menu.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{M=d;
 document.querySelectorAll('.js-reserve').forEach(a=>a.href=d.reserve);
 document.querySelectorAll('.js-call').forEach(a=>a.href='tel:+1'+d.phone.replace(/\D/g,''));
 document.querySelectorAll('.js-ig').forEach(a=>a.href=d.instagram);
 render();const h=location.hash.slice(1);if(h&&document.getElementById(h))document.getElementById(h).scrollIntoView();
}).catch(()=>{$('#carta').innerHTML='<p style="padding:40px 0">(346) 616-5398</p>'});
render();
})();
