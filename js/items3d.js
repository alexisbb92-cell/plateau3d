import * as T from 'three';
import {wrap} from './matieres.js';
import {def,grain,eau} from './physique.js';
import {person,WHO} from './gens.js';
export const whoOf=o=>o.prm.who||WHO[[...o.id].reduce((a,c)=>a+c.charCodeAt(0),0)%WHO.length][0];
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CAT} from './data.js';
import {luminaire,elementLA,bumper,enceinte,palan,cables,poser,MD} from './modeles.js';
import {drawVis} from './visuals.js';
import {elements} from './acoustics.js';
const rad=Math.PI/180,std=o=>new T.MeshStandardMaterial({roughness:.6,...o});
export const MT={spk:std({color:'#26272a',roughness:.75}),grill:std({color:'#0f1012',roughness:.95,metalness:.3}),alu:std({color:'#c3c7cc',metalness:.85,roughness:.35}),blk:std({color:'#1b1c1f',roughness:.5}),mot:std({color:'#2a2b2e',roughness:.45,metalness:.3}),yel:std({color:'#d8a21a',roughness:.5}),srv:std({color:'#0d2a18',emissive:'#2bff8a',emissiveIntensity:1.4}),chain:std({color:'#8c9197',metalness:.8,roughness:.4}),steel:std({color:'#55595f',metalness:.7,roughness:.45})};
for(const[k,p,h,u]of[['spk',.0032,.0005,.2],['blk',.002,.0002,.3],['alu',.004,.00006,.35],['steel',.004,.00012,.4],['mot',.002,.0002,.3]])grain(MT[k],p,h,u);for(const k in MT)def(MT[k],{LISERE:'1.'});
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const cyl=(r,l,m,x,y,z,ax,r2)=>{const o=new T.Mesh(new T.CylinderGeometry(r2??r,r,l,16),m);o.position.set(x,y,z);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;o.castShadow=true;return o};
const stick=(a,b,r)=>{const d=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(r,r,d.length(),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));const c=a.clone().add(b).multiplyScalar(.5);g.translate(c.x,c.y,c.z);return g};
/* ---------- Ponts : une même coupe balayée le long d'une droite, d'un arc ou d'un cercle ---------- */
export const trussLen=o=>{const c=CAT[o.k],q=o.prm;if(c.ring&&q.dia)q.len=+(Math.PI*q.dia).toFixed(3);if(c.cv)q.len=+(q.R*q.ang*rad).toFixed(3);return o};
export function tAt(o,u){const c=CAT[o.k],q=o.prm;if(c.ring){const R=q.len/2/Math.PI,t=u/R;return[R*Math.sin(t),0,R*Math.cos(t)]}if(c.cv){const R=q.R,t=u/R;return c.sh==='arc'?[R*Math.sin(t),0,R*Math.cos(t)-R]:[R*Math.sin(t),R*Math.cos(t)-R*Math.cos(q.ang/2*rad),0]}return[u,0,0]}
/* Repère complet d'un pont penché : même convention que l'affichage, lacet, tangage puis roulis */
const rot3=o=>new T.Matrix4().makeRotationFromEuler(new T.Euler((o.r[0]||0)*rad,(o.r[1]||0)*rad,(o.r[2]||0)*rad,'YXZ'));
export const toWorld=(o,l)=>{if(o.r[0]||o.r[2]){const v=new T.Vector3(...l).applyMatrix4(rot3(o));return[o.p[0]+v.x,o.p[1]+v.y,o.p[2]+v.z]}const a=(o.r[1]||0)*rad,c=Math.cos(a),s=Math.sin(a);return[o.p[0]+l[0]*c+l[2]*s,o.p[1]+l[1],o.p[2]-l[0]*s+l[2]*c]};
export function tNear(o,p){const c=CAT[o.k],q=o.prm,a=(o.r[1]||0)*rad,x=p[0]-o.p[0],y=p[1]-o.p[1],z=p[2]-o.p[2],lp=o.r[0]||o.r[2]?new T.Vector3(x,y,z).applyMatrix4(rot3(o).transpose()):null,lx=lp?lp.x:x*Math.cos(a)-z*Math.sin(a),lz=lp?lp.z:x*Math.sin(a)+z*Math.cos(a),ly=lp?lp.y:y;let u=lp&&!c.ring&&!c.cv&&!o.r[0]?(x*Math.cos(a)-z*Math.sin(a))/Math.cos(o.r[2]*rad):lx;if(c.ring)u=Math.atan2(lx,lz)*q.len/2/Math.PI;else if(c.cv)u=(c.sh==='arc'?Math.atan2(lx,lz+q.R):Math.atan2(lx,ly+q.R*Math.cos(q.ang/2*rad)))*q.R;const L=q.len/2;return c.ring?u:Math.max(-L,Math.min(L,u))}
const V3=(x,y,z)=>new T.Vector3(x,y,z);
export function armsOf(o){const c=CAT[o.k],a=(o.prm.ang||90)*rad;return{ang:[[-1,0,0],[-Math.cos(a),0,Math.sin(a)]],te:[[-1,0,0],[1,0,0],[0,0,1]],croix:[[-1,0,0],[1,0,0],[0,0,1],[0,0,-1]],coin:[[-1,0,0],[0,0,1],[0,-1,0]],tep:[[-1,0,0],[1,0,0],[0,0,1],[0,-1,0]]}[c.sh]}
/* Extrémités libres, en coordonnées du monde : point et direction sortante */
export function endsOf(o){const c=CAT[o.k],q=o.prm;let l=[];if(c.node)l=armsOf(o).map(d=>[d.map(v=>v*.5),d]);else if(c.ring||c.sh==='arch')return[];else if(c.vert)l=[[[0,q.len+.02,0],[0,1,0]]];else if(c.cv)l=[-1,1].map(s=>{const t=s*q.ang/2*rad;return[tAt(o,s*q.len/2),[s*Math.cos(t),0,-s*Math.sin(t)]]});else l=[-1,1].map(s=>[[s*q.len/2,0,0],[s,0,0]]);const z={p:[0,0,0],r:o.r};return l.map(([p,d])=>({p:toWorld(o,p),d:toWorld(z,d)}))}
const TC={},secOf=c=>{const a=(c.w-.048)/2,b=((c.h||c.w)-.048)/2;return c.ch===3?{o:[[-a,b],[a,b],[0,-b]],f:[[0,1],[1,2],[2,0]]}:c.ch===2?{o:[[0,-b],[0,b]],f:[[0,1]]}:{o:[[-a,-a],[-a,a],[a,a],[a,-a]],f:[[0,1],[1,2],[2,3],[3,0]]}};
/* at(u) rend le centre, l'axe radial et l'axe binormal de la coupe */
function sweep(c,at,L,seg,cap){const S=secOf(c),g=[],cr=c.r||.02415,pt=(u,k)=>{const f=at(u),[a,b]=S.o[k];return V3(...f.p).addScaledVector(f.r,a).addScaledVector(f.b,b)},n=Math.max(1,Math.round(L/(seg>1?.55:.5))),s=L/n;
  S.o.forEach((_,k)=>{for(let i=0;i<seg;i++)g.push(stick(pt(-L/2+L*i/seg,k),pt(-L/2+L*(i+1)/seg,k),cr))});
  for(let i=0;i<n;i++){const a=-L/2+i*s;for(const[x,y]of S.f){g.push(stick(pt(a,x),pt(a+s/2,y),cr/3),stick(pt(a+s/2,y),pt(a+s,x),cr/3))}}
  if(cap)for(let x=-L/2;x<=L/2+.01;x+=Math.min(L,L>4?2:L))S.o.forEach((_,k)=>{const e=new T.CylinderGeometry(cr*1.2,cr*1.2,.12,8);e.rotateZ(Math.PI/2);const p=pt(x,k);e.translate(p.x,p.y,p.z);g.push(e)});
  return mergeGeometries(g)}
const line=()=>u=>({p:[u,0,0],r:V3(0,0,1),b:V3(0,1,0)});
function trussGeo(o){const c=CAT[o.k],q=o.prm,key=[c.w,c.h,c.ch,c.sh||'',c.ring||'',q.len||'',q.R||'',c.cv||c.node?q.ang:''].join();if(TC[key])return TC[key];let g;
  if(c.node){const m=c.w/2,P=[],S=secOf(c);for(const d of armsOf(o)){const l=.5-m,a=sweep(c,u=>({p:[u+m+l/2,0,0],r:V3(0,0,1),b:V3(0,1,0)}),l,1,0);a.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(1,0,0),V3(...d)));P.push(a)}const h=S.o[2][0],C=[];for(const x of[-h,h])for(const y of[-h,h])for(const z of[-h,h])C.push(V3(x,y,z));for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b))P.push(stick(C[i],C[i|b],.02415));g=mergeGeometries(P)}
  else if(c.ring||c.cv){const R=c.ring?q.len/2/Math.PI:q.R;g=sweep(c,u=>{const t=u/R;return c.sh==='arch'?{p:tAt(o,u),r:V3(Math.sin(t),Math.cos(t),0),b:V3(0,0,1)}:{p:tAt(o,u),r:V3(Math.sin(t),0,Math.cos(t)),b:V3(0,1,0)}},q.len,Math.max(8,Math.round(q.len/.3)),0)}
  else g=sweep(c,line(),q.len,1,1);
  return TC[key]=g}
// Faisceau : cône additif avec atténuation
export const HAZE={t:{value:0},k:{value:.5}};
const beamMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{col:{value:new T.Color()},I:{value:1},gobo:{value:0},gn:{value:6},rot:{value:0},len:{value:10},r0:{value:.07},r1:{value:1},tt:HAZE.t,hk:HAZE.k},
  vertexShader:`varying vec3 vN,vV,vW,vA;varying float t,an,dz;uniform float len,r0,r1;void main(){vec3 p=position;t=-p.y;float r=mix(r0,r1,t);an=atan(p.z,p.x);vec3 q=vec3(p.x*r,p.y*len,p.z*r);vec4 mv=modelViewMatrix*vec4(q,1.);dz=-mv.z;vV=normalize(-mv.xyz);vA=normalize(normalMatrix*vec3(0.,-1.,0.));vN=normalize(normalMatrix*vec3(p.x,(r1-r0)/len,p.z));vW=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*mv;}`,
  /* Fumée légère entraînée lentement, cœur plus dense, diffusion plus forte quand le faisceau vient vers l'œil */
  fragmentShader:`varying vec3 vN,vV,vW,vA;varying float t,an,dz;uniform vec3 col;uniform float I,gobo,gn,rot,len,r0,r1,tt,hk;
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){float c=abs(dot(normalize(vN),normalize(vV))),f=.72*pow(c,2.4)+.5*pow(c,9.);float w=mix(r0,r1,t),a=f*I*(.10/(.10+w))*smoothstep(1.,.78,t);
   float mu=dot(normalize(vA),normalize(vV)),g=.55,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);a*=mix(1.,hg,.32);
   vec3 q=vW*.55+vec3(tt*.05,-tt*.03,tt*.04);float s=ns(q)*.6+ns(q*2.3+3.)*.3+ns(q*5.1)*.1;a*=mix(1.,.45+1.1*s,hk);a*=smoothstep(.15,1.6,dz);
   if(gobo>.5){a*=.35+1.1*smoothstep(-.1,.45,sin(an*gn+rot*gn));}gl_FragColor=vec4(col*a,a);}`});
const coneG=(()=>{const g=new T.CylinderGeometry(1,1,1,48,12,true);g.translate(0,-.5,0);return g})();
/* Ampoules de décor : deux circuits alternés, au rythme du show */
const BULBG=new T.SphereGeometry(.042,10,8),BULB=[0,1].map(()=>new T.MeshBasicMaterial({color:'#ffd9a0',toneMapped:false}));
export function bulbs(b,on,lv=1){const k=Math.floor(b)%2;BULB.forEach((m,i)=>m.color.set('#ffdca6').multiplyScalar((on?(i===k?1.5:.28):.9)*lv+.04))}
let ledTex;export const ledCanvas=document.createElement('canvas');ledCanvas.width=512;ledCanvas.height=288;
export const led={k:'ondes',p:null,e:0,v:null,sp:null,dim:1};
/* Mire de réglage : quadrillage, cercle, barres de couleur et dégradé */
function mire(g,w,h){g.fillStyle='#101010';g.fillRect(0,0,w,h);g.strokeStyle='#8a8a8a';g.lineWidth=1;g.beginPath();for(let x=0;x<=w;x+=32){g.moveTo(x+.5,0);g.lineTo(x+.5,h)}for(let y=0;y<=h;y+=32){g.moveTo(0,y+.5);g.lineTo(w,y+.5)}g.stroke();['#ffffff','#ffff00','#00ffff','#00ff00','#ff00ff','#ff0000','#0000ff','#000000'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(64+i*48,64,48,64)});for(let i=0;i<16;i++){const v=i*17;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(64+i*24,176,24,40)}g.strokeStyle='#ffffff';g.lineWidth=3;g.beginPath();g.arc(w/2,h/2,136,0,7);g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.strokeStyle='#ff3b30';g.strokeRect(2,2,w-4,h-4)}
export const LEDV={ct:{value:1},sa:{value:1}};
export function drawLed(t){const g=ledCanvas.getContext('2d'),w=512,h=288,v=led.v,s=led.s||{},re=(s.re??100)/100;LEDV.ct.value=s.mire?1:(s.ct??100)/100;LEDV.sa.value=s.mire?1:(s.sa??100)/100;
  if(s.off){g.fillStyle='#000';g.fillRect(0,0,w,h);if(ledTex)ledTex.needsUpdate=true;return}
  if(s.mire){mire(g,w,h);if(ledTex)ledTex.needsUpdate=true;return}if(s.fig)return;
  const z=(s.zo??100)/100;if(z!==1||s.mx){if(z<1){g.fillStyle='#000';g.fillRect(0,0,w,h)}g.save();g.translate(w/2,h/2);g.scale(s.mx?-z:z,z);g.translate(-w/2,-h/2);g.beginPath();g.rect(0,0,w,h);g.clip()}
  if(v&&v.readyState>1){const s=Math.max(w/v.videoWidth,h/v.videoHeight),a=v.videoWidth*s,b=v.videoHeight*s;g.drawImage(v,(w-a)/2,(h-b)/2,a,b)}else{const dt=t-(led.t0??t);led.t0=t;led.tv=(led.tv??t)+(dt>0&&dt<2?dt*(s.sp??100)/100:0);drawVis(g,w,h,s.fix?s.k:led.k,led.tv,Math.min(1.5,led.e*re),s.fix||s.vp?s.p:led.p,led.sp&&re!==1?led.sp.map(x=>Math.min(1,x*re)):led.sp)}
  if(z!==1||s.mx)g.restore();const dm=led.dim*(led.lv??1)*(s.br??100)/100;if(dm<.99){g.fillStyle=`rgba(0,0,0,${1-Math.max(0,dm)})`;g.fillRect(0,0,w,h)}if(ledTex)ledTex.needsUpdate=true}
export function ledTexture(){if(!ledTex){ledTex=new T.CanvasTexture(ledCanvas);ledTex.colorSpace=T.SRGBColorSpace;drawLed(0)}return ledTex}
/* Dalle LED : de près, chaque pixel se distingue ; de loin, l'image reste pleine */
export const LEDK={value:1};
function dalle(mt,pas){const u={uP:{value:(pas>.1?pas:3.9)/1000},uLK:LEDK,uCt:LEDV.ct,uSa:LEDV.sa};mt.onBeforeCompile=q=>{Object.assign(q.uniforms,u);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 px;varying vec2 vPx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPx=px;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPx;uniform float uP,uLK,uCt,uSa;').replace('#include <map_fragment>',`#include <map_fragment>
 {float vl=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=max(vec3(0.),mix(vec3(vl),diffuseColor.rgb,uSa));diffuseColor.rgb=pow(diffuseColor.rgb,vec3(uCt));}
 {vec2 g=vPx/uP;float f=max(fwidth(g.x),fwidth(g.y)),k=1.-smoothstep(.16,.5,f);if(k>.001){vec2 e=abs(fract(g)-.5);float d=1.-smoothstep(.24-f,.24+f,max(e.x,e.y));diffuseColor.rgb*=mix(1.,.12+2.9*d,k);}diffuseColor.rgb*=uLK;}`)};mt.customProgramCacheKey=()=>'dalle'}
const w0=o=>CAT[o.k].pn?CAT[o.k].pw*o.prm.cols:o.prm.w;
let LEDMAP=null;export const setLedMap=m=>LEDMAP=m;
/* Largeur, hauteur et profondeur d'un mur en dalles, courbure comprise */
export function ledDims(o){const c=CAT[o.k],q=o.prm,a=(q.cur||0)*rad,n=q.cols;let x=0,z=0,lo=0,hi=0;for(let i=0;i<n;i++){const t=(i-(n-1)/2)*a;x+=Math.cos(t)*c.pw;z+=Math.sin(t)*c.pw;lo=Math.min(lo,z);hi=Math.max(hi,z)}q.w=+x.toFixed(3);q.h=+(c.ph*q.rows).toFixed(3);q.d=+(c.d+hi-lo).toFixed(3)}
/* Point d'un écran ou d'un objet incliné, en coordonnées du monde */
export const ptOf=(o,x,y,z)=>new T.Vector3(x,y,z).applyEuler(new T.Euler((o.r[0]||0)*rad,(o.r[1]||0)*rad,(o.r[2]||0)*rad,'YXZ')).add(new T.Vector3(...o.p));
/* Image répartie : chaque dalle prend sa part selon son axe horizontal et sa hauteur, sol et plafond dépliés */
export const spanUV=(o,p)=>{const a=(o.r[1]||0)*rad,t=(o.r[0]||0)*rad,c=Math.cos(a);return[Math.abs(c)>.5?p.x:-p.z*Math.sign(Math.sin(a)),p.y*Math.cos(t)-p.z*Math.abs(Math.sin(t))]};
export function buildItem(o,venue,imports){
  const c=CAT[o.k],q=o.prm,G=new T.Group();G.userData.id=o.id;const u=G.userData;
  if(c.t==='array'){const rel={...o,p:[0,0,0],r:[0,0,0]},E=elements(rel),L=elementLA(o.k,c),back=[];poser(bumper(o.k,c),G);
    for(const e of E){const g=poser(L,new T.Group());g.position.set(...e.p);g.rotation.x=e.a;G.add(g);back.push(new T.Vector3(.03,-.01*c.h,-c.d/2-.035).applyAxisAngle(new T.Vector3(1,0,0),e.a).add(g.position))}
    if(back.length>1){const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.02,.12,-c.d*.3),...back]),E.length*5,.014,7),MD.gom);t.userData.fin=1;G.add(t)}}
  else if(c.t==='spk'||c.t==='sub'){const g=poser(enceinte(o.k,c),new T.Group());g.position.y=c.h/2;g.rotation.x=(q.tilt||0)*rad;G.add(g)}
  else if(c.t==='light'){const M=luminaire(o.k,c),root=new T.Group(),lens=new T.MeshStandardMaterial({color:'#0a0c12',roughness:.08,metalness:.25,emissive:'#000'}),yk=new T.Group(),hd=new T.Group();if(q.floor)root.rotation.z=Math.PI;G.add(root);u.lens=lens;u.lr=M.lr;u.by=M.by;const off=M.off,fan=M.fan;
    poser(M.base.filter(p=>!q.floor||!/steel/.test(p.m)),root,lens);poser(M.yoke,yk,lens);poser(M.head,hd,lens);hd.position.y=M.piv;
    yk.add(hd);root.add(yk);u.yoke=yk;u.head=hd;u.piv=hd.position.y;
    const mt=beamMat(),bg=new T.Group();bg.userData.nopick=1;off.forEach(([x],i)=>{const b=new T.Mesh(coneG,mt);b.frustumCulled=false;b.renderOrder=5;b.userData.nopick=1;b.position.x=x;if(fan)b.rotation.z=(i-(off.length-1)/2)*fan;bg.add(b)});bg.position.y=u.by;hd.add(bg);u.beam=bg;u.bmat=mt;u.nb=off.length}
  else if(c.t==='truss'){const m=new T.Mesh(trussGeo(o),MT.alu);m.castShadow=true;if(!c.vert&&!c.node&&!c.ring&&!c.cv&&c.ch!==2&&q.len>=3)poser(cables(q.len,(c.h||c.w)-.05),G);if(c.vert){m.rotation.z=Math.PI/2;m.position.y=q.len/2+.02;const b=c.w>.35?1.1:.9;G.add(box(b,.02,b,MT.steel,0,.01,0))}G.add(m);if(c.sh==='arch')for(const s of[-1,1]){const p=tAt(o,s*q.len/2);G.add(box(.8,.02,.8,MT.steel,p[0],.01,0))}}
  else if(c.t==='batten'){const L=q.len,m=cyl(.025,L,MT.steel,0,0,0,'x');G.add(m);const n=5;for(let i=0;i<n;i++)G.add(cyl(.004,Math.max(.1,venue.m.gridH-o.p[1]),MT.chain,-L/2+.4+(L-.8)*i/(n-1),Math.max(.1,venue.m.gridH-o.p[1])/2,0))}
  else if(c.t==='motor'){poser(palan(),G);const l=Math.max(.05,(q.top||0)-o.p[1]-.5);const cm=cyl(.008,l,MT.chain,0,.5+l/2,0);G.add(cm);const a=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.03,.46,0],[.12,.36,0],[.19,.24,0],[.2,.1,0]].map(p=>new T.Vector3(...p))),10,.007,5),MT.chain);a.userData.fin=1;G.add(a);const sh=new T.Mesh(new T.TorusGeometry(.05,.012,8,16),MT.steel);sh.position.y=.5+l;G.add(sh);u.ch={m:cm,s:sh,l};if(c.servo)G.add(box(.05,.06,.012,MT.srv,.0,.4,.09))}
  else if(c.t==='sfx'){const g=new T.Group(),ti=(q.tilt||0)*rad,hot=new T.MeshBasicMaterial({color:'#e8963a'});G.add(g);
    if(c.fx==='swirl')g.add(box(c.w*.9,.05,.05,MT.steel,0,c.h-.03,0),cyl(c.w*.42,c.h*.5,MT.blk,0,c.h*.6,0),cyl(c.w*.5,.05,MT.steel,0,c.h*.28,0),box(c.w*.95,.02,.09,MT.alu,0,c.h*.2,0),box(.09,.02,c.w*.95,MT.alu,0,c.h*.2,0));
    else if(c.fx==='confetti'){const r=c.w>.3?.16:.05,l=c.h*(c.w>.3?.62:.92);if(c.w>.3)g.add(box(c.w,c.h*.42,c.d,MT.blk,0,c.h*.21,0),box(c.w+.02,.03,c.d+.02,MT.alu,0,c.h*.42,0));else g.add(box(.3,.03,.3,MT.steel,0,.015,0));const p=new T.Group();p.position.y=c.w>.3?c.h*.42:.05;p.rotation.x=ti;p.add(cyl(r,l,c.w>.3?MT.steel:MT.alu,0,l/2,0));g.add(p)}
    else if(c.fx==='fog'){g.add(box(c.w,c.h*.8,c.d,MT.blk,0,c.h*.45,0),cyl(.035,.06,MT.steel,0,c.h*.5,c.d/2+.02,'z'),box(c.w*.8,.02,.03,MT.alu,0,c.h*.95,0))}
    else{g.add(box(c.w,c.h*.86,c.d,c.fx==='spark'?MT.spk:MT.blk,0,c.h*.43,0),box(c.w*.96,.02,c.d*.96,MT.steel,0,c.h*.87,0));const p=new T.Group();p.position.y=c.h*.88;p.rotation.x=ti;p.add(cyl(c.w*.16,c.h*.16,MT.alu,0,c.h*.06,0));g.add(p);const l=new T.Mesh(new T.PlaneGeometry(.05,.02),hot);l.position.set(0,c.h*.55,c.d/2+.003);g.add(l)}}
  else{const w=q.w,h=q.h,d=q.d,mt=std({color:q.c||c.c,roughness:.9,side:T.DoubleSide});
    if(c.f==='drape'){wrap(mt,'tissu',q.c||c.c,.55,.55);mt.roughness=.97;def(mt,{VOILE:'.4',LISERE:'.7'});const n=Math.min(700,Math.max(16,Math.round(w*36))),e=new T.PlaneGeometry(w,h,n,3),p=e.attributes.position,am=.075*Math.min(1,d*8);for(let i=0;i<p.count;i++){const x=p.getX(i)+w/2,v=.5-p.getY(i)/h,s=Math.sin(x*13+Math.sin(x*2.3)*1.1);p.setZ(i,(Math.sign(s)*Math.pow(Math.abs(s),.7)+.28*Math.sin(x*29+1.7))*am*(.75+.35*v))}e.computeVertexNormals();const m=new T.Mesh(e,mt);m.position.y=h/2;m.castShadow=m.receiveShadow=true;G.add(m)}
    else if(c.f==='riser'){wrap(mt,'scene','#3a3733',1.6,.5);G.add(box(w,.06,d,mt,0,h-.03,0));for(const x of[-1,1])for(const z of[-1,1])G.add(box(.05,Math.max(.01,h-.06),.05,MT.alu,x*(w/2-.06),(h-.06)/2,z*(d/2-.06)));G.add(box(w-.02,Math.max(.01,h-.08),.01,mt,0,(h-.06)/2,d/2-.01))}
    else if(c.f==='stairs'){const n=Math.max(2,Math.round(h/.2));for(let i=0;i<n;i++)G.add(box(w,h*(i+1)/n,d/n,mt,0,h*(i+1)/n/2,d/2-d/n*(i+.5)))}
    else if(c.f==='led'){const n=c.pn?q.cols:1,rw=c.pn?q.rows:1,pw=w0(o)/n,ph=h/rw,cu=c.pn?(q.cur||0)*rad:0,gp=c.pn?.006:.03,P=[],UV=[],PX=[],I=[],N=[],mp=LEDMAP;let x=0,z=0;const cs=[];for(let i=0;i<n;i++){const a=(i-(n-1)/2)*cu;cs.push([x+Math.cos(a)*pw/2,z+Math.sin(a)*pw/2,a]);x+=Math.cos(a)*pw;z+=Math.sin(a)*pw}
      const xm=x/2,zs=cs.map(v=>v[1]),z0=cu>0?Math.min(...zs):cu<0?Math.max(...zs):0;
      cs.forEach(([cx,cz,a],i)=>{const X=cx-xm,Z=cz-z0,b=box(pw-.004,h,d,MT.blk,X,h/2,Z);b.rotation.y=-a;if(!cu&&!c.tr)b.visible=false;if(c.tr){b.visible=false;for(const s of[-1,1])G.add(box(.02,h,.02,MT.steel,X+Math.cos(a)*s*(pw/2-.01),h/2,Z+Math.sin(a)*s*(pw/2-.01)))}G.add(b);const nx=-Math.sin(a),nz=Math.cos(a),fx=X+nx*(d/2+.004),fz=Z+nz*(d/2+.004);for(let r=0;r<rw;r++){const k=P.length/3;for(const[sx,sy]of[[-1,0],[1,0],[1,1],[-1,1]]){const e=sx*(pw/2-gp/2),px=fx+Math.cos(a)*e,pz=fz+Math.sin(a)*e,y=r*ph+(sy?ph-gp/2:gp/2);P.push(px,y,pz);N.push(nx,0,nz);PX.push(i*pw+e,y);if(mp){const w=spanUV(o,ptOf(o,px,y,pz));UV.push((w[0]-mp[0])/(mp[1]-mp[0]),(w[1]-mp[2])/(mp[3]-mp[2]))}else UV.push((i+(sx+1)/2)/n,(r+sy)/rw)}I.push(k,k+1,k+2,k,k+2,k+3)}});if(!cu&&!c.tr){G.children.filter(b=>!b.visible).forEach(b=>G.remove(b));G.add(box(w,h,d,MT.blk,0,h/2,0))}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('px',new T.Float32BufferAttribute(PX,2));g.setIndex(I);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:ledTexture(),toneMapped:false,...(c.tr?{transparent:true,opacity:.62,side:T.DoubleSide}:{})}));s.material.color.setScalar(q.off?0:.85*(q.br??100)/100);u.ledm=s.material;dalle(s.material,parseFloat(String(c.pitch||3.9).replace(',','.')));G.add(s);u.led=1}
    else if(c.f==='arch'){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h);s.lineTo(w/2,h);s.lineTo(w/2,0);s.lineTo(w*.32,0);s.lineTo(w*.32,h*.5);s.absarc(0,h*.5,w*.32,0,Math.PI,false);s.lineTo(-w*.32,0);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mt);m.position.z=-d/2;m.castShadow=m.receiveShadow=true;G.add(m)}
    else if(c.f==='star'){const R=w/2,y0=R*.98,pt=(i,k=1)=>{const a=Math.PI/2+i*Math.PI/5,q=(i%2?R*.46:R)*k;return[Math.cos(a)*q,y0+Math.sin(a)*q]},sh=new T.Shape();for(let i=0;i<10;i++)i?sh.lineTo(...pt(i)):sh.moveTo(...pt(i));sh.closePath();const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),mt);m.position.z=-d/2;m.castShadow=m.receiveShadow=true;mt.roughness=.35;mt.metalness=.3;G.add(m);
      const L=[[],[]],n=Math.max(2,Math.round(R*.62/.16));let j=0;for(let i=0;i<10;i++)for(let u=0;u<n;u++){const a=pt(i,.87),b=pt((i+1)%10,.87),k=u/n;L[j++%2].push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}L.forEach((P,i)=>{const o=new T.InstancedMesh(BULBG,BULB[i],P.length),M=new T.Matrix4();P.forEach((p,k)=>o.setMatrixAt(k,M.makeTranslation(p[0],p[1],d/2+.02)));o.frustumCulled=false;G.add(o)});
      for(const s of[-1,1])G.add(box(.05,y0*1.1,.05,MT.steel,s*R*.3,y0*.55,-d/2-.04),box(.05,.04,.7,MT.steel,s*R*.3,.02,-d/2-.3))}
    else if(c.f==='disc'){const m=new T.Mesh(new T.CylinderGeometry(w/2,w/2,d,64),mt);m.rotation.x=Math.PI/2;m.position.y=h/2;m.castShadow=true;G.add(m)}
    else if(c.f==='table'){G.add(box(w,.04,d,mt,0,h-.02,0));for(const x of[-1,1])for(const z of[-1,1])G.add(box(.05,h-.04,.05,mt,x*(w/2-.06),(h-.04)/2,z*(d/2-.06)))}
    else if(c.f==='person'&&(()=>{const p=person(whoOf(o));if(!p)return false;const k=h===1.75?1:h/1.72;p.forEach(x=>{x.scale.setScalar(k);G.add(x)});return true})());
    else if(c.f==='person'){const s=h/1.75,A=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x*s,y*s,z*s);o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;G.add(o);return o},lim=(a,b,r0,r1,m)=>{const p=new T.Vector3(...a),q2=new T.Vector3(...b),d2=q2.clone().sub(p),l=d2.length(),o=A(new T.CapsuleGeometry(1,1,4,12),m,...p.clone().add(q2).multiplyScalar(.5).toArray());o.geometry=new T.CylinderGeometry(r1,r0,l,14,1);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d2.normalize());A(new T.SphereGeometry(r1,12,10),m,...b);A(new T.SphereGeometry(r0,12,10),m,...a)};
      const pants=std({color:'#1d2026',roughness:.9}),skin=std({color:'#9b7f6c',roughness:.75}),shoe=std({color:'#0e0f11',roughness:.5});
      for(const x of[-1,1]){lim([x*.095,.9,0],[x*.115,.48,.015],.088,.06,pants);lim([x*.115,.48,.015],[x*.125,.1,-.02],.06,.045,pants);A(new T.CapsuleGeometry(.045,.16,4,10),shoe,x*.13,.045,.045).rotation.x=Math.PI/2;lim([x*.185,1.41,0],[x*.255,1.14,-.01],.058,.045,mt);lim([x*.255,1.14,-.01],[x*.235,.9,.09],.043,.033,x>0?mt:mt);A(new T.SphereGeometry(.042,12,10),skin,x*.232,.86,.105).scale.set(.8*s,1.25*s,.9*s)}
      const pr=[[.135,.86],[.155,.92],[.142,1.04],[.15,1.16],[.178,1.3],[.185,1.38],[.15,1.445],[.07,1.485],[.052,1.5]].map(p=>new T.Vector2(...p));A(new T.LatheGeometry(pr,28),mt,0,0,0).scale.z=.62*s;A(new T.CylinderGeometry(.048,.055,.1,14),skin,0,1.515,.005);A(new T.SphereGeometry(.098,24,18),skin,0,1.635,.012).scale.set(.83*s,1.16*s,.98*s);A(new T.SphereGeometry(.102,24,14,0,Math.PI*2,0,1.75),std({color:'#1c1512',roughness:.95}),0,1.65,-.006).scale.set(.86*s,1.04*s,1*s);G.children[G.children.length-1].rotation.x=-.42}
    else if(c.f==='import'){const src=imports[q.file];if(src){const k=src.clone(true),bb=new T.Box3().setFromObject(k),sz=bb.getSize(new T.Vector3()),ce=bb.getCenter(new T.Vector3()),s=q.h/(sz.y||1);if(q.plan){const f=q.w/(sz.x||1);k.scale.multiplyScalar(f)}else k.scale.multiplyScalar(s);const b2=new T.Box3().setFromObject(k);b2.getCenter(ce);k.position.x-=ce.x;k.position.z-=ce.z;k.position.y-=b2.min.y;G.add(k)}else{const b=box(w,h,d,new T.MeshStandardMaterial({color:'#6ab8ff',wireframe:true}),0,h/2,0);G.add(b)}}
    else if(c.f==='eau'){const b=.06,e=std({color:'#0d0e10',roughness:.4}),s=new T.Mesh(new T.PlaneGeometry(Math.max(.1,w-2*b),Math.max(.1,d-2*b)),eau(std({color:q.c||c.c,roughness:.06}),HAZE.t));s.rotation.x=-Math.PI/2;s.position.y=Math.max(.02,h-.02);s.receiveShadow=true;G.add(s,box(w,h,b,e,0,h/2,d/2-b/2),box(w,h,b,e,0,h/2,-d/2+b/2),box(b,h,d-2*b,e,w/2-b/2,h/2,0),box(b,h,d-2*b,e,-w/2+b/2,h/2,0))}
    else{if(o.k==='cyclo')def(mt,{VOILE:'.6'});G.add(box(w,h,d,mt,0,h/2,0))}}
  return G}
export function lightDir(o,s){const q=s||o.prm,yaw=((o.r[1]||0)+ (q.pan||0))*rad,t=(q.tilt||0)*rad;const f=o.prm.floor?-1:1;return new T.Vector3(-Math.sin(yaw)*Math.sin(t),-f*Math.cos(t),-Math.cos(yaw)*Math.sin(t))}
/* Décalage du moment pour ce que portent des moteurs asservis : la position d'installation ne change pas */
export const OFF=new Map();const O0=[0,0,0];export const offOf=o=>OFF.get(o.id)||O0;
export function lightOrigin(o,u){const d=OFF.get(o.id)||O0;return new T.Vector3(o.p[0]+d[0],o.p[1]+d[1]+(o.prm.floor?-u.piv:u.piv),o.p[2]+d[2])}
export function photom(c,q){const z=q.zoom;let cd,lm;if(c.tubes){cd=c.tubes[z]||null;lm=c.lmt[z]||null}else{lm=c.lm||null;cd=Math.min(c.cd||Infinity,lm?lm/(2*Math.PI*(1-Math.cos(z/2*rad))):Infinity);if(!isFinite(cd))cd=null}return{cd,lm}}
