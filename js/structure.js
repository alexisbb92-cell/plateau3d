// Taille des structures en pont : largeur, profondeur, hauteur, diamètre, nombre de pieds. Les pieds restent au sol, c'est leur longueur qui change.
import {CAT} from './data.js';
import {tAt,tNear,toWorld,archH,archW} from './items3d.js';
import {sousPont,portee,masseSur} from './rigging.js';
const rad=Math.PI/180,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),f3=v=>+v.toFixed(3),N9=9;
export function makeStruct(X){ // X : S, V, get, desc, mk, build, place, motTop, uid
  const kd=o=>{const c=CAT[o.k];return c.t!=='truss'?'':c.vert?'V':c.node?'N':c.ring||c.cv?'C':'B'},arch=o=>CAT[o.k].sh==='arch';
  const loc=(c,a,p)=>{const x=p[0]-c[0],z=p[2]-c[1],C=Math.cos(a),s=Math.sin(a);return[x*C-z*s,x*s+z*C]},glo=(c,a,l)=>{const C=Math.cos(a),s=Math.sin(a);return[f3(c[0]+l[0]*C+l[1]*s),f3(c[1]-l[0]*s+l[1]*C)]};
  const pieds=b=>sousPont(b,X.S.objs);
  /* Reconnaît la structure formée par la sélection */
  function of(ids){const s=ids.map(X.get).filter(Boolean);let T=s.filter(o=>CAT[o.k].t==='truss');if(!T.length||s.some(o=>o.lock))return null;
    const ok=new Set(X.desc(T.map(o=>o.id)));if(s.some(o=>!ok.has(o.id)))return null;
    if(T.length===1&&kd(T[0])==='V'){const b=X.S.objs.find(b=>kd(b)==='B'&&b.prm.stand&&!b.lock&&pieds(b).some(q=>q.t===T[0]));if(b)T=[b]}
    if(T.length===1&&kd(T[0])==='B'&&T[0].prm.stand)T=[T[0],...pieds(T[0]).map(q=>q.t)];
    if(T.some(o=>o.lock))return null;
    const g={V:[],N:[],C:[],B:[]};T.forEach(o=>g[kd(o)].push(o));const{V,N,C,B}=g,st={T,V,N,C,B,grp:T[0].grp};
    if(N.length>2&&B.length===N.length&&!C.length&&Math.max(...N.map(o=>o.p[1]))-Math.min(...N.map(o=>o.p[1]))<.05){
      st.c=[0,2].map(i=>N.reduce((a,o)=>a+o.p[i],0)/N.length);st.a=(B[0].r[1]||0)*rad;const L=N.map(o=>loc(st.c,st.a,o.p)),W=2*Math.max(...L.map(l=>Math.abs(l[0]))),D=2*Math.max(...L.map(l=>Math.abs(l[1])));
      if(N.length===4&&L.every(l=>Math.abs(Math.abs(l[0])-W/2)<.06&&Math.abs(Math.abs(l[1])-D/2)<.06)&&(!V.length||V.length>3))return{...st,kind:'cadre',sol:!!V.length};
      return V.length?null:{...st,kind:'poly'}}
    if(N.length)return null;
    if(B.length===1&&V.length&&B[0].prm.stand&&!C.length)return{...st,kind:'portique',sol:true};
    if(C.length&&C.length<5&&!B.length&&!V.length)return{...st,kind:'courbe',sol:C.length===1&&arch(C[0])};
    if(B.length&&!V.length&&!C.length)return{...st,kind:'barres'};
    if(V.length&&!B.length&&!C.length)return{...st,kind:'tours',sol:true};return null}
  const enW=(st,b)=>Math.abs(Math.cos((b.r[1]||0)*rad-st.a))>.7,box=st=>{const L=st.N.map(o=>loc(st.c,st.a,o.p));return[2*Math.max(...L.map(l=>Math.abs(l[0]))),2*Math.max(...L.map(l=>Math.abs(l[1])))]};
  const base=st=>st.kind==='courbe'?st.C[0].p[1]:Math.min(...st.V.map(o=>o.p[1])),haut=st=>st.kind==='courbe'?st.C[0].p[1]+archH(st.C[0]):st.kind==='tours'?st.V[0].p[1]+st.V[0].prm.len:(st.N[0]||st.B[0]).p[1];
  const hmax=()=>f3(Math.max(2.5,X.V.v.m.gridH-.3)),cotes=(st,k)=>st.kind==='portique'?st.B:st.B.filter(b=>enW(st,b)===(k==='W')),nb=(st,k)=>Math.max(...cotes(st,k).map(b=>pieds(b).length));
  /* Réglages proposés : [clé, libellé, mini, maxi, pas, unité, valeur] */
  function dims(st){const m=X.V.v.m,big=Math.floor(cl(m.stageW||20,16,40)),q=[],add=(p,l,a,b,s,u,v)=>q.push({p,l,a,b:Math.max(b,Math.ceil(v)),s,u,v:f3(v)}),h=()=>add('H',st.kind==='cadre'||st.kind==='portique'?'Hauteur des ponts':'Hauteur',st.kind==='courbe'?+(archH(st.C[0])-(st.C[0].prm.leg||0)).toFixed(1):1,hmax(),.1,'m',haut(st)-base(st));
    if(st.kind==='cadre'){const[w,d]=box(st);add('W','Largeur',2,big,.5,'m',w);add('D','Profondeur',2,20,.5,'m',d)}
    if(st.kind==='portique')add('W','Largeur',2,big,.5,'m',st.B[0].prm.len);
    if(st.kind==='poly')add('L','Longueur d’un côté',1.5,14,.5,'m',cote(st));
    if(st.kind==='barres')add('L',st.B.length>1?'Longueur des ponts':'Longueur',.5,big,.5,'m',st.B[0].prm.len);
    if(st.kind==='courbe')st.C.forEach((o,i)=>{const n=st.C.length>1?`, ${o.name}`:'';if(CAT[o.k].ring)add('c'+i,'Diamètre'+n,2,Math.min(30,Math.max(14,big)),.5,'m',o.prm.dia||o.prm.len/Math.PI);else if(arch(o)){add('w'+i,'Largeur'+n,2,24,.5,'m',archW(o));if(st.C.length<2)h();add('o'+i,'Ouverture'+n,60,240,5,'°',o.prm.ang)}else{add('r'+i,'Rayon'+n,1,20,.5,'m',o.prm.R);add('o'+i,'Ouverture'+n,15,330,5,'°',o.prm.ang)}});
    else if(st.sol)h();
    if(st.kind==='portique')add('nW','Nombre de pieds',2,N9,1,'',nb(st,'W'));if(st.kind==='cadre'&&st.sol){add('nW','Pieds en largeur',2,N9,1,'',nb(st,'W'));add('nD','Pieds en profondeur',2,N9,1,'',nb(st,'D'))}
    return q}
  const cote=st=>{const a=X.trie(st);return Math.hypot(a[1].p[0]-a[0].p[0],a[1].p[2]-a[0].p[2])};
  X.trie=st=>[...st.N].sort((a,b)=>Math.atan2(a.p[0]-st.c[0],a.p[2]-st.c[1])-Math.atan2(b.p[0]-st.c[0],b.p[2]-st.c[1]));
  /* Modifie des ponts en gardant leur matériel accroché au même endroit relatif */
  const ancre=(t,q)=>kd(t)==='N'?t.p:kd(t)==='V'?[t.p[0],t.p[1]+(q.haut?t.prm.len:q.y),t.p[2]]:toWorld(t,tAt(t,q.u*t.prm.len));
  function porte(T,fn){const K=T.flatMap(t=>X.S.objs.filter(k=>k.parent===t.id).map(k=>{const q={k,t,y:k.p[1]-t.p[1]};if(kd(t)==='V')q.haut=q.y>t.prm.len-.5;else if(kd(t)!=='N')q.u=tNear(t,k.p)/t.prm.len;const b=ancre(t,q);q.d=k.p.map((v,i)=>v-b[i]);q.top=CAT[k.k].t==='motor'&&Math.abs((k.prm.top||0)-X.motTop(k.p))<.02;return q}));
    fn();T.forEach(X.build);
    for(const q of K){const b=ancre(q.t,q),D=q.k.p.map((v,i)=>b[i]+q.d[i]-v);if(D.every(v=>Math.abs(v)<5e-4))continue;for(const i of X.desc([q.k.id])){const o=X.get(i);o.p=o.p.map((v,j)=>f3(v+D[j]));if(CAT[o.k].t!=='motor')X.place(o)}if(q.top)q.k.prm.top=X.motTop(q.k.p);if(CAT[q.k.k].t==='motor')X.build(q.k)}}
  /* Chaque pied va de son sol jusqu'à la structure */
  function cale(st){if(st.kind!=='cadre'&&st.kind!=='portique')return;const y=haut(st);for(const t of st.V){const c=st.N.find(n=>Math.hypot(n.p[0]-t.p[0],n.p[2]-t.p[2])<.35);t.prm.len=f3(Math.max(.3,y-(c?.5:(CAT[st.B[0].k].h||.287)/2)-.02-t.p[1]))}}
  function set(st,p,v){const o=st.C[+p[1]];
    if(p[0]==='n')return nombre(st,p[1],v);
    porte(st.T,()=>{
      if(p==='H'){const b=base(st);if(st.kind==='courbe'){const a=st.C[0];a.prm.leg=f3(Math.max(0,v-(archH(a)-(a.prm.leg||0))))}else if(st.kind==='tours')st.V.forEach(t=>t.prm.len=f3(Math.max(.5,v)));else{const y=f3(b+Math.max(v,1));[...st.B,...st.N].forEach(t=>t.p[1]=y);cale(st)}}
      else if(p==='Z'){const d=v-base(st);st.T.forEach(t=>t.p[1]=f3(t.p[1]+d))}
      else if(st.kind==='cadre'){const[w,d]=box(st),W=p==='W'?v:w,D=p==='D'?v:d;for(const t of st.T){const l=loc(st.c,st.a,t.p),n=glo(st.c,st.a,[l[0]*W/w,l[1]*D/d]);t.p=[n[0],t.p[1],n[1]];if(kd(t)==='B')t.prm.len=f3(t.prm.len+(enW(st,t)?W-w:D-d))}}
      else if(st.kind==='poly'){const l=cote(st),k=v/l;for(const t of st.T){t.p=[f3(st.c[0]+(t.p[0]-st.c[0])*k),t.p[1],f3(st.c[1]+(t.p[2]-st.c[1])*k)];if(kd(t)==='B')t.prm.len=f3(Math.max(.3,t.prm.len+v-l))}}
      else if(st.kind==='portique'){const b=st.B[0],c=[b.p[0],b.p[2]],a=(b.r[1]||0)*rad,L=b.prm.len,P=st.V.map(t=>[t,loc(c,a,t.p)]),m=Math.max(.1,...P.map(q=>Math.abs(q[1][0]))),e=cl(L/2-m,CAT[b.k].w/2,L/2);b.prm.len=v;for(const[t,l]of P){const n=glo(c,a,[l[0]*(v/2-e)/m,l[1]]);t.p=[n[0],t.p[1],n[1]]}}
      else if(st.kind==='barres')st.B.forEach(b=>b.prm.len=v);
      else if(p[0]==='c'){o.prm.dia=v}else if(p[0]==='w')o.prm.R=f3(v/2/(o.prm.ang<180?Math.sin(o.prm.ang/2*rad):1));else if(p[0]==='r')o.prm.R=v;else if(p[0]==='o')o.prm.ang=v});return true}
  /* n pieds par pont, bouts compris, à intervalles réguliers. au : ajoutés d'après le poids */
  function nombre(st,k,n,au){let fait=0;for(const b of cotes(st,k)){const P=pieds(b);if(P.length<2)continue;const A=P[0],Z=P.at(-1),mid=P.slice(1,-1).map(q=>q.t);
      while(mid.length>n-2){const i=mid.findLastIndex(t=>t.prm.pa&&!X.S.objs.some(o=>o.parent===t.id)),j=i<0?mid.findLastIndex(t=>!X.S.objs.some(o=>o.parent===t.id)):i;if(j<0)break;const[t]=mid.splice(j,1);X.del(t.id);st.T=st.T.filter(o=>o!==t);st.V=st.V.filter(o=>o!==t);fait--}
      while(mid.length<n-2){const t=X.mk(A.t.k,[0,A.t.p[1],0],{len:1,...(au?{pa:1}:{})},{name:'Pied',grp:A.t.grp,ry:A.t.r[1]||0});X.S.objs.push(t);mid.push(t);st.T.push(t);st.V.push(t);fait++}
      if(!mid.length)continue;porte(mid,()=>{mid.forEach((t,i)=>{const u=(i+1)/(mid.length+1);t.p=[f3(A.t.p[0]+(Z.t.p[0]-A.t.p[0])*u),X.solDe(t,A.t.p,Z.t.p,u),f3(A.t.p[2]+(Z.t.p[2]-A.t.p[2])*u)];if(t.name==='Pied'||/^Pied \d+, /.test(t.name))t.name=`Pied ${i+2}, ${b.name.replace(/^Carré, /,'').toLowerCase()}`});cale(st)})}
    return fait}
  /* Contrôle : travées d'après la table du pont, charge par pied d'après une poutre continue */
  const pire=l=>l.includes('err')?2:l.includes('warn')?1:0;
  function besoin(b){const P=pieds(b);if(P.length<2||!CAT[b.k].tab)return null;const L0=P[0].x,L1=P.at(-1).x,man=2+P.slice(1,-1).filter(q=>!q.t.prm.pa).length,ch=masseSur(b,X.S.objs);let best=null;
    for(let n=man;n<=N9;n++){const s=(L1-L0)/(n-1);if(n>man&&s<1.5)break;const r=[...Array(n-1).keys()].map(i=>portee(CAT[b.k],s,ch,L0+s*i,L0+s*(i+1)).st),v=pire(r);if(!best||v<best.v)best={n,v};if(!v)break}
    return{...best,ici:P.length,man}}
  /* Ajoute les pieds manquants ; en=true retire aussi ceux devenus inutiles */
  function auto(st,en){if(!st?.sol||!['cadre','portique'].includes(st.kind)||st.B[0].prm.ap===0)return 0;let t=0;for(const k of st.kind==='cadre'?['W','D']:['W']){const B=cotes(st,k).map(besoin).filter(Boolean);if(!B.length)continue;const n=Math.max(...B.map(b=>b.n)),ici=nb(st,k);if(n>ici||en&&n<ici)t+=nombre(st,k,n,1)}return t}
  function toutes(){let n=0;const vu=new Set();for(const b of X.S.objs.filter(o=>kd(o)==='B'&&o.prm.stand&&!o.lock)){if(vu.has(b.id))continue;const ids=b.grp?X.S.objs.filter(o=>o.grp===b.grp).map(o=>o.id):[b.id],st=of(ids);st?.T.forEach(o=>vu.add(o.id));if(st)n+=auto(st)}return n}
  const tx=s=>s.T?Math.max(s.P/s.T[1],s.P/s.T[0]/s.sp):0;
  function bilan(st,RA){if(!st.sol||!['cadre','portique'].includes(st.kind))return null;const sp=st.B.flatMap(b=>(RA.R[b.id]?.spans||[])).sort((a,b)=>pire([b.st])-pire([a.st])||tx(b)-tx(a)||b.sp-a.sp),F=st.V.map(t=>RA.F?.[t.id]).filter(v=>v!=null);return{sp:sp[0],pied:F.length?Math.max(...F):null,tot:F.reduce((a,b)=>a+b,0),n:st.V.length}}
  return{of,dims,set,cale,auto,toutes,bilan,base,haut}}
