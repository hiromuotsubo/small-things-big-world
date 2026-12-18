// Export the site's original vector artwork at platform-specific sizes.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs');
const save=(name,data)=>fs.writeFileSync('dist/'+name,data);
async function icons(){
  const source=fs.readFileSync('dist/favicon.svg','utf8');
  const frames=[];
  for(const size of [16,32,48,180,192,512]){
    const svg=size===16?source.replace(/<g .*<\/g>/,''):source;
    const img=await loadImage(Buffer.from(svg.replace('<svg ',`<svg width="${size}" height="${size}" `)));
    const canvas=createCanvas(size,size),g=canvas.getContext('2d');
    if(size>=180){
      g.fillStyle='#102837';g.fillRect(0,0,size,size);
      g.drawImage(img,size*.08,size*.08,size*.84,size*.84);
    }else g.drawImage(img,0,0);
    const png=canvas.toBuffer('image/png');
    if(size<=48)frames.push({size,png});
    if(size>=32&&size!==48)save(size===180?'apple-touch-icon.png':'icon-'+size+'.png',png);
  }
  const header=Buffer.alloc(6+frames.length*16);
  header.writeUInt16LE(1,2);header.writeUInt16LE(frames.length,4);
  let offset=header.length;
  frames.forEach(({size,png},i)=>{
    const entry=6+i*16;
    header[entry]=header[entry+1]=size;
    header.writeUInt16LE(1,entry+4);header.writeUInt16LE(32,entry+6);
    header.writeUInt32LE(png.length,entry+8);header.writeUInt32LE(offset,entry+12);
    offset+=png.length;
  });
  save('favicon.ico',Buffer.concat([header,...frames.map(f=>f.png)]));
}
icons().catch(error=>{console.error(error);process.exitCode=1});
