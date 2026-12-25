// Allègement de l'affichage : pièces identiques dessinées en une fois, faisceaux réunis en un seul lot, mémoire de la carte graphique libérée.
import * as T from 'three';
/* Profondeur de la scène, lue par les faisceaux et les effets rendus à part en demi-définition */
export const VOL={tD:{value:null},uD:{value:0},uO:{value:0},uP:{value:new T.Vector4(1,1,.1,300)}};
export const FOND='uniform sampler2D tD;uniform float uD,uO;uniform vec4 uP;float fond(float dz,float e){if(uD<.5)return 1.;float d=texture2D(tD,gl_FragCoord.xy*uP.xy).x;float z=uO>.5?mix(uP.z,uP.w,d):uP.z*uP.w/(uP.w-(uP.w-uP.z)*d);return clamp((z-dz)/e+.15,0.,1.);}';
/* Lumière ajoutée sans toucher à l'opacité ; la couverture sert aux fumées */
export const AJOUT={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
export const VL=2,CACHE=3;
const coneG=(()=>{const g=new T.CylinderGeometry(1,1,1,36,6,true);g.translate(0,-.5,0);return g})();
/* Tous les faisceaux du plateau en un seul dessin */
export function makeFaisceaux(scene,HAZE){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...AJOUT,uniforms:{tt:HAZE.t,hk:HAZE.k,...VOL},
  vertexShader:`attribute vec4 aC,aG;attribute vec2 aR;varying vec3 vN,vV,vW,vA;varying float t,an,dz,vr;varying vec4 vC;varying vec3 vG;void main(){vec3 p=position;float len=aG.w,r0=aR.x,r1=aR.y;vC=aC;vG=aG.xyz;t=-p.y;float r=mix(r0,r1,t);vr=r;an=atan(p.z,p.x);vec3 q=vec3(p.x*r,p.y*len,p.z*r);vec4 w=modelMatrix*instanceMatrix*vec4(q,1.);vec4 mv=viewMatrix*w;dz=-mv.z;mat3 nm=mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix);vV=normalize(-mv.xyz);vA=normalize(nm*vec3(0.,-1.,0.));vN=normalize(nm*vec3(p.x,(r1-r0)/len,p.z));vW=w.xyz;gl_Position=projectionMatrix*mv;}`,
  /* Fumée légère entraînée lentement, cœur plus dense, diffusion plus forte quand le faisceau vient vers l'œil */
  fragmentShader:`varying vec3 vN,vV,vW,vA;varying float t,an,dz,vr;varying vec4 vC;varying vec3 vG;uniform float tt,hk;${FOND}
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){float c=abs(dot(normalize(vN),normalize(vV))),f=.72*pow(c,2.4)+.5*pow(c,9.);float a=f*vC.a*(.10/(.10+vr))*smoothstep(1.,.78,t)*smoothstep(.15,1.6,dz);
   if(a<.0012)discard;a*=fond(dz,.35);if(a<.0012)discard;
   float mu=dot(normalize(vA),normalize(vV)),g=.55,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);a*=mix(1.,hg,.32);
   vec3 q=vW*.55+vec3(tt*.05,-tt*.03,tt*.04);float s=ns(q)*.66+ns(q*2.3+3.)*.34;a*=mix(1.,.45+1.1*s,hk);
   if(vG.x>.5){a*=.35+1.1*smoothstep(-.1,.45,sin(an*vG.y+vG.z*vG.y));}a*=.86;gl_FragColor=vec4(vC.rgb*a,a);}`});
  let im=null,cap=0,at=null;const fr=new T.Frustum(),pm=new T.Matrix4(),sp=new T.Sphere(),d=new T.Vector3();
  const grow=n=>{if(im){scene.remove(im);im.geometry.dispose();im.dispose()}cap=Math.ceil(n*1.3)+16;const g=new T.BufferGeometry();g.index=coneG.index;g.setAttribute('position',coneG.attributes.position);at=[4,4,2].map(k=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(T.DynamicDrawUsage);return a});['aC','aG','aR'].forEach((k,i)=>g.setAttribute(k,at[i]));im=new T.InstancedMesh(g,mat,cap);im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.frustumCulled=false;im.renderOrder=5;im.raycast=()=>{};im.userData.nopick=1;im.layers.set(VL);scene.add(im);return im};
  return{get mesh(){return im},update(roots,cam){let n=0;for(const g of roots)if(g.visible&&g.userData.beam?.visible)n+=g.userData.beam.children.length;if(n>cap||!im)grow(n);const[C,G,Q]=at.map(a=>a.array),M=im.instanceMatrix.array;let i=0;
    fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(const g of roots){const b=g.userData.beam;if(!g.visible||!b?.visible)continue;const U=g.userData.bmat.uniforms,L=U.len.value,r1=U.r1.value;for(const x of b.children){const e=x.matrixWorld.elements;d.set(-e[4],-e[5],-e[6]);sp.center.setFromMatrixPosition(x.matrixWorld).addScaledVector(d,L/2);sp.radius=Math.hypot(L/2,r1);if(!fr.intersectsSphere(sp))continue;
      M.set(e,i*16);const c=U.col.value;C[i*4]=c.r;C[i*4+1]=c.g;C[i*4+2]=c.b;C[i*4+3]=U.I.value;G[i*4]=U.gobo.value;G[i*4+1]=U.gn.value;G[i*4+2]=U.rot.value;G[i*4+3]=L;Q[i*2]=U.r0.value;Q[i*2+1]=r1;i++}}
    im.count=i;im.visible=i>0;if(i){im.instanceMatrix.needsUpdate=true;at.forEach(a=>a.needsUpdate=true)}return i}}}
/* Pièces identiques : même forme et même matière, un seul dessin */
export function makeLots(scene,clip){
  const G=new T.Group();G.name='Lots';scene.add(G);const map=new Map();let sale=true,L=[];
  const len=new T.MeshStandardMaterial({color:'#0a0c12',roughness:.08,metalness:.25,clippingPlanes:clip});len.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\ntotalEmissiveRadiance+=vColor;\n#elif defined(USE_COLOR)\ntotalEmissiveRadiance+=vColor;\n#endif')};len.customProgramCacheKey=()=>'lentille';
  function faire(roots){const K=new Map();for(const g of roots){const u=g.userData;g.traverse(x=>{if(!x.isMesh||x.isInstancedMesh||Array.isArray(x.material)||x.material.transparent)return;x.layers.set(0);const l=u.lens&&x.material===u.lens,k=x.geometry.uuid+(l?'L':x.material.uuid)+(x.castShadow?1:0)+(x.receiveShadow?1:0);let e=K.get(k);if(!e)K.set(k,e={k,l,x:[]});e.x.push([x,g])})}
    L=[];for(const e of K.values()){if(e.x.length<3)continue;let q=map.get(e.k);if(q&&q.cap<e.x.length){G.remove(q.im);q.im.dispose();q=null}const o=e.x[0][0];if(!q){const cap=Math.ceil(e.x.length*1.2);q={cap,im:new T.InstancedMesh(o.geometry,e.l?len:o.material,cap)};q.im.instanceMatrix.setUsage(T.DynamicDrawUsage);if(e.l)q.im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage);q.im.frustumCulled=false;q.im.raycast=()=>{};q.im.castShadow=o.castShadow;q.im.receiveShadow=o.receiveShadow;q.im.matrixAutoUpdate=false;G.add(q.im);map.set(e.k,q)}q.x=e.x;q.l=e.l;q.vu=1;L.push(q);e.x.forEach(([x])=>x.layers.set(CACHE))}
    for(const[k,q]of map){if(!q.vu){G.remove(q.im);q.im.dispose();map.delete(k)}q.vu=0}}
  return{G,sale(){sale=true},get n(){return L.length},update(roots){if(sale){sale=false;faire(roots)}
    for(const q of L){const A=q.im.instanceMatrix.array,C=q.im.instanceColor?.array;let i=0,ch=q.n===undefined;for(const[x,g]of q.x){if(!x.visible||!g.visible)continue;const e=x.matrixWorld.elements,o=i*16;for(let k=0;k<16;k++)if(A[o+k]!==e[k]){if(Math.abs(A[o+k]-e[k])>1e-6)ch=true;A[o+k]=e[k]}if(C){const m=x.material,v=m.emissiveIntensity,c=m.emissive;C[i*3]=c.r*v;C[i*3+1]=c.g*v;C[i*3+2]=c.b*v}i++}
      if(i!==q.n)ch=true;q.n=i;q.im.count=i;q.im.visible=i>0;if(ch)q.im.instanceMatrix.needsUpdate=true;if(C)q.im.instanceColor.needsUpdate=true}}}}
/* Ménage : ce qui ne sert plus quitte la carte graphique. Une forme reprise plus tard y revient seule. */
export function makeMenage(scene){const seen={g:new Set(),t:new Set()};let tm=0;const pour=(r,g,t)=>r.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material)for(const m of[o.material].flat())for(const k in m){const v=m[k];if(v&&v.isTexture&&!v.isRenderTargetTexture)t.add(v)}});
  const run=()=>{tm=0;const g=new Set(),t=new Set();pour(scene,g,t);for(const x of seen.g)if(!g.has(x))x.dispose();for(const x of seen.t)if(!t.has(x))x.dispose();seen.g.clear();seen.t.clear()};
  return{noter(r){pour(r,seen.g,seen.t);clearTimeout(tm);tm=setTimeout(run,1200)},run}}
