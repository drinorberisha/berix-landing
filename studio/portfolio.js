(() => {
 'use strict';
 const tabs=all('.chapters button'), panels=all('.story');
 const stage=$('.screening'), frame=$('.projection'), film=$('.projection video');
 const art=$('#showcase'), play=$('.playback'), seek=$('.controls input');
 const time=$('.controls time'), swap=$('.swap');
 const legend=$('.legend');
 const quiet=()=>document.documentElement.classList.contains('quiet');
 let active=-1, near=false, visible=false, diagram=false, failed=false;
 let paused=quiet(), scrubbing=false, wasPlaying=false, startTouch=null;
 const base=location.protocol==='file:'?'https://berixsystems.com':'';
 const timestamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const project=i=>panels[i].id.slice(5);

 function progress(){
  if(scrubbing)return;
  const duration=Number.isFinite(film.duration)?film.duration:0;
  const t=duration?film.currentTime:0;
  seek.disabled=!duration;
  seek.value=duration?Math.round(t/duration*1000):0;
  seek.style.setProperty('--played',seek.value/10+'%');
  time.textContent=timestamp(t);
  seek.setAttribute('aria-valuetext',timestamp(t)+' of '+timestamp(duration));
 }
 function label(){
  const stopped=paused;
  const action=(stopped?'Play':'Pause')+(film.hidden?' project diagram':' project film');
  play.setAttribute('aria-label',action);
  play.title=action;
  play.classList.toggle('stopped',stopped);
 }
 function sync(){
  const showArt=diagram||failed;
  film.hidden=showArt;
  art.hidden=!showArt;
  art.toggleAttribute('data-paused',paused);
  play.hidden=showArt&&quiet();
  swap.hidden=failed;
  swap.textContent=showArt?'Show film':'Show diagram';
  legend.hidden=!showArt;
  seek.hidden=time.hidden=showArt;
  label();
  if(showArt)window.dispatchEvent(new Event('berixdiagram'));
  const playing=!showArt&&visible&&!document.hidden&&!$('dialog[open]')&&!paused&&!scrubbing;
  if(near&&!showArt){
   const path=base+'/motion-studies/'+project(active);
   if(!film.hasAttribute('poster'))film.poster=path+'.webp?v=mechanisms1';
   if((playing||scrubbing)&&!film.hasAttribute('src'))film.src=path+'.mp4?v=mechanisms1';
  }
  if(!playing){film.pause();return}
  if(film.paused)film.play().catch(error=>{
   if(error.name==='NotAllowedError'){paused=true;label()}
  });
 }
 function cut(){
  stage.classList.remove('cut');
  if(quiet())return;
  void stage.offsetWidth;
  stage.classList.add('cut');
 }
 function select(i,animate=true){
  if(i===active)return;
  active=i;
  legend.textContent=['Sample routes','Clause matching','Signal model'][i];
  tabs.forEach((tab,k)=>{
   tab.setAttribute('aria-selected',i===k);
   tab.tabIndex=i===k?0:-1;
   panels[k].hidden=i!==k;
  });
  scrubbing=failed=false;
  film.pause();
  film.removeAttribute('src');
  film.removeAttribute('poster');
  film.load();
  progress();
  window.dispatchEvent(new CustomEvent('berixcase',{detail:i}));
  sync();
  if(animate)cut();
 }
 tabs.forEach((tab,i)=>{
  tab.onclick=()=>select(i);
  tab.onkeydown=e=>{
   const n=tabs.length;
   const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
   if(next===undefined)return;
   e.preventDefault();
   select(next);
   tabs[next].focus({preventScroll:true});
  };
 });
 frame.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true});
 frame.addEventListener('touchend',e=>{
  if(!startTouch)return;
  const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
  startTouch=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))select((active+tabs.length-Math.sign(dx))%tabs.length);
 },{passive:true});

 play.onclick=()=>{paused=!paused;sync()};
 swap.onclick=()=>{diagram=!diagram;sync();cut()};
 film.addEventListener('error',()=>{
  if(!film.hasAttribute('src'))return;
  failed=true;
  sync();
 });
 film.ontimeupdate=film.onloadedmetadata=progress;
 seek.onpointerdown=()=>{scrubbing=true;wasPlaying=!paused;film.pause()};
 seek.oninput=()=>{
  if(!Number.isFinite(film.duration))return;
  film.currentTime=film.duration*seek.value/1000;
  seek.style.setProperty('--played',seek.value/10+'%');
  time.textContent=timestamp(film.currentTime);
  seek.setAttribute('aria-valuetext',time.textContent+' of '+timestamp(film.duration));
 };
 function finish(){
  if(!scrubbing)return;
  scrubbing=false;
  if(wasPlaying)sync();
 }
 window.addEventListener('pointerup',finish);
 window.addEventListener('pointercancel',finish);
 seek.onchange=finish;
 addEventListener('berixmotion',()=>{paused=quiet();sync()});
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributeFilter:['open']});
 new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  near=true;
  sync();
 },{rootMargin:'350px'}).observe(frame);
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)near=true;
  sync();
 }).observe(frame);

 // The interactive study returns here via /#work. Restore just that project.
 let initial=0;
 try{
  const saved=sessionStorage.getItem('berix-work');
  if(location.hash==='#work')initial=Math.max(0,panels.findIndex(p=>p.id===saved));
  sessionStorage.removeItem('berix-work');
 }catch{}
 panels.forEach(panel=>{
  const link=panel.querySelector('a');
  if(base)link.href=base+link.getAttribute('href');
  link.addEventListener('click',()=>{
   try{sessionStorage.setItem('berix-work',panel.id)}catch{}
  });
 });
 select(initial,false);
})();
