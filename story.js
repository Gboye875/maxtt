(() => {
 const journey=document.querySelector('.energy-journey');if(!journey)return;
 const scenes=[...journey.querySelectorAll('.journey-scene')],steps=[...journey.querySelectorAll('[data-jump]')],counter=journey.querySelector('.journey-counter');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width: 901px)');
 const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));let frame=0;
 function enhanced(){return desktop.matches&&!reduced.matches&&window.innerHeight>=620}
 function render(){
  frame=0;const active=enhanced();journey.classList.toggle('is-enhanced',active);
  if(!active){for(const scene of scenes){scene.removeAttribute('aria-hidden');scene.inert=false;scene.style.opacity='';scene.querySelector('.scene-visual').style.transform='';scene.querySelector('.scene-copy').style.transform='';scene.querySelector('.scene-copy').style.opacity=''}return}
  const range=Math.max(1,journey.offsetHeight-(window.innerHeight-80));
  const progress=clamp((80-journey.getBoundingClientRect().top)/range),scaled=progress*scenes.length,chapter=Math.min(scenes.length-1,Math.floor(scaled)),blend=chapter===scenes.length-1?0:clamp((scaled-chapter-.72)/.28),value=chapter+blend,current=Math.round(value);
  scenes.forEach((scene,i)=>{
   const distance=i-value,weight=clamp(1-Math.abs(distance));
   scene.classList.toggle('is-current',i===current);scene.style.opacity=String(weight);
   scene.setAttribute('aria-hidden',String(i!==current));scene.inert=i!==current;
   scene.querySelector('.scene-visual').style.transform=`translate3d(${distance*70}px,${Math.abs(distance)*12}px,0) scale(${.91+weight*.09})`;
   const copy=scene.querySelector('.scene-copy');copy.style.transform=`translateY(${distance*35}px)`;copy.style.opacity=String(clamp((weight-.48)/.52));
  });
  steps.forEach((step,i)=>{if(i===current)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');step.style.setProperty('--step-fill',String(clamp(value-i+1)))});
  counter.textContent=String(current+1).padStart(2,'0')+' — 04';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 steps.forEach((link,i)=>link.addEventListener('click',event=>{if(!enhanced())return;event.preventDefault();const top=journey.getBoundingClientRect().top+window.scrollY-80,range=journey.offsetHeight-(window.innerHeight-80);window.scrollTo({top:top+range*(i/scenes.length),behavior:'smooth'})}));
 document.querySelector('a[href="#capture"]')?.addEventListener('click',event=>{if(!enhanced())return;event.preventDefault();window.scrollTo({top:journey.getBoundingClientRect().top+window.scrollY-80,behavior:'smooth'})});
 function syncChapterHash(){const id=(window.location?.hash||'').slice(1),i=scenes.findIndex(scene=>scene.id===id);if(i<0||!enhanced())return;const top=journey.getBoundingClientRect().top+window.scrollY-80,range=journey.offsetHeight-(window.innerHeight-80);window.scrollTo({top:top+range*(i/scenes.length),behavior:'instant'});schedule()}
 window.addEventListener('hashchange',syncChapterHash);window.addEventListener('load',syncChapterHash);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);desktop.addEventListener('change',schedule);reduced.addEventListener('change',schedule);window.addEventListener('pageshow',schedule);render();
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(reduced.matches)continue;entry.target.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'ease-out'})}},{threshold:.15}):null;
 document.querySelectorAll('.journey-intro h2,.plan-bridge h2,.card,.product,.step').forEach(el=>observer?.observe(el));
 document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{if(reduced.matches)return;document.querySelectorAll('.product:not([hidden])').forEach(el=>el.animate?.([{opacity:.2},{opacity:1}],{duration:220}))}));
})();
