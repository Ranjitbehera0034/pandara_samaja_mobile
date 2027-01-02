import { Model, Point, tau } from './model';

export function buildFlag(m: Model) {
  m.frustum(0, .08, 0, 1, .94, .16, 28, '#B96B29');
  m.frustum(0, .21, 0, .85, .76, .13, 28, '#FFCC63');
  m.frustum(0, .34, 0, .66, .56, .13, 28, '#1B4480');
  m.rod([-.94, .2, 0], [-.94, 3.1, 0], .055, '#FBC862', 12);
  m.rod([-.15, .36, 0], [-.94, .36, 0], .09, '#C58B39');
  m.ball(-.94, 3.13, 0, .1, '#FFE19A', 12);
  // Cloth is 3:2 with an evenly divided tricolour and 24-spoke wheel.
  const cloth = (x: number, y: number, relief = 0): Point => [
    .16+x, 2.19+y + .065*Math.sin((x+1.08)*3), .19*Math.sin((x+1.08)*3.5)+relief,
  ];
  ['#138808','#FFFFFF','#FF9933'].forEach((color,row) => {
    for(let i=0;i<36;i++) {
      const x=-1.08+.06*i, y=(row-1.5)*.48;
      m.face([cloth(x,y),cloth(x+.06,y),cloth(x+.06,y+.48),cloth(x,y+.48)],color);
    }
  });
  const wheel=(a:number,r:number)=>cloth(r*Math.cos(a),r*Math.sin(a),.012);
  for(let i=0;i<24;i++) {
    const a=tau*i/24, b=tau*(i+1)/24;
    m.face([wheel(a,.216),wheel(b,.216),wheel(b,.196),wheel(a,.196)],'#000080');
    m.rod(wheel(a,0),wheel(a,.2),.006,'#000080',4);
  }
  m.ball(.16,cloth(0,0)[1],cloth(0,0)[2]+.018,.034,'#000080');
}

export function buildCandle(m: Model) {
  m.frustum(0,.12,0,1.02,.89,.24,32,'#9F6331');
  m.frustum(0,.27,0,.89,1,.06,32,'#F1CE87');
  m.frustum(0,.37,0,1,1.08,.14,32,'#C58B51');
  m.frustum(0,.46,0,1.09,1.06,.05,32,'#FDE6A4');
  m.frustum(0,1.12,0,.58,.54,1.31,28,'#FFF5DC');
  for (const y of [.61,.71,1.47]) m.frustum(0,y,0,.586,.582,.035,32,'#E4B55D');
  m.frustum(0,1.74,0,.55,.48,.14,32,'#FFDA86');
  m.rod([0,1.77,0],[0,2,0],.038,'#543823');
  m.frustum(0,2.1,0,.04,.31,.37,16,'#FF8724');
  m.frustum(0,2.68,0,.31,.004,.8,16,'#FFE263');
  m.ball(0,2.24,.17,.175,'#FFF8D5',16);
}
