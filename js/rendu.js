// Chaîne de rendu de Plateau 3D : ombres de contact, lumière rebondie, reflets de sol, halo optique et affinage progressif à l'arrêt.
import * as T from 'three';
import {BRUIT} from './physique.js';
import {VOL,VL} from './lots.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* Niveaux : ech = part de la définition d'écran, msaa, ao = directions × pas, ssr = pas de reflet, bl = étages du halo, acc = images cumulées à l'arrêt, omb = ombres portées */
export const QUAL={faible:{n:'Faible',pr:1.25,pipe:0,omb:1024,faisc:8},moyen:{n:'Moyen',pr:1.5,px:1.1e6,pipe:1,msaa:2,ao:[1,4],mir:.4,air:5,ssr:14,bl:4,acc:10,omb:1024,faisc:8},eleve:{n:'Élevé',pr:2,px:2.4e6,pipe:1,msaa:4,ao:[2,5],mir:.5,air:8,ssr:24,bl:5,acc:20,omb:2048,faisc:16},ultra:{n:'Ultra',pr:2,px:6e6,sup:1.4,pipe:1,msaa:4,ao:[3,7],mir:.75,air:12,ssr:44,bl:6,acc:48,omb:4096,faisc:16}};
const GEO=`uniform sampler2D tD;uniform mat4 iP;vec3 vp(vec2 q){float d=texture2D(tD,q).x;vec4 c=iP*vec4(q*2.-1.,d*2.-1.,1.);return c.xyz/c.w;}`;
const AO=(sl,st,ss,air)=>`precision highp float;varying vec2 u;uniform sampler2D tR,tRD;uniform mat4 rM,rP;uniform float rH,rI,uT;uniform vec3 fC,f0,f1;uniform sampler2D tC,tV;uniform mat4 P,iV;uniform vec2 px;uniform float R0,R1,seed,gi,ort;uniform vec4 bA[3],bB[3];${GEO}${BRUIT}
/* Brume du plateau : traversée pas à pas jusqu'au premier objet, elle prend la couleur des projecteurs */
vec3 brume(vec3 p,float n){if(ort>.5||fC.r+fC.g+fC.b<1e-4)return vec3(0.);vec3 o=iV[3].xyz,w=(iV*vec4(p,1.)).xyz-o;float L=length(w);w/=L;vec3 iw=1./(w+vec3(1e-5)),a=(f0-o)*iw,b=(f1-o)*iw,lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(min(hi.x,hi.y),min(hi.z,L));if(t1<=t0)return vec3(0.);float ds=(t1-t0)/float(${air}),s=0.;vec3 md=(f0+f1)*.5,hf=(f1-f0)*.5;for(int i=0;i<${air};i++){vec3 q=o+w*(t0+(float(i)+n)*ds);vec3 e=1.-smoothstep(vec3(.55),vec3(1.),abs(q-md)/hf);vec3 r=q*.42+vec3(uT*.06,-uT*.025,uT*.045);s+=(.3+1.5*smoothstep(.25,.8,b3(r)*.65+b3(r*2.7+4.)*.35))*e.x*e.z*smoothstep(1.,.2,(q.y-f0.y)/(f1.y-f0.y));}return fC*(1.-exp(-s*ds*.085));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 nrm(vec3 p){vec3 l=vp(u-vec2(px.x,0.)),r=vp(u+vec2(px.x,0.)),b=vp(u-vec2(0.,px.y)),t=vp(u+vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;return normalize(cross(dx,dy));}
void main(){float d0=texture2D(tD,u).x;float nb=ign(gl_FragCoord.xy+seed*5.588);if(d0>=.99999){gl_FragColor=vec4(brume(vp(u),nb),1.);return;}
 vec3 p=vp(u),n=nrm(p),v=ort>.5?vec3(0.,0.,1.):normalize(-p);if(dot(n,v)<0.)n=-n;p+=n*(.002-.0006*p.z);
 float R=clamp(R0-R1*p.z,R0,5.),rp=R*P[1][1]*.5/(ort>.5?1.:-p.z);float asp=px.y/px.x;rp=min(rp,.22);
 vec3 p0=vp(u);float n1=nb,n2=fract(sin(dot(gl_FragCoord.xy+seed*1.7,vec2(12.9898,78.233)))*43758.5453);float vis=0.;vec3 bounce=vec3(0.);
 for(int i=0;i<${sl};i++){float a=(float(i)+n1)*3.14159265/float(${sl});vec2 o=vec2(cos(a),sin(a));
  vec3 dv=vec3(o,0.),sn=normalize(cross(dv,v)),pn=n-sn*dot(n,sn),od=dv-v*dot(dv,v);float ln=max(length(pn),1e-4),cn=clamp(dot(pn,v)/ln,-1.,1.),g=sign(dot(od,pn))*acos(cn),sg=sin(g);
  for(int k=0;k<2;k++){float s=k==0?-1.:1.,hc=cos(g+s*1.5708);float lo=hc;
   for(int j=0;j<${st};j++){float t=(float(j)+n2)/float(${st});t=t*t+.012;vec2 q=u+o*s*vec2(rp/asp,rp)*t;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;vec3 w=vp(q)-p;float l=length(w);w/=l;float f=clamp(1.-l*l/(R*R),0.,1.),h=dot(w,v);
     float nh=mix(hc,max(hc,h),f);if(nh>hc){vec3 c=min(texture2D(tC,q).rgb,vec3(6.));bounce+=c*(nh-hc)*max(dot(n,w),0.)*f;}hc=nh;}
   float h=s*acos(clamp(hc,-1.,1.));h=g+clamp(h-g,-1.5708,1.5708);vis+=ln*.25*(-cos(2.*h-g)+cn+2.*h*sg);}}
 vis=clamp(vis/float(${sl}),0.,1.);bounce*=gi/float(${sl}*2);
 vec3 base=texture2D(tC,u).rgb;float mb=max(max(base.r,base.g),max(base.b,.001));vec3 col=bounce*mix(vec3(.35),base/mb,.65)*.8;
 ${ss?`if(ort<.5){vec3 wp=(iV*vec4(p,1.)).xyz,wn=(iV*vec4(n,0.)).xyz;if(wn.y>.93){float gl=0.,ro=0.,id=-1.;for(int i=0;i<3;i++){vec4 A=bA[i],B=bB[i];if(wp.x>A.x&&wp.x<A.y&&wp.z>A.z&&wp.z<A.w&&wp.y>B.x&&wp.y<B.y){gl=B.z;ro=B.w;id=float(i);}}
  if(gl>0.){vec3 un=vec3(0.,1.,0.);if(ro<0.){ro=.012;vec2 g=wp.xz*2.1;float h=b2(g+uT*vec2(.35,.22));un=normalize(vec3((h-b2(g+vec2(.05,0.)+uT*vec2(.35,.22)))*.5,1.,(h-b2(g+vec2(0.,.05)+uT*vec2(.35,.22)))*.5));}else{/* Vernis inégal : passages polis, zones mates */float w=b2(wp.xz*.55)*.55+b2(wp.xz*2.3+7.)*.3+b2(wp.xz*9.)*.15;w=smoothstep(.25,.75,w);gl*=mix(.6,1.3,w);ro*=mix(1.7,.55,w);}
   vec3 up=normalize((vec4(un,0.)*iV).xyz);float a1=n1*6.2832,m1=ro*sqrt(n2)*(seed>0.?1.:.45);up=normalize(up+(vec4(cos(a1)*m1,0.,sin(a1)*m1,0.)*iV).xyz);vec3 rd=reflect(-v,up);float F=.035+.965*pow(1.-max(dot(up,v),0.),5.);float t=.04+.03*n2,pt=0.;vec3 hit=vec3(0.);float ok=0.;
   if(id==rI&&abs(wp.y-rH)<.035){vec4 rc=rM*vec4(wp,1.);vec2 ru=rc.xy/rc.w;vec4 e0=rP*vec4(ru*2.-1.,texture2D(tRD,ru).x*2.-1.,1.);float z=-e0.z/e0.w,tr=max(z-rc.w,0.)/max(z,.1);ru+=(vec2(cos(a1)*px.x/px.y,sin(a1)*2.2)*m1+un.xz*.5)*tr*P[1][1]*.5;hit=min(texture2D(tR,ru).rgb,vec3(9.));ok=1.;}
   else
   for(int i=0;i<${ss};i++){vec3 q=p+rd*t;if(q.z>-.05)break;vec4 c=P*vec4(q,1.);vec2 s=c.xy/c.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float dz=vp(s).z-q.z;if(dz>0.&&dz<.12+(t-pt)*1.3){float a=pt,b=t;for(int k=0;k<5;k++){float m=(a+b)*.5;vec3 e=p+rd*m;vec4 w=P*vec4(e,1.);s=w.xy/w.w*.5+.5;if(vp(s).z>e.z)b=m;else a=m;}
      vec2 e=smoothstep(vec2(0.),vec2(.08),s)*smoothstep(vec2(0.),vec2(.08),1.-s);ok=e.x*e.y/(1.+t*ro*.5);hit=min(texture2D(tC,s).rgb+texture2D(tV,s).rgb,vec3(9.));break;}pt=t;t*=${(1+3.4/ss*1.55).toFixed(3)};t+=.03;}
   col+=hit*ok*min(1.,F*gl);}}}`:''}
 gl_FragColor=vec4(col+brume(p0,n1),vis);}`;
const BLUR=`precision highp float;varying vec2 u;uniform sampler2D tA;uniform vec2 dir;${GEO}void main(){float z=vp(u).z,W=.2;vec4 s=texture2D(tA,u)*W;for(int i=1;i<4;i++)for(int k=0;k<2;k++){vec2 q=u+dir*float(i)*(k==0?1.:-1.);float w=(.22-.045*float(i))*exp(-abs(vp(q).z-z)/(.03-.012*z)*1.4);s+=texture2D(tA,q)*w;W+=w;}gl_FragColor=s/W;}`;
const DOWN=`precision highp float;varying vec2 u;uniform sampler2D tA;uniform vec2 px;uniform float th;vec3 s(vec2 o){return min(texture2D(tA,u+o*px).rgb,vec3(24.));}float k(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b))*.6);}
void main(){vec3 a=s(vec2(0.)),b=s(vec2(-1.,-1.)),c=s(vec2(1.,-1.)),d=s(vec2(-1.,1.)),e=s(vec2(1.,1.)),f=s(vec2(-2.,0.)),g=s(vec2(2.,0.)),h=s(vec2(0.,-2.)),i=s(vec2(0.,2.));if(th>0.){float w=k(a)*2.+k(b)+k(c)+k(d)+k(e);vec3 r=(a*k(a)*2.+b*k(b)+c*k(c)+d*k(d)+e*k(e))/w;float m=max(r.r,max(r.g,r.b)),q=clamp(m-th*.5,0.,th);q=q*q/(2.*th+1e-4);r*=max(q,m-th)/max(m,1e-4);gl_FragColor=vec4(r,1.);}else gl_FragColor=vec4(a*.2+(b+c+d+e)*.15+(f+g+h+i)*.05,1.);}`;
const UP=`precision highp float;varying vec2 u;uniform sampler2D tA,tB;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(tA,u).rgb*4.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)if(x!=0||y!=0)s+=texture2D(tA,u+vec2(x,y)*px).rgb*(x==0||y==0?2.:1.);gl_FragColor=vec4(texture2D(tB,u).rgb+s/16.*k,1.);}`;
const FIN=`precision highp float;varying vec2 u;uniform sampler2D tC,tA,tB,tV;uniform vec2 lp;uniform float ex,bk,ak,vg,hasA,srgb,sd;${GEO}
vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec3 c=texture2D(tC,u).rgb;if(hasA>.5){float z=vp(u).z;vec4 A=vec4(0.);float W=0.;vec2 b=(floor(u/lp-.5)+.5)*lp;vec2 f=(u-b)/lp;for(int i=0;i<4;i++){vec2 o=vec2(i==1||i==3?1.:0.,i>1?1.:0.),q=b+o*lp;float w=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)*exp(-abs(vp(q).z-z)/(.03-.012*z))+1e-4;A+=texture2D(tA,q)*w;W+=w;}A/=W;
  float l=dot(c,vec3(.3,.6,.1)),a=pow(clamp(A.a,0.,1.),ak);a=mix(a,1.,smoothstep(.7,2.6,l));c=c*a+A.rgb;}
 {vec4 v=texture2D(tV,u);c=c*(1.-clamp(v.a,0.,1.))+v.rgb;}c+=texture2D(tB,u).rgb*bk;vec2 q=u-.5;c*=1.-vg*smoothstep(.12,.62,dot(q,q));{float m=max(max(c.r,c.g),max(c.b,1e-4));vec3 k=c*(aces(vec3(m)).g/m);c=mix(aces(c),k,.38);}if(srgb>.5)c=mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+sd*3.7,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/255.,1.);}`;
const SHOW=`precision highp float;varying vec2 u;uniform sampler2D tA;uniform vec2 px;uniform float sh;void main(){vec3 c=texture2D(tA,u).rgb;vec3 a=texture2D(tA,u+vec2(px.x,0.)).rgb,b=texture2D(tA,u-vec2(px.x,0.)).rgb,d=texture2D(tA,u+vec2(0.,px.y)).rgb,e=texture2D(tA,u-vec2(0.,px.y)).rgb;vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*sh,lo,hi);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/255.,1.);}`;
export function makeRendu(R,scene){
  const gl=R.getContext(),okF=!!(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));
  const fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));const quad=new T.Mesh(tri);quad.frustumCulled=false;fs.add(quad);
  const mat=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:Object.fromEntries(Object.entries(un).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,toneMapped:false});
  const V=()=>new T.Vector2(),M=()=>new T.Matrix4(),rt=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(1,w),Math.max(1,h),{type:T.HalfFloatType,depthBuffer:false,...o});
  const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(fs,fc)};
  const HALOV='precision highp float;varying vec2 u;uniform sampler2D tA;void main(){vec3 c=min(texture2D(tA,u).rgb,vec3(24.));float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(0.,m-.6)/max(m,1e-4),1.);}',hv=mat(HALOV,{tA:null});hv.transparent=true;hv.blending=T.CustomBlending;hv.blendSrc=T.OneFactor;hv.blendDst=T.OneFactor;
  const VS2=new T.Scene();VS2.matrixWorldAutoUpdate=false;const cc=new T.Color(),noir=new T.DataTexture(new Uint8Array(4),1,1);noir.needsUpdate=true;
  let q=null,W=0,H=0,vol=null,aoL=null,main=null,ao=[],bl=[],acc=null,n=0,aoM=null,k=1,big=false,mr=null;const mc=new T.PerspectiveCamera(),v1=new T.Vector3(),v2=new T.Vector3(),pl=new T.Plane(),q4=new T.Vector4(),cp=new T.Vector4();
  /* Miroir de sol : la scène rendue depuis l'autre côté du plan, une fois, dès que la vue se pose */
  const miroir=(cam,U)=>{const m=A.mir;U.rI.value=-9;if(!m||cam.isOrthographicCamera||cam.matrixWorld.elements[13]<m.y+.08)return;const w=Math.max(2,Math.round(W*q.mir)),h=Math.max(2,Math.round(H*q.mir));if(!mr||mr.width!==w||mr.height!==h){mr?.depthTexture?.dispose();mr?.dispose();mr=rt(w,h,{depthBuffer:true});mr.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)}
    const y=m.y,f=p=>{p.y=2*y-p.y;return p};cam.getWorldDirection(v2);v1.setFromMatrixPosition(cam.matrixWorld);v2.add(v1);mc.up.set(0,1,0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));mc.up.y*=-1;mc.position.copy(f(v1));mc.lookAt(f(v2));mc.layers.mask=cam.layers.mask;mc.near=cam.near;mc.far=cam.far;mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);
    U.rM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(v1.set(0,1,0),v2.set(0,y,0)).applyMatrix4(mc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=mc.projectionMatrix.elements;q4.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q4));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1-.004;e[14]=cp.w;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
    const hid=(A.hide?.()||[]).filter(o=>o.visible);hid.forEach(o=>o.visible=false);R.setRenderTarget(mr);R.render(scene,mc);hid.forEach(o=>o.visible=true);U.tR.value=mr.texture;U.tRD.value=mr.depthTexture;U.rP.value.copy(mc.projectionMatrixInverse);U.rH.value=y;U.rI.value=m.i};
  const blurM=mat(BLUR,{tA:null,tD:null,iP:M(),dir:V()}),dn=mat(DOWN,{tA:null,px:V(),th:0}),up=mat(UP,{tA:null,tB:null,px:V(),k:1}),fin=mat(FIN,{tV:null,tC:null,tA:null,tB:null,tD:null,iP:M(),lp:V(),ex:1,bk:.1,ak:1.35,vg:.35,hasA:1,srgb:1,sd:0}),sm=mat(SHOW,{tA:null,px:V(),sh:.12}),bx=[0,1,2].map(()=>new T.Vector4(9e9,9e9,0,0)),by=[0,1,2].map(()=>new T.Vector4());
  const add=mat(SHOW.replace('vec4(c+(n-.5)/255.,1.)','vec4(texture2D(tA,u).rgb,sh)'),{tA:null,px:V(),sh:1});add.transparent=true;add.blending=T.CustomBlending;add.blendSrc=T.SrcAlphaFactor;add.blendDst=T.OneMinusSrcAlphaFactor;
  const free=()=>{for(const t of[main,vol,acc,A.tmp,mr,...ao,...bl])t?.dispose();vol=null;mr?.depthTexture?.dispose();mr=null;main?.depthTexture?.dispose();main=acc=A.tmp=null;ao=[];bl=[]};
  const A={ok:okF,q:null,tmp:null,exp:1,air:{c:new T.Color(0),a:new T.Vector3(),b:new T.Vector3(),t:{value:0}},mir:null,hide:null,
    set(name){q=QUAL[name]||QUAL.moyen;A.q=q;free();W=H=0;if(aoM){aoM.dispose();if(aoL!==aoM)aoL?.dispose();aoM=aoL=null}const mk=(a,b,c,d)=>mat(AO(a,b,c,d),{tV:noir,tR:null,tRD:null,rM:M(),rP:M(),rH:0,rI:-9,uT:0,fC:A.air.c,f0:A.air.a,f1:A.air.b,tC:null,tD:null,P:M(),iP:M(),iV:M(),px:V(),R0:.55,R1:.05,seed:0,gi:.85,ort:0,bA:bx,bB:by});if(q.pipe){aoM=mk(q.ao[0],q.ao[1],q.ssr,q.air);/* En mouvement : même calcul, moins de pas */aoL=q.ao[0]>1?mk(1,4,16,5):aoM}},
    vol:null,prep:null,
    /* Pendant un show, l'affinage et le miroir ne servent pas : leur mémoire est rendue */
    leger(){if(!acc&&!mr)return;acc?.dispose();A.tmp?.dispose();mr?.depthTexture?.dispose();mr?.dispose();acc=A.tmp=mr=null;n=0},
    /* Sols brillants : x0,x1,z0,z1 puis y0,y1, brillance, rugosité */
    floors(l){for(let i=0;i<3;i++){const f=l[i];bx[i].set(...(f?f.slice(0,4):[9e9,9e9,0,0]));by[i].set(...(f?f.slice(4):[0,0,0,0]))}n=0},
    get scale(){return k},set scale(v){k=v},
    size(){const s=R.getDrawingBufferSize(V());const f0=q.sup&&R.getPixelRatio()<1.6?q.sup:1,f=Math.min(f0,Math.sqrt(q.px/(s.x*s.y)))*k,w=Math.round(s.x*f),h=Math.round(s.y*f);if(w===W&&h===H)return;free();W=w;H=h;n=0;
      main=rt(w,h,{samples:R.getPixelRatio()>=1.5?Math.min(2,q.msaa):q.msaa,depthBuffer:true});main.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const hw=Math.ceil(w/2),hh=Math.ceil(h/2);ao=[rt(hw,hh),rt(hw,hh)];{const v=Math.min(1,.5/k);vol=rt(Math.ceil(w*v),Math.ceil(h*v))}let a=w,b=h;for(let i=0;i<q.bl;i++){a=Math.ceil(a/2);b=Math.ceil(b/2);bl.push([rt(a,b),rt(a,b)])}bl=bl.flat()},
    /* Image complète ; cum = image d'affinage, posée sur les précédentes */
    render(cam,cum){const sR=R.toneMapping;A.size();const ac=R.autoClear,am=cum?aoM:aoL,lm=cam.layers.mask;if(!cum)n=0;if(!cum||n===0)A.prep?.(cam);scene.matrixWorldAutoUpdate=false;if(cum&&!acc){acc=rt(W,H);A.tmp=rt(W,H,{type:T.UnsignedByteType});n=0}R.autoClear=true;if(!cum)am.uniforms.rI.value=-9;else if(n===0||!mr&&A.mir)miroir(cam,aoM.uniforms);
      if(cum){n++;const h=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};cam.setViewOffset(W,H,h(n,2)-.5,h(n,3)-.5,W,H)}
      cam.layers.set(0);R.setRenderTarget(main);R.render(scene,cam);
      /* Faisceaux, flammes et fumées : demi-définition, devant ou derrière selon la profondeur */
      const vl=A.vol?.()||[];let tv=noir;if(vl.length){const a=R.getClearAlpha(),e=scene.environment;R.getClearColor(cc);VS2.children=vl;VOL.tD.value=main.depthTexture;VOL.uD.value=1;VOL.uO.value=cam.isOrthographicCamera?1:0;VOL.uP.value.set(1/vol.width,1/vol.height,cam.near,cam.far);R.setClearColor(0,0);cam.layers.set(VL);R.setRenderTarget(vol);R.render(VS2,cam);R.setClearColor(cc,a);VOL.uD.value=0;VOL.tD.value=null;VS2.children=[];tv=vol.texture}cam.layers.mask=lm;scene.matrixWorldAutoUpdate=true;
      const iP=cam.projectionMatrixInverse,pr=cam.projectionMatrix,ort=cam.isOrthographicCamera?1:0,U=am.uniforms;U.tV.value=tv;fin.uniforms.tV.value=tv;
      U.tC.value=main.texture;U.tD.value=main.depthTexture;U.P.value.copy(pr);U.iP.value.copy(iP);U.iV.value.copy(cam.matrixWorld);U.px.value.set(1/W,1/H);U.seed.value=cum?n%64:0;U.ort.value=ort;U.uT.value=A.air.t.value;pass(am,ao[0]);
      const B=blurM.uniforms;B.tD.value=main.depthTexture;B.iP.value.copy(iP);B.tA.value=ao[0].texture;B.dir.value.set(2/W,0);pass(blurM,ao[1]);B.tA.value=ao[1].texture;B.dir.value.set(0,2/H);pass(blurM,ao[0]);
      const N=q.bl;let src=main;for(let i=0;i<N;i++){dn.uniforms.tA.value=src.texture;dn.uniforms.px.value.set(1/src.width,1/src.height);dn.uniforms.th.value=i?0:.9;pass(dn,bl[i*2]);if(!i&&tv!==noir){R.autoClear=false;hv.uniforms.tA.value=tv;pass(hv,bl[0]);R.autoClear=true}src=bl[i*2]}
      let lo=bl[(N-1)*2];for(let i=N-2;i>=0;i--){up.uniforms.tA.value=lo.texture;up.uniforms.tB.value=bl[i*2].texture;up.uniforms.px.value.set(1/lo.width,1/lo.height);up.uniforms.k.value=.82;pass(up,bl[i*2+1]);lo=bl[i*2+1]}
      const F=fin.uniforms;F.tC.value=main.texture;F.tA.value=ao[0].texture;F.tB.value=lo.texture;F.tD.value=main.depthTexture;F.iP.value.copy(iP);F.lp.value.set(1/ao[0].width,1/ao[0].height);F.ex.value=A.exp;F.bk.value=.16;F.vg.value=ort?0:.32;F.sd.value=n;
      if(cum){cam.clearViewOffset();F.srgb.value=1;pass(fin,A.tmp);R.autoClear=false;add.uniforms.tA.value=A.tmp.texture;add.uniforms.sh.value=1/n;pass(add,acc);R.autoClear=true;if(n>=3||n>=q.acc){sm.uniforms.tA.value=acc.texture;sm.uniforms.px.value.set(1/W,1/H);pass(sm,null)}}
      else pass(fin,null);
      R.setRenderTarget(null);R.autoClear=ac;return n},
    get n(){return n},get full(){return n>=q.acc},reset(){n=0},free};
  return A}
/* Sonde : la salle éclaire et se reflète dans ses propres objets */
export function makeSonde(R,scene,size){const cr=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:false}),cc=new T.CubeCamera(.25,400,cr);let last=null;const pm=new T.PMREMGenerator(R);
  return{shoot(x,y,z){cc.position.set(x,y,z);cc.updateMatrixWorld(true);const e=scene.environment;scene.environment=null;cc.update(R,scene);const t=pm.fromCubemap(cr.texture);scene.environment=t.texture;last?.dispose();last=t;return e}}}
