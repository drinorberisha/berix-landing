(()=>{
 const PI=Math.PI, TAU=2*PI,{cos,sin,sqrt,abs,exp}=Math;
 const ink='#1b1f24',olive='#464e38',stone='#ebe8df',pale='#dfd5c3',gold='#e2a25a',amber='#b77431',back='#f6f4ee';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,x)=>a+(b-a)*x;
 const allCanvases=[],reduce=()=>document.documentElement.classList.contains('quiet');
 let g,view=0;
 function stroke(points,col,width=1,opacity=1,fill){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  g.globalAlpha=opacity;g.lineWidth=width;g.strokeStyle=col;g.stroke();g.globalAlpha=1
 }
 function dot(x,y,r,col,opacity=1,line=0){
  g.beginPath();g.arc(x,y,r,0,TAU);
  g.globalAlpha=opacity;
  if(line){g.strokeStyle=col;g.lineWidth=line;g.stroke()}else{g.fillStyle=col;g.fill()}
  g.globalAlpha=1
 }
 function run(el,draw){
  const ctx=el.getContext('2d');if(!ctx)return;
  const stopped=()=>reduce()||el.hasAttribute('data-paused');
  const target=el.closest('article')||el.parentElement;
  let visible=false,start=0,t=0,x=0,y=0,u=0,v=0,focus=0,over=false,frame=null;
  function schedule(){if(frame===null&&visible&&!document.hidden&&!$('dialog[open]'))frame=requestAnimationFrame(render)}
  function render(ms){
   frame=null;
   if(!visible||document.hidden||$('dialog[open]'))return;
   if(!stopped()&&ms-start<1000/42){schedule();return}
   let d=Math.min(.06,(ms-start)*.001);if(!stopped())t+=d;start=ms;
   u=mix(u,x,.115);v=mix(v,y,.115);focus=mix(focus,+over,.117);
   const w=el.width,h=el.height;g=ctx;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
   g.save();g.translate(w/2,h/2);
   g.lineJoin='round';g.lineCap='round';
   draw(w,h,t,stopped()?0:u,stopped()?0:v,stopped()?0:focus);
   g.restore();
   if(!stopped())schedule()
  }
  function fit(){
   const dpr=Math.min(devicePixelRatio||1,1.9);
   el.width=Math.max(1,Math.floor(el.clientWidth*dpr));el.height=Math.max(1,Math.floor(el.clientHeight*dpr));schedule()
  }
  new ResizeObserver(fit).observe(el);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{rootMargin:'60px'}).observe(el);
  target.addEventListener('pointermove',e=>{const r=target.getBoundingClientRect();over=true;x=(e.clientX-r.left)/r.width*2-1;y=(e.clientY-r.top)/r.height*2-1});
  target.addEventListener('pointerleave',()=>{x=y=0;over=false});
  addEventListener('berixmotion',schedule);document.addEventListener('visibilitychange',schedule);
  new MutationObserver(schedule).observe(document.body,{subtree:true,attributeFilter:['open']});
  if(el.id==='showcase')addEventListener('berixdiagram',schedule);
  allCanvases.push(schedule);fit();return schedule
 }
 function service(w,h,t,mx,my,hover,id){
  const f=Math.min(h/224,w/280);
  g.scale(f,f);
  const pitch=.44+.044*my;
  const yaw=PI*.25+.145*mx+.085*sin(t*.68+id);
  let c=cos(yaw),s=sin(yaw);
  const p=(x,y,z)=>[x*c-y*s,pitch*(x*s+y*c)-z];
  for(let i=-5;i<=5;i++){
   stroke([p(-140,i*24,0),p(140,i*24,0)],olive,.7,.092);
   stroke([p(i*24,-140,0),p(i*24,140,0)],olive,.7,.092);
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   let x=i*(w/f*.45),y=j*72;
   stroke([[x-3,y],[x+3,y]],olive,.8,.4);stroke([[x,y-3],[x,y+3]],olive,.8,.4)
  }
  function block(x,y,z,b,d,height,accent=false,grooves=0){
   const l=x-b/2,r=x+b/2,a=y-d/2,n=y+d/2,m=z+height;
   const edge=accent?'#815427':olive;
   const face=(a,color)=>stroke(a,edge,1,.9,color);
   face([p(l,n,m),p(l,n,z),p(r,n,z),p(r,n,m)],accent?'#c68b45':'#d8d5c8');
   face([p(r,n,m),p(r,n,z),p(r,a,z),p(r,a,m)],accent?'#966330':'#9c9f8b');
   face([p(l,a,m),p(r,a,m),p(r,n,m),p(l,n,m)],accent?'#f4cb8a':back);
   for(let k=1;k<grooves;k++){
    let v=l+b*k/grooves;stroke([p(v,n,z),p(v,n,m)],edge,.69,.78);
    stroke([p(v,n,m),p(v,a,m)],edge,.65,.46);
   }
  }
  if(id===0){
   // Service modules exchange pulses across the central bus.
   const explode=hover*5+sin(t*1.5)*2+separation*30-10;
   for(let i of [-1,1]){
    for(let y of [-3,0,3]){
     stroke([p(-132,y+i*18,1),p(132,y+i*18,1)],olive,.85,.47);
     let v=(t*52+(y+7)*23)%235-118;
     stroke([p(v*i,y+i*18,1),p((v+14)*i,y+i*18,1)],amber,2.5,1)
    }
   }
   block(0,0,-37,102,91,6);
   for(let x of [-1,1])for(let y of [-1,1]){
    let q=sin(t*2+y*2+x*.6);
    block(x*(22+explode*.42),y*(22+explode*.42),-27,39,39,25+q*4,false,x===y?10:0)
   }
   for(let i of [-1,1])for(let j of [-1,1])stroke([p(i*17,j*17,-2),p(i*17,j*17,29+explode)],olive,1.1,.6);
   block(0,0,16+explode,57,57,7);
   block(0,0,25+explode,33,33,16,true);
   for(let k=0;k<4;k++)stroke([p(-10+k*6,-10,41+explode),p(-10+k*6,10,41+explode)],'#875720',.9,.77)
  }else if(id===1){
   const dist=12+separation*40+3*sin(t*1.25)+hover*4;
   for(let i of [-1,1])for(let j of [-1,1])stroke([p(i*38,j*38,-54),p(i*38,j*38,54)],olive,.82,.59);
   for(let layer=-1;layer<=1;layer++){
    let z=layer*dist-5;
    block(0,0,z,93,93,7,layer===0);
    const col=layer===0?'#92622d':olive;
    for(let j=-3;j<=3;j++){
     stroke([p(-38,j*11,z+7),p(38,j*11,z+7)],col,.8,.45);
     let a=74*((t*.37+j*.135+layer*.38+1)%1)-37;stroke([p(a,j*11,z+7),p(a+5,j*11,z+7)],col,2.22,.94);
    }
    for(let n=0;n<4;n++)dot(...p(39-n*5,46.5,z+3.5),1.05,col);
   }
  }else{
   let pts=[];const kLimit=34+separation*30;
   for(let i=0;i<34;i++){
    const y=(i+.5)*2/34-1,r=sqrt(1-y*y),a=i*2.39996+t*.28+mx*.7;
    const k=39+separation*38+sin(t*1.63+i*2)*3+hover*6;
    pts.push([r*cos(a)*k,y*k,r*sin(a)*k])
   }
   const proj=n=>[n[0],n[1]+n[2]*my*.15];
   dot(0,0,77,olive,.25,.7);
   for(let [i,a] of pts.entries()){
    for(let b of pts.slice(i+1)){
     const len=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
     if(len<kLimit+hover*6)stroke([proj(a),proj(b)],olive,.96,.35+.34*a[2]/70)
    }
    if(i%4===0){
     stroke([proj(a),[0,0]],amber,1,.62);
     let q=(t*.55+i*.137)%1;dot(...proj(a).map(v=>v*q),2,amber)
    }
   }
   block(0,0,-11,25,25,22,true);
   for(const a of pts)dot(...proj(a),a[2]/48+2.1,olive)
  }
 }
 // Use the existing projection, lighting and timebase for the three compositions.
 const drawing=$('#service-art'),control=$('#separation');
 let active=Math.max(0,all('.disciplines details').findIndex(d=>d.open)),previous=active,changedAt=-1000;
 let separation=control.valueAsNumber/100;
 const renderService=run(drawing,(w,h,t,mx,my,over)=>{
  const progress=reduce()?1:clamp((performance.now()-changedAt)/660);
  const pivot=progress<.4;
  const amount=pivot?progress/.4:1-(progress-.4)/.6;
  const ease=amount*amount*(3-2*amount);
  g.save();
  g.rotate(ease*(pivot?1:-1)*.25);
  g.scale(1-ease*.92,1-ease*.92);
  service(w,h,t,mx,my,over,pivot?previous:active);
  g.restore();
 });
 control.addEventListener('input',()=>{
  separation=control.valueAsNumber/100;
  renderService?.();
 });
 addEventListener('berixservice',e=>{
  if(active===e.detail)return;
  previous=active;active=e.detail;changedAt=performance.now();
  renderService?.();
 });

 const dots=[];
 function xyz(lon,lat){return [sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat)]}
 const rad=PI/180;
 if(typeof berixLand!=='undefined')berixLand.forEach((pairs,r)=>{
  const lat=(2*r-88)*rad,stride=1.95/cos(lat);
  for(let j=0;j<pairs.length;j+=2)for(let l=Math.ceil(pairs[j]/stride)*stride;l<=pairs[j+1];l+=stride)dots.push(xyz(l*rad,lat))
 });
 const spokes=[[-120,38],[-74,41],[-50,-22],[-2,51],[19,59],[8,47],[29,41],[49,26],[67,40],[78,21],[16,-27],[95,12],[134,-20],[120,36],[-10,32],[15,8],[-99,15],[128,56]].map(([x,y])=>xyz(x*rad,y*rad));
 const arcs=spokes.map((v,i)=>{
  let b=spokes[(i+3)%spokes.length];
  return Array.from({length:58},(_,j)=>{
   let k=j/57,a=v.map((v,n)=>mix(v,b[n],k)),l=(1+.235*sin(PI*k))/Math.hypot(...a);return a.map(x=>x*l)
  })
 });
 function globe(t,x,y){
  let yaw=.08+.32*sin(.29*t)+x*.66,tilt=.449+.23*y;
  const a=cos(yaw),b=sin(yaw),c=cos(tilt),d=sin(tilt);
  function project(q){let z=q[2]*a+q[0]*b;return [(q[0]*a-q[2]*b)*171,(z*d-q[1]*c)*171,z*c+q[1]*d]}
  for(let i=0;i<3;i++)dot(0,0,171+i*9,pale,.3-i*.1,.8);
  for(let k=-4;k<=4;k++){
   let pp=[],qq=[];for(let j=0;j<=92;j++){
    pp.push(project(xyz(j*TAU/92,k*.31)));
    qq.push(project(xyz(k*.35,j*TAU/92)))
   }
   stroke(pp,pale,.7,.095);stroke(qq,pale,.7,.095)
  }
  g.fillStyle=pale;
  for(let q of dots){
   let [u,v,z]=project(q);if(z<0)continue;
   g.globalAlpha=.26+.69*z;
   let r=.68+z*.77;g.fillRect(u-r,v-r,r*2,r*2)
  }
  g.globalAlpha=1;
  for(let i=0;i<arcs.length;i++){
   let path=arcs[i].map(project).filter(([a,b,z])=>z>0);
   if(path.length<6)continue;
   stroke(path,gold,.96,.6);
   const k=(t*.33+i*.19)%1,idx=Math.floor(k*(path.length-1));
   stroke(path.slice(Math.max(0,idx-6),idx+1),gold,1.92,.98);
   dot(...path[idx].slice(0,2),2.4,'#ffe1ab')
  }
  for(const q of spokes){
   const [u,v,z]=project(q);if(z<0)continue;
   dot(u,v,4.7,ink);dot(u,v,3.4,gold);dot(u,v,8+sin(2.8*t+u)*2,gold,.65,1)
  }
 }
 function documents(t,mx,my){
  const k=(t*.26)%1,sweep=sin(t*1.57);
  g.rotate(-.145+mx*.13);
  for(let n=6;n>=0;n--){
   let x=n*16-152,y=-106-n*12-9*sin(t*1.1+n*.4)+my*n*3;
   stroke([[x,y],[x+214,y],[x+214,y+274],[x,y+274]],pale,1,n===0?.95:.5,ink);
   if(n>0)continue;
   g.save();g.translate(x+21,y+23);
   stroke([[0,8],[78,8]],gold,4);stroke([[0,22],[166,22]],pale,1,.5);
   for(let i=0;i<16;i++){
    for(let j=0;j<5;j++){
     let l=13+16*abs(sin(1+i*.55+j*1.23));
     stroke([[j*35,43+i*11],[j*35+l,43+i*11]],pale,2.3,.39+.34*cos(2*i+j))
    }
   }
   let a=Math.floor(k*3)*4+2;
   stroke([[0,43+11*a],[151,43+11*a]],gold,4);
   stroke([[0,54+11*a],[78,54+11*a]],gold,4);
   g.restore()
  }
  g.restore();g.save();
  const x=72+14*sweep+mx*28,y=12+32*cos(t*1.5)+my*31;
  dot(x,y,72,gold,.96,2);dot(x,y,69,ink);dot(x,y,64,pale,.4,.6);
  stroke([[x+51,y+51],[x+101,y+101]],gold,7);
  g.save();g.translate(x,y);g.font='500 14px Jet';g.fillStyle=stone;g.textAlign='center';g.fillText('contract',0,-23);
  g.fillStyle=gold;g.fillText('termination',0,2);
  stroke([[-49,12],[49,12]],gold,1.35);stroke([[-30,27],[30,27]],pale,2,.4);g.restore()
 }
 function signal(t,mx,my){
  // 16 by 8 grid for the 128 instrumented edge nodes.
  let field=[];
  const px=6.8+2.6*sin(t*.92)+mx*3,pz=3.25+1.34*cos(.52*t);
  for(let z=0;z<8;z++)for(let i=0;i<16;i++){
   let u=(i-7.5)*21,v=(z-3.5)*31;
   let a=.413+mx*.22,r=sqrt((i-px)**2+(z-pz)**2);
   let b=exp(-r*r*.56),h=sin(i*.78+t*2+z*.23)*9+cos(t*1.49+z)*11+b*131;
   let p=[u*cos(a)-v*sin(a),(u*sin(a)+v*cos(a))*(.69+.14*my)-h+21,b];
   let n=field.length;field.push(p);
   if(i)stroke([field[n-1],p],pale,.98,.49);if(z)stroke([field[n-16],p],pale,.98,.49);
   stroke([p,[p[0],p[1]+h+38]],b>.25?gold:pale,.87,b>.25?.69:.18)
  }
  for(const [x,y,b] of field){
   dot(x,y,b>.18?3.8:2.32,b>.18?gold:pale);if(b>.74)dot(x,y,8+sin(t*4)*3,gold,.8,.98)
  }
 }
 let startCase=-10;
 const showcase=$('#showcase');
 addEventListener('berixcase',e=>{
  if(view===e.detail)return;view=e.detail;startCase=performance.now();allCanvases.forEach(fn=>fn());
 });
 run(showcase,(w,h,t,mx,my)=>{
  const ratio=Math.min(w,h)/486,stage=reduce()||showcase.hasAttribute('data-paused')?1:clamp((performance.now()-startCase)/720);
  g.scale(ratio,ratio);
  for(let j=0;j<24;j++){
   const a=j*PI/12,r=216;stroke([[r*cos(a),r*sin(a)],[(r+5)*cos(a),(r+5)*sin(a)]],pale,.9,.21)
  }
  let a=1-(1-stage)**3;
  g.beginPath();g.rect(-350,-300,700,600*a);g.clip();
  g.scale(.88+.12*a,.88+.12*a);
  g.save();[globe,documents,signal][view](t,mx,my);g.restore()
 });
 run($('#ribbon'),(w,h,t,mx,my,over)=>{
  for(let i=0;i<61;i++){
   let u=i/60,points=[];
   for(let j=0;j<=132;j++){
    let s=j/132,z=1.252*s*PI*2+t*.46+u*2.21+mx*.43;
    const y=(.27*sin(z)*(.68+.32*sin(s*PI))+.11*cos(s*19+u*4.03-t*.65)+.42*(u-.5)+my*.12*over)*h*.79;
    points.push([w*(s-.5),y])
   }
   stroke(points,i%11===0?amber:olive,Math.max(.72,w/820),.23+.44*sin(u*PI));
   if(i%7===0)dot(...points[Math.floor(((t*.096+i*.283)%1)*132)],w/335,amber)
  }
 })
})();
