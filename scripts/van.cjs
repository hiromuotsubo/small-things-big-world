// Bake the enamel model on CPU. No WebGL, depth sort or mesh upload at runtime.
// x points forward, y across the axles, z upwards. Length is approximately 1.
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs');
const T=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
const dim=176,rows=144,aa=2,W=dim*aa,H=rows*aa,scale=W/1.24;
const atlas=createCanvas(9*dim,27*rows),tile=createCanvas(W,H);
const g=tile.getContext('2d'),frame=g.createImageData(W,H),out=frame.data;
const depth=new Float32Array(W*H);
async function surface(name){
  const im=await loadImage('scripts/source/'+name+'.webp');
  const p=createCanvas(im.width,im.height).getContext('2d');p.drawImage(im,0,0);
  const data=p.getImageData(0,0,im.width,im.height).data;
  return (x,y,fallback)=>{
    const i=(Math.round(x)+Math.round(y)*im.width)*4;
    return data[i+3]>182?[data[i],data[i+1],data[i+2]]:fallback;
  }
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const black=[39,31,27],cream=[239,212,172],steel=[184,167,142];
function render(angle,side,face,bank){
  depth.fill(-1e3);out.fill(0);
  const c=Math.cos(angle),s=Math.sin(angle),z=.27,zc=Math.sqrt(1-z*z);
  let fixed=false;
  function vertex(x,y,h,rgb,nx,ny,nz,gloss=0){
    // Roll the sprung mass about its longitudinal axis. The running gear
    // belongs to the ground plane, independent of suspension deflection.
    if(!fixed){
      const C=Math.cos(bank),S=Math.sin(bank);
      [y,h]=[y*C-(h-.091)*S,.091+(h-.091)*C+y*S];
      h-=Math.abs(S)*(.091+.075*x);
      [ny,nz]=[ny*C-nz*S,ny*S+nz*C];
    }
    const X=c*x-s*y,Y=s*x+c*y,B=c*nx-s*ny,D=s*nx+c*ny;
    const inv=1/Math.hypot(B,D,nz);
    const light=-.39*B+.49*D+.78*nz;
    const lux=.80+.22*Math.max(0,light)+.06*nz+.03*D;
    const highlight=184*gloss*(.66*Math.max(0,inv*(-.21*B+.804*D+.552*nz))**24+
        .39*Math.max(0,inv*(.59*B+.78*D+.206*nz))**38);
    return [W*.5+X*scale,H*.707+(z*Y-zc*h)*scale,zc*Y+z*h,
      rgb[0]*lux+highlight,rgb[1]*lux+highlight,rgb[2]*lux+highlight];
  }
  function triangle(a,b,d){
    if(!a||!b||!d)return;
    const x=b[0]-a[0],y=b[1]-a[1],u=d[0]-a[0],v=d[1]-a[1];
    const det=x*v-u*y;if(Math.abs(det)<1e-7)return;
    const left=Math.ceil(Math.min(a[0],b[0],d[0])),right=Math.floor(Math.max(a[0],b[0],d[0]));
    const top=Math.ceil(Math.min(a[1],b[1],d[1])),bottom=Math.floor(Math.max(a[1],b[1],d[1]));
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const m=((i-a[0])*v-(j-a[1])*u)/det,n=(x*(j-a[1])-y*(i-a[0]))/det,k=1-m-n;
      if(k<-.0001||m<-.0001||n<-.0001)continue;
      const off=j*W+i,Z=a[2]*k+b[2]*m+d[2]*n;
      if(Z<=depth[off])continue;
      depth[off]=Z;
      for(let f=0;f<3;f++)out[off*4+f]=k*a[f+3]+m*b[f+3]+n*d[f+3];
      out[off*4+3]=255;
    }
  }
  function grid(nx,ny,fn){
    let last=[];
    for(let j=0;j<=ny;j++){
      const row=[];
      for(let i=0;i<=nx;i++){
        row.push(fn(i/nx,j/ny));
        if(j&&i){
          triangle(last[i-1],last[i],row[i]);
          triangle(row[i],row[i-1],last[i-1]);
        }
      }
      last=row;
    }
  }
  // Flat door panels tangent to rounded corners, with a raked windshield.
  const axles=[-.267,.252];
  const profile=[
    [.089,-.453,.452,.20],[.12,-.463,.462,.212],[.254,-.458,.453,.215],
    [.313,-.45,.437,.211],[.329,-.448,.431,.215],[.341,-.448,.423,.21],
    [.448,-.414,.364,.187],[.46,-.422,.369,.192],[.474,-.416,.365,.19],
    [.489,-.399,.348,.177],[.504,-.363,.314,.16],[.51,-.33,.29,.145]];
  function ring(h){
    let j=1;while(j<profile.length-1&&h>profile[j][0])j++;
    return mix(profile[j-1],profile[j],(h-profile[j-1][0])/(profile[j][0]-profile[j-1][0]));
  }
  const r=.062;
  function arch(x,h){
    return h<.198&&axles.some(a=>Math.hypot(x-a,(h-.086)*.96)<.102);
  }
  for(const dir of [-1,1]){
    grid(167,91,(t,v)=>{
      const h=.089+.421*v,[,back,front,width]=ring(h);
      const x=back+r+(front-back-2*r)*t;
      if(arch(x,h))return;
      const rgb=side(314+622*x,346-620*h,h<.319?[181,20,9]:cream);
      return vertex(x,dir*width,h,rgb,0,dir,h>.46?.67:.08,h>.34&&h<.45?.56:.24);
    });
    grid(62,91,(t,v)=>{
      const h=.089+.421*v,[,back,front,width]=ring(h);
      const y=(2*t-1)*(width-r),x=dir===1?front:back;
      const rgb=dir===1?face(220-825*y,534-746*h,h<.294?[180,21,10]:cream):[117,28,13];
      return vertex(x,y,h,rgb,dir,0,h>.33?.46:.1,.32);
    });
    for(const sign of [-1,1])grid(28,91,(t,v)=>{
      const a=t*T/4,h=.089+.421*v,[,back,front,width]=ring(h);
      const nx=dir*Math.sin(a),ny=sign*Math.cos(a);
      const x=(dir===1?front-r:back+r)+r*nx,y=sign*(width-r)+r*ny;
      const base=h<.321-(dir===1?.039*t:0)?[179,24,12]:cream;
      const door=h>.45?cream:side(314+622*x,346-620*h,base);
      const nose=face(220-y*825,534-746*h,base);
      const rgb=dir===1?mix(door,nose,clamp((t-.23)*1.79)):door;
      return vertex(x,y,h,rgb,nx,ny,h>.46?.66:.11,.4);
    });
    // Independent chrome bumpers.
    grid(66,12,(u,v)=>{
      const a=(u-.5)*Math.PI,b=(v-.5)*Math.PI;
      return vertex(dir*(.407+(.073+.012*Math.cos(b))*Math.cos(a)),.214*Math.sin(a),
        .107+.022*Math.sin(b),steel,dir*Math.cos(a)*Math.cos(b),Math.sin(a),Math.sin(b),1);
    });
    fixed=true;
    for(const x of axles){
      // A tyre has two sidewalls, a curved tread, a stamped rim and hub.
      const sections=[[0,.223,steel],[.018,.228,cream],[.032,.219,steel],
        [.044,.213,black],[.052,.215,steel],[.055,.214,cream],[.059,.21,black],
        [.082,.209,black],[.09,.198,[33,25,20]],[.09,.142,[22,18,16]],[.08,.132,black],[0,.132,black]];
      for(let j=1;j<sections.length;j++)grid(36,1,(u,v)=>{
        const [R,Y,col]=sections[j-1+v],a=u*T;
        const metal=j<=6,light=metal?.48:.14;
        return vertex(x+R*Math.cos(a),dir*Y,.091+R*Math.sin(a),col,
          light*Math.cos(a),dir*(metal?.89:.6),light*Math.sin(a),metal?.92:.1);
      });
    }
    fixed=false;
  }
  grid(64,40,(u,v)=>{
    const x=u*2-1,y=v*2-1;
    return vertex(-.02+.35*x,.151*y,.509+.009*(1-x*x)*(1-y*y),
      face(220+108*y,98+62*x,cream),x*.04,y*.15,1,.25);
  });
  // Headlamps and warm inset lenses.
  for(const side of [-1,1])grid(24,10,(u,v)=>{
    const a=T*u,b=Math.PI*.5*v;
    return vertex(.452+.016*Math.cos(b),.131*side+.033*Math.cos(a)*Math.sin(b),
      .191+.032*Math.sin(a)*Math.sin(b),v>.83?steel:[241,226,181],Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),.85);
  });
  g.putImageData(frame,0,0);
}
(async()=>{
  const [a,b]=await Promise.all(['van','headon'].map(surface));
  for(let j=0;j<3;j++)for(let i=0;i<=80;i++){
    render(i*Math.PI/80,a,b,[0,-.088,.088][j]);
    atlas.getContext('2d').drawImage(tile,i%9*dim,(j*9+Math.floor(i/9))*rows,dim,rows);
  }
  fs.writeFileSync('dist/art/turn.webp',atlas.toBuffer('image/webp',89));
})()
