// Effets spéciaux de scène : particules calculées dans la carte graphique, une trajectoire par particule
import * as T from 'three';
const G=9.81,rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a);
const VS=`attribute vec4 a,b;attribute vec3 c;attribute vec2 g;uniform float T,D,H;varying vec2 q;varying float u,s0,sh;varying vec3 col;
vec3 rot(vec3 v,vec3 k,float an){return v*cos(an)+cross(k,v)*sin(an)+k*dot(k,v)*(1.-cos(an));}
void main(){q=position.xy;col=c;s0=a.y;sh=1.;vec3 v=b.xyz;float L=b.w,age,on=1.;
#if KIND==6
 float bt=a.x*D;age=T-bt;on=step(0.,age);u=clamp((T-D-14.)/4.,0.,1.);on*=step(u,.999);float t=min(age,g.y),k=1.7,e=1.-exp(-k*t),vt=.75+.55*a.y;
 vec3 p=v*e/k;p.y-=vt*(t-e/k);float w=min(t,1.);p.x+=.22*w*sin(t*2.1+a.z*40.);p.z+=.22*w*cos(t*1.7+a.w*40.);float land=step(g.y,age);p.y=mix(p.y,g.x+.012+.02*a.y,land);
 vec3 ax=normalize(vec3(a.y-.5,a.z-.5,a.w-.5)+.001),l;
 #ifdef RIB
 float yy=position.y;l=vec3(position.x*.035+.10*sin(yy*13.+t*7.+a.y*9.)*(1.-land*.4),yy*2.2*(.4+.6*min(age*2.,1.)),.10*cos(yy*11.+t*6.));l=rot(l,ax,a.z*6.+t*.5);if(land>.5)l=vec3(l.x,.01,l.y);
 #else
 l=vec3(position.x*.085,position.y*.05,0.);l=rot(l,ax,a.z*30.+t*(5.+9.*a.y));if(land>.5)l=rot(vec3(position.x*.085,0.,position.y*.05),vec3(0.,1.,0.),a.z*6.);
 #endif
 sh=.55+.45*abs(sin(a.z*30.+t*(5.+9.*a.y)))+land*.1;vec4 mv=modelViewMatrix*vec4(p+l,1.);
#else
 age=mod(T-a.x*L,L);float bt=T-age;on=step(0.,bt)*step(bt,D);u=age/L;vec3 p;
 #if KIND==0
 p=v*age;p.y-=${(G/2).toFixed(3)}*age*age;vec3 vel=v;vel.y-=${G.toFixed(2)}*age;vec4 mv=modelViewMatrix*vec4(p,1.);vec3 mvel=(modelViewMatrix*vec4(vel,0.)).xyz;vec2 d=normalize(mvel.xy+1e-4),n=vec2(-d.y,d.x);float ln=.03+.05*length(mvel.xy);mv.xy+=d*position.y*ln+n*position.x*max(.007,-mv.z*.0009)*(1.2-u*.5);
 #else
 float sz;
 #if KIND==1
 p=v*H*(1.-pow(1.-u,1.55));float w=H*.05*u;p.x+=w*sin(u*7.+a.z*30.+T*5.);p.z+=w*cos(u*6.+a.w*30.+T*4.);sz=H*(.035+.13*sin(3.1416*pow(u,.62)))*(.7+.6*a.y);
 #elif KIND==2
 p=v*H*(1.-exp(-3.2*u))*1.04;p.y+=.25*u;sz=.10+H*.17*pow(u,.75)*(.6+.8*a.y);
 #elif KIND==3
 p=v*H*(1.-exp(-1.9*u))+vec3(.3*sin(a.z*30.+age*.4),1.5*u*u+.1*sin(age),.3*cos(a.w*30.+age*.3));sz=.18+u*2.3*(.6+.8*a.y);
 #else
 p=v*H*(1.-exp(-2.2*u));p.y=.10+.16*a.y+.06*sin(age*.7+a.z*20.);sz=.35+1.5*pow(u,.6)*(.6+.8*a.y);
 #endif
 vec4 mv=modelViewMatrix*vec4(p,1.);float an=a.z*6.28+age*(a.w-.5)*1.2;vec2 r=mat2(cos(an),-sin(an),sin(an),cos(an))*position.xy;
 #if KIND==4
 r=position.xy*vec2(1.,.34);
 #endif
 mv.xy+=r*sz*2.;
 #endif
#endif
 gl_Position=on<.5?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`;
const FS=`uniform float T,D,H,amb;uniform vec3 tint;varying vec2 q;varying float u,s0,sh;varying vec3 col;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 o;
#if KIND==6
 o=vec4(col*(.18+amb*1.1)*sh+tint*.28*sh,1.-u);
 #ifdef MET
 o.rgb+=col*pow(sh,9.)*1.5;
 #endif
#elif KIND==0
 float e=1.-abs(q.x)*2.,f=smoothstep(-.5,.5,q.y);vec3 k=mix(vec3(1.,.93,.78),vec3(1.,.55,.16),smoothstep(.15,.9,u));o=vec4(k*4.2*e*(.25+f)*(1.-u*u),1.);
#else
 float d=length(q)*2.,m=1.-smoothstep(.15,1.,d),z=n(q*4.5+s0*50.+vec2(0.,-u*3.))*.65+n(q*10.+s0*80.)*.35;
 #if KIND==1
 vec3 k=u<.35?mix(vec3(1.,.86,.52),vec3(1.,.5,.1),u/.35):mix(vec3(1.,.5,.1),vec3(.55,.07,.01),(u-.35)/.65);float x=smoothstep(.28,.72,z*(.55+m*.75))*m;o=vec4(k*col*x*(1.-u)*mix(3.6,1.3,smoothstep(0.,.55,u)),1.);
 #else
 float x=m*smoothstep(.12,.8,z+m*.35),f=
 #if KIND==2
 .55*pow(1.-u,1.3)*smoothstep(0.,.03,u);
 #elif KIND==3
 .22*pow(1.-u,1.2)*smoothstep(0.,.04,u);
 #else
 .36*pow(1.-u,1.1)*smoothstep(0.,.05,u);
 #endif
 o=vec4(vec3(.20+amb*.75)+tint*.5,x*f);
 #endif
#endif
 gl_FragColor=o;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const K={spark:0,flame:1,co2:2,jetfog:2,fog:3,low:4,confetti:6,swirl:6};
const PALC={papier:['#ff3b5c','#ffd23b','#2fa8ff','#3bd67a','#ffffff','#ff7ad1'],metal:['#ffd98a','#f4f6fa'],serp:['#ffffff','#ff3b5c','#ffd23b','#2fa8ff']};
const quad=new T.PlaneGeometry(1,1),rib=new T.PlaneGeometry(1,1,1,16);
// Vitesse initiale nécessaire pour atteindre la hauteur voulue malgré la traînée
const vFor=H=>{let lo=1,hi=400;for(let i=0;i<30;i++){const v=(lo+hi)/2,k=1.7,vt=1,t=Math.log(1+v/vt)/k,y=v*(1-Math.exp(-k*t))/k-vt*(t-(1-Math.exp(-k*t))/k);y<H?lo=v:hi=v}return hi};
/* o : {kind,H,D,dir:Vector3,type,colors,mobile,ground(x,z)→y,pos:Vector3} */
export function makeFx(o){const kind=K[o.kind],rb=o.type==='serp',N=Math.round({0:1300,1:190,2:170,3:130,4:150,6:rb?70:o.kind==='swirl'?1700:2300}[kind]*(o.mobile?.6:1)),a=new Float32Array(4*N),b=new Float32Array(4*N),c=new Float32Array(3*N),g=new Float32Array(2*N);
  const dir=o.dir.clone().normalize(),e1=new T.Vector3(Math.abs(dir.x)>.9?0:1,0,Math.abs(dir.x)>.9?1:0).cross(dir).normalize(),e2=dir.clone().cross(e1),v=new T.Vector3(),C=new T.Color(),cols=o.colors?.length?o.colors:PALC[o.type]||PALC.papier;
  const cone=(sp)=>{const r=Math.sqrt(rnd())*sp,t=rnd(Math.PI*2);return v.copy(dir).addScaledVector(e1,Math.cos(t)*r).addScaledVector(e2,Math.sin(t)*r)};let life=0;const vm=kind===6&&o.kind!=='swirl'?vFor(o.H):0;
  for(let i=0;i<N;i++){a.set([rnd(),rnd(),rnd(),rnd()],4*i);let L=1;C.set('#ffffff');
    if(kind===0){const s=Math.sqrt(2*G*o.H)*Math.sqrt(rnd(.35,1));cone(.15).multiplyScalar(s);L=s/G*rnd(.75,1.45)}
    else if(kind===1){cone(.10);L=(.32+.055*o.H)*rnd(.7,1.15);if(o.tone)C.set(o.tone)}
    else if(kind===2){cone(.12);L=rnd(1,1.9)*(o.kind==='jetfog'?1.7:1)}
    else if(kind===3){cone(.16);L=rnd(6,10)}
    else if(kind===4){const t=rnd(Math.PI*2),r=Math.sqrt(rnd(.05,1));v.set(Math.cos(t)*r,0,Math.sin(t)*r);L=rnd(9,13)}
    else{C.set(cols[i%cols.length]);if(o.kind==='swirl'){const t=rnd(Math.PI*2),r=Math.sqrt(rnd())*o.H*.5*1.7;v.set(Math.cos(t)*r,rnd(-.5,1.2),Math.sin(t)*r)}else cone(.32).multiplyScalar(vm*rnd(.4,1));
      // temps de chute jusqu'au sol, trouvé pas à pas
      const k=1.7,vt=.75+.55*a[4*i+1],P=t=>{const e=1-Math.exp(-k*t);return[v.x*e/k,v.y*e/k-vt*(t-e/k),v.z*e/k]};let t=0,p,gy=0;do{t+=.15;p=P(t);gy=o.ground(o.pos.x+p[0],o.pos.z+p[2])-o.pos.y}while((p[1]>gy||t<.3)&&t<40);g.set([gy,t],2*i)}
    b.set([v.x,v.y,v.z,L],4*i);c.set([C.r,C.g,C.b],3*i);life=Math.max(life,L)}
  const src=rb&&kind===6?rib:quad,ge=new T.InstancedBufferGeometry();ge.index=src.index;ge.setAttribute('position',src.attributes.position);ge.setAttribute('a',new T.InstancedBufferAttribute(a,4));ge.setAttribute('b',new T.InstancedBufferAttribute(b,4));ge.setAttribute('c',new T.InstancedBufferAttribute(c,3));ge.setAttribute('g',new T.InstancedBufferAttribute(g,2));ge.instanceCount=N;
  const add=kind<2,df={KIND:kind};if(rb)df.RIB=1;if(o.type==='metal')df.MET=1;
  const mt=new T.ShaderMaterial({defines:df,vertexShader:VS,fragmentShader:FS,uniforms:{T:{value:0},D:{value:o.D},H:{value:o.H},amb:{value:.3},tint:{value:new T.Color(0)}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending});
  const m=new T.Mesh(ge,mt);m.frustumCulled=false;m.renderOrder=add?8:7;m.position.copy(o.pos);m.userData.end=kind===6?o.D+18:o.D+life;m.userData.hot=add;return m}
