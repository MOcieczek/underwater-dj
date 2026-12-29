/* ---------- the book's paint box: every picture is painted once onto its own canvas ---------- */
const DPR=Math.min(2,devicePixelRatio||1),LONG=Math.max(innerWidth,innerHeight),SHORT=Math.min(innerWidth,innerHeight),
  S=Math.max(.8,Math.min(1.6,Math.max(Math.min(LONG/1600,SHORT/1080),Math.min(SHORT/1000,LONG/1400))*DPR*1.05));
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647,rnd=seeded(77);
function noise(w,h,cx,cy,oct=3,fall=.55){ // tileable value noise, 0..1
  const out=new Float32Array(w*h);let amp=1,lo=9,hi=-9;
  for(let o=0;o<oct;o++){const a=cx<<o,b=cy<<o,g=Float32Array.from({length:a*b},rnd),X=new Int32Array(w),F=new Float32Array(w);
    for(let x=0;x<w;x++){const u=x*a/w;X[x]=u|0;const f=u-X[x];F[x]=f*f*(3-2*f)}
    for(let y=0;y<h;y++){const v=y*b/h,j=v|0,f=v-j,t=f*f*(3-2*f),r0=j*a,r1=(j+1)%b*a;
      for(let x=0;x<w;x++){const i=X[x],k=(i+1)%a,s=F[x],p=g[r0+i]+(g[r0+k]-g[r0+i])*s,q=g[r1+i]+(g[r1+k]-g[r1+i])*s;out[y*w+x]+=(p+(q-p)*t)*amp}}
    amp*=fall}
  for(const v of out){if(v<lo)lo=v;if(v>hi)hi=v}
  return out.map(v=>(v-lo)/(hi-lo))}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const N=512,bloom=noise(N,N,3,3,4,.6),mott=noise(N,N,22,22,3,.7),grain=noise(N,N,230,230,1),wx=noise(N,N,13,13,3,.5),wy=noise(N,N,13,13,3,.5);
const BW=LONG<1000?1200:1600,BH=BW*.75,wash=noise(BW,BH,3,2,6,.56);
// pigment: thicker paint is deeper and richer, never greyer
const LUT=Array.from({length:96},(_,i)=>{const g=.45+i*.0135;return Uint8ClampedArray.from({length:256},(_,c)=>255*Math.pow(c/255,g))});
const lut=g=>LUT[Math.max(0,Math.min(95,(g-.45)/.0135|0))];
const ER=(()=>{const c=mk(N,N),x=c.getContext('2d'),d=x.createImageData(N,N);for(let i=0;i<N*N;i++)d.data[i*4+3]=255*.62*Math.min(1,Math.max(0,(grain[i]-.5)/.35));x.putImageData(d,0,0);return c})();
const D=d=>typeof d==='string'?new Path2D(d):d;
const E=(x,y,a,b=a,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,7);return p};
const pool=[];let depth=0;
function layer(ctx,f){const c=pool[depth]??=mk(1,1);c.width=ctx.canvas.width;c.height=ctx.canvas.height;depth++;const x=c.getContext('2d');x.setTransform(ctx.getTransform());f(x);depth--;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,0);ctx.restore()}
// painted shape, a touch lighter at the top left
const P=(ctx,d,col,o={})=>layer(ctx,x=>{const p=D(d),h=ctx.canvas.height/S,g=x.createLinearGradient(0,0,h*.3,h);x.fillStyle=col;x.fill(p);if(o.inside){x.save();x.clip(p);o.inside(x);x.restore()}
  g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.14)');
  x.globalCompositeOperation='soft-light';x.fillStyle=g;x.fillRect(-900,-900,3400,3400);x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.fill(p)});
// coloured pencil line: K for drawn marks, C for solid limbs
const K=(ctx,d,col,w)=>layer(ctx,x=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke(D(d));x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.fillStyle=x.createPattern(ER,'repeat');x.fillRect(0,0,4000,4000)});
const C=(ctx,d,col,w)=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(D(d));ctx.restore()};
let shift=0;
function sprite(w,h,f,k=S,rough=1){const c=mk(w*k|0,h*k|0),x=c.getContext('2d',{willReadFrequently:true});x.scale(k,k);f(x);
  const W=c.width,H=c.height,a=x.getImageData(0,0,W,H),b=x.createImageData(W,H),A=a.data,B=b.data,o=(shift+=8191)%(N*N);
  for(let y=0;y<H;y++)for(let i=0;i<W;i++){const n=(y%N)*N+i%N,m=(n+o)%(N*N),
    u=i+Math.round((wx[n]-.5)*9*rough+(grain[n]-.5)*2.6*rough),v=y+Math.round((wy[n]-.5)*9*rough+(grain[m]-.5)*2.6*rough);
    if(u<0||v<0||u>=W||v>=H)continue;const s=(v*W+u)*4,t=(y*W+i)*4,al=A[s+3];if(!al)continue;
    const L=lut(1+(bloom[m]-.5)*.62+(mott[m]-.5)*.36+(grain[n]-.5)*.2);B[t]=L[A[s]];B[t+1]=L[A[s+1]];B[t+2]=L[A[s+2]];B[t+3]=al}
  x.putImageData(b,0,0);c.W=w;c.H=h;return c}
const big=(w,h,f,d)=>sprite(w*f,h*f,x=>{x.scale(f,f);d(x)});
// the whole sea: wet watercolour with soft tide lines
const ground=(col,f)=>{const c=mk(BW,BH),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle=col;x.fillRect(0,0,BW,BH);x.scale(BW/1600,BH/1200);f?.(x);
  const a=x.getImageData(0,0,BW,BH),A=a.data;
  for(let y=0;y<BH;y++)for(let i=0;i<BW;i++){const n=wash[y*BW+i],r=(y%N)*N+i%N;let g=.98+(n-.5)*.8+(mott[r]-.5)*.16+(grain[r]-.5)*.15;
    for(const e of[.36,.6]){const d=n-e;if(d>0&&d<.035)g+=.1*(1-d/.035)}
    const L=lut(g),t=(y*BW+i)*4;A[t]=L[A[t]];A[t+1]=L[A[t+1]];A[t+2]=L[A[t+2]]}
  x.putImageData(a,0,0);return c};
const capsule=(p,x0,y0,x1,y1,w)=>{const a=Math.atan2(y1-y0,x1-x0),q=new Path2D();q.arc(x1,y1,w/2,a-Math.PI/2,a+Math.PI/2);q.arc(x0,y0,w/2,a+Math.PI/2,a+Math.PI*1.5);q.closePath();p.addPath(q)};

/* ---------- the pictures ---------- */
const INK='#2b2430',CREAM='#fdeed2';
// everyone shares the book's face: wide white eyes glancing to the side, solid round cheeks, a tiny u for a smile
const look=(x,a,b,w,h,d=0)=>{P(x,`M${a-w} ${b}C${a-w} ${b-h*1.2} ${a-w*.55} ${b-h} ${a} ${b-h}C${a+w*.55} ${b-h} ${a+w} ${b-h*1.2} ${a+w} ${b}C${a+w} ${b+h*1.2} ${a+w*.55} ${b+h} ${a} ${b+h}C${a-w*.55} ${b+h} ${a-w} ${b+h*1.2} ${a-w} ${b}Z`,'#ffffff');const q=Math.min(w,h)*.88;P(x,E(a+d*(w-q*1.08),b,q),'#17131c')};
const rosy=(x,a,b,r,c='#ee6a45')=>P(x,E(a,b,r),c);
const yes=(x,a,b,q=11,c=INK,w=6)=>K(x,`M${a-q} ${b}C${a-q} ${b+q*1.5} ${a+q} ${b+q*1.5} ${a+q} ${b}`,c,w);
// 0 asleep, 1 looking left, 2 looking right, 3 singing with joy
const faces=(q,blush,ink=INK)=>[0,1,2,3].map(m=>big(330,210,q,x=>{
  if(m===0)K(x,'M34 54Q72 92 110 54M220 54Q258 92 296 54',ink,11);else if(m===3)K(x,'M36 70Q72 22 108 70M222 70Q258 22 294 70',ink,11);else{look(x,72,58,46,27,m*2-3);look(x,258,58,46,27,m*2-3)}
  rosy(x,52,132,27,blush);rosy(x,278,132,27,blush);
  if(m===3)P(x,'M126 104C150 114 180 114 204 104C206 146 188 172 165 172C142 172 124 146 126 104Z','#93343a',{inside:l=>{l.fillStyle='#f9a19c';l.fill(E(165,172,30,28))}});else yes(x,165,m?100:112,15,ink,8)}));

const OCTO='#f283b0',PIC={};
const paintings=[
 ()=>{PIC.octoHead=sprite(430,440,x=>P(x,'M215 12C330 12 410 96 410 208C410 268 388 306 380 346C374 400 318 428 215 428C112 428 56 400 50 346C42 306 20 268 20 208C20 96 100 12 215 12Z',OCTO))},
 ()=>{PIC.octoArm=sprite(96,350,x=>P(x,'M8 34C8 12 24 6 48 6C72 6 88 12 88 34C88 130 76 236 70 306C66 350 30 350 26 306C20 236 8 130 8 34Z',OCTO));PIC.octoFace=faces(1,'#ee6a45')},
 ()=>{ // jellyfish: a scalloped bell and long ribbons
  PIC.bell=sprite(400,290,x=>{P(x,'M200 10C322 10 384 98 384 190C388 232 362 246 338 224C318 252 288 252 269 228C249 256 219 256 200 230C181 256 151 256 131 228C112 252 82 252 62 224C38 246 12 232 16 190C16 98 78 10 200 10Z','#a985dc',{inside:l=>{l.fillStyle='#c4a6ec';l.fill(E(200,40,190,92))}});
    for(const[a,b,r]of[[118,58,15],[160,36,10],[262,44,17],[306,82,10],[206,62,8]])P(x,E(a,b,r,r*.8),'#f3e6ff');K(x,'M62 206Q66 190 62 176M131 210Q134 194 131 182M269 210Q272 194 269 182M338 206Q342 190 338 176','#7f59b8',6)})},
 ()=>{PIC.rib=['#cdb2f2','#f3a9cf','#a985dc'].map(c=>sprite(44,330,x=>P(x,'M4 12C4 2 40 2 40 12C42 110 36 220 28 306C26 326 18 326 16 306C8 220 2 110 4 12Z',c)));PIC.jellyFace=faces(.72,'#f0688c')},
 ()=>{ // turtle: shell, head, flippers
  PIC.shell=sprite(440,280,x=>{P(x,'M22 206C20 84 108 14 220 14C332 14 420 84 418 206C330 246 110 246 22 206Z','#2f8a62');
    for(const d of['M176 40C202 34 238 34 264 40C274 62 284 88 288 112C260 124 180 124 152 112C156 88 166 62 176 40Z','M146 52C152 70 144 92 134 112C108 112 80 106 60 96C76 74 108 58 146 52Z','M294 52C288 70 296 92 306 112C332 112 360 106 380 96C364 74 332 58 294 52Z','M52 118C78 130 106 134 132 134C132 158 132 184 134 208C104 206 68 200 44 190C42 164 44 140 52 118Z','M152 136C180 144 260 144 288 136C292 160 292 186 288 212C260 218 180 218 152 212C148 186 148 160 152 136Z','M388 118C362 130 334 134 308 134C308 158 308 184 306 208C336 206 372 200 396 190C398 164 396 140 388 118Z'])P(x,d,'#7cc06a');
    K(x,'M190 62Q220 54 250 62M172 162Q220 172 268 162M76 148Q92 154 110 154M332 154Q350 154 366 148','#b9e08c',6);
    P(x,'M10 196C110 240 330 240 430 196C440 214 434 232 418 238C308 270 132 270 22 238C6 232 0 214 10 196Z','#f6c04c');K(x,'M60 230l4 14M120 242l2 14M190 248v14M250 248v14M320 242l-2 14M380 230l-4 14','#d9922f',6)})},
 ()=>{PIC.tHead=sprite(250,240,x=>{P(x,'M124 10C196 10 238 58 238 120C238 184 194 230 124 230C54 230 12 184 12 120C12 58 52 10 124 10Z','#b4d96c');for(const[a,b,r]of[[92,34,10],[126,26,8],[156,40,11]])P(x,E(a,b,r,r*.75),'#83b84e')});
  PIC.flip=sprite(130,270,x=>{P(x,'M34 10C84 2 122 40 118 116C114 190 74 262 40 262C10 260 6 214 12 146C16 90 2 26 34 10Z','#b4d96c');for(const[a,b,r]of[[62,90,11],[84,126,9],[54,146,12],[62,196,9]])P(x,E(a,b,r,r*.8),'#83b84e')});PIC.turtleFace=faces(.64,'#f07a56')},
 ()=>{ // sea star
  PIC.arm=sprite(170,270,x=>{P(x,'M6 262C10 170 40 40 62 18C74 6 96 6 108 18C130 40 160 170 164 262Z','#fbbd2c');for(const[a,b,r]of[[85,52,9],[85,92,11],[70,134,10],[102,140,10],[85,178,12]])P(x,E(a,b,r),'#fff0c0')});
  PIC.hub=sprite(260,260,x=>P(x,E(130,130,124),'#fbbd2c'));PIC.starFace=faces(.66,'#ee6a45')},
 ()=>{ // coral: a round trunk with a face, and fingers that sway
  PIC.trunk=sprite(400,300,x=>P(x,'M200 10C292 10 336 70 340 150C344 204 372 236 390 262C396 284 370 290 200 292C30 290 4 284 10 262C28 236 56 204 60 150C64 70 108 10 200 10Z','#e4553f'));
  PIC.fing=[[300,0],[250,1],[215,-1]].map(([h,s])=>sprite(150,h,x=>{const p=new Path2D();capsule(p,75,46,75,h+40,72);if(s)capsule(p,75+s*2,h*.62,75+s*44,h*.36,46);P(x,p,'#e4553f');
    for(const[a,b,r]of[[75,34,10],[58,58,8],[92,60,8],[75,92,9],[64,132,7],[88,150,8],[72,h*.82,8]])P(x,E(a,b,r),'#fbd9cd');if(s)P(x,E(75+s*46,h*.34,8),'#fbd9cd')}));PIC.coralFace=faces(.78,'#ff9d86')},
 ()=>{ // small fish, each awake and asleep
  PIC.fish=[['#f58b2e','#fff0d2'],['#f7cf3f','#ef7a3a'],['#ee5f6d','#ffd6cf']].map(([c,d])=>[0,1].map(up=>sprite(200,140,x=>{P(x,'M92 30C96 8 128 4 144 18C138 30 132 36 128 42Z',d);
    P(x,'M14 74C28 34 78 18 122 24C166 30 192 54 192 78C192 104 160 124 116 124C70 124 28 112 14 74Z',c,{inside:l=>{l.fillStyle=d;l.beginPath();l.ellipse(62,72,13,70,.12,0,7);l.fill();l.beginPath();l.ellipse(100,72,8,70,.12,0,7);l.fill()}});
    if(up)look(x,146,66,24,18,1);else K(x,'M126 66Q146 84 166 66',INK,7);rosy(x,132,96,11);yes(x,172,88,7,INK,5)})));
  PIC.tail=['#f58b2e','#f7cf3f','#ee5f6d'].map(c=>sprite(90,120,x=>P(x,'M84 60C66 48 40 6 18 8C2 12 12 44 26 60C12 76 2 108 18 112C40 114 66 72 84 60Z',c)))},
 ()=>{ // the garden around them
  PIC.weed=sprite(150,330,x=>{P(x,'M44 320C14 240 78 190 40 112C28 78 36 44 54 22C60 56 58 84 70 112C100 190 46 240 74 320Z','#2a8c66');P(x,'M92 320C122 240 74 204 104 128C118 156 122 188 112 214C100 254 122 280 116 320Z','#4db083');K(x,'M54 56Q50 90 60 124Q74 180 56 240V300','#17624a',5)});
  PIC.fan=big(260,250,1.1,x=>{P(x,'M112 250C116 220 116 200 112 184C40 184 6 146 12 98C18 40 74 10 130 10C186 10 242 40 248 98C254 146 220 184 148 184C144 200 144 220 148 250Z','#d873b4');K(x,'M130 172V44M112 170L64 60M148 170L196 60M100 172L30 112M160 172L230 112','#a84a90',8)})},
 ()=>{PIC.rock=sprite(520,220,x=>{P(x,'M10 212C10 130 60 96 120 92C150 30 250 10 310 48C350 40 400 70 410 110C470 116 508 160 510 212Z','#8a86c4');P(x,'M10 212C10 160 50 130 110 132C170 140 190 180 200 212Z','#a5a1d8');K(x,'M250 70Q290 60 320 80M350 130Q390 128 420 146M60 160Q80 150 100 154','#c9c5ee',7)});
  PIC.shell2=sprite(120,110,x=>{P(x,'M60 100C40 100 34 92 40 84C14 70 4 44 14 24C30 6 90 6 106 24C116 44 106 70 80 84C86 92 80 100 60 100Z','#f3a3a0');K(x,'M60 86V18M50 84L32 22M70 84L88 22M44 80L18 40M76 80L102 40','#c96a70',5)});
  PIC.whelk=sprite(130,90,x=>{P(x,'M10 54C20 20 60 8 84 24C108 40 104 74 72 80C44 84 24 74 10 54Z','#a98bc4');P(x,'M84 26C100 22 120 34 122 44C110 46 104 44 100 48Z','#8a6aa8');K(x,'M78 66C60 74 44 60 52 48C60 38 76 46 70 56M30 40L40 72M52 24L48 34M84 34L78 42','#5f447c',5)});
  PIC.ring=sprite(70,70,x=>{K(x,E(35,35,27),'#ffffff',6);K(x,'M22 30Q26 20 36 18','#ffffff',5)})},
 ()=>{PIC.sea=ground('#3fa6c4',x=>{
  x.fillStyle='rgba(255,255,255,.13)';for(const d of['M180 -20L380 -20L250 980L-60 980Z','M640 -20L760 -20L860 980L600 980Z','M1080 -20L1330 -20L1620 980L1230 980Z'])x.fill(new Path2D(d)); // light from above
  P(x,'M0 800C120 700 220 690 300 780C380 690 520 650 640 770C760 830 860 790 960 730C1080 650 1200 690 1290 770C1400 690 1510 700 1600 770V1200H0Z','#3591b4');
  P(x,'M0 880C160 810 330 860 470 900C640 940 800 850 980 870C1180 890 1300 850 1600 890V1200H0Z','#2c80a6');
  P(x,'M0 950C300 900 620 980 900 940C1200 900 1400 960 1600 920V1200H0Z','#f3d08c');
  K(x,'M180 1010h.1M330 990h.1M470 1040h.1M640 1010h.1M820 1000h.1M960 1050h.1M1120 990h.1M1290 1030h.1M1440 990h.1M250 1100h.1M560 1120h.1M740 1090h.1M1040 1130h.1M1240 1110h.1M1500 1080h.1','#c99a4e',10);
  K(x,'M380 1070Q430 1056 480 1070M1080 1066Q1130 1052 1180 1066M860 1150Q910 1136 960 1150M90 1140Q130 1128 170 1140','#dcb263',7)})}
];
