// Run from the project root with @napi-rs/canvas available.
const {createCanvas,Path2D,DOMMatrix,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync('dist/'+name,'utf8');
async function render(){
  const canvas=createCanvas(800,450);
  const sandbox={document:{querySelector:()=>canvas,createElement:()=>createCanvas(1,1)},Path2D,DOMMatrix};
  const files=[...read('index.html').matchAll(/defer src="(.+?)"/g)].map(m=>m[1]).filter(n=>n!=='main.js');
  const api=vm.runInNewContext(files.map(read).join('\n')+
    '\n;({art,collection,postcards,wordmark,setup:(a,b)=>{canvas.width=w=a;canvas.height=h=b;dpr=1}})',sandbox);
  const {collection,postcards,art}=api;
  const sheet=createCanvas(2000,450);
  api.setup(800,450);
  for(const [i,[,draw,names]] of collection.entries()){
    for(const key of names)art[key]??=await loadImage('dist/art/'+key+'.webp');
    draw(postcards[i],false);
    sheet.getContext('2d').drawImage(canvas,i%5*400,Math.floor(i/5)*225,400,225);
  }
  fs.writeFileSync('dist/art/previews.webp',sheet.toBuffer('image/webp',88));
}
render().catch(error=>{console.error(error);process.exitCode=1});
