// Charges théoriques : poutre continue d'Euler-Bernoulli (éléments finis), appuis rigides, charges statiques en kg.
import {CAT} from './data.js';
import {RING40} from './gear.js';
/* Ligne de table pour une portée : la portée tabulée égale ou juste au-dessus */
export const tabOf=(c,sp)=>c.tab?.[Math.max(Math.min(...Object.keys(c.tab)),Math.ceil(sp-.01))];
export function beam(L,sup,loads,q){
  const xs=[...new Set([0,L,...sup,...loads.map(l=>l.x)].map(v=>+Math.min(L,Math.max(0,v)).toFixed(4)))].sort((a,b)=>a-b);
  const n=xs.length,N=2*n,K=Array.from({length:N},()=>new Float64Array(N)),F=new Float64Array(N),at=x=>xs.indexOf(+Math.min(L,Math.max(0,x)).toFixed(4));
  for(let i=0;i<n-1;i++){const l=xs[i+1]-xs[i],a=12/l**3,b=6/l**2,c=4/l,d=2/l,k=[[a,b,-a,b],[b,c,-b,d],[-a,-b,a,-b],[b,d,-b,c]],ix=[2*i,2*i+1,2*i+2,2*i+3],f=[q*l/2,q*l*l/12,q*l/2,-q*l*l/12];
    ix.forEach((r,m)=>{F[r]-=f[m];ix.forEach((s,o)=>K[r][s]+=k[m][o])})}
  loads.forEach(l=>F[2*at(l.x)]-=l.P);
  const fix=new Set(sup.map(s=>2*at(s))),fr=[...Array(N).keys()].filter(i=>!fix.has(i));
  const A=fr.map(i=>[...fr.map(j=>K[i][j]),F[i]]),m=fr.length;
  for(let i=0;i<m;i++){let p=i;for(let r=i+1;r<m;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];if(Math.abs(A[i][i])<1e-12)return null;
    for(let r=i+1;r<m;r++){const t=A[r][i]/A[i][i];if(t)for(let c=i;c<=m;c++)A[r][c]-=t*A[i][c]}}
  const u=new Float64Array(N),x=new Float64Array(m);
  for(let i=m-1;i>=0;i--){let s=A[i][m];for(let c=i+1;c<m;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];u[fr[i]]=x[i]}
  return sup.map(s=>{const r=2*at(s);let v=-F[r];for(let j=0;j<N;j++)v+=K[r][j]*u[j];return v})}
export function mass(o){ // {kg, miss[]}
  const c=CAT[o.k],miss=[];let kg=0;
  if(o.prm.kg!=null&&o.prm.kg!=='')return{kg:+o.prm.kg,miss,user:1};
  if(c.t==='array'){kg=c.kg*o.prm.n;miss.push('cadre d’accroche')}
  else if(c.t==='truss'){if(c.kgm==null||c.node)miss.push('masse');else kg=c.kgm*o.prm.len;if(c.vert)miss.push('embase')}
  else if(c.t==='batten')kg=0;
  else if(c.pn&&c.kg==null)miss.push('masse','structure du mur LED');
  else if(c.pn){kg=c.kg*o.prm.cols*o.prm.rows;miss.push('structure du mur LED')}
  else if(c.kg!=null)kg=c.kg;else if(!c.nomass)miss.push('masse');
  return{kg,miss}}
/* Travée simple d'après la table : charges ponctuelles entre lo et hi, abscisses le long du pont */
export function portee(c,sp,lds,lo,hi){const T=tabOf(c,sp),inn=lds.filter(l=>l.x>=lo-.01&&l.x<=hi+.01),P=inn.reduce((a,l)=>a+l.P,0),mx=Math.max(0,...inn.map(l=>l.P));let st,tx;if(!T){st='warn';tx='portée hors table'}else if(P<=T[1]&&P<=T[0]*sp){st='ok';tx='dans la table'}else if(mx>T[1]||P>T[0]*sp){st='err';tx='dépassement'}else{st='warn';tx='calcul de structure requis'}return{sp,P,T,st,tx}}
const axe=o=>{const a=(o.r[1]||0)*Math.PI/180,C=Math.cos(a),s=Math.sin(a),L=o.prm.len||0;return p=>[L/2+(p[0]-o.p[0])*C-(p[2]-o.p[2])*s,(p[0]-o.p[0])*s+(p[2]-o.p[2])*C]};
/* Tours placées sous un pont posé, bouts compris */
export function sousPont(o,objs){const f=axe(o),L=o.prm.len||0;return objs.filter(t=>CAT[t.k].vert).map(t=>{const[x,z]=f(t.p);return{t,x,z}}).filter(q=>Math.abs(q.z)<.3&&q.x>-.8&&q.x<L+.8&&Math.abs(o.p[1]-.3-(q.t.p[1]+q.t.prm.len+.02))<.45).sort((a,b)=>a.x-b.x)}
/* Charges portées par un pont, avec tout ce qui y est accroché */
export function masseSur(o,objs){const f=axe(o),tot=k=>mass(k).kg+objs.filter(q=>q.parent===k.id&&CAT[q.k].t!=='motor').reduce((a,q)=>a+tot(q),0);return objs.filter(k=>k.parent===o.id&&CAT[k.k].t!=='motor').map(k=>({x:f(k.p)[0],P:tot(k)}))}
export const power=(c,o)=>c.pn?(c.Wp||0)*o.prm.cols*o.prm.rows:c.W||0;
export function analyse(objs,venue){
  const by=Object.fromEntries(objs.map(o=>[o.id,o])),R={},F={},al=[],add=(l,m,id)=>al.push({l,m,id});const kids=id=>objs.filter(o=>o.parent===id);
  let tot=0,watts=0;const pnl={},noW=[],nd=[],chk=(o,r,c,sp,lds,lo,hi,i)=>{const q=portee(c,sp,lds,lo,hi),{P,T,st,tx}=q;r.spans.push(q);if(st!=='ok')add(st,`${o.name}, travée ${sp.toFixed(1)} m : ${tx} (${P.toFixed(0)} kg${T?`, table ${T[1]} kg au centre ou ${(T[0]*sp).toFixed(0)} kg répartis`:''}).`,o.id)};const ven=[];
  const total=o=>{let m=mass(o),kg=m.kg,miss=m.miss.map(x=>x+' : '+o.name);for(const k of kids(o.id))if(CAT[k.k].t!=='motor'){const t=total(k);kg+=t.kg;miss.push(...t.miss)}return{kg,miss}};
  for(const o of objs){const c=CAT[o.k],m=mass(o);tot+=m.kg;watts+=power(c,o);
    const ks=kids(o.id),mot=ks.filter(k=>CAT[k.k].t==='motor'),ld=ks.filter(k=>CAT[k.k].t!=='motor');
    if(c.t==='batten'){const t=total(o),lim=venue.m.battenC;R[o.id]={kg:t.kg,lim,miss:t.miss};
      if(!lim)add('warn',o.name+' : CMU de la porteuse indisponible.',o.id);else if(t.kg>lim)add('err',`${o.name} : ${t.kg.toFixed(0)} kg pour une CMU documentée de ${lim} kg.`,o.id);
      if(t.miss.length)add('warn',`${o.name} : total incomplet, ${t.miss.length} masse(s) manquante(s).`,o.id)}
    if(c.pn){const hung=o.prm.pose==='susp'||mot.length||o.parent,mx=hung?c.hangM:c.stackM;if(Math.abs(o.r[0]||0)>45);else if(o.prm.por&&o.prm.rows>(mx||0))(pnl.por??=[]).push([o,'']);else if(!mx)(pnl.max??=[]).push([o,`${o.name} : nombre maximal de dalles ${hung?'suspendues':'empilées'} non documenté pour ${c.n}.`]);else if(o.prm.rows>mx)add('err',`${o.name} : ${o.prm.rows} dalles ${hung?'suspendues':'empilées'} en hauteur, ${mx} au maximum selon le fabricant.`,o.id);if(!mot.length&&!o.parent&&o.p[1]>.6)(pnl.air??=[]).push([o,`${o.name} : écran en l’air sans suspension définie.`])}
    if(c.t==='light'&&!c.W)noW.push(o);
    if(c.node&&!mot.length)nd.push(o);else if(c.t==='truss'&&!c.vert||c.t==='array'||c.pn&&mot.length){
      const t=total(o),L=o.prm.len||0,r={kg:t.kg,miss:t.miss,own:m.kg,motors:[]};R[o.id]=r;
      const pt=Math.hypot(o.r[0]||0,o.r[2]||0);if(c.t==='truss'&&pt>1)add('warn',`${o.name} : pont penché de ${pt.toFixed(1).replace('.',',')}°. Les tables de charge valent pour un pont horizontal : effort le long du pont, glissement des élingues et retenue des projecteurs à faire calculer.`,o.id);
      const onStruct=o.parent||o.prm.stand||c.sh==='arch';if(c.sh==='arch'&&!mot.length)add('warn',`${o.name} : stabilité au sol, embases et haubanage à calculer.`,o.id);
      if(!mot.length&&!onStruct)add('warn',`${o.name} : aucune suspension définie.`,o.id);
      if(mot.length){let re;
        if(c.t==='truss'&&!c.ring&&!c.cv&&!c.node){const a=(o.r[1]||0)*Math.PI/180,ax=[Math.cos(a),-Math.sin(a)],cp=Math.max(.3,Math.cos((o.r[2]||0)*Math.PI/180)),pos=k=>((k.p[0]-o.p[0])*ax[0]+(k.p[2]-o.p[2])*ax[1])/cp+L/2;
          const s=mot.map(pos);r.sup=s;
          if(mot.length<2)add('err',`${o.name} : un seul point de levage, pont non stable.`,o.id);
          else{const lds=ld.map(k=>({x:pos(k),P:total(k).kg,n:k.name}));r.loads=lds;re=beam(L,s,lds,c.kgm||0);
            if(c.tab){const S=[...s].sort((a,b)=>a-b);r.spans=[];for(let i=0;i<S.length-1;i++)chk(o,r,c,S[i+1]-S[i],lds,S[i],S[i+1])
              if(S[0]>.75||L-S[S.length-1]>.75){const ov=lds.some(l=>l.x<S[0]-.01||l.x>S[S.length-1]+.01);r.cant=1;add(ov?'warn':'info',`${o.name} : porte-à-faux ${ov?'chargé ':''}non couvert par la table de charge.`,o.id)}}}}
        else if(c.cv){re=null;add('warn',`${o.name} : charges aux points non calculées pour un arrondi, note de calcul du fabricant requise.`,o.id)}
        else{re=mot.map(()=>t.kg/mot.length);if(c.ring&&mot.length<3)add('err',`${o.name} : ${mot.length} point(s) de levage, il en faut au moins 3 pour un cercle.`,o.id);else if(c.rt){const n=[10,8,6,4,3].find(v=>v<=mot.length),D=o.prm.len/Math.PI,R4=RING40[Math.max(4,Math.ceil(D/2-.01)*2)]?.[n],an=mot.map(k=>Math.atan2(k.p[0]-o.p[0],k.p[2]-o.p[2])).sort((a,b)=>a-b),ev=an.every((v,i)=>Math.abs(((an[(i+1)%an.length]-v+Math.PI*2)%(Math.PI*2))-Math.PI*2/an.length)<.12),P=ld.reduce((a,k)=>a+total(k).kg,0),mx=Math.max(0,...ld.map(k=>total(k).kg));r.spans=[];
            const st=!R4||!ev?'warn':mx>R4[1]||P>R4[0]*o.prm.len?'err':'ok',tx=!R4?'diamètre hors table':!ev?'points non réguliers, hors table':st==='err'?'dépassement':'dans la table si les charges sont réparties régulièrement';r.spans.push({sp:o.prm.len,P,st,tx,ring:n});if(st!=='ok')add(st,`${o.name} : ${tx} (${P.toFixed(0)} kg${R4?`, table ${(R4[0]*o.prm.len).toFixed(0)} kg répartis ou ${R4[1]} kg par point, ${n} suspensions`:''}).`,o.id)}}
        mot.forEach((k,i)=>{const mc=CAT[k.k],hook=re?re[i]:null,ch=Math.max(0,(k.prm.top||0)-k.p[1])*mc.ch;const x={id:k.id,hook,top:hook==null||mc.kg==null?null:hook+mc.kg+ch,wll:mc.wll};r.motors.push(x);R[k.id]=x;
          if(hook!=null){if(hook>mc.wll)add('err',`${k.name} : ${hook.toFixed(0)} kg au crochet pour ${mc.wll} kg.`,k.id);else if(hook<0)add('err',`${k.name} : réaction négative, le moteur se déchargerait.`,k.id)}})}
      else if(c.tab&&o.prm.stand&&!o.parent){r.spans=[];const lds=masseSur(o,objs),S=sousPont(o,objs);if(S.length<2)chk(o,r,c,L,lds,0,L);else{for(let i=0;i<S.length-1;i++)chk(o,r,c,S[i+1].x-S[i].x,lds,S[i].x,S[i+1].x);const a=Math.min(0,S[0].x),z=Math.max(L,S.at(-1).x);if(S[0].x>.75||L-S.at(-1).x>.75)add(lds.some(l=>l.x<S[0].x-.01||l.x>S.at(-1).x+.01)?'warn':'info',`${o.name} : porte-à-faux au-delà des pieds, non couvert par la table de charge.`,o.id);
        const re=beam(z-a,S.map(q=>q.x-a),lds.map(l=>({x:l.x-a,P:l.P})),(c.kgm||0)*L/(z-a));if(re)S.forEach((q,i)=>{F[q.t.id]=(F[q.t.id]??total(q.t).kg)+re[i];if(re[i]<-1)add('warn',`${q.t.name} : ce pied se soulèverait sous cette répartition de charge.`,q.t.id)})}}
      if(t.miss.length&&(mot.length||onStruct))add('warn',`${o.name} : total incomplet, ${t.miss.length} donnée(s) de masse manquante(s).`,o.id)}
    if(c.t==='motor'&&!o.parent)add('warn',`${o.name} : relié à aucun élément.`,o.id);
    if(o.parent==='venue')ven.push(o)}
  if(pnl.por){const l=pnl.por,h=Math.max(...l.map(([o])=>o.prm.h));add('warn',`Écran géant de ${h.toFixed(1).replace('.',',')} m de haut : au-delà des ${CAT[l[0][0].k].stackM||12} dalles empilables et ${CAT[l[0][0].k].hangM||20} suspendues admises par le fabricant. Il lui faut une structure porteuse dédiée, calculée par un bureau d’études.`,l[0][0].id)}for(const[k,m]of[['max','nombre maximal de dalles suspendues ou empilées non contrôlé'],['air','suspension ou structure porteuse non définie']]){const l=pnl[k]||[];if(l.length<3)l.forEach(([o,t])=>add('warn',t,o.id));else add('warn',`${l.length} écrans et dalles : ${m}.`,l[0][0].id)}
  if(nd.length)add('warn',`${nd.length} angle(s) et nœud(s) : masse et charge admissible à renseigner. Les ponts reliés sont calculés séparément, sans leur liaison.`,nd[0].id);
  if(noW.length)add('warn',`${noW.length} projecteur(s) sans puissance documentée : total électrique incomplet.`,noW[0].id);
  if(ven.length)add('warn',`${ven.length} élément(s) accroché(s) à la structure de la salle : charge admissible non documentée.`,ven[0].id);
  {const n=objs.filter(o=>CAT[o.k].servo);if(n.length)add('warn',`${n.length} moteur${n.length>1?'s':''} asservi${n.length>1?'s':''} : charges en mouvement pendant le show. Efforts d’accélération non calculés, analyse de risques selon EN 17206 et commande adaptée à faire valider.`,n[0].id);const x=n.filter(o=>CAT[o.k].kg==null);if(x.length)add('warn',`${x.length} moteur${x.length>1?'s':''} asservi${x.length>1?'s':''} sans masse documentée : charge au point haut non calculée.`,x[0].id)}
  if(objs.some(o=>CAT[o.k].t==='motor'))al.unshift({l:'warn',m:'Points hauts : positions et charges admissibles non documentées pour cette salle. À obtenir avant tout accrochage.'});
  return{R,F,al,tot,watts}}
