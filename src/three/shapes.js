export function createShapes(N) {
  const shapes = [0,1,2,3].map(() => new Float32Array(N * 3));
  const seed = new Float32Array(N);
  const R = () => Math.random() - .5, TAU = Math.PI * 2;
  for(let i=0;i<N;i++){
  const k=i*3; seed[i]=Math.random();
  // sphere
  const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), a=i*2.39996, s=i%9?2.6:2.6+Math.random()*.9;
  shapes[0].set([Math.cos(a)*r*s,y*s,Math.sin(a)*r*s],k);
  // torus knot
  const t=Math.random()*TAU, q=2+Math.cos(3*t);
  shapes[1].set([q*Math.cos(2*t)*.95+R()*.45,q*Math.sin(2*t)*.95+R()*.45,Math.sin(3*t)*1.2+R()*.45],k);
  // galaxy, tilted toward the viewer
  const d=Math.pow(Math.random(),1.6)*4.5, g=(i%3)*TAU/3+d*1.3+R()*.6, gy=R()*.5*(1-d/5), gz=Math.sin(g)*d;
  shapes[2].set([Math.cos(g)*d,gy*.8-gz*.55,gz*.8+gy*.55],k);
  // wave grid
  shapes[3].set([R()*14,-1.8,R()*8],k);
}
  return { shapes, seed };
}
