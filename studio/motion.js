(()=>{
'use strict';
const root=document.documentElement, small=matchMedia('(max-width:680px)'), pref=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const sCurve=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
let override=null;try{override=localStorage.getItem('berix-motion')}catch{}
let frozen=false;
function preference(){
 frozen=override===null?pref.matches:override==='pause';
 root.classList.toggle('quiet',frozen);
 const msg=frozen?'Play animations':'Pause animations';
 all('.motion-toggle').forEach(b=>{b.title=msg;b.setAttribute('aria-label',msg)});
 $('.motion-label').textContent=msg;
 window.dispatchEvent(new Event('berixmotion'));
}
all('.motion-toggle').forEach(b=>b.onclick=()=>{
 override=frozen?'run':'pause';try{localStorage.setItem('berix-motion',override)}catch{}preference()
});
pref.addEventListener('change',()=>{override=null;preference()});
preference();
const film=$('#film'),movie=$('#film video');
$('#play-film').onclick=()=>{
 if(!movie.getAttribute('src'))movie.src='assets/studio.mp4?v=studio2';
 film.showModal();movie.currentTime=0;movie.play().catch(()=>{})
};
film.addEventListener('close',()=>{movie.pause();movie.currentTime=0});
const hero=$('.hero'),machine=$('#machine'),stage=$('.sculpture'),toggle=$('.unfold');
let cube,ang=-.67,base=.389,tilt=base,turn=ang,desired=turn,orbit=base;
let hand=null,expand=false,appear=frozen?1:0,slide=0,drift=0,hover=-1,clock=0,dragwait=0,wheel=0,entered=false;
let cursorX=0,cursorY=0,sx=0,sy=0,heroVisible=true,running=false,rafId,frameMs=0;
let last=performance.now(),lastAuto=0,res=innerWidth<=680?1.7:1.62,locked=0;
function expandCube(state){
 expand=state;toggle.setAttribute('aria-pressed',state);machine.setAttribute('aria-pressed',state);
 $('.unfold span').textContent=state?'Reassemble':'Disassemble';
 wheel=0;hover=-1;appear=1;wake();
}
function fit(){
 let w=machine.clientWidth,h=machine.clientHeight;
 if(!cube||!w||!h)return;
 cube.resize(w,h,Math.min(res,Math.max(1.25,devicePixelRatio),1240/w));
 wake()
}
function wake(){
 if(!running&&cube&&heroVisible&&!document.hidden&&!$('dialog[open]')){
  running=true;rafId=requestAnimationFrame(tick)
 }
}
function tick(now){
 running=false;
 if(!cube||!heroVisible||document.hidden||$('dialog[open]'))return;
 const dt=clamp((now-last)*.001,.001,.07);last=now;
 const lag=1-Math.exp(-dt*8.2);
 if(!frozen){
  clock+=dt;
  appear=clamp(appear+dt*.55);
 }
 if(frozen){appear=1;slide=expand?1:0;drift=0;hover=-1}
 else{slide=mix(slide,expand?1:0,lag*.78);drift=mix(drift,expand?0:wheel,lag)}
 const active=appear>=1&&!hand&&!expand&&slide<.012&&drift<.05&&!frozen;
 if(active&&clock>dragwait)lastAuto=(lastAuto+dt)%14;
 const stepa=sCurve(3.2,4.85,lastAuto)-sCurve(5.8,7.27,lastAuto);
 const stepb=sCurve(9.26,10.8,lastAuto)-sCurve(11.55,13.22,lastAuto);
 const idleOffset=active?(stepa-stepb)*Math.PI*.5:0;
 if(!frozen){locked=mix(+locked,idleOffset,lag*1.6)}else locked=0;
 if(Math.abs(locked)<.0001)locked=0;
 sx=mix(sx,cursorX,lag*.52);sy=mix(sy,cursorY,lag*.52);
 turn=mix(turn,desired,frozen?1:lag*1.25);tilt=mix(tilt,orbit,frozen?1:lag*1.22);
 let ratio=Math.max(slide,drift*.96);
 let tiltAdd=frozen||hand?0:sy*.096+Math.sin(clock*.59)*.043;
 let yawAdd=frozen||hand?0:sx*.165+Math.sin(clock*.48)*.121;
 const move=frozen?0:Math.sin(clock*1.27)*.04;
 const o={
  t:clock,yaw:turn+yawAdd+.98*drift-(1-appear)*.8,tilt:clamp(tilt+tiltAdd+drift*.19,.06,1.12),
  spread:ratio,intro:appear,hover:hand||ratio>.4||Math.abs(locked)>.09?-1:hover,
  turn:locked,slice:lastAuto>8?1:0,
  zoom:(.944-.363*ratio-.036*Math.abs(Math.sin(locked*2)))*(.53+.47*sCurve(.07,1,appear)),
  level:move+.071*ratio,bank:-(1-appear)*.16,light:ratio
 };
 cube.draw(o);
 if(!entered){root.classList.add('motor');entered=true}
 frameMs=.9*frameMs+.1*dt*1000;
 if(clock>1&&frameMs>38&&res>.93&&now>dragwaitMs){
  res=Math.max(.92,res-.27);dragwaitMs=now+2000;fit()
 }
 if(!frozen)wake()
}
let dragwaitMs=0;
function reset(){
 desired=ang+Math.round((desired-ang)/(Math.PI*2))*Math.PI*2;
 orbit=base;cursorX=cursorY=0;expandCube(false);lastAuto=0;dragwait=clock+3
}
try{
 cube=Architecture.createSculpture(machine);fit();
 new ResizeObserver(fit).observe(machine);
 new IntersectionObserver(a=>{heroVisible=a[0].isIntersecting;if(heroVisible)wake()},{rootMargin:'60px'}).observe(hero);
 new MutationObserver(wake).observe(document.body,{subtree:true,attributeFilter:['open']});
 addEventListener('berixmotion',()=>{lastAuto=0;sx=sy=0;wake()});
 document.addEventListener('visibilitychange',wake);
 toggle.onclick=()=>expandCube(!expand);
 $('.homecube').onclick=reset;
 machine.onpointerdown=e=>{
  if(hand)return;machine.setPointerCapture(e.pointerId);
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,dx:desired,dy:orbit,moved:false};
  lastAuto=0;dragwait=clock+4;hover=-1;appear=1
 };
 machine.onpointermove=e=>{
  const r=machine.getBoundingClientRect();
  if(hand){
   if(hand.id!==e.pointerId)return;
   let dx=e.clientX-hand.x,dy=e.clientY-hand.y;
   if(Math.hypot(dx,dy)>5)hand.moved=true;
   if(hand.moved){desired=hand.dx+dx/r.width*5.7;orbit=clamp(hand.dy+dy/r.height*2.85,.084,1.05);wake()}
  }else if(e.pointerType!=='touch'&&!frozen){
   hover=cube.hit((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
   if(hover>=0)dragwait=clock+1.8
  }
 };
 machine.onpointerleave=()=>hover=-1;
 machine.onpointerup=e=>{
  if(!hand||hand.id!==e.pointerId)return;
  if(!hand.moved)expandCube(!expand);
  hand=null;dragwait=clock+3;wake()
 };
 machine.onlostpointercapture=machine.onpointercancel=()=>hand=null;
 machine.onkeydown=e=>{
  const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Escape','Home'];
  if(!keys.includes(e.key))return;e.preventDefault();
  if(e.key==='Enter'||e.key===' ')expandCube(!expand);
  else if(e.key==='Home'||e.key==='Escape')reset();
  else if(e.key==='ArrowLeft')desired-=Math.PI/4;
  else if(e.key==='ArrowRight')desired+=Math.PI/4;
  else orbit=clamp(orbit+(e.key==='ArrowUp'?.18:-.18),.084,1.05);
  dragwait=clock+3;lastAuto=0;wake()
 };
 hero.addEventListener('pointermove',e=>{
  if(!hand&&e.pointerType==='mouse'&&!frozen){cursorX=2*e.clientX/innerWidth-1;cursorY=e.clientY/innerHeight*2-1}
 });
 hero.addEventListener('pointerleave',()=>{cursorX=cursorY=0});
}catch(err){fallback()}
function fallback(){
 if(root.classList.contains('no-motor'))return;
 cube=null;machine.hidden=true;root.classList.add('no-motor');root.classList.remove('motor');
 const loop=document.createElement('video');
 loop.className='loop';loop.preload='none';loop.muted=true;loop.loop=true;loop.playsInline=true;
 loop.setAttribute('aria-hidden','true');loop.tabIndex=-1;stage.append(loop);
 function sync(){
  if(frozen||document.hidden||!heroVisible||$('dialog[open]')){loop.pause();return}
  if(!loop.getAttribute('src'))loop.src='assets/assembly.mp4';
  loop.play().catch(()=>{});
 }
 loop.addEventListener('playing',()=>root.classList.add('has-loop'));
 new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting;sync()}).observe(stage);
 addEventListener('berixmotion',sync);document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributeFilter:['open']});sync()
}
machine.addEventListener('webglcontextlost',fallback);
const steps=$('#approach'),line=$('#progress');
let queued=false;
function scrollFrame(){
 queued=false;
 const progress=clamp(scrollY/(document.documentElement.scrollHeight-innerHeight||1));
 line.style.transform='scaleX('+progress+')';
 const r=stage.getBoundingClientRect();
 wheel=small.matches?sCurve(.01,.82,-r.top/r.height):sCurve(.0,.86,(scrollY-20)/hero.offsetHeight);
 if(frozen)wheel=0;
 let bounds=steps.getBoundingClientRect();
 const pct=frozen?1:clamp((innerHeight*.78-bounds.top)/bounds.height);
 steps.style.setProperty('--trace',pct);
 all('.steps h3').forEach(el=>el.classList.toggle('here',frozen||el.getBoundingClientRect().top<=innerHeight*.78));
}
function queue(){if(!queued){queued=true;requestAnimationFrame(scrollFrame)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('berixmotion',queue);queue();
// The open service is also the subject of the interactive drawing.
const disciplines=all('.disciplines details');
function focusService(panel){
 disciplines.forEach(item=>{item.open=item===panel});
 window.dispatchEvent(new CustomEvent('berixservice',{detail:disciplines.indexOf(panel)}));
}
function serviceRoute(){
 const panel=disciplines.find(item=>location.hash==='#'+item.id);
 if(!panel)return;
 focusService(panel);
 // Deep links should include the drawing, even if its panel was previously closed.
 requestAnimationFrame(()=>$('#services').scrollIntoView({block:'start',behavior:'instant'}));
}
for(const panel of disciplines){
 panel.querySelector('summary').addEventListener('click',event=>{
  event.preventDefault();
  if(panel.open){panel.open=false;return}
  focusService(panel);
  if(disciplines.some(item=>location.hash==='#'+item.id))
   history.replaceState(null,'','#'+panel.id);
  if($('#services').getBoundingClientRect().top < -innerHeight*.32)
   $('#services').scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
 });
}
addEventListener('hashchange',serviceRoute);
serviceRoute();


const cases=all('.cases details');
function activate(i){

 cases.forEach((d,k)=>d.open=i===k);
 window.dispatchEvent(new CustomEvent('berixcase',{detail:i}))
}
cases.forEach((d,i)=>d.querySelector('summary').addEventListener('click',e=>{
 e.preventDefault();if(d.open)d.open=false;else activate(i)
}));
function settle(){if(location.hash==='#work')activate(0)}
window.addEventListener('hashchange',settle);
all('.btn').forEach(btn=>{
 btn.addEventListener('pointermove',e=>{
  if(frozen)return;
  const r=btn.getBoundingClientRect();
  btn.style.setProperty('--x',e.clientX-r.left+'px');btn.style.setProperty('--y',e.clientY-r.top+'px')
 });
});
})();
