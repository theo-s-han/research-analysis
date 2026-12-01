(()=>{
 'use strict';
 const sidebar=document.querySelector('#sidebar');
 const toggle=document.querySelector('.menu-toggle');
 const backdrop=document.querySelector('.nav-backdrop');
 const mobile=matchMedia('(max-width:760px)');
 const closeMenu=(restore=true)=>{
  document.body.classList.remove('nav-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기');backdrop.hidden=true;sidebar.inert=mobile.matches;
  if(restore&&mobile.matches)toggle.focus();
 };
 const openMenu=()=>{
  if(!mobile.matches)return;sidebar.inert=false;document.body.classList.add('nav-open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','메뉴 닫기');backdrop.hidden=false;sidebar.querySelector('a').focus();
 };
 toggle.addEventListener('click',()=>document.body.classList.contains('nav-open')?closeMenu():openMenu());
 backdrop.addEventListener('click',()=>closeMenu());
 sidebar.addEventListener('click',event=>{if(mobile.matches&&event.target.closest('a[href^="#"]'))closeMenu(false);});
 mobile.addEventListener('change',()=>closeMenu(false));closeMenu(false);
 document.addEventListener('keydown',e=>{
  if(!document.body.classList.contains('nav-open'))return;
  if(e.key==='Escape'){e.preventDefault();closeMenu();return;}
  if(e.key!=='Tab')return;
  const focusable=[...sidebar.querySelectorAll('a[href],summary,button')].filter(el=>el.getClientRects().length>0);
  const first=focusable[0],last=focusable.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 });
 for(const gallery of document.querySelectorAll('[data-image-switcher]')){
  const slides=[...gallery.querySelectorAll('.flow-shot')];
  const controls=gallery.querySelector('.flow-shot-controls');
  const position=controls.querySelector('.flow-shot-position');
  let active=0;
  const showSlide=index=>{
   active=(index+slides.length)%slides.length;
   slides.forEach((slide,slideIndex)=>{slide.hidden=slideIndex!==active;});
   position.textContent=`${active+1} / ${slides.length}`;
  };
  showSlide(0);
  controls.hidden=false;
  for(const button of controls.querySelectorAll('button')){
   button.addEventListener('click',()=>showSlide(active+Number(button.dataset.imageDirection)));
  }
 }
})();
