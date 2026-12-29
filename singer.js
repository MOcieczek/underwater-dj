/* ---------- the turtle's voice is a real one ----------
   A trained singer's "ah", from VocalSet (Wilkins, Seetharaman, Wahl & Pardo, 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
   Her notes are taken apart into single vocal pulses and laid out again along a new melody, so the throat, breath and vibrato stay hers.
   If the recordings cannot be fetched, the voice made in voice.js sings instead. */
{
const {hz,bars}=TONE,TAKES={ // from, to (seconds), and the note she sings
  vibrato:[[.96,1.46,62],[1.52,2.06,64],[2.12,2.5,65],[2.7,3,67],[3.22,3.56,69],[4.2,4.72,72],[4.78,5.34,74],[5.42,5.82,73],[6.42,6.92,69],[7,7.42,67],[7.6,8.2,65],[8.74,9.22,62],[9.38,9.96,60]],
  belt:[[.6,.88,60],[.97,1.26,62],[1.33,1.64,64],[1.71,2.02,65],[2.1,2.42,67],[2.5,2.84,69],[2.92,3.6,72],[3.9,4.16,74],[4.24,4.5,72],[4.86,5.14,69],[5.22,5.44,67],[5.52,5.9,65],[6.16,6.5,62],[6.6,7.1,60]]};
let NOTES=null;
const pcm=buf=>{const v=new DataView(buf);let p=12,ch=1;while(p<v.byteLength-8){const id=v.getUint32(p),n=v.getUint32(p+4,true);if(id===0x666d7420)ch=v.getUint16(p+10,true);if(id===0x64617461){const m=Math.min(n,v.byteLength-p-8)/2/ch|0,o=new Float32Array(m);for(let i=0;i<m;i++)o[i]=v.getInt16(p+8+i*2*ch,true)/32768;return o}p+=8+n+(n&1)}throw 0};
// find every opening of the vocal folds: each pulse is where the wave looks most like the one before it
function pulses(d,[a,b,n]){
  const T0=SR/hz(n),from=a*SR|0,to=b*SR|0,w=T0*.6|0;let at=from,top=0;for(let i=from;i<from+T0*1.5;i++)if(Math.abs(d[i])>top){top=Math.abs(d[i]);at=i}
  const m=[at];for(let T=T0;at+T*1.3<to;){let best=-9,q=at+T;for(let j=Math.round(at+T*.86);j<=at+T*1.16;j++){let c=0,e=1e-9;for(let i=-w;i<=w;i+=2){c+=d[at+i]*d[j+i];e+=d[j+i]*d[j+i]}c/=Math.sqrt(e);if(c>best){best=c;q=j}}
    T=.6*T+.4*Math.max(T0*.85,Math.min(T0*1.18,q-at));at=q;m.push(at)}
  const len=m.map((x,i)=>i?x-m[i-1]:m[1]-x),soft=len.map((_,i)=>{const s=len.slice(Math.max(0,i-3),i+4);return s.reduce((p,q)=>p+q)/s.length}),mid=[...soft].sort((p,q)=>p-q)[soft.length>>1];
  let e=0;for(let i=from;i<to;i++)e+=d[i]*d[i];return{d,m,T:soft,mid,note:69+12*Math.log2(SR/mid/440),g:.16/Math.sqrt(e/(to-from))}}
// one note: her pulses, one after another, at the pitch the tune asks for
function sing(o,t,d,n,{from=n-.8,style,first,last,g=1}){
  const S=NOTES[style].reduce((p,q)=>Math.abs(q.note-n)<Math.abs(p.note-n)?q:p),{m,T,mid}=S,N=m.length-1,span=(m[N]-m[0])/SR,lead=first?0:.03,tail=last?.09:.05,end=d+tail,lo=.3*span,hi=.94*span;let i=0;
  for(let x=-lead;x<end;){
    let s=x+lead+(first?0:.12*span);if(s>hi){const z=(s-hi)%(2*(hi-lo));s=z<hi-lo?hi-z:lo+z-(hi-lo)} // a long note walks to and fro through her sustain
    const pos=m[0]+s*SR;while(i<N&&m[i+1]<pos)i++;while(i>0&&m[i]>pos)i--;
    const wave=12*Math.log2(mid/T[i]),bent=n+(from-n)*Math.exp(-Math.max(0,x+lead)/(first?.045:.028))+wave*(style==='vibrato'?Math.min(1,.35+x/.35):.8)+(Math.random()-.5)*.05,P=SR/hz(bent),L=Math.min(T[i],P*1.25);
    const up=first?Math.min(1,(x+.004)/.028):Math.min(1,(x+lead)/.06),down=Math.min(1,(end-x)/(last?tail+.03:.08)),v=S.g*g*Math.max(0,up)*Math.max(0,down)**1.3*Math.min(1.15,P/T[i]),c=(t+x)*SR,C=Math.round(c),M=m[i];
    for(let j=Math.ceil(-L);j<L;j++){const q=C+j;if(q>=0&&q<o.length)o[q]+=S.d[M+j]*v*(.5+.5*Math.cos(Math.PI*j/L))}
    x+=P/SR}
}
// [beat, length, chord tone]: a soaring line, chopped house stabs, the climb, and a run back down
const LINES=[
  [[0,1.4,1],[1.5,.5,2],[2,1.8,3]],
  [[0,.28,3],[.5,.28,3],[.75,.3,2],[1.5,.28,3],[2,.4,2],[2.5,1.4,1]],
  [[0,.75,2],[.75,.75,3],[1.5,2.3,4]],
  [[0,.5,4],[.5,.25,3],[.75,.25,2],[1,.5,3],[1.5,1.1,2],[2.75,.28,2],[3,.28,2],[3.5,.4,3]]];
const made=PLAY.turtle;
PLAY.turtle=(k,s)=>{if(!NOTES)return made(k,s);
  const c=k.c,b=c.createBuffer(1,c.length,SR),o=b.getChannelData(0),room=hall(k,s.B);
  bars(r=>{const L=LINES[+s.vo[r]].filter(q=>q[0]<s.n-.2).map(([x,d,q])=>{let n=s.ch[r][q%4]+(q>3?12:0);while(n<59)n+=12;while(n>77)n-=12;return[x,Math.min(d,s.n-x-.05),n]});
    L.forEach(([x,d,n],i)=>{const p=L[i-1],q=L[i+1],tied=p&&x-p[0]-p[1]<.06,on=q&&q[0]-x-d<.06;sing(o,s.at(r,x),d*s.B,n,{from:tied?p[2]:undefined,style:d*s.B>.42?'vibrato':'belt',first:!tied,last:!on,g:d*s.B>.42?1:1.1})})});
  const src=c.createBufferSource(),lo=c.createBiquadFilter(),air=c.createBiquadFilter();src.buffer=b;lo.type='highpass';lo.frequency.value=150;air.type='highshelf';air.frequency.value=3000;air.gain.value=3;src.connect(lo).connect(air).connect(room);src.start(0)};
Promise.all(['vibrato','belt'].map(async n=>{const r=await fetch(`voice/${n}.wav`);if(!r.ok)throw 0;const d=pcm(await r.arrayBuffer());return[n,TAKES[n].map(q=>pulses(d,q))]})).then(a=>{NOTES=Object.fromEntries(a);for(const k in snd)if(k.endsWith(':turtle'))delete snd[k]}).catch(()=>{});
window.__voice=()=>NOTES&&Object.fromEntries(Object.entries(NOTES).map(([k,v])=>[k,v.map(q=>[+q.note.toFixed(1),q.m.length])]));
}
