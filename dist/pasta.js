// Interpolate adjacent views of the same 3-D bundle in either direction.
function coilFrames(angle){
  const position=wrap(angle/TAU)*96;
  return {first:Math.floor(position)%96,next:(Math.floor(position)+1)%96,mix:position%1};
}
function woundPasta(angle,length,sway,tension,p){
  const {first,next,mix}=coilFrames(angle);
  function tile(i){
    ctx.drawImage(art.coils,i%12*288,Math.floor(i/12)*243,288,243,-256,-216,512,432);
  }
  ctx.save();tile(first);ctx.globalAlpha=mix;tile(next);ctx.restore();
  // Follow a tangent over the front of the fork. Bend the loose strand
  // under its own weight, keeping the end at the climber's grip.
  const L=length+167;
  // As the strand takes the load, the free end stops wavering.
  const loose=(1-tension)*ease(170,410,L);
  // Damped transverse waves travel from the hand towards the tines.
  const kick=(age,t)=>age>0?Math.sin(98*age)*Math.exp(-26*age)*Math.sin(Math.PI*t):0;
  const at=t=>{
    const ripple=loose*(13*Math.sin(angle*1.25-4*t)+sway*.48);
    const delay=.056*(1-t);
    const wave=39*kick(p-.397-delay,t)-53*kick(p-.898-delay,t);
    const bow=(ripple+.036*sway)*Math.sin(Math.PI*t)+wave;
    return [(sway*t+bow)*ease(30,150,L*t),L*t];
  };
  const pieces=Math.ceil((L-38)/19);
  for(let j=0;j<pieces;j++){
    const [x,y]=at((1-38/L)*j/pieces),[X,Y]=at((1-38/L)*(j+1)/pieces);
    const z=wrap((L-y)/682,2);
    const sample=1124-682*(z>1?2-z:z);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(x-X,Y-y));
    ctx.globalAlpha=ease(0,64,y+9);
    ctx.drawImage(art.noodle,555,sample,90,27,-43,-2,90,Math.hypot(X-x,Y-y)+4);
    ctx.restore();
  }
  const [cx,cy]=at(1-40/L);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.atan2(cx-sway,40));
  ctx.drawImage(art.noodle,555,1202,90,52,-43,0,90,52);ctx.restore();
}

// Wind monotonically. During the swing, the shaft follows the hand's
// vertical arc instead of paying out extra spaghetti just before landing.
function winch(p,drop,pull,base,top,size,home,gripY){
  const slack=size*.15;
  const reach=base-size*.94+slack-home;
  const taken=(base-top-size*.18)*pull;
  const length=(reach*(.118+.882*drop)-taken)*(1-ease(.92,.993,p));
  const offset=(gripY+slack-home-reach+taken)*ease(.39,.45,p)-base*.6*ease(.943,1,p);
  return {length,offset};
}
