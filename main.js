{
let ac,out,hush,deck=0,bus,cut;
const toWav=n=>{const v=new DataView(new ArrayBuffer(44+n*2)),t=(o,q)=>[...q].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));t(0,'RIFF');v.setUint32(4,36+n*2,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);t(36,'data');v.setUint32(40,n*2,true);return URL.createObjectURL(new Blob([v],{type:'audio/wav'}))};
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function audio(){
  if(ac)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  out=ac.createGain();out.gain.value=.48;const l=ac.createDynamicsCompressor();
  l.threshold.value=-10;l.knee.value=8;l.ratio.value=12;l.attack.value=.003;l.release.value=.15;out.connect(l).connect(ac.destination);
  bus=ac.createBiquadFilter();bus.type='highpass';bus.frequency.value=10;cut=ac.createGain();bus.connect(cut).connect(out); // every player goes through one filter and one fader, so a build-up can sweep them all
  ac.audioWorklet?.addModule('scratch.js').then(()=>deck=1,()=>{});
}

/* ---------- who lives here: a tap wakes, a tap puts back to sleep, holding on scratches ---------- */
const ids=['grass','jelly','turtle','fish','tubes','coral','octopus','star','rock','scallop','scallop2','scallop3','crab'],NAME={crab:'Hermit crab',scallop2:'Big scallop',scallop3:'Little scallop',grass:'Sea grass',tubes:'Tube coral',rock:'Purple coral',scallop:'Scallop',jelly:'Jellyfish',turtle:'Turtle',fish:'Small fish',star:'Sea star',coral:'Coral',octopus:'Octopus'};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,scene=document.getElementById('scene'),world=document.getElementById('world');
const A=Object.fromEntries(ids.map((id,i)=>[id,{id,i,on:0,e:0,last:-1e9,hop:-1e9,x:0,y:0}]));
let t0=0,song='octopus'; // the song belongs to whoever was woken first
const S_=()=>SONGS[song],mine=a=>snd[song+':'+a.id];
const beatNow=()=>ac?.state==='running'?(ac.currentTime-t0)/S_().B:0;
function start(a){
  if(a.src||!a.on||ac?.state!=='running'||!mine(a))return;
  const t=ac.currentTime+.005;if(!ids.some(i=>A[i].src))t0=t;
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=mine(a);s.loop=true;s.loopEnd=S_().LOOP;
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(GAIN[a.id],t+.012);s.connect(v).connect(bus);s.start(t,(t-t0)%S_().LOOP);a.src={s,v}; // joins at once, already in time
}
function stop(a){const o=a.src;a.src=null;if(!o)return;const t=ac.currentTime; // the tune yawns and sinks
  o.s.playbackRate.setValueAtTime(1,t);o.s.playbackRate.linearRampToValueAtTime(.4,t+.3);o.v.gain.cancelScheduledValues(t);o.v.gain.setValueAtTime(GAIN[a.id],t);o.v.gain.linearRampToValueAtTime(0,t+.32);o.s.stop(t+.34)}
/* ---------- the DJ: a groove from three awake, and a drop when the sixth wakes or all thirteen are up ---------- */
let floor=null,big=null,rush=null,due=0,dropAt=0,dropEnd=0,shook=1,drops=0,lastDrop=-1e9;
// a drop is a treat: two at most in one song, a minute or more apart (even across songs), and only once the groove is going
const spare=()=>drops<2&&performance.now()-lastDrop>6e4,treat=()=>spare()&&ids.filter(i=>A[i].src).length>=3;
const layer=(name,t,from,to)=>{const b=snd[song+':'+name];if(!b)return null;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.loop=true;s.loopEnd=S_().LOOP;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(GAIN[name],t+.006);s.connect(v).connect(to);s.start(t,from);return{s,v}};
const fade=(l,t,d=.05)=>{if(l){l.v.gain.cancelScheduledValues(t);l.v.gain.setTargetAtTime(0,t,d/3);l.s.stop(t+d*3)}};
const open=t=>{for(const[p,x]of[[bus.frequency,10],[cut.gain,1]]){p.cancelScheduledValues(t);p.setValueAtTime(x,t)}};
function mood(){if(ac?.state!=='running')return;const n=ids.filter(i=>A[i].src).length,t=ac.currentTime+.005;
  if(!n){fade(floor,t,.2);fade(big,t,.2);fade(rush,t,.1);floor=big=rush=null;due=dropAt=dropEnd=drops=0;open(t);return}
  if(n>=3&&!floor)floor=layer('floor',t,(t-t0)%S_().LOOP,bus);if(n<3&&floor){fade(floor,t,.3);floor=null}
  if(floor)floor.v.gain.setTargetAtTime(GAIN.floor*(A.octopus.src?.55:1),t+.02,.1);
  if(!spare())due=0;if(due&&t>dropEnd&&snd[song+':build']&&snd[song+':drop'])rise()}
// the filter closes in, the snares race, half a beat of nothing, and then everything at once
function rise(){due=0;const t=ac.currentTime+.02,{B}=S_(),at=t0+Math.ceil((Math.ceil((t-t0)/B)+3)/4)*4*B;fade(rush,t);rush=layer('build',t,8*B-(at-t),out);
  open(t);bus.frequency.exponentialRampToValueAtTime(900,at-B/2);cut.gain.setValueAtTime(1,at-B/2);cut.gain.linearRampToValueAtTime(0,at-B/2+.01);hit(at)}
function hit(at){drops++;lastDrop=performance.now();const{B,LOOP}=S_(),end=at+16*B;bus.frequency.setValueAtTime(10,at-.002);cut.gain.setValueAtTime(0,at-.003);cut.gain.linearRampToValueAtTime(.5,at+.004);cut.gain.setValueAtTime(.5,end-.02);cut.gain.linearRampToValueAtTime(1,end);
  if(big)fade(big,at-.01,.02);big=layer('drop',at,((at-t0)%LOOP+LOOP)%LOOP,out);if(big){big.v.gain.setValueAtTime(GAIN.drop,end-.03);big.v.gain.linearRampToValueAtTime(0,end);big.s.stop(end+.05)}if(rush){rush.v.gain.setValueAtTime(1.3,at+.007);rush.v.gain.setValueAtTime(1.3,at+5*B);rush.v.gain.linearRampToValueAtTime(0,at+7*B);rush.s.stop(at+7.2*B)}dropAt=at;dropEnd=end;shook=0}
// holding the drummer or the bass player builds it up by hand; letting go drops it on the next beat
function slam(){const t=ac.currentTime+.03,{B}=S_(),at=t0+Math.ceil((t-t0)/B)*B;if(!treat()||!snd[song+':drop']||!snd[song+':build']){if(t>dropEnd)open(t);return}fade(rush,t);rush=layer('build',at,8*B,out);due=0;open(t);cut.gain.linearRampToValueAtTime(0,at-.004);hit(at)}
function toggle(a){const n=performance.now();if(n-a.last<350)return;a.last=a.hop=n;audio();if(!a.on&&!ids.some(i=>A[i].on))song=a.id;a.on=a.on?0:1;a.b.setAttribute('aria-pressed',!!a.on);
  if(a.on){if([6,13].includes(ids.filter(i=>A[i].on).length))due=1;start(a);if(!a.src)unlock();mood();rehearse();if(!calm)for(let i=0;i<6;i++)puff(a.x+(Math.random()-.5)*260*u,a.y+(Math.random()-.5)*160*u)}else{stop(a);mood();if(a.id==='jelly'){delete snd[song+':jelly'];rehearse()}}} // never the same tune twice: once it dozes off, it thinks up the next one
async function unlock(){if(!ac)return;if(ac.state!=='running')await ac.resume().catch(()=>{});
  if(iOS&&(!hush||hush.paused)){hush??=Object.assign(new Audio(toWav(SR)),{loop:true,playsInline:true});hush.play().catch(()=>{})} // keeps sound on when the iPad is set to silent
  for(const id of ids)start(A[id]);mood();rehearse()}
// one part is worked out at a time: first whoever is awake and waiting, then the rest of this song, then everyone's own opening
let busy=false;const recent=[];
const wanted=()=>{const on=ids.some(i=>A[i].on),need=(q,i)=>!snd[q+':'+i];let i=on&&ids.find(i=>A[i].on&&need(song,i));if(i)return[song,i];if(ids.filter(i=>A[i].on).length>1&&(i=['floor','build','drop'].find(i=>need(song,i))))return[song,i];if(on&&(i=ids.find(i=>need(song,i))))return[song,i];if(on&&(i=FILLS.find(i=>need(song,i)&&(!i.endsWith('+')||A[i.slice(0,-1)].on))))return[song,i];i=FIRST.find(i=>need(i,i));return i&&[i,i]};
async function rehearse(){if(busy)return;busy=true;for(let w;w=wanted();){await render(...w);if(recent[0]!==song){recent.unshift(song);for(const k in snd){const[q,i]=k.split(':');if(q!==i&&!recent.slice(0,3).includes(q))delete snd[k]}}for(const id of ids)start(A[id]);mood();await breathe()}busy=false}
/* Hold on: the rhythm players break into a fill, everyone else gets scratched like a record */
const best=new WeakMap(),loudest=buf=>{let q=best.get(buf);if(q)return q;const d=buf.getChannelData(0),w=.5*SR|0,h=w/8|0;let top=-1,at=0;for(let i=0;i+w<d.length;i+=h){let e=0;for(let j=0;j<w;j+=7)e+=Math.abs(d[i+j]);if(e>top){top=e;at=i}}q=d.slice(at,at+w);best.set(buf,q);return q};
const DJ=['octopus','crab'];
function grip(a){
  const t=ac.currentTime,v=ac.createGain(),fill=snd[song+':'+a.id+'+'],{B,LOOP}=S_();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(fill?GAIN[a.id+'+']:Math.min(.95,GAIN[a.id]*1.35),t+.012);v.connect(out);
  a.src.v.gain.cancelScheduledValues(t);a.src.v.gain.setTargetAtTime(0,t,.008);
  if(!fill&&deck){const n=new AudioWorkletNode(ac,'scratch',{numberOfInputs:0,outputChannelCount:[1]});n.port.postMessage({seg:loudest(mine(a)),rate:SR,beat:B,t0});n.connect(v);a.grip={v,move:d=>n.port.postMessage({move:d}),end:()=>n.port.postMessage({off:1})};return}
  const s=ac.createBufferSource();s.loop=true;s.connect(v);
  if(fill){s.buffer=fill;s.loopEnd=LOOP;s.start(t,(t-t0)%LOOP);if(DJ.includes(a.id)&&treat()){open(t);bus.frequency.exponentialRampToValueAtTime(700,t+8*B)}}
  else{const d=loudest(mine(a)),n=2*B*SR|0,b=ac.createBuffer(1,n,SR),o=b.getChannelData(0);for(let i=0;i<n;i++){const x=i/n*8%1,p=(x<.5?x*2:2-x*2)*.28*SR;o[i]=d[p|0]}s.buffer=b;s.start(t,(t-t0)%(2*B))} // no turntable here: a plain back and forth
  a.grip={v,t,fill:!!fill,move(){},end:()=>s.stop(ac.currentTime+.1)};
}
function letGo(a){const q=a.grip;a.grip=null;if(!q)return;const t=ac.currentTime;q.v.gain.cancelScheduledValues(t);q.v.gain.setTargetAtTime(0,t,.012);setTimeout(q.end,90);if(a.src){a.src.v.gain.cancelScheduledValues(t);a.src.v.gain.setTargetAtTime(GAIN[a.id],t,.012)}if(q.fill&&DJ.includes(a.id)){if(t-q.t>.9&&a.src&&!document.hidden)slam();else if(t>dropEnd)open(t)}}
function blub(){if(ac?.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain(),f=320+Math.random()*260;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.09);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.3,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(v).connect(out);o.start(t);o.stop(t+.15)}

/* ---------- where everyone is, for any shape of screen ---------- */
const D=DPR;let W=1,H=1,u=1,side=false,garden=[],front=[];
// always landscape: on a phone or tablet held upright, the picture lies on its side until the screen is turned
function fit(){
  side=innerHeight>innerWidth&&matchMedia('(pointer:coarse)').matches;W=side?innerHeight:innerWidth;H=side?innerWidth:innerHeight;u=Math.min(W/1600,H/1080);
  Object.assign(world.style,{width:W+'px',height:H+'px',transform:side?`translate(${H}px,0) rotate(90deg)`:'none'});life.width=W*D;life.height=H*D;for(const id of ids)A[id].nap=null;
  for(const id of ids){const[x,y,s,f,d=0]=PLACE[id],a=A[id];a.x=a.x0=x*W+d*u;a.y=a.y0=f?H-f*u:y*H;a.s=s*u;
    const r=(f&&f<240?150:230)*a.s;Object.assign(a.b.style,{left:a.x-r+'px',top:a.y-r+'px',width:2*r+'px',height:2*r+'px'})}
  garden=[['weed',.025*W,H-330*u,1.05,5,1.4],['weed',.265*W,H-380*u,.85,5,.2],['weed',.675*W,H-385*u,.95,5,2.2],['weed',.465*W,H-395*u,.8,5,4],['weed',.985*W,H-330*u,1.15,5,3.1]];
  front=[];
}
const local=e=>side?[e.clientY,H-e.clientX]:[e.clientX,e.clientY];

/* bubbles */
const air=[];const puff=(x,y)=>{if(air.length<80)air.push({x,y,r:.35+Math.random()*.65,p:Math.random()*6,v:110+Math.random()*90,t:0})};
const DROPS={tubes:14,coral:14,rock:14,grass:10};let last=0,quiet=0,touched=0;
// the soft ones ripple in their sleep; of the others, a sleeper is painted once, a little larger than needed so it stays crisp, and then kept as one finished picture
const SOFT=/jelly|octopus|grass|fish|turtle/,SWAY={coral:30,rock:30,tubes:12};
function doze(a,t){const[w,h]=/scallop|crab|star/.test(a.id)?[290,310]:[470,430],k=a.s*D*1.25,X=Math.ceil(2*w*k),Y=Math.ceil(2*h*k),c=a.nap=mk(X,Y);g.setTransform(k,0,0,k,X/2,Y/2);g.clearRect(-w,-h,2*w,2*h);DRAW[a.id]({...a,e:0},0,t);c.getContext('2d').drawImage(life,0,0,X,Y,0,0,X,Y);c.W=X/k;c.H=Y/k}
// rooted sleepers lean with the current, most at the tips
const nod=(a,t)=>SWAY[a.id]?at(0,a.nap.H/2,0,()=>slices(g,a.nap,a.nap.H,v=>SWAY[a.id]*Math.max(0,v-.28)**2*(sin(t*.7+a.i)+.4*sin(t*1.3-v*3)),1,8)):put(a.nap,0,0);
function frame(now){
  requestAnimationFrame(frame);const lively=ids.some(i=>A[i].e);if(now-last<(lively||fingers.size?30:now-touched<9e4?46:62))return; // thirty pictures a second is plenty, and fewer while everyone sleeps: a cool iPad is a happy iPad
  if(!lively&&now-touched>15e3&&ac?.state==='running'){hush?.pause();ac.suspend()}
  for(const f of fingers.values()){const a=A[f.id];if(a&&!a.grip&&a.on&&a.src&&now-f.t>380){f.held=1;grip(a)}}
  const dt=Math.min(.1,Math.max(.004,(now-last)/1000));last=now;const t=now/1000,on=ids.some(i=>A[i].src),b=on?quiet=beatNow():quiet+=dt/.53,all=ids.reduce((n,i)=>n+A[i].e,0)/ids.length;
  const tired=ids.find(i=>!SOFT.test(i)&&!A[i].nap&&!A[i].on&&!A[i].e);if(tired)doze(A[tired],t);
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
  const since=dropAt?ac.currentTime-dropAt:-99,beatS=S_().B,party=since>=0&&ac.currentTime<dropEnd; // the picture shivers before the drop and jolts when it lands
  if(!shook&&since>=0){shook=1;for(const i of ids)if(A[i].on)A[i].hop=now;if(!calm)for(let i=0;i<36;i++)puff(Math.random()*W,H*(.35+Math.random()*.65))}
  if(!calm&&dropAt&&since>-4*beatS&&since<.7){const z=since<0?3*(1+since/(4*beatS)):15*Math.exp(-since*5);g.translate((Math.random()-.5)*2*z*u,(Math.random()-.5)*2*z*u)}
  for(const[n,x,y,s,w,p]of garden){const c=PIC[n],r=calm?0:w*(.4*sin(t*.8+p)+all*1.6*sin(PI*b+p))*PI/180;at(x,y,r,()=>put(c,0,0,c.W/2,c.H*.96),s*u)}
  for(let i=air.length;i--;){const o=air[i];o.t+=dt;o.y-=o.v*u*dt;if(o.y<-40){air.splice(i,1);continue}g.globalAlpha=Math.min(.8,o.t*4);at(o.x+sin(o.t*2+o.p)*10*u,o.y,0,()=>put(PIC.ring,0,0),o.r*u);g.globalAlpha=1}
  for(const id of ids){const a=A[id];a.e+=((a.on?1:0)-a.e)*Math.min(1,dt*(a.on?8:5));if(!a.on&&a.e<.004)a.e=0;const e=calm?0:a.e;
    let x=0,y=0,r=0;
    if(id==='jelly'){x=e*50*sin(PI*b/8);y=-e*(30*sin(PI*b-.8)+16)+8*sin(t*.7);r=e*.13*sin(PI*b/4)}
    if(id==='turtle'){x=e*70*sin(PI*b/8);y=e*46*sin(PI*b/4)+7*sin(t*.6+1);r=e*.14*cos(PI*b/4)}
    if(id==='octopus'||id==='fish'){x+=(1-e)*7*sin(t*.45+a.i);y+=(1-e)*8*sin(t*.62+a.i*2)}
    if(id==='star'){y=-e*34*abs(sin(PI*b));r=(1-e)*.03*sin(t*.5)}
    if(party){y-=e*(DROPS[id]||30)*abs(sin(PI*b));r+=e*.06*sin(PI*b)} // everybody jumps
    a.h=(a.h||0)+((a.grip?1:0)-(a.h||0))*Math.min(1,dt*14);if(a.h>.01&&!calm){const z=a.h*sin(PI*b*4);if(a.grip?.fill)y-=a.h*22*abs(sin(PI*b*4));else{r+=z*.17;x+=z*20}} // jerked to and fro, or drumming on the spot
    const h=(now-a.hop)/1000,q=h<.6&&!calm?sin(h*20)*Math.exp(-h*7)*.18:0,br=calm?0:.008*(1-e)*sin(t*1.1+a.i*1.7);
    a.x=a.x0+x*u;a.y=a.y0+y*u;
    at(a.x,a.y,r,()=>!a.on&&!a.e&&a.nap?nod(a,t):DRAW[id](calm?{...a,e:a.on}:a,b,t),a.s*(1+q*.7),a.s*(1-q+br));
    if(a.on&&!calm&&Math.random()<dt*(.45+a.h*5))puff(a.x+(Math.random()-.5)*300*u,a.y-60*u)}
  for(const[n,x,y,s]of front)at(x,y,0,()=>put(PIC[n],0,0),s*u);
  if(!calm&&Math.random()<dt*.35)puff(Math.random()*W,H-120*u);
}

/* ---------- touch: a tap, a palm or a swipe is one wake-up; open water gives bubbles ---------- */
const fingers=new Map();
const who=(x,y)=>{let best=1.12,a=null;for(const id of ids){const o=A[id],[rx,ry,oy]=R[id],d=Math.hypot((x-o.x)/(rx*o.s),(y-o.y-oy*o.s)/(ry*o.s));if(d<best){best=d;a=o}}return a};
addEventListener('pointerdown',e=>{if(e.button>0||!ready_)return;touched=performance.now();audio();const[X,Y]=local(e),a=who(X,Y),f={id:'',x:X,y:Y,t:performance.now()};fingers.set(e.pointerId,f);
  if(!a){blub();for(let i=0;i<3;i++)puff(X+(Math.random()-.5)*50*u,Y+(Math.random()-.5)*40*u);return}
  if([...fingers.values()].some(q=>q.id===a.id)){f.id='-';return}f.id=a.id;if(!a.on){toggle(a);f.done=1}}); // waking is instant; an animal that is awake waits to see whether this is a tap or a hold
addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f)return;const[X,Y]=local(e);
  if(f.held){A[f.id].grip?.move(((X-f.x)+(Y-f.y)*.5)/u*.0024);f.x=X;f.y=Y;return}f.x=X;f.y=Y;
  if(f.id==='')for(const q of e.getCoalescedEvents?.()??[e]){const a=who(...local(q));if(a){f.id=a.id;f.t=performance.now();f.done=1;toggle(a);return}}}); // a swipe wakes the first one it reaches
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{const f=fingers.get(e.pointerId),a=f&&A[f.id];fingers.delete(e.pointerId);if(a){if(f.held)letGo(a);else if(!f.done)toggle(a)}unlock()});
for(const n of['touchend','click','keydown'])addEventListener(n,unlock);
for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick','selectstart'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){fingers.clear();for(const id of ids)letGo(A[id]);hush?.pause();ac?.suspend()}});

/* ---------- paint everything, then let the music dry in the background ---------- */
let ready_=false;
for(const id of ids){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',NAME[id]);b.setAttribute('aria-pressed','false');b.addEventListener('click',e=>{if(e.detail===0){toggle(A[id]);unlock()}});A[id].b=b;scene.append(b)}
const FIRST=['octopus','crab','jelly','tubes','star','rock','scallop','turtle','fish','coral','grass','scallop2','scallop3'],FILLS=['floor','build','drop','octopus+','fish+','scallop+','star+','scallop2+','scallop3+','crab+'],breathe=()=>new Promise(r=>setTimeout(r));
const ready=(async()=>{
  paintings.pop()();PIC.sea.id='sea';world.prepend(PIC.sea);await breathe();
  for(const f of paintings){f();await breathe()}
  fit();addEventListener('resize',fit);scene.before(life);ready_=true;touched=performance.now();requestAnimationFrame(frame);life.classList.add('on');
  rehearse();
})();
window.__sea={ready,A,get song(){return song},get idle(){return !busy},get ac(){return ac},get out(){return out},get dj(){return{due,dropAt,dropEnd,floor:!!floor,drops}}};
}
