/* Couche autonome de Plateau 3D : remplace les services de Claude par ceux de l'appareil.
   Projets, versions et salles : IndexedDB. Fichiers : partage du téléphone ou téléchargement. */
(()=>{
const EXE=location.hostname==='127.0.0.1',VERSION='2026.12.26.1';
const open=new Promise((r,j)=>{const q=indexedDB.open('plateau-docs',1);q.onupgradeneeded=()=>q.result.createObjectStore('d');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const tx=async(m,f)=>{const d=await open;return new Promise((r,j)=>{const t=d.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})};
const clean=x=>JSON.parse(JSON.stringify(x));
const all=async()=>{const[k,v]=await Promise.all([tx('readonly',s=>s.getAllKeys()),tx('readonly',s=>s.getAll())]);return k.map((p,i)=>[p,v[i]])};
const DB={doc:p=>({set:v=>tx('readwrite',s=>s.put(clean(v),p)),get:async()=>{const v=await tx('readonly',s=>s.get(p));return{id:p.split('/').pop(),exists:v!==undefined,data:()=>v}},delete:()=>tx('readwrite',s=>s.delete(p))}),
 collection:c=>({get:async()=>({docs:(await all()).filter(([p])=>p.startsWith(c+'/')&&!p.slice(c.length+1).includes('/')).map(([p,v])=>({id:p.slice(c.length+1),data:()=>v}))})})};
const TY={pdf:'application/pdf',zip:'application/zip',csv:'text/csv',json:'application/json',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4',webm:'video/webm'};
async function saveFile(name,data){const b=data instanceof Blob?data:new Blob([data],{type:TY[name.split('.').pop().toLowerCase()]||'application/octet-stream'});
 if(!EXE&&matchMedia('(pointer:coarse)').matches&&navigator.canShare){const f=new File([b],name,{type:b.type||TY[name.split('.').pop()]||''});if(navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}
window.__auto=1;window.claude={use:async n=>n==='db'?open.then(()=>DB,()=>null):n==='downloads'?{save:({filename,data})=>saveFile(filename,data)}:null};
try{navigator.storage?.persist?.()}catch{}

/* ---- Sauvegarde complète : passe les projets d'un appareil à l'autre ---- */
async function backup(){const docs={};for(const[p,v]of await all())docs[p]=v;return JSON.stringify({plateau3d:'sauvegarde',version:1,le:new Date().toISOString(),docs})}
async function restore(o){let n=0;for(const[p,v]of Object.entries(o.docs||{})){if(!/^(projects|venues)\/[\w-]+(\/versions\/[\w-]+)?$/.test(p)||!v||typeof v!=='object'||typeof v.body!=='string')continue;try{JSON.parse(v.body)}catch{continue}
 const c=await tx('readonly',s=>s.get(p));if(c&&(c.updated||0)>=(v.updated||0))continue;await tx('readwrite',s=>s.put(clean(v),p));if(/^projects\/[^/]+$/.test(p))n++}return n}
const hint=t=>{const h=document.getElementById('hint');if(!h)return;h.textContent=t;h.hidden=false;clearTimeout(hint.t);hint.t=setTimeout(()=>h.hidden=true,6000)};
addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('claude-share').forEach(e=>e.remove());
 const f=document.getElementById('fJson');let pass=false;
 f.addEventListener('change',async e=>{if(pass){pass=false;return}const x=f.files[0];if(!x)return;e.stopImmediatePropagation();let o=null;try{o=JSON.parse(await x.text())}catch{}
  if(o?.plateau3d==='sauvegarde'){f.value='';const n=await restore(o);document.getElementById('dlg').close?.();hint(n?n+' projet'+(n>1?'s':'')+' ajouté'+(n>1?'s':'')+'. Réouverture…':'Tous ces projets sont déjà sur cet appareil.');if(n)setTimeout(()=>location.reload(),1500);return}
  pass=true;f.dispatchEvent(new Event('change',{bubbles:true}))},true);
 /* Trois lignes de plus dans la fenêtre d'export */
 const box=document.getElementById('db');new MutationObserver(()=>{const l=box.querySelector('.ex');if(!l||l.dataset.au)return;l.dataset.au=1;
  const add=(t,d,k,fn)=>{const b=document.createElement('button');b.type='button';for(const[g,s]of[['b',t],['small',d],['i',k]]){const e=document.createElement(g);e.textContent=s;b.append(e)}b.onclick=e=>{e.stopPropagation();fn(b)};l.append(b)};
  add('Sauvegarder tous mes projets','Un seul fichier, à rouvrir sur un autre appareil','JSON',async()=>{try{await saveFile('Sauvegarde Plateau 3D.json',await backup())}catch{}});
  add('Restaurer une sauvegarde','Ajoute les projets sans effacer les vôtres','JSON',()=>f.click());
  add('Mises à jour','Version '+VERSION,'',maj)}).observe(box,{childList:true,subtree:true})});

/* ---- Mises à jour ---- */
async function maj(){const d=document.createElement('dialog');d.className='auto';d.innerHTML='<div class="dh"><h2>Mises à jour</h2><button type="button">Fermer</button></div><div style="padding:14px 18px 22px"><p id="mj1"></p><p class="note" id="mj2"></p></div>';document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();const p=d.querySelector('#mj1'),q=d.querySelector('#mj2');
 if(!EXE){p.textContent='Version '+VERSION+'.';q.textContent='Recherche d’une nouvelle version…';try{const v=await(await fetch('version.json',{cache:'no-store'})).json();if(v.version!==VERSION){q.textContent='La version '+v.version+' s’installe. Fermez puis rouvrez l’appli.';(await navigator.serviceWorker?.getRegistration())?.update()}else q.textContent='Vous avez la dernière version.'}catch{q.textContent='Pas de connexion : impossible de vérifier maintenant.'}return}
 const s=await(await fetch('/__etat')).json();p.textContent='Version '+s.version+'.';q.textContent=s.etat;
 const w=document.createElement('form');w.innerHTML='<label for="mja">Adresse de votre site Plateau 3D<small style="display:block;color:var(--dim)">L’appli y cherche les nouvelles versions à chaque ouverture. Laissez vide pour ne rien chercher.</small></label><input id="mja" type="url" placeholder="https://" style="width:100%;margin:8px 0"><div class="acts"><button class="pri">Enregistrer et chercher</button></div>';d.lastChild.append(w);w.querySelector('input').value=s.adresse;
 w.onsubmit=async e=>{e.preventDefault();q.textContent='Recherche…';const r=await fetch('/__maj',{method:'POST',headers:{'X-Plateau':'1','Content-Type':'application/json'},body:JSON.stringify({adresse:w.querySelector('input').value.trim()})});q.textContent=(await r.json()).etat}}
if(!EXE&&'serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost'){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>had&&hint('Nouvelle version installée. Elle s’affichera à la prochaine ouverture.'))}
})();
