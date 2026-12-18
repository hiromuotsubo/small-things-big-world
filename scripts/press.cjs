// Drape the existing orange plate over a compressible half fruit. Solve the
// inverse map row by row to preserve the pores, pith and segment boundaries.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs');
const W=448,H=324,N=16;
const sheet=createCanvas(W*4,H*4);
const ctx=sheet.getContext('2d'),tile=ctx.createImageData(W,H);
const clamp=x=>Math.min(1,Math.max(0,x));
function bake(img){
  const c=createCanvas(img.width,img.height).getContext('2d');
  c.drawImage(img,0,0);
  const src=c.getImageData(0,0,img.width,img.height).data;
  for(let j=0;j<N;j++){
    const t=j/(N-1);
    tile.data.fill(0);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const a=(x-W/2)/(W*.492),b=(y/H-.697)/.594;
      const z=Math.sqrt(clamp(1-a*a-b*b));
      // The covered sides give way first. Juice pools at the low centre
      // of the exposed flesh, with a shallow crease along the cut edge.
      const side=Math.exp(-4.9*(b+.17)**2);
      const pinch=t*(.066+.225*side+.018*a);
      const u=a/(1-pinch),edge=Math.exp(-10*(b+.284)**2);
      const pulp=t*(.052*z-.073*u*u+.028*edge*Math.cos(8*u));
      const v=(b-pulp)/(1+t*.112);
      const X=(.5+.493*u)*img.width,Y=(.739+.687*v)*img.height;
      if(X<0||X>=img.width-1||Y<0||Y>=img.height-1)continue;
      const k=4*(Math.floor(X)+img.width*Math.floor(Y)),l=k+4*img.width;
      const f=X%1,g=Y%1;
      const light=1+t*(.14*z-.39*side*Math.abs(u)**2-.075*edge+.034*Math.sin(17*u)*side);
      for(let i=0;i<4;i++){
        const up=src[k+i]*(1-f)+src[k+i+4]*f;
        const down=src[l+i]*(1-f)+src[l+i+4]*f;
        tile.data[(y*W+x)*4+i]=(up*(1-g)+down*g)*(i===3?1:light);
      }
    }
    ctx.putImageData(tile,j%4*W,Math.floor(j/4)*H);
  }
  fs.writeFileSync('dist/art/squeeze.webp',sheet.toBuffer('image/webp',89));
}
loadImage('scripts/source/mandarin.webp').then(bake)
