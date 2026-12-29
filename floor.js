/* ---------- everybody dance: dance songs for all, a groove that arrives as more wake up, and the drops ---------- */
{
const {hz,bars,steps,tune}=TONE,four=[0,1,2,3],off=[.5,1.5,2.5,3.5];
const octave=[[0,.3,0,2],[.5,.3,2,2],[1,.3,0,2],[1.5,.3,2,2],[2,.3,0,2],[2.5,.3,2,2],[3,.3,1,2],[3.5,.3,2,2]],bounce=[[.5,.42,0,2],[1.5,.42,0,2],[2.5,.42,0,2],[3,.2,2,4],[3.5,.42,1,2]];
const NEW={
  octopus:{bpm:120},
  jelly:{bpm:118},
  tubes:{bpm:128,k:[0,1,2,3,3.25],s:[1,3],hs:.25}, // still strange on top, but steady underneath
  fish:{bpm:120,n:4,sw:0,ch:[[57,60,64,67],[54,57,60,64],[55,59,62,67],[52,55,59,64]],bs:[33,38,31,40],vo:'1312',  // disco
    k:four,s:[1,3],sg:.6,hs:.25,t:[[3.5,230],[3.75,170]],ar:[.5,[0,2,3,2,1,2,3,1]],mr:[[0,.3],[.5,.3],[.75,.6],[2,.3],[2.5,1.2]],mc:'3231203',jp:off,
    bp:octave,fp:[0,.5,.75,1.5,2,2.5,2.75,3.5],fb:[.25,.75,1.5,1.75,2.25,2.75,3.5,3.75],vp:[[0,.3,'a'],[.75,.3,'a'],[1.5,.3,'e'],[2.5,1.2,'a']],vm:[0,.75,1.5,2,2.75,3.5],cp:[.5,1,1.5,2.5,3,3.25,3.5],gp:[[.5,.2,0],[.75,.2,12],[1.5,.2,0],[2.5,.2,0],[2.75,.2,12],[3.5,.2,0]]},
  star:{bpm:132,n:4,sw:0,ch:[[57,60,64,69],[53,57,60,65],[55,60,64,67],[55,59,62,67]],bs:[33,29,36,31],vo:'0202',  // sparkly trance
    k:four,s:[1,3],sg:.5,hs:.5,t:[[3.75,190]],ar:[.25,[0,2,3,2,1,3,2,3]],mr:[[0,.7],[.75,.7],[1.5,1.2],[3,.8]],mc:'3231',jp:off,
    bp:[[.25,.2,0,2],[.5,.2,0,2],[.75,.2,0,2],[1.25,.2,0,2],[1.5,.2,0,2],[1.75,.2,0,2],[2.25,.2,0,2],[2.5,.2,0,2],[2.75,.2,0,2],[3.25,.2,2,2],[3.5,.2,2,2],[3.75,.2,1,2]],fp:[.5,1.25,2,2.75,3.5],fb:[.5,1.5,2.25,2.5,3.5],vp:[[0,1.8,'o'],[2,.8,'a'],[3,.8,'a']],vm:[0,.75,1.5,2.25,3],cp:[1,1.75,2.5,3,3.5],gp:[[0,1.4,0],[1.5,.4,0],[2,1.4,0],[3.5,.4,12]]},
  grass:{bpm:126,n:4,sw:0,ch:[[52,55,59,64],[55,59,62,67],[54,57,62,66],[57,60,64,69]],bs:[40,31,38,33],vo:'0321',  // festival gallop
    k:four,s:[1,3],sg:.7,hs:.5,t:[[3,150],[3.5,190],[3.75,230]],ar:[.5,[3,2,1,2,3,1,2,1]],mr:[[0,.45],[.5,.22],[.75,.22],[1,.9],[2,.45],[2.5,.22],[2.75,.22],[3,.45],[3.5,.45]],mc:'323432123',jp:off,
    bp:bounce,fp:[.5,1.5,2.5,3.5,3.75],fb:[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3],vp:[[0,.4,'e'],[1,.4,'e'],[2,.4,'e'],[3,.8,'a']],vm:[0,.5,.75,1,2,2.5,2.75,3],cp:[.5,.75,1.5,1.75,2.5,2.75,3.5,3.75],gp:[[0,.3,0],[.5,.2,0],[.75,.2,0],[1,.7,0],[2,.3,0],[2.5,.2,0],[2.75,.2,0],[3,.7,12]]},
  coral:{bpm:124,n:4,sw:.9,ch:[[57,60,64,69],[57,60,62,66],[53,57,60,65],[56,59,62,64]],bs:[33,38,29,40],vo:'1303',  // electro swing
    k:four,s:[1,3],sg:.65,hs:.5,t:[[3.5,200]],ar:[.5,[0,1,2,3,2,1,0,1]],mr:[[0,.9],[1,.4],[1.5,.4],[2,.4],[2.5,1.2]],mc:'2321312',jp:[.5,1.5,2.5,3.5],
    bp:[[0,.45,0,1],[1,.45,1,1],[2,.45,2,1],[2.5,.3,1,2],[3,.45,1,1],[3.5,.3,0,2]],fp:[.5,1.5,2.5,3.5],fb:[0,.5,1.5,2,2.5,3.5],vp:[[0,.3,'a'],[.5,.3,'a'],[1.5,.4,'o'],[2.5,.3,'a'],[3,.8,'a']],vm:[0,.5,1,1.5,2.5,3,3.5],cp:[.5,1.5,2,2.5,3.5],gp:[[.5,.2,12],[1.5,.2,12],[2.5,.2,12],[3.5,.2,12]]},
  rock:{bpm:140,k:[0,1,2,2.5,3],hs:.5}, // rock and roll with a kick on every beat
  scallop:{bpm:125,n:4,sw:.25,ch:[[55,58,62,65],[55,58,62,67],[56,60,63,67],[53,57,60,63]],bs:[31,31,32,29],vo:'1331',  // click-clack tech house
    k:four,s:[1,3],sg:.5,hs:.25,t:[[2.75,150],[3.5,110]],ar:[.75,[3,1,2,0,3]],mr:[[0,.3],[.75,.3],[1.75,.3],[2.5,.9]],mc:'3132',jp:[.75,1.5,2.75,3.5],
    bp:[[.5,.2,0,2],[.75,.2,0,4],[1.5,.3,2,2],[2.25,.2,0,4],[2.5,.3,0,2],[3.25,.2,1,4],[3.5,.3,2,2]],fp:[.25,.75,1.5,2.25,2.75,3.5],fb:[.75,1.25,1.75,2.75,3.25,3.75],vp:[[.5,.2,'e'],[1.5,.2,'e'],[2.75,.2,'a'],[3.5,.4,'a']],vm:[.75,1.5,1.75,2.75,3.5],cp:[.25,.5,.75,1.25,1.5,2,2.25,2.75,3.25,3.5],gp:[[.5,.2,0],[1.5,.2,0],[2.25,.2,12],[2.5,.2,0],[3.5,.2,12]]}};
for(const id in NEW)SONGS[id]={...SONGS[id],...NEW[id]};
for(const id of['scallop2','scallop3'])SONGS[id]={...SONGS.scallop};
for(const id in SONGS){SONGS[id].home=id;tune(SONGS[id])}

// the groove that slips in once three are awake
PLAY.floor=(k,s)=>bars(b=>{const T=x=>s.at(b,x);
  {for(const x of s.k)k.kick(T(x),x%1?.45:.8);for(const x of s.s)k.clap(T(x),.36);for(const x of steps(s,.5))k.hat(T(x),x%1?.26:.09,x%1?.11:.04);if(b===3)for(let i=0;i<4;i++)k.snare(T(3+i/4),.12+.08*i)}
  for(const[x,d,q]of s.bp){const n=(s.bs[b]<31?s.bs[b]+12:s.bs[b])+[0,7,12][q];k.osc(T(x),d*s.B+.05,{type:'sawtooth',f:hz(n),g:.2,lp:1400,lp1:200,q:4});k.osc(T(x),d*s.B+.05,{f:hz(n),g:.3})}});
// the club trick: everything breathes with the kick
const DUCK={star:.65,jelly:.65,turtle:.75,fish:.75,coral:.65,tubes:.65,rock:.65,grass:.65};
for(const id in DUCK){const play=PLAY[id];PLAY[id]=(k,s)=>{if(s.dnb)return play(k,s);const c=k.c,p=c.createGain();p.connect(c.destination);for(let b=0;b<6;b++)for(const x of four){const t=s.at(b,x);p.gain.setValueAtTime(DUCK[id],t);p.gain.linearRampToValueAtTime(1,t+s.B*.55)}
  Object.defineProperty(c,'destination',{value:p,configurable:true});play(k,s);delete c.destination}}

/* ---------- the drop ---------- */
const drive=(k,amt,g,hp=40)=>{const c=k.c,i=c.createGain(),w=c.createWaveShaper(),h=c.createBiquadFilter(),o=c.createGain();w.curve=Float32Array.from({length:1025},(_,j)=>Math.tanh((j/512-1)*amt));h.type='highpass';h.frequency.value=hp;o.gain.value=g;i.connect(w).connect(h).connect(o).connect(c.destination);return i};
// beats 0 to 8 climb: a siren, a rush of air and a snare roll that doubles and doubles. Beat 8 is the slam
PLAY.build=(k,s)=>{const B=s.B,c=k.c,end=7.5*B,n=s.ch[0][0]+12;
  for(const[m,det]of[[1,-14],[1,14],[1.5,0]]){const o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain();o.type='sawtooth';o.detune.value=det;o.frequency.setValueAtTime(hz(n)*m,0);o.frequency.exponentialRampToValueAtTime(hz(n)*m*4,end);f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(400,0);f.frequency.exponentialRampToValueAtTime(7000,end);v.gain.setValueAtTime(.02,0);v.gain.linearRampToValueAtTime(.16,end);v.gain.linearRampToValueAtTime(0,end+.02);o.connect(f).connect(v).connect(c.destination);o.start(0);o.stop(end+.03)}
  k.noise(0,end,{type:'bandpass',f:500,f1:9000,q:1.2,g:.4,a:end*.97});
  for(let x=0;x<7.5;x+=x<4?.5:x<6?.25:.125){k.snare(x*B,.12+.5*(x/7.5)**2);k.clap(x*B,.05+.25*(x/7.5)**2)}
  const t=8*B,out=drive(k,3,.75);k.osc(t,2.4,{f:150,f1:34,ft:.5,g:1.1,out});k.osc(t,.5,{type:'triangle',f:320,f1:60,ft:.18,g:.8,out});k.noise(t,.3,{type:'lowpass',f:3000,f1:200,g:1,out});k.crash(t,.6,2.6);k.noise(t,3,{type:'bandpass',f:7000,f1:500,q:.8,g:.35})};
// [beat, length, wobbles, 0 root 1 fifth 2 octave]
const RIFF={
  growl:['0:.7:3:0 .75:.25:0:2 1:.45:6:0 1.5:.45:4:0 2.25:.25:0:2 2.5:.7:8:0 3.25:.25:0:1 3.5:.45:3:0','0:.45:4:0 .5:.45:8:0 1.25:.25:0:2 1.5:.95:2:0 2.75:.25:0:1 3:.2:0:0 3.25:.2:0:0 3.5:.2:0:2 3.75:.2:0:2'],
  horn:['0:.3:0:0 .75:.3:0:0 1.5:.3:0:2 2:.3:0:0 2.75:.3:0:1 3.5:.3:0:2','0:.3:0:0 .75:.3:0:0 1.5:.3:0:2 2.25:.3:0:1 2.75:.2:0:1 3:.2:0:2 3.25:.2:0:2 3.5:.4:4:0'],
  roll:['0:.95:3:0 1.25:.45:6:0 1.75:.7:4:2 2.5:.45:8:0 3:.45:6:1 3.5:.45:4:0','0:.45:8:0 .5:.45:8:0 1.25:.7:4:2 2:.45:6:0 2.5:.95:2:1 3.5:.45:8:0'],
  jump:['.25:.2:0:0 .5:.3:0:2 1.25:.2:0:0 1.5:.3:0:2 2.25:.2:0:0 2.5:.3:4:2 3.25:.2:0:1 3.5:.4:4:2','.25:.2:0:0 .5:.3:0:2 1.25:.2:0:0 1.5:.3:0:2 2:.45:4:0 2.5:.45:6:0 3:.45:8:0 3.5:.45:3:2']};
const STYLE={octopus:'horn',star:'horn',grass:'horn',crab:'roll',tubes:'growl',rock:'growl',scallop:'growl',scallop2:'growl',scallop3:'growl',jelly:'jump',turtle:'jump',fish:'jump',coral:'jump'};
PLAY.drop=(k,s)=>{const c=k.c,style=STYLE[s.home],fat=drive(k,2.6,.8),dirt=drive(k,7,.42,80),air=c.createGain();air.connect(c.destination);
  const hits=s.dnb?[0,2.5]:four;
  bars(b=>{const T=x=>s.at(b,x);for(const x of hits){const t=T(x);k.osc(t,.42,{f:210,f1:46,ft:.09,g:1.1,out:fat});k.osc(t,.02,{type:'square',f:1800,f1:300,g:.3,out:fat});air.gain.setValueAtTime(.15,t);air.gain.linearRampToValueAtTime(1,t+s.B*.6)}
    for(const x of[1,3]){k.snare(T(x),.75);k.clap(T(x),.6);k.osc(T(x),.12,{type:'triangle',f:360,f1:180,g:.5})}
    for(const x of off)k.hat(T(x),.4,.13);for(const x of steps(s,.25))k.hat(T(x),.12,.03);if(b===0)k.crash(0,.4,2);if(b===3)for(let i=0;i<8;i++)k.snare(T(3+i/8),.2+.06*i);
    const r=s.bs[b]<31?s.bs[b]+12:s.bs[b];
    for(const w of RIFF[style][b%2].split(' ')){const[x,d,rate,q]=w.split(':').map(Number),t=T(x),L=d*s.B,n=r+[0,7,12][q];
      if(rate)k.wob(t,L,n,rate/s.B,{g:.6,out:dirt});else for(const det of[-15,0,15])k.osc(t,L,{type:'sawtooth',f:hz(n)*2.2,f1:hz(n)*2,ft:.04,det,g:.4,lp:style==='horn'?5200:2600,lp1:500,q:4,out:dirt});
      k.osc(t,L+.03,{f:hz(n),g:.7,out:fat})}
    if(style!=='growl'&&style!=='roll')for(const[x,d]of style==='horn'?[[0,.3],[.75,.3],[1.5,.3],[2,.3],[2.75,.3],[3.5,.3]]:[[0,.9],[1.5,.9],[2.5,1.4]])for(const n of s.ch[b])for(const det of[-19,2,20])k.osc(T(x),d*s.B+.08,{type:'sawtooth',f:hz(n+12),det,g:.066,a:.006,lp:6500,lp1:2500,out:air})})};
Object.assign(GAIN,{floor:.5,build:.36,drop:1.55});
}
