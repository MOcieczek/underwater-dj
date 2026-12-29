/* ---------- the hermit crab plays the bass: asleep there is only a shell, awake it pops out and snaps its claws ---------- */
{
const {bars,tune}=TONE,B_={};
paintings.splice(-1,0,()=>{const cut=(w,h,...ds)=>sprite(w,h,x=>{x.fillStyle='#000';for(const d of ds)x.fill(D(d))}),arm=new Path2D();capsule(arm,60,176,60,96,36);
  B_.shell=sprite(290,240,x=>{P(x,'M18 196C2 104 58 12 150 12C236 12 284 76 274 146C266 200 226 226 146 226C74 226 26 232 18 196Z','#34b2a4',{inside:l=>{l.strokeStyle='#9be6d3';l.lineWidth=24;l.stroke(new Path2D('M92 4Q40 110 74 240M166 0Q126 60 134 76M286 100Q226 100 212 124M262 226Q214 190 190 182'))}});
    K(x,'M36 206C110 226 238 204 236 128C234 66 150 52 126 104C108 148 158 178 184 148C200 126 178 104 160 118','#1c7a72',10);P(x,E(146,192,66,32),'#15504d')});
  B_.body=cut(240,150,'M120 10C184 10 220 42 224 84C228 126 186 142 120 142C54 142 12 126 16 84C20 42 56 10 120 10Z');B_.leg=cut(44,84,'M6 10C10 2 34 2 38 10C40 40 34 66 26 80C24 84 20 84 18 80C10 66 4 40 6 10Z');
  B_.claw=['M60 126C14 118 6 64 28 26C36 12 52 12 56 26L60 60L65 26C69 12 84 12 92 26C114 64 106 118 60 126Z','M60 126C8 118 -2 62 18 20C26 6 42 10 44 26L58 74L78 26C82 10 98 8 104 22C122 62 112 118 60 126Z'].map(d=>cut(120,190,d,arm));
  B_.sheet=sprite(600,480,x=>P(x,new Path2D('M0 0H600V480H0Z'),'#ff7d57'),S,.2);PIC.crabFace=faces(.56,'#ffc2a0')});
DRAW.crab=(a,b,t)=>{const e=a.e,step=sin(PI*b),up=abs(sin(PI*b)),snap=e>.4&&b%1<.45?1:0,part=(x,X,Y,r,f,s=1)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(s,s);f();x.restore()};
  at(e*24*step,0,e*.05*step,()=>{
    at(4,34-e*(30+16*up),e*.09*sin(PI*b-.6),()=>put(B_.shell,0,0,145,150));
    if(e<.03)return;const out=Math.min(1,e*1.15);at(0,72*(1-out),0,()=>{whole('crab',a,B_.sheet,x=>{
      for(const m of[-1,1])for(let i=0;i<3;i++)part(x,m*(44+i*24),84,-m*(.14+i*.26)+e*.28*sin(TAU*b+i*2+m),()=>x.drawImage(B_.leg,-22,-14,44,84),.92);
      for(const m of[-1,1])part(x,m*82,66,m*(1.02-e*(.62-.2*sin(PI*b+(m>0?0:PI)))),()=>{x.scale(m,1);x.drawImage(B_.claw[snap],-60,-176,120,190)},(m>0?.92:.78)*(.8+.2*e));
      const sq=.05*e*sin(TAU*b);x.save();x.translate(0,106);x.scale(1+sq,(.86+.14*e)*(1-sq));x.drawImage(B_.body,-120,-134,240,150);x.restore()});
    face(PIC.crabFace,a,b,0,44-e*5)},out)})};

/* ---------- its bass: a sub you feel, and a growl that even a small speaker can play ---------- */
const amp=k=>{const c=k.c,i=c.createGain(),w=c.createWaveShaper(),h=c.createBiquadFilter(),o=c.createGain();w.curve=Float32Array.from({length:1025},(_,j)=>Math.tanh((j/512-1)*4));h.type='highpass';h.frequency.value=90;o.gain.value=.5;i.gain.value=.9;i.connect(w).connect(h).connect(o).connect(c.destination);return i},hz_=TONE.hz,low=n=>n<31?n+12:n;
PLAY.crab=(k,s)=>{const out=amp(k);bars(b=>{for(const[x,d,q,w]of s.bp){const n=low(s.bs[b])+[0,7,12][q],t=s.at(b,x);k.wob(t,d*s.B,n,w/s.B,{g:.42,out});k.osc(t,Math.max(.12,d*s.B),{f:hz_(n)*1.5,f1:hz_(n),ft:.04,g:.5})}})};
// held: the big drop, wobbling faster and faster until it dives
PLAY['crab+']=(k,s)=>{const out=amp(k);bars(b=>{const W=[[1,2,3,4],[2,4,3,6],[3,3,6,8],[4,6,8,0]][b];for(let i=0;i<s.n;i++){const t=s.at(b,i),w=W[i%4],n=low(s.bs[b])+(i%4===2?12:0);
  if(w){k.wob(t,s.B*.96,n,w/s.B,{g:.5,out});k.osc(t,s.B*.95,{f:hz_(n),g:.45})}else k.osc(t,s.B,{type:'sawtooth',f:hz_(n+24),f1:hz_(n-5),ft:s.B*.9,g:.6,lp:2400,out})}})};
Object.assign(GAIN,{crab:.78,'crab+':.85});
SONGS.crab={bpm:140,n:4,sw:0,ch:[[55,59,64,67],[55,60,64,67],[57,60,64,69],[54,59,62,66]],bs:[40,36,33,35],vo:'2013',  // half-time wobble
  k:[0,.75,2.75],s:[2],sg:.95,hs:.5,t:[[3.25,190],[3.5,150],[3.75,115]],ar:[.5,[3,0,2,1]],mr:[[0,1.4],[2,.7],[2.75,1.1]],mc:'3213',jp:[0,1.5,3],
  bp:[[0,.95,0,2],[1,.45,0,4],[1.5,.45,2,4],[2,.95,0,3],[3,.45,1,6],[3.5,.45,0,2]],fp:[.5,1.25,2.5,3.25,3.5],fb:[.75,1.5,2.25,3,3.5],vp:[[0,.4,'a'],[.75,.4,'o'],[2,1.6,'a']],vm:[0,.75,1.5,2.5,3.25],cp:[.5,1,1.5,2.5,3,3.25,3.5],gp:[[0,.9,0],[1.5,.4,0],[2,.2,12],[2.5,.9,0]]};tune(SONGS.crab);
}
