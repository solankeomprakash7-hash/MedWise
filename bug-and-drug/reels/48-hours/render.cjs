// node render.cjs frames <from> <to> <outdir>   |   node render.cjs shots <file.png> t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [mode,...a]=process.argv.slice(2);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>{console.log('ERR',e.stack);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,'index.html')+'?sub='+(process.env.SUB||5));await p.evaluate(async()=>{await window.ready;window.init()});
const grab=t=>p.evaluate(t=>{render(t);return cv.toDataURL('image/jpeg',.95).split(',')[1]},t);
if(mode=='frames'){const [f,t,o]=a;fs.mkdirSync(o,{recursive:true});for(let i=+f;i<+t;i++)fs.writeFileSync(`${o}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(await grab(i/30),'base64'))}
else{const [out,...ts]=a,d=fs.mkdtempSync(require('os').tmpdir()+'/sh');ts.forEach(()=>0);let i=0;for(const t of ts)fs.writeFileSync(`${d}/${String(i++).padStart(3,'0')}.jpg`,Buffer.from(await grab(+t),'base64'));require('child_process').execSync(`montage ${d}/*.jpg -resize 300x -tile ${process.env.COL||8}x -geometry +4+4 ${out}`)}
await b.close()})()
