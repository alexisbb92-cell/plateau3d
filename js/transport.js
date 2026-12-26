// Camions et roads : volume emballé, nombre de camions, équipe et durée de déchargement. Ordres de grandeur, à ajuster avec le prestataire.
import {mass} from './rigging.js';
export const VEH={van:{n:'20 m³ avec hayon',p:'20 m³ avec hayon',v:20,kg:750,r:4,m:10},p19:{n:'porteur 19 t',p:'porteurs 19 t',v:45,kg:8500,r:6,m:10},semi:{n:'semi-remorque',p:'semi-remorques',v:90,kg:24000,r:8,m:15}};
export const ACC={quai:['Quai ou plain-pied',1],hayon:['Hayon',1.35],rampe:['Rampe',1.25],monte:['Monte-charge ou étage',1.8]};
/* Remplissage réel d'une caisse, flight-cases empilés et sanglés */
const REMP=.65,N=(v,a,b,d)=>{const n=Math.round(+v);return v!==''&&v!=null&&Number.isFinite(n)?Math.min(b,Math.max(a,n)):d};
export const cleanTr=t=>({v:VEH[t?.v]?t.v:'',ac:ACC[t?.ac]?t.ac:'quai',di:N(t?.di,0,300,20),q:N(t?.q,0,8,0),r:N(t?.r,0,80,0)});
/* Un objet du projet : [famille, volume emballé m³, colis à rouler, minutes-personne par colis] */
function colis(o,c){const p=o.prm||{},w=c.w||.4,h=c.h||.4,d=c.d||.4;
  if(c.t==='light'){const s=w*h*d,g=c.sh==='bar'||w>.8;return['Lumière',Math.max(.05,(w+.1)*(h+.14)*(d+.1)*1.25),c.pan?.5:g?.2:s<.05?.17:.25,8]}
  if(c.t==='truss'){if(c.node)return['Structure',.3,.25,12];const L=p.len||1;return['Structure',L*c.w*(c.h||c.w)*1.35+(c.vert?.12:0),L/(c.w>.35?9:12)+(c.vert?.25:0),14]}
  if(c.t==='motor')return['Moteurs',.22,.5,9];
  if(c.t==='array')return['Son',(p.n||1)*w*h*d*1.5,(p.n||1)/4+.25,10];
  if(c.t==='sub')return['Son',w*h*d*1.3,1,9];if(c.t==='spk')return['Son',w*h*d*1.6,.5,7];
  if(c.t==='sfx')return['Effets',Math.max(.08,w*h*d*2),.5,8];
  if(c.pn){const n=(p.cols||1)*(p.rows||1),a=n*(c.pw||.5)*(c.ph||.5);return['Vidéo',a*.15,a/2,9]}
  if(c.t==='decor'){const W=p.w||w,H=p.h||h,D=p.d||d;if(c.f==='person'||p.plan)return null;if(c.f==='led')return['Vidéo',W*H*.15,W*H/2,9];if(c.f==='drape')return['Décor',W*H*.006+.03,W*H/50,7];if(c.f==='riser'||c.f==='eau')return['Praticables et décor',W*D*.14,W*D/8,12];if(c.f==='flat'||c.f==='cyclo')return['Décor',W*H*.05,W*H/10,12];if(c.f==='star'||c.f==='disc')return['Décor',W*H*.22,1,14];const v=W*H*D;return['Décor',Math.max(.03,v>1?v*.5:v*1.1),Math.max(.1,Math.min(6,v*.8)),10]}
  if(c.t==='div')return['Appareils ajoutés',.4,1,8];return null}
export function bilanTr(O,CAT,watts,tr){const F={};let kg=0,man=0,lum=0,son=0;const add=(f,v,n,t)=>{const e=F[f]??={v:0,n:0,t:0};e.v+=v;e.n+=n;e.t+=n*t};
  for(const o of O){const c=CAT[o.k];if(!c||o.auto||c.t==='batten')continue;const q=colis(o,c);if(!q)continue;add(...q);if(c.t==='light'||c.t==='sfx')lum++;if(['array','spk','sub'].includes(c.t))son+=o.prm?.n||1;let m=0;if(o.k.startsWith('x_'))m=c.kg||0;else{const r=mass(o);m=r.kg}if(!m&&c.t!=='batten'){man++;m=q[1]*160}kg+=m}
  if(!Object.keys(F).length)return null;
  /* Ce que le projet ne dessine pas : câbles, distribution, régies, amplis */
  const ac=lum/12+son/8+watts/25000+(lum?1:0)+(son?1.5:0)+(F['Vidéo']?1:0);if(ac)add('Câbles, distribution et régies',ac*.55,ac,8);kg+=ac*90;
  const v=Object.values(F).reduce((a,e)=>a+e.v,0),n=Math.ceil(Object.values(F).reduce((a,e)=>a+e.n,0)),t0=Object.values(F).reduce((a,e)=>a+e.t,0)*.65/* roulage groupé */,tot=kg*1.3/* flight-cases et chariots */;
  const besoin=k=>Math.max(1,Math.ceil(v/(VEH[k].v*REMP)-.02),Math.ceil(tot/VEH[k].kg-.02)),tient=(k,V,K)=>V<=VEH[k].v*REMP*1.02&&K<=VEH[k].kg*1.02;let L;
  if(tr.v)L=[[tr.v,besoin(tr.v)]];else{const s=VEH.semi;let ns=Math.floor(Math.max(v/(s.v*REMP),tot/s.kg)+1e-6),V=v,K=tot;if(ns){const f=ns/Math.max(v/(s.v*REMP),tot/s.kg);V=v*(1-f);K=tot*(1-f)}const der=V<.5?'':['van','p19','semi'].find(k=>tient(k,V,K))||'semi';if(der==='semi')ns++;L=[...(ns?[['semi',ns]]:[]),...(der&&der!=='semi'?[[der,1]]:[])]}
  const nc=L.reduce((a,x)=>a+x[1],0),gros=L[0][0],cq=VEH[gros].r,fa=ACC[tr.ac][1]*(1+Math.max(0,tr.di-20)/60),man0=L.reduce((a,[k,m])=>a+m*VEH[k].m,0);
  /* Au-delà de 10 roads par camion ouvert, on se gêne : le gain s'arrête */
  const calc=(r,x,q)=>Math.max(15,Math.ceil((t0*fa*x/Math.min(r,10*q)+man0/q)/5)*5),eq=q=>Math.max(2,Math.min(cq*q,Math.max(gros==='van'?2:4,Math.ceil(n/3/2)*2)));
  /* Sans choix, on ouvre assez de camions à la fois pour tenir 3 h, quatre au plus */
  let q=Math.min(tr.q,nc);if(!q)for(q=1;q<Math.min(4,nc)&&calc(tr.r||eq(q),1,q)>180;)q++;const duree=(r,x=1)=>calc(r,x,q),cons=eq(q),r=tr.r||cons;
  return{F:Object.entries(F).sort((a,b)=>b[1].v-a[1].v),v,n,kg:tot,man,L,nc,q,cons,r,d:duree(r),d2:duree(r,1.3),duree,taux:Math.min(1,Math.max(v/L.reduce((a,[k,m])=>a+m*VEH[k].v*REMP,0),tot/L.reduce((a,[k,m])=>a+m*VEH[k].kg,0))),noms:L.map(([k,m])=>`${m} ${m>1?VEH[k].p:VEH[k].n}`).join(' + ')}}
