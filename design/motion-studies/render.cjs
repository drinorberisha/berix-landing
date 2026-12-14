const {chromium}=require('playwright-core'),fs=require('fs'),sharp=require('sharp'),path=require('path'),{spawn}=require('child_process'),esbuild=require('esbuild');
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'berix-film-'))+path.sep;
console.log('Review renders in',dir);
const args=process.argv.slice(2),film=args.includes('film'),videoW=1440,FPS=30, W=film?videoW:1120,H=W*5/8;
(async()=>{
 const lib=await esbuild.build({entryPoints:['src/landing/mechanisms.js'],format:'iife',globalName:'Custom',bundle:true,write:false,minify:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:W,height:H}});
  p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))});
  await p.setContent('<canvas></canvas>');
  await p.addScriptTag({content:lib.outputFiles[0].text});
  for(const [id,frames,poster] of [['payroll',[0,1.75,2.5,4,5.65,7.9,9.88,11.7,13.6,14.8],11.45],['legal',[0,1.5,3.3,5.1,6.7,8.2,9.88,11.7,13.5,14.6],9.88],['edge',[0,2.7,4.5,6.3,7.8,9.1,10.53,11.7,12.64,14.7],7.17]]){
   if(args.length&&!args.includes(id)&&!args.includes('all'))continue;
   await p.evaluate(({id,W,H})=>{globalThis.model?.dispose();const canvas=document.querySelector('canvas');globalThis.model=Custom.buildScene(canvas,id,true);model.resize(W,H);globalThis.frame=(t,q)=>{model.draw(t);return canvas.toDataURL('image/jpeg',q).split(',')[1]}},{id,W,H});
   const shot=async(t,q=.959)=>Buffer.from(await p.evaluate(([time,quality])=>frame(time,quality),[t,q]),'base64');
   const start=Date.now();
   if(!film){
    const tiles=[];
    for(let i=0;i<frames.length;i++){const jpg=await shot(frames[i]);fs.writeFileSync(dir+id+i+'.jpg',jpg);tiles.push({input:await sharp(jpg).resize(464,290).toBuffer(),left:i%2*468,top:Math.floor(i/2)*294})}
    await sharp({create:{width:932,height:1466,channels:3,background:'#ccc'}}).composite(tiles).jpeg({quality:91}).toFile(dir+id+'-sheet.jpg');
   }else{
    await sharp(await shot(poster,.993)).resize(1200).webp({quality:91}).toFile(dir+id+'.webp');
    let ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(FPS),'-f','image2pipe','-i','-','-an','-c:v','libx264','-threads','6','-preset','medium','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-crf','18','-maxrate','2800k','-bufsize','3400k','-g','30','-movflags','+faststart',dir+id+'.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']});
    let done=new Promise(r=>ff.on('exit',r));
    for(let i=0;i<FPS*16;i++){
     const jpeg=await shot(i/FPS,.971);if(!ff.stdin.write(jpeg))await new Promise(r=>ff.stdin.once('drain',r));
     if(i%120===0)console.log(id,i,Date.now()-start);
    }
    ff.stdin.end();if(await done)throw Error('render failed')
   }
   console.log(id,'done',Date.now()-start);
  }
 }finally{await b.close()}
})().catch(e=>{console.error((e.stack||e.message).slice(0,650));process.exit(1)})
