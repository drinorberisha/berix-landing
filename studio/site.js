'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const viewer=$('#viewer'),host=$('#building'),demo=$('#demo'),brief=$('#brief'),form=$('form');
const timeFormat=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Berlin',timeZoneName:'short'});
function clock(){ $('#clock').textContent=timeFormat.format(new Date()).replace('GMT+1','CET').replace('GMT+2','CEST') }
clock();setInterval(clock,1000);$('#year').textContent=new Date().getFullYear();
function menu(open){$('.menu').setAttribute('aria-expanded',open);$('nav').classList.toggle('open',open)}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let building,floor=4,unit=0;
const layouts=[
 {size:62,beds:1,view:'West',w:124},
 {size:86,beds:2,view:'South',w:154},
 {size:71,beds:1,view:'East',w:132}
];
const samples=[['Reserved','Available'],['Available','Reserved','Sold'],['Sold','Available','Reserved'],['Available','Available','Reserved'],['Reserved','Sold','Available'],['Available']];
function getUnit(i){
 const u=floor===6?{size:112,beds:2,view:'Panoramic',w:162}:layouts[i];
 return {...u,id:floor+'0'+(i+1),status:samples[floor-1][i]}
}
function showUnit(i){
 unit=i;
 const {size,beds,view,w,id}=getUnit(i);
 const x=w-55;
 $('#unit').innerHTML=`<svg role="img" aria-label="Illustrative ${beds}-bedroom plan" viewBox="0 0 ${w+6} 105" stroke="#464e38" stroke-width="2.5" fill="none">
 <path fill="#ebe8df" d="M3 3h${w}v85H3z"/><path stroke-width="1.3" d="M3 88v14h${w}V88M6 90h${w-6}"/>
 <path d="M${x} 3v38m0 10v37M${x} 45h58M3 31h24v-5M27 16V3"/>
 <g stroke-width="1" fill="#d6d4c7"><path d="M${x+14} 7h36v28h-36zM${x+42} 7v28M${x+42} 21h8"/><path d="M9 69h32v13H9zM12 77h26M19 54h15v8H19z"/><circle cx="${x/2+12}" cy="24" r="10"/>
 ${beds===2?`<path d="M${x+14} 52h36v28h-36zM${x+42} 52v28"/>`:`<path d="M${x+14} 52h9v25h-9zM${x+23} 68h24v9h-24z"/>`}</g></svg>
 <div><b>Unit ${id}</b><p>${size} m², ${beds} bed${beds===2?'s':''}<br>${view} view<br>Sample layout</p></div>`;
 all('#unitlist button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
}
function choose(f){
 floor=f;
 const t='Level 0'+f;$('#tag span').textContent=t;$('#tag').setAttribute('aria-label','Explore level '+f);
 if(building)building.level(f);
 else {
  $('#fallback').src='assets/level-'+f+'.webp';
  $('#fallback').alt='Apartment model with level '+f+' highlighted';
  host.style.setProperty('--pickY',41.28+(4-f)*7.62+'%');
 }
 all('#levels button').forEach((b,k)=>b.setAttribute('aria-pressed',k+1===f));
 $('#unitlist').replaceChildren();
 samples[f-1].forEach((status,i)=>{
  const b=document.createElement('button');const u=getUnit(i);
  b.innerHTML='Unit '+u.id+'<span>'+u.size+' m², '+u.status+'</span>';
  b.onclick=()=>showUnit(i);$('#unitlist').append(b);
 });
 showUnit(Math.max(0,samples[f-1].indexOf('Available')));
}
for(let i=1;i<=6;i++){
 const b=document.createElement('button');b.textContent='0'+i;b.setAttribute('aria-label','Level '+i);b.onclick=()=>choose(i);$('#levels').append(b)
}
function openDemo(f){
 if(!demo.open){
  $('#demo-model').append(viewer);demo.showModal();demo.scrollTop=0;building?.resize();
 }
 choose(f)
}
demo.onclose=()=>{$('#home-model').append(viewer);building?.resize();if(location.hash==='#explorer')history.replaceState(null,'',location.pathname+location.search)};
all('[data-explore],#tag').forEach(b=>b.onclick=()=>openDemo(floor));
all('dialog').forEach(d=>{
 d.querySelector('.x').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
});
all('[data-model]').forEach(b=>b.onclick=()=>b.dataset.model==='reset'?building?.set(.663):building?.zoom(b.dataset.model==='out'?-.13:.13));
function onKey(e){
 if(!building)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){building.turn(e.key==='ArrowLeft'?-.24:.24);e.preventDefault()}
 if(e.key==='Enter'||e.key===' '){openDemo(floor);e.preventDefault()}
}
function route(){
 if(location.hash==='#explorer'&&!brief.open){loadModel();openDemo(4)}
 if(location.hash==='#brief'&&!brief.open)openBrief('General enquiry')
}
const hints={
 'General enquiry':'Who will use it? What do they need to do, and when?',
 'Data engineering':'Which sources or reports disagree? How often do they change?',
 'Applied AI':'What task should the system handle, and how would your team check the result?',
 'Software engineering':'Which step takes the most time? What tools does your team use today?',
 '3D property explorer':'Where is the development? How many units are planned, and when do sales start?'
};
function updateHint(){$('#body').placeholder=hints[form.elements.topic.value];$('#feedback').textContent=''}
form.oninput=updateHint;
function openBrief(topic){
 if(demo.open)demo.close();
 form.elements.topic.value=topic;updateHint();brief.showModal()
}
brief.onclose=()=>{if(location.hash==='#brief')history.replaceState(null,'',location.pathname+location.search)};
all('[data-brief]').forEach(b=>b.onclick=()=>openBrief(b.dataset.brief));
function draft(){
 const qs=new URLSearchParams(location.search);
 const ref=['utm_source','utm_medium','utm_campaign','utm_content'].map(k=>(qs.get(k)||'').replace(/[^a-z0-9_-]/gi,'').slice(0,45)).filter(Boolean).join(' / ');
 return {subject:form.elements.topic.value+' enquiry',body:$('#body').value.trim()+(ref?'\n\nSource — '+ref:'')};
}
form.onsubmit=e=>{
 e.preventDefault();if(!$('#body').value.trim()){$('#body').focus();return}
 const d=draft();
 location.href='mailto:hello@berixsystems.com?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(d.body);
 $('#feedback').textContent='If your email app didn’t open, copy the brief and email it directly.'
};
$('#copy').onclick=async()=>{
 if(!form.reportValidity())return;
 const d=draft(),text=d.subject+'\n\n'+d.body;
 try{await navigator.clipboard.writeText(text);$('#feedback').textContent='Your brief is ready to paste into an email to hello@berixsystems.com.'}
 catch{const t=document.createElement('textarea');t.value=text;$('#feedback').replaceChildren('Select and copy the text below.',t);t.focus();t.select()}
};
addEventListener('hashchange',route);
let started=false;
function loadModel(){
 if(started)return;started=true;

 try{
  building=Architecture.makeModel(host,openDemo);
  const c=host.querySelector('canvas');c.tabIndex=0;c.setAttribute('aria-label','Use left and right keys to rotate the building. Enter opens the level browser.');c.onkeydown=onKey;
  viewer.className='live';
  c.addEventListener('webglcontextlost',()=>{building=null;c.remove();viewer.className='static';choose(floor)});
 }catch(e){viewer.className='static';host.querySelector('canvas')?.remove()}
 choose(floor);

}
viewer.className='static';
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){loadModel();observer.disconnect()}},{rootMargin:'450px'}):null;
if(observer)observer.observe($('#products'));else loadModel();
choose(floor);route();
