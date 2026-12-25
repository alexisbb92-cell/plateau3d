// Analyse d'un morceau : tempo, temps, mesures, énergie par bande et grandes parties. Tout se fait dans l'appareil.
const N=1024,H=512,SR=22050,FPS=SR/H;
const med=a=>{const b=Float64Array.from(a).sort();return b[b.length>>1]},pct=(a,p)=>{const b=Float64Array.from(a).sort();return b[Math.min(b.length-1,Math.floor(p*b.length))]},cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mean=a=>{let s=0;for(const v of a)s+=v;return a.length?s/a.length:0};
const rev=new Uint16Array(N),tw=new Float32Array(N),win=new Float32Array(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<10;b++)if(i>>b&1)r|=1<<9-b;rev[i]=r;win[i]=.5-.5*Math.cos(2*Math.PI*i/N)}for(let i=0;i<N/2;i++){tw[2*i]=Math.cos(2*Math.PI*i/N);tw[2*i+1]=-Math.sin(2*Math.PI*i/N)}
function fft(re,im){for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}for(let s=2;s<=N;s<<=1){const h=s>>1,q=N/s;for(let i=0;i<N;i+=s)for(let k=0;k<h;k++){const a=i+k,b=a+h,c=tw[2*k*q],d=tw[2*k*q+1],x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
const NB=24,edge=[...Array(NB+1).keys()].map(i=>Math.max(1+i*.6,40*Math.pow(10000/40,i/NB)/SR*N));
export async function analyseTrack(x,prog=()=>{}){ // x : Float32Array mono à 22 050 Hz
  const F=Math.max(1,Math.floor((x.length-N)/H)),lo=new Float32Array(F),mi=new Float32Array(F),hi=new Float32Array(F),en=new Float32Array(F),fl=new Float32Array(F),fll=new Float32Array(F),sp=Array.from({length:F},()=>new Float32Array(NB)),re=new Float32Array(N),im=new Float32Array(N);let pv=new Float32Array(NB);
  const put=(f,g)=>{const b=sp[f];let E=0,l=0,m=0,h=0;for(let k=0;k<NB;k++){let s=0;const a=Math.floor(edge[k]),z=Math.max(a+1,Math.floor(edge[k+1]));for(let i=a;i<z;i++)s+=g(i);s/=z-a;b[k]=Math.log10(1e-7+s)}for(let i=1;i<N/2;i++){const p=g(i),fq=i*SR/N;E+=p;if(fq<150)l+=p;else if(fq<2000)m+=p;else h+=p}lo[f]=Math.sqrt(l);mi[f]=Math.sqrt(m);hi[f]=Math.sqrt(h);en[f]=Math.sqrt(E)};
  for(let f=0;f<F;f+=2){for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=f+1<F?x[(f+1)*H+i]*win[i]:0}fft(re,im);
    put(f,i=>{const a=re[i]+re[N-i],b=im[i]-im[N-i];return(a*a+b*b)/4/N});if(f+1<F)put(f+1,i=>{const a=im[i]+im[N-i],b=re[N-i]-re[i];return(a*a+b*b)/4/N});
    if(f%1200===0){prog(f/F*.85);await new Promise(r=>setTimeout(r))}}
  const quiet=-5.5;for(let f=0;f<F;f++){let s=0,l=0;for(let k=0;k<NB;k++){const d=Math.max(quiet,sp[f][k])-Math.max(quiet,pv[k]||quiet);if(d>0){s+=d;if(k<7)l+=d}}fl[f]=f?s:0;fll[f]=f?l:0;pv=sp[f]}
  // enveloppe d'attaques
  const W=Math.round(FPS*.5),o=new Float32Array(F);let c=new Float64Array(F+1);for(let i=0;i<F;i++)c[i+1]=c[i]+fl[i];for(let i=0;i<F;i++){const a=Math.max(0,i-W),b=Math.min(F,i+W);o[i]=Math.max(0,fl[i]-(c[b]-c[a])/(b-a))}const sd=Math.sqrt(mean(o.map(v=>v*v)))||1;for(let i=0;i<F;i++)o[i]=Math.min(5,o[i]/sd);
  // tempo
  const ac=l=>{let s=0;for(let i=0;i+l<F;i++)s+=o[i]*o[i+l];return s/(F-l)},A=[];const L1=Math.ceil(FPS*60/45)*2+2;for(let l=0;l<=L1&&l<F-4;l++)A[l]=ac(l);const at=l=>{const i=Math.floor(l),u=l-i;return(A[i]||0)*(1-u)+(A[i+1]||0)*u};
  let bpm=0,bs=-1;const base=mean(A.slice(8).filter(v=>v!=null));for(let b=60;b<=185;b+=.25){const l=FPS*60/b,s=(at(l)+.6*at(2*l)+.35*at(l/2)-1.95*base)*Math.exp(-.5*(Math.log2(b/118)/.75)**2);if(s>bs){bs=s;bpm=b}}
  const conf=(at(FPS*60/bpm)-base)/((A[0]-base)||1);prog(.9);
  // temps forts : programmation dynamique
  let beats=[];const dur=x.length/SR;if(conf>.06&&dur>8){const P=FPS*60/bpm,sc=new Float32Array(F),bk=new Int32Array(F).fill(-1);for(let i=0;i<F;i++){let m=-1e9,k=-1;for(let j=Math.max(0,Math.round(i-2*P));j<=i-P/2;j++){const g=Math.log((i-j)/P),v=sc[j]-90*g*g;if(v>m){m=v;k=j}}sc[i]=o[i]+(k>=0&&m>0?m:0);bk[i]=k>=0&&m>0?k:-1}let i=F-1;for(let j=Math.max(0,F-Math.round(2*P));j<F;j++)if(sc[j]>sc[i])i=j;while(i>=0){beats.push(i);i=bk[i]}beats.reverse();
    // grille régulière si le tempo est constant, sinon temps relevés
    const n=beats.length;if(n>8){const lsd=Math.sqrt(mean(fll.map(v=>v*v)))||1,w=new Float32Array(F);for(let k=1;k<F-1;k++){const g=k=>o[k]+.8*Math.min(5,fll[k]/lsd);w[k]=.5*g(k)+.25*(g(k-1)+g(k+1))}
      const sum=(q,ph)=>{let s=0,c=0;for(let b=ph;b<F-2;b+=q){const i=b|0;s+=w[i]+(w[i+1]-w[i])*(b-i);c++}return s/c},scan=(q0,dq,sq,p0,dp,sp)=>{let m=[-1];for(let q=q0-dq;q<=q0+dq;q+=sq)for(let p=p0-dp;p<=p0+dp;p+=sp){const s=sum(q,((p%q)+q)%q);if(s>m[0])m=[s,q,((p%q)+q)%q]}return m};
      const p=(beats[n-1]-beats[0])/(n-1);let g=[-1];for(const q0 of[p,P,med(beats.slice(1).map((b,k)=>b-beats[k]))]){const z=scan(q0,.35,Math.min(.02,.6*q0/F),q0/2,q0/2,1);if(z[0]>g[0])g=z}g=scan(g[1],.012,.001,g[2],1.2,.1);
      // temps ou contretemps : le bon est celui des attaques les plus puissantes dans le grave et l'ensemble
      const at2=ph=>{let s=0;for(let b=ph;b<F-3;b+=g[1]){const i=Math.round(b);let m=0;for(let k=0;k<=2;k++)m=Math.max(m,lo[i+k]+.4*Math.max(0,en[i+k]-(en[i+k-2]||0)));s+=m}return s};const alt=(g[2]+g[1]/2)%g[1];if(at2(alt)>1.06*at2(g[2]))g[2]=alt;
      const own=mean(beats.map(b=>w[b]||0));if(g[0]>.72*own){beats=[];for(let b=g[2];b<F;b+=g[1])beats.push(b);bpm=60*FPS/g[1]}else bpm=60*FPS/p}}
  const bt=beats.map(b=>+(b/FPS+N/2/SR).toFixed(3)),grid=bt.length>8;let B=grid?bt:Array.from({length:Math.max(2,Math.floor(dur/.5))},(_,i)=>+(i*.5).toFixed(3));if(!grid)bpm=0;
  const seg=(a,b)=>{const i=cl(Math.floor((a-N/2/SR)*FPS),0,F-1),j=cl(Math.ceil((b-N/2/SR)*FPS),i+1,F),s=new Float32Array(NB);let e=0,l=0,h=0;for(let f=i;f<j;f++){e+=en[f]*en[f];l+=lo[f]*lo[f];h+=hi[f];for(let k=0;k<NB;k++)s[k]+=sp[f][k]}const n=j-i;for(let k=0;k<NB;k++)s[k]/=n;return{s,e:Math.sqrt(e/n),l:Math.sqrt(l/n),h:h/n}},dist=(a,b)=>{let d=0;for(let k=0;k<NB;k++)d+=(a.s[k]-b.s[k])**2;return Math.sqrt(d/NB)};
  // premier temps de mesure : là où l'harmonie et l'énergie changent
  const bf=B.map((t,i)=>seg(t,B[i+1]??t+.5)),nv=[0,0,0,0];for(let i=2;i<B.length-2;i++){const a=[bf[i-1],bf[i-2]],b=[bf[i],bf[i+1]];let d=0;for(let k=0;k<NB;k++)d+=Math.abs(a[0].s[k]+a[1].s[k]-b[0].s[k]-b[1].s[k]);nv[i%4]+=d**1.5}
  const db=nv.indexOf(Math.max(...nv)),bars=[];for(let i=db;i<B.length;i+=4)bars.push(i);if(!bars.length)bars.push(0);
  // parties
  const bar=bars.map(i=>seg(B[i],B[Math.min(B.length-1,i+4)]+(i+4>=B.length?.5:0))),nb=bars.length,avg=(a,b)=>{const q=bar.slice(Math.max(0,a),Math.min(nb,b)),r={s:new Float32Array(NB),e:0,l:0,h:0};if(!q.length)return r;for(const z of q){for(let k=0;k<NB;k++)r.s[k]+=z.s[k]/q.length;r.e+=z.e/q.length;r.l+=z.l/q.length;r.h+=z.h/q.length}return r};
  const er=pct(bar.map(b=>b.e),.92)||1,lr=pct(bar.map(b=>b.l),.92)||1,nov=bar.map((_,i)=>{if(i<2||i>nb-2)return 0;const w=Math.min(4,i,nb-i),a=avg(i-w,i),b=avg(i,i+w),a1=bar[i-1],b1=bar[i];return dist(a,b)+.8*Math.abs(a.e-b.e)/er+.6*Math.abs(a.l-b.l)/lr+.5*dist(a1,b1)}),th=mean(nov)+.3*Math.sqrt(mean(nov.map(v=>(v-mean(nov))**2)));
  let cut=[0];nov.map((v,i)=>[v,i]).filter(([v,i])=>v>th&&v>=(nov[i-1]||0)&&v>=(nov[i+1]||0)).sort((a,b)=>b[0]-a[0]).forEach(([v,i])=>{if(cut.length<26&&cut.every(c=>Math.abs(c-i)>=4||c===0&&i>=2))cut.push(i)});cut.sort((a,b)=>a-b);
  // une partie de plus de 16 mesures est coupée là où elle change le plus
  for(let g=0;g<14&&cut.length<26;g++){let w=-1;cut.forEach((a,i)=>{const b=cut[i+1]??nb;if(b-a>16&&(w<0||b-a>(cut[w+1]??nb)-cut[w]))w=i});if(w<0)break;const a=cut[w],b=cut[w+1]??nb;let m=-1,k=-1;for(let i=a+4;i<=b-4;i++){const v=nov[i]*((i-a)%8?((i-a)%4?1:1.15):1.35);if(v>m){m=v;k=i}}cut.splice(w+1,0,k)}
  const secs=cut.map((a,i)=>{const b=cut[i+1]??nb,f=avg(a,b),f1=avg(a,a+Math.ceil((b-a)/2)),f2=avg(a+Math.floor((b-a)/2),b);return{b:bars[a],t:a?B[bars[a]]:0,bars:b-a,f,lv:cl(.6*f.e/er+.4*f.l/lr,0,1.2),rise:(f2.e-f1.e)/er+(f2.h-f1.h)/((f.h||1)*3)}});
  const lm=Math.max(...secs.map(s=>s.lv)),ln=Math.min(...secs.map(s=>s.lv)),fam=[];let last=-1;
  secs.forEach((s,i)=>{const n=secs[i+1],p=secs[i-1];s.n=lm-ln>.12?(s.lv-ln)/(lm-ln)*.85+.15*s.lv/lm:.5;s.k=n&&n.lv-s.lv>.12*lm&&s.rise>.045&&s.bars<=16?'montee':s.n>.7?'plein':s.n<.32?'calme':'moyen'});
  secs.forEach((s,i)=>{const p=secs[i-1];s.drop=!!(s.k==='plein'&&p&&(p.k==='montee'||s.n-p.n>.28));let j=fam.findIndex(g=>g.k===s.k&&dist(g.f,s.f)<.28);if(j<0){fam.push(s);j=fam.length-1}s.fam=j});prog(1);
  // enveloppes normalisées de 0 à 1, une valeur par trame, sur un octet
  const nz=(a,rel)=>{const w=Math.round(FPS*6),u=new Uint8Array(F),g=pct(a,.98)||1;let q=0;const mx=new Float32Array(F);let r=0;const dk=Math.exp(-1/w);for(let i=0;i<F;i++){r=Math.max(a[i],r*dk);mx[i]=r}r=0;for(let i=F-1;i>=0;i--){r=Math.max(a[i],r*dk);mx[i]=Math.max(mx[i],r)}const k=Math.exp(-1/(FPS*rel));for(let i=0;i<F;i++){const v=cl(a[i]/Math.max(mx[i],g*.35),0,1);q=Math.max(v*v,q*k);u[i]=Math.round(q*255)}return u};
  const bandE=new Uint8Array(F*12);for(let f=0;f<F;f++)for(let k=0;k<12;k++)bandE[f*12+k]=Math.round(255*cl((Math.max(sp[f][2*k],sp[f][2*k+1])+3.6)/3.8,0,1));
  const wave=[];const nW=480;for(let i=0;i<nW;i++){const a=Math.floor(i/nW*F),b=Math.max(a+1,Math.floor((i+1)/nW*F));let m=0,l=0;for(let f=a;f<b;f++){m=Math.max(m,en[f]);l+=lo[f]}wave.push(+(m/(pct(en,.995)||1)).toFixed(2))}
  return{dur,bpm:+bpm.toFixed(1),beats:B,grid,db,conf:+conf.toFixed(2),secs:secs.map(s=>({b:s.b,t:s.t,bars:s.bars,n:+s.n.toFixed(2),k:s.k,drop:s.drop?1:0,fam:s.fam})),wave:wave.map(v=>Math.min(1,v)),env:{fps:FPS,lo:nz(lo,.16),mi:nz(mi,.3),hi:nz(hi,.22),en:nz(en,.35),sp:bandE}}}
// Position dans les temps : numéro du temps et fraction
export function beatAt(B,t){let a=0,b=B.length-1;if(t<=B[0])return(t-B[0])/((B[1]-B[0])||.5);if(t>=B[b])return b+(t-B[b])/((B[b]-B[b-1])||.5);while(b-a>1){const m=a+b>>1;B[m]<=t?a=m:b=m}return a+(t-B[a])/(B[a+1]-B[a])}
export const envAt=(E,k,t)=>{const a=E[k],i=Math.round((t-N/2/SR)*E.fps);return i<0||i>=a.length?0:a[i]/255};
