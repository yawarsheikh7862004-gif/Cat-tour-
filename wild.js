/* CAT edition: Atelier-inspired progress, staggered scroll reveals, expanding mobile menu,
   and animated wildlife tracks. Does not import Atelier's branding, contacts, forms or routes. */
(() => {
 'use strict';
 const d=document, root=d.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const progress=d.createElement('div');progress.id='rb-progress';progress.setAttribute('aria-hidden','true');d.body.prepend(progress);
 const aside=d.querySelector('aside');
 const top=d.createElement('button');top.type='button';top.className='rb-top';top.textContent='↑';top.setAttribute('aria-label','Back to top');
 if(aside){aside.prepend(top);top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'}));}
 let tick=false;
 function update(){const max=root.scrollHeight-innerHeight;progress.style.transform='scaleX('+Math.max(0,Math.min(1,max?scrollY/max:0))+')';top.classList.toggle('rb-show',scrollY>850);tick=false;}
 addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update();
 // Set up movement only on images and content cards, not the forms or their controls.
 if('IntersectionObserver' in window&&!reduce.matches){
  const items=[...d.querySelectorAll('main:not(.doc) .grid>.card,main:not(.doc) .offer,.rb-local-grid>a,.rb-trip-visual,main:not(.doc) section>h2,main:not(.doc) section>small,.doc .pic')];
  items.forEach((e,i)=>{e.classList.add('rb-reveal');e.style.setProperty('--rb-delay',((i%3)*.075)+'s')});
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rb-visible');io.unobserve(e.target);}}),{threshold:.06,rootMargin:'0px 0px 60px 0px'});
  root.classList.add('rb-ready');items.forEach(e=>io.observe(e));
  reduce.addEventListener('change',()=>{if(reduce.matches){root.classList.remove('rb-ready');io.disconnect();}});
 }
 // Do not allow the existing menu to trap mobile users when resizing or navigating.
 const menu=d.querySelector('#menu'),nav=d.querySelector('#rb-nav');
 if(menu&&nav){
  matchMedia('(min-width:1101px)').addEventListener('change',e=>{if(e.matches&&nav.classList.contains('open'))menu.click()});
  nav.addEventListener('click',e=>{if(e.target.closest('a')&&nav.classList.contains('open'))menu.click()});
 }
 // Keep the first hero image eager; remaining photographs are lazy-loaded.
 d.querySelectorAll('.hero img,header img').forEach(e=>{e.loading='eager';e.decoding='async'});
})();

// Quick quote form below the home hero: opens WhatsApp with the details filled in.
(() => {
 const f=document.querySelector('form.hq');if(!f)return;
 const t=new Date();f.elements.Arrival.min=new Date(t-t.getTimezoneOffset()*60000).toISOString().slice(0,10);
 f.addEventListener('submit',e=>{e.preventDefault();const v=f.elements;
  location.href='https://wa.me/918290554420?text='+encodeURIComponent('Hello Cat Tour and Travels, please quote my Ranthambhore safari.\nName: '+v.Name.value.trim()+'\nArrival: '+v.Arrival.value+'\nSafaris required: '+v.Safaris.value+'\nVehicle: '+v.Vehicle.value+'\nGuests: '+v.Guests.value);
 });
})();
