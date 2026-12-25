// Relevé et contrôle des salles : cotes de référence, mesure du modèle construit, recalage sur des mesures réelles.
// Méthode « plan fidèle » : la valeur écrite dans la fiche est comparée à ce qui est réellement mesuré dans la 3D ; un écart est affiché, jamais masqué.
import * as T from 'three';
import {ceilAt} from './venue3d.js';
const J=x=>JSON.parse(JSON.stringify(x)),r2=v=>Math.round(v*100)/100;
export const ORIG={place:'Mesurée sur place',plan:'Lue sur un plan',salle:'Donnée par la salle',essai:'Hypothèse de travail'};
const main=m=>m.tiers.find(t=>t.base==null&&t.rise>.05)||m.tiers[0],same=(m,n,f)=>[...(m.tiers||[]),...(m.tiers2||[])].filter(t=>t.name===n).forEach(f);
// Cotes que l'on peut recaler. fld : champ de la fiche technique associé.
export function params(v){const m=v.m,hs=m.kind==='horseshoe',bx=m.kind==='box',g=main(m),P=[],A=(k,l,fld,get,set,a,b)=>P.push({k,l,fld,get,set,a,b});
  if(m.bowl){A('stageW','Largeur de scène','ouverture',m=>m.stageW,(m,x)=>{m.stageW=m.frameW=x},6,90);A('depth','Profondeur de scène','profondeur',m=>-m.backZ,(m,x)=>m.backZ=-x,4,45);if(m.grid!==1)A('lift','Hauteur de scène','hScene',m=>m.lift,(m,x)=>m.lift=x,.05,4);A('gridH','Hauteur sous structure de scène','hGril',m=>m.gridH,(m,x)=>{m.gridH=m.frameH=x;m.gridTop=x+1.5},5,45);A('ceilH',m.bowl.roof==='hex'?'Plafond, depuis la scène':m.open?'Toiture des tribunes, depuis la scène':'Toit, depuis la scène','hPlafond',m=>m.ceilH,(m,x)=>m.ceilH=x,8,60);return P}
  A('stageW',bx?'Largeur de la salle, mur à mur':'Largeur du plateau, mur à mur','murs',m=>m.stageW,(m,x)=>{if(bx)m.frameW=m.hallW=x;m.stageW=x},4,60);
  if(m.frameZ){A('frameW','Ouverture du cadre','ouverture',m=>m.frameW,(m,x)=>m.frameW=x,3,40);A('frameH','Hauteur du cadre','ouverture',m=>m.frameH,(m,x)=>m.frameH=x,2.5,25)}
  A('depth',m.frameZ?'Profondeur derrière le cadre':'Profondeur de scène','profondeur',m=>m.frameZ-m.backZ,(m,x)=>m.backZ=m.frameZ-x,2,45);
  if(!bx)A('lift','Hauteur du plateau sur la salle','hScene',m=>m.lift,(m,x)=>m.lift=x,.1,3);
  A('gridH','Hauteur sous gril','hGril',m=>m.gridH,(m,x)=>{const d=(m.gridTop||m.gridH+1.5)-m.gridH;m.gridH=x;m.gridTop=x+d;if(bx)m.ceilH=x+d;if(!m.frameZ)m.frameH=x},3,40);
  if(!bx)A('ceilH','Plafond de salle, depuis le plateau','hPlafond',m=>m.ceilH,(m,x)=>m.ceilH=x,3,45);
  if(!bx&&!hs)A('hallW','Largeur de la salle','',m=>m.hallW,(m,x)=>m.hallW=x,5,90);
  if(!hs)A('hallBack','Nez de scène au mur du fond','gradin',m=>m.hallBack,(m,x)=>m.hallBack=x,5,110);
  A('g0','Nez de scène au premier rang'+(g.name==='Gradin'?'':', '+g.name.toLowerCase()),'gradin',m=>main(m).d0,(m,x)=>same(m,g.name,t=>t.d0=x),.3,40);
  A('gd','Profondeur, '+g.name.toLowerCase(),'gradin',m=>main(m).depth,(m,x)=>same(m,g.name,t=>t.depth=x),1,80);
  A('gr','Nombre de rangs, '+g.name.toLowerCase(),'gradin',m=>main(m).rows,(m,x)=>same(m,g.name,t=>t.rows=Math.round(x)),1,80);
  A('gh','Élévation par rang, '+g.name.toLowerCase(),'gradin',m=>main(m).rise,(m,x)=>same(m,g.name,t=>t.rise=x),0,.9);
  m.balc.forEach((b,i)=>A('b'+i,'Plancher '+(b.name==='Balcon'?'du balcon':'de la '+b.name.toLowerCase())+', depuis le plateau','balcons',m=>m.balc[i].y,(m,x)=>m.balc[i].y=x,-1,25));
  m.tiers.filter(t=>t.base!=null).forEach((t,i)=>A('t'+i,t.name+', plancher du premier rang','balcons',m=>m.tiers.find(q=>q.name===t.name).y0,(m,x)=>{same(m,t.name,q=>{const e=q.y0-q.base;q.y0=x;q.base=x-e});if(m.side)m.side.y[i]=x},.5,30));
  return P}
export const cleanRel=(v,rel)=>{const o={},P=params(v);for(const p of P){const r=rel?.[p.k];if(r&&Number.isFinite(+r.v)&&+r.v>=p.a&&+r.v<=p.b){o[p.k]={v:+r.v,o:ORIG[r.o]?r.o:'essai'};if(/^\d{4}-\d\d-\d\d$/.test(r.d||''))o[p.k].d=r.d;if(typeof r.ph==='string'&&r.ph.length<6e4&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(r.ph)){o[p.k].ph=r.ph;if(/^\w{3,20}$/.test(r.pid||''))o[p.k].pid=r.pid}}}return o};
// Salle effective : la fiche d'origine reste intacte, les mesures s'appliquent par-dessus.
export function effective(v,rel){const R=cleanRel(v,rel);if(!Object.keys(R).length)return v;const m=J(v.m);for(const p of params(v))if(R[p.k])p.set(m,R[p.k].v);return{...v,m,rel:R}}
export function problems(v){const m=v.m,e=[],g=main(m);
  if(m.frameW>m.stageW+.001)e.push('Le cadre est plus large que le plateau.');if(m.frameZ&&m.frameH>m.gridH)e.push('Le cadre est plus haut que le gril.');
  if(m.ceilH<m.frameH+.3&&m.frameZ)e.push('Le plafond de salle est plus bas que le cadre de scène.');
  if(m.bowl){if(m.gridH>m.ceilH&&!m.open)e.push('La structure de scène dépasse le toit.');return e}for(const t of m.tiers){const z=t.d0+t.depth,y=(t.y0??-m.lift)+t.rise*t.rows;if(z>m.hallBack+.05)e.push(`${t.name} : dépasse le mur du fond de ${r2(z-m.hallBack).toFixed(2).replace('.',',')} m.`);const h=ceilAt(m,Math.min(z,m.hallBack))-y;if(h<2)e.push(`${t.name} : il ne reste que ${r2(h).toFixed(2).replace('.',',')} m entre le dernier rang et le plafond.`);if(t.depth/t.rows<.6)e.push(`${t.name} : ${r2(t.depth/t.rows*100).toFixed(0)} cm entre deux rangs, trop serré pour s’asseoir.`)}
  m.balc.forEach((b,i)=>{const n=m.balc[i+1]?.y??m.ceilH;if(n-b.y<2)e.push(`${b.name} : moins de 2 m sous le niveau du dessus.`)});return e}
/* ---------- Mesure de la 3D construite ---------- */
const boxOf=(grp,f)=>{const b=new T.Box3();grp?.children.forEach(o=>{if(o.isMesh&&!o.isInstancedMesh&&(!f||f(o)))b.expandByObject(o)});return b.isEmpty()?null:b};
export function measure(W,v){const m=v.m,G=W.grp,M={};W.G.updateMatrixWorld(true);const st=boxOf(G.Plateau),sol=boxOf(G['Sol de salle']),ca=G.Cadre?.children[0],rc=new T.Raycaster();
  if(st){M.stageW=st.max.x-st.min.x;M.lift=m.lift?st.max.y-(sol?sol.min.y:-m.lift):0;const fz=m.frameZ||0;M.depth=fz-st.min.z;M.nose=st.max.z-st.min.z;M.apron=st.max.z-fz;if(W.grid&&m.grid===1)M.stageW=2*Math.max(...W.grid.cells.filter(c=>c.z1<-7.9*m.backZ/-40&&c.av).map(c=>c.x1))}
  if(ca&&m.frameZ){const hit=(d)=>{rc.set(new T.Vector3(0,Math.min(2,m.frameH/2),m.frameZ+.15),new T.Vector3(...d));const s=ca.material.side;ca.material.side=T.DoubleSide;const h=rc.intersectObject(ca,false)[0];ca.material.side=s;return h?.distance};const a=hit([1,0,0]),b=hit([-1,0,0]),u=hit([0,1,0]);if(a&&b)M.frameW=a+b;if(u)M.frameH=u+Math.min(2,m.frameH/2)}
  M.gridH=G.Gril?.children.find(o=>o.isInstancedMesh||o.isLineSegments)?.position.y;const gr=boxOf(G.Gradins),g=main(m);if(gr){M.gW=gr.max.x-gr.min.x;}
  const mu=boxOf(G['Murs de salle']);if(mu)M.back=mu.max.z;M.seats=W.seats.reduce((s,q)=>s+(q.k||1),0);if(m.bowl){M.stands=W.seats.reduce((s,q)=>s+(q.st||q.zone===m.tiers[0].name||q.zone===(m.tiers2||m.tiers)[0].name?0:q.k||1),0);const pf=boxOf(G.Plafond);if(pf)M.roofF=Math.round((m.ceilH+m.lift)*100)/100}{const z=[...new Set(W.seats.filter(s=>s.zone===g.name&&Math.abs(s.x)<1).map(s=>r2(s.z)))].sort((a,b)=>a-b);if(z.length>1)M.gD=(z[z.length-1]-z[0])*g.rows/(g.rows-1)}M.zone={};W.seats.forEach(s=>M.zone[s.zone]=(M.zone[s.zone]||0)+(s.k||1));
  M.lat=m.catwalks.find(c=>c.side);M.sc=m.catwalks.find(c=>c.stage);M.cat=m.catwalks.filter(c=>!c.side&&!c.stage).map(c=>c.z);return M}
// Compare la fiche officielle (v.off : [libellé, clé de mesure, valeur, clé de recalage]) à la 3D.
export function control(W,v,cfg){const M=measure(W,v),m=v.m,R=v.rel||{},get=k=>k.startsWith('zone:')?M.zone[k.slice(5)]:k==='total'?M.back-m.backZ:k==='latF'?M.lat&&M.lat.y+.39+m.lift:k==='latU'?M.lat&&M.lat.y:k==='scU'?M.sc?.under:k==='scI'?M.sc?.inner:k==='cat0'||k==='cat1'?M.cat[+k[3]]:M[k];
  return(v.off||[]).filter(o=>!cfg||!/^(zone:|seats|gW|gD)/.test(o[1])).map(([l,k,w,rk,o={}])=>{const x=get(k),u=/^(zone:|seats|stands)/.test(k)?'places':'m',lo=Array.isArray(w)?w[0]:w,hi=Array.isArray(w)?w[1]:w,rel=rk&&R[rk],tol=u==='m'?.02:0,d=x==null?null:x<lo?x-lo:x>hi?x-hi:0;return{l,k,w,x,u,d,n:o.n||'',st:rel?'rel':x==null?'non':Math.abs(d)<=tol?'ok':'ecart',rel}})}
// Liste complète des cotes du modèle avec leur origine
export function cotes(v,V0){const R=v.rel||{};const off=new Set((V0.off||[]).map(o=>o[3]).filter(Boolean));return params(V0).map(p=>({...p,v:p.get(v.m),v0:p.get(V0.m),r:R[p.k],s:R[p.k]?'rel':off.has(p.k)?'off':'est'}))}
/* ---------- Traits de cote dans la 3D ---------- */
export const CC={off:'#8fce9f',est:'#e3bd66',rel:'#6aa9f4'};
export function lines3(v,V0,f){const m=v.m,S=Object.fromEntries(cotes(v,V0).map(c=>[c.k,c.s])),L=[],A=(k,a,b,t)=>L.push({a,b,s:S[k]||'est',t}),fy=-m.lift,e=.06,hw=m.stageW/2,g=main(m),gy=fy+g.rise*g.rows;
  A('stageW',[-hw,e,m.backZ+.4],[hw,e,m.backZ+.4],'Plateau '+f(m.stageW));A('depth',[hw*.55,e,m.frameZ],[hw*.55,e,m.backZ],'Profondeur '+f(m.frameZ-m.backZ));A('gridH',[-hw*.8,0,m.backZ+1],[-hw*.8,m.gridH,m.backZ+1],'Sous gril '+f(m.gridH));
  if(m.frameZ){const z=m.frameZ+.4;A('frameW',[-m.frameW/2,.35,z],[m.frameW/2,.35,z],'Cadre '+f(m.frameW));A('frameH',[m.frameW/2-.25,0,z],[m.frameW/2-.25,m.frameH,z],'Hauteur du cadre '+f(m.frameH))}
  if(m.bowl){A('ceilH',[m.stageW/2+4,-m.lift,3],[m.stageW/2+4,m.ceilH,3],'Toiture '+f(m.ceilH+m.lift)+' du sol');return L}
  if(m.lift)A('lift',[m.frameW*.3,fy,.25],[m.frameW*.3,0,.25],'Plateau +'+f(m.lift));
  if(m.kind==='frontal'){A('hallW',[-m.hallW/2,Math.max(gy,0)+2.6,m.hallBack-1],[m.hallW/2,Math.max(gy,0)+2.6,m.hallBack-1],'Salle '+f(m.hallW))}
  if(m.kind!=='horseshoe')A('hallBack',[-m.hallW/2+.8,.6,0],[-m.hallW/2+.8,.6,m.hallBack],'Nez au fond '+f(m.hallBack));
  if(m.kind!=='box'){const z=m.kind==='horseshoe'?m.zc:4;A('ceilH',[m.kind==='horseshoe'?2:m.hallW*.32,0,z],[m.kind==='horseshoe'?2:m.hallW*.32,ceilAt(m,z),z],m.funnel?'Voûte ici '+f(ceilAt(m,z)):'Plafond '+f(m.ceilH))}
  A('gd',[0,fy+.25,g.d0],[0,gy+.25,g.d0+g.depth],g.name+' '+f(g.depth)+' au sol');return L}
/* ---------- Plan DXF en traits ---------- */
export function parseDXF(txt){const t=txt.split(/\r\n|\r|\n/),C=[];for(let i=0;i+1<t.length;i+=2)C.push([parseInt(t[i]),t[i+1].trim()]);let unit=0,sec='',blk=null;const B={},E=[];let i=0;
  const take=()=>{const o={t:C[i][1],c:[]};i++;while(i<C.length&&C[i][0]!==0)o.c.push(C[i++]);return o};
  while(i<C.length){if(C[i][0]!==0){if(C[i][0]===9&&C[i][1]==='$INSUNITS'){unit=+C[i+1]?.[1]||0}i++;continue}const o=take(),g=n=>o.c.find(c=>c[0]===n)?.[1];
    if(o.t==='SECTION'){sec=g(2);for(let k=0;k<o.c.length;k++)if(o.c[k][0]===9&&o.c[k][1]==='$INSUNITS')unit=+o.c[k+1]?.[1]||0;continue}if(o.t==='ENDSEC'){sec='';continue}
    if(sec==='BLOCKS'){if(o.t==='BLOCK'){blk=B[g(2)]={x:+g(10)||0,y:+g(20)||0,e:[]};continue}if(o.t==='ENDBLK'){blk=null;continue}if(blk)blk.e.push(o)}else if(sec==='ENTITIES')E.push(o)}
  const seg=[],arc=(x,y,r,a,b,n)=>{const p=[];n=n||Math.max(6,Math.ceil(Math.abs(b-a)/.17));for(let k=0;k<=n;k++){const q=a+(b-a)*k/n;p.push([x+r*Math.cos(q),y+r*Math.sin(q)])}return p};
  const walk=(L,f,d)=>{const put=p=>{for(let k=1;k<p.length&&seg.length<400000;k++)seg.push(f(p[k-1]),f(p[k]))},poly=(v,cl)=>{const n=v.length;for(let k=0;k<(cl?n:n-1);k++){const a=v[k],b=v[(k+1)%n],q=a[2]||0;if(!q){put([a,b]);continue}const th=4*Math.atan(q),dx=b[0]-a[0],dy=b[1]-a[1],c=Math.hypot(dx,dy);if(!c)continue;const r=c/2/Math.sin(th/2),h=r*Math.cos(th/2),cx=(a[0]+b[0])/2-dy/c*h,cy=(a[1]+b[1])/2+dx/c*h,a0=Math.atan2(a[1]-cy,a[0]-cx);put(arc(cx,cy,Math.abs(r),a0,a0+th))}};
    for(let k=0;k<L.length;k++){const o=L[k],g=n=>+(o.c.find(c=>c[0]===n)?.[1]??0),R=Math.PI/180;if(g(67)===1)continue;
      if(o.t==='LINE')put([[g(10),g(20)],[g(11),g(21)]]);else if(o.t==='CIRCLE')put(arc(g(10),g(20),g(40),0,2*Math.PI,32));else if(o.t==='ARC'){let a=g(50)*R,b=g(51)*R;if(b<=a)b+=2*Math.PI;put(arc(g(10),g(20),g(40),a,b))}
      else if(o.t==='LWPOLYLINE'){const v=[];for(const[n,x]of o.c){if(n===10)v.push([+x,0,0]);else if(n===20&&v.length)v[v.length-1][1]=+x;else if(n===42&&v.length)v[v.length-1][2]=+x}poly(v,g(70)&1)}
      else if(o.t==='POLYLINE'){const v=[];while(L[k+1]?.t==='VERTEX'){const q=L[++k],h=n=>+(q.c.find(c=>c[0]===n)?.[1]??0);v.push([h(10),h(20),h(42)])}poly(v,g(70)&1)}
      else if(o.t==='ELLIPSE'){const x=g(11),y=g(21),q=g(40),a=g(41),b=g(42)||2*Math.PI,p=[];for(let s=0;s<=40;s++){const u=a+(b-a)*s/40;p.push([g(10)+x*Math.cos(u)-y*q*Math.sin(u),g(20)+y*Math.cos(u)+x*q*Math.sin(u)])}put(p)}
      else if(o.t==='SPLINE'){const p=[],q=[];for(const[n,x]of o.c){if(n===11)p.push([+x,0]);else if(n===21&&p.length)p[p.length-1][1]=+x;else if(n===10)q.push([+x,0]);else if(n===20&&q.length)q[q.length-1][1]=+x}put(p.length>1?p:q)}
      else if(o.t==='INSERT'&&d<6){const b=B[o.c.find(c=>c[0]===2)?.[1]];if(!b)continue;const sx=g(41)||1,sy=g(42)||1,a=g(50)*R,ca=Math.cos(a),sa=Math.sin(a),X=g(10),Y=g(20);walk(b.e,p=>{const x=(p[0]-b.x)*sx,y=(p[1]-b.y)*sy;return f([X+x*ca-y*sa,Y+x*sa+y*ca])},d+1)}}};
  walk(E,p=>p,0);if(seg.length<2)throw Error('vide');let a=[1e18,1e18,-1e18,-1e18];for(const p of seg)a=[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])];
  const w=Math.max(a[2]-a[0],a[3]-a[1]),known={1:.0254,2:.3048,4:.001,5:.01,6:1,14:.1}[unit],k=known||(w>2000?.001:w>300?.01:1);return{seg,box:a,k,known:!!known,w:(a[2]-a[0])*k,h:(a[3]-a[1])*k,cx:(a[0]+a[2])/2*k,cy:(a[1]+a[3])/2*k}}
export function dxfGroup(txt){const d=parseDXF(txt),P=new Float32Array(d.seg.length*3);d.seg.forEach((p,i)=>{P[3*i]=p[0]*d.k-d.cx;P[3*i+2]=-(p[1]*d.k-d.cy)});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:'#6aa9f4'}));l.raycast=()=>{};const G=new T.Group();G.add(l);G.userData.dxf={w:d.w,h:d.h,cx:d.cx,cy:d.cy,known:d.known};return G}
/* ---------- Export GLB ---------- */
export async function toGLB(W,items,name){const{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');const S=new T.Scene();S.name=name;const cache=new Map(),mt=m=>{if(Array.isArray(m))return m.map(mt);if(!cache.has(m)){const c=new T.MeshStandardMaterial({name:m.name,color:m.color||'#888',map:m.map||null,roughness:m.roughness??.8,metalness:m.metalness??0,side:m.side===T.DoubleSide?T.DoubleSide:T.FrontSide});if(m.isMeshBasicMaterial){c.emissive=new T.Color(m.color);c.emissiveIntensity=.6}if(m.side===T.BackSide)c.side=T.DoubleSide;cache.set(m,c)}return cache.get(m)};
  const I=new T.Matrix4(),X=new T.Matrix4(),walk=(o,G,vis)=>{if(vis&&!o.visible)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
    if(o.isMesh&&m&&m.visible!==false&&!m.isShaderMaterial&&m.blending!==T.AdditiveBlending&&!(m.transparent&&m.opacity<.2)){if(o.isInstancedMesh){const h=new T.Group();h.name=G.name+' (série)';for(let i=0;i<o.count;i++){o.getMatrixAt(i,I);if(!I.elements[5])continue;X.multiplyMatrices(o.matrixWorld,I);const q=new T.Mesh(o.geometry,mt(o.material));X.decompose(q.position,q.quaternion,q.scale);h.add(q)}G.add(h)}else{const q=new T.Mesh(o.geometry,mt(o.material));q.name=o.name;o.matrixWorld.decompose(q.position,q.quaternion,q.scale);G.add(q)}}
    for(const c of o.children)walk(c,G,vis)};
  W.G.updateMatrixWorld(true);items.updateMatrixWorld(true);for(const k in W.grp){const G=new T.Group();G.name=k;W.grp[k].children.forEach(c=>walk(c,G,0));if(G.children.length)S.add(G)}
  for(const g of items.children){if(!g.visible)continue;const G=new T.Group();G.name=g.userData.nom||'Équipement';walk(g,G,1);if(G.children.length)S.add(G)}
  return new GLTFExporter().parseAsync(S,{binary:true,onlyVisible:false,maxTextureSize:512})}
