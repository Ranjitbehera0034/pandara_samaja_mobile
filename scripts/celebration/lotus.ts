import { Model, Point, tau } from './model';

// Each curved blade has a central fold and a cupped, tapered tip.
export function buildLotus(m:Model) {
  function petal(angle:number, base:number, length:number, lift:number, width:number, colors:string[]) {
    const at = (t:number, u:number): Point => {
      const spread = Math.pow(Math.sin(Math.PI*t),.60) * width;
      const distance = .08 + t*length + .14*Math.sin(t*Math.PI) - spread*u*u*.26;
      const rise = base + lift*(.24*t+.76*t*t) + spread*(u*u*.35+Math.cos(u*3)*.055);
      return [distance*Math.sin(angle)+spread*u*Math.cos(angle),rise,
              distance*Math.cos(angle)-spread*u*Math.sin(angle)];
    };
    for (let i=0;i<colors.length;i++) {
      const a=i/colors.length, b=(i+1)/colors.length;
      for (let j=-3;j<3;j++) {
        const l=j/3,r=(j+1)/3;
        m.face([at(a,l),at(a,r),at(b,r),at(b,l)],colors[i]);
      }
    }
  }
  const layers: [number,number,number,number,number,string[]][] = [
    [9,.04,1.67,.39,.49,['#0A5449','#057866','#0C9D74','#22B897','#82D88F']],
    [9,.12,1.52,.88,.56,['#9B103D','#C31F50','#F5346A','#FF6180','#FF7F94','#FFAC91']],
    [8,.2,1.23,1.32,.52,['#A51940','#D62156','#FF457E','#FF77A0','#FF91B1','#FFB7AD']],
    [7,.36,.86,1.46,.42,['#CE1F55','#EB3566','#FF6492','#FFACC0','#FFA5B5','#FFD7CD']],
  ];
  layers.forEach(([count,base,length,lift,width,colors],row)=>{
    for(let i=0;i<count;i++) {
      petal(i*tau/count+row*.41,base,length,lift+.075*Math.sin(i*5),width,colors);
    }
  });
  m.ball(0,1.22,0,.43,'#FFAC1C',20);
  for(let i=0;i<18;i++){
    const a=i*tau/18;
    const x=.48*Math.sin(a),z=.48*Math.cos(a);
    m.rod([x*.32,.76,z*.32],[x,1.47,z],.018,'#EB860F',5);
    m.ball(x,1.47+.04*Math.sin(i*4),z,.063,'#FFE378',7);
  }
}
