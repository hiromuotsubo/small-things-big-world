// Sample each measured tread. Reuse the same functions as the live scroll.
const fs=require('node:fs'),vm=require('node:vm');
const model=vm.runInNewContext(['timeline','journey'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+'\n;({stairGait,stairPosition})');
const poses=[];
for(const [delay,side,scale] of [[0,.36,1],[.16,.69,.84],[.33,.44,.94]]){
  const last=model.stairPosition(1,delay);
  for(let j=0;j<=last*12+8;j++){
    let lo=0,hi=1;
    const u=Math.min(last,j/12);
    for(let i=0;i<40;i++){
      const m=(lo+hi)/2;
      if(model.stairPosition(m,delay)<u)lo=m;else hi=m;
    }
    const p=j>last*12?lo+(1-lo)*(j-last*12)/8:lo;
    const {feet,x,B,hip,stride,rest}=model.stairGait(p,delay,side,scale,false);
    poses.push([feet.map(f=>[(f.fx-x)/B*290,(f.fy-hip)/B*290,f.knee]),stride,
      Math.cos(Math.PI*u)*(1-rest),rest,side>.5]);
  }
}
// Two breaths, with both soles pinned to the summit.
const planted=poses[188];
for(let i=1;i<=46;i++)poses.push([...planted,i/46]);
fs.mkdirSync('../bake13',{recursive:true});
fs.writeFileSync('../bake13/poses.json',JSON.stringify(poses));
console.log(poses.length)
