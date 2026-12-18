// Pack the transparent Cycles sheets. Keep each decoded image under 5 MP.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs');
async function pack(key,name,W,H,n,m,w,h,columns,count){
  const dest=createCanvas(w*columns,h*Math.ceil(count/columns)),g=dest.getContext('2d');
  g.imageSmoothingQuality='high';
  let src;
  for(let j=0;j<count;j++){
    if(j%(n*m)===0)src=await loadImage('../bake11/'+key+(key==='walk'?Math.floor(j/(n*m)):'')+'.png');
    g.drawImage(src,j%n*W,Math.floor(j/n)%m*H,W,H,j%columns*w,Math.floor(j/columns)*h,w,h);
  }
  const pixels=g.getImageData(0,0,dest.width,dest.height).data;
  let top=0,bottom=0,left=0,right=0;
  for(let y=0;y<dest.height;y++)for(let x=0;x<dest.width;x++){
    if(pixels[(y*dest.width+x)*4+3]>100){
      if(x%w===0)left++;
      if(x%w===w-1)right++;
      if(y%h===0)top++;
      if(y%h===h-1)bottom++;
    }
  }
  console.log(name,{left,right,top,bottom});
  if(top+bottom+left+right)throw new Error('Check pose bounds');
  fs.writeFileSync('dist/art/'+name+'.webp',dest.toBuffer('image/webp',85));
}
(async()=>{
  await pack("flight","swallow",108,184,13,10,96,164,13,125);
  await pack('climb','grip',172,224,8,8,154,200,8,64);
  await pack('ride','carve',224,178,8,8,204,162,8,64);
  await pack('walk','stride',98,180,10,6,72,132,23,483);
})();
