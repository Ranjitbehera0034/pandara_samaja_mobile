export type Point = [number, number, number];
export type Face = { points: Point[]; color: string };
export const tau = Math.PI * 2;

export function cross(a: Point, b: Point): Point {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
export function unit(p: Point): Point {
  const len = Math.hypot(...p) || 1;
  return [p[0]/len,p[1]/len,p[2]/len];
}

export class Model {
  faces: Face[] = [];
  face(points: Point[], color: string) {
    this.faces.push({points, color});
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:string) {
    const p:Point[] = Array.from({length:8},(_,i)=>[
      x + (i&1 ? w : -w)/2, y + (i&2 ? h : -h)/2, z + (i&4 ? d : -d)/2,
    ]);
    for (const indices of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]) {
      this.face(indices.map(i=>p[i]),color);
    }
  }
  private join(a: Point[],b: Point[],color:string) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      this.face([a[i],a[j],b[j],b[i]],color);
    }
  }
  frustum(x:number,y:number,z:number,r:number,t:number,h:number,n:number,color:string,angle=0) {
    const ring=(s:number,dy:number):Point[]=>Array.from({length:n},(_,i)=>{
      const a=angle+i*tau/n;
      return [x+s*Math.cos(a),y+dy,z+s*Math.sin(a)];
    });
    const lower=ring(r,-h/2),upper=ring(t,h/2);
    if(r) this.face(lower,color);
    if(t) this.face(upper,color);
    this.join(lower,upper,color);
  }
  rod(a:Point,b:Point,r:number,color:string,n=8) {
    const axis=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
    const right=unit(cross(axis,Math.abs(axis[1])>0.85?[1,0,0]:[0,1,0]));
    const up=cross(axis,right);
    const ring=(p:Point):Point[]=>Array.from({length:n},(_,i)=>{
      const angle=i*tau/n;
      return p.map((c,j)=>c+r*(right[j]*Math.cos(angle)+up[j]*Math.sin(angle))) as Point;
    });
    const start=ring(a),end=ring(b);
    this.face(start,color);
    this.face(end,color);
    this.join(start,end,color);
  }
  ball(x:number,y:number,z:number,r:number,color:string,n=8) {
    let last:Point[]=[];
    const rows=Math.ceil(n/2);
    for(let k=0;k<=rows;k++){
      const lat=Math.PI*(k/rows-.5);
      const ring:Point[]=Array.from({length:n},(_,i)=>[
        x+r*Math.cos(lat)*Math.cos(i*tau/n), y+r*Math.sin(lat), z+r*Math.cos(lat)*Math.sin(i*tau/n),
      ]);
      if(k) this.join(last,ring,color);
      last=ring;
    }
  }
}
