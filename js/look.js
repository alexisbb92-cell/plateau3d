import * as T from 'three';
import {wrap} from './matieres.js';
// Habillage architectural de chaque salle, relevé sur photographies publiques : couleurs, matières, luminaires.
// Les formes sont modélisées ici ; aucune photographie n'est utilisée comme texture.
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const canvas=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const grain=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
export const TX={
  plaster:c=>canvas(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*60,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,`rgba(${rnd()<.5?'0,0,0':'255,255,255'},.012)`);k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(0,0,w,h)}grain(g,w,h,1800,.05)}),
  wood:(c,n=6)=>canvas(512,512,(g,w,h)=>{const s=w/n;for(let i=0;i<n;i++){g.fillStyle=shade(c,.82+rnd()*.34);g.fillRect(i*s,0,s,h);for(let k=0;k<26;k++){g.strokeStyle=`rgba(${rnd()<.65?'30,14,4':'255,225,180'},${.04+rnd()*.1})`;g.lineWidth=.6+rnd()*1.4;const x=i*s+rnd()*s;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd()*8-4,h*.3,x+rnd()*8-4,h*.7,x,h);g.stroke()}g.fillStyle='rgba(0,0,0,.5)';g.fillRect(i*s,0,1.6,h)}}),
  parquet:c=>canvas(512,512,(g,w,h)=>{const r=16,s=h/r;for(let i=0;i<r;i++){const o=(i%2)*w/4;for(let j=-1;j<3;j++){g.fillStyle=shade(c,.8+rnd()*.35);g.fillRect(o+j*w/2,i*s,w/2,s);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(o+j*w/2,i*s,1.5,s)}g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,i*s,w,1.2)}grain(g,w,h,2500,.05)}),
  perf:()=>canvas(128,128,(g,w,h)=>{g.fillStyle='#8b8e8f';g.fillRect(0,0,w,h);g.fillStyle='#2a2c2d';for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.beginPath();g.arc(x*16+8,y*16+8,4.4,0,7);g.fill()}}),
  // Vannerie de lames de bois et damier de panneaux, motifs originaux
  basket:c=>canvas(512,512,(g,w,h)=>{g.fillStyle=shade(c,.72);g.fillRect(0,0,w,h);const n=12,s=w/n;for(let j=0;j<n*2;j++)for(let i=-1;i<n;i++){const x=(i+(j%2)*.5)*s,y=j*s/2,k=g.createLinearGradient(x,0,x+s,0);k.addColorStop(0,shade(c,.7));k.addColorStop(.5,shade(c,1.08+rnd()*.1));k.addColorStop(1,shade(c,.7));g.fillStyle=k;g.fillRect(x+1,y+2,s-2,s/2-4)}}),
  checker:()=>canvas(256,256,(g,w,h)=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){g.fillStyle=shade(['#6b5638','#4a3b28','#2f2a24'][Math.floor(rnd()*3)],.9+rnd()*.2);g.fillRect(i*32,j*32,31,31)}}),
  // Rinceaux et médaillons dorés, motif original répété le long des balcons
  ornament:(bg,hi,lo)=>canvas(512,256,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const st=(c,l,f)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();f();g.stroke()};
    for(const[c,l,d]of[[lo,15,5],[hi,9,0],['#fff3cf',2.5,-2]]){for(const s of[-1,1]){st(c,l,()=>{for(let a=0;a<11;a+=.25){const r=4+a*4.4,x=w/2+s*(112+r*Math.cos(a)),y=h*.52+r*Math.sin(a)+d;a?g.lineTo(x,y):g.moveTo(x,y)}});st(c,l*.8,()=>{g.moveTo(w/2+s*62,h*.78+d);g.quadraticCurveTo(w/2+s*112,h*.98+d,w/2+s*190,h*.74+d)});st(c,l*.8,()=>{g.moveTo(w/2+s*56,h*.26+d);g.quadraticCurveTo(w/2+s*120,h*.05+d,w/2+s*200,h*.28+d)});for(let i=0;i<4;i++)st(c,l*.7,()=>{const x=w/2+s*(176+i*18),y=h*(.4+i*.08)+d;g.moveTo(x,y);g.quadraticCurveTo(x+s*16,y-22,x+s*26,y-2)})}
      st(c,l,()=>g.ellipse(w/2,h*.5+d,44,62,0,0,7));for(let i=0;i<12;i++){const a=i/12*Math.PI*2;st(c,l*.6,()=>{g.moveTo(w/2+18*Math.cos(a),h*.5+d+26*Math.sin(a));g.lineTo(w/2+33*Math.cos(a),h*.5+d+48*Math.sin(a))})}}
    for(const y of[8,h-10]){g.fillStyle=lo;g.fillRect(0,y-5,w,13);g.fillStyle=hi;for(let x=0;x<w;x+=16){g.beginPath();g.arc(x+8,y+1,5.4,0,7);g.fill()}}}),
  sky:()=>canvas(1024,1024,(g,w,h)=>{const k=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w/2);k.addColorStop(0,'#e9e3cf');k.addColorStop(.45,'#a9bccb');k.addColorStop(1,'#7f9db6');g.fillStyle=k;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const a=rnd()*7,r=Math.sqrt(rnd())*w*.5,x=w/2+r*Math.cos(a),y=h/2+r*Math.sin(a),q=18+rnd()*80,b=g.createRadialGradient(x,y,0,x,y,q),c=rnd()<.7?'250,242,222':'122,132,150';b.addColorStop(0,`rgba(${c},${.1+rnd()*.17})`);b.addColorStop(1,`rgba(${c},0)`);g.fillStyle=b;g.fillRect(x-q,y-q,2*q,2*q)}})
};
const lit=canvas(64,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=1-y/h,s=.16+.34*Math.sqrt(1-t),u=Math.abs(x/w-.5)/s,v=Math.max(0,1-u*u)**1.3*Math.min(1,(1-t)*9)*Math.pow(t,1.5),i=4*(y*w+x);d.data[i]=d.data[i+1]=d.data[i+2]=255*v;d.data[i+3]=255}g.putImageData(d,0,0)});
const halo=canvas(64,64,(g,w)=>{const k=g.createRadialGradient(32,32,0,32,32,32);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.18,'rgba(255,240,210,.55)');k.addColorStop(1,'rgba(255,220,170,0)');g.fillStyle=k;g.fillRect(0,0,w,w)});
export const PAL={
  sartrouville:{wall:()=>TX.plaster('#202322'),frame:'#151617',ceil:'#4b4f50',floor:'#2b2523',riser:'#352b27',seat:'#c4461c',vary:.13,arm:'#9a5a2c',lamp:'#ffe4c4',I:1},
  cq104:{wall:()=>TX.plaster('#1c1b1d'),frame:'#1c1b1d',ceil:'#121214',floor:'#6b5f50',riser:'#3a2c22',seat:'#9c1424',vary:.4,hue:1,arm:'#1a1a1c',lamp:'#fff1da',I:1.1},
  athenee:{wall:()=>TX.wood('#a8752c',4),frame:'#c99a4a',ceil:'#d9c08a',floor:'#5a1f1c',riser:'#4a1d1a',seat:'#9c1526',vary:.12,arm:'#5b2a17',lamp:'#ffbe72',I:1.35},
  pleyel:{wall:()=>TX.plaster('#1d1e20'),frame:'#121315',ceil:'#131416',floor:'#7a4b32',riser:'#6a3f2a',seat:'#2f333d',vary:.16,arm:'#141416',lamp:'#ffd3a0',I:1.9}
};
export function dress(id,c){ // c : {m,add,g,mat,M,fy,fz,halfW,ceilAt,clip,glow,seats}
  const {m,add,g,mat,fy,fz,halfW,ceilAt,clip,glow}=c;seed=11;const W=m.hallW,Q=new T.Object3D();
  const rep=(t,a,b)=>{t=t.clone();t.repeat.set(a,b);t.needsUpdate=true;return t};
  const inst=(gn,geo,mt,list,cols)=>{const o=new T.InstancedMesh(geo,mt,list.length);list.forEach((p,i)=>{Q.position.set(...p.p);Q.rotation.set(...(p.r||[0,0,0]));Q.scale.set(...(p.s||[1,1,1]));Q.updateMatrix();o.setMatrixAt(i,Q.matrix);if(cols)o.setColorAt(i,cols(i))});o.frustumCulled=false;o.receiveShadow=true;g(gn).add(o);return o};
  const beam=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));return{p:A.add(B).multiplyScalar(.5).toArray(),r:[e.x,e.y,e.z],s:[r,d.length(),r]}};
  const rod=new T.CylinderGeometry(1,1,1,7);
  // lumière rasante sur un mur, halo d'ampoule
  const wash=(x,y,z,ry,w,h,k=1,col='#ffb877',up=1)=>{const mt=new T.MeshBasicMaterial({map:lit,color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false,clippingPlanes:clip}),o=new T.Mesh(new T.PlaneGeometry(w,h),mt);o.position.set(x,y,z);o.rotation.set(0,ry,up?0:Math.PI);if(!up)o.rotation.set(0,ry,Math.PI);g('Luminaires').add(o);glow.push([mt,'opacity',k])};
  const bulbs=(list,r,s,col='#ffdca6',k=1)=>{const mt=new T.MeshBasicMaterial({color:col,clippingPlanes:clip});const o=inst('Luminaires',new T.SphereGeometry(r,8,6),mt,list.map(p=>({p})));glow.push([mt,'color',k,new T.Color(col)]);const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(list.flat(),3));const pm=new T.PointsMaterial({map:halo,color:col,size:s,transparent:true,depthWrite:false,blending:T.AdditiveBlending,clippingPlanes:clip});const p=new T.Points(b,pm);p.frustumCulled=false;g('Luminaires').add(p);glow.push([pm,'opacity',.75*k]);return o};
  const lattice=(x0,x1,y0,y1,z,step,r,out)=>{const n=Math.round((x1-x0)/step);out.push(beam([x0,y0,z],[x1,y0,z],r*1.6),beam([x0,y1,z],[x1,y1,z],r*1.6));for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;out.push(beam([a,i%2?y1:y0,z],[b,i%2?y0:y1,z],r))}};
  const door=(x,z,y,ry,col)=>{const o=add('Murs de salle',new T.BoxGeometry(1.8,2.2,.08),mat({color:col}),x,y+1.1,z);o.rotation.y=ry;const s=new T.MeshBasicMaterial({color:'#3fe08a',clippingPlanes:clip}),e=new T.Mesh(new T.PlaneGeometry(.42,.16),s);e.position.set(x+Math.sin(ry)*.08,y+2.42,z+Math.cos(ry)*.08);e.rotation.y=ry;g('Luminaires').add(e)};
  const last=m.tiers[m.tiers.length-1],yTop=fy+last.rise*last.rows;
  if(id==='sartrouville'){
    // charpente apparente, bac perforé
    const L=[];for(const z of[1.2,4.9,8.6,12.3,16])lattice(-W/2+.3,W/2-.3,m.ceilH-1.25,m.ceilH-.18,z,1.05,.032,L);for(const x of[-10,-5,0,5,10])for(let z=1.2;z<16;z+=3.7)L.push(beam([x,m.ceilH-.2,z],[x,m.ceilH-.2,z+3.7],.04));
    inst('Plafond',rod,mat({color:'#d9dcdc',roughness:.5,metalness:.2}),L);
    const dk=add('Plafond',new T.PlaneGeometry(W,m.hallBack-fz),mat({map:rep(TX.perf(),W*1.6,(m.hallBack-fz)*1.6),roughness:.7}),0,m.ceilH-.03,(m.hallBack+fz)/2);dk.rotation.x=Math.PI/2;
    // joues en bois étagées le long du gradin
    const wd=mat({map:rep(TX.wood('#a9622c',4),1,1),roughness:.55});for(const s of[-1,1]){for(let i=0;i<7;i++){const z=1.4+i*2.45,y=fy+last.rise*Math.max(0,(z-2.4)/.88),h=y-fy+1.25+.25*(i%2);add('Murs de salle',new T.BoxGeometry(.95+.35*(i%2),h,2.4),wd,s*(W/2-.5),fy+h/2,z,1)}
      for(let i=0;i<4;i++){add('Murs de salle',new T.BoxGeometry(.12,3.4,2.9),mat({map:rep(TX.wood('#7a4a26',5),1,1),roughness:.6}),s*(W/2-.07),fy+6.6,3.4+i*4,1).rotation.y=s*.1;wash(s*(W/2-.24),fy+6.5,3.4+i*4,-s*Math.PI/2,1.6,3.2,.35,'#ffbf86')}}
    // régie en fond de salle, bandeau clair cintré
    const yr=yTop+2.7,rw=21,cv=new T.CatmullRomCurve3([...Array(13).keys()].map(i=>{const u=i/6-1;return new T.Vector3(u*rw/2,-.75*(1-u*u),-.55*(1-u*u))}));const zr=m.hallBack-.25;
    add('Murs de salle',new T.PlaneGeometry(rw,2.4),mat({color:'#0c0d0e'}),0,yr+.9,zr+.18).rotation.y=Math.PI;for(const[y,r]of[[yr,.2],[yr+2.3,.12]]){const t=add('Murs de salle',new T.TubeGeometry(cv,48,r,8),mat({color:'#cfcdc4',roughness:.6}),0,y,zr)}
    const gl=new T.MeshBasicMaterial({color:'#6f8390',transparent:true,opacity:.32,clippingPlanes:clip});for(let i=0;i<7;i++){const o=new T.Mesh(new T.PlaneGeometry(2,1.1),gl);o.position.set(-7.2+i*2.4,yr+1.15,zr+.1);o.rotation.y=Math.PI;g('Murs de salle').add(o)}
    const lp=[];for(const z of[3.05,6.75,10.45,14.15])for(const x of[-11,-6.6,-2.2,2.2,6.6,11])lp.push([x,m.ceilH-.7,z]);bulbs(lp,.09,1.1,'#ffe9cb');inst('Plafond',new T.CylinderGeometry(.13,.17,.22,14,1,true),mat({color:'#1b1c1d',side:T.DoubleSide}),lp.map(p=>({p:[p[0],p[1]+.1,p[2]]})));
    door(-12.7,m.hallBack-.06,yTop,Math.PI,'#3b2418');door(12.7,m.hallBack-.06,yTop,Math.PI,'#3b2418');
  }
  if(id==='cq104'){
    // lames de chêne de largeurs irrégulières, trois registres
    const L=[],z0=m.backZ+.1,z1=m.hallBack-.1;for(const s of[-1,1])for(const[y0,y1]of[[.04,2.15],[2.27,4.2],[4.32,6.55]]){let z=z0;while(z<z1){const w=.09+rnd()*.24;if(rnd()<.8)L.push({p:[s*(W/2-.09-rnd()*.03),(y0+y1)/2,z+w/2],s:[.05,y1-y0,w]});z+=w+.02+rnd()*.05}for(const y of[y0,y1])L.push({p:[s*(W/2-.12),y,(z0+z1)/2],s:[.1,.07,z1-z0]})}
    inst('Murs de salle',new T.BoxGeometry(1,1,1),wrap(mat({roughness:.6}),'bois','#ffffff',1.7,.5),L,()=>new T.Color('#b98a4e').multiplyScalar(.55+rnd()*.6));
    for(const s of[-1,1])for(let i=0;i<9;i++)wash(s*(W/2-.17),5,m.backZ+2+i*3,-s*Math.PI/2,2.2,3.4,.32,'#ffc98a');
    // mur du fond bleu-gris, portes, cabine de régie
    const bk=add('Murs de salle',new T.PlaneGeometry(W-2.4,5.6),wrap(mat({roughness:.9}),'platre','#5a6076',2.6),0,6,m.hallBack-.04);bk.rotation.y=Math.PI;door(-4.55,m.hallBack-.1,yTop,Math.PI,'#b28a55');door(4.55,m.hallBack-.1,yTop,Math.PI,'#b28a55');
    add('Murs de salle',new T.BoxGeometry(4.2,.95,.1),mat({color:'#a9803f'}),0,yTop+3.55,m.hallBack-.08);const gl=new T.MeshBasicMaterial({color:'#d8c79a',transparent:true,opacity:.55,clippingPlanes:clip}),wi=new T.Mesh(new T.PlaneGeometry(3.95,.72),gl);wi.position.set(0,yTop+3.55,m.hallBack-.15);wi.rotation.y=Math.PI;g('Luminaires').add(wi);glow.push([gl,'opacity',.55]);
    // tubes et réseaux noirs au plafond
    const P=[];for(let z=m.backZ+.8;z<m.hallBack;z+=1.45)P.push(beam([-W/2+1.2,m.gridH-.05,z],[W/2-1.2,m.gridH-.05,z],.026));for(const x of[-5.4,-2.7,0,2.7,5.4])P.push(beam([x,m.gridH+.12,m.backZ+.2],[x,m.gridH+.12,m.hallBack-.2],.03));inst('Gril',rod,mat({color:'#43454a',metalness:.6,roughness:.45}),P);
    const lp=[];for(const z of[-7,-1.5,4,9.5])for(const x of[-4.2,4.2])lp.push([x,m.gridH-.35,z]);bulbs(lp,.12,2.1,'#fff2da');inst('Gril',new T.BoxGeometry(.5,.12,.34),mat({color:'#222326'}),lp.map(p=>({p:[p[0],p[1]+.12,p[2]]})));
  }
  if(id==='pleyel'){
    // plafond : lames de bois rayonnantes sous voûte noire
    const L=[],n=78,Z=[8.4,11.5,15,18.6,22.4,26.4,m.hallBack-.2];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1;for(let k=0;k<Z.length-1;k++){const a=[u*halfW(m,Z[k])*.985,ceilAt(m,Z[k])-.42,Z[k]],b=[u*halfW(m,Z[k+1])*.985,ceilAt(m,Z[k+1])-.42,Z[k+1]],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();L.push({p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r:[-Math.asin(d.y/l),Math.atan2(d.x,d.z),0],s:[.15,.12,l+.02]})}}
    L.forEach(o=>{Q.rotation.order='YXZ'});inst('Plafond',new T.BoxGeometry(1,1,1),mat({color:'#a5673f',roughness:.55}),L);Q.rotation.order='XYZ';
    // zone technique noire au-dessus de l'avant-scène
    const tk=[];for(const z of[2.4,4.6,6.8])lattice(-halfW(m,z)+.6,halfW(m,z)-.6,ceilAt(m,z)-1,ceilAt(m,z)-.35,z,.9,.022,tk);inst('Plafond',rod,mat({color:'#3a3c40',metalness:.6,roughness:.5}),tk);
    const dw=[];for(const z of[10,13.6,17.2,21,25,28.6])for(const u of[-.75,-.45,-.15,.15,.45,.75])dw.push([u*halfW(m,z),ceilAt(m,z)-.5,z]);bulbs(dw,.055,.75,'#ffe2b8');
    // panneaux de bois et plâtre gris éclairés entre les balcons
    const pn=wrap(mat({roughness:.55}),'bois','#8d5a3a',1.8),py=wrap(mat({}),'platre','#6d706e',2.6);const wall=(s,z,y,w,h,mt,off)=>{const dz=.05,t=(halfW(m,z+dz)-halfW(m,z-dz))/(2*dz),o=add('Murs de salle',new T.PlaneGeometry(w,h),mt,s*(halfW(m,z)-off),y,z);o.rotation.y=Math.atan2(-s,t);return o.rotation.y};
    for(const s of[-1,1])[[2.4,4.4],[6.5,3.2],[13,3.2]].forEach(([y,h],lv)=>{for(let i=0;i<6;i++){const z=3+i*3.7;if(y+h/2>ceilAt(m,z)-.6)continue;if(i%2===(lv===2?1:0)){const ry=wall(s,z,y,2.7,h,pn,.05);for(const d of[-.62,.62])wash(s*(halfW(m,z)-.12),y+h*.05,z+d,ry,1.15,h*.95,.95,lv===2?'#ffd08c':'#ff9d62',0)}else if(lv)wall(s,z,y,3.2,h,py,.045)}});
    // balcons latéraux : bandeau de bois incliné et sous-face sombre
    const oak=wrap(mat({roughness:.5,side:T.DoubleSide}),'bois','#b9905f',2,.5,1),dk=wrap(mat({roughness:.55,side:T.DoubleSide}),'bois','#5a3422',2,.5,1),q=m.side;
    const loft=(A,B,mt)=>{const P=[],U=[],I=[];A.forEach((a,i)=>{P.push(...a,...B[i]);U.push(i*.42,0,i*.42,1);if(i){const k=2*i;I.push(k-2,k,k-1,k-1,k,k+1)}});const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(U,2));e.setIndex(I);e.computeVertexNormals();return add('Balcons',e,mt)};
    for(const s of[-1,1])for(const y of q.y){const R=(o,dy)=>[...Array(25).keys()].map(i=>{const u=i/24,z=q.z0+(q.z1-q.z0)*u,k=Math.min(1,.25+u*3);return[s*(halfW(m,z)-o*k),y+dy*(.35+.65*k),z]});loft(R(q.w+.02,.1),R(q.w+.5,-.52),oak);loft(R(q.w+.5,-.52),R(.03,-1.25),dk);const e=[];for(let i=0;i<=22;i++){const z=q.z0+(q.z1-q.z0)*i/22;e.push(beam([s*(halfW(m,z)-q.w),y,z],[s*(halfW(m,z)-q.w),y+1,z],.014))}inst('Balcons',rod,mat({color:'#17181a',metalness:.5}),e)}
    // balcons de fond : bandeau et sous-face bois
    for(const t of m.tiers)if(t.base!=null){const ri=t.R+t.d0,a0=Math.asin(t.w/2/(t.R+t.d0+t.depth)),arc=(r,y)=>[...Array(33).keys()].map(i=>{const a=-a0+2*a0*i/32;return[r*Math.sin(a),y,r*Math.cos(a)-t.R]});loft(arc(ri-.12,t.y0+.55),arc(ri+.1,t.base-.15),dk);loft(arc(ri+.1,t.base-.15),arc(ri+t.depth,t.base-.05),dk);const e=[];for(let i=0;i<=26;i++){const a=-a0+2*a0*i/26;e.push(beam([(ri-.1)*Math.sin(a),t.y0+.5,(ri-.1)*Math.cos(a)-t.R],[(ri-.1)*Math.sin(a),t.y0+1.05,(ri-.1)*Math.cos(a)-t.R],.014))}inst('Balcons',rod,mat({color:'#17181a',metalness:.5}),e);const cv=new T.CatmullRomCurve3(arc(ri-.1,t.y0+1.05).map(v=>new T.Vector3(...v)));add('Balcons',new T.TubeGeometry(cv,60,.022,6),mat({color:'#1b1c1e',metalness:.5}))}
    for(let i=0;i<7;i++)wash(-9+i*3,3.75,m.hallBack-.05,Math.PI,1.9,1.9,.8,'#ffcf9c',0);door(-4.1,m.hallBack-.06,2.76,Math.PI,'#3a2519');door(4.1,m.hallBack-.06,2.76,Math.PI,'#3a2519');
  }
  if(id==='athenee'){
    const R=m.R,zc=m.zc,gold=mat({color:'#cf9f45',metalness:.75,roughness:.34,envMapIntensity:1.1}),orn=TX.ornament('#c3a56a','#d9a441','#7a4c16'),fac=mat({map:rep(orn,.55,1),bumpMap:rep(orn,.55,1),bumpScale:2.4,roughness:.5,metalness:.18,envMapIntensity:.6,side:T.DoubleSide});
    const N=72,U=(r,z0)=>{const st=zc-z0,l=2*st+Math.PI*r,o=[];for(let i=0;i<=N;i++){const u=l*i/N;if(u<st)o.push([-r,z0+u]);else if(u<st+Math.PI*r){const a=Math.PI-(u-st)/r;o.push([r*Math.cos(a),zc+r*Math.sin(a)])}else o.push([r,zc-(u-st-Math.PI*r)])}return[o,l]};
    const sweep=(rin,y,prof,mt,z0)=>{const[,l]=U(rin,z0),P=[],UV=[],I=[],K=prof.length;const rows=prof.map(p=>U(rin-p[0],z0)[0]);for(let i=0;i<=N;i++)prof.forEach((p,k)=>{P.push(rows[k][i][0],y+p[1],rows[k][i][1]);UV.push(l*i/N,k/(K-1))});for(let i=0;i<N;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=a+K;I.push(a,b,a+1,a+1,b,b+1)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(UV,2));e.setIndex(I);e.computeVertexNormals();return add('Balcons',e,mt)};
    const z0=fz+2.6,belly=[[0,-.5],[.1,-.46],[.2,-.3],[.27,-.05],[.27,.18],[.2,.42],[.1,.6],[.06,.74]];
    m.balc.forEach((b,k)=>{sweep(b.rin,b.y,belly,fac,z0);const[p]=U(b.rin-.1,z0),cv=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(v[0],0,v[1])));for(const[y,r,mt]of[[.8,.075,mat({color:'#7c1420',roughness:.95})],[-.5,.06,gold]])add('Balcons',new T.TubeGeometry(cv,120,r,8),mt,0,b.y+y,0);
      // colonnettes dorées entre les niveaux, rangée d'ampoules sous la main courante
      const top=(m.balc[k+1]?.y??m.ceilH+.35)-.5,[q]=U(b.rin+.22,z0),C=[],K=[],A=[];for(let i=4;i<=N-4;i+=8){const[x,z]=q[i];C.push(beam([x,b.y+.7,z],[x,top,z],.075));for(const[y,s]of[[b.y+.85,.13],[top-.12,.15],[top-.32,.1]])K.push({p:[x,y,z],s:[s,.1,s]})}inst('Balcons',new T.CylinderGeometry(1,1,1,12),gold,[...C,...K]);
      if(k<2){const[w]=U(b.rin-.32,z0),B=[];for(let i=1;i<N;i+=k?3:2)B.push([w[i][0],b.y+(k?-.42:.5),w[i][1]]);bulbs(B,.045,.55,'#ffd79a',.9)}
      const[wl]=U(R-.06,z0);for(let i=4;i<N;i+=8){const[x,z]=wl[i],ry=Math.atan2(-(x),-(z-Math.min(z,zc)));wash(x*.992,b.y+1.55,z,Math.abs(x)>R-.2&&z<zc?-Math.sign(x)*Math.PI/2:Math.atan2(-x,zc-z),1.7,2.3,.42,'#ffc873')}});
    // coupole peinte, nervures, couronne, lustre
    const r0=5.3,h=1.5,Rs=(r0*r0+h*h)/(2*h),th=Math.asin(r0/Rs),yb=m.ceilH-.02,dm=new T.SphereGeometry(Rs,64,14,0,Math.PI*2,0,th),uv=dm.attributes.uv,ps=dm.attributes.position;for(let i=0;i<ps.count;i++)uv.setXY(i,.5+ps.getX(i)/r0/2,.5+ps.getZ(i)/r0/2);
    add('Plafond',dm,mat({map:TX.sky(),side:T.BackSide,roughness:1}),0,yb-Rs*Math.cos(th),zc);
    const ribM=mat({color:'#c9973d',metalness:.6,roughness:.42,envMapIntensity:.9});for(let i=0;i<10;i++){const a=i/10*Math.PI*2,pt=[...Array(9).keys()].map(k=>{const t=.09+(th-.09)*k/8;return new T.Vector3(Rs*Math.sin(t)*Math.cos(a),Rs*Math.cos(t)-.03,Rs*Math.sin(t)*Math.sin(a))});add('Plafond',new T.TubeGeometry(new T.CatmullRomCurve3(pt),20,.13,6),ribM,0,yb-Rs*Math.cos(th),zc)}
    for(const[r,t,y]of[[r0,.24,-.06],[r0+.42,.1,-.02],[1,.13,h-.12]]){const o=add('Plafond',new T.TorusGeometry(r,t,10,90),gold,0,yb+y,zc);o.rotation.x=Math.PI/2}
    const kn=[];for(let i=0;i<60;i++){const a=i/60*Math.PI*2;kn.push({p:[(r0+.2)*Math.cos(a),yb-.2,zc+(r0+.2)*Math.sin(a)],s:[.13,.13,.13]})}inst('Plafond',new T.SphereGeometry(1,8,6),gold,kn);
    const cy=yb+.1,cr=[],bl=[];add('Plafond',new T.CylinderGeometry(.03,.03,1.7,8),gold,0,cy+.7,zc);[[1.05,0,20],[.78,.32,14],[.45,.62,8]].forEach(([r,dy,n])=>{const o=add('Plafond',new T.TorusGeometry(r,.035,8,48),gold,0,cy+dy-.2,zc);o.rotation.x=Math.PI/2;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;bl.push([r*Math.cos(a),cy+dy-.05,zc+r*Math.sin(a)]);for(let k=0;k<5;k++)cr.push({p:[r*(1-k*.13)*Math.cos(a+.1),cy+dy-.32-k*.13,zc+r*(1-k*.13)*Math.sin(a+.1)],s:[.035,.055,.035]})}});
    inst('Plafond',new T.OctahedronGeometry(1),mat({color:'#fff6e6',roughness:.08,metalness:.1,envMapIntensity:2,emissive:'#ffdfae',emissiveIntensity:.35}),cr);bulbs(bl,.05,.8,'#ffe6b8');
    // cadre de scène : pilastres, corniche, fronton, lambrequin et rideau relevé
    const mo=(u,v,r)=>{const t=rep(orn,u,v);t.center.set(0,0);t.rotation=r;return mat({map:t,bumpMap:t,bumpScale:2.4,roughness:.5,metalness:.18,envMapIntensity:.6})},fri=mo(Math.round(m.frameW/1.5),1,0),pil=mo(1,1,0),crm=mat({color:'#c3a56a',roughness:.5,metalness:.18});{const n=Math.round((m.frameH+1.5)/1.1);for(const t of[pil.map,pil.bumpMap]){t.rotation=Math.PI/2;t.repeat.set(n,1)}}
    const a=m.frameW/2,H=m.frameH,zf=fz+.42,B=(w,hh,d,mt,x,y,z)=>add('Cadre',new T.BoxGeometry(w,hh,d),mt,x,y,z);for(const s of[-1,1]){B(.55,H+1.1+m.lift,.3,pil,s*(a+.42),(H+1.1-m.lift)/2,zf);for(const o of[.12,.72])B(.09,H+1.2,.36,gold,s*(a+o),(H+1.2)/2-.05,zf+.02);B(.95,.32,.5,gold,s*(a+.42),H+1.15,zf);B(1.5,m.ceilH-fy,.12,mat({map:rep(TX.wood('#a8752c',3),1,1)}),s*(a+1.75),(m.ceilH+fy)/2,zf-.1);B(.16,m.ceilH-fy,.22,gold,s*(a+2.6),(m.ceilH+fy)/2,zf-.05)}
    B(m.frameW+.9,.75,.34,fri,0,H+.62,zf);B(m.frameW+1.8,.16,.5,gold,0,H+1.08,zf+.04);B(m.frameW+3.4,.22,.42,gold,0,m.ceilH-.45,zf+.03);
    const sh=new T.Shape();sh.moveTo(-1.7,0);sh.quadraticCurveTo(-1.2,1.05,0,1.2);sh.quadraticCurveTo(1.2,1.05,1.7,0);const pd=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});add('Cadre',pd,crm,0,H+1.12,zf-.02);add('Cadre',new T.SphereGeometry(.34,20,14),gold,0,H+1.62,zf+.16).scale.z=.5;
    const vel=wrap(mat({roughness:.95,side:T.DoubleSide}),'tissu','#9a1526',.6,.6),cloth=(w,hh,f)=>{const e=new T.PlaneGeometry(w,hh,96,16),p=e.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),v=.5-p.getY(i)/hh;f(p,i,x,v)}e.computeVertexNormals();return e};
    add('Cadre',cloth(m.frameW,1.1,(p,i,x,v)=>{const k=Math.abs(Math.sin(x*1.6));p.setY(i,p.getY(i)-v*.28*k);p.setZ(i,Math.sin(x*16)*.05+v*.12)}),vel,0,H-.28,fz+.2);
    for(const s of[-1,1])add('Cadre',cloth(1.05,H,(p,i,x,v)=>{const c=1-.55*Math.exp(-((v-.62)**2)/.03);p.setX(i,s*(.52-(.52-s*x)*c));p.setZ(i,Math.sin(x*22)*.07)}),vel,s*(a-.42),H/2,fz-.12);
  }
}
