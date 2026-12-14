export const vertexShader = `
attribute vec3 b,c,d; attribute float seed;
uniform float time,shape,burst,px; uniform vec2 mouse;
varying vec3 col; varying float tw;
void main(){
  float s=shape;
  vec3 w=d; w.y+=sin(d.x*1.1+time*1.4)*.45+cos(d.z*1.6+time)*.35;
  vec3 p=mix(position,b,smoothstep(0.,1.,s));
  p=mix(p,c,smoothstep(1.,2.,s));
  p=mix(p,w,smoothstep(2.,3.,s));
  float mid=sin(fract(s)*3.14159);
  p+=vec3(sin(time+seed*40.),cos(time*.8+seed*70.),sin(time*1.2+seed*20.))*(.05+mid*.9*seed);
  p*=1.+burst*(.3+seed*1.2);
  vec4 wp=modelMatrix*vec4(p,1.);
  vec2 off=wp.xy-mouse; float f=smoothstep(1.6,0.,length(off));
  wp.xy+=normalize(off+.0001)*f*.9;
  vec4 mv=viewMatrix*wp;
  gl_Position=projectionMatrix*mv;
  tw=.65+.35*sin(time*2.+seed*90.);
  gl_PointSize=px*(14.+seed*30.+f*20.)/-mv.z;
  float h=clamp(p.x*.16+p.y*.12+.5,0.,1.);
  col=mix(vec3(.37,.9,1.),vec3(.54,.42,1.),smoothstep(0.,.5,h));
  col=mix(col,vec3(1.,.37,.64),smoothstep(.45,.85,h));
  if(seed>.94) col=vec3(1.,.72,.42);
}
`;

export const fragmentShader = `
varying vec3 col; varying float tw;
void main(){
  float d=length(gl_PointCoord-.5);
  if(d>.5) discard;
  gl_FragColor=vec4(col,pow(1.-d*2.,1.6)*tw*.85);
}
`;
