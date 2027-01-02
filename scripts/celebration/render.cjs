// Offline turntable generator. Run with: node scripts/celebration/render.cjs
// Requires the project's TypeScript and Python 3 with Pillow for WebP encoding.
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ts = require('typescript');
const fs = require('node:fs');

require.extensions['.ts'] = (mod, file) => {
  const js = ts.transpileModule(fs.readFileSync(file,'utf8'), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},
  });
  mod._compile(js.outputText,file);
};
const { Model, cross, unit } = require('./model.ts');
const scenes = {
  lotus: [require('./lotus.ts').buildLotus, .49, .93, 3.8, 1.28],
  chariot: [require('./chariot.ts').buildChariot, .24, 1.46, 4.34, 1.55],
  lamp: [require('./lamp.ts').buildLamp, .25, 1.40, 3.92, 1.26],
  flag: [require('./national.ts').buildFlag, .2, 1.4, 3.98, 1.32],
  memory: [require('./national.ts').buildCandle, .22, 1.35, 3.86, 1.3],
  gift: [require('./symbols.ts').buildGift, .25, 1.3, 4, 1.52],
  book: [require('./symbols.ts').buildBook, .23, 1.34, 4.14, 1.3],
  moon: [require('./symbols.ts').buildMoon, .23, 1.34, 3.85, 1.23],
  heart: [require('./symbols.ts').buildHeart, .23, 1.34, 3.85, 1.26],
  harvest: [require('./festive.ts').buildHarvest, .26, 1.38, 4.1, 1.3],
  star: [require('./festive.ts').buildStar, .26, 1.38, 4.1, 1.3],
  globe: [require('./earth.ts').buildGlobe, .22, 1.38, 3.9, 1.3],
  tree: [require('./earth.ts').buildTree, .22, 1.38, 3.9, 1.3],
};

const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// A depth buffer resolves the overlapping petals, raised details and spokes.
// Interpolate screen-space depth using barycentric weights.
function raster(size, triangles, projection) {
  const depth = new Float32Array(size*size).fill(-Infinity);
  const ids = new Int32Array(size*size).fill(-1);
  triangles.forEach(({points},id) => {
    const [[x,y,z],[ax,ay,az],[bx,by,bz]] = points.map(projection);
    const det=(ax-x)*(by-y)-(ay-y)*(bx-x);
    if(Math.abs(det)<1e-7) return;
    const left=Math.max(Math.ceil(Math.min(x,ax,bx)),0),right=Math.min(Math.floor(Math.max(x,ax,bx)),size-1);
    const top=Math.max(Math.ceil(Math.min(y,ay,by)),0),bottom=Math.min(Math.floor(Math.max(y,ay,by)),size-1);
    for(let j=top;j<=bottom;j++) for(let i=left;i<=right;i++){
      const u=((i-x)*(by-y)-(j-y)*(bx-x))/det;
      const v=((j-y)*(ax-x)-(i-x)*(ay-y))/det;
      if(u< -1e-6 || v< -1e-6 || u+v>1.000001) continue;
      const d=z+u*(az-z)+v*(bz-z);
      const index=j*size+i;
      if(d>depth[index]) {depth[index]=d;ids[index]=id;}
    }
  });
  return {depth,ids};
}

function render(scene, angle, size) {
  const [build,pitch,center,span,radius]=scenes[scene];
  const m=new Model();
  build(m);
  // Low plinth with turned gold edges and a glossy enamel inset.
  const steps=[
    [0,.04,.91,.96,'#F7BA55'],[.04,.08,.96,1,'#FFE5A2'],
    [.08,.19,1,1,scene==='lamp'?'#882138':'#0B645D'],
    [.19,.23,1,.99,'#EC982B'],[.23,.26,.99,.97,'#FFDC78'],
    [.26,.27,.97,.91,'#FFF1AC'],[.27,.271,.91,.90,'#D38C30'],
    [.271,.272,.90,.89,'#FFED9D'],[.272,.273,.89,.88,'#8E5B26'],
    [.273,.275,.88,.87,scene==='lamp'?'#A74330':'#28867B'],
  ];
  for(const [lo,hi,r,t,c] of steps)
    m.frustum(0,(lo+hi)/2-.275,0,r*radius,t*radius,hi-lo,64,c);

  const s=Math.sin(angle),c=Math.cos(angle),h=Math.sin(pitch),g=Math.cos(pitch);
  const view=([x,yy,z])=>{
    const d=x*s+z*c,y=yy-center;
    return [x*c-z*s,y*g-d*h,y*h+d*g];
  };
  const key=unit([-.54,.76,.55]);
  const half=unit([key[0],key[1],key[2]+1]);
  const triangles=[];
  for(const face of m.faces){
    const pts=face.points.map(view);
    const rgb=face.color.match(/[a-f0-9]{2}/ig).map(n=>parseInt(n,16));
    const gold=rgb[0]>215 && rgb[1]>125 && rgb[2]<175;
    const fire=(scene==='lamp' && face.points.every(p=>p[1]>=1.24)) ||
      (scene==='memory' && face.points.every(p=>p[1]>=1.9));
    for(let i=2;i<pts.length;i++){
      const points=[pts[0],pts[i-1],pts[i]];
      let normal=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
      if(normal[2]<0) normal=normal.map(v=>-v);
      const diffuse=Math.max(0,dot(key,normal));
      const rim=Math.pow(1-normal[2],3)*Math.max(0,normal[1]*.5+normal[0]);
      const spec=Math.pow(Math.max(0,dot(half,normal)),gold?20:34)*(gold?105:48);
      triangles.push({points,rgb,fire,diffuse,rim,spec,normal});
    }
  }
  const scale=size/span;
  const {depth,ids}=raster(size,triangles,([x,y,z])=>[size/2+x*scale,size/2-y*scale,z]);
  const res=384, shadowScale=res/5;
  // Multiple directions approximate a broad studio softbox.
  const lights=[[-.54,.76,.55],[-.32,.76,.68],[-.65,.57,.55],[-.49,.9,.34],[-.76,.89,.72]].map(dir=>{
    const n=unit(dir),r=unit(cross([0,1,0],n)),u=cross(n,r);
    const proj=p=>[res/2+dot(r,p)*shadowScale,res/2+dot(u,p)*shadowScale,dot(n,p)];
    const shadow=raster(res,triangles,proj);
    return {r,u,n,map:shadow.depth,casters:shadow.ids};
  });
  const out=new Uint8ClampedArray(size*size*4);
  for(let i=0;i<ids.length;i++){
    if(ids[i]<0) continue;
    const {rgb,fire,diffuse,rim,spec,normal}=triangles[ids[i]];
    const x=(i%size-size/2)/scale, y=(size/2-Math.floor(i/size))/scale, z=depth[i];
    let light=0;
    for(const {r,u,n,map,casters} of lights){
      const a=Math.round(res/2+(x*r[0]+y*r[1]+z*r[2])*shadowScale);
      const b=Math.round(res/2+(x*u[0]+y*u[1]+z*u[2])*shadowScale);
      if(casters[b*res+a]===ids[i] || map[b*res+a]<x*n[0]+y*n[1]+z*n[2]+.023) light+=1/lights.length;
    }
    const base=.64+.10*normal[1]+.12*light;
    for(let k=0;k<3;k++){
      const diffuseColor=rgb[k]*(base+diffuse*light*(.53-.048*k));
      out[4*i+k]=fire?rgb[k]+9*normal[2]:diffuseColor+rim*(74-17*k)+spec*light;
    }
    out[4*i+3]=255;
  }
  return Buffer.from(out.buffer);
}

const outDir=path.join(__dirname,'../../assets/celebration');
fs.mkdirSync(outDir,{recursive:true});
for(const scene of process.argv.length>2 ? process.argv.slice(2) : Object.keys(scenes)){
  const frames=[];
  for(let f=0;f<36;f++){
    const angle=(f-17.5)*2*Math.PI/180;
    frames.push(render(scene,angle,672));
  }
  const result=spawnSync('python',[path.join(__dirname,'encode.py'),path.join(outDir,scene)],{
    input:Buffer.concat(frames),maxBuffer:1024*1024,
  });
  if(result.status!==0) throw Error(String(result.stderr || result.error));
  console.log('Rendered',scene);
}
