// Effets spéciaux de scène : particules calculées dans la carte graphique, une trajectoire par particule
import * as T from 'three';
import {VOL,FOND,AJOUT,VL} from './lots.js';
const G=9.81,rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a);
const VS=`attribute vec4 a,b;attribute vec3 c;attribute vec2 g;uniform float T,D,H;varying vec2 q;varying float u,s0,sh,dz;varying vec3 col;
vec3 rot(vec3 v,vec3 k,float an){return v*cos(an)+cross(k,v)*sin(an)+k*dot(k,v)*(1.-cos(an));}
void main(){q=position.xy;col=c;s0=a.y;sh=1.;vec3 v=b.xyz;float L=b.w,age,on=1.,mvz=0.;
#if KIND==6
 float bt=a.x*D;age=T-bt;on=step(0.,age);u=clamp((T-D-14.)/4.,0.,1.);on*=step(u,.999);float t=min(age,g.y),k=1.7,e=1.-exp(-k*t),vt=.75+.55*a.y;
 vec3 p=v*e/k;p.y-=vt*(t-e/k);float w=min(t,1.);p.x+=.22*w*sin(t*2.1+a.z*40.);p.z+=.22*w*cos(t*1.7+a.w*40.);float land=step(g.y,age);p.y=mix(p.y,g.x+.012+.02*a.y,land);
 vec3 ax=normalize(vec3(a.y-.5,a.z-.5,a.w-.5)+.001),l;
 #ifdef RIB
 float yy=position.y;l=vec3(position.x*.035+.10*sin(yy*13.+t*7.+a.y*9.)*(1.-land*.4),yy*2.2*(.4+.6*min(age*2.,1.)),.10*cos(yy*11.+t*6.));l=rot(l,ax,a.z*6.+t*.5);if(land>.5)l=vec3(l.x,.01,l.y);
 #else
 l=vec3(position.x*.085,position.y*.05,0.);l=rot(l,ax,a.z*30.+t*(5.+9.*a.y));if(land>.5)l=rot(vec3(position.x*.085,0.,position.y*.05),vec3(0.,1.,0.),a.z*6.);
 #endif
 sh=.55+.45*abs(sin(a.z*30.+t*(5.+9.*a.y)))+land*.1;vec4 mv=modelViewMatrix*vec4(p+l,1.);mvz=mv.z;
#else
 age=mod(T-a.x*L,L);float bt=T-age;on=step(0.,bt)*step(bt,D);u=age/L;vec3 p;
 #if KIND==0
 p=v*age;p.y-=${(G/2).toFixed(3)}*age*age;vec3 vel=v;vel.y-=${G.toFixed(2)}*age;vec4 mv=modelViewMatrix*vec4(p,1.);vec3 mvel=(modelViewMatrix*vec4(vel,0.)).xyz;vec2 d=normalize(mvel.xy+1e-4),n=vec2(-d.y,d.x);float ln=.03+.05*length(mvel.xy);mv.xy+=d*position.y*ln+n*position.x*max(.007,-mv.z*.0009)*(1.2-u*.5);
 #else
 float sz;
 #if KIND==2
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
 mvz=mv.z;
#endif
 dz=-mvz;gl_Position=on<.5?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`;
const FS=`uniform float T,D,H,amb;uniform vec3 tint;varying vec2 q;varying float u,s0,sh,dz;varying vec3 col;${FOND}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 o;
#if KIND==6
 o=vec4(col*(.18+amb*1.1)*sh+tint*.28*sh,(1.-u)*step(.1,fond(dz,.02)));if(o.a<.01)discard;
 #ifdef MET
 o.rgb+=col*pow(sh,9.)*1.5;
 #endif
#elif KIND==0
 float e=1.-abs(q.x)*2.,f=smoothstep(-.5,.5,q.y);vec3 k=mix(vec3(1.,.93,.78),vec3(1.,.55,.16),smoothstep(.15,.9,u));o=vec4(k*4.2*e*(.25+f)*(1.-u*u),fond(dz,.06));
#else
 float d=length(q)*2.,m=1.-smoothstep(.15,1.,d),z=n(q*4.5+s0*50.+vec2(0.,-u*3.))*.65+n(q*10.+s0*80.)*.35;
 float x=m*smoothstep(.12,.8,z+m*.35),f=
 #if KIND==2
 .55*pow(1.-u,1.3)*smoothstep(0.,.03,u);
 #elif KIND==3
 .22*pow(1.-u,1.2)*smoothstep(0.,.04,u);
 #else
 .36*pow(1.-u,1.1)*smoothstep(0.,.05,u);
 #endif
 o=vec4(vec3(.20+amb*.75)+tint*.5,x*f);if(o.a<.003)discard;o.a*=fond(dz,.5);
#endif
 gl_FragColor=o;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* Flamme : une seule nappe tournée vers l'œil. Le jet part de la buse, s'élargit, se déchire en langues, puis se détache et s'éteint. */
const FV=`uniform float T,D,H;uniform vec3 dir;varying vec2 p;varying float dz;void main(){vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 ax=mat3(modelViewMatrix)*dir,e=normalize(o.xyz+ax*H*.5),s=cross(ax,e);float l=length(s);s=l>1e-3?s/l:vec3(1.,0.,0.);vec3 up=normalize(cross(e,s));if(dot(up,ax)<0.)up=-up;
 /* vue du dessus : la nappe se ramasse en boule au lieu de s'écraser */
 float k=max(l,.3);vec3 a=normalize(ax*l+up*(1.-l)*.6+1e-5)*k;p=vec2(position.x*.84,position.y*1.36+.62);vec3 q=o.xyz+a*(p.y*H)+s*(p.x*H);dz=-q.z;gl_Position=T<0.||T>D+.9?vec4(2.,2.,2.,1.):projectionMatrix*vec4(q,1.);}`;
const FF=`uniform float T,D,H,sd;uniform vec3 tone;varying vec2 p;varying float dz;${FOND}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.;a*=.5;}return s;}
void main(){float R=sqrt(H/4.),y=p.y,hy=clamp(y,0.,1.3),fr=1.12*(1.-exp(-T*6./R)),tl=max(0.,T-D)*1.55/R,off=smoothstep(.05,.62,(T-D)/R);
 if(y<-.03||y>fr+.16)discard;float rise=T*(2.5/R);vec2 g=vec2(p.x*3.4,y*2.3-rise)+sd;
 float w1=fb(g*1.15+vec2(0.,-rise*.25)),w2=fb(g*1.25+vec2(5.2,1.3-rise*.15));
 /* balancement lent, plus fort en haut */
 float x=p.x+(w1-.47)*.30*smoothstep(.06,.9,hy)+.018*sin(T*9.+y*7.+sd)*hy;
 float rad=.014+.052*smoothstep(0.,.16,hy)+.088*smoothstep(.1,.72,hy);rad*=1.-.42*smoothstep(.78,1.18,hy);
 float d=abs(x)/rad;vec2 k=vec2(x*7.5,y*4.2-rise*1.9)+vec2(w1,w2)*1.9+sd*3.;float f=fb(k),f2=fb(k*2.3+vec2(3.,-rise*1.4));
 /* langues : le bord et le sommet se déchirent, le pied reste net */
 float tear=mix(.12,1.25,smoothstep(.04,.75,hy)),e=1.-d*d*.82+(f-.5)*tear*1.9+(f2-.5)*tear*.75;
 e-=smoothstep(fr-.42,fr+.12,y)*1.55;e-=(1.-smoothstep(tl-.05,tl+.22,y))*step(D,T)*2.2;e-=off*1.35;
 float m=smoothstep(.02,.5,e);if(m<.004)discard;
 float c=clamp(e*.62-hy*.30+(f2-.5)*1.05+(f-.5)*.5+.10,0.,1.);
 vec3 ro=vec3(.55,.045,.004),or=vec3(1.55,.36,.03),ja=vec3(2.0,.76,.08),cl=vec3(2.35,1.3,.32);
 vec3 k3=mix(ro,or,smoothstep(.0,.32,c));k3=mix(k3,ja,smoothstep(.28,.66,c));k3=mix(k3,cl,smoothstep(.72,1.,c)*.8);
 /* gaz bleuté à la sortie de la buse */
 k3=mix(k3,vec3(.35,.5,1.5),(1.-smoothstep(.0,.05,hy))*.45);float s=fond(dz,.4);
 gl_FragColor=vec4(k3*tone*m*(.55+.75*f)*s*1.25,m*.8*s);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const K={spark:0,flame:1,co2:2,jetfog:2,fog:3,low:4,confetti:6,swirl:6};
const PALC={papier:['#ff3b5c','#ffd23b','#2fa8ff','#3bd67a','#ffffff','#ff7ad1'],metal:['#ffd98a','#f4f6fa'],serp:['#ffffff','#ff3b5c','#ffd23b','#2fa8ff']};
const quad=new T.PlaneGeometry(1,1),rib=new T.PlaneGeometry(1,1,1,16);
// Vitesse initiale nécessaire pour atteindre la hauteur voulue malgré la traînée
const vFor=H=>{let lo=1,hi=400;for(let i=0;i<30;i++){const v=(lo+hi)/2,k=1.7,vt=1,t=Math.log(1+v/vt)/k,y=v*(1-Math.exp(-k*t))/k-vt*(t-(1-Math.exp(-k*t))/k);y<H?lo=v:hi=v}return hi};
/* Formes gardées en mémoire : relancer un effet ne recalcule rien. Matières gardées aussi : aucune compilation pendant le show. */
const GEO=new Map(),MAXG=36;function forme(k,f){let e=GEO.get(k);if(e)GEO.delete(k);else{e={g:f(),n:0};if(GEO.size>=MAXG)for(const[q,x]of GEO)if(!x.n){x.g.dispose();GEO.delete(q);break}}GEO.set(k,e);e.n++;return e}
const matiere=(df,add)=>new T.ShaderMaterial({defines:df,vertexShader:VS,fragmentShader:FS,uniforms:{T:{value:-1},D:{value:1},H:{value:1},amb:{value:.3},tint:{value:new T.Color(0)},...VOL},transparent:true,depthWrite:false,side:T.DoubleSide,...(add?AJOUT:{blending:T.NormalBlending})});
const feu=()=>new T.ShaderMaterial({vertexShader:FV,fragmentShader:FF,uniforms:{T:{value:-1},D:{value:1},H:{value:1},sd:{value:0},dir:{value:new T.Vector3(0,1,0)},tone:{value:new T.Color(1,1,1)},amb:{value:.3},tint:{value:new T.Color(0)},...VOL},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
/* Prépare tous les effets une fois, hors champ, avant le premier tir */
let garde=null,vus=0;export function chauffe(on){if(!on||vus>2)return null;if(!garde){garde=new T.Group();garde.layers.set(VL);const g=new T.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(const[k,n]of[['a',4],['b',4],['c',3],['g',2]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n).fill(1),n));g.instanceCount=1;
    for(const[df,add]of[[{KIND:0},1],[{KIND:2}],[{KIND:3}],[{KIND:4}],[{KIND:6}],[{KIND:6,RIB:1}],[{KIND:6,MET:1}]]){const m=new T.Mesh(g,matiere(df,add));garde.add(m)}garde.add(new T.Mesh(quad,feu()));garde.children.forEach(m=>{m.frustumCulled=false;m.layers.set(VL)})}vus++;return garde}
/* o : {kind,H,D,dir:Vector3,type,colors,mobile,ground(x,z)→y,pos:Vector3} */
export function makeFx(o){if(o.kind==='flame')return makeFeu(o);return makePart(o)}
function makePart(o){const kind=K[o.kind],rb=o.type==='serp',N=Math.round({0:1100,2:120,3:90,4:100,6:rb?70:o.kind==='swirl'?1700:2300}[kind]*(o.mobile?.6:1)),add=kind<2;let life=0;
  const cle=[o.kind,o.type||'',N,o.H,o.dir.toArray().map(v=>v.toFixed(2)),(o.colors||[]).join(),kind===6?o.pos.toArray().map(v=>v.toFixed(1)):(o.seed||0)%3].join('|');
  const E=forme(cle,()=>{const a=new Float32Array(4*N),b=new Float32Array(4*N),c=new Float32Array(3*N),g=new Float32Array(2*N);
  const dir=o.dir.clone().normalize(),e1=new T.Vector3(Math.abs(dir.x)>.9?0:1,0,Math.abs(dir.x)>.9?1:0).cross(dir).normalize(),e2=dir.clone().cross(e1),v=new T.Vector3(),C=new T.Color(),cols=o.colors?.length?o.colors:PALC[o.type]||PALC.papier;
  const cone=(sp)=>{const r=Math.sqrt(rnd())*sp,t=rnd(Math.PI*2);return v.copy(dir).addScaledVector(e1,Math.cos(t)*r).addScaledVector(e2,Math.sin(t)*r)};const vm=kind===6&&o.kind!=='swirl'?vFor(o.H):0;
  for(let i=0;i<N;i++){a.set([rnd(),rnd(),rnd(),rnd()],4*i);let L=1;C.set('#ffffff');
    if(kind===0){const s=Math.sqrt(2*G*o.H)*Math.sqrt(rnd(.35,1));cone(.15).multiplyScalar(s);L=s/G*rnd(.75,1.45)}
    else if(kind===2){cone(.12);L=rnd(1,1.9)*(o.kind==='jetfog'?1.7:1)}
    else if(kind===3){cone(.16);L=rnd(6,10)}
    else if(kind===4){const t=rnd(Math.PI*2),r=Math.sqrt(rnd(.05,1));v.set(Math.cos(t)*r,0,Math.sin(t)*r);L=rnd(9,13)}
    else{C.set(cols[i%cols.length]);if(o.kind==='swirl'){const t=rnd(Math.PI*2),r=Math.sqrt(rnd())*o.H*.5*1.7;v.set(Math.cos(t)*r,rnd(-.5,1.2),Math.sin(t)*r)}else cone(.32).multiplyScalar(vm*rnd(.4,1));
      // temps de chute jusqu'au sol, trouvé pas à pas
      const k=1.7,vt=.75+.55*a[4*i+1],P=t=>{const e=1-Math.exp(-k*t);return[v.x*e/k,v.y*e/k-vt*(t-e/k),v.z*e/k]};let t=0,p,gy=0;do{t+=.15;p=P(t);gy=o.ground(o.pos.x+p[0],o.pos.z+p[2])-o.pos.y}while((p[1]>gy||t<.3)&&t<40);g.set([gy,t],2*i)}
    b.set([v.x,v.y,v.z,L],4*i);c.set([C.r,C.g,C.b],3*i);life=Math.max(life,L)}
  const src=rb&&kind===6?rib:quad,ge=new T.InstancedBufferGeometry();ge.index=src.index;ge.setAttribute('position',src.attributes.position);ge.setAttribute('a',new T.InstancedBufferAttribute(a,4));ge.setAttribute('b',new T.InstancedBufferAttribute(b,4));ge.setAttribute('c',new T.InstancedBufferAttribute(c,3));ge.setAttribute('g',new T.InstancedBufferAttribute(g,2));ge.instanceCount=N;ge.userData.life=life;return ge});life=E.g.userData.life;
  const df={KIND:kind};if(rb)df.RIB=1;if(o.type==='metal')df.MET=1;const mt=matiere(df,add);mt.uniforms.D.value=o.D;mt.uniforms.H.value=o.H;
  const m=new T.Mesh(E.g,mt);m.frustumCulled=false;m.layers.set(VL);m.renderOrder=add?8:7;m.position.copy(o.pos);m.userData={end:kind===6?o.D+18:o.D+life,hot:add,fin(){E.n--;mt.dispose()}};return m}
function makeFeu(o){const mt=feu(),U=mt.uniforms;U.D.value=o.D;U.H.value=o.H;U.sd.value=((o.seed||0)*7.31)%60;U.dir.value.copy(o.dir).normalize();if(o.tone)U.tone.value.set(o.tone);const m=new T.Mesh(quad,mt);m.frustumCulled=false;m.layers.set(VL);m.renderOrder=8;m.position.copy(o.pos);m.userData={end:o.D+.95,hot:true,fin(){mt.dispose()}};return m}
