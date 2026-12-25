// Moteurs asservis : ponts et décors qui changent de hauteur et de pente pendant le show.
// Chaque bout suit sa consigne sans dépasser la vitesse du moteur ; aucun ne descend sous la hauteur libre ni ne touche un voisin.
import * as T from 'three';
import {OFF,ledDims} from './items3d.js';
const rad=Math.PI/180;
export const FIG=[['base','Position d’installation'],['haut','Tout en haut'],['bas','Plafond bas'],['gradin','En escalier'],['pente','Tous penchés'],['zigzag','Zigzag'],['ailes','Ailes'],['vague','Vague'],['croise','Croisé'],['bascule','Bascule']];
const LOOP={vague:1,croise:1,bascule:1},CYC=32,MAXP=14;
const AUTO={calme:['bas'],moyen:['gradin','zigzag','pente'],montee:['haut'],plein:['vague','ailes','croise','bascule']};
export function makeMot(X){const{$,esc,opt,fr,cl,CAT,sec,uid}=X;let U=[],P=[],ver='',mt=0,hold=0,snap=0,uiT=0,busy=0;
  const servo=o=>!!CAT[o.k].servo,mots=id=>X.S.objs.filter(o=>o.parent===id&&CAT[o.k].t==='motor');
  const q=()=>X.S.set.mo||(X.S.set.mo={f:'base',v:100,a:100,lib:3,sh:1,sc:[],man:{}});
  /* Un fichier importé ne fournit que des nombres et des noms */
  function clean(){const m=X.S.set.mo;if(!m)return;const N=(v,d,a,b)=>Number.isFinite(+v)?cl(+v,a,b):d,ok=k=>/^\w{1,16}$/.test(k),M=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>ok(k)&&Array.isArray(v)).map(([k,v])=>[k,[N(v[0],0,-60,60),N(v[1],0,-60,60)]]));
    const sc=(Array.isArray(m.sc)?m.sc:[]).filter(s=>s&&ok(s.id)).slice(0,24).map(s=>({id:s.id,n:String(s.n||'').slice(0,40),p:M(s.p)})),F=f=>typeof f==='string'&&(f==='man'||FIG.some(x=>x[0]===f)||sc.some(s=>'s:'+s.id===f));
    X.S.set.mo={f:F(m.f)?m.f:'base',v:N(m.v,100,10,100),a:N(m.a,100,10,100),lib:N(m.lib,3,1,8),sh:m.sh===0?0:1,sc,man:M(m.man)};for(const c of X.S.cues)if(c.mo&&!F(c.mo))delete c.mo}
  /* ---------- Volumes ---------- */
  function vol(o){const c=CAT[o.k],p=o.p,a=(o.r[1]||0)*rad,C=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),R=(w,d,y0,y1)=>[p[0]-(w*C+d*s)/2,p[0]+(w*C+d*s)/2,p[1]+y0,p[1]+y1,p[2]-(w*s+d*C)/2,p[2]+(w*s+d*C)/2],L=o.prm.len||1,h=(c.h||c.w||.3)/2;
    if(c.t==='truss'){if(c.vert)return R(c.w,c.w,0,L);if(c.ring){const D=L/Math.PI+c.w;return R(D,D,-h,h)}if(c.node)return R(1,1,-h,h);if(c.cv){const D=2*(o.prm.R||1);return R(D,D,-h,c.sh==='arch'?(o.prm.R||1)*(1-Math.cos((o.prm.ang||180)/2*rad))+(o.prm.leg||0)+h:h)}const e=L/2*Math.abs(Math.sin((o.r[2]||0)*rad));return R(L,c.w,-h-e,h+e)}
    if(c.t==='light')return o.prm.floor?R(c.w||.4,c.d||.4,0,(c.h||.5)):R(c.w||.4,c.d||.4,-(c.h||.5),.1);
    if(c.t==='array')return R(c.w,c.d,-c.h*o.prm.n,.3);
    if(c.t==='sfx')return R(c.w,c.d,0,c.h+(['flame','spark','co2'].includes(c.fx)&&o.p[1]<8&&!c.hang?(o.prm.H||0)+.3:0));
    if(c.t==='batten')return R(L,.1,-.1,.1);
    if(c.t==='decor'){if(c.pn)ledDims(o);const w=o.prm.w||c.w||1,H=o.prm.h||c.h||1,d=o.prm.d||c.d||.2;return Math.abs(o.r[0]||0)>45?[...R(w,H,-d,d)]:R(w,d,0,H)}
    return R(c.w||.4,c.d||.4,0,c.h||.5)}
  const join=l=>l.reduce((a,b)=>a.map((v,i)=>i%2?Math.max(v,b[i]):Math.min(v,b[i]))),plan=(a,b,e=.12)=>a[0]<b[1]+e&&a[1]>b[0]-e&&a[4]<b[5]+e&&a[5]>b[4]-e;
  /* Tout ce qui est levé par des moteurs, équipé ou non */
  function hosts(){const m=new Map();for(const o of X.S.objs)if(CAT[o.k].t==='motor'&&o.parent&&o.parent!=='venue'){const h=X.get(o.parent);if(!h||!['truss','decor'].includes(CAT[h.k].t)||CAT[h.k].vert)continue;const k=h.grp||h.id;m.has(k)?m.get(k).m.push(o):m.set(k,{k,h:h,m:[o]})}
    for(const g of m.values()){g.on=g.m.every(servo);const T0=g.h.grp?X.S.objs.filter(o=>o.grp===g.h.grp&&(o===g.h||CAT[o.k].t==='truss'&&!CAT[o.k].vert)):[g.h];g.T=T0;g.pub=g.h.p[2]>(X.V.v.m.frameZ||0)+.4}
    return[...m.values()].sort((a,b)=>b.on-a.on||a.pub-b.pub||b.h.p[2]-a.h.p[2]||a.h.p[0]-b.h.p[0])}
  const nom=g=>g.T.length>1?g.h.name+` et ${g.T.length-1} autre${g.T.length>2?'s':''}`:g.h.name;
  function build(){const k=X.ver();if(k===ver)return;ver=k;const old=new Map(U.map(u=>[u.k,u])),m=X.V.v.m,H=hosts().filter(g=>g.on),fz=q().lib;
    U=H.map(g=>{const c=CAT[g.h.k],ids=X.desc(g.T.map(o=>o.id)),L=ids.map(X.get),M=L.filter(o=>CAT[o.k].t==='motor'),V0=join(L.filter(o=>CAT[o.k].t!=='motor').map(vol)),y0=g.h.p[1],u={k:g.k,g,ids:new Set(ids),L,M,box:V0,y0,hang:y0-V0[2],top:V0[3]-y0+.05,vm:Math.min(...M.map(o=>CAT[o.k].v))};
      const one=g.T.length===1&&c.t==='truss'&&!c.cv&&!c.node&&!L.some(o=>CAT[o.k].t==='decor'||CAT[o.k].t==='array');u.ring=!!c.ring;u.D=c.ring?g.h.prm.len/Math.PI:g.h.prm.len||1;const us=M.map(o=>u.ring?0:(o.p[0]-g.h.p[0])*Math.cos((g.h.r[1]||0)*rad)-(o.p[2]-g.h.p[2])*Math.sin((g.h.r[1]||0)*rad));u.can=one&&u.D>2&&(u.ring?M.length>2:M.length>1&&Math.max(...us)-Math.min(...us)>.6);u.s=Math.sin(MAXP*rad)*u.D/2;
      const o=old.get(g.k);u.a=o?.a||0;u.b=o?.b||0;u.va=u.vb=0;u.ap='';return u});
    const mv=new Set(U.flatMap(u=>[...u.ids])),fix=X.S.objs.filter(o=>!mv.has(o.id)&&CAT[o.k].t!=='motor').map(vol);
    for(const u of U){let gr=-99;for(const x of[u.box[0],(u.box[0]+u.box[1])/2,u.box[1]])for(const z of[u.box[4],(u.box[4]+u.box[5])/2,u.box[5]])gr=Math.max(gr,X.ground(x,z));let lo=gr+fz,hi=X.top(u.g.h.p)-1.1;
      for(const b of fix)if(plan(u.box,b)){if(b[3]<=u.box[2]+.05)lo=Math.max(lo,b[3]+.35);else if(b[2]>=u.box[3]-.05)hi=Math.min(hi,b[2]-u.top-.3)}
      u.lo=Math.min(u.y0,lo+u.hang);u.hi=Math.max(u.y0,hi);u.fl=Math.max(u.lo,u.y0-6);u.fh=Math.min(u.hi,u.y0+3)}
    P=[];for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){let a=U[i],b=U[j];if(!plan(a.box,b.box))continue;if(a.y0<b.y0)[a,b]=[b,a];P.push([a,b,Math.min(.3,a.box[2]-b.box[3]-.05)])}
    for(const id of[...OFF.keys()])if(!mv.has(id)){OFF.delete(id);const o=X.get(id);if(o)X.replace(o)}
    for(const u of U){[u.a,u.b]=fit(u,u.a,u.b);apply(u)}}
  /* Garde la pente demandée et décale le tout dans la course permise */
  function fit(u,a,b){if(!u.can)a=b=(a+b)/2;else{const s=cl((b-a)/2,-u.s,u.s),c=(a+b)/2;a=c-s;b=c+s}const lo=u.lo-u.y0,hi=u.hi-u.y0;if(Math.abs(b-a)>hi-lo){const c=(hi+lo)/2,s=(hi-lo)/2*Math.sign(b-a);return[c-s,c+s]}const d=Math.max(0,lo-Math.min(a,b))-Math.max(0,Math.max(a,b)-hi);return[a+d,b+d]}
  const sp=u=>u.vm/60*q().v/100;
  /* ---------- Consignes ---------- */
  function figure(f){const Q=q(),A=Q.a/100,n=U.length,bpm=X.bpm(),Ps=CYC*60/bpm,ph=X.beat(mt*bpm/60)/CYC,TW=2*Math.PI,man=f==='man'?Q.man:f.startsWith('s:')?Q.sc.find(s=>'s:'+s.id===f)?.p||{}:null;
    /* Les rangs vont du public vers le fond ; deux ponts côte à côte partagent le même rang */
    const Z=[...new Set(U.map(u=>Math.round(u.g.h.p[2]*2)))].sort((a,b)=>b-a);
    const G=U.map((u,i)=>{if(man){const p=man[u.k]||[0,0];return fit(u,p[0],p[1])}const r=Z.indexOf(Math.round(u.g.h.p[2]*2)),t=Z.length>1?r/(Z.length-1):.5,x=u.g.h.p[0],alt=r%2?1:-1,up=u.fh-u.y0,dn=u.y0-u.fl,H=h=>h>0?h*up*A:h*dn*A,sl=u.can?u.s*A:0,lim=.8*sp(u)*Ps/Math.PI;let c=0,s=0;
      if(f==='haut')c=H(1);else if(f==='bas')c=H(-1);else if(f==='gradin')c=H(1-1.7*t);else if(f==='pente')s=sl;else if(f==='zigzag'){s=alt*sl;if(!u.can)c=H(alt*.4)}
      else if(f==='ailes'){s=Math.abs(x)>1?Math.sign(x)*sl:alt*sl;c=H(u.can?-.25:-.5)}
      else if(LOOP[f]){const w=f==='vague'?Math.sin(TW*(ph-t*.6)):f==='croise'?alt*Math.sin(TW*ph):0,am=Math.min((u.fh-u.fl)/2*A,lim);if(f==='bascule'&&u.can)s=alt*Math.min(sl,lim)*Math.sin(TW*ph);else if(f==='bascule')c=alt*am*.5*Math.sin(TW*ph);else c=cl(0,u.fl-u.y0+am,u.fh-u.y0-am)+am*w}
      return fit(u,c-s,c+s)});
    /* Deux ponts l'un au-dessus de l'autre ne se croisent jamais */
    const at=new Map(U.map((u,i)=>[u,i])),shift=(u,d)=>{const i=at.get(u);G[i]=fit(u,G[i][0]+d,G[i][1]+d)},man_=(a,b,g)=>g-(low(a,G[at.get(a)])-high(b,G[at.get(b)]));
    for(let k=0;k<4;k++)for(const[a,b,g]of P){let d=man_(a,b,g);if(d<=.001)continue;shift(b,-d);d=man_(a,b,g);if(d>.001)shift(a,d);d=man_(a,b,g);if(d>.001)for(const u of[a,b]){const i=at.get(u),c=(G[i][0]+G[i][1])/2;G[i]=fit(u,c,c)}d=man_(a,b,g);if(d>.001){G[at.get(a)]=[0,0];G[at.get(b)]=[0,0]}}
    return G}
  const low=(u,g)=>u.y0+Math.min(...g)-u.hang,high=(u,g)=>u.y0+Math.max(...g)+u.top;
  /* Rampe : accélération sur une seconde, freinage avant la consigne */
  function run(p,v,t,vm,dt){const d=t-p,ac=vm,w=Math.sign(d)*Math.min(vm,Math.sqrt(2*ac*Math.abs(d)));v+=cl(w-v,-ac*dt*1.5,ac*dt);if(Math.abs(d)<.004&&Math.abs(v)<.03)return[t,0];const n=p+v*dt;return(t-n)*d<0&&Math.abs(v)<.05?[t,0]:[n,v]}
  function src(){const Q=q();if(X.show()&&Q.sh){let r=null;for(const c of X.S.cues)if(c.mo&&c.t<=X.ph()+.001&&(!r||c.t>r.t))r=c;if(r)return r.mo;if(X.S.cues.some(c=>c.mo))return'base'}return Q.f}
  const E=new T.Euler(),M0=new T.Matrix4(),M1=new T.Matrix4(),v3=new T.Vector3();
  function apply(u){const k=u.a.toFixed(4)+'|'+u.b.toFixed(4);if(k===u.ap)return false;u.ap=k;const c=(u.a+u.b)/2,h=u.g.h,r=h.r.map(v=>(v||0)*rad),n=[...r];if(u.can){const s=(u.b-u.a)/u.D;if(u.ring)n[0]=Math.asin(cl(Math.sin(r[0])-s,-.9,.9));else n[2]=Math.asin(cl(Math.sin(r[2])+s,-.9,.9))}
    M0.makeRotationFromEuler(E.set(r[0],r[1],r[2],'YXZ')).transpose();M1.makeRotationFromEuler(E.set(n[0],n[1],n[2],'YXZ')).multiply(M0);
    for(const o of u.L){const g=X.mesh(o.id);v3.set(o.p[0]-h.p[0],o.p[1]-h.p[1],o.p[2]-h.p[2]);const x=v3.x,y=v3.y,z=v3.z;v3.applyMatrix4(M1);const d=[v3.x-x,v3.y-y+c,v3.z-z];if(Math.abs(d[0])+Math.abs(d[1])+Math.abs(d[2])<1e-5)OFF.delete(o.id);else OFF.set(o.id,d);if(!g)continue;g.position.set(o.p[0]+d[0],o.p[1]+d[1],o.p[2]+d[2]);if(o===h)g.rotation.set(n[0],n[1],n[2],'YXZ');
      const ch=g.userData.ch;if(ch){const l=Math.max(.05,ch.l-d[1]);ch.m.scale.y=l/ch.l;ch.m.position.y=.5+l/2;ch.s.position.y=.5+l}}return true}
  function home(){let n=0;for(const u of U){u.a=u.b=u.va=u.vb=0;if(apply(u))n=1}if(n)X.moved();return n}
  function step(dt){build();if(!U.length){busy=0;return false}if(!X.active()){busy=0;return OFF.size?home():false}
    const f=src();if(!hold&&LOOP[f])mt+=dt;let ch=false,go=0;const G=hold?U.map(u=>[u.a,u.b]):figure(f);
    if(snap&&!hold){snap=0;U.forEach((u,i)=>{[u.a,u.b]=G[i];u.va=u.vb=0;if(apply(u))ch=true})}
    else{const N=U.map((u,i)=>{const w=hold?[u.a,0]:run(u.a,u.va,G[i][0],sp(u),dt),z=hold?[u.b,0]:run(u.b,u.vb,G[i][1],sp(u),dt);return{a:w[0],b:z[0],va:w[1],vb:z[1]}}),at=new Map(U.map((u,i)=>[u,i])),pos=u=>{const n=N[at.get(u)];return[n.a,n.b]},stay=u=>{N[at.get(u)]={a:u.a,b:u.b,va:0,vb:0}};
      for(let k=0;k<3;k++)for(const[a,b,g]of P)if(low(a,pos(a))-high(b,pos(b))<g-.002){const da=low(a,pos(a))-low(a,[a.a,a.b]),db=high(b,pos(b))-high(b,[b.a,b.b]);if(da<0)stay(a);if(db>0)stay(b)}
      U.forEach((u,i)=>{Object.assign(u,N[i]);if(Math.abs(u.va)+Math.abs(u.vb)>.002)go++;if(apply(u))ch=true})}
    if(go!==busy){busy=go;uiT=0}if(ch)X.moved();if(X.tab()&&(uiT-=dt)<=0){uiT=.2;read()}return ch}
  function read(){U.forEach((u,i)=>{const e=$('#mh'+i);if(e)e.textContent=pos(u)});const e=$('#mst');if(e)e.textContent=etat()}
  const ang=u=>Math.asin(cl((u.b-u.a)/u.D,-1,1))/rad,pos=u=>`${fr(u.y0+(u.a+u.b)/2,2)} m${u.can&&Math.abs(ang(u))>.1?', '+fr(ang(u),1)+'°':''}`,
    etat=()=>hold?'Arrêtés. Touchez Reprendre pour continuer.':busy?`${busy} en mouvement sur ${U.length}`:'Tous en place';
  const label=f=>f==='man'?'Réglage à la main':f?.startsWith('s:')?q().sc.find(s=>'s:'+s.id===f)?.n||'':FIG.find(x=>x[0]===f)?.[1]||'';
  const list=()=>[...FIG,...q().sc.map(s=>['s:'+s.id,esc(s.n)])];
  /* ---------- Page Système, Moteurs ---------- */
  const R=(k,l,min,max,v,u,s=1,id='')=>`<div class="row"><span>${l}</span><input type="range" data-my="${k}" aria-label="${esc(l)}" min="${min}" max="${max}" step="${s}" value="${v}"><output${id?` id="${id}"`:''}>${fr(v,s<1?1:0)}${u}</output></div>`;
  function html(){build();const Q=q(),H=hosts(),nf=H.filter(g=>!g.on&&!g.pub),f=src();
    if(!H.length)return`<div class="vide0"><b>Aucun pont motorisé pour l’instant</b><p>Posez un pont avec des moteurs, puis passez-les en asservi ici.</p><div class="acts"><button class="pri" data-m="pose" data-mt="structure">Installer des moteurs</button><button data-a="usa">Show à l’américaine</button></div></div>`;
    const L=H.map((g,i)=>{const j=U.findIndex(u=>u.k===g.k),u=U[j],c=CAT[g.m[0].k];return`<div class="syg"><div class="ban"><button data-mo="sel:${i}"><b>${esc(nom(g))}</b><small>${g.m.length} × ${esc(c.n)}${g.pub?', au-dessus du public':''}</small></button><button data-mo="eq:${i}" class="syb ${g.on?'on':''}" aria-pressed="${g.on}">${g.on?'Asservi':'Fixe'}</button></div>${u?`${R('h:'+j,'Hauteur',+u.lo.toFixed(2),+u.hi.toFixed(2),+(u.y0+(u.a+u.b)/2).toFixed(2),' m',.05,'mh'+j)}${u.can?R('p:'+j,u.ring?'Pente vers le public':'Pente',-MAXP,MAXP,+ang(u).toFixed(1),'°',.5):''}`:''}</div>`}).join('');
    const ponts=sec('mpo','Ponts et décors motorisés',(nf.length>1?`<div class="acts"><button data-mo="eqall" class="${U.length?'':'pri'}">Équiper tous les ponts de scène</button></div>`:'')+L+'<p class="note">Asservi remplace les moteurs en place par des modèles à vitesse variable. La hauteur réglée ici est celle du show : l’installation ne change pas.</p>');
    if(!U.length)return`<div class="sy"><div class="cols">${ponts}</div></div>`;
    const vm=Math.min(...U.map(u=>u.vm));
    return`<div class="sy"><div class="acts sytop"><button data-mo="hold" class="${hold?'alert':''}" aria-pressed="${!!hold}">${hold?'Reprendre':'Arrêt des moteurs'}</button><button data-mo="f:base">Revenir en place</button></div><p class="note" id="mst" role="status">${etat()}</p><div class="cols">
    ${sec('mfi','Mouvements',`<div class="sx">${FIG.map(([k,t])=>`<button data-mo="f:${k}" class="${f===k?'on':''}" aria-pressed="${f===k}">${t}</button>`).join('')}</div>${X.show()&&Q.sh?`<p class="note">Le show commande les moteurs : ${esc(label(f)).toLowerCase()}.</p>`:''}<p class="note">Vague, Croisé et Bascule continuent tant qu’un autre mouvement n’est pas choisi.</p>`)}
    ${sec('mre','Réglages',`${R('v','Vitesse',10,100,Q.v,' %',5)}<p class="note" id="mvv">${vit(vm)}</p>${R('a','Amplitude',10,100,Q.a,' %',5)}${R('lib','Hauteur libre',1,8,Q.lib,' m',.5)}<p class="note">Rien ne descend plus bas que cette hauteur au-dessus du sol, projecteurs compris. Le décor, les flammes et les autres ponts sont évités aussi.</p><label class="ck"><input type="checkbox" data-my="sh" ${Q.sh?'checked':''}>Les moteurs suivent le show</label>${X.S.cues.length?`<div class="acts"><button data-mo="auto">${X.S.cues.some(c=>c.mo)?'Refaire':'Créer'} les mouvements du show</button></div><p class="note">Un mouvement par partie. Chacun se change dans Show, Conduite.</p>`:''}`)}
    ${sec('mme','Positions mémorisées',`<div class="acts"><button data-mo="mem">Mémoriser la position actuelle</button></div>${Q.sc.map((s,i)=>`<div class="ban"><button data-mo="f:s:${s.id}"><b>${esc(s.n)}</b><small>${f==='s:'+s.id?'En cours':'Rappeler'}</small></button><button data-mo="del:${i}" class="syb" aria-label="Supprimer ${esc(s.n)}">Supprimer</button></div>`).join('')||'<p class="note">Réglez les hauteurs à la main, puis mémorisez : la position se rappelle ici et dans la conduite.</p>'}`)}
    ${ponts}</div><p class="warn">Charges en mouvement au-dessus de personnes : analyse de risques selon EN 17206, moteurs et commande adaptés, zone surveillée et opérateur formé. Cette vue ne valide aucune sécurité.</p></div>`}
  const vit=vm=>`Soit ${fr(vm*q().v/100,1)} m/min pour le moteur le plus lent, qui atteint ${fr(vm,0)} m/min au maximum.`;
  /* Même capacité au moins : 500 kg par défaut, 1250 kg si le crochet en porte plus */
  function equip(l,on){let n=0;for(const g of l)for(const o of g.m){if(servo(o)===on)continue;const c=CAT[o.k],h=X.hook(o.id)||0;o.k=on?(c.wll>500&&h>500*.95?'ap1250':'mv500'):h>500?'cm1000':'cm500';X.build(o);n++}ver='';if(!n)return;X.commit(on?`${n} moteurs asservis`:`${n} moteurs fixes`)}
  function cmd(s){const Q=q();if(s==='hold'){hold=hold?0:1;X.bottom();return}
    if(s.startsWith('f:')){hold=0;Q.f=s.slice(2);if(X.show()&&Q.sh){Q.sh=0;X.hint('Les moteurs ne suivent plus le show. Cochez « suivent le show » pour lui rendre la main.')}X.push('Moteurs : '+label(Q.f));X.bottom();return}
    if(s==='mem'){const p={};for(const u of U)p[u.k]=[+u.a.toFixed(3),+u.b.toFixed(3)];if(Q.sc.length>=24){X.hint('24 positions au maximum.');return}const n=Math.max(0,...Q.sc.map(s=>+/^Position (\d+)$/.exec(s.n)?.[1]||0))+1;Q.sc.push({id:uid(),n:'Position '+n,p});X.push('Position des moteurs mémorisée');X.bottom();return}
    if(s==='auto'){auto();X.push('Mouvements du show');X.bottom();X.hint('Un mouvement par partie. Lancez le show pour les voir.');return}
    if(s==='eqall'){equip(hosts().filter(g=>!g.on&&!g.pub),true);return}const[a,i]=s.split(':');
    if(a==='del'){const d=Q.sc.splice(+i,1)[0];if(d){if(Q.f==='s:'+d.id)Q.f='base';for(const c of X.S.cues)if(c.mo==='s:'+d.id)delete c.mo;X.push('Position supprimée');X.bottom()}return}
    const g=hosts()[+i];if(!g)return;if(a==='sel')X.select(g.T.map(o=>o.id));if(a==='eq')equip([g],!g.on)}
  function input(t){const k=t.dataset.my;if(!k)return 0;const Q=q(),v=t.type==='checkbox'?(t.checked?1:0):+t.value,o=t.nextElementSibling;
    if(k==='sh'){Q.sh=v;return 1}if(['v','a','lib'].includes(k)){Q[k]=v;if(k==='lib')ver='';if(o)o.textContent=fr(v,k==='lib'?1:0)+(k==='lib'?' m':' %');const e=$('#mvv');if(k==='v'&&e&&U.length)e.textContent=vit(Math.min(...U.map(u=>u.vm)));return 1}
    const[a,j]=k.split(':'),u=U[+j];if(!u)return 1;if(src()!=='man'){Q.man=Object.fromEntries(U.map(x=>[x.k,[+x.a.toFixed(3),+x.b.toFixed(3)]]));Q.f='man';if(X.show())Q.sh=0}hold=0;const p=Q.man[u.k]||[0,0],c=(p[0]+p[1])/2,s=(p[1]-p[0])/2;
    Q.man[u.k]=(a==='h'?fit(u,v-u.y0-s,v-u.y0+s):fit(u,c-Math.sin(v*rad)*u.D/2,c+Math.sin(v*rad)*u.D/2)).map(x=>+x.toFixed(3));if(a==='p'&&o)o.textContent=fr(v,1)+'°';return 1}
  function change(t){if(!t.dataset.my)return 0;X.push('Réglage des moteurs');if(!/^(v|a)$/.test(t.dataset.my))X.bottom();return 1}
  /* Un mouvement par partie du morceau : bas et intime, monte avant le temps fort, puis bouge en rythme */
  function auto(){const S=X.S,K=S.trk,c=[...S.cues].sort((a,b)=>a.t-b.t),n={},fam={};ver='';build();if(!U.length)return;c.forEach((q,i)=>{const s=K?.secs?.find(s=>Math.abs(s.t-q.t)<.02),k=s?.k||['moyen','plein','calme','montee'][i%4];if(i===c.length-1&&c.length>1&&k!=='plein'){q.mo='base';return}const f=s?s.fam:'x'+i;q.mo=fam[f]||(fam[f]=AUTO[k][(n[k]=(n[k]??-1)+1)%AUTO[k].length])})}
  return{html,cmd,equip(ids,on){equip(hosts().filter(g=>g.T.some(o=>ids.includes(o.id))),on)},input,change,step,home,clean,auto,list,label,snap(){snap=1},reset(){hold=0;mt=0;snap=1;ver='';U=[];P=[];OFF.clear()},has(){build();return U.length>0},state:()=>src(),get units(){return U},get pairs(){return P},low,high}}
