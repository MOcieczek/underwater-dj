/* ---------- the turtle sings: no words, half opera and half house diva ---------- */
{
const {hz,bars,steps,bell,blip,tom,tune}=TONE;
const VOW={a:[[850,1],[1250,.55],[2900,.32],[3700,.16]],o:[[480,1],[840,.5],[2800,.2],[3500,.08]],e:[[500,1],[1950,.42],[2850,.34],[3700,.16]],u:[[360,1],[760,.3],[2700,.1],[3400,.04]]};
// one long breath: the pitch glides from note to note, the vowel melts, and vibrato grows on held notes
function diva(k,notes,out,g=1){
  const c=k.c,t0=notes[0][0],end=Math.max(...notes.map(n=>n[0]+n[1]))+.3,amp=c.createGain(),src=c.createGain(),vib=c.createOscillator(),deep=c.createGain();
  vib.frequency.value=5.7;deep.gain.value=0;vib.connect(deep);amp.gain.setValueAtTime(0,t0);amp.connect(out);
  const os=[[-9,.3],[0,.42],[8,.3]].map(([det,q])=>{const o=c.createOscillator(),v=c.createGain();o.type='sawtooth';o.detune.value=det;v.gain.value=q;deep.connect(o.detune);o.connect(v).connect(src);o.frequency.setValueAtTime(hz(notes[0][2])*.94,t0);return o});
  k.noise(t0,end-t0,{type:'bandpass',f:3200,q:.6,g:.05,a:.1,out:src});
  const f=[0,1,2,3].map(i=>{const b=c.createBiquadFilter(),v=c.createGain();b.type='bandpass';b.Q.value=[7,9,11,12][i];src.connect(b).connect(v).connect(amp);return{b,v}});
  notes.forEach(([t,d,n,w],j)=>{const h=hz(n),next=notes[j+1],joined=next&&next[0]-(t+d)<.03;
    for(const o of os)o.frequency.setTargetAtTime(h,t,d<.16?.008:.028);
    f.forEach(({b,v},i)=>{const[q,l]=VOW[w][i],F=i?q:Math.max(q,h*1.03);b.frequency.setTargetAtTime(F,t,.03);v.gain.setTargetAtTime(l*2.2,t,.03)}); // a soprano lifts her first formant to meet the note
    amp.gain.setTargetAtTime(g*(d>.6?.85:1),t,d<.16?.006:.022);if(d>.6)amp.gain.setTargetAtTime(g*1.1,t+d*.35,d*.3);
    deep.gain.setTargetAtTime(4,t,.02);if(d>.4)deep.gain.setTargetAtTime(52,t+.18,.16);
    amp.gain.setTargetAtTime(joined?g*.7:0,t+d-(joined?.03:.02),joined?.012:.035)});
  for(const o of[...os,vib]){o.start(t0);o.stop(end+.2)}
}
// a hall, and an echo on the off-beat
function hall(k,B){const c=k.c,dry=c.createGain(),wet=c.createGain(),cv=c.createConvolver(),n=1.7*c.sampleRate|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let s=11;
  for(let i=0;i<n;i++){s=s*16807%2147483647;d[i]=(s/1073741823.5-1)*(1-i/n)**2.6*Math.min(1,i/400)}cv.buffer=b;wet.gain.value=.5;dry.connect(c.destination);dry.connect(cv).connect(wet).connect(c.destination);
  const e=c.createDelay(2),eg=c.createGain();e.delayTime.value=B*.75;eg.gain.value=.26;dry.connect(e).connect(eg).connect(c.destination);eg.connect(cv);return dry}
// [beat, length, chord tone, vowel]: a soaring line, chopped house stabs, the climb, and a run back down
const PHRASE=[
  [[0,1.5,1,'o'],[1.5,.5,2,'o'],[2,1.7,3,'a']],
  [[0,.2,3,'a'],[.5,.2,3,'a'],[.75,.2,2,'e'],[1.5,.2,3,'a'],[2,.2,2,'a'],[2.5,1.3,1,'o']],
  [[0,.75,2,'a'],[.75,.75,3,'e'],[1.5,2.2,4,'a']],
  [[0,.25,4,'a'],[.25,.25,3,'a'],[.5,.25,2,'a'],[.75,.25,3,'a'],[1,.25,2,'a'],[1.25,.25,1,'a'],[1.5,1,2,'o'],[2.75,.2,2,'e'],[3,.2,2,'a'],[3.5,.2,3,'a']]];
PLAY.grass=PLAY.tubes;SONGS.grass=SONGS.tubes;SONGS.tubes=SONGS.turtle; // the sea grass has the panpipes and the mountain gallop, the pipe coral the lazy reggae
PLAY.turtle=(k,s)=>{const room=hall(k,s.B);bars(b=>{const line=PHRASE[+s.vo[b]].filter(q=>q[0]<s.n-.2).map(([x,d,q,w])=>{let n=s.ch[b][q%4]+(q>3?24:12);while(n>84)n-=12;const t=s.at(b,x);return[t,Math.min(d,s.n-x-.05)*s.B,n,w]});
  const runs=[];for(const q of line){const p=runs.at(-1),l=p?.at(-1);l&&q[0]-(l[0]+l[1])<.05?p.push(q):runs.push([q])}for(const r of runs)diva(k,r,room)})};
SONGS.turtle={bpm:124,n:4,sw:.12,ch:[[60,63,67,72],[56,60,63,68],[58,63,67,70],[58,62,65,70]],bs:[36,32,39,34],  // opera house
  k:[0,1,2,3],s:[1,3],sg:.5,hs:.5,t:[[3.75,180]],ar:[.5,[3,2,1,2,0,2,1,2]],mr:[[0,.7],[.75,.7],[1.5,.9],[2.5,1.2]],mc:'2321',jp:[0,.75,1.5,2.5,3.25],
  bp:[[.5,.42,0,2],[1.5,.42,0,2],[2.5,.42,0,2],[3.25,.2,2,2],[3.5,.42,1,4]],fp:[.75,1.75,2.5,3.5],fb:[.25,.75,1.5,2.25,2.75,3.5],vp:[[.5,.3,'o'],[1.5,.3,'o'],[2.5,.3,'a'],[3.25,.5,'a']],vm:[0,.75,1.5,2.25,3,3.5],cp:[0,.75,1.5,2,2.75,3.5],gp:[[.5,.3,0],[1.5,.3,0],[2.5,.3,0],[3.5,.35,12]]};
SONGS.seahorse={bpm:108,n:4,sw:0,ch:[[57,62,65,69],[58,62,65,70],[57,60,65,69],[55,60,64,67]],bs:[38,34,29,36],  // synth-pop at night
  k:[0,1,2,3],s:[1,3],sg:.7,hs:.25,t:[[3.5,190],[3.75,140]],ar:[.25,[0,2,3,2]],mr:[[0,1.4],[1.5,.9],[3,.9]],mc:'213',jp:[.5,1.5,2.5,3.5],
  bp:[[0,.45,0,2],[.5,.45,0,2],[1,.45,2,2],[1.5,.45,0,2],[2,.45,0,2],[2.5,.45,0,2],[3,.45,2,2],[3.5,.45,1,2]],fp:[.75,1.5,2.75,3.5],fb:[.5,1.25,2.5,3.25],vp:[[0,1.4,'o'],[2,.4,'a'],[2.75,.9,'a']],vm:[0,.75,1.5,2.25,3],cp:[1,1.75,2.5,3,3.5],gp:[[0,1.4,0],[1.5,.3,0],[2,1.4,0],[3.5,.35,12]]};
for(const id of['turtle','seahorse'])tune(SONGS[id]);

/* ---------- the pipe coral is a church organ: long low chords over a walking pedal ---------- */
PLAY.tubes=(k,s)=>{const c=k.c,room=hall(k,s.B*2),mix=c.createGain(),trem=c.createOscillator(),tg=c.createGain(),end=s.LOOP+.1;mix.connect(room);trem.frequency.value=5.2;tg.gain.value=.09;trem.connect(tg).connect(mix.gain);trem.start(0);trem.stop(end);
  const wave=(...a)=>c.createPeriodicWave(new Float32Array(a.length+1),Float32Array.from([0,...a])),flue=wave(1,.75,.4,.5,.08,.28,0,.22),reed=wave(1,.8,.62,.5,.34,.3,.2,.2,.12,.1);
  const pipe=(t,d,n,w,g,a=.03)=>{for(const det of[-4,5]){const o=c.createOscillator(),e=c.createGain();o.setPeriodicWave(w);o.frequency.value=hz(n);o.detune.value=det;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.setValueAtTime(g,t+Math.max(a,d-.05));e.gain.linearRampToValueAtTime(0,t+d+.06);o.connect(e).connect(mix);o.start(t);o.stop(t+d+.08)}k.noise(t,.06,{type:'bandpass',f:hz(n)*4,q:2,g:g*.5,out:mix})};
  bars(b=>{const t=s.at(b,0),L=s.n*s.B;for(const n of s.ch[b].slice(0,3))pipe(t,L-.04,n-12,flue,.09,.05);pipe(t,L-.04,s.bs[b]<34?s.bs[b]+12:s.bs[b],flue,.16,.05);
    for(const[x,d,q]of s.bp){const n=s.bs[b]+[0,7,12][q];pipe(s.at(b,x),d*s.B*.92,n<34?n+12:n,reed,.2,.015)}
    const top=s.ch[b][[3,2,3,1][b]];pipe(s.at(b,s.n/2),s.B*s.n/2-.05,top,flue,.07,.04)})};

/* ---------- the seahorse makes up a new tune every time it is asked ---------- */
const dice=a=>a[Math.random()*a.length|0],near=(a,x)=>a.reduce((p,q)=>Math.abs(q-x)<Math.abs(p-x)?q:p);
const BEATS={4:[[[0,1],[1,.5],[1.5,.5],[2,1.5]],[[0,.75],[.75,.75],[1.5,.5],[2,1],[3,.9]],[[0,.5],[.5,.5],[1,1],[2.5,.5],[3,.9]],[[.5,.5],[1,.5],[1.5,1],[2.5,.5],[3,.9]],[[0,1.5],[1.5,.5],[2,.5],[2.5,1.3]],[[0,.25],[.25,.25],[.5,.5],[1,1],[2,.25],[2.25,.25],[2.5,1.3]],[[0,.5],[.75,.5],[1.5,.5],[2.25,.5],[3,.9]],[[0,.5],[.5,.5],[1,.5],[1.5,.5],[2,2]]],
  3:[[[0,1],[1,.5],[1.5,.5],[2,.9]],[[0,1.5],[1.5,.5],[2,.9]],[[0,.5],[.5,.5],[1,1],[2,.9]],[[0,2],[2,.5],[2.5,.5]]]};
const compose=s=>{
  const all=[...new Set(s.ch.flat().map(n=>n%12))],apart=(p,q)=>Math.min((p-q+12)%12,(q-p+12)%12);
  const motif=()=>{const r=dice(BEATS[s.n]);return r.map(([x,d])=>[x,d,dice([-3,-2,-1,-1,-1,1,1,1,2,2,3,4])])},A=motif(),B=motif(); // a tune worth humming says something, answers it, says it again and comes home
  const form=dice([[A,B,A],[A,A,B],[A,B,B],[A,A,A]]),home=dice([74,76,79]),arc=dice([[0,2,5],[0,-2,4],[4,2,0],[0,4,7]]),out=[];let last=home;
  bars(b=>{const chord=s.ch[b].map(n=>n%12),ok=all.filter(p=>chord.includes(p)||chord.every(q=>apart(p,q)!==1)),L=[],C=[];for(let n=69;n<=89;n++){if(ok.includes(n%12))L.push(n);if(chord.includes(n%12))C.push(n)}
    const line=b<3?form[b]:[[0,.5,1],[.5,.5,dice([-1,1])],[1,s.n-1.3,dice([-1,1,2])]];let i=L.indexOf(near(C,b<3?home+arc[b]:last-2));
    line.forEach(([x,d,step],j)=>{if(j){i+=step;if(i<0)i=-i;if(i>=L.length)i=2*L.length-2-i}let n=L[i];if((d>=1||x%2===0)&&!C.includes(n)){n=near(C,n);i=L.indexOf(n)}if(n===last&&j&&d>=1){i=L.indexOf(C[C.indexOf(n)+1]??C[C.indexOf(n)-1]);n=L[i]}last=n;out.push([s.at(b,x),d*s.B*.94,n])})});
  return out};
PLAY.seahorse=(k,s)=>{const c=k.c,tune=compose(s),[type,open,sub]=dice([['sawtooth',4200,0],['square',2600,0],['sawtooth',2400,.5],['triangle',6000,.35]]);
  const dry=c.createGain(),e=c.createDelay(2),eg=c.createGain(),f=c.createBiquadFilter(),amp=c.createGain(),vib=c.createOscillator(),vg=c.createGain(),end=tune.at(-1)[0]+tune.at(-1)[1]+.4;
  dry.connect(c.destination);e.delayTime.value=s.B*.75;eg.gain.value=.3;dry.connect(e).connect(eg).connect(c.destination);f.type='lowpass';f.Q.value=3;f.connect(amp).connect(dry);amp.gain.value=0;vib.frequency.value=5.4;vib.connect(vg);vg.gain.value=0;
  const os=[[type,-8,1,.4],[type,8,1,.4],['square',0,.5,sub]].map(([w,det,m,g])=>{const o=c.createOscillator(),v=c.createGain();o.type=w;o.detune.value=det;v.gain.value=g;vg.connect(o.detune);o.connect(v).connect(f);o.frequency.setValueAtTime(hz(tune[0][2])*m,0);return[o,m]});
  for(const[t,d,n]of tune){for(const[o,m]of os)o.frequency.setTargetAtTime(hz(n)*m,t,.012);f.frequency.setTargetAtTime(open,t,.006);f.frequency.setTargetAtTime(open*.45,t+.05,.16);amp.gain.setTargetAtTime(1,t,.005);amp.gain.setTargetAtTime(.72,t+.05,.12);amp.gain.setTargetAtTime(0,t+d-.03,.02);vg.gain.setTargetAtTime(0,t,.01);if(d>.5)vg.gain.setTargetAtTime(24,t+.22,.1)}
  for(const[o]of[...os,[vib]]){o.start(0);o.stop(end)}};
for(const[id,v]of Object.entries({octopus:'0123',star:'0202',jelly:'0020',turtle:'0123',fish:'1312',grass:'0321',coral:'0103',rock:'1123',scallop:'0332',tubes:'1013',seahorse:'0213'}))SONGS[id].vo=v;

/* ---------- fills: what the rhythm players do for as long as they are held ---------- */
PLAY['octopus+']=(k,s)=>bars(b=>{const T=[310,270,235,205,180,155,135,115];steps(s,.25).forEach((x,i)=>{tom(k,s.at(b,x),T[i%8],.8);if(i%4==0)k.kick(s.at(b,x),.9);if(i%4==2||x>=s.n-1)k.snare(s.at(b,x),.25+.4*x/s.n);if(x>=s.n-1)k.snare(s.at(b,x+.125),.4)});k.crash(s.at(b,0),.2,1.2)});
PLAY['fish+']=(k,s)=>bars(b=>steps(s,.125).forEach((x,i)=>{tom(k,s.at(b,x),[420,330,520,330,420,620,330,520][i%8],i%4?.3:.6);if(i%2==0)blip(k,s.at(b,x),s.ch[b][(i/2)%4]+12+12*((i>>3)%3),.55)}));
PLAY['scallop+']=(k,s)=>{const clack=(t,g)=>{k.osc(t,.04,{f:1500,f1:1150,ft:.03,g});k.osc(t,.03,{f:2750,g:g*.5});k.noise(t,.016,{type:'bandpass',f:3200,g:g*.9})};bars(b=>steps(s,.125).forEach((x,i)=>clack(s.at(b,x),i%4?.3+.25*(i%8)/8:1)))};
PLAY['star+']=(k,s)=>bars(b=>{const up=[0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1];steps(s,.125).forEach((x,i)=>{const q=up[i%16];bell(k,s.at(b,x),.4,s.ch[b][q%4]+12+12*(q>>2),i%4?.24:.4)})});
Object.assign(GAIN,{turtle:.8,tubes:.72,seahorse:.72,grass:.62,'octopus+':.85,'fish+':.7,'scallop+':.65,'star+':.6});
}
