// Camions et roads : volume emballé, nombre de camions, équipe et durée de déchargement. Ordres de grandeur, à ajuster avec le prestataire.
import {flights,charger,FAM} from './camion.js';
export const VEH={van:{n:'20 m³ avec hayon',p:'20 m³ avec hayon',v:20,kg:750,r:4,m:10},p19:{n:'porteur 19 t',p:'porteurs 19 t',v:45,kg:8500,r:6,m:10},semi:{n:'semi-remorque',p:'semi-remorques',v:90,kg:24000,r:8,m:15}};
export const ACC={quai:['Quai ou plain-pied',1],hayon:['Hayon',1.35],rampe:['Rampe',1.25],monte:['Monte-charge ou étage',1.8]};
const N=(v,a,b,d)=>{const n=Math.round(+v);return v!==''&&v!=null&&Number.isFinite(n)?Math.min(b,Math.max(a,n)):d};
export const cleanTr=t=>({v:VEH[t?.v]?t.v:'',ac:ACC[t?.ac]?t.ac:'quai',di:N(t?.di,0,300,20),q:N(t?.q,0,8,0),r:N(t?.r,0,80,0)});
/* Minutes-personne par colis à rouler, selon la famille */
const MIN=[9,8,14,8,10,9,8,8,12,8];let mem={};
export function bilanTr(O,CAT,watts,tr,info={}){const cle=[O.map(o=>{const p=o.prm||{};return[o.k,p.len,p.n,p.cols,p.rows,p.w,p.h,p.d,p.kg,o.auto].join()}).join(';'),Math.round(watts/1000),JSON.stringify(tr),info.in,info.mus].join('|');if(mem.k===cle)return mem.v;const v=calculer(O,CAT,watts,tr,info);mem={k:cle,v};return v}
function calculer(O,CAT,watts,tr,info){const{L:C,man}=flights(O,CAT,watts,info);if(!C.length)return null;const F={};for(const c of C){const e=F[FAM[c.f][0]]??={v:0,n:0,kg:0,c:FAM[c.f][1]};e.v+=c.a*c.b*c.h;e.n++;e.kg+=c.kg}
  const T=charger(C,tr.v),n=C.length,v=C.reduce((a,c)=>a+c.a*c.b*c.h,0),tot=C.reduce((a,c)=>a+c.kg,0),t0=C.reduce((a,c)=>a+MIN[c.f],0)*.65/* roulage groupé */,L=['semi','p19','van'].map(k=>[k,T.filter(t=>t.k===k).length]).filter(x=>x[1]);
  const nc=L.reduce((a,x)=>a+x[1],0),gros=L[0][0],cq=VEH[gros].r,fa=ACC[tr.ac][1]*(1+Math.max(0,tr.di-20)/60),man0=L.reduce((a,[k,m])=>a+m*VEH[k].m,0);
  /* Au-delà de 10 roads par camion ouvert, on se gêne : le gain s'arrête */
  const calc=(r,x,q)=>Math.max(15,Math.ceil((t0*fa*x/Math.min(r,10*q)+man0/q)/5)*5),eq=q=>Math.max(2,Math.min(cq*q,Math.max(gros==='van'?2:4,Math.ceil(n/3/2)*2)));
  /* Sans choix, on ouvre assez de camions à la fois pour tenir 3 h, quatre au plus */
  let q=Math.min(tr.q,nc);if(!q)for(q=1;q<Math.min(4,nc)&&calc(tr.r||eq(q),1,q)>180;)q++;const duree=(r,x=1)=>calc(r,x,q),cons=eq(q),r=tr.r||cons;
  return{F:Object.entries(F).sort((a,b)=>b[1].v-a[1].v),v,n,kg:tot,man,L,nc,q,cons,r,d:duree(r),d2:duree(r,1.3),duree,T,taux:T.reduce((a,t)=>a+t.u,0)/T.reduce((a,t)=>a+t.B.L,0),noms:L.map(([k,m])=>`${m} ${m>1?VEH[k].p:VEH[k].n}`).join(' + ')}}
