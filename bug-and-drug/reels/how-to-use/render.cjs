// node render.cjs frames <from> <to> <outdir>  (four pictures per 30 fps frame, half-frame shutter; blur.py merges them)  |  node render.cjs shots <file.png> t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [mode,...a]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),big=mode=='frames',p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:big?3:1});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>{console.log('ERR',e.stack);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,'index.html'));await p.evaluate(async()=>{await window.ready;window.init()});
const grab=async(t,f)=>{await p.evaluate(t=>render(t),t);await p.screenshot({path:f,type:'jpeg',quality:96})};
if(big){const [f,t,o]=a;fs.mkdirSync(o,{recursive:true});for(let i=+f;i<+t;i++)await grab(Math.floor(i/4)/30+i%4/240,`${o}/${String(i).padStart(5,'0')}.jpg`)}
else{const [out,...ts]=a,d=fs.mkdtempSync(require('os').tmpdir()+'/sh');let i=0;for(const t of ts)await grab(+t,`${d}/${String(i++).padStart(3,'0')}.jpg`);require('child_process').execSync(`montage ${d}/*.jpg -resize 280x -tile ${process.env.COL||9}x -geometry +4+4 ${out}`)}
await b.close()})()
