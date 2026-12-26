// Page Système : réglages d'ensemble de la vidéo et du son. La lumière garde son pupitre (deskui.js).
import {led as LED} from './items3d.js';
import {setSys,elements} from './acoustics.js';
import {VIS,PAL0} from './visuals.js';
const EQF=[63,125,250,500,1000,2000,4000,8000],GN={fac:'Façade',sub:'Subs',fill:'Front fill et appoints',rap:'Rappels',ret:'Retours de scène'};
export const VS0={br:100,ct:100,sa:100,zo:100,sp:100,re:100,mx:0,fix:0};
export function makeSys(X){const{$,esc,opt,I,fr,cl,CAT,sec}=X;let eg='tout';const LV={off:0,mire:0,fig:0},SV={mute:0,solo:''};
  const vs=()=>X.S.set.vs||(X.S.set.vs={...VS0}),ss=()=>X.S.set.ss||(X.S.set.ss={m:0,lv:{},dly:{},eq:{},mu:{}});
  /* ---------- Vidéo ---------- */
  const leds=()=>X.S.objs.filter(o=>CAT[o.k].f==='led'),base=o=>o.name.replace(/( jardin| cour)?( \d+)?$/,'').replace(/ (jardin|cour)$/,'')||o.name;
  const vg=()=>{const m=new Map();for(const o of leds()){const k=o.sn||base(o);m.has(k)?m.get(k).push(o):m.set(k,[o])}return[...m.entries()]};
  /* Transmet les réglages au dessin de l'image commune */
  function vsync(){const q=vs(),s=X.S.set;LED.s={...q,...LV,vp:!!s.vpal,k:s.vid||'ondes',p:s.vpal||s.pal||PAL0}}
  const R=(a,k,l,min,max,v,u,s=1)=>`<div class="row"><span>${l}</span><input type="range" ${a}="${k}" aria-label="${esc(l)}" min="${min}" max="${max}" step="${s}" value="${v}"><output>${fr(v,s<1?1:0)}${u}</output></div>`;
  function video(){const q=vs(),G=vg(),s=X.S.set,l=leds();if(!l.length)return`<div class="vide0"><b>Aucun écran pour l’instant</b><p>Installez un mur LED, puis réglez-le ici.</p><div class="acts"><button class="pri" data-m="pose" data-mt="video">Installer un écran</button><button data-a="usa">Show à l’américaine</button></div></div>`;
    let sf=0,n=0,px=0,pxM=0,wp=0,wM=0;for(const o of l){const c=CAT[o.k],p=o.prm;sf+=p.w*p.h;if(c.pn){const t=p.cols*p.rows;n+=t;if(c.px)px+=t*c.px[0]*c.px[1];else pxM++;if(c.Wp)wp+=t*c.Wp;else wM++}else{pxM++;wM++}}
    const b=(k,t,al)=>`<button data-sy="v:${k}" class="${LV[k]?al:''}" aria-pressed="${!!LV[k]}">${t}</button>`,P=s.vpal||s.pal||PAL0;
    return`<div class="sy"><div class="acts sytop">${b('off',LV.off?'Rallumer les écrans':'Noir vidéo','alert')}${b('mire','Mire','on')}${b('fig',LV.fig?'Reprendre l’image':'Figer l’image','on')}</div><div class="cols">
    ${sec('yim','Image',X.vidRow()+`<div class="row two"><span>Pendant le show</span><select data-yv="fix" id="yfix">${opt([[0,'Suit la musique'],[1,'Reste fixe']],q.fix?1:0)}</select></div>${R('data-yv','re','Réaction au son',0,200,q.re,' %')}${R('data-yv','sp','Vitesse',0,300,q.sp,' %',5)}${R('data-yv','zo','Taille de l’image',50,300,q.zo,' %',5)}<label class="ck"><input type="checkbox" data-yv="mx" ${q.mx?'checked':''}>Image en miroir</label>`)}
    ${sec('yre','Réglage des écrans',`${R('data-yv','br','Luminosité',0,100,q.br,' %')}${R('data-yv','ct','Contraste',50,150,q.ct,' %')}${R('data-yv','sa','Saturation',0,200,q.sa,' %')}<div class="row two"><span>Couleurs</span><div class="c2 c3">${[0,1,2].map(i=>`<input type="color" data-yc="${i}" aria-label="Couleur ${i+1} du visuel" value="${P[i]||'#ffffff'}">`).join('')}${s.vpal?'<button data-sy="v:palx">Suivre le show</button>':'<small>du show</small>'}</div></div><div class="acts"><button data-sy="v:raz">Réglages d’origine</button></div>`)}
    ${sec('yec','Écrans installés',G.map(([k,L],i)=>{const of=L.every(o=>o.prm.off),br=L[0].prm.br??100;return`<div class="syg"><div class="ban"><button data-sy="v:sel:${i}"><b>${esc(k)}</b><small>${L.length>1?L.length+' écrans, ':''}${fr(L.reduce((a,o)=>a+o.prm.w*o.prm.h,0),1)} m²</small></button><button data-sy="v:on:${i}" class="syb ${of?'alert':''}" aria-pressed="${of}">${of?'Éteint':'Allumé'}</button></div><div class="row"><span>Luminosité</span><input type="range" data-yb="${i}" aria-label="Luminosité de ${esc(k)}" min="0" max="100" value="${br}"><output>${br} %</output></div></div>`}).join('')+(l.length>1?`<label class="ck"><input type="checkbox" data-sw="span" ${s.span?'checked':''}>Une seule image répartie sur les écrans de scène</label>`:''))}
    ${sec('yto','Bilan vidéo',`<dl class="kv"><dt>Surface</dt><dd>${fr(sf,1)} m²</dd><dt>Dalles</dt><dd>${n}</dd><dt>Définition totale</dt><dd>${fr(px/1e6,2)} Mpx${pxM?' + inconnus':''}</dd><dt>Ports réseau, estimation</dt><dd>${Math.ceil(px/650000)}</dd><dt>Consommation maximale</dt><dd>${fr(wp/1000,1)} kW${wM?' + inconnues':''}</dd></dl><p class="note">Ports : 650 000 pixels par sortie Gigabit, valeur courante à 60 Hz. À confirmer avec le processeur loué.</p><div class="acts"><button data-m="pose" data-mt="video">Ajouter ou déplacer des écrans</button></div>`)}</div></div>`}
  /* ---------- Son ---------- */
  const son1=()=>X.S.objs.filter(o=>['array','spk','sub'].includes(CAT[o.k].t));
  const gOf=o=>{const t=CAT[o.k].t;return t==='array'?(o.p[2]>(X.V.v.m.frameZ||0)+8?'rap':'fac'):t==='sub'?(o.p[2]>(X.V.v.m.frameZ||0)+8?'rap':'sub'):Math.abs(o.r[1]||0)>90?'ret':o.p[2]>(X.V.v.m.frameZ||0)+6?'rap':'fill'};
  const sg=()=>Object.keys(GN).map(k=>[k,GN[k],son1().filter(o=>gOf(o)===k)]).filter(g=>g[2].length);
  const coupe=o=>{const q=ss(),g=gOf(o);return SV.mute||(SV.solo?SV.solo!==g:q.mu[g])};
  setSys(o=>{if(!X.S?.set?.ss&&!SV.mute&&!SV.solo)return null;const q=ss(),g=gOf(o),eq={};for(const f of EQF)eq[f]=(q.eq.tout?.[f]||0)+(q.eq[g]?.[f]||0);return{mute:!!coupe(o),dB:q.m+(q.lv[g]||0),eq}});
  const dly=o=>X.S.set.ss?.dly?.[gOf(o)]||0,ct=o=>{const e=elements(o);return e[e.length>>1].p},D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  /* Retard qui fait arriver un groupe avec la façade, au point qu'il couvre */
  function cale(k){const F=son1().filter(o=>gOf(o)==='fac');if(!F.length)return null;const rg=X.V.rg,L=son1().filter(o=>gOf(o)===k),v=L.map(o=>{const c=ct(o),a=(o.r[1]||0)*Math.PI/180,P=k==='sub'?[rg.x,rg.y+1.7,rg.z]:[c[0]+Math.sin(a)*6,c[1],c[2]+Math.cos(a)*6];return(Math.min(...F.map(f=>D(ct(f),P)))-D(c,P))/343*1000});return cl(Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10,0,200)}
  function son(){const q=ss(),G=sg();if(!G.length)return`<div class="vide0"><b>Aucune enceinte pour l’instant</b><p>Installez une diffusion, puis réglez-la ici.</p><div class="acts"><button class="pri" data-m="pose" data-mt="son">Installer du son</button><button data-a="usa">Show à l’américaine</button></div></div>`;if(eg!=='tout'&&!G.some(g=>g[0]===eg))eg='tout';
    const E=q.eq[eg]||{};let kg=0;son1().forEach(o=>kg+=(CAT[o.k].kg||0)*(o.prm.n||1));
    return`<div class="sy"><div class="acts sytop"><button data-sy="s:mute" class="${SV.mute?'alert':''}" aria-pressed="${!!SV.mute}">${SV.mute?'Rétablir':'Couper tout'}</button><button data-a="sound" class="${X.soundOn()?'on':''}">${X.soundOn()?'Masquer la zone':'Couverture'}</button><button data-a="mic">Mesurer</button></div><div class="cols">
    ${X.ecPl()}${sec('sni','Niveaux',`${R('data-ys','m','Général',-40,10,q.m,' dB')}${X.S.trk?`<div class="row"><span>Musique</span><input type="range" data-tk="mvol" aria-label="Volume de la musique" min="0" max="100" value="${X.S.set.mvol??90}"><output>${X.S.set.mvol??90} %</output></div>`:''}${G.map(([k,n,L])=>`<div class="syg"><div class="ban"><button data-sy="s:sel:${k}"><b>${n}</b><small>${L.length} élément${L.length>1?'s':''}${k==='fac'||L.some(o=>o.prm.n)?`, ${L.reduce((a,o)=>a+(o.prm.n||1),0)} boîtes`:''}</small></button><button data-sy="s:mu:${k}" class="syb ${q.mu[k]?'alert':''}" aria-pressed="${!!q.mu[k]}">Couper</button><button data-sy="s:so:${k}" class="syb ${SV.solo===k?'on':''}" aria-pressed="${SV.solo===k}">Solo</button></div>${R('data-ys','lv.'+k,'Niveau',-40,12,q.lv[k]||0,' dB')}</div>`).join('')}`)}
    ${sec('seq','Égaliseur',`<div class="gr" role="group" aria-label="Groupe à égaliser">${[['tout','Général'],...G].map(([k,n])=>`<button data-sy="s:eg:${k}" class="${eg===k?'on':''}" aria-pressed="${eg===k}">${n}</button>`).join('')}</div>${EQF.map(f=>R('data-ys','eq.'+f,f<1000?f+' Hz':f/1000+' kHz',-12,12,E[f]||0,' dB')).join('')}<div class="acts"><button data-sy="s:eq0">Remettre à plat</button></div>`)}
    ${G.some(g=>g[0]!=='fac')?sec('sdl','Retards',G.filter(g=>g[0]!=='fac'&&g[0]!=='ret').map(([k,n])=>R('data-ys','dly.'+k,n,0,200,q.dly[k]||0,' ms',.1)).join('')+`<div class="acts"><button data-sy="s:cale" class="pri">Caler sur la façade</button><button data-sy="s:dl0">Tout à zéro</button></div><p class="note">Calcul par la distance, à 343 m/s. À vérifier au micro de mesure sur place.</p>`):''}
    ${X.banHtml()}${sec('sor','Orientation',`<div class="acts"><button data-sy="s:vise" class="pri">Viser le public avec tout le système</button><button data-m="pose" data-mt="son">Ajouter ou déplacer des enceintes</button></div><dl class="kv"><dt>Masse des enceintes</dt><dd>${fr(kg,0)} kg</dd></dl>`)}
    ${sec('sco','Couverture',X.covHtml())}</div><p class="note">Avec « Écouter comme dans la salle », les niveaux, l’égaliseur, les retards, Couper et Solo s’entendent pendant la musique. Calcul d’après les angles nominaux des enceintes, sans données polaires du fabricant.</p></div>`}
  const caler=()=>{let n=0;const q=ss();for(const[g]of sg())if(!['fac','ret'].includes(g)){const v=cale(g);if(v!=null){q.dly[g]=v;n++}}return n};
  /* ---------- Commandes ---------- */
  const re=()=>X.bottom(),V=()=>{vsync();X.draw()};
  const paint=o=>{const m=X.mesh(o)?.userData.ledm;if(m)m.color.setScalar(o.prm.off?0:.85*(o.prm.br??100)/100)};
  function cmd(s){const[a,k,x]=s.split(':');
    if(a==='v'){if(k==='off'||k==='mire'||k==='fig'){LV[k]=LV[k]?0:1;if(k==='off'&&LV.off)LV.mire=0;if(k==='mire'&&LV.mire){LV.off=0;LV.fig=0}V();re();X.hint(LV.off?'Écrans noirs. Touchez Rallumer pour les rétablir.':'');return}
      if(k==='raz'){X.S.set.vs={...VS0};delete X.S.set.vpal;V();X.push('Réglages vidéo d’origine');re();return}if(k==='palx'){delete X.S.set.vpal;X.setVid();X.push('Couleurs du show');re();return}
      const g=vg()[+x];if(!g)return;if(k==='sel')X.select(g[1].map(o=>o.id));if(k==='on'){const v=g[1].every(o=>o.prm.off)?0:1;g[1].forEach(o=>{if(v)o.prm.off=1;else delete o.prm.off;paint(o)});X.need();X.push(g[0]+(v?' éteint':' allumé'));re()}return}
    const q=ss();if(k==='mute'){SV.mute=SV.mute?0:1;X.muted(!!SV.mute);X.sound();re();return}if(k==='so'){SV.solo=SV.solo===x?'':x;X.sound();re();return}if(k==='eg'){eg=x;re();return}
    if(k==='sel'){X.select(son1().filter(o=>gOf(o)===x).map(o=>o.id));return}
    if(k==='mu'){q.mu[x]=q.mu[x]?0:1;X.push(GN[x]+(q.mu[x]?' : coupé':' : rétabli'))}
    if(k==='eq0'){delete q.eq[eg];X.push('Égaliseur à plat')}if(k==='dl0'){q.dly={};X.push('Retards à zéro')}
    if(k==='cale'){const n=caler();if(!n){X.hint('Il faut une façade pour caler les retards.');return}X.push('Retards calés sur la façade');X.hint('Retards calés sur la façade')}
    if(k==='vise'){X.vise(son1().filter(o=>CAT[o.k].t!=='sub'&&gOf(o)!=='ret'&&!o.lock));X.hint('Façade et appoints visent le public')}
    X.sound();re()}
  function input(t){const d=t.dataset,v=t.type==='checkbox'?(t.checked?1:0):+t.value,out=t.nextElementSibling?.tagName==='OUTPUT'?t.nextElementSibling:null;
    if(d.yv){vs()[d.yv]=v;if(out)out.textContent=v+' %';V();return 1}
    if(d.yc){const p=[...(X.S.set.vpal||X.S.set.pal||PAL0)];while(p.length<3)p.push('#ffffff');p[+d.yc]=t.value;X.S.set.vpal=p;V();return 1}
    if(d.yb!=null){const g=vg()[+d.yb];g?.[1].forEach(o=>{o.prm.br=v;paint(o)});if(out)out.textContent=v+' %';X.need();return 1}
    if(d.ys){const q=ss(),[a,b]=d.ys.split('.');if(a==='m')q.m=v;else if(a==='eq')(q.eq[eg]||(q.eq[eg]={}))[b]=v;else q[a][b]=v;if(out)out.textContent=fr(v,a==='dly'?1:0)+(a==='dly'?' ms':' dB');X.sound();return 1}return 0}
  function change(t){const d=t.dataset;if(d.yv||d.yc||d.yb!=null||d.ys){X.push(d.ys?'Réglage du système son':'Réglage du système vidéo');if(d.yc)re();return 1}return 0}
  return{caler,video,son,cmd,input,change,vsync,dly,reset(){LV.off=LV.mire=LV.fig=0;SV.solo='';if(SV.mute){SV.mute=0;X.muted(false)}},get mute(){return!!SV.mute},GN,gOf}}
