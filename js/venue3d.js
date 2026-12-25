import * as T from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {dress,PAL,TX} from './look.js';
import {buildBowl,BPAL} from './bowl.js';
import {wrap} from './matieres.js';
import {buildGrid} from './stage.js';
/* Matières par salle : [matière, teinte, taille du motif en m, relief, fil couché] */
const MX={sartrouville:{wall:['platre','#2c2e2d',2.6,.7],floor:['moquette','#3d322d',1.1,.6],riser:['sol','#55443a',2.4]},cq104:{wall:['platre','#222123',2.6,.7],floor:['beton','#7c7266',4],riser:['sol','#5c4736',2.4]},athenee:{wall:['bois','#a06c26',2],floor:['moquette','#7a1b20',1.1,.6],riser:['moquette','#661a20',1.1,.6]},pleyel:{wall:['platre','#222326',2.8,.7],floor:['parquet','#94593a',3.4],riser:['parquet','#80492f',3.4]}},DX={wall:['bois','#7a5a44',2.4],floor:['moquette','#3a3433',1.1,.6],riser:['sol','#4c423e',2.4]};
// Construit une salle à partir de ses paramètres. y = 0 au niveau du plateau, z = 0 au nez de scène, z positif vers le public, x positif vers la cour.
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
const planks=()=>canvas(512,512,(g,w,h)=>{g.fillStyle='#2a2623';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,235,210':'0,0,0'},${.03+Math.random()*.06})`;g.fillRect(0,i*64,w,64);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,i*64,w,1.5)}
  g.strokeStyle='rgba(0,0,0,.8)';g.lineWidth=3;g.strokeRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(200,190,175,${Math.random()*.09})`;g.lineWidth=1;g.beginPath();const y=Math.random()*h,x=Math.random()*w;g.moveTo(x,y);g.lineTo(x+Math.random()*160,y+Math.random()*6-3);g.stroke()}noise(g,w,h,2500,.05)});
const slats=(a,b)=>canvas(256,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=b;g.fillRect(i*32,0,3,h);g.fillStyle=`rgba(255,255,255,${.015+.03*Math.random()})`;g.fillRect(i*32+3,0,29,h)}noise(g,w,h,900,.05)});
// Salle en entonnoir : demi-largeur et hauteur de voûte selon la distance à la scène
const ease=u=>1-(1-Math.min(1,Math.max(0,u)))**2;
export const halfW=(m,z)=>m.funnel?m.funnel.w0+(m.hallW/2-m.funnel.w0)*ease(z/18):m.hallW/2;
export const ceilAt=(m,z)=>m.funnel?m.funnel.h0+(m.ceilH-m.funnel.h0)*ease((z+1.2)/26):m.ceilH;
export function buildVenue(v,cfg,clip){
  const m=v.m,G=new T.Group(),grp={},solids=[],mats=[];
  const g=n=>grp[n]||(G.add(grp[n]=new T.Group()),grp[n].name=n,grp[n]);
  const mat=(o)=>{const x=new T.MeshStandardMaterial({roughness:.85,metalness:0,envMapIntensity:o.metalness>.3?.8:.12,...o,clippingPlanes:clip});mats.push(x);return x};
  const it=m.kind==='horseshoe',pal=PAL[v.id]||BPAL[v.id]||{},glow=[];
  const tx=(t,a,b)=>{t=t.clone();t.repeat.set(a,b);t.needsUpdate=true;return t},SL=pal.wall?pal.wall():slats(it?'#7d2630':'#7a5a44',it?'#571720':'#3d2b20'),PL=planks();
  const M={wall:mat({map:SL,side:T.BackSide}),wallF:mat({color:pal.frame?pal.frame:it?'#c9b48c':'#3a3330',side:T.DoubleSide}),house:mat({color:'#232326',side:T.BackSide}),ceil:mat({color:pal.ceil?pal.ceil:it?'#cfc2a6':'#2b2725',side:T.FrontSide}),floor:mat({color:pal.floor||'#2f2b2a'}),riser:mat({color:pal.riser||'#3b3432'}),black:mat({color:'#1a1a1c',roughness:1}),metal:mat({color:'#3d4146',metalness:.6,roughness:.5}),stage:mat({map:PL,roughness:.6}),gold:mat({color:'#b8934e',metalness:.55,roughness:.4}),cream:mat({color:'#d8cbb0'})};
  const mx={...DX,...MX[v.id]};if(!m.bowl||!BPAL[v.id]){wrap(M.wall,...mx.wall);wrap(M.floor,...mx.floor);wrap(M.riser,...mx.riser)}wrap(M.stage,'scene',pal.wood?'#dcb784':'#34302d',2.6,.6);if(pal.wood)wrap(M.stage,'parquet','#dcb27a',3,.4);wrap(M.house,'platre','#26262a',2.6,.5);
  const add=(gn,geo,mt,x=0,y=0,z=0,sol)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.receiveShadow=true;g(gn).add(o);if(sol)solids.push(o);return o};
  const uvM=(geo)=>{const p=geo.attributes.position,u=geo.attributes.uv,n=geo.attributes.normal;for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));u.setXY(i,(nx>.7?p.getZ(i):p.getX(i))/2.5,(ny>.7?p.getZ(i):p.getY(i))/2.5)}return geo};
  const fy=-m.lift,sideSeats=[];
  // Plateau
  const nose=x=>m.apronR?-(m.apronR-Math.sqrt(Math.max(0,m.apronR**2-x*x))):0;
  const hw=m.frameZ?Math.min(m.stageW/2,m.frameW/2+(it?1:.8)):m.stageW/2;
  let grid=null;if(m.grid===2){grid=buildGrid(m,wrap(mat({roughness:.5}),'parquet','#dcb27a',3,.4));grid.mesh.receiveShadow=true;g('Éléments de scène').add(grid.under,grid.mesh);solids.push(grid.mesh)}
  if(m.grid===1){grid=buildGrid(m,wrap(mat({roughness:.62}),'scene','#46392e',2.6,.7));grid.mesh.receiveShadow=true;g('Plateau').add(grid.mesh);solids.push(grid.mesh)}
  else{const s=new T.Shape();s.moveTo(-m.stageW/2,-m.backZ);s.lineTo(m.stageW/2,-m.backZ);s.lineTo(m.stageW/2,-m.frameZ||.01);s.lineTo(hw,-m.frameZ||.01);for(let i=0;i<=24;i++){const x=hw-2*hw*i/24;s.lineTo(x,-Math.max(m.frameZ||-9,nose(x)))}s.lineTo(-hw,-m.frameZ||.01);s.lineTo(-m.stageW/2,-m.frameZ||.01);
   const e=new T.ExtrudeGeometry(s,{depth:Math.max(.06,m.lift),bevelEnabled:false});e.rotateX(-Math.PI/2);e.translate(0,-Math.max(.06,m.lift),0);
   const p=e.attributes.position,u=e.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/m.trap||p.getX(i),p.getZ(i)/(m.trap||1));
   const o=add('Plateau',e,[M.stage,M.black],0,0,0,1);if(!m.lift)o.position.y=.01}
  /* Nez de scène : cornière métallique qui suit l'arrondi */
  if(m.lift>.2){const P=[];for(let i=0;i<=40;i++){const x=hw-2*hw*i/40;P.push(new T.Vector3(x,.004,Math.max(m.frameZ||-9,nose(x))+.004))}const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),60,.013,6),M.metal);g('Plateau').add(t)}
  // Cage de scène
  const top=m.gridTop||m.gridH+1.5,fz=m.frameZ||0,cz=(fz+m.backZ)/2,sd=fz-m.backZ;
  if(m.kind!=='box'&&!m.bowl){const hb=new T.BoxGeometry(m.stageW,top,sd),ix=[...hb.index.array];ix.splice(24,6);hb.setIndex(ix);hb.clearGroups();add('Murs de scène',hb,M.house,0,top/2,cz,1);
    // mur du cadre
    const H=m.ceilH-fy,W=Math.max(2*halfW(m,fz),m.stageW),s=new T.Shape();s.moveTo(-W/2,fy);s.lineTo(W/2,fy);s.lineTo(W/2,ceilAt(m,fz));s.lineTo(-W/2,ceilAt(m,fz));
    const h=new T.Path();const a=m.frameW/2;h.moveTo(-a,0);h.lineTo(-a,m.frameH);h.lineTo(a,m.frameH);h.lineTo(a,0);s.holes.push(h);
    const e=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});add('Cadre',e,it?M.cream:M.wallF,0,0,fz,1);
    if(it&&!pal.wall){for(const sx of[-1,1])add('Cadre',new T.BoxGeometry(.35,m.frameH+.35,.2),M.gold,sx*(a+.17),(m.frameH+.35)/2,fz+.38);add('Cadre',new T.BoxGeometry(m.frameW+.7,.35,.2),M.gold,0,m.frameH+.17,fz+.38)}
  }
  if(m.rear)add('Murs de scène',new T.BoxGeometry(m.rear.w,m.rear.h,m.rear.d),M.house,0,m.rear.h/2,m.backZ-m.rear.d/2);
  // Gril
  {const a=m.stageW/2,z0=m.backZ,z1=fz-.2,big=m.stageW>30,B=[],st=big?2.4:1.2,nx=Math.max(2,Math.round(m.stageW/st)),nz=Math.max(2,Math.round((z1-z0)/st)),up=Math.max(.3,(m.gridTop||m.gridH+1.5)-m.gridH);
   /* Gril en profilés d'acier : pannes, solives et suspentes. Trame de repère, à confirmer sur le plan d'accroche */
   for(let i=0;i<=nx;i++)B.push([-a+m.stageW*i/nx,.09,(z0+z1)/2,.045,.1,z1-z0]);for(let i=0;i<=nz;i++)B.push([0,0,z0+(z1-z0)*i/nz,m.stageW,.08,.05]);for(let i=0;i<=nx;i+=big?4:3)for(let k=0;k<=nz;k+=big?4:3)B.push([-a+m.stageW*i/nx,.14+up/2,z0+(z1-z0)*k/nz,.022,up,.022]);
   const o=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat({color:'#4a4e54',metalness:.55,roughness:.5}),B.length),D=new T.Object3D();B.forEach((p,i)=>{D.position.set(p[0],p[1],p[2]);D.scale.set(p[3],p[4],p[5]);D.updateMatrix();o.setMatrixAt(i,D.matrix)});o.position.y=m.gridH;o.frustumCulled=false;g('Gril').add(o)}
  if(m.bowl){const b=buildBowl({m,add,g,mat,M,fy,cfg,pal,solids,clip,glow});return{grid,glow,lamp:pal.lamp||'#ffe2c0',lampI:pal.I||1,G,grp,solids,seats:b.seats,im:b.im,env:{planes:[{n:0,at:-m.hallW/2},{n:0,at:m.hallW/2},{n:2,at:m.hallBack},...(m.open?[]:[{n:1,at:m.ceilH}])]},mats,fy,seatM:b.sm}}
  // Salle
  if(it){const n=48,z0=fz+.3,R=m.R,pts=[];pts.push([-R,z0]);for(let i=0;i<=n;i++){const t=Math.PI-Math.PI*i/n;pts.push([R*Math.cos(t),m.zc+R*Math.sin(t)])}pts.push([R,z0]);
    const P=[],U=[],I=[];let d=0;pts.forEach((p,i)=>{if(i)d+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);P.push(p[0],fy,p[1],p[0],m.ceilH,p[1]);U.push(d/2.5,0,d/2.5,(m.ceilH-fy)/2.5);if(i){const k=2*i;I.push(k-2,k,k-1,k-1,k,k+1)}});
    const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(P,3));w.setAttribute('uv',new T.Float32BufferAttribute(U,2));w.setIndex(I);w.computeVertexNormals();M.wall.side=T.FrontSide;
    // normales vers l'intérieur
    const c=new T.Vector3().fromBufferAttribute(w.attributes.normal,40);if(c.z>0){M.wall.side=T.BackSide}
    add('Murs de salle',w,M.wall,0,0,0,1);
    const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const f=new T.ShapeGeometry(s,40);f.rotateX(Math.PI/2);if(pal.wall){const h=new T.Path();h.absarc(0,m.zc,5.3,0,Math.PI*2,true);s.holes.push(h)}const cg=new T.ShapeGeometry(s,48);cg.rotateX(Math.PI/2);
    const fl=add('Sol de salle',f,M.floor,0,fy,0,1);fl.material=wrap(mat({roughness:.92,side:T.DoubleSide}),...mx.floor);add('Plafond',cg,M.ceil,0,m.ceilH,0,1);
    if(!pal.wall){const ro=new T.Mesh(new T.TorusGeometry(2.6,.12,8,64),M.gold);ro.rotation.x=Math.PI/2;ro.position.set(0,m.ceilH-.08,m.zc);g('Plafond').add(ro)}}
  else if(m.funnel){const z0=fz+.3,z1=m.hallBack,N=36,strip=(f,mt,gn)=>{const P=[],U=[],I=[];let d=0;for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N,[a,b]=f(z);if(i)d+=(z1-z0)/N;P.push(...a,...b);U.push(d/2.5,0,d/2.5,Math.hypot(a[0]-b[0],a[1]-b[1])/2.5);if(i){const k=2*i;I.push(k-2,k,k-1,k-1,k,k+1)}}
      const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(U,2));e.setIndex(I);e.computeVertexNormals();return add(gn,e,mt,0,0,0,1)};
    const inR=wrap(mat({side:T.FrontSide}),...mx.wall),inL=wrap(mat({side:T.BackSide}),...mx.wall);for(const s of[-1,1])strip(z=>[[s*halfW(m,z),fy,z],[s*halfW(m,z),ceilAt(m,z),z]],s>0?inR:inL,'Murs de salle');
    strip(z=>[[-halfW(m,z),ceilAt(m,z),z],[halfW(m,z),ceilAt(m,z),z]],mat({color:pal.ceil,side:T.BackSide}),'Plafond');strip(z=>[[-halfW(m,z),fy,z],[halfW(m,z),fy,z]],wrap(mat({roughness:.5,side:T.FrontSide}),...mx.floor),'Sol de salle');
    const bw=new T.PlaneGeometry(m.hallW,m.ceilH-fy);add('Murs de salle',bw,wrap(mat({}),...mx.wall),0,(m.ceilH+fy)/2,z1,1).rotation.y=Math.PI;
    const q=m.side;if(q)for(const s of[-1,1])for(const y of q.y){const p=(z,o)=>[s*(halfW(m,z)-o),z],sh=new T.Shape();for(let i=0;i<=20;i++){const v=p(q.z0+(q.z1-q.z0)*i/20,0);i?sh.lineTo(...v):sh.moveTo(...v)}for(let i=20;i>=0;i--)sh.lineTo(...p(q.z0+(q.z1-q.z0)*i/20,q.w));const e=new T.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});e.rotateX(Math.PI/2);add('Balcons',e,M.riser,0,y,0,1);
      const c=new T.CatmullRomCurve3([...Array(12).keys()].map(i=>{const v=p(q.z0+(q.z1-q.z0)*i/11,q.w);return new T.Vector3(v[0],0,v[1])}));for(const h of[.35,.7,1]){const t=new T.Mesh(new T.TubeGeometry(c,40,.025,6),M.metal);t.position.y=y+h;g('Balcons').add(t)}
      sideSeats.push(...[...Array(q.n).keys()].map(i=>{const z=q.z0+(q.z1-q.z0)*(i+.5)/q.n;return{x:s*(halfW(m,z)-.55),y,z,ry:s*.6,zone:'Balcons latéraux'}}))}}
  else{const z0=m.kind==='box'?m.backZ:fz+.3,z1=m.hallBack,H=m.ceilH-fy,D=z1-z0,W=m.hallW,b=(w,h,ry,x,y,z,mt,rx,gn)=>{const e=new T.PlaneGeometry(w,h);const u=e.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/2.5,u.getY(i)*h/2.5);const o=add(gn||'Murs de salle',e,mt,x,y,z,1);o.rotation.set(rx||0,ry,0);return o};
    M.wall.side=T.FrontSide;const wm=M.wall;b(D,H,Math.PI/2,-W/2,fy+H/2,(z0+z1)/2,wm);b(D,H,-Math.PI/2,W/2,fy+H/2,(z0+z1)/2,wm);b(W,H,Math.PI,0,fy+H/2,z1,wm);if(m.kind==='box')b(W,H,0,0,fy+H/2,z0,wm);
    b(W,D,0,0,m.ceilH,(z0+z1)/2,M.ceil,Math.PI/2,'Plafond');b(W,D,0,0,fy,(z0+z1)/2,M.floor,-Math.PI/2,'Sol de salle');
    if(m.kind==='frontal'&&!pal.wall)for(let i=0;i<5;i++){const z=2.4+i*3.6;if(z<z1-1){const o=add('Plafond',new T.BoxGeometry(W*.86,.12,2.6),mat({map:SL,roughness:.7}),0,m.ceilH-.5-.12*i,z);o.rotation.x=-.12}}}
  /* Plinthes : le mur rencontre le sol avec une vraie épaisseur */
  if(m.kind!=='horseshoe'&&!m.funnel){const z0=m.kind==='box'?m.backZ:fz+.3,z1=m.hallBack,pl=mat({color:'#141416',roughness:.55});for(const s of[-1,1])add('Murs de salle',new T.BoxGeometry(.03,.14,z1-z0),pl,s*(m.hallW/2-.015),fy+.07,(z0+z1)/2);add('Murs de salle',new T.BoxGeometry(m.hallW,.14,.03),pl,0,fy+.07,z1-.015)}
  // Passerelles
  for(const c of m.catwalks){const rail=(x,y,z,w,d)=>{add('Passerelles',new T.BoxGeometry(w,.08,d),M.metal,x,y+.35,z,1);const along=w>d;for(const s of[-1,1]){for(const h of[.75,1.35])add('Passerelles',new T.BoxGeometry(along?w:.05,.05,along?.05:d),M.metal,x+(along?0:s*w/2),y+h,z+(along?s*d/2:0));}
      add('Passerelles',new T.CylinderGeometry(.03,.03,along?w:d,8),M.metal,x,y,z+(along?-d/2-.1:0)).rotation.set(along?0:Math.PI/2,0,along?Math.PI/2:0)};
    if(c.stage){const w=(m.stageW-c.inner)/2,z0=m.backZ+.3,z1=fz-.6,h=c.top-c.under;for(const s of[-1,1]){const x=s*(c.inner/2+w/2);add('Passerelles',new T.BoxGeometry(w,h,z1-z0),M.metal,x,c.under+h/2,(z0+z1)/2,1);for(const k of[.5,1])add('Passerelles',new T.BoxGeometry(.05,.05,z1-z0),M.metal,s*c.inner/2,c.top+k,(z0+z1)/2)}continue}
    if(c.side){const z0=m.kind==='box'?m.backZ:.3,z1=m.hallBack-.2;for(const s of[-1,1])rail(s*(m.hallW/2-.5),c.y,(z0+z1)/2,.9,z1-z0)}else rail(0,c.y,c.z,m.hallW-2,.9)}
  if(m.rail){const o=add('Passerelles',new T.CylinderGeometry(.04,.04,m.hallW-4,8),M.metal,0,m.rail.y,m.rail.z);o.rotation.z=Math.PI/2}
  // Gradins et sièges
  const seats=[],tiers=cfg&&m.tiers2?m.tiers2:m.tiers;
  for(const t of tiers){const bs=t.base??fy,gn=t.base!=null?'Balcons':'Gradins',ps=t.depth/t.rows,rows=[];let tot=0;for(let i=0;i<t.rows;i++){const d=t.d0+ps*(i+.5);let w=t.w;if(t.round){const dz=d-m.zc;w=Math.min(t.w,dz>0?2*Math.sqrt(Math.max(1,t.round**2-dz*dz)):t.w)}rows.push({d,w,y:(t.y0??fy)+t.rise*(i+1)});tot+=w}
    let left=t.seats;rows.forEach((r,i)=>{const n=i===rows.length-1?left:Math.round(t.seats*r.w/tot);left-=n;const R=t.R,ais=(t.aisles||0)*1.1,W=r.w-ais,sp=W/n;
      if(R){const RR=R+r.d,a0=Math.asin(t.w/2/(R+t.d0+t.depth)),ro=RR+ps/2,ri=RR-ps/2;const s=new T.Shape();for(let k=0;k<=32;k++){const a=-a0*1.0+2*a0*k/32;const X=ro*Math.sin(a),Z=ro*Math.cos(a);k?s.lineTo(X,Z):s.moveTo(X,Z)}for(let k=32;k>=0;k--){const a=-a0+2*a0*k/32;s.lineTo(ri*Math.sin(a),ri*Math.cos(a))}
          const e=new T.ExtrudeGeometry(s,{depth:Math.max(.02,r.y-bs),bevelEnabled:false});e.rotateX(Math.PI/2);add(gn,e,t.base!=null&&!pal.wall?M.cream:M.riser,0,r.y,-R,1);if(t.base!=null&&!i){const q=new T.CylinderGeometry(ri,ri,1.15,48,1,true,-a0,2*a0);if(!pal.wall)add('Balcons',q,mat({color:'#d8cbb0',side:T.DoubleSide}),0,t.y0+.1,-R)}
          const al=a0*RR*2-ais,ss=al/n;for(let k=0;k<n;k++){let s0=-al/2+ss*(k+.5);if(ais)s0+=(s0<-al/6?-1:s0>al/6?1:0)*1.1;const a=s0/RR;seats.push({x:RR*Math.sin(a),y:r.y,z:RR*Math.cos(a)-R,ry:a,zone:t.name})}}
      else{if(t.rise>.1){add('Gradins',new T.BoxGeometry(m.hallW-t.w<1.4?m.hallW-.02:t.w,r.y-fy,ps),M.riser,0,(r.y+fy)/2,r.d,1)}
        for(let k=0;k<n;k++){let x=-W/2+sp*(k+.5);if(ais)x+=(x<-W/6?-1:x>W/6?1:0)*1.1;seats.push({x,y:t.rise?r.y-(t.rise>.1?0:t.rise):fy,z:r.d,ry:0,zone:t.name,st:t.stand})}}});sols(t,rows,ps,bs,gn)}
  /* Sols de circulation : chaque rang rejoint les murs latéraux, un palier relie le dernier rang au mur du fond */
  function sols(t,rows,ps,bs,gn){const R=t.R,zb=m.hallBack-.015,hw=z=>halfW(m,z)-.012,end=t.d0+t.depth,yE=rows.at(-1).y,suite=tiers.some(k=>k!==t&&(k.base==null)===(t.base==null)&&k.d0>=end-.6&&Math.abs((k.y0??fy)-yE)<2.5),plaque=(P,y,h)=>{const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const e=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});e.rotateX(Math.PI/2);add(gn,e,M.riser,0,y,-(R||0),1)};
    if(R&&m.kind!=='horseshoe'){const a0=Math.asin(t.w/2/(R+end)),bord=r=>{let a=a0;while(a<1.3){const z=r*Math.cos(a)-R;if(r*Math.sin(a)>=hw(z)||z<fz+.4)break;a+=.002}return a},arc=(r,a,b,n)=>[...Array(n+1).keys()].map(i=>{const q=a+(b-a)*i/n,z=r*Math.cos(q);return[Math.min(r*Math.sin(q),hw(z-R)),Math.min(z,zb+R)]});
      rows.forEach((r,i)=>{if(r.y-(t.y0??fy)<.01)return;const ro=R+r.d+ps/2,ri=R+r.d-ps/2,A=bord(ro),B=bord(ri);if(Math.max(A,B)-a0<.003)return;const P=[...arc(ro,a0-.001,A,8),...arc(ri,a0-.001,B,8).reverse()];for(const s of[1,-1])plaque(P.map(p=>[p[0]*s,p[1]]),r.y-.003,Math.max(.03,r.y-.003-bs));
        if(t.base!=null&&!i)for(const s of[0,1]){const q=new T.CylinderGeometry(ri,ri,1.15,6,1,true,s?a0:-B,B-a0);add(gn,q,mat({color:pal.riser||'#3b3432',side:T.DoubleSide}),0,t.y0+.1,-R)}});
      const ro=R+end;if(!suite&&end<zb-.04&&yE-fy>.1){const A=bord(ro),P=arc(ro-.01,-A,A,40).map((p,i)=>i<20?[Math.max(ro*Math.sin(-A+2*A*i/40),-hw(p[1]-R)),p[1]]:p),z1=P.at(-1)[1];plaque([...P,[hw(zb),zb+R],[-hw(zb),zb+R]],yE-.003,t.base!=null?.3:Math.max(.05,yE-bs))}}
    else if(!R&&t.rise>.1&&!suite&&end<zb-.04)plaque([[-m.hallW/2+.01,end-.01],[m.hallW/2-.01,end-.01],[m.hallW/2-.01,zb],[-m.hallW/2+.01,zb]],yE-.003,yE-fy);
    else if(!R&&t.rise>0&&t.rise<=.1){/* parterre en pente douce : le sol suit les fauteuils */const P=[],I=[],n=60,lx=z=>m.kind==='horseshoe'?(z<m.zc?m.R:Math.sqrt(Math.max(0,m.R*m.R-(z-m.zc)**2))):m.hallW/2,zF=m.kind==='horseshoe'?Math.min(zb,m.zc+m.R):zb;for(let i=0;i<=n;i++){const z=t.d0+(zF-t.d0)*i/n,y=fy+.004+t.rise*Math.max(0,Math.min(t.rows-1,(z-t.d0)/ps-.5)),x=lx(z);P.push(-x,y,z,x,y,z);if(i){const k=i*2;I.push(k-2,k,k-1,k-1,k,k+1)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((p,i)=>i%3?[]:[P[i],P[i+2]]),2));q.setIndex(I);q.computeVertexNormals();const o=add('Gradins',q,wrap(mat({roughness:.92,side:T.DoubleSide}),...mx.floor),0,0,0,1);o.receiveShadow=true}}
  seats.push(...sideSeats);
  for(const b of m.balc){const R=m.R-.02,z0=fz+2.6,s=new T.Shape(),n=40,U=(r)=>{const p=[[-r,z0]];for(let i=0;i<=n;i++){const t=Math.PI-Math.PI*i/n;p.push([r*Math.cos(t),m.zc+r*Math.sin(t)])}p.push([r,z0]);return p};
    const o=U(R),i=U(b.rin);o.forEach((p,k)=>k?s.lineTo(...p):s.moveTo(...p));i.reverse().forEach(p=>s.lineTo(...p));
    const e=new T.ExtrudeGeometry(s,{depth:.28,bevelEnabled:false});e.rotateX(Math.PI/2);add('Balcons',e,M.cream,0,b.y,0,1);
    const path=i.map(p=>new T.Vector3(p[0],0,p[1])),P=[],I=[];path.forEach((p,k)=>{P.push(p.x,b.y-.45,p.z,p.x*.985,b.y+.75,p.z);if(k){const q=2*k;I.push(q-2,q,q-1,q-1,q,q+1)}});const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(P,3));pg.setIndex(I);pg.computeVertexNormals();if(!pal.wall)add('Balcons',pg,mat({color:'#d9ccb1',side:T.DoubleSide}),0,0,0);
    const cv=new T.CatmullRomCurve3(path);if(!pal.wall)for(const[yy,rr]of[[.78,.06],[-.45,.05],[.2,.025]]){const tb=new T.Mesh(new T.TubeGeometry(cv,80,rr,6),M.gold);tb.position.y=b.y+yy;g('Balcons').add(tb)}
    let left=b.seats,lens=[];for(let k=0;k<b.rows;k++){const r=b.rin+.55+k*.78;lens.push([r,Math.PI*r+2*(m.zc-z0)])}const TT=lens.reduce((a,l)=>a+l[1],0);
    lens.forEach(([r,l],k)=>{const N=k===b.rows-1?left:Math.round(b.seats*l/TT);left-=N;const st=m.zc-z0;for(let q=0;q<N;q++){const u=l*(q+.5)/N;let x,z,ry;if(u<st){x=-r;z=z0+u;ry=-Math.PI/2}else if(u<st+Math.PI*r){const a=Math.PI-(u-st)/r;x=r*Math.cos(a);z=m.zc+r*Math.sin(a);ry=Math.PI/2-a}else{x=r;z=m.zc-(u-st-Math.PI*r);ry=Math.PI/2}
      seats.push({x,y:b.y+k*.32,z,ry:ry*.75,zone:b.name})}if(k){}})}
  // fauteuils : assise et dossier capitonnés (tissu) + structure, deux maillages instancés
  const merge=A=>{const pos=[],nor=[],idx=[];let o=0;for(const q0 of A){const q=q0,ix=q.index?q.index.array:[...Array(q.attributes.position.count).keys()];pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);for(const i of ix)idx.push(i+o);o+=q.attributes.position.count}const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(pos,3));r.setAttribute('normal',new T.Float32BufferAttribute(nor,3));r.setIndex(idx);return r};
  const pad=(w,h,r,d,top)=>{const s=new T.Shape(),a=w/2;s.moveTo(-a+.03,0);s.lineTo(a-.03,0);s.quadraticCurveTo(a,0,a,.03);s.lineTo(a,h-r);s.quadraticCurveTo(a,h,a-r,h);if(top)s.quadraticCurveTo(0,h+top,-a+r,h);else s.lineTo(-a+r,h);s.quadraticCurveTo(-a,h,-a,h-r);s.lineTo(-a,.03);s.quadraticCurveTo(-a,0,-a+.03,0);const e=new T.ExtrudeGeometry(s,{depth:d,curveSegments:3,bevelEnabled:d>.01,bevelSize:.02,bevelThickness:.024,bevelSegments:1});if(d<.01)return e;e.deleteAttribute('uv');e.deleteAttribute('normal');const f=mergeVertices(e,1e-4);f.computeVertexNormals();return f};
  const box=(w,h,d,x,y,z)=>{const b=new T.BoxGeometry(w,h,d);b.translate(x,y,z);return b};
  const bk=pad(.45,.5,.12,.06,.05);bk.rotateX(.17);bk.translate(0,.44,.15);const cu=pad(.44,.4,.06,.07,0);cu.rotateX(-Math.PI/2+.05);cu.translate(0,.4,.2);
  const fab=merge([bk,cu]),shell=pad(.44,.48,.12,.004,.05);shell.rotateX(.17);shell.translate(0,.44,.235);const strc=merge([shell,box(.05,.05,.4,-.265,.62,.02),box(.035,.6,.3,-.265,.31,.08),box(.44,.03,.38,0,.375,.02)]);
  const st=seats[0]&&seats[0].st,sm=mat({color:'#ffffff',roughness:.92}),im=new T.InstancedMesh(st?new T.CylinderGeometry(.26,.26,.03,14):fab,sm,Math.max(1,seats.length)),D=new T.Object3D(),base=new T.Color(st?'#55585c':pal.seat||'#8c1f2e'),cols=[];
  const fr=st?null:new T.InstancedMesh(strc,mat({color:pal.arm||'#1b1b1d',roughness:.55}),Math.max(1,seats.length));let q=3;const rd=()=>(q=(q*16807)%2147483647)/2147483647,va=pal.vary||.1;
  if(st)sm.visible=false;seats.forEach((s,i)=>{D.position.set(s.x,s.y+(st?.02:0),s.z);D.rotation.set(0,s.ry,0);D.updateMatrix();im.setMatrixAt(i,D.matrix);fr?.setMatrixAt(i,D.matrix);const c=base.clone().multiplyScalar(1-va/2+va*rd());if(pal.hue&&!st)c.offsetHSL(-.016+rd()*.024,0,0);cols.push(c);im.setColorAt(i,c)});im.count=seats.length;im.receiveShadow=true;im.frustumCulled=false;im.userData.cols=cols;g('Sièges').add(im);if(fr){fr.count=seats.length;fr.frustumCulled=false;g('Sièges').add(fr)}
  // marches des allées
  if(!st){const S=[];for(const t of tiers)if(t.aisles&&t.rise>.1){const ps=t.depth/t.rows,bs=t.y0??fy;for(let i=0;i<t.rows;i++){const d=t.d0+ps*i,y=bs+t.rise*(i+.5),rr=(t.R||0)+d,al=t.R?(Math.asin(t.w/2/(t.R+t.d0+t.depth))*2*(t.R+d+ps/2)-t.aisles*1.1):(t.w-t.aisles*1.1),x=al/6+.55;for(const s of[-1,1]){const a=t.R?s*x/rr:0;S.push([t.R?rr*Math.sin(a):s*x,y,t.R?rr*Math.cos(a)-t.R:d,a,t.rise])}}}
    if(S.length){const o=new T.InstancedMesh(new T.BoxGeometry(1.02,1,.32),mat({color:new T.Color(pal.riser||'#3b3432').multiplyScalar(1.5)}),S.length),n=new T.InstancedMesh(new T.BoxGeometry(.98,.012,.035),new T.MeshBasicMaterial({color:'#cfc4ad',clippingPlanes:clip}),S.length);S.forEach((p,i)=>{D.position.set(p[0],p[1]-p[4]*.25,p[2]-.14);D.rotation.set(0,p[3],0);D.scale.set(1,p[4]*.5,1);D.updateMatrix();o.setMatrixAt(i,D.matrix);D.position.set(p[0],p[1]+.004,p[2]-.27);D.scale.set(1,1,1);D.updateMatrix();n.setMatrixAt(i,D.matrix)});o.frustumCulled=n.frustumCulled=false;g('Gradins').add(o,n)}}
  dress(v.id,{m,add,g,mat,M,fy,fz,halfW,ceilAt,clip,glow});
  const env={planes:[{n:0,at:-m.hallW/2},{n:0,at:m.hallW/2},{n:2,at:m.hallBack},{n:1,at:m.ceilH}]};
  return{grid,glow,lamp:pal.lamp||'#ffe2c0',lampI:pal.I||1,G,grp,solids,seats,im,env,mats,fy,seatM:sm}}
