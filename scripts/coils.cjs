// Optional authoring step. The browser only needs the resulting WebP.
const {createCanvas}=require('@napi-rs/canvas');
const {writeFileSync}=require('node:fs');
const TAU=2*Math.PI;
function rand(i){
  const v=Math.sin(i*152.37+42.14)*37871.373;
  return v-Math.floor(v);
}
// Coordinates relative to the fork shaft. Build uneven loops in three
// dimensions. Rotate the points as a group, including their surface grain.
function coils(){
  const vertices=[];
  for(let i=-4;i<=4;i++){
    const phase=1.72*i+.68;
    const ring=[];
    for(let n=0;n<84;n++){
      const t=TAU*n/84;
      const radius=126+9*Math.cos(phase)+10*Math.sin(t*2+phase)+4*Math.cos(3*t+2*phase);
      const x=i*43+15*Math.sin(t+.6)+16*Math.sin(t+phase)+11*Math.cos(2*t+phase);
      ring.push([x,radius*Math.sin(t),radius*.94*Math.cos(t),23+1.1*Math.cos(3*t+i)]);
    }
    vertices.push(ring);
  }
  // Inner layers cover the shaft and darken the gaps between outer turns.
  for(let i=-4;i<=4;i++){
    const ring=[];
    for(let n=0;n<54;n++){
      const t=TAU*n/54;
      ring.push([i*40+8*Math.cos(3*t+i),93*Math.sin(t),74*Math.cos(t),25]);
    }
    vertices.push(ring);
  }
  // A loose turn lies diagonally across the more tightly bundled strands.
  for(const [offset,phase] of [[-62,.7],[87,3.56]]){
    const ring=[];
    for(let n=0;n<96;n++){
      const t=TAU*n/96,r=151+9*Math.sin(2*t+phase);
      ring.push([offset+61*Math.sin(t+phase),r*Math.sin(t),r*.95*Math.cos(t),22]);
    }
    vertices.push(ring);
  }
  return vertices;
}
const turns=coils();

// Sweep the round cross section along each segment into a small depth
// buffer. A nearer crossing hides a farther one regardless of winding order.
function spaghettiSurface(width){
  const layer=createCanvas(width,Math.round(width*432/512));
  const S=width/512,W=layer.width=width,H=layer.height=Math.round(432*S);
  const g=layer.getContext('2d');
  const pixels=g.createImageData(W,H),rgba=pixels.data;
  const depth=new Float32Array(W*H),grain=new Float32Array(W*H);
  for(let j=0;j<grain.length;j++)grain[j]=rand(j+3503)-.5;
  function segment(a,b){
    const [ax,ay,az,ar]=a,[bx,by,bz,br]=b;
    const dx=bx-ax,dy=by-ay,dz=bz-az,dr=br-ar;
    const D=dx*dx+dy*dy,inv=1/(D+.000001);
    const r=Math.max(ar,br),norm=D/(D+dz*dz+.000001);
    const x0=Math.max(0,Math.floor(Math.min(ax,bx)-r)),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx)+r));
    const y0=Math.max(0,Math.floor(Math.min(ay,by)-r)),y1=Math.min(H-1,Math.ceil(Math.max(ay,by)+r));
    for(let y=y0;y<=y1;y++){
      const py=y-ay;
      for(let x=x0;x<=x1;x++){
        const px=x-ax,u=(px*dx+py*dy)*inv;
        const v=Math.max(0,Math.min(1,u)),R=ar+v*dr;
        if((px-v*dx)**2+(py-v*dy)**2>R*R)continue;
        // Closest centre on the swept sphere to a ray along Z.
        const h=R*R-(px-u*dx)**2-(py-u*dy)**2;
        const t=Math.max(0,Math.min(1,u+Math.sqrt(Math.max(0,h*norm))*dz*inv));
        const q=(ar+t*dr)**2-(px-t*dx)**2-(py-t*dy)**2;
        if(q>0){
          const j=y*W+x;
          depth[j]=Math.max(depth[j],az+t*dz+Math.sqrt(q));
        }
      }
    }
  }

  return function draw(angle){
    depth.fill(-999);rgba.fill(0);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const ring of turns){
      const project=([x,y,z,r])=>[(256+x)*S,(216+y*c+z*s)*S,(z*c-y*s)*S,r*S];
      let prev=project(ring[ring.length-1]);
      for(const vertex of ring){
        const next=project(vertex);
        segment(prev,next);
        prev=next;
      }
    }
    // Follow the free turn over the top to the front tangent at y=0.
    let last;
    for(let n=0;n<=52;n++){
      const t=Math.PI*(n/52-1);
      const x=54*Math.sin(t)+19*Math.sin(angle+t)*Math.sin(t);
      const point=[(256+x)*S,(216+160*Math.sin(t))*S,161*Math.cos(t)*S,22*S];
      if(last)segment(last,point);
      last=point;
    }
    segment(last,[256*S,306*S,161*S,22*S]);
    // The key light is high and to the left. Sample neighbouring relief
    // for contact shadows, then add a narrow, broken film of reflected light.
    const step=Math.round(12*S),long=Math.round(26*S);
    for(let j=W+1;j<depth.length-W-1;j++){
      const z=depth[j];
      if(z===-999)continue;
      const noise=grain[j];
      const I=(depth[j-1]-depth[j+1])*.5+.21*noise;
      const J=(depth[j-W]-depth[j+W])*.5+.18*grain[j-1];
      const n=1/Math.sqrt(1+I*I+J*J);
      const light=Math.max(0,(.68-.43*I-.59*J)*n);
      const gloss=Math.max(0,(.914-.234*I-.33*J)*n);
      const shade=Math.max(0,Math.min(1,(Math.max(depth[j-step],depth[j-W*step]??-999,(depth[j-(W+1)*long]??-999)-18*S)-z)/(30*S)));
      const bounce=Math.min(1,Math.max(0,z/(115*S)));
      const warm=.48+.29*light+.19*bounce-.29*shade+.122*noise;
      const sheen=(Math.pow(gloss,32)*32+Math.pow(gloss,91)*230*(.58+noise))*bounce*(1-.91*shade);
      const index=j*4;
      rgba[index]=68+188*warm+sheen;
      rgba[index+1]=219*warm-12+sheen;
      rgba[index+2]=Math.max(8,92*warm-42)+sheen*1.13;
      rgba[index+3]=255;
    }
    g.putImageData(pixels,0,0);
    return layer;
  };
}

const W=288,H=243,atlas=createCanvas(12*W,8*H);
const target=atlas.getContext('2d');
const draw=spaghettiSurface(W*2);
target.imageSmoothingQuality='high';
for(let j=0;j<96;j++){
  target.drawImage(draw(j*TAU/96),j%12*W,Math.floor(j/12)*H,W,H);
}
writeFileSync('dist/art/coils.webp',atlas.toBuffer('image/webp',86));
