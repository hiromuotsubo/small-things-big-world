// Run from the project root with @napi-rs/canvas available.
const {createCanvas,Path2D,DOMMatrix,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync('dist/'+name,'utf8');
async function render(){
  const canvas=createCanvas(800,450);
  const sandbox={document:{querySelector:()=>canvas,createElement:()=>createCanvas(1,1)},Path2D,DOMMatrix};
  const files=[...read('index.html').matchAll(/defer src="(.+?)"/g)].map(m=>m[1]).filter(n=>n!=='main.js');
  const api=vm.runInNewContext(files.map(read).join('\n')+
    '\n;({art,preparePlate,collection,postcards,wordmark,mountain,mountainFrame,sievePose,pennant,setup:(a,b)=>{canvas.width=w=a;canvas.height=h=b;dpr=1}})',sandbox);
  const {collection,postcards,art}=api;
  const sheet=createCanvas(2000,450);
  api.setup(800,450);
  for(const [i,[,draw,names]] of collection.entries()){
    for(const key of names)art[key]??=api.preparePlate(key,await loadImage('dist/art/'+key+'.webp'));
    draw(postcards[i],false);
    sheet.getContext('2d').drawImage(canvas,i%5*400,Math.floor(i/5)*225,400,225);
  }
  fs.writeFileSync('dist/art/previews.webp',sheet.toBuffer('image/webp',88));
  // Compose the social preview with the actual first scene and its lettering.
  api.setup(1200,630);
  // Give the spoon and cabin room to read even in a small social card.
  const p=.316,frame=api.mountainFrame(p,false);
  frame.width=626;
  frame.Y+=77;frame.peakY+=77;
  frame.X=1200-frame.W;frame.peakX=frame.X+.778*frame.W;
  api.mountain(p,false,1,frame);
  const g=canvas.getContext('2d');
  // Plant the exact pennant from Paper Steps on the sugar summit.
  const [cx,cy,angle]=api.sievePose(p,false,frame);
  g.save();g.translate(cx,cy);g.rotate(angle);
  g.translate(.003*frame.width,-.254*frame.width);g.rotate(-.066);
  g.fillStyle='#422f1e';g.fillRect(-1.6,-56,3.2,56);
  g.translate(0,-55);g.scale(-.82,.88);
  api.pennant(.9,1);
  g.restore();
  let y=212;
  for(const [svg] of api.wordmark().matchAll(/<svg.*?<\/svg>/g)){
    const width=598, height=Math.round(width*110/Number(svg.match(/-5 (\d+) 110/)[1]));
    const markup=svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="#142633" `)
      .replace('class="seed"','fill="#e8542e"');
    g.drawImage(await loadImage(Buffer.from(markup)),67,y);
    y+=height+6;
  }
  fs.writeFileSync('dist/share.jpg',canvas.toBuffer('image/jpeg',92));
}
render().catch(error=>{console.error(error);process.exitCode=1});
