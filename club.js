/* ---------- the pipe coral's own song: experimental club music, with broken beats and an organ cut to pieces ---------- */
{
const {hz,bars,tune}=TONE;
SONGS.tubes={bpm:130,n:4,sw:.18,ch:[[53,58,63,67],[53,57,62,67],[51,56,61,65],[50,55,60,65]],bs:[29,34,32,31],vo:'1231',
  k:[0,.75,1.25,2.5,3.25],s:[1,2.75],sg:.8,hs:.25,t:[[1.5,300],[1.625,250],[1.75,210],[3.5,130],[3.75,95]],ar:[.75,[3,0,2,1,3]],mr:[[0,.3],[.75,.3],[1.5,.8],[3,.6]],mc:'31402',jp:[0,.75,1.5,2.25,3],
  bp:[[0,.4,0,4],[.75,.2,0,8],[1.25,.45,2,3],[2,.2,0,8],[2.5,.7,1,6],[3.5,.4,0,2]],fp:[.25,.5,1.25,1.75,2.625,2.75,2.875,3.5],fb:[0,.375,.75,1.5,1.875,2.25,3,3.375],vp:[[0,.18,'e'],[.375,.18,'a'],[.75,.18,'e'],[2.5,.9,'o']],vm:[0,.375,.75,1.125,1.5,2.5,2.875,3.25],cp:[.375,.75,1.125,1.75,2.5,2.625,2.75,3.5],gp:[[0,.2,0],[.75,.2,12],[1.25,.6,0],[2.5,.2,0],[2.75,.2,0],[3,.6,12]],
  cut:['0:.3 .75:.2 1.25:.2 1.5:.2 1.75:.2 2.5:.9d','0:.3 .375:.2 .75:.2 1.5:.7 2.75:.12 2.875:.12 3:.12 3.125:.12 3.25:.6u','.25:.2 .75:.5 1.5:.12 1.625:.12 1.75:.12 2.5:.3 3:.8d','0:.2 .5:.2 .75:.2 1.25:.2 1.5:.2 2:.1 2.125:.1 2.25:.1 2.375:.1 2.5:.1 2.625:.1 2.75:.1 2.875:.1 3:.9d']};
tune(SONGS.tubes);
// stabs that stutter, dive (d) like a stopped record or shoot up (u)
const church=PLAY.tubes;PLAY.tubes=(k,s)=>{if(!s.cut)return church(k,s);
  const room=hall(k,s.B);bars(b=>{for(const w of s.cut[b].split(' ')){const[x,r]=w.split(':'),d=parseFloat(r)*s.B,t=s.at(b,+x),bend=r.endsWith('d')?.25:r.endsWith('u')?2:1;
    for(const n of s.ch[b].slice(0,3))for(const[m,g]of[[.5,.12],[1,.12],[1.5,.06],[2,.08],[3,.03],[4,.05]])k.osc(t,d+.05,{f:hz(n)*m,f1:bend===1?0:hz(n)*m*bend,ft:d,g,a:.004,out:room});
    k.osc(t,d+.04,{type:'triangle',f:hz(s.bs[b]+12),f1:bend===1?0:hz(s.bs[b]+12)*bend,ft:d,g:.5,a:.004});k.noise(t,.02,{type:'bandpass',f:2400,g:.25})}
    k.noise(s.at(b,3.2),.8*s.B,{type:'bandpass',f:300,f1:5000,q:3,g:.12,a:.7*s.B})})};
// in this song the drums get zaps and a rewind
const drums=PLAY.octopus;PLAY.octopus=(k,s)=>{drums(k,s);if(!s.cut)return;bars(b=>{for(const x of[.5,2.25,3.625])k.osc(s.at(b,x),.09,{type:'square',f:2600-b*400,f1:120,ft:.08,g:.16,lp:5000});if(b===3)for(let i=0;i<8;i++)k.noise(s.at(3,2+i/8),.05,{type:'bandpass',f:900+i*350,q:4,g:.5})})};
}
