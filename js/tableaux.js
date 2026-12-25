// Show programmé : une suite de tableaux lumière nets (un ou deux groupes, deux couleurs, des noirs francs), changés sur les attaques du morceau.
import {beatAt,envAt} from './track.js';
import {CAT} from './data.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),rad=Math.PI/180,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)},sg=x=>x<0?-1:1;
/* Couleurs : fond, réponse, lumière */
const PAL={bleu:['#0818ff','#19b4ff','#eaf5ff'],bleujaune:['#0818ff','#ffe03a','#7fd8ff'],violet:['#5320ff','#a985ff','#f1ecff'],glace:['#0a4cff','#7fe9ff','#f2fdff'],rouge:['#ff0420','#ffffff','#ffffff'],magenta:['#ff1470','#2a4bff','#ffffff'],ambre:['#ff5a08','#ffc24a','#fff2d8'],vert:['#00c46a','#c9ff5a','#f1fff4']};
/* Quatre caractères de morceau : chacun a ses couleurs et ses dessins */
const STY={
 doux:{n:'doux',ch:{calme:['bleu','violet','ambre'],moyen:['violet','ambre','glace'],montee:['ambre','violet'],plein:['ambre','glace','magenta']},jeu:{calme:['trio','nappe','lateraux'],moyen:['douche','trio','lateraux','nappe'],montee:['lateraux','douche','geyser'],plein:['soleil','douche','mur','geyser']}},
 groove:{n:'groove',ch:{calme:['violet','bleu','ambre'],moyen:['magenta','bleujaune','violet'],montee:['ambre','magenta'],plein:['magenta','ambre','bleujaune','rouge']},jeu:{calme:['nappe','lateraux','trio'],moyen:['repons','geyser','douche','lateraux'],montee:['chenille','repons'],plein:['repons','croix','geyser','chenille','soleil']}},
 club:{n:'club',ch:{calme:['bleu','violet','glace'],moyen:['bleujaune','glace','magenta','bleu'],montee:['violet','ambre','bleu'],plein:['rouge','magenta','ambre','rouge','bleu']},jeu:{calme:['nappe','lateraux','trio','douche'],moyen:['repons','douche','geyser','lateraux','nappe','trio'],montee:['chenille','geyser','repons'],plein:['croix','geyser','croix','mur','repons','soleil','chenille']}},
 puissant:{n:'puissant',ch:{calme:['bleu','glace','rouge'],moyen:['ambre','glace','bleujaune'],montee:['ambre','rouge'],plein:['rouge','ambre','glace']},jeu:{calme:['lateraux','trio','nappe'],moyen:['geyser','douche','repons'],montee:['chenille','geyser'],plein:['mur','croix','soleil','geyser','croix']}}};
/* Caractère du morceau, estimé sur ses attaques, son tempo et la place des aigus */
export function caractere(K,E,on){const D=Math.max(1,K.dur),dens=on.length/D,force=on.reduce((a,o)=>a+o.s,0)/Math.max(1,on.length);let hi=0,en=0,rg=0;if(E){const n=E.sp.length/12;for(let f=0;f<n;f+=4){for(let k=8;k<12;k++)hi+=E.sp[f*12+k]/255/4;en+=E.en[f]/255}hi/=n/4;en/=n/4}
  if(K.grid&&E){let a=0,c=0;for(const o of on){const b=beatAt(K.beats,o.t),d=Math.abs(b-Math.round(b));if(o.lo>.35){c++;if(d<.14)a++}}rg=c?a/c:0}
  const k=!K.grid||dens<1.3||force<.3&&dens<2.4?'doux':K.bpm>=116&&K.bpm<=152&&rg>.42?'club':dens>3.2&&hi>.26&&en>.5?'puissant':'groove';return{k,n:STY[k].n,dens:+dens.toFixed(2),force:+force.toFixed(2),hi:+hi.toFixed(2),rg:+rg.toFixed(2)}}
/* Attaques : montées brusques du grave, du médium et de l'aigu */
export function attaques(E){const n=E.lo.length,o=[],D=new Float32Array(n);for(let f=2;f<n;f++){const g=a=>Math.max(0,a[f]-Math.min(a[f-1],a[f-2]))/255;D[f]=1.15*g(E.lo)+g(E.mi)+.7*g(E.hi)}
  const w=Math.round(E.fps*2.5);let s=0;const C=new Float64Array(n+1);for(let f=0;f<n;f++)C[f+1]=C[f]+D[f];for(let f=2;f<n-3;f++){let m=1;for(let k=-3;k<=3;k++)if(D[f+k]>D[f]||D[f+k]===D[f]&&k<0){m=0;break}const a=Math.max(0,f-w),b=Math.min(n,f+w),th=.16+1.6*(C[b]-C[a])/(b-a);if(m&&D[f]>th)o.push({t:+(f/E.fps+.012).toFixed(3),s:+Math.min(1,D[f]/1.5).toFixed(2),lo:E.lo[f]/255,hi:E.hi[f]/255})}return o}
/* Rôles des projecteurs, d'après ce qui est posé dans la salle */
export function groupes(objs,m){const Zs=objs.filter(o=>CAT[o.k].t==='light'&&!o.prm.floor&&o.parent!=='venue'&&o.p[2]<=m.frameZ+1.5).map(o=>o.p[2]),mid=Zs.length&&Math.max(...Zs)-Math.min(...Zs)>1?(Math.max(...Zs)+Math.min(...Zs))/2:Math.max(...Zs,-99)+1,G={},by=Object.fromEntries(objs.map(o=>[o.id,o])),put=(r,o)=>(G[r]=G[r]||[]).push(o);
  for(const o of objs){const c=CAT[o.k];if(c.t!=='light')continue;const mv=c.pan&&!c.tubes,par=by[o.parent],pc=par&&CAT[par.k];put(c.sh==='laser'?'laser':pc&&par.prm.tot&&(c.pan||c.tilts||c.sh==='bar')&&!['strobe','blind'].includes(c.sh)?'totem':pc&&par.prm.tot&&c.sh==='strobe'?'strobe':pc&&par.prm.tot&&c.sh==='blind'?'blinder':o.parent==='venue'||o.p[2]>m.frameZ+1.5?'salle':c.sh==='strobe'?'strobe':c.sh==='blind'?'blinder':pc?.vert?'cote':c.sh==='bar'||c.tilts?'barre':!mv?(o.p[2]>mid?'face':'lave'):o.prm.floor?'sol':pc?.ring?'cercle':o.p[2]>mid+.5?'face':c.sh==='wash'?'lave':'haut',o)}
  /* Petit kit : les projecteurs motorisés présents se partagent les rôles manquants, par paires */
  const mob=o=>CAT[o.k].pan&&!CAT[o.k].tubes,tire=(r,min)=>{const L=(G[r]||[]).filter(mob).sort((a,b)=>a.p[0]-b.p[0]);if(L.length<min)return;const n=L.length,T=n>=6?L.filter((o,i)=>Math.min(i,n-1-i)%2===0):L;G[r]=G[r].filter(o=>!T.includes(o));if(!G[r].length)delete G[r];(G.haut=G.haut||[]).push(...T)};
  if((G.haut?.length||0)<3)tire('lave',4);if((G.haut?.length||0)<3)tire('face',2);if((G.haut?.length||0)<2)tire('lave',2);
  /* Totems et ponts au-dessus du public : rang du totem et hauteur du projecteur, pour les chenillards */
  const TK=[...new Set((G.totem||[]).map(o=>o.parent))].map(i=>by[i]).sort((a,b)=>a.p[2]-b.p[2]||a.p[0]-b.p[0]),tq=o=>{const p=by[o.parent];return{k:TK.indexOf(p),K:TK.length,h:CAT[p.k].vert?Math.min(1,(o.p[1]-p.p[1])/p.prm.len):1,c:o.p[0]<p.p[0]?-1:1,up:!!o.prm.floor,x:p.p[0]<0?-1:1}};
  const M=new Map();for(const r in G){const L=G[r].sort((a,b)=>a.p[0]-b.p[0]||a.p[2]-b.p[2]),n=L.length,X=Math.max(.1,...L.map(o=>Math.abs(o.p[0]))),P=Math.ceil(n/2);L.forEach((o,i)=>M.set(o.id,{r,i,n,P,u:o.p[0]/X,p:P-1-Math.min(i,n-1-i),s:i<(n-1)/2?-1:i>(n-1)/2?1:0,mv:!!CAT[o.k].pan&&!CAT[o.k].tubes,...(r==='totem'?{q:tq(o)}:{})}))}
  M.n=Object.fromEntries(Object.entries(G).map(([r,l])=>[r,l.length]));return M}
/* Chaque tableau : pour un projecteur, présence 0 à 1, couleur (0 fond, 1 réponse, 2 lumière), angle latéral et vers le public, ouverture, gobo */
const N0=null,T={
  noir:()=>N0,
  nappe:(g,v,b)=>g.r==='lave'||g.r==='cote'?[.95,0,-g.u*28,8,34]:g.r==='blinder'||g.r==='strobe'?((Math.floor(b*2)+v)%Math.max(2,g.P)===g.p%Math.max(2,g.P)?[.75,2]:N0):g.r==='haut'&&g.n&&!g.lv?[.8,0,-g.u*20,5,22]:N0,
  douche:(g,v,b)=>g.r==='haut'?[1,v%3===2?1:2,g.u*(12+14*(v%3)),[14,24,46][v%3],15,3]:g.r==='lave'&&v%2?[.28,0,0,0,40]:N0,
  lateraux:(g,v,b)=>g.r==='haut'&&g.p>=g.P-2||g.r==='cote'?[.95,v%2?2:1,-g.s*(30+18*(v%3)+9*Math.sin(b*.8+g.p)),-12+18*(v%2),9]:g.r==='lave'?[.22,0,0,0,40]:N0,
  geyser:(g,v,b)=>g.r==='sol'?[1,v%2?1:2,g.u*[66,34,12,-30][v%4],[4,16,34,20][v%4],7]:g.r==='lave'&&v%4>1?[.4,0,-g.u*20,0,38]:g.r==='blinder'?[.16,2]:g.r==='barre'?[.7,0]:N0,
  repons:(g,v,b)=>{const A=v%2;if(g.r==='haut'||g.r==='cercle'){const k=g.p%2;return k===A?[1,k?1:2,g.s*(k?52:-16-10*(v%4>1)),k?14:22,k?13:10,k?0:2]:N0}return g.r==='lave'||g.r==='cote'?[.55,0,-g.u*26,4,38]:g.r==='sol'&&v%4===3?[.9,1,-g.u*40,10,6]:N0},
  trio:(g,v,b)=>g.r==='haut'&&(g.n<5||g.p===0||g.p===g.P-1)?[1,v%3===2?2:1,24*Math.sin(b*.35+v*1.6)+g.u*10,18,24,1]:N0,
  croix:(g,v,b)=>{const A=v%2;if(g.r==='haut'){const k=g.p%2;return k===A?[1,2,A?g.s*6:-g.s*38,16,7]:[.8,0,A?-g.s*34:g.s*48,6,9]}return g.r==='sol'?(A?[.9,2,-g.u*46,14,5]:[.65,0,g.u*50,8,5]):g.r==='lave'||g.r==='cote'?[.8,0,g.s*18,0,36]:g.r==='barre'?((Math.floor(b*4)+g.i)%3===0?[1,2]:N0):g.r==='cercle'?[.9,A?2:0,g.u*30*(A?1:-1),20,8]:g.r==='blinder'?[.2,2]:N0},
  mur:(g,v,b)=>g.r==='haut'||g.r==='cercle'?[1,v%2?0:2,g.u*(v%2?30:0),18+40*sm(b/1.6)*(v%2?.4:1),6]:g.r==='sol'?[1,v%2?2:0,0,v%2?40:6,5]:g.r==='lave'?[.5,0,0,20,30]:N0,
  soleil:(g,v,b)=>g.r==='sol'?[1,2,g.u*(20+42*(v%2)),18,6]:g.r==='haut'?[1,v%2?0:1,-g.u*(20+34*(v%2)),24,6]:g.r==='cercle'?[1,2,g.u*46,g.i%2?40:-20,7]:g.r==='lave'?[.6,0,0,0,40]:g.r==='blinder'&&b<.5?[1,2]:N0,
  chenille:(g,v,b)=>{if(g.r!=='haut'&&g.r!=='sol'&&g.r!=='cercle')return g.r==='lave'?[.3,0,0,0,38]:N0;const k=v%3===0?g.p:v%3===1?g.i:g.P-1-g.p,L=v%3===1?g.n:g.P,h=(b*4)%Math.max(3,L+1),d=h-k;return d>=0&&d<1.6?[1-d*.35,2,g.r==='sol'?g.u*30:g.u*20,24,7]:N0},
  coup:(g,v,b)=>g.r==='strobe'||g.r==='blinder'?[b<.75?1:0,2,,,,,b<.5&&g.r==='strobe'?9:0]:g.r==='haut'||g.r==='sol'?[1,2,g.u*48,34,8]:g.r==='lave'?[.7,0,0,0,40]:N0};
/* Totems : colonnes qui se répondent, se remplissent ou tournent dans la salle ; les beams du sommet montent au plafond */
const mb=(a,n)=>((a%n)+n)%n,TOT={noir:()=>N0,
  nappe:(q,v,b)=>q.up?N0:[.4,0,q.c*40,0,34],douche:(q,v,b)=>q.up?(v%2?[.8,2,0,0,4]:N0):N0,lateraux:(q,v,b)=>q.up?N0:q.c===-q.x?[.6,0,q.c*62,0,18]:N0,trio:(q,v,b)=>q.up?N0:[q.h<=mb(b/4,1)+.2?.8:0,0,q.c*50,0,22],
  geyser:(q,v,b)=>q.up?[1,v%2?1:2,q.c*4,0,3]:[.35,0,q.c*60,0,24],repons:(q,v,b)=>q.k%2===v%2?(q.up?[1,1,-q.x*30,-14,5]:[.95,1,q.c*66,0,20]):q.up?N0:[.25,0,q.c*60,0,30],
  croix:(q,v,b)=>q.up?[1,2,-q.x*(24+22*(v%2)),v%4>1?-34:16,4]:[.75,v%2,q.c*64,0,20],mur:(q,v,b)=>q.up?[1,0,0,20*Math.sin(b*.8+q.k),4]:[.8,q.h<=mb(b/2,1)+.15?2:0,q.c*58,0,18],
  soleil:(q,v,b)=>q.up?[1,2,q.c*(18+30*(v%2)),0,4]:[.9,Math.round(q.h*4+b*2)%2,q.c*70,0,16],chenille:(q,v,b)=>{const d=mb(b*2-q.k,Math.max(4,q.K));return d<1.7?[1-d*.35,2,q.up?0:q.c*62,0,q.up?4:20]:N0},coup:(q,v,b)=>[1,2,q.up?q.c*24:q.c*66,0,q.up?5:26]},
  LAS={croix:1,mur:1,soleil:1,coup:1,geyser:.7,chenille:.8};
const BESOIN={douche:'haut',lateraux:'haut',geyser:'sol',repons:'haut',trio:'haut',croix:'haut',mur:'haut',soleil:'sol',chenille:'haut'},LED={noir:0,nappe:.25,douche:.12,lateraux:.18,geyser:.3,repons:.35,trio:.15,croix:.8,mur:.9,soleil:1,chenille:.4,coup:1};
/* Conduite : la liste des changements, une fois pour toutes */
export function conduite(K,E,Mx){const B=K.beats,bp=60/(K.bpm||120),on=E?attaques(E):B.map((t,i)=>({t,s:i%4?.5:.9})),ev=[],C0=caractere(K,E,on),S=STY[C0.k];let sd=(K.seed||7)%2147483646+1;const R=()=>(sd=sd*16807%2147483647)/2147483647,pk=a=>a[Math.floor(R()*a.length)];
  const tB=b=>{const i=Math.floor(b),u=b-i,a=B[cl(i,0,B.length-1)],z=B[i+1]??a+bp;return i>=B.length?B.at(-1)+(b-B.length+1)*bp:a+(z-a)*u},near=(t,w)=>{let m=null;for(let l=0,h=on.length,k;l<h;){k=l+h>>1;if(on[k].t<t-w)l=k+1;else h=k;if(l>=h){for(;l<on.length&&on[l].t<=t+w;l++)if(!m||on[l].s-Math.abs(on[l].t-t)/w*.35>m.s-Math.abs(m.t-t)/w*.35)m=on[l]}}return m},
    has=t=>!BESOIN[t]||(Mx.n[BESOIN[t]]||0)>=2,fam={},add=(t,tab,pal,v,k)=>{const l=ev.at(-1);/* jamais plus de trois changements par seconde */if(l&&t-l.t<.3){if(tab===l.tab)return;if(t-l.t<.15)ev.pop()}ev.push({t:+t.toFixed(3),tab,pal,v,k})};let lastP='';
  K.secs.forEach((s,i)=>{const b0=s.b,b1=K.secs[i+1]?.b??B.length,F=fam[s.fam]||(fam[s.fam]=(()=>{let p=pk(S.ch[s.k].filter(x=>x!==lastP));return{p,p2:pk(S.ch[s.k].filter(x=>x!==p)),j:S.jeu[s.k].filter(has).sort(()=>R()-.5)}})());lastP=F.p;const J=F.j.length?F.j:['nappe'];
    const dens=on.filter(o=>o.t>=s.t&&o.t<(K.secs[i+1]?.t??K.dur)).length/Math.max(1,b1-b0),doux=C0.k==='doux'?s.k!=='plein'||C0.force<.6:s.k==='calme'&&dens/bp<1.1,rate=Math.max(.05,dens/bp),lg=s.k==='plein'?8:doux?8:4;let j=Math.floor(R()*J.length),b=i?b0:0,ph=0;
    if(s.drop&&C0.k!=='doux')add(near(tB(b0),.12)?.t??tB(b0),'coup',F.p,0,s.k),b+=1;
    while(b<b1-.01){/* une phrase de 8 temps garde le même dessin ; ses variantes tombent sur les attaques */
      const tab=J[j%J.length],pal=Math.floor(ph*lg/24)%2?F.p2:F.p,end=Math.min(b1,b0+(Math.floor((b-b0+.01)/lg)+1)*lg),left=()=>b1-b;let v=Math.floor(R()*2)*2;
      while(b<end-.01){const vise=cl((doux?2.6:1.35)/rate*(s.k==='plein'?.8:1)*(s.k==='montee'&&!doux?(left()>8?1.4:left()>4?.7:.4):1),doux?1.6:.4,doux?7:2.6);let st=[.5,1,2,4,8,16].reduce((a,x)=>Math.abs(Math.log(x*bp/vise))<Math.abs(Math.log(a*bp/vise))?x:a,1);st=Math.min(st,end-b);const t=tB(b),o=near(t,Math.min(.13,bp*.3));add(o&&o.s>.2?o.t:t,tab,pal,v++,doux?'calme':s.k==='calme'?'moyen':s.k);
        /* contretemps fort : un changement de plus */
        if(st>=1&&!doux&&st*bp>.42&&R()<.8){const h=near(tB(b+st/2),bp*.18);if(h&&h.s>.38)add(h.t,tab,pal,v++,s.k==='calme'?'moyen':s.k)}b+=st}
      ph++;j++;
      if(!doux&&s.k!=='montee'&&ph%(lg===4?3:2)===0&&b<b1-1)add(tB(b-.5),'noir',pal,0,s.k);
      if(s.k==='plein'&&C0.k!=='doux'&&ph%2===0&&b<b1-4&&(Mx.n.strobe||Mx.n.blinder)){add(near(tB(b),.12)?.t??tB(b),'coup',pal,0,s.k);b+=1}}
    if(K.secs[i+1]?.drop)add(tB(b1-1),'noir',F.p,0,s.k)});
  /* Silences du morceau : la lumière s'éteint, puis repart avec le son */
  if(E){let a=-1;const n=E.en.length,out=[];for(let f=0;f<=n;f++){const q=f<n&&E.en[f]<9&&E.mi[f]<12&&E.lo[f]<12;if(q&&a<0)a=f;if(!q&&a>=0){if((f-a)/E.fps>.28)out.push([a/E.fps+.02,f/E.fps]);a=-1}}for(const[x,y]of out){const c=ev.filter(e=>e.t<=y+.05).at(-1);for(let i=ev.length;i--;)if(ev[i].t>x&&ev[i].t<y)ev.splice(i,1);ev.push({t:x,tab:'noir',pal:c?.pal||'bleu',v:0,k:'calme'});if(c&&y<K.dur-.3)ev.push({...c,t:y,tab:c.tab==='noir'?'nappe':c.tab})}}
  ev.sort((a,b)=>a.t-b.t);const fin=near(B.filter(t=>t<K.dur-1).at(-1)||0,.2);if(fin)for(let i=ev.length;i--;)if(ev[i].t>fin.t+.6)ev.splice(i,1);
  return{ev,on,n:ev.length,c:C0}}
/* Lecture : état d'un projecteur à l'instant t */
export function lecteur(K,E,M,C){let i=0,oi=0,t=0,B=0,cur=null,pv=null,H=0,en=.6,bc=0,bpv=0;const re=(K.re??70)/100;
  /* L'air garde toujours la couleur du fond, sauf dans les noirs */
  const val=(e,g,b)=>{if(g.r==='totem')return(r=>r&&r[0]>0?r:null)(TOT[e.tab](g.q,e.v,b));if(g.r==='laser'){const k=e.k==='calme'?0:LAS[e.tab];return k&&(e.v+g.p)%2===0?[k,1,g.u*24+18*Math.sin(b*.9+g.i),30+10*Math.sin(b*.6+g.p*2),1]:null}const f=T[e.tab],r=f(g,e.v,b);if(e.tab!=='noir'&&g.r==='lave'&&(!r||r[0]<.5))return[e.k==='plein'?.6:.5,0,-g.u*24,4,40];return r&&r[0]>0?r:null};
  return{C,get cur(){return cur},get led(){return cur?LED[cur.tab]*(cur.tab==='noir'?1:.55+.45*H):.2},get pal(){return PAL[cur?.pal||'bleu']},
    at(x){t=x;const L=C.ev;if(i>=L.length||L[i]?.t>t)i=0;while(i+1<L.length&&L[i+1].t<=t)i++;cur=L[i]?.t<=t+.02?L[i]:null;pv=L[i-1];B=beatAt(K.beats,t);bc=cur?B-beatAt(K.beats,cur.t):0;bpv=pv?B-beatAt(K.beats,pv.t):0;const O=C.on;if(oi>=O.length||O[oi]?.t>t)oi=0;while(oi+1<O.length&&O[oi+1].t<=t)oi++;H=0;for(let k=Math.max(0,oi-3);k<=oi&&k<O.length;k++)if(O[k].t<=t)H=Math.max(H,Math.min(1,.45+O[k].s)*Math.exp(-(t-O[k].t)*4.2));en=E?envAt(E,'en',t):.6},
    put(o,q){const g=M.get(o.id);if(!g||!cur){q.dim=0;q.fx='';return}g.lv=(M.n.lave||0)+(M.n.cote||0);q.fx='';q.col2='';q.prism=0;q.st=0;
      if(g.r==='salle'||g.r==='face'&&!T[cur.tab](g,0,0)){q.dim=cur.tab==='noir'||g.r==='salle'?0:(cur.k==='calme'?16:9)*(q.dim>0?1:0);return}
      const dt=t-cur.t,soft=cur.k==='calme'&&cur.tab!=='noir',a=val(cur,g,bc),p=pv&&val(pv,g,bpv),mvT=soft?1.1:.24,k=sm(dt/mvT),pal=PAL[cur.pal],up=soft?sm(dt/.7):1,dn=cl(1-dt/(soft?.8:.09),0,1),c=CAT[o.k];
      const fl=1-re*(cur.k==='calme'?.35:cur.k==='plein'?.5:.6),lvl=(fl+(1-fl)*H)*(cur.k==='calme'?.6+.4*en:1);
      const bd=E?g.r==='sol'||g.r==='lave'?envAt(E,'lo',t):g.r==='blinder'||g.r==='barre'||g.r==='cercle'?envAt(E,'hi',t):0:0,A=a?a[0]*up*Math.max(lvl,fl+(1-fl)*bd):0,Z=p?p[0]*dn*(a?0:1):0,s=A>=Z?a||p:p;q.dim=100*Math.max(A,Z);if(!s)return;
      q.col=c.col||(A>=Z?pal:PAL[pv.pal])[s[1]];if(a?.[6])q.st=a[6];if(c.gobo||s[5])q.gobo=c.gobo?s[5]||0:0;if(s[4]&&c.zoom)q.zoom=s[4];
      if(g.mv&&s[2]!=null){const w=a&&p&&p[2]!=null?[p[2]+(a[2]-p[2])*k,p[3]+(a[3]-p[3])*k]:[s[2]+(a&&!p?(1-k)*g.u*8:0),s[3]],X=Math.tan(cl(w[0],-78,78)*rad),Zz=Math.tan(cl(w[1],-70,70)*rad),n=Math.hypot(X,1,Zz),th=Math.acos(1/n)/rad;let pan=Math.atan2(-X,-Zz)/rad-(o.r[1]||0),ti=th;pan=((pan+180)%360+360)%360-180;if(Math.abs(pan)>90){pan-=180*sg(pan);ti=-th}q.pan=pan;q.tilt=ti}}}}
