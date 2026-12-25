// Lumière et matières : ombres à pénombre variable, contre-jour, tissus et peau translucides, bruit procédural.
// Les morceaux de shader de three.js sont remplacés ici, avant toute compilation : importer ce module en premier.
import * as T from 'three';
const C=T.ShaderChunk;
/* Pénombre vraie : nette au contact, douce au loin. Le grain change à chaque image d'affinage et disparaît à l'arrêt */
const pcss=`
 #ifndef PCSS_N
 #define PCSS_N 12
 #endif
 {vec2 tx=1./shadowMapSize;float sd=fract((projectionMatrix[2][0]+projectionMatrix[2][1]*1.7)*7919.);
  float a0=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy+sd*61.,vec2(.06711056,.00583715))));
  float S=.016*shadowRadius,zb=0.,nb=0.;vec2 R=vec2(clamp(S,2.5*tx.x,.03));
  for(int i=0;i<6;i++){float f=(float(i)+.5)/6.,a=float(i)*2.3999632+a0;float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*sqrt(f)*R));if(z<shadowCoord.z){zb+=z;nb+=1.;}}
  float r=1.3*tx.x;if(nb>0.){zb/=nb;r=clamp(S*max(0.,(1.-zb)/max(1e-5,1.-shadowCoord.z)-1.),1.3*tx.x,.03);}
  float s=0.;for(int i=0;i<PCSS_N;i++){float f=(float(i)+.5)/float(PCSS_N),a=float(i)*2.3999632+a0;s+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*sqrt(f)*r,shadowCoord.z-r*.012);}
  shadow=s/float(PCSS_N);}
`;
{const k='shadowmap_pars_fragment',s=C[k],a=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
 if(a>0&&b>a)C[k]=(s.slice(0,a)+'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n'+pcss+s.slice(b)).replace('#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\n#ifndef USE_TRANSMISSION\nuniform mat4 projectionMatrix;\n#endif\n')}
/* Lumière directe : VOILE = part de lumière qui traverse le tissu, PEAU = diffusion sous la peau, LISERE = contour éclairé à contre-jour */
{const k='lights_physical_pars_fragment',f='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';
 C[k]=C[k].replace(f,f+`
 #if defined(VOILE) || defined(PEAU) || defined(LISERE)
 {float nl=dot(geometryNormal,directLight.direction);
 #ifdef VOILE
 reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*RECIPROCAL_PI*float(VOILE)*saturate(-nl);
 #endif
 #ifdef PEAU
 reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*RECIPROCAL_PI*max(vec3(0.),saturate((vec3(nl)+vec3(.42,.16,.08))/vec3(1.42,1.16,1.08))-saturate(nl))*vec3(1.,.55,.4);
 #endif
 #ifdef LISERE
 float bk=saturate(.2-dot(directLight.direction,geometryViewDir)),rm=1.-saturate(dot(geometryNormal,geometryViewDir));
 reflectedLight.directSpecular+=directLight.color*(rm*rm*rm*bk*saturate(nl+.2)*float(LISERE)*.16);
 #endif
 }
 #endif`)}
export const def=(m,d)=>{m.defines={...m.defines,...d};return m};
/* Bruit de valeur, 2D et 3D */
export const BRUIT=`
float b2h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float b2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(b2h(i),b2h(i+vec2(1.,0.)),f.x),mix(b2h(i+vec2(0.,1.)),b2h(i+vec2(1.,1.)),f.x),f.y);}
float b3h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float b3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(b3h(i),b3h(i+vec3(1.,0.,0.)),f.x),mix(b3h(i+vec3(0.,1.,0.)),b3h(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(b3h(i+vec3(0.,0.,1.)),b3h(i+vec3(1.,0.,1.)),f.x),mix(b3h(i+vec3(0.,1.,1.)),b3h(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
`;
/* Grain du matériel : peinture granitée des caissons, métal brossé et usé. pas = taille du grain en m, h = hauteur du relief en m */
export function grain(mt,pas,h,us=.25){mt.onBeforeCompile=q=>{
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGr;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGr=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGr;'+BRUIT)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;{float w=b3(vGr*9.)*.65+b3(vGr*31.)*.35;roughnessFactor=clamp(roughness*(1.+${us.toFixed(2)}*(w*2.-1.)),.05,1.);diffuseColor.rgb*=1.+${(us*.45).toFixed(3)}*(w*2.-1.);}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 g=vGr/${pas.toFixed(5)};float fd=1.-smoothstep(.25,.8,max(length(dFdx(g)),length(dFdy(g))));if(fd>.01){float e=b3(g)*${h.toFixed(6)};vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(e)*r1+dFdy(e)*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr),fd));}}`)};
 const k='gr'+pas+h+us;mt.customProgramCacheKey=()=>k;return mt}
/* Eau : rides, fond visible et caustiques éclairées par les projecteurs */
export function eau(mt,t){mt.onBeforeCompile=q=>{q.uniforms.uT=t;
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEa;').replace('#include <project_vertex>','#include <project_vertex>\nvEa=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vEa;uniform float uT;'+BRUIT+`
float ride(vec2 p){return b2(p*2.1+uT*vec2(.35,.22))*.6+b2(p*5.3-uT*vec2(.4,.55))*.28+b2(p*12.7+uT*vec2(-.7,.6))*.12;}
float caus(vec2 p){p+=.22*vec2(b2(p*1.7+uT*.5),b2(p*1.7+9.-uT*.45));float a=1.-abs(2.*b2(p*3.3+uT*.32)-1.),b=1.-abs(2.*b2(p*3.9+5.-uT*.27)-1.);return pow(a,7.)+pow(b,7.)+2.5*pow(a*b,5.);}`)
   .replace('#include <map_fragment>',`{vec3 v=normalize(cameraPosition-vEa);vec2 f=vEa.xz-v.xz/max(.35,v.y)*.09;float c=caus(f);vec2 j=abs(fract(f*2.)-.5);float jt=smoothstep(.485,.497,max(j.x,j.y));diffuseColor.rgb*=(.55+.35*b2(f*3.))*(1.-.35*jt)+c*1.05;}`)
   .replace('#include <normal_fragment_maps>','{float e=.02,h=ride(vEa.xz);vec3 w=normalize(vec3((h-ride(vEa.xz+vec2(e,0.)))*.05/e,1.,(h-ride(vEa.xz+vec2(0.,e)))*.05/e));normal=normalize((viewMatrix*vec4(w,0.)).xyz);}')};
 mt.customProgramCacheKey=()=>'eau';return mt}
