// Show à l'américaine : grand escalier, mur LED, colonnes, étoiles, cercle de beams, ponts asservis, tours, diffusion et SFX, à l'échelle de la salle ouverte.
import {CAT} from './data.js';
import {analyse} from './rigging.js';
import {paireRappel,rappelsAir,tourRappel} from './kitson.js';
/* Palettes du show : bannière, néon de casino, stade, or, nuit bleue */
export const USL=[['Bannière',['#e0142f','#1b45ff','#ffffff'],'croise','eventail'],['Las Vegas',['#ff2f6e','#ffb02e','#fff3d6'],'chenille','croise'],['Stade',['#2a6bff','#ffffff','#e0142f'],'eventail','croise'],['Or',['#ffb02e','#ff4a1f','#fff0cf'],'balayage','cercle'],['Nuit bleue',['#1b45ff','#7a2bff','#d9e6ff'],'vague','cercle']];
/* Le nom de l'artiste revient dans chaque type de partie, avec un effet différent */
export const USV={calme:['nomlueur','etoiles','ondes'],moyen:['nomampoule','anneaux','grille'],montee:['nomzoom','tunnel','rayons'],plein:['nom','nomneon','barres','rayons']};
/* Écran géant : du plancher au gril, sur toute la largeur libre. Dans une grande salle, il déborde de la scène jusqu'aux premiers sièges */
function geant({V,A,F,B,W,xl}){const m=V.v.m,z=B+.45,cw=m.open||xl?m.stageW:Math.min(m.stageW-.6,m.frameW+1.4),cols=Math.floor(cw/.5),top=xl?m.gridH-.6:Math.min(m.gridH-.35,m.frameH+2.6),rows=Math.max(5,Math.floor(top/.5));
  A('bp2',[0,0,z],{cols,rows,por:1},{name:'Écran géant'});if(!xl)return 0;
  /* De chaque côté : des pans de 3 m qui descendent jusqu'au sol ou au gradin rencontré, sans passer sous le balcon du dessus */
  const h=cols*.25,T=rows*.5;let n=0;for(let i=0;i<7;i++){const x0=h+i*3,X=[.1,1.5,2.9].map(d=>x0+d);if(x0+3>m.hallW/2-1)break;const Y=[-1,1].flatMap(s=>X.flatMap(x=>[-.4,.4].map(d=>V.sol(s*x,z+d,i?2:V.fy))));if(Y.some(y=>y==null))break;const y=Math.ceil((Math.max(...Y)+.03)/.5)*.5,up=Math.min(T,...[-1,1].flatMap(s=>X.map(x=>y+V.haut(s*x,y,z)-.3))),r=Math.floor((up-y)/.5);if(r<8)break;n++;for(const s of[-1,1])A('bp2',[s*(x0+1.5),y,z],{cols:6,rows:r,por:1},{name:'Écran géant '+(s<0?'jardin ':'cour ')+(i+1)})}
  return n}
/* Places des totems : réparties dans tout le public, par paires symétriques, à découvert et hors de l'axe de la régie */
function places(V,n,F,max,evite=[]){const m=V.v.m,g=V.rg,ok=s=>!s.hid&&!evite.some(e=>Math.abs(e[0]-Math.abs(s.x))<(e[3]||1)+1.1&&Math.abs(e[2]-s.z)<(e[4]||.6)+1.3)&&s.z>F+(m.bowl&&!m.bowl.nw?7:3.5)&&s.z<F+max&&Math.abs(s.x)<max*.8&&!(Math.abs(s.x-g.x)<g.w/2+1.4&&s.z<g.z+g.d/2+1),all=V.seats.filter(ok),R=all.filter(s=>s.x>1.6),L=all.filter(s=>s.x<-1.6),st=Math.max(1,Math.floor(R.length/900)),C=R.filter((s,i)=>i%st===0),P=[],bad=new Set();if(!C.length)return P;
  const av=S=>m.lift>.9&&Math.abs(S.x)<4&&S.z<F+22;let near=C.reduce((a,s)=>{const d=Math.hypot(s.x-m.frameW*.36,s.z-F-7);return!a||d<a.d?{s,d}:a},null)?.s;
  for(let t=0;t<260&&P.length<n;t++){let b=near,bd=-1;near=null;if(!b)for(const s of C){if(bad.has(s)||av(s))continue;let d=Math.min(s.x*1.6,(F+max+6-s.z)*1.5);for(const q of P)d=Math.min(d,Math.hypot(q.x-s.x,q.z-s.z,(q.y-s.y)*.5));if(d>bd){bd=d;b=s}}if(!b||bd>=0&&bd<2.6)break;bad.add(b);
    let k=null,kd=.9;for(const s of L){const d=Math.hypot(s.x+b.x,s.z-b.z);if(d<kd&&Math.abs(s.y-b.y)<.5){kd=d;k=s}}if(!k)continue;const h=Math.min(V.haut(b.x,b.y,b.z),V.haut(k.x,k.y,k.z));if(h<4.6)continue;P.push({x:b.x,y:b.y,z:b.z,h},{x:k.x,y:k.y,z:k.z,h})}return P.slice(0,n)}
export function americain({V,mk,hangAt,evenU,motTop,base}){
  const m=V.v.m,g=[],cnt={},nm=b=>b+' '+(cnt[b]=(cnt[b]||0)+1),r2=v=>+v.toFixed(2),xl=!!m.bowl&&!m.bowl.nw,
    F=m.frameZ,B=Math.max(m.backZ,F-(xl?18:15)),W=Math.min(m.frameW,xl?60:34),hw=W/2,D=F-B,big=W>=14,H=Math.min(xl?15:8.4,m.gridH-1.5),air=!!m.open,
    A=(k,p,q={},x={})=>{const o=mk(k,p.map(r2),q,x);g.push(o);return o},two=(f)=>{for(const s of[-1,1])f(s,s<0?'jardin':'cour')};
  /* Son : la diffusion calculée pour la salle ; les pendrillons partent, ils cacheraient l’écran géant */
  const keep=new Set(base.filter(o=>['array','spk','sub'].includes(CAT[o.k].t)).map(o=>o.id));base.forEach(o=>{if(keep.has(o.parent))keep.add(o.id)});g.push(...base.filter(o=>keep.has(o.id)));
  /* Décor : estrade, escalier central, étoiles, avancée dans le public debout */
  const ph=xl?1.4:1,pw=Math.max(4.5,Math.min(xl?20:15,Math.round(W*.46*2)/2)),sw=big?3:1.8,pz=B+1.95;
  A('estrade',[0,0,pz],{w:pw,h:ph,d:2},{name:'Estrade haute'});A('escalier',[0,0,pz+1.8],{w:sw,h:ph,d:1.6},{name:'Grand escalier'});
  const sf=xl?3.6:big?2.8:1.5;two((s,n)=>A('etoile',[s*(hw-(big?2.2:.95)),0,B+(big?3.5:2.7)],{w:sf,h:sf},{ry:-s*14,name:'Étoile '+n}));
  const pit=V.seats.some(s=>s.st&&s.z<7&&Math.abs(s.x)<3);let av=0;
  if(pit&&m.lift>.9){const L=av=Math.max(5,Math.min(12,(m.foh?.[2]||24)*.3));A('estrade',[0,-m.lift,F+L/2],{w:2.4,h:m.lift,d:L},{name:'Avancée'});A('estrade',[0,-m.lift,F+L+2],{w:5.5,h:m.lift,d:4},{name:'Scène centrale'});
    const f=(z,c,r,n)=>{const o=A('gsol',[0,.01,z],{cols:c,rows:r},{name:n});o.r=[-90,0,0]};f(F+L-.05,4,Math.floor((L-.1)/.5),'Dalles LED de l’avancée');f(F+L+3.9,10,7,'Dalles LED de la scène centrale');const r=Math.floor((m.lift-.1)/.5);if(r>0){A('gfin',[0,-m.lift+.04,F+L+4.06],{cols:11,rows:r},{name:'Face LED de la scène centrale'});two((s,n)=>A('gfin',[s*2.81,-m.lift+.04,F+L+2],{cols:8,rows:r},{ry:s*90,name:'Côté LED '+n}))}}
  /* Vidéo : écran géant, contremarches, bandeau du nez de scène */
  geant({V,A,F,B,W,xl});
  const fc=Math.floor((pw-sw)/2/.5);if(fc>0)two((s,n)=>A('bp3',[s*(sw/2+fc*.25+.02),0,pz+1.09],{cols:fc,rows:2},{name:'Contremarche LED '+n}));
  const nr=Math.floor((m.lift-.05)/.5);if(nr>0&&!m.grid){const c=Math.floor((hw-1.4)/.5);two((s,n)=>A('g500',[s*(1.4+c*.25),-m.lift+(m.lift-nr*.5)/2,F+.08],{cols:c,rows:nr},{name:'Nez de scène LED '+n}))}
  /* Ponts : le nombre de moteurs augmente tant que la travée sort de la table ; une scène large reçoit plusieurs travées */
  const tr=(n,x,y,z,full,mix,tot,sv)=>{const sc=v=>Math.max(1,Math.round(v*Math.min(1.25,full/12)));let best=null;for(let k=full>10?3:2;k<8;k++){const L=[],t=mk(big?'h40v':'h30v',[r2(x),r2(y),r2(z)],{len:full,...(tot?{tot:1}:{})},{name:n}),a=[],R=mix.map(([q,c,l])=>({q,l,c:sc(c),d:0})),N=R.reduce((s,b)=>s+b.c,0);
      for(let i=0;i<N;i++){const b=R.reduce((x,y)=>(y.d+.5)/y.c<(x.d+.5)/x.c?y:x);b.d++;a.push(b)}L.push(t);
      for(const u of evenU(t,k)){const q=mk(sv?'mv500':'cm500',[0,0,0],{},{name:sv?'Moteur asservi':'Moteur'});hangAt(q,t,u);q.prm.top=motTop(q.p);L.push(q)}
      a.forEach((b,i)=>{const o=mk(b.q,[0,0,0],{},{name:b.l});hangAt(o,t,-full/2+.7+(full-1.4)*(N>1?i/(N-1):.5));L.push(o)});best=L;const al=analyse(L,V.v),bad=al.al.some(e=>e.l==='err')||(al.R[t.id]?.spans||[]).some(s=>s.st!=='ok');if(!bad)break}
    best.forEach(o=>{if(CAT[o.k].t!=='truss')o.name=nm(o.name)});g.push(...best);return best[0]},
    U=Math.max(4,Math.min(W-1,m.stageW-3)),ns=Math.ceil(U/20.4),sl=Math.floor((U-(ns-1)*.6)/ns),pont=(n,z,mix,sv=0,y=H)=>{for(let i=0;i<ns;i++)tr(ns>1?n+' '+(i+1):n,(i-(ns-1)/2)*(sl+.6),y,z,sl,mix,0,sv)};
  /* Le contre, les lignes du milieu et le cercle bougent pendant le show ; la face et la salle restent fixes */
  pont('Pont face',F-1.4,xl?[['esprite',3,'Spot face'],['diablo',2,'Spot face'],['auraxb',4,'Wash face'],['blind4',3,'Blinder'],['s4led',2,'Découpe face']]:[['esprite',4,'Spot face'],['auraxb',4,'Wash face'],['blind4',3,'Blinder'],['s4led',2,'Découpe face']]);
  pont('Pont contre',B+2.4,air?[['perseobeam',5,'Beam contre'],['spiider',5,'Wash contre'],['jdc1',3,'Strobe']]:[['megapointe',6,'Beam contre'],['spiider',5,'Wash contre'],['jdc1',3,'Strobe']],1);
  /* Lignes du milieu : autant que la profondeur en accepte, chacune avec ses propres machines */
  const zm=F-1.4-(D-3.8)*.5,MX=[[['mythos2',5,'Beam milieu'],['x4',4,'Wash milieu'],['blind8',2,'Blinder']],[['sharpyplus',5,'Beam milieu'],['x4bar20',3,'Barre'],['burst1',2,'Strobe']],[[air?'ipointe':'pointe',5,'Beam milieu'],['mistral',3,'Spot milieu'],['atomic',2,'Strobe']],[['lyrebeam',5,'Beam milieu'],['ledbeam150',4,'Wash milieu'],['khamsin',2,'Spot milieu']]],nl=Math.max(0,Math.min(ns>2?2:4,Math.floor((D-3.8)/2.7)-1));for(let i=0;i<nl;i++)pont('Pont milieu '+(i+1),F-1.4-(D-3.8)*(i+1)/(nl+1),MX[i],1);
  const cercle=(z,y,dia,tot,sv)=>{const c=A('ring40',[0,y,z],{dia,len:Math.PI*dia,...(tot?{tot:1}:{})},{name:nm('Cercle 40')});for(const u of evenU(c,dia>8?8:6)){const q=mk(sv?'mv500':'cm500',[0,0,0],{},{name:nm(sv?'Moteur asservi':'Moteur')});hangAt(q,c,u);q.prm.top=motTop(q.p);g.push(q)}const n=Math.round(dia*2/2)*2;for(let i=0;i<n;i++){const o=mk(i%2?'ledbeam150':'pointe',[0,0,0],{},{name:nm(i%2?'Wash cercle':'Beam cercle')});hangAt(o,c,-c.prm.len/2+c.prm.len*(i+.5)/n);g.push(o)}},dia=Math.max(4,Math.min(xl?10:8,Math.floor(Math.min(D-4.4,W-3)/2)*2));
  if(D>=8.6&&W>=9)cercle(zm,H-(H>7.5?1.5:1),dia,0,1);
  if(hw>=6.5)for(const z of D>13?[F-3,zm,B+4.6]:D>8?[F-3,B+4.6]:[F-3])two((s,n)=>{const h=Math.min(xl?8:5,m.gridH-3),k=Math.round(h/1.3),t=A(big?'tour40':'tower',[s*(hw-1.2),0,z],{len:h},{name:nm('Tour')});for(let i=0;i<k;i++)A(i%2?'lyrewash':'auraxb',[t.p[0]-s*.36,h*(i+1)/k+.1,z],{zoom:14},{name:nm('Wash tour'),parent:t.id})});
  /* Au sol : beams, projecteurs au pied de l'écran, barres d'estrade, lasers */
  const nf=xl?12:big?8:4;for(let i=0;i<nf;i++){const u=i/(nf-1)*2-1,s=u<0?-1:1;A(air?'ipointe':'megapointe',[s*(pw/2+.55+(Math.abs(u)-1/(nf-1))*Math.max(.4,hw-pw/2-1.5)),0,B+2.05],{floor:1,tilt:-20,zoom:4},{name:nm('Beam sol')})}
  const nb=Math.max(2,Math.min(10,Math.floor(pw/1.7)));for(let i=0;i<nb;i++)A('x4bar20',[(i/(nb-1)*2-1)*(pw/2-.6),ph,pz-.75],{floor:1,tilt:-14,zoom:12},{name:nm('Barre estrade')});
  const np=Math.max(4,Math.min(16,2*Math.floor(W/4.4)));for(let i=0;i<np;i++){const u=i/(np-1)*2-1;A(['cx60','parq418','parcob'][Math.min(i,np-1-i)%3],[u*(hw-.5),0,B+1.02],{floor:1,tilt:-8},{name:nm('Par sol')})}
  const nz=Math.max(2,2*Math.floor(W/6));for(let i=0;i<nz;i++)A(Math.min(i,nz-1-i)%2?'sunstrip':'barled',[(i/(nz-1)*2-1)*(hw-1.2),0,F-.95],{floor:1,tilt:12},{name:nm('Rampe de nez')});
  if(big)for(const u of xl?[.35,.62,.92]:[.8])two(s=>A('laser',[s*u*hw,0,B+2.9],{floor:1,tilt:-35},{name:nm('Laser')}));
  /* Au-dessus du public d'une salle fermée : ponts et second cercle */
  let Hs=99;if(xl&&!air){const n=m.hallBack>80?4:3;for(let i=0;i<n;i++){const z=F+7+i*9;for(const x of[-19,0,19])Hs=Math.min(Hs,H-1.5+V.haut(x,H-1.5,z)-1.4)}Hs=r2(Math.min(Hs,H+2));if(Hs>7){for(let i=0;i<n;i++){const z=F+7+i*9;for(const s of ns>1?[-1,1]:[0])tr(nm('Pont salle'),s*10.6,Hs,z,20,i%2?[['huracan',2,'Spot salle'],['lyrespot',3,'Spot salle'],['blind2',4,'Blinder'],['x4bar10',3,'Barre salle']]:[['perseo',3,'Spot salle'],['spiider',3,'Wash salle'],['blind8',3,'Blinder'],['jdc1',2,'Strobe']],1)}cercle(F+(av?av+2:11.5),Hs-2.2,10,1)}}
  /* Rappels : en l'air au milieu de la salle, et gros kits au sol sous la même ligne pour garder un seul retard */
  let nk=0;const uid=()=>'rap'+(nk++)+Math.random().toString(36).slice(2,7),EV=[],pris=[];if(Hs<99)for(let i=0;i<4;i++)pris.push([0,0,F+7+i*9]);
  const RA=air?{o:[],P:[]}:rappelsAir(V,mk,uid,{evite:pris});g.push(...RA.o);const zr=RA.P[0]?.[2]??F+(Math.min(m.hallBack,F+60)-F)*.5;
  for(const u of air?[.09,.2]:xl?[.15,.33]:[.3]){let q=null;for(const k of xl?['k8','k6']:V.seats.length>450?['k6','k3']:['k3']){q=paireRappel(V,mk,k,u*m.hallW,zr,uid,EV,xl?'Rappel sol '+(u<.16?'centre':'côté'):'Rappel sol');if(q)break}if(!q)continue;g.push(...q.o);EV.push([q.x,q.y,q.z,air?2.8:q.b.w/2,q.b.d/2]);if(air)two((s,n)=>g.push(...tourRappel(V,mk,hangAt,s*q.x,q.y,q.z,(u<.16?'centre ':'côté ')+n,uid())))}
  /* Totems de lumière dans le public */
  const N=V.seats.length,nt=xl?(N>14000?16:12):N>1000?8:N>450?6:4,hx=xl?(air?16:Math.min(14,Hs-V.fy-1.6)):N>1000?8:6.5,PT=places(V,nt,F,xl?Math.min(62,m.hallBack-3):m.hallBack-1.5,EV),tk=xl?'tour52':big?'tour40':'tower',tw=CAT[tk].w/2;
  PT.forEach((p,i)=>{const h=r2(Math.max(3.4,Math.min(hx,p.h-1.4))),t=A(tk,[p.x,p.y,p.z],{len:h,tot:1},{name:'Totem '+(i+1)}),q=(k,x,y,z,o,n,ry)=>A(k,[p.x+x,p.y+y,p.z+z],o,{name:nm(n),parent:t.id,ry}),r=Math.floor(h-2.3);
    if(r>0)for(const s of[-1,1])q('g1000',0,h-r-.05,s*(tw+.06),{cols:1,rows:r},'LED totem',s<0?180:0);
    const lv=Math.max(1,Math.min(5,Math.floor((h-2.6)/1.75)));for(let l=0;l<lv;l++)for(const s of[-1,1]){const y=2.75+l*(h-3)/lv;q(xl?(l%2?'x4':'auraxb'):'ledbeam150',s*(tw+.24),y,0,{zoom:16},'Wash totem')}
    for(const s of[-1,1])q(air?'ipointe':xl?'megapointe':'pointe',s*(tw>.2?.33:.31),h,0,{floor:1,tilt:0,zoom:4},'Beam totem');
    if(xl||N>450)q('jdc1',0,h-.05,-(tw+.24),{},'Strobe totem');if(xl)q('blind4',0,h-.05,tw+.24,{},'Blinder totem');
    /* Effets froids seulement près du public */
    if(p.h-h>3.2)q('co2jet',0,h,0,{H:Math.min(6,Math.floor(p.h-h-.6))<4?3:Math.min(6,Math.floor(p.h-h-.6))},'CO₂ totem');
    if(i%4<2)A(i%8<4?'viper':'smokejet',[p.x,p.y,p.z+tw+.4],{},{name:nm('Fumée public')})});
  /* Équipe sur scène */
  const P=(w,l,x,y,z)=>A('artiste',[x,y,z],{who:w},{name:nm(l).replace(/ 1$/,'')});P('chanteuse','Chanteuse',0,0,F-(big?2.2:1.6));
  const wa=Math.min(W,34),dz=F-(big?3.6:2.7);for(const u of big?[-.24,-.12,.12,.24]:[-.15,.15])P('danseuse','Danseuse',u*wa,0,dz-(Math.abs(u)>.2?0:.8));P('guitariste','Guitariste',-wa*.34,0,dz-.9);P('musicien','Musicien',wa*.34,0,dz-.9);if(big)two(s=>P('danseuse','Danseuse',s*pw*.32,ph,pz+.35));
  /* SFX de scène : le nombre suit la largeur */
  const lin=(n,a,b,f)=>{for(let i=0;i<n;i++)two(s=>f(s*(n>1?a+(b-a)*i/(n-1):b)*hw,s))},nsp=Math.max(2,Math.min(8,Math.round(hw/2.4)));
  lin(nsp,.2,.93,x=>A('sparkular',[x,0,F-.4],{H:Math.min(4,H-3)>3?4:3},{name:nm('Sparkular')}));
  if(av)for(const z of[F+av*.45,F+av+3.4])two(s=>A('sparkular',[s*(z>F+av?2.4:.95),0,z],{H:3},{name:nm('Sparkular')}));
  if(m.gridH>=9.5)lin(Math.max(1,Math.min(6,Math.round(hw/4))),big?.42:.7,.86,x=>A('stageflame',[x,0,B+1.4],{H:m.gridH>12&&xl?4:3},{name:nm('Flamme')}));
  if(xl)lin(ns>1?3:2,.55,.95,x=>A('flameblazer',[x,0,zm+1],{},{name:nm('Grande flamme')}));
  lin(Math.max(1,Math.min(6,Math.round(hw/3.2))),big?.3:.55,.8,x=>A('co2jet',[x,0,F-1.1],{H:Math.min(6,Math.floor(H)-1)},{name:nm('CO₂')}));
  lin(xl?2:1,.7,.97,(x,s)=>A(xl?'blaster':'canon',[x,0,F-.7],{tilt:xl?24:36,H:xl?12:7},{ry:-s*62,name:nm('Confettis')}));
  if(big)lin(xl?2:1,.4,.8,x=>A('swirl',[x,H-1,F-2.4],{},{name:nm('Pluie de confettis')}));
  if(Hs<99&&Hs>7)for(const z of[F+11.5,F+20.5])two(s=>A('swirl',[s*8,Hs-1,z],{},{name:nm('Pluie de confettis')}));
  else if(!xl){const z=F+(m.hallBack-F)*.4,y=V.haut(0,V.fy+.3,z)+V.fy-1.4;if(y>5)two(s=>A('swirl',[s*Math.min(5,m.hallW*.2),y,z],{},{name:nm('Pluie de confettis')}))}
  two((s,n)=>A('lourde',[s*(hw-.7),0,F-D*.62],{},{ry:-s*90,name:'Fumée lourde '+n}));if(big)two((s,n)=>A('viper',[s*(hw-.6),0,B+1.9],{},{ry:-s*90,name:nm('Brouillard')}));
  return g}
