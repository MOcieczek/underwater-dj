const {SR,SONGS,PLAY,GAIN,snd,render,TONE}=(()=>{
/* ---------- Music: every sound is made here, nothing is a recording ---------- */
const SR=44100, hz=n=>440*2**((n-69)/12);
let seed=7; const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const noiseData=Float32Array.from({length:SR*2},()=>rnd()*2-1);

function kit(c){
  const nb=c.createBuffer(1,noiseData.length,SR); nb.getChannelData(0).set(noiseData);
  const env=(t,d,g,a,out)=>{const v=c.createGain();v.gain.setValueAtTime(0.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(0.0001,t+d);v.connect(out);return v};
  const filt=(t,d,type,f,f1,q,out)=>{const b=c.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+d);b.connect(out);return b};
  const k={c,
    osc(t,d,{type='sine',f,f1,ft=d,g=.5,a=.003,det=0,lp,lp1,q=1,out=c.destination}){
      const o=c.createOscillator();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+ft);
      const e=env(t,d,g,a,out);o.connect(lp?filt(t,d,'lowpass',lp,lp1,q,e):e);o.start(t);o.stop(t+d+.02)},
    noise(t,d,{type='highpass',f,f1,q=.7,g=.5,a=.002,out=c.destination}){
      const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.connect(filt(t,d,type,f,f1,q,env(t,d,g,a,out)));s.start(t,rnd());s.stop(t+d+.02)},
    kick(t,g=1){k.osc(t,.5,{f:170,f1:44,ft:.11,g});k.osc(t,.03,{type:'square',f:900,f1:200,g:g*.22})},
    snare(t,g=.6){k.noise(t,.22,{f:1400,g});k.osc(t,.14,{type:'triangle',f:240,f1:150,g:g*.9})},
    clap(t,g=.6){for(const x of[0,.012,.026])k.noise(t+x,x>.02?.24:.03,{type:'bandpass',f:1500,q:1.1,g:g*1.6})},
    hat(t,g=.18,d=.05){k.noise(t,d,{f:8200,g})},
    crash(t,g=.4,d=1.7){k.noise(t,d,{f:4200,g});k.noise(t,d*.6,{type:'bandpass',f:6800,q:2,g});for(const f of[2113,3271,4397,5519])k.osc(t,d*.55,{type:'square',f,g:g*.035})},
    wob(t,d,n,rate,{g=.42,out=c.destination}={}){
      const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.008);e.gain.setValueAtTime(g,t+d-.03);e.gain.linearRampToValueAtTime(0,t+d);e.connect(out);
      const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=9;f.frequency.value=950;f.connect(e);
      const l=c.createOscillator(),lg=c.createGain();l.type='sine';l.frequency.value=rate;lg.gain.value=820;l.connect(lg).connect(f.frequency);
      for(const[type,m,det]of[['sawtooth',1,-9],['sawtooth',1,9],['square',2,4],['sawtooth',4,0]]){const o=c.createOscillator();o.type=type;o.frequency.value=hz(n)*m;o.detune.value=det;o.connect(f);o.start(t);o.stop(t+d)}
      l.start(t);l.stop(t+d);k.osc(t,d,{f:hz(n),g:g*.9,out})},
  };
  return k;
}

const bell=(k,t,d,n,g)=>{k.osc(t,d,{f:hz(n),g});k.osc(t,d*.5,{f:hz(n)*2.76,g:g*.35});k.osc(t,d*.25,{f:hz(n)*5.4,g:g*.16})};
const wood=(k,t,n,g)=>{k.osc(t,.32,{f:hz(n),g});k.osc(t,.07,{f:hz(n)*3.9,g:g*.5});k.noise(t,.02,{type:'bandpass',f:2500,g:g*.4})};
const blip=(k,t,n,g)=>k.osc(t,.09,{f:hz(n),f1:hz(n)*2.3,ft:.07,g});
const tom=(k,t,f,g)=>{k.osc(t,.3,{f:f*1.7,f1:f,ft:.06,g});k.noise(t,.03,{f:1800,g:g*.25})};
/* A sung vowel: saw through three formants */
function sing(k,t,d,n,vowel,g){
  const F={a:[800,1200,2700],o:[430,820,2600],e:[420,1950,2700]}[vowel],c=k.c;
  for(const[i,f]of F.entries()){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=9;b.connect(c.destination);
    for(const det of[-9,8])k.osc(t,d,{type:'sawtooth',f:hz(n)*.97,f1:hz(n),ft:.05,det,g:g*[1,.75,.3][i],a:.025,out:b})}
}

/* ---------- Nine songs. Whoever is woken first picks theirs, and everyone who joins plays along to it ----------
   n beats in a bar, sw swing, ch four chords, bs bass notes. Then who plays when, in beats:
   k kick, s snare (sg how hard), hs hi-hat step, t toms, ar bell pattern [step, chord tones], mr + mc pipe rhythm and tune,
   jp jellyfish pulses, bp bass [when, length, 0 root 1 fifth 2 octave, wobble], fp bubbles, fb bongos, vp choir, vm marimba, cp castanets, gp guitar */
const SONGS={
  octopus:{bpm:112,n:4,sw:0,ch:[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,64]],bs:[33,29,36,31],  // dance party
    k:[0,1,2,3],s:[1,3],sg:.6,hs:.25,t:[[.75,190],[1.5,150],[1.75,150],[2.5,230],[2.75,120]],ar:[.25,[0,2,1,3,2,1]],mr:[[0,.7],[.75,.7],[1.5,1.2],[3,.5],[3.5,.5]],mc:'01321',jp:[.5,1.5,2.5,3.5],
    bp:[[0,.9,0,2],[1.5,.45,0,4],[2,.9,0,3],[3,.45,1,4],[3.5,.45,2,6]],fp:[0,.75,1.5,2,2.75,3.5],fb:[.5,1.25,1.75,2.5,3.25],vp:[[0,.45,'a'],[.75,.45,'a'],[1.5,.9,'o']],vm:[2.5,2.75,3,3.25,3.5,3.75],cp:[0,.75,1,1.5,2,2.75,3,3.5,3.75],gp:[[0,.9,0],[1,.2,0],[1.25,.2,0],[1.5,.7,0],[2.25,.2,0],[2.5,.7,12],[3.25,.2,0],[3.5,.45,0]]},
  star:{bpm:100,n:3,sw:0,ch:[[60,64,67,72],[57,60,65,69],[57,60,64,69],[55,59,62,67]],bs:[36,29,33,31],  // music-box waltz
    k:[0],s:[1,2],sg:.22,hs:1,t:[[2.5,200]],ar:[.5,[0,1,2,3,2,1]],mr:[[0,1.6],[2,.9]],mc:'2312',jp:[1,2],
    bp:[[0,1.5,0,1],[2,.8,1,2]],fp:[1,1.5,2],fb:[0,1,2],vp:[[0,1.5,'o'],[2,.8,'a']],vm:[1,1.5,2,2.5],cp:[1,2,2.5],gp:[[0,.9,0],[1,.3,12],[2,.3,12]]},
  jelly:{bpm:78,n:4,sw:.6,ch:[[57,60,64,65],[55,59,62,64],[53,57,60,62],[55,59,60,64]],bs:[29,28,38,36],  // slow and dreamy
    k:[0,1.75,2.5],s:[1,3],sg:.45,hs:.5,t:[],ar:[.5,[3,1,2,0,1,2]],mr:[[.5,1.4],[2.5,1.2]],mc:'321',jp:[0,1,2,3],
    bp:[[0,1.4,0,1],[2.5,1.2,1,1]],fp:[.75,1.5,3.25],fb:[1.5,2.75,3.5],vp:[[0,1.8,'o'],[2,1.8,'a']],vm:[.5,1,1.5,3],cp:[1,3,3.25,3.5],gp:[[0,1.8,0],[2.5,1.2,0]]},
  turtle:{bpm:84,n:4,sw:.35,ch:[[60,64,67,72],[57,60,65,69],[55,59,62,67],[57,60,65,69]],bs:[36,29,31,29],  // lazy reggae
    k:[2],s:[2],sg:.6,hs:.5,t:[[3.5,150],[3.75,120]],ar:[.5,[2,3,1,2,0,1,2,1]],mr:[[0,.4],[.5,.4],[1,.9],[2.5,1.2]],mc:'2321',jp:[1,3],
    bp:[[0,.45,0,2],[.75,.4,0,2],[1.5,.45,1,2],[2.5,.9,0,3]],fp:[1,3],fb:[.5,1.5,1.75,2.5,3.5],vp:[[.5,.3,'e'],[1.5,.3,'e'],[2.5,1.2,'o']],vm:[0,.5,1,2],cp:[.5,1.5,2.5,3.5,3.75],gp:[[1,.2,12],[1.5,.2,12],[3,.2,12],[3.5,.2,12]]},
  fish:{bpm:132,n:4,sw:0,ch:[[57,60,62,65],[55,59,62,65],[55,59,60,64],[57,61,64,67]],bs:[38,31,36,33],  // samba
    k:[0,1.75,2,3.75],s:[.5,1.25,2.5,3],sg:.35,hs:.25,t:[[1,110],[3,110],[1.5,260],[3.25,260],[3.5,260]],ar:[.25,[0,3,1,2]],mr:[[0,.4],[.75,.4],[1.5,.4],[2,.9],[3.25,.6]],mc:'3212303',jp:[0,.75,1.5,2.5,3.25],
    bp:[[0,.7,0,2],[.75,.24,1,2],[1,.7,1,3],[2,.7,0,2],[2.75,.24,1,2],[3,.7,1,3]],fp:[0,.5,.75,1.5,2,2.5,3.25,3.5],fb:[.25,.75,1,1.75,2.25,2.75,3,3.75],vp:[[0,.3,'e'],[.75,.3,'a'],[1.5,.3,'e'],[2.5,1,'a']],vm:[0,.75,1.5,2,2.75,3.5],cp:[0,.75,1.5,2.5,3],gp:[[0,.3,0],[.75,.3,0],[1.5,.4,0],[2.5,.3,0],[3.25,.4,0]]},
  tubes:{bpm:104,n:4,sw:0,ch:[[52,55,59,64],[55,59,62,67],[54,57,62,66],[52,55,59,64]],bs:[40,31,38,40],  // mountain gallop
    k:[0,1,2,3],s:[.5,.75,1.5,1.75,2.5,2.75,3.5,3.75],sg:.2,hs:.5,t:[[0,100],[2,100]],ar:[.5,[3,2,1,2]],mr:[[0,.5],[.5,.25],[.75,.25],[1,.9],[2,.5],[2.5,.25],[2.75,.25],[3,.9]],mc:'32343212',jp:[.5,1.5,2.5,3.5],
    bp:[[0,.8,0,1],[1,.4,1,2],[2,.8,0,1],[3,.4,1,2]],fp:[.5,1.5,2.5,3.5,3.75],fb:[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3],vp:[[0,.4,'e'],[1,.4,'e'],[2,1.6,'o']],vm:[0,.5,.75,1,2,2.5,2.75,3],cp:[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3],gp:[[0,.3,0],[.5,.2,0],[.75,.2,0],[1,.7,0],[2,.3,0],[2.5,.2,0],[2.75,.2,0],[3,.7,0]]},
  coral:{bpm:118,n:4,sw:1,ch:[[58,63,67,70],[60,63,67,70],[56,60,63,68],[58,62,65,70]],bs:[39,36,32,34],  // swinging doo-wop
    k:[0,2,2.5],s:[1,3],sg:.5,hs:.5,t:[[3.5,180]],ar:[.5,[0,1,2,3,2,1,0,1]],mr:[[0,.9],[1,.5],[1.5,.4],[2,1.5]],mc:'2321012',jp:[0,1,2,3],
    bp:[[0,.9,0,1],[1,.9,1,1],[2,.9,2,1],[3,.9,1,1]],fp:[.5,1.5,2.5,3.5],fb:[0,.5,1.5,2,2.5,3.5],vp:[[0,.6,'o'],[1.5,.35,'a'],[2,.9,'a'],[3.5,.35,'o']],vm:[1,1.5,3,3.5],cp:[1,3,3.5],gp:[[0,.3,0],[.5,.2,0],[1,.3,12],[1.5,.2,12],[2,.3,0],[2.5,.2,0],[3,.3,12],[3.5,.2,12]]},
  rock:{bpm:144,n:4,sw:0,ch:[[57,61,64,69],[57,61,64,69],[57,62,66,69],[56,59,64,68]],bs:[33,33,38,40],  // rock and roll
    k:[0,2,2.5],s:[1,3],sg:.9,hs:.5,t:[[3.5,200],[3.75,150]],ar:[.5,[0,1,2,3]],mr:[[0,.4],[.5,.4],[1,.9],[2.5,.4],[3,.9]],mc:'01232',jp:[0,1.5],
    bp:[[0,.45,0,2],[.5,.45,0,2],[1,.45,0,2],[1.5,.45,0,2],[2,.45,1,2],[2.5,.45,1,2],[3,.45,2,2],[3.5,.45,1,2]],fp:[1,1.5,3],fb:[.5,1.5,2,3.5],vp:[[0,.4,'e'],[1,.4,'e'],[2,1.5,'a']],vm:[.5,1.5,2.5,3,3.5],cp:[1,1.5,3,3.25,3.5],gp:[[0,.4,0],[.5,.2,0],[1,.4,0],[1.5,.2,0],[2,.9,0],[3,.4,12],[3.5,.4,0]]},
  scallop:{bpm:116,n:4,sw:0,ch:[[57,60,64,69],[55,59,62,67],[53,57,60,65],[56,59,64,68]],bs:[33,31,29,40],  // Spanish tango
    k:[0,1.5,3],s:[2,3.5],sg:.35,hs:.5,t:[[1.5,170],[3,130]],ar:[.25,[3,2,1,0]],mr:[[0,1.4],[1.5,.25],[1.75,.25],[2,.9],[3,.9]],mc:'34321',jp:[0,1.5,2,3],
    bp:[[0,1.2,0,1],[1.5,.45,1,3],[2,.9,2,2],[3,.9,1,2]],fp:[.75,1.5,2.75,3.5],fb:[0,1.5,2,3],vp:[[0,1.4,'a'],[2,.4,'e'],[3,.8,'o']],vm:[1.5,2,2.25,2.5,3],cp:[0,.5,.75,1,1.5,2,2.5,2.75,3,3.5],gp:[[0,1.2,0],[1.5,.3,0],[2,.3,0],[3,.7,0]]}
};
const tune=s=>{s.LOOP=Math.round(16*s.n/4*60/s.bpm*SR)/SR;s.B=s.LOOP/(4*s.n);
  s.at=(bar,x)=>{const i=Math.floor(x),f=x-i,m=.5+s.sw/6;return(bar*s.n+i+(f<.5?f*2*m:m+(f-.5)*2*(1-m)))*s.B}}; // swing pushes the off-beats late
Object.values(SONGS).forEach(tune);

/* ---------- Nine players: each one's part in whichever song is on ---------- */
const bars=f=>{for(let b=0;b<4;b++)f(b)};
const steps=(s,d)=>Array.from({length:Math.round(s.n/d)},(_,i)=>i*d);
const PLAY={
  octopus(k,s){bars(b=>{for(const x of s.k)k.kick(s.at(b,x),1);for(const x of s.s){k.snare(s.at(b,x),s.sg);if(s.sg>.4)k.clap(s.at(b,x),s.sg*.7)}
      for(const x of steps(s,s.hs))k.hat(s.at(b,x),x%1==.5?.32:x%.5?.1:.18,x%1==.5?.12:.05);for(const[x,f]of s.t)tom(k,s.at(b,x),f,.45)});
    for(let i=0;i<4;i++)tom(k,s.at(3,s.n-1+i*.25),[260,210,160,115][i],.6);k.crash(0,.16,1.6)},
  star(k,s){let i=0;const[d,p]=s.ar;bars(b=>{for(const x of steps(s,d)){const u=p[i%p.length];bell(k,s.at(b,x),.55,s.ch[b][u]+(i%3?12:24),i%3?.17:.32);i++}bell(k,s.at(b,0),1.4,s.ch[b][(b*3+2)%4]+24,.42);if(s.n>3)bell(k,s.at(b,2.5),1.2,s.ch[b][(b+1)%4]+24,.3)})},
  jelly(k,s){const c=k.c;bars(b=>{const e=s.at(b,s.n);
      for(const n of s.ch[b])for(const det of[-11,9]){const o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain(),t0=s.at(b,0);o.type='sawtooth';o.frequency.value=hz(n);o.detune.value=det;f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(320,t0);v.gain.setValueAtTime(0,t0);
        s.jp.forEach((x,i)=>{const t=s.at(b,x),z=Math.min(e,s.at(b,s.jp[i+1]??s.n))-.02;if(t>t0){f.frequency.setValueAtTime(320,t);v.gain.setValueAtTime(.02,t)}f.frequency.linearRampToValueAtTime(2400,t+.07);v.gain.linearRampToValueAtTime(.13,t+.05);f.frequency.linearRampToValueAtTime(320,z);v.gain.linearRampToValueAtTime(.02,z)});
        v.gain.linearRampToValueAtTime(0,e);o.connect(f).connect(v).connect(c.destination);o.start(t0);o.stop(e)}
      const n=s.ch[b][[2,3,1,2][b]]+12,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),v=c.createGain(),t=s.at(b,0);   // theremin, one long note a bar
      o.frequency.setValueAtTime(hz(n-2),t);o.frequency.exponentialRampToValueAtTime(hz(n),t+.14);l.frequency.value=5.6;lg.gain.value=hz(n)*.02;l.connect(lg).connect(o.frequency);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2,t+.1);v.gain.setValueAtTime(.2,e-.2);v.gain.linearRampToValueAtTime(0,e);o.connect(v).connect(c.destination);o.start(t);l.start(t);o.stop(e);l.stop(e)})},
  turtle(k,s){bars(b=>{for(const[x,d,q,w]of s.bp)k.wob(s.at(b,x),d*s.B,s.bs[b]+[0,7,12][q],w/s.B,{g:.4});k.osc(s.at(b,s.bp[0][0]),s.B*1.3,{f:hz(s.bs[b]),g:.6})})},
  fish(k,s){let i=0;bars(b=>{for(const x of s.fp)blip(k,s.at(b,x),s.ch[b][i++*3%4]+24,.5);for(const x of steps(s,s.hs/2<.25?.25:s.hs/2))k.noise(s.at(b,x),.045,{f:6000,g:x%1==.5?.28:.12});s.fb.forEach((x,j)=>tom(k,s.at(b,x),j%2?330:420,.36))})},
  coral(k,s){bars(b=>{for(const[x,d,v]of s.vp)for(const n of s.ch[b].slice(0,3))sing(k,s.at(b,x),d*s.B,n,v,.5);s.vm.forEach((x,i)=>wood(k,s.at(b,x),s.ch[b][[0,1,2,3,2,1,2,3][i]]+12,.5))})},
  tubes(k,s){let i=0;const pipe=(t,d,n,g)=>{k.osc(t,d,{f:hz(n)*.985,f1:hz(n),ft:.05,g,a:.03});k.osc(t,d*.9,{type:'triangle',f:hz(n)*2,g:g*.2,a:.03});k.noise(t,d*.7,{type:'bandpass',f:hz(n)*2,q:3,g:g*.5,a:.012})};
    bars(b=>{for(const[x,d]of s.mr){const q=+s.mc[i++%s.mc.length],n=s.ch[b][q%4]+(q>3?24:12);pipe(s.at(b,x),Math.max(.2,d*s.B*1.25),n,.5);pipe(s.at(b,x)+.01,Math.max(.2,d*s.B*1.1),n-12,.2)}})},
  scallop(k,s){const clack=(t,g)=>{k.osc(t,.045,{f:1500,f1:1150,ft:.03,g});k.osc(t,.03,{f:2750,g:g*.5});k.noise(t,.018,{type:'bandpass',f:3200,g:g*.9})};
    bars(b=>{for(const x of s.cp)clack(s.at(b,x),x%1?.6:.9);if(b%2)for(let i=0;i<4;i++)clack(s.at(b,s.n-.5+i*.125),.35+i*.13);bell(k,s.at(b,s.n-1.5),.9,s.ch[b][2]+24,.4)})},
  rock(k,s){const c=k.c,sh=c.createWaveShaper(),lp=c.createBiquadFilter(),hp=c.createBiquadFilter();sh.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*7));lp.type='lowpass';lp.frequency.value=3000;hp.type='highpass';hp.frequency.value=110;sh.connect(lp).connect(hp).connect(c.destination);
    bars(b=>{const r=s.bs[b]<36?s.bs[b]+12:s.bs[b];for(const[x,d,q]of s.gp)for(const m of[0,7,12])for(const det of[-6,6])k.osc(s.at(b,x),d*s.B,{type:'sawtooth',f:hz(r+q+m),det,g:d>.35?.24:.17,lp:d>.35?4200:q?2200:900,out:sh})})}
};
const GAIN={octopus:.95,star:.62,jelly:.62,turtle:.72,fish:.62,coral:.72,tubes:.62,scallop:.6,rock:.5}, snd={}; window.__snd=snd;
/* Rendered once round plus the ringing tail, which is folded back onto the start so the loop has no seam */
async function render(song,id){
  const s=SONGS[song],n=Math.round(s.LOOP*SR),c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,n+2*SR,SR);
  PLAY[id](kit(c),s);
  const d=(await c.startRendering()).getChannelData(0),b=c.createBuffer(1,n,SR),o=b.getChannelData(0);
  o.set(d.subarray(0,n));for(let i=n;i<d.length;i++)o[i-n]+=d[i];
  let p=0,q=0;for(const x of o){p=Math.max(p,Math.abs(x));q+=x*x}
  const v=Math.min(3.2/p,.24/Math.sqrt(q/n));for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*v);   // even loudness, soft peaks
  snd[song+':'+id]=b;
}
return{SR,SONGS,PLAY,GAIN,snd,render,TONE:{hz,bars,steps,bell,blip,tom,tune}}})();
