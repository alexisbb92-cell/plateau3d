// Prédiction en champ direct. Aucune donnée polaire fabricant : directivité modélisée à partir des angles nominaux.
import {CAT} from './data.js';
const C=343,rad=Math.PI/180;
const AIR={63:.0001,125:.0003,250:.0011,500:.0028,1000:.005,2000:.009,4000:.0229,8000:.0766}; // dB/m, ISO 9613-2, 20 °C, 70 %
export function elements(o){ // éléments acoustiques d'un objet, en coordonnées monde
  const c=CAT[o.k],q=o.prm,yaw=(o.r[1]||0)*rad,cy=Math.cos(yaw),sy=Math.sin(yaw),out=[];
  const put=(ly,lz,a)=>{const ca=Math.cos(a),sa=Math.sin(a);out.push({p:[o.p[0]+lz*sy,o.p[1]+ly,o.p[2]+lz*cy],ly,lz,a,
    x:[cy,0,-sy],y:[sa*sy,ca,sa*cy],z:[ca*sy,-sa,ca*cy]})};
  if(c.t==='array'){let y=-.12,z=0,a=q.site*rad;const n=q.n;
    for(let i=0;i<n;i++){if(i)a+=(q.s1+(q.s2-q.s1)*(n>2?(i-1)/(n-2):0))*rad;
      const hy=-Math.cos(a)*c.h,hz=-Math.sin(a)*c.h;put(y+hy/2,z+hz/2,a);y+=hy;z+=hz}}
  else put(c.h/2,0,(q.tilt||0)*rad);
  return out}
export const angles=o=>{const e=elements(o);return e.map(v=>v.a/rad)};
const amp=(c,q,H,h,v,f,arr)=>{ // amplitude relative
  if(c.t==='sub')return 1;
  const Hf=Math.min(360,Math.max(H,25400/(f*c.w))); let dB=-6*(h/(Hf/2))**2; let s=1;
  if(arr){const u=Math.PI*c.h*f/C*Math.sin(v*rad);s=Math.abs(u)<1e-4?1:Math.sin(u)/u}
  else{const Vf=Math.min(360,Math.max(c.V,25400/(f*c.h)));dB-=6*(v/(Vf/2))**2}
  return s*10**(Math.max(dB,-24)/20)};
const FR=[.8,1,1.25];
/* Réglages du système (niveau, égaliseur, coupure) par enceinte, fournis par la page Système */
let SYS=null;export const setSys=f=>SYS=f;
export function prep(objs,brut){return objs.filter(o=>['array','spk','sub'].includes(CAT[o.k].t)&&!o.prm.mute).map(o=>[o,brut?null:SYS?.(o)]).filter(([,y])=>!y?.mute).map(([o,y])=>({eq:y?.eq,o,c:CAT[o.k],el:elements(o),H:o.prm.H||CAT[o.k].H[0],L:CAT[o.k].spl+(o.prm.gain||0)+((CAT[o.k].dH||{})[o.prm.H]||0)+(y?.dB||0)}))}
export function groupLevel(g,P,f){ // dB crête d'un système au point P, bande d'octave f
  const {c,el,H}=g;
  if(f<c.f[0]*.85||f>c.f[1]*1.3)return -99;
  const arr=c.t==='array';let e=0,rm=0;
  for(const k of FR){const w=2*Math.PI*f*k/C;let re=0,im=0;
    for(const s of el){const dx=P[0]-s.p[0],dy=P[1]-s.p[1],dz=P[2]-s.p[2],r=Math.max(.5,Math.hypot(dx,dy,dz));
      const lx=dx*s.x[0]+dz*s.x[2],ly=dx*s.y[0]+dy*s.y[1]+dz*s.y[2],lz=dx*s.z[0]+dy*s.z[1]+dz*s.z[2];
      const h=Math.atan2(lx,lz)/rad,v=Math.atan2(ly,Math.hypot(lx,lz))/rad;
      const a=amp(c,g.o.prm,H,h,v,f*k,arr)/r;re+=a*Math.cos(w*r);im-=a*Math.sin(w*r);rm=r}
    e+=re*re+im*im}
  return g.L+(g.eq?.[f]||0)+10*Math.log10(e/FR.length+1e-12)-AIR[f]*rm}
export function geoCover(g,P){ // couverture géométrique nominale : 0 = axe, 1 = limite −6 dB
  if(g.c.t==='sub')return 0;let best=9;
  for(const s of g.el){const dx=P[0]-s.p[0],dy=P[1]-s.p[1],dz=P[2]-s.p[2];
    const lx=dx*s.x[0]+dz*s.x[2],ly=dx*s.y[0]+dy*s.y[1]+dz*s.y[2],lz=dx*s.z[0]+dy*s.z[1]+dz*s.z[2];
    const h=Math.abs(Math.atan2(lx,lz)/rad)/(g.H/2),v=Math.abs(Math.atan2(ly,Math.hypot(lx,lz))/rad)/(g.c.V/2);best=Math.min(best,Math.max(h,v))}
  return best}
const pw=x=>10**(x/10);
// env : {planes:[{n:axe,at}],abs, blocked(a,b)}
export function level(gs,P,band,mode,env){
  const bs=band==='broad'?[250,500,1000,2000,4000]:[band];const per=[];let tot=0;
  for(const g of gs){let e=0;const hid=mode==='ext'&&env.blocked&&env.blocked(g.el[g.el.length>>1].p,P)?15:0;
    for(const f of bs){let s=pw(groupLevel(g,P,f)-hid);
      if(mode==='ext')for(const pl of env.planes){const Q=[...P];Q[pl.n]=2*pl.at-Q[pl.n];s+=(1-env.abs)*pw(groupLevel(g,Q,f))}
      e+=s}
    e/=bs.length;per.push({g,L:10*Math.log10(e+1e-12)});tot+=e}
  return {L:10*Math.log10(tot+1e-12),per}}
