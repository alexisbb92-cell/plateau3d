// Effets sonores synthétisés dans le navigateur : aucun fichier son
export const SFX=[['coups','Trois coups'],['impact','Impact'],['montee','Montée'],['souffle','Souffle'],['chute','Chute grave'],['tonnerre','Tonnerre'],['pluie','Pluie'],['vent','Vent'],['cloche','Cloche'],['bravo','Applaudissements']];
let C,out,wet,nz,vol=.7,mute=null;
/* iPhone : sans cela, le bouton silencieux coupe le son du navigateur. On déclare une lecture multimédia et on
   garde un élément audio muet en boucle, ce qui place la page sur le canal des musiques et des vidéos. */
export function media(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!mute){const n=4000,b=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');b.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,n*2,true);
    mute=new Audio(URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'})));mute.loop=true;mute.setAttribute('playsinline','');mute.setAttribute('x-webkit-airplay','deny');mute.disableRemotePlayback=true;
    document.addEventListener('visibilitychange',()=>{if(document.hidden){mute.pause();C?.suspend()}else{mute.play().catch(()=>{});C?.resume()}})}
  if(mute.paused)mute.play().catch(()=>{})}
export function audio(){media();if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A();out=C.createGain();out.gain.value=vol;const l=C.createDynamicsCompressor();l.threshold.value=-12;l.ratio.value=8;out.connect(l).connect(C.destination);
  const n=C.sampleRate;nz=C.createBuffer(1,n*3,n);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const r=C.createBuffer(2,n*1.8|0,n);for(let c=0;c<2;c++){const q=r.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3)}const v=C.createConvolver();v.buffer=r;wet=C.createGain();wet.gain.value=.22;wet.connect(v).connect(out)}
  if(C.state!=='running')C.resume();return C}
export const bus=()=>out;
export const volume=v=>{vol=v;if(out)out.gain.setTargetAtTime(v,C.currentTime,.02)};
const env=(g,t,a,pk,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const send=(n,w=1,pan=0)=>{let o=n;if(pan&&C.createStereoPanner){o=C.createStereoPanner();o.pan.value=pan;n.connect(o)}o.connect(out);if(w){const g=C.createGain();g.gain.value=w;o.connect(g).connect(wet)}};
const tone=(t,f0,f1,a,pk,d,type='sine',w=1)=>{const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,a,pk,d);o.connect(g);send(g,w);o.start(t);o.stop(t+a+d+.05)};
const noise=(t,type,f0,f1,q,a,pk,d,w=1,pan=0)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=nz;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,a,pk,d);s.connect(f).connect(g);send(g,w,pan);s.start(t,Math.random()*2);s.stop(t+a+d+.05)};
const P={
coups(t){for(let i=0;i<11;i++)knock(t+i*.13,.35);[1.9,2.8,3.7].forEach(d=>knock(t+d,1))},
impact(t){tone(t,150,32,.004,1,1.3);tone(t,62,38,.01,.6,1.8,'triangle');noise(t,'lowpass',5200,180,.7,.003,.55,.9,1.4)},
montee(t,d=2){noise(t,'bandpass',260,6500,1.6,d*.96,.7,.06);tone(t,90,900,d*.96,.13,.06,'sawtooth')},
souffle(t){noise(t,'bandpass',350,3200,1.1,.32,1.5,.55,1,-.5);noise(t+.12,'bandpass',2600,300,1.1,.25,1.2,.6,1,.5)},
chute(t){tone(t,220,26,.01,.9,2.4);tone(t,440,40,.01,.18,1.6,'triangle')},
tonnerre(t){noise(t,'highpass',1800,600,.5,.004,.9,.3,1.5);for(let i=0;i<7;i++)noise(t+.08+i*.42*(.7+Math.random()*.6),'lowpass',240,60,.6,.08,4.6/(1+i*.4),1.3,1.2,Math.random()-.5)},
pluie(t){noise(t,'highpass',2600,2300,.4,1.2,.16,6,.3,-.3);noise(t,'bandpass',1100,950,.5,1.4,.1,6,.3,.3);for(let i=0;i<90;i++)noise(t+Math.random()*6,'bandpass',3000+Math.random()*4000,2500,9,.002,.12,.03,.5,Math.random()*1.6-.8)},
vent(t){for(let i=0;i<4;i++)noise(t+i*1.5,'bandpass',260+Math.random()*240,480+Math.random()*420,5,1.2,3,1.7,.8,Math.random()-.5)},
flamme(t,d=.8){noise(t,'lowpass',900,260,.6,.04,2.2,d+.35,1.2);noise(t,'bandpass',1500,500,.7,.03,.5,d+.2,1);tone(t,70,38,.03,.6,d+.2,'triangle')},
etincelles(t,d=4){d=Math.min(d,12);noise(t,'highpass',4200,3600,.5,.12,.3,d,.5,-.2);noise(t,'bandpass',2300,2000,1.2,.2,.22,d,.5,.2)},
jet(t,d=1.5){noise(t,'highpass',1300,2600,.5,.02,.75,d+.5,1);noise(t,'lowpass',500,200,.7,.02,1,.5,1)},
fumee(t,d=6){noise(t,'bandpass',520,480,.8,.5,.4,Math.min(d,8),.4)},
canon(t){tone(t,130,45,.002,.9,.22,'triangle',1.6);noise(t,'lowpass',4200,300,.6,.002,1.2,.35,1.6);for(let i=0;i<26;i++)noise(t+.4+Math.random()*2.4,'highpass',5000,4500,.7,.004,.04,.05,.3,Math.random()*1.6-.8)},
cloche(t){[[1,.45,5],[2,.28,3.6],[2.41,.2,2.6],[3.01,.14,2],[4.2,.08,1.2],[.5,.3,5.5]].forEach(([k,p,d])=>tone(t,294*k,294*k*.999,.004,p,d))},
bravo(t){for(let i=0;i<620;i++){const u=Math.random()*5.2,k=Math.min(1,u*2)*Math.min(1,(5.4-u)/2.2);noise(t+u,'bandpass',900+Math.random()*1500,800,1.6,.002,.75*k+.001,.035+Math.random()*.03,.5,Math.random()*1.8-.9)}}};
const knock=(t,k)=>{tone(t,150,72,.002,.8*k,.14,'triangle',1.4);noise(t,'lowpass',1300,300,.8,.002,.5*k,.05)};
export function play(n,at=0,a){if(!audio()||!P[n])return;P[n](C.currentTime+.02+at,a)}
// Rythme de travail : un temps à la fois, calé sur l'horloge des effets
const BASS=[55,55,65.4,49];export function beat(i,at){if(!C||C.state!=='running')return;const t=C.currentTime+Math.max(0,at),m=i>>2;tone(t,128,42,.003,.62,.26,'sine',.1);noise(t+beat.len/2,'highpass',7000,7000,.7,.002,.09,.05,.2);if(i%2)noise(t,'bandpass',1900,1300,.8,.002,.24,.14,.7);
  const f=BASS[(m>>1)%4];for(const k of[.25,.5,.75])tone(t+beat.len*k,f,f*.99,.008,.2,beat.len*.2,'triangle',.1);if(i%8===0)for(const x of[2,3,4.76])tone(t,f*x,f*x,.5,.045,beat.len*7,'sawtooth',1.2)}
beat.len=.55;
