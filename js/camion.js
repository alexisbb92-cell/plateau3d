// Chargement des camions : liste des flight-cases, empilage, rangement par tranches et plans intérieurs.
import {mass} from './rigging.js';
/* Intérieur utile, en mètres. Semi : valeurs courantes d'une remorque tôlée de 13,6 m. */
export const CAISSE={van:{L:4.2,W:2.08,H:2.1},p19:{L:7.5,W:2.46,H:2.5},semi:{L:13.6,W:2.46,H:2.7}};
/* Ordre de sortie : ce qui se monte en premier est au bord des portes */
export const FAM=[['Moteurs et élingues','#a9d36a','Gril'],['Énergie et câbles','#98a4b0','Coulisse'],['Structure','#c9a25b','Scène'],['Lumière','#e9cf3c','Scène'],['Son','#57a9ff','Scène'],['Vidéo','#4fd0c0','Scène'],['Consoles et régies','#f08ab8','Régie salle'],['Effets','#ff7a4d','Scène'],['Décor et praticables','#b18cff','Scène'],['Backline','#7fd6ff','Scène']];
const up=(v,l)=>l.find(x=>x>=v-1e-6)||Math.ceil(v*10)/10,tare=(a,b,h)=>Math.round(a*b*h*75);
/* n : nom, f : famille, a × b × h : encombrement, kg : poids chargé, s : hauteur maxi de pile, sol : rien dessus */
export function flights(O,CAT,watts,info={}){const L=[],G={};let man=0;
  const add=(n,f,a,b,h,kg,s=2,x={})=>L.push({n,f,a,b,h:+h.toFixed(2),kg:Math.round(kg),s,...x});
  /* q objets répartis par caisses de m ; le dernier flight prend le reste */
  const lot=(q,m,n,f,a,b,h,ku,s,x)=>{for(let r=q;r>0;r-=m){const k=Math.min(r,m);add(`${k} × ${n}`,f,a,b,h,k*ku+tare(a,b,h),s,x)}};
  for(const o of O){const c=CAT[o.k];if(!c||o.auto||c.t==='batten'||c.f==='person'||o.prm?.plan)continue;const p=o.prm||{};let m=o.k.startsWith('x_')?c.kg||0:mass(o).kg;if(!m)man++;
    const e=G[o.k]??={c,q:0,len:0,kg:0,aire:0,vol:0,el:0,bas:0};e.q++;e.len+=p.len||0;e.kg+=m;e.el+=p.n||1;const w=p.w||c.w||.4,h=p.h||c.h||.4,d=p.d||c.d||.4;e.aire+=c.pn?(p.cols||1)*(p.rows||1):c.f==='riser'||c.f==='eau'?w*d:w*h;e.vol+=w*h*d;if(c.vert)e.bas++}
  let lum=0,mov=0,son=0,gra=0,mot=0,led=0,bas=0,sfx=0;
  for(const k in G){const e=G[k],{c,q}=e,w=c.w||.4,h=c.h||.4,d=c.d||.4,nm=c.n.replace(/, générique|\s*\(.*\)/g,''),ku=e.kg/q;
    if(c.t==='light'){lum+=q;if(c.pan)mov+=q;if(c.trad||c.tubes)gra+=q;const kk=ku||Math.max(2,w*h*d*220);
      if(c.pan){const deux=2*(w+.07)<=1.2;lot(q,deux?2:1,nm,3,deux?1.2:.8,up(d+.12,[.6,.8,1]),h+.2,kk,2)}
      else if(w>.8){const b=.6,m=Math.max(2,Math.min(8,Math.floor(.5/(d+.05))*2));lot(q,m,nm,3,up(w+.12,[1.2]),b,Math.max(.6,2*h+.25),kk,3)}
      else{const m=Math.max(1,Math.min(12,Math.floor(1.12/(w+.04))*Math.max(1,Math.floor(.7/(d+.04))))),b=d+.08>.52?up(d+.12,[.8,1]):m>4?.8:.6;lot(q,m,nm,3,m===1?.8:1.2,b,h+.22,kk,2)}}
    else if(c.t==='truss'){if(c.node){lot(q,c.w>.35?3:4,'angles '+nm,2,1.2,.8,.85,15,2);continue}bas+=e.bas;const courbe=c.ring||c.cv,p=courbe?2:3,b=c.w>.45?1.2:c.w>.35?.8:.6,par=courbe?2:4,n=Math.ceil(e.len/p-.01);for(let r=n;r>0;r-=par){const x=Math.min(r,par);add(`${x} × ${nm}, tronçons de ${p} m`,2,p+.05,courbe?.8:b,2*c.w+.16,x*p*(c.kgm||7)+22,3)}}
    else if(c.t==='motor'){mot+=q;lot(q,2,nm,0,.8,.6,.7,ku||55,3)}
    else if(c.t==='array'){for(let r=e.el;r>0;r-=4){const x=Math.min(4,r);add(`${x} × ${nm}, sur chariot`,4,up(w+.04,[1.2]),up(d+.1,[.6,.8]),x*h+.2,x*(c.kg||ku/e.el*q||45)+25,1,{sol:1})}son+=e.el;add(`${q} × cadre d’accroche ${nm}`,4,1.2,.8,.6,q*35+40,2)}
    else if(c.t==='sub'){son+=q;lot(q,1,nm,4,up(w+.04,[.6,.8,1.2]),up(d+.04,[.6,.8,1.2]),h+.16,ku||c.kg||60,h<.9?2:1)}
    else if(c.t==='spk'){son+=q;const deux=2*(w+.06)<=1.2;lot(q,deux?2:1,nm,4,deux?1.2:.8,up(d+.1,[.6,.8]),h+.2,ku||20,2)}
    else if(c.t==='sfx'){sfx+=q;lot(q,2*(w+.06)<=1.2?2:1,nm,7,2*(w+.06)<=1.2?1.2:.8,up(d+.12,[.6,.8,1]),Math.max(.45,h+.2),ku||12,2)}
    else if(c.pn||c.f==='led'){const pw=c.pn?c.pw:.5,ph=c.pn?c.ph:.5,n=c.pn?e.aire:Math.ceil(e.aire/.25),s=Math.max(pw,ph),i=Math.min(pw,ph);led+=n*pw*ph;lot(n,8,'dalles '+nm,5,1.2,up(i+.1,[.6,.8,1.2]),s+.26,c.pn&&c.kg?c.kg:pw*ph*32,2)}
    else if(c.f==='riser'){const n=Math.ceil(e.aire/2);lot(n,8,'praticables 2 × 1 m',8,2.05,1.1,.35+.12*Math.min(8,n)+.3,34,1,{sol:1});add('Pieds et garde-corps de praticables',8,1.2,.8,.9,n*9+40,2)}
    else if(c.f==='eau')add('Bassin démonté et bâche',8,2.4,.8,1,e.aire*14+60,1);
    else if(c.f==='drape')lot(Math.ceil(e.aire/60),1,'malle de rideaux',8,1.2,.8,.85,90,2);
    else if(c.t==='decor'){if(c.f==='flat'||c.f==='cyclo'||c.f==='star'||c.f==='disc')lot(Math.ceil(e.aire/(c.f==='cyclo'?80:18)),1,nm+(c.f==='cyclo'?', plié':', démonté'),8,c.f==='cyclo'?1.2:2.4,.8,c.f==='cyclo'?.8:1.6,120,1);else lot(Math.max(1,Math.ceil(e.vol*.45/.8)),1,nm+', démonté',8,1.2,.8,1,Math.min(180,(e.kg||60)),2)}
    else lot(q,2,nm,c.dep==='son'?4:c.dep==='vid'?5:c.dep==='lum'?3:1,1.2,.6,.8,c.kg||15,2)}
  const cs=(n,t,f,a,b,h,kg,s=2,x)=>{for(let i=0;i<n;i++)add(t+(n>1?` ${i+1}`:''),f,a,b,h,kg,s,x)},N=Math.ceil;if(!L.length)return{L,man};
  if(bas)cs(N(bas/6),'Embases de tours',2,1.2,1.2,.6,260,2);
  if(mot){cs(N(mot/8),'Commande des moteurs',0,.8,.6,.85,95);cs(N(mot/8),'Élingues, manilles et spansets',0,.8,.6,.7,140,3)}
  cs(N(watts/60000),'Armoire de distribution',1,.8,.6,1.1,140,2);cs(N(watts/80000),'Câbles de puissance, arrivée',1,1.2,.8,.75,260,2);
  if(lum){cs(N(lum/16),'Câbles d’alimentation lumière',1,1.2,.6,.75,150,3);cs(N(lum/40),'Câbles DMX et réseau',1,.8,.6,.7,80,3);cs(N(lum/30),'Crochets et élingues de sécurité',3,.8,.6,.6,120,3);cs(lum>60?2:1,'Console lumière',6,1.2,.6,1.05,95,1,{sol:1});if(gra)cs(N(gra/12),'Gradateurs',1,.6,.6,.8,75,2)}
  if(son){cs(N(son/8),'Rack d’amplis',4,.8,.6,1,135,2);cs(N(son/10),'Câbles enceintes',1,1.2,.6,.75,170,3);cs(1,'Console son, façade',6,1.6,.6,1.1,140,1,{sol:1});if(son>14||info.in>12)cs(1,'Console retours',6,1.6,.6,1.1,140,1,{sol:1,to:'Coulisse'});cs(1,'Boîtier de scène et multipaire',4,.8,.6,.9,110);cs(1,'Micros, boîtiers DI et HF',4,.8,.6,.8,55);cs(N(Math.max(8,info.in||0)/16),'Pieds de micro',4,1.2,.6,.6,75,3)}
  if(led){cs(N(led/60),'Processeurs LED et régie vidéo',6,.8,.6,1,95,2);cs(N(led/40),'Câbles et accroches vidéo',1,1.2,.6,.75,140,3)}
  if(sfx)cs(N(sfx/12),'Commande et câbles SFX',7,.8,.6,.7,70,3);
  if(info.in>=8||info.mus>=2){cs(2,'Batterie',9,1.2,.8,.9,85,2);cs(2,'Amplis guitare et basse',9,.8,.6,1,60,2);cs(1,'Claviers et guitares',9,1.6,.6,.7,60,1)}
  if(lum+son>30)cs(N((lum+son)/120),'Passages de câbles',1,1.2,.8,.8,280,2);
  cs(1,'Outillage, gaffe et consommables',1,.8,.6,.9,90);
  L.forEach(c=>{c.to??=FAM[c.f][2];c.n=c.n[0].toUpperCase()+c.n.slice(1)});return{L,man}}
/* Piles : même encombrement au sol, le plus lourd dessous */
function piles(C,H){const P=[];const S=[...C].sort((x,y)=>x.f-y.f||(y.a*y.b-x.a*x.b)||y.kg-x.kg);for(const c of S){let p=null;if(!c.sol)for(let i=P.length-1;i>=0&&P[i].f>=c.f-2;i--){const q=P[i],t=q.l.at(-1),n=q.l.length,pareil=t.a===c.a&&t.b===c.b,dedans=c.a<=t.a+.001&&c.b<=t.b+.001&&c.a*c.b>=t.a*t.b*.5;if(t.sol||!(pareil||dedans)||q.h+c.h>H||c.kg>t.kg*1.25)continue;/* un colis léger peut finir une pile de deux */if(n<Math.min(c.s,...q.l.map(x=>x.s))||n<3&&c.kg<=70){if(pareil){p=q;break}p??=q}}if(p){p.l.push(c);p.h+=c.h;p.kg+=c.kg}else P.push({f:c.f,a:c.a,b:c.b,h:c.h,kg:c.kg,l:[c]})}return P}
/* Tranches sur toute la largeur, chacune faite de colonnes */
function tranches(P,W){const R=[];const S=[...P].sort((x,y)=>x.f-y.f||Math.max(y.a,y.b)-Math.max(x.a,x.b)||y.b-x.b);
  for(const p of S){let best=null;const O=[[p.a,p.b],[p.b,p.a]].filter(o=>o[1]<=W+1e-6);for(const r of R.slice(-7)){for(const[a,b]of O){r.c.forEach(c=>{if(b<=c.b+.001&&a<=r.d-c.u+.001){const w=(c.b-b)*a;if(!best||w<best.w)best={w,r,c,a,b}}});if(b<=W-r.w+.001&&a<=r.d+.001&&a>=r.d*.45){const w=(r.d-a)*b*.8+.02;if(!best||w<best.w)best={w,r,a,b}}}}
    if(best){const{r,c,a,b}=best,k=c||{y:r.w,b,u:0,p:[]};if(!c){r.c.push(k);r.w+=b}k.p.push({...p,x:k.u,la:a,lb:b});k.u+=a;r.kg+=p.kg;continue}
    const o=O.map(([a,b])=>({a,b,t:Math.floor(W/b+1e-6)*b/W-(a>1.3?0:a*.02)})).sort((x,y)=>y.t-x.t)[0]||{a:Math.max(p.a,p.b),b:Math.min(p.a,p.b)};R.push({d:o.a,w:o.b,kg:p.kg,c:[{y:0,b:o.b,u:o.a,p:[{...p,x:0,la:o.a,lb:o.b}]}]})}return R}
const LIM={van:750,p19:8500,semi:24000};
function remplir(R,k){const T=[],B=CAISSE[k];for(const r of R){let t=T.slice(-2).find(t=>t.u+r.d<=B.L+.001&&t.kg+r.kg<=LIM[k]);if(!t)T.push(t={k,u:0,kg:0,r:[]});t.r.push(r);t.u+=r.d;t.kg+=r.kg}return T}
export function charger(C,v){const essai=(C,k)=>remplir(tranches(piles(C,CAISSE[k].H-.12),CAISSE[k].W),k);let T;
  if(v)T=essai(C,v);else{const a=essai(C,'van');if(a.length===1)T=a;else{const H=CAISSE.p19.H-.12;T=remplir(tranches(piles(C,H),CAISSE.semi.W),'semi');const t=T.at(-1),l=t.r.flatMap(r=>r.c.flatMap(c=>c.p.flatMap(p=>p.l))),s=essai(l,'van');if(s.length===1)T[T.length-1]=s[0];else if(t.u<=CAISSE.p19.L&&t.kg<=LIM.p19)t.k='p19'}}
  /* Le premier sorti est aux portes : on range depuis la cabine en remontant la liste */
  let id=0;/* Si tout le poids tombe à un bout, on décale les tranches au minimum pour recentrer */
  const ordre=t=>{const R=[...t.r].reverse(),L=CAISSE[t.k].L,cg=R=>{let x=0,s=0;for(const r of R){s+=(x+r.d/2)*r.kg;x+=r.d}return s/t.kg/L},g=cg(R);if(t.kg<5000||g>=.4&&g<=.6)return R;let b=R,e=Math.abs(g-.5);for(let i=1;i<R.length;i++){const Q=[...R.slice(i),...R.slice(0,i)],d=Math.abs(cg(Q)-.5);if(d<e-.01){e=d;b=Q}}return b};
  return T.map((t,i)=>{const B=CAISSE[t.k],P=[];let x=0;ordre(t).forEach((r,j)=>{for(const c of r.c){const y=j%2?B.W-c.y-c.b:c.y;for(const p of c.p)P.push({f:p.f,x:x+p.x,y,a:p.la,b:p.lb,h:p.h,kg:p.kg,l:p.l,r:j})}x+=r.d});P.sort((p,q)=>q.r-p.r||p.y-q.y||q.x-p.x).forEach((p,n)=>{p.n=n+1;p.id=id++});
    const kg=t.kg,cx=P.reduce((s,p)=>s+(p.x+p.a/2)*p.kg,0)/kg,cy=P.reduce((s,p)=>s+(p.y+p.b/2)*p.kg,0)/kg;return{i,k:t.k,B,P,u:x,kg,nb:P.reduce((s,p)=>s+p.l.length,0),v:P.reduce((s,p)=>s+p.a*p.b*p.h,0),cg:cx/B.L,cl:cy/B.W-.5}})}
/* ---------- Dessins ---------- */
const mel=(h,k)=>{const n=parseInt(h.slice(1),16),f=s=>Math.round(Math.min(255,((n>>s)&255)*k));return`rgb(${f(16)},${f(8)},${f(0)})`},r1=v=>+v.toFixed(1);
/* Vue ouverte, cabine à gauche et portes à droite */
export function vue3(t,sel){const{L,W,H}=t.B,S=46,px=(x,y,z)=>[(x*.95-y*.52)*S,(x*.17+y*.36-z*.88)*S],pt=(...a)=>a.map(q=>px(...q).map(r1).join()).join(' '),poly=(q,s)=>`<polygon points="${pt(...q)}" ${s}/>`,o=[];
  const box=(x,y,z,a,b,h,c,at='')=>`<g ${at}>${poly([[x,y+b,z],[x+a,y+b,z],[x+a,y+b,z+h],[x,y+b,z+h]],`fill="${mel(c,.72)}"`)}${poly([[x+a,y,z],[x+a,y+b,z],[x+a,y+b,z+h],[x+a,y,z+h]],`fill="${mel(c,.5)}"`)}${poly([[x,y,z+h],[x+a,y,z+h],[x+a,y+b,z+h],[x,y+b,z+h]],`fill="${mel(c,1)}"`)}</g>`;
  const cab=t.k==='van'?1.5:2.1;o.push(box(-cab-.25,.06,-.55,cab,W-.12,H*.92,'#5a5f66'));for(const x of t.k==='semi'?[-1.6,L-4,L-2.7,L-1.4]:t.k==='p19'?[-1.5,L-2]:[-1.1,L-1])o.push(`<ellipse cx="${r1(px(x,W,-.55)[0])}" cy="${r1(px(x,W,-.55)[1])}" rx="21" ry="22" fill="#1b1c1f" stroke="#666b72" stroke-width="3"/>`);
  o.push(poly([[0,0,0],[L,0,0],[L,W,0],[0,W,0]],'fill="#2b2a28" stroke="#77736c"'),poly([[0,0,0],[L,0,0],[L,0,H],[0,0,H]],'fill="#1d1e21" stroke="#4c4e53"'),poly([[0,0,0],[0,W,0],[0,W,H],[0,0,H]],'fill="#232528" stroke="#4c4e53"'));
  for(const p of [...t.P].sort((a,b)=>b.r===a.r?a.y-b.y||a.x-b.x:a.x-b.x)){let z=0;const on=sel===p.id;o.push(`<g data-ch="pil:${p.id}" class="cpl${on?' on':''}">`);for(const c of p.l){o.push(box(p.x+.02,p.y+.02,z+.02,p.a-.04,p.b-.04,c.h-.04,on?'#fff3df':FAM[c.f][1]));z+=c.h}const[u,v]=px(p.x+p.a/2,p.y+p.b/2,p.h);if(p.a*p.b>.4)o.push(`<text x="${r1(u)}" y="${r1(v+4)}">${p.n}</text>`);o.push('</g>')}
  o.push(`<polyline points="${pt([0,W,H],[L,W,H],[L,0,H])}" class="arr"/><polyline points="${pt([L,W,0],[L,W,H])}" class="arr"/>`);const a=px(-cab-.3,W,-.9),b=px(L,W,0),c=px(-cab,0,H),x0=Math.min(a[0],px(0,W,0)[0])-24,y0=c[1]-12,x1=px(L,0,0)[0]+16,y1=b[1]+34;return`<svg class="cam3" viewBox="${r1(x0)} ${r1(y0)} ${r1(x1-x0)} ${r1(y1-y0)}" role="img" aria-label="Camion ${t.i+1}, vue ouverte du chargement">${o.join('')}</svg>`}
/* Dessus et côté, à l'échelle */
export function plans(t,sel){const{L,W,H}=t.B,S=74,w=L*S,T=f=>`<g transform="translate(0,${f})">`,o=[],dy=W*S+44;o.push(T(22)+`<text x="0" y="-8" class="l">Vue de dessus</text><text x="${w}" y="-8" class="l" text-anchor="end">Portes</text><rect width="${w}" height="${W*S}" class="cs"/>`);
  for(const p of t.P){const c=FAM[p.l.at(-1).f][1],k=sel===p.id;o.push(`<g data-ch="pil:${p.id}" class="cpl${k?' on':''}"><rect x="${r1(p.x*S+1.5)}" y="${r1(p.y*S+1.5)}" width="${r1(p.a*S-3)}" height="${r1(p.b*S-3)}" rx="4" fill="${k?'#fff3df':c}"/><text x="${r1((p.x+p.a/2)*S)}" y="${r1((p.y+p.b/2)*S+5)}">${p.n}${p.l.length>1?`<tspan class="x"> ×${p.l.length}</tspan>`:''}</text></g>`)}
  o.push('</g>'+T(22+dy)+`<text x="0" y="-8" class="l">Vue de côté, ouverte côté droit</text><rect width="${w}" height="${H*S}" class="cs"/>`);for(const p of [...t.P].sort((a,b)=>a.y+a.b-b.y-b.b)){let z=0;for(const c of p.l){const k=sel===p.id;o.push(`<rect data-ch="pil:${p.id}" class="cpl" x="${r1(p.x*S+1.5)}" y="${r1((H-z-c.h)*S+1)}" width="${r1(p.a*S-3)}" height="${r1(c.h*S-2)}" rx="3" fill="${k?'#fff3df':FAM[c.f][1]}" stroke="#111" stroke-width="1"/>`);z+=c.h}}
  return`<div class="c2s"><svg class="cam2" viewBox="0 0 ${r1(w)} ${r1(22+dy+H*S+4)}" style="min-width:${Math.round(L*62)}px" role="img" aria-label="Camion ${t.i+1}, plans de dessus et de côté">${o.join('')}</g></svg></div>`}
export const listePile=p=>{const m=new Map();for(const c of p.l)m.set(c.n,(m.get(c.n)||0)+1);return[...m].map(([n,q])=>(q>1?q+' fois ':'')+n)};
/* Même plan dans le PDF */
export const planPDF=t=>(D,q)=>{const{L,W,H}=t.B,s=Math.min(q.U/L,17),x0=q.M;let y=q.y+4;const cadre=(h,n)=>{q.font(0,7.5,'#5b636c');D.text(q.clean(n),x0,y-1.2);D.text('Portes',x0+L*s,y-1.2,{align:'right'});D.setFillColor('#f1f2f3');D.setDrawColor('#5b636c');D.setLineWidth(.3);D.rect(x0,y,L*s,h*s,'FD')};cadre(W,'Vue de dessus, cabine à gauche');D.setLineWidth(.15);D.setDrawColor('#22262b');for(const p of t.P){D.setFillColor(FAM[p.l.at(-1).f][1]);D.rect(x0+p.x*s+.2,y+p.y*s+.2,p.a*s-.4,p.b*s-.4,'FD');q.font(1,7);D.text(String(p.n),x0+(p.x+p.a/2)*s,y+(p.y+p.b/2)*s+.9,{align:'center'})}y+=W*s+7;cadre(H,'Vue de côté');D.setLineWidth(.15);D.setDrawColor('#22262b');for(const p of [...t.P].sort((a,b)=>a.y+a.b-b.y-b.b)){let z=0;for(const c of p.l){D.setFillColor(FAM[c.f][1]);D.rect(x0+p.x*s+.2,y+(H-z-c.h)*s+.1,p.a*s-.4,c.h*s-.2,'FD');z+=c.h}}y+=H*s+5;let x=x0;for(const f of new Set(t.P.flatMap(p=>p.l.map(c=>c.f)))){D.setFillColor(FAM[f][1]);D.rect(x,y-2.4,3,3,'F');q.font(0,7.5);const n=q.clean(FAM[f][0]);D.text(n,x+4,y);x+=D.getTextWidth(n)+9}return y+2};
