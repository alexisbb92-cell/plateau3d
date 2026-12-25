// Scène modulable : éléments en bois à plat au repos, relevables un par un. Découpe lue sur le plan de la visite virtuelle (2 × 1 m).
import * as T from 'three';
/* Cellules : polygones convexes [x,z], coupés par le nez arrondi */
/* Auditorium : 5 rangs en arc, coupés en 7 parts. Centre, rayons et angles relevés sur les panoramas de la visite virtuelle */
const FAN={zc:-3.1,R:[4.98,5.86,6.73,7.6,8.45,15],a0:11.25,n:7,st:22.5},hp=(P,f)=>{const Q=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],u=f(a),v=f(b);if(u>=0)Q.push(a);if(u>=0!==v>=0){const t=u/(u-v);Q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return Q};
function fan(m){const kx=m.stageW/18,kz=m.backZ/-12.5,C=[],N=10,box=(P,e)=>[p=>9-e-p[0],p=>p[0]+9-e,p=>p[1]+12.5-e].reduce((Q,f)=>Q.length?hp(Q,f):Q,P),sc=P=>P.map(([x,z])=>[x*kx,z*kz]),pt=(R,a)=>[R*Math.cos(a),FAN.zc-R*Math.sin(a)];
  for(let r=0;r<5;r++)for(let s=0;s<FAN.n;s++){const mk=e=>{const r0=FAN.R[r]+e,r1=FAN.R[r+1]-e,a=R=>[...Array(N+1).keys()].map(i=>{const A=(FAN.a0+s*FAN.st)*Math.PI/180+e/R,B=(FAN.a0+(s+1)*FAN.st)*Math.PI/180-e/R;return pt(R,A+(B-A)*i/N)}),I=a(r0),O=a(r1),Q=[];for(let i=0;i<N;i++){const q=box([I[i],O[i],O[i+1],I[i+1]],e);if(q.length>2)Q.push(sc(q))}return{P:sc(box([...O,...I.reverse()],e)),Q}},f=mk(0),t=mk(.014);
    let w=0,cx=0,cz=0;for(const q of f.Q){let a=0;q.forEach((p,k)=>{const b=q[(k+1)%q.length];a+=p[0]*b[1]-b[0]*p[1]});a=Math.abs(a);w+=a;cx+=a*q.reduce((x,p)=>x+p[0],0)/q.length;cz+=a*q.reduce((x,p)=>x+p[1],0)/q.length}if(w<.05)continue;const P=f.P;
    C.push({k:r+':'+s,r,s,P,Q:f.Q,I:t.P,T:t.Q,cx:cx/w,cz:cz/w,x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),z0:Math.min(...P.map(p=>p[1])),z1:Math.max(...P.map(p=>p[1]))})}
  return C}
export function cells(m){if(m.grid===2)return fan(m);const kx=m.stageW/34.7,kz=m.backZ/-40,R=m.apronR,odd=n=>{const a=[];for(let x=-n;x<=n;x+=2)a.push(x);return a},
  X=(o)=>[...o.map(x=>-x).reverse(),...odd(11),...o],BK=X([12.5,14.35,16.85]),FR=X([12.5,13.5,15.5,17.5,20]),AV=X([13,15,18.65]),C=[];
  for(let r=0;r<40;r++){const z0=r-40,z1=z0+1,av=z0>=-10,E=z0<-25?BK:av?AV:FR;for(let i=0;i<E.length-1;i++){let P=[[E[i],z0],[E[i+1],z0],[E[i+1],z1],[E[i],z1]];
    if(av){const lim=z=>z<-7.5?17.35:17.35+(z+7.5)*(1.3/1.77),in1=p=>lim(p[1])-Math.abs(p[0]),in2=p=>R-Math.hypot(p[0],p[1]+R);for(const f of[in2,in1]){const Q=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],fa=f(a),fb=f(b);if(fa>=0)Q.push(a);if(fa>=0!==fb>=0){let l=0,h=1;for(let n=0;n<24;n++){const u=(l+h)/2,v=f([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);(v>=0)===(fa>=0)?l=u:h=u}Q.push([a[0]+(b[0]-a[0])*l,a[1]+(b[1]-a[1])*l])}});P=Q;if(P.length<3)break}
      if(P.length<3)continue}
    let s=0;P.forEach((a,k)=>{const b=P[(k+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]});if(Math.abs(s)/2<.01)continue;P=P.map(([x,z])=>[x*kx,z*kz]);const cx=P.reduce((t,p)=>t+p[0],0)/P.length,cz=P.reduce((t,p)=>t+p[1],0)/P.length;
    C.push({k:r+':'+i,r,P,av,cx,cz,x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),z0:Math.min(...P.map(p=>p[1])),z1:Math.max(...P.map(p=>p[1]))})}}
  return C}
const ZN1=[['tout','Toute la scène',()=>1],['av','Avant-scène',c=>c.av],['centre','Centre',c=>!c.av&&c.r>=15&&Math.abs(c.cx)<12.4],['fond','Lointain',c=>c.r<15&&Math.abs(c.cx)<12.4],['jar','Jardin',c=>!c.av&&c.cx<-12.4],['cour','Cour',c=>!c.av&&c.cx>12.4]];
const PS1=[['plat','Tout à plat',()=>0],['un','Scène à 1 m',()=>1],['grad','En gradins',c=>c.av||Math.abs(c.cx)>12.4?0:Math.min(2,Math.max(0,Math.floor((30-c.r)/4)*.3))],['fosse','Fosse à −3 m',c=>c.av?-3:null]];
export const ZN=m=>m.grid===2?[['tout','Tous les rangs',()=>1],...[1,2,3,4,5].map(i=>['r'+i,'Rang '+i,c=>c.r===i-1]),['jar','Jardin',c=>c.s>4],['mid','Centre',c=>c.s>1&&c.s<5],['cour','Cour',c=>c.s<2]]:ZN1;
export const PS=m=>m.grid===2?[['plat','Tout à plat',()=>0],['gr2','Gradins d’orchestre',c=>.2*(c.r+1)],['gr4','Gradins hauts, 2 m',c=>.4*(c.r+1)]]:PS1;
/* Blocs d'éléments relevés qui se touchent : largeur et bord arrière */
export function blocs(C,map){const L=C.filter(c=>(map?.[c.k]||0)>.01),seen=new Set(),out=[];for(const c of L){if(seen.has(c))continue;const g=[c];seen.add(c);for(let i=0;i<g.length;i++)for(const d of L)if(!seen.has(d)&&d.x0<g[i].x1+.05&&d.x1>g[i].x0-.05&&d.z0<g[i].z1+.05&&d.z1>g[i].z0-.05){seen.add(d);g.push(d)}out.push({x0:Math.min(...g.map(c=>c.x0)),x1:Math.max(...g.map(c=>c.x1)),z0:Math.min(...g.map(c=>c.z0))})}return out}
const conv=(P,x,z)=>{let s=0;for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length],v=(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(v)<1e-3)continue;if(s&&Math.sign(v)!==s)return false;s=Math.sign(v)}return true};
export const inCell=(c,x,z)=>!(x<c.x0-1e-3||x>c.x1+1e-3||z<c.z0-1e-3||z>c.z1+1e-3)&&(c.Q?c.Q.some(q=>conv(q,x,z)):conv(c.P,x,z));
export const loH=c=>c.av?-3:0;
const DP=-3.1;
/* Un seul maillage : dessus et côtés de chaque élément, hauteurs réécrites au mouvement */
export function buildGrid(m,mt){const C=cells(m),P=[],N=[],tri=[],top=[],own=[],g=.007,tone=[];
  C.forEach((c,i)=>{const q=c.I||c.P.map(([x,z])=>[x+Math.sign(c.cx-x)*g,z+Math.sign(c.cz-z)*g]),n=q.length,lo=c.av?DP:-.03;let s=0;q.forEach((p,k)=>{const b=q[(k+1)%n];s+=p[0]*b[1]-b[0]*p[1]});const w=s>0?1:-1;
    const v=(p,t,nx,ny,nz)=>{P.push(p[0],t?0:lo,p[1]);N.push(nx,ny,nz);top.push(t);own.push(i)};
    for(const t of c.T||[q]){const a=t[0];let z=0;t.forEach((p,k)=>{const b=t[(k+1)%t.length];z+=p[0]*b[1]-b[0]*p[1]});for(let k=1;k<t.length-1;k++){const b=t[k],d=t[k+1];for(const p of z>0?[a,d,b]:[a,b,d])v(p,1,0,1,0);tri.push(i)}}
    for(let k=0;k<n;k++){const b=q[k],d=q[(k+1)%n],l=Math.hypot(d[0]-b[0],d[1]-b[1])||1,nx=(d[1]-b[1])/l*w,nz=-(d[0]-b[0])/l*w,F=w>0?[[b,0],[b,1],[d,1],[b,0],[d,1],[d,0]]:[[b,0],[d,1],[b,1],[b,0],[d,0],[d,1]];for(const[p,t]of F)v(p,t,nx,0,nz);tri.push(i,i)}
    tone.push(m.grid===2?1:.86+.28*((Math.sin(i*91.7)*43758.5)%1+1)%1)});
  const e=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(P,3),col=new T.Float32BufferAttribute(new Float32Array(P.length).fill(1),3);e.setAttribute('position',pos);e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setAttribute('color',col);e.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));
  const nrm=N;mt.vertexColors=true;const mesh=new T.Mesh(e,mt),H=new Float32Array(C.length),A=new Float32Array(C.length),B=new Float32Array(C.length);let t=1;
  const write=()=>{for(let i=0;i<own.length;i++)if(top[i])pos.array[i*3+1]=H[own[i]]+(m.grid===2?.012:0);pos.needsUpdate=true;e.computeBoundingSphere();e.boundingBox=null};
  const inP=inCell;
  const G={mesh,cells:C,H,at:(x,z)=>C.findIndex(c=>inP(c,x,z)),cellOf:f=>tri[f],
    set(map,anim){let ch=false;for(let i=0;i<C.length;i++){A[i]=H[i];B[i]=map?.[C[i].k]||0;if(Math.abs(A[i]-B[i])>1e-4)ch=true}if(anim&&ch){t=0;return true}t=1;H.set(B);write();return ch},
    step(dt){if(t>=1)return-1;t=Math.min(1,t+dt/1.1);const k=t*t*(3-2*t);for(let i=0;i<C.length;i++)H[i]=A[i]+(B[i]-A[i])*k;write();return k},
    paint(sel){for(let i=0;i<own.length;i++){const s=sel?.has(C[own[i]].k),k=tone[own[i]]*(top[i]&&nrm[i*3+1]>.5?1:m.grid===2?.34:.16);if(s)col.setXYZ(i,5,2.4,.7);else col.setXYZ(i,k,k,k)}col.needsUpdate=true}};
  if(m.grid===2){const U=[];for(const c of C)for(const q of c.Q)for(let k=1;k<q.length-1;k++)for(const p of[q[0],q[k],q[k+1]])U.push(p[0],.005,p[1]);const u=new T.BufferGeometry();u.setAttribute('position',new T.Float32BufferAttribute(U,3));G.under=new T.Mesh(u,new T.MeshBasicMaterial({color:'#2a1d10',side:T.DoubleSide,clippingPlanes:mt.clippingPlanes}))}
  G.paint();write();return G}
/* Groupes d'éléments voisins à la même hauteur, pour les plans */
export function groups(C,map){const h=c=>map?.[c.k]||0,seen=new Set(),out=[];for(const c of C){if(!h(c)||seen.has(c))continue;const g=[c];seen.add(c);for(let i=0;i<g.length;i++)for(const d of C)if(!seen.has(d)&&Math.abs(h(d)-h(c))<.005&&d.x0<g[i].x1+.05&&d.x1>g[i].x0-.05&&d.z0<g[i].z1+.05&&d.z1>g[i].z0-.05){seen.add(d);g.push(d)}out.push({h:h(c),g})}return out}
