// Matières réelles, libres de droits (Poly Haven et ambientCG, licence CC0) : teinte neutre, couleur donnée par chaque salle.
import * as T from 'three';
import {BRUIT} from './physique.js';
const MEAN={platre:.86,beton:.8,bois:.8,parquet:.78,scene:.72,moquette:.72,tissu:.84,pelouse:.8,sol:.8},cache=new Map();let onLoad=()=>{};
/* Sur téléphone, 512 points suffisent et prennent deux fois moins de mémoire */
const TEL=matchMedia('(pointer:coarse)').matches,reduit=im=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(im.height*512/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
export const texReady=f=>onLoad=f;
const dot=c=>{const e=document.createElement('canvas');e.width=e.height=2;const g=e.getContext('2d');g.fillStyle=c;g.fillRect(0,0,2,2);return e};
export function image(url,{srgb=true,flip=true,wrap=true,fill='#c8c8c8'}={}){const k=url+srgb+flip;if(cache.has(k))return cache.get(k);const t=new T.Texture(dot(fill));if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=flip;t.anisotropy=8;t.needsUpdate=true;cache.set(k,t);const im=new Image();im.decoding='async';im.onload=()=>{t.dispose();t.image=TEL&&im.width>512?reduit(im):im;t.needsUpdate=true;onLoad()};im.src=url;return t}
export const tex=n=>image(`tex/${n}.jpg`,{fill:'#'+new T.Color(MEAN[n],MEAN[n],MEAN[n]).convertLinearToSRGB().convertSRGBToLinear().getHexString()}),nor=n=>image(`tex/${n}_n.jpg`,{srgb:false,fill:'#8080ff'});
export const gain=n=>1/Math.pow(MEAN[n],2.2);
/* Matière posée à l'échelle réelle : s = taille du motif en mètres, k = relief, turn = fil du bois couché */
export function wrap(mt,n,color,s=2.4,k=.7,turn=0){mt.map=null;if(color)mt.color.set(color);const U={tM:{value:tex(n)},tN:{value:nor(n)},uS:{value:s},uK:{value:k},uG:{value:gain(n)}};
  mt.onBeforeCompile=q=>{Object.assign(q.uniforms,U);
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWq,vNq;').replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
      #endif
      vWq=(modelMatrix*wq).xyz;vNq=mat3(modelMatrix)*nq;}`);
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWq,vNq;uniform sampler2D tM,tN;uniform float uS,uK,uG;vec2 qU,qX,qY;vec3 qT,qB;float qR,qN;'+BRUIT)
      .replace('#include <map_fragment>',`{vec3 a=abs(normalize(vNq));vec3 p=vWq/uS,dx=dFdx(p),dy=dFdy(p);
        if(a.y>.62){qU=p.xz;qX=dx.xz;qY=dy.xz;qT=vec3(1.,0.,0.);qB=vec3(0.,0.,1.);}else if(a.x>a.z){qU=p.zy;qX=dx.zy;qY=dy.zy;qT=vec3(0.,0.,1.);qB=vec3(0.,1.,0.);}else{qU=p.xy;qX=dx.xy;qY=dy.xy;qT=vec3(1.,0.,0.);qB=vec3(0.,1.,0.);}
        ${turn?'qU=qU.yx;qX=qX.yx;qY=qY.yx;vec3 qs=qT;qT=qB;qB=qs;':''}
        vec3 c=textureGrad(tM,qU,qX,qY).rgb;float v=textureGrad(tM,qU*.137+.31,qX*.137,qY*.137).g;float fd=1.-smoothstep(1.2,6.,length(vViewPosition));if(fd>.01){float e=textureGrad(tM,qU*4.7+.13,qX*4.7,qY*4.7).g*uG;diffuseColor.rgb*=mix(1.,e,.5*fd);}qR=c.g*uG;diffuseColor.rgb*=c*uG*mix(1.,v*uG,.35);
        /* Bruit procédural à l'échelle réelle : patine, passages, poussière, sans répétition */
        vec2 w=qU*uS;qN=b2(w*.55)*.5+b2(w*1.9+7.)*.32+b2(w*7.3)*.18;float fl=a.y>.62?.2:.05;diffuseColor.rgb*=1.+fl*(qN*2.-1.);}`)
      /* Zones usées plus mates, zones lisses plus brillantes */
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(.72+.32*qR)*mix(1.28,.72,smoothstep(.25,.75,qN)),.05,1.);')
      .replace('#include <normal_fragment_maps>','{vec2 t=textureGrad(tN,qU,qX,qY).xy*2.-1.;float fd=1.-smoothstep(1.2,6.,length(vViewPosition));if(fd>.01)t+=(textureGrad(tN,qU*4.7+.13,qX*4.7,qY*4.7).xy*2.-1.)*.6*fd;normal=normalize(normal+(viewMatrix*vec4(qT*t.x+qB*t.y,0.)).xyz*uK);}')};
  mt.customProgramCacheKey=()=>'mq'+turn;return mt}
/* Modèles emballés : positions, normales, dessin et couleurs quantifiés */
export function unpack(M){const s=atob(M.d),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);let o=0;const al=()=>{o=(o+3)&~3};return M.p.map(p=>{const g=new T.BufferGeometry(),n=p.v,P=new Float32Array(n*3),q=new Uint16Array(b.buffer,o,n*3);for(let i=0;i<n*3;i++)P[i]=M.lo[i%3]+q[i]/65535*M.sc[i%3];o+=n*6;al();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b.buffer.slice(o,o+n*3)),3,true));o+=n*3;al();
    if(p.u===1){g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b.buffer.slice(o,o+n*4)),2,true));o+=n*4}else if(p.u===2){g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b.buffer.slice(o,o+n*8)),2));o+=n*8}
    if(p.col){const c=new Float32Array(n*3),k=new T.Color();for(let i=0;i<n;i++){k.setRGB(b[o+i*3]/255,b[o+i*3+1]/255,b[o+i*3+2]/255,T.SRGBColorSpace);k.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));o+=n*3;al()}
    g.setIndex(new T.BufferAttribute(new Uint16Array(b.buffer.slice(o,o+p.i*2)),1));o+=p.i*2;al();return{g,m:p.m,n:p.g}})}
