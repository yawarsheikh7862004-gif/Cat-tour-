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

// Quote forms: three short steps (trip, travellers, contact), sent on WhatsApp.
(() => {
 const d=document;
 const make=html=>{const t=d.createElement('template');t.innerHTML=html.trim();return t.content.firstChild};
 const field=(label,control)=>make('<label>'+label+control+'</label>');
 const nationality=()=>field('Nationality','<select name="Nationality" required><option value="">Select</option><option>Indian</option><option>Foreign national</option><option>Indian and foreign</option></select>');
 const mobile=()=>field('Mobile number','<input type="tel" name="Mobile" inputmode="tel" autocomplete="tel" required maxlength="18" pattern="\\+?[0-9 \\-]{8,16}" placeholder="+91 98765 43210" title="Enter 8 to 16 digits">');
 const today=()=>{const t=new Date();return new Date(t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)};

 function wizard(f,groups){
  const names=['Your safari','Travellers','Contact'];
  const head=make('<p class="rbw-head full wide" aria-live="polite"></p>');
  const steps=groups.map(items=>{const s=make('<div class="rbw-step full wide"></div>');s.append(...items.filter(Boolean));return s});
  const send=steps[2].querySelector('button:not([type])');
  const nav=make('<div class="rbw-nav full wide"><button type="button" class="rbw-back">‹ Back</button><button type="button" class="rbw-next">Next ›</button></div>');
  const [back,next]=nav.children;
  nav.append(send);
  const anchor=f.querySelector(':scope>.rb-owner');
  [head,...steps,nav].forEach(e=>f.insertBefore(e,anchor));
  let at=0;
  function show(n){
   at=n;steps.forEach((s,i)=>s.hidden=i!==n);
   head.textContent='Step '+(n+1)+' of 3 · '+names[n];
   back.hidden=n===0;next.hidden=n===2;send.hidden=n!==2;
  }
  const valid=()=>[...steps[at].querySelectorAll('input,select')].every(e=>{
   if(e.checkValidity())return true;
   const det=e.closest('details');if(det)det.open=true;
   e.reportValidity();return false;
  });
  const go=()=>{if(valid()){show(at+1);const first=steps[at].querySelector('input,select');if(first)first.focus({preventScroll:true})}};
  next.onclick=go;
  back.onclick=()=>show(at-1);
  f.addEventListener('keydown',e=>{if(e.key==='Enter'&&at<2&&e.target.matches('input,select')){e.preventDefault();go()}});
  f.addEventListener('submit',e=>{if(at<2){e.preventDefault();e.stopImmediatePropagation();go()}},true);
  f.addEventListener('reset',()=>show(0));
  f.classList.add('rbw');show(0);
 }

 d.querySelectorAll('form').forEach(f=>{
  const el=f.elements,label=n=>el[n]&&el[n].closest('label');
  if(!el.Name||!el.Arrival)return;
  if(f.classList.contains('hq')){
   const shift=field('Safari shift','<select name="Shift"><option>Morning</option><option>Afternoon</option><option>Both shifts</option><option>Flexible</option></select>');
   label('Guests').firstChild.textContent='Number of travellers';
   label('Arrival').firstChild.textContent='Safari date';
   el.Arrival.min=today();
   const nat=nationality(),tel=mobile();nat.classList.add('full');tel.classList.add('full');
   wizard(f,[
    [label('Arrival'),label('Safaris'),label('Vehicle'),shift],
    [label('Guests'),nat],
    [label('Name'),tel,f.querySelector(':scope>button')]
   ]);
   label('Guests').classList.add('full');
   f.addEventListener('submit',e=>{e.preventDefault();const v=f.elements;
    location.href='https://wa.me/918290554420?text='+encodeURIComponent(['Hello Cat Tour and Travels, please quote my Ranthambhore safari.',
     'Name: '+v.Name.value.trim(),'Mobile: '+v.Mobile.value.trim(),'Safari date: '+v.Arrival.value,'Safari shift: '+v.Shift.value,
     'Safaris required: '+v.Safaris.value,'Vehicle: '+v.Vehicle.value,'Travellers: '+v.Guests.value,'Nationality: '+v.Nationality.value].join('\n'));
   });
   return;
  }
  label('Guests').firstChild.textContent='Number of travellers';
  const q=s=>f.querySelector(':scope>'+s);
  wizard(f,[
   [label('Trip'),label('Arrival'),label('Vehicle'),label('Shift'),q('details')],
   [label('Guests'),nationality()],
   [label('Name'),mobile(),q('.brief'),q('p[style]'),q('.policy-links'),q('button'),q('.review'),q('p.wide:last-of-type')]
  ]);
 });
})();
