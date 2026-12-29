/* ---------- the crab's own song: drum and bass, with a rolling break and a growling reese ---------- */
{
const {hz,bars,steps,tune}=TONE,low=n=>n<31?n+12:n;
SONGS.crab={bpm:174,n:4,sw:0,dnb:1,ch:[[53,56,60,65],[53,56,61,65],[51,56,60,63],[52,55,60,64]],bs:[29,37,32,36],vo:'2012',
  k:[0,2.5],s:[1,3],sg:1,hs:.5,t:[[3.75,120]],ar:[.5,[0,2,3,1,2,3]],mr:[[0,1.9],[2.5,1.4]],mc:'3212',jp:[0,2.5],
  bp:[[0,.95,0,3],[1.25,.45,0,6],[1.75,.7,2,4],[2.5,.45,0,8],[3,.45,1,6],[3.5,.45,0,4]],fp:[.75,1.5,2.75,3.5],fb:[.25,.75,1.25,1.75,2.25,2.75,3.25,3.75],vp:[[0,1.9,'o'],[2.5,1.3,'a']],vm:[0,.75,1.5,2.25,3],cp:[.5,.75,1.5,2,2.25,2.75,3.5],gp:[[0,1.4,0],[1.5,.3,0],[2.5,1.3,0]]};
tune(SONGS.crab);
const grit=(k,g)=>{const c=k.c,i=c.createGain(),w=c.createWaveShaper(),h=c.createBiquadFilter(),o=c.createGain();w.curve=Float32Array.from({length:1025},(_,j)=>Math.tanh((j/512-1)*6));h.type='highpass';h.frequency.value=70;o.gain.value=g;i.connect(w).connect(h).connect(o).connect(c.destination);return i};
// three saws leaning against each other, with a mouth that opens and closes
const reese=(k,t,d,n,rate,out,g=.3)=>{const c=k.c,f=c.createBiquadFilter(),v=c.createGain(),l=c.createOscillator(),lg=c.createGain();f.type='lowpass';f.Q.value=5;f.frequency.value=900;l.frequency.value=rate;lg.gain.value=650;l.connect(lg).connect(f.frequency);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.setValueAtTime(g,t+d-.02);v.gain.linearRampToValueAtTime(0,t+d);f.connect(v).connect(out);
  for(const[m,det]of[[1,-26],[1,24],[2,9],[.5,0]]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(hz(n)*m*1.12,t);o.frequency.exponentialRampToValueAtTime(hz(n)*m,t+.035);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+d)}l.start(t);l.stop(t+d)};
// the break: hard kick and snare, ghost notes in between, a ride on top
const roll=(k,s,g)=>bars(b=>{const T=x=>s.at(b,x);for(const x of b%2?[0,1.75,2.5]:[0,2.5])k.kick(T(x),g);for(const x of[1,3]){k.snare(T(x),g*.9);k.osc(T(x),.1,{type:'triangle',f:330,f1:190,g:g*.6})}
  for(const x of b%2?[1.75,2.25,3.75]:[1.75,2.25])k.snare(T(x),g*.2);for(const x of steps(s,.25))k.hat(T(x),g*(x%.5?.1:.24),x%1===.5?.07:.03);if(b===3)for(let i=0;i<4;i++)k.snare(T(3+i/4),g*(.35+i*.15))});
const wob=PLAY.crab;PLAY.crab=(k,s)=>{if(!s.dnb)return wob(k,s);const out=grit(k,.5);bars(b=>{for(const[x,d,q,w]of s.bp){const n=low(s.bs[b])+[0,7,12][q];reese(k,s.at(b,x),d*s.B,n,w/s.B/2,out);k.osc(s.at(b,x),d*s.B,{f:hz(n),g:.5})}});roll(k,s,.62)}; // alone it already brings its own break
const drums=PLAY.octopus;PLAY.octopus=(k,s)=>{if(!s.dnb)return drums(k,s);roll(k,s,1);k.crash(0,.3,1.8)};
}
