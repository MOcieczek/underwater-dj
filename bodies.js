/* ---------- one body: limbs are cut out together as a single shape, then painted with one sheet of colour ---------- */
{
const T={}; // shapes to cut with, and the painted sheets
paintings.splice(-1,0,
 ()=>{const cut=(w,h,d)=>sprite(w,h,x=>{x.fillStyle='#000';x.fill(D(d))});
  T.head=cut(430,430,'M215 10C332 10 412 98 412 210C412 280 372 318 352 372C340 410 300 424 215 424C130 424 90 410 78 372C58 318 18 280 18 210C18 98 98 10 215 10Z');
  T.ray=cut(180,260,'M18 156C40 140 48 96 56 50C60 6 120 6 124 50C132 96 140 140 162 156L104 250H76Z');T.mid=cut(236,236,E(118,118,114));
  T.rayDots=sprite(180,260,x=>{for(const[a,b,r]of[[90,46,10],[90,84,12],[78,122,10],[106,132,9]])P(x,E(a,b,r),'#ffe9a8')});
  // coral fingers: broad at the root, round at the tip, some of them forked
  const F=[[440,0],[430,1],[325,0]].map(([h,s])=>{const p=new Path2D(`M110 ${h-20}V44C110 2 180 2 180 44V${h-20}C180 ${h} 110 ${h} 110 ${h-20}Z`);if(s){capsule(p,145,h*.52,212,h*.36,54);capsule(p,212,h*.36,226,h*.21,54)}return[h,s,p]});
  T.fing=F.map(([h,,p])=>cut(290,h,p));T.fingDots=F.map(([h,s])=>sprite(290,h,x=>{for(const[a,b,r]of[[145,34,10],[130,62,8],[160,80,8],[142,h*.29,9],[130,h*.41,7]])P(x,E(a,b,r),'#fbd9cd');if(s)for(const[a,b,r]of[[227,h*.2,9],[214,h*.29,7]])P(x,E(a,b,r),'#fbd9cd')}));
  T.foot=cut(300,110,'M66 4C72 50 58 72 22 86C2 100 40 106 150 106C260 106 298 100 278 86C242 72 228 50 234 4Z')},
 ()=>{const sheet=(w,h,c)=>sprite(w,h,x=>P(x,new Path2D(`M0 0H${w}V${h}H0Z`),c),S,.2);T.pink=sheet(1120,960,OCTO);T.blue=sheet(560,560,'#3d74d8');T.red=sheet(960,840,'#e4553f');PIC.starFace=faces(.62,'#ff8f70','#14204a');PIC.coralFace=faces(.66,'#ff9d86')});
const cv={};
// draw(x) cuts the shape, dots(x) adds the spots; the sheet is laid over the whole in between
function whole(id,a,sheet,draw,dots){const w=sheet.W,h=sheet.H,k=Math.min(2,a.s*DPR),c=cv[id]??=mk(1,1),W=Math.ceil(w*k),H=Math.ceil(h*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);const home=()=>x.setTransform(k,0,0,k,W/2,H/2);home();draw(x);
  home();x.globalCompositeOperation='source-in';x.drawImage(sheet,-w/2,-h/2,w,h);x.globalCompositeOperation='source-over';dots?.(x);g.drawImage(c,-w/2,-h/2,W/k,H/k)}
const on=(x,X,Y,r,f,sy=1)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(1,sy);f();x.restore()};
const strip=(x,c,len,up,off)=>slices(x,c,len,off,up,11);
// a leg is drawn along its own curve, so it keeps its thickness when it bends and always ends in a round tip
const N=22,FAT=[63,63,57,48,41,36,33,30,28,26,24],fat=v=>{const q=v*10,i=Math.min(9,q|0);return FAT[i]+(FAT[i+1]-FAT[i])*(q-i)};
function limb(x,len,off,id){const L=[],R=[];let r=0,cx=0,cy=0,n=0;for(let j=0;j<=N;j++){const v=j/N,s=(off(v+.01)-off(v-.01))/(.02*len),k=1/Math.hypot(1,s),X=off(v),Y=v*len,wob=v<.97?.8*sin(j*1.3+id*3)+.5*sin(j*2.9+id):0;r=fat(v);L.push([X-(r+wob)*k,Y+(r+wob)*k*s]);R.push([X+(r-wob)*k,Y-(r-wob)*k*s]);cx=X;cy=Y;n=Math.atan2(-s,1)}
  const p=[...L,...Array.from({length:9},(_,j)=>{const q=n+PI-(j+1)*PI/10;return[cx+Math.cos(q)*r,cy+Math.sin(q)*r]}),...R.reverse()];
  x.beginPath();x.moveTo(...p[0]);for(let j=1;j<p.length-1;j++)x.quadraticCurveTo(p[j][0],p[j][1],(p[j][0]+p[j+1][0])/2,(p[j][1]+p[j+1][1])/2);x.lineTo(...p.at(-1));x.closePath();x.fillStyle='#000';x.fill()}

DRAW.octopus=(a,b,t)=>{const e=a.e,hop=e*abs(sin(PI*b)),lean=e*sin(PI*b),dx=lean*26,dy=-hop*34+e*14,sq=e*.06*(1-2*hop);
  whole('octopus',a,T.pink,x=>on(x,dx,dy,lean*.09,()=>{
    // neighbouring legs swing together, so two never melt into one
    [[-112,86,.98,1],[112,86,-.98,-1],[-88,112,.5,0],[88,112,-.5,0],[-38,122,.17,0],[38,122,-.17,0]].forEach(([X,Y,o,up],i)=>{
      const r=o+(up?e*(1+.42*sin(PI*b+(up>0?0:PI)))*up:e*.13*sin(PI*b+X*.004))+sin(t*1.2+X*.008)*.04,amp=8+24*e;
      on(x,X,Y,r,()=>{x.translate(0,-50);limb(x,i>3?274:309,v=>sin((e?TAU*b:t*1.4)-v*4.2+X*.008)*amp*v*v+(i<4?Math.sign(o)*44:0)*v*v*(1-e*.4),i)})});
    x.save();x.translate(0,150);x.scale(1+sq,1-sq);x.drawImage(T.head,-215,-392,430,430);x.restore()}));
  at(dx,dy,lean*.09,()=>face(PIC.octoFace,a,b,0,-8))};

DRAW.star=(a,b,t)=>{const e=a.e,l=sin(PI*b)*e,r=l*.34+e*.12*sin(PI*b/4),rays=(x,im)=>{for(let i=0;i<5;i++)on(x,0,0,r+i*TAU/5+e*.09*sin(TAU*b+i*2.4),()=>x.drawImage(im,-90,-245,180,260),1+.1*e*abs(sin(PI*b+i)))};
  whole('star',a,T.blue,x=>{x.drawImage(T.mid,-118,-118,236,236);rays(x,T.ray)},x=>rays(x,T.rayDots));at(0,0,l*.34,()=>face(PIC.starFace,a,b,0,12))};

DRAW.coral=(a,b,t)=>{const e=a.e,F=[[-1.02,2,-1],[1.04,2,1],[-.5,1,-1],[.52,1,1],[.01,0,1]],p=e*sin(TAU*b);
  const fan=(x,set)=>F.forEach(([r,c,m],i)=>{const im=set[c];on(x,Math.sin(r)*34,112,r*(1+.1*p)+e*.05*sin(PI*b)+.012*sin(t+i),()=>{x.scale(m,1);strip(x,im,im.H*(1+e*.1*sin(TAU*b+i*1.9)),1,v=>m*v*v*(e*52*sin(PI*b-v*2+i*.5)+5*sin(t+i)),40)})});
  whole('coral',a,T.red,x=>{x.drawImage(T.foot,-150,62,300,110);fan(x,T.fing)},x=>fan(x,T.fingDots));at(e*10*sin(PI*b),-4*p,0,()=>face(PIC.coralFace,a,b,0,22))};
}
