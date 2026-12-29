/* ---------- moving pictures ---------- */
const life=mk(1,1),g=life.getContext('2d');life.id='life';
const {sin,cos,PI,abs}=Math,TAU=PI*2;
const put=(c,x,y,ox=c.W/2,oy=c.H/2)=>g.drawImage(c,x-ox,y-oy,c.W,c.H);
const at=(x,y,r,f,sx=1,sy=sx)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);f();g.restore()};
// a straight painted strip, bent: off(0 at the root .. 1 at the tip) gives the sideways push. A few slanted slices look smoother than a hundred straight ones, and cost far less
const slices=(x,c,len,off,up,n=13)=>{const h=len/n,H=c.height/n;let a=off(0);for(let i=0;i<n;i++){const b=off((i+1)/n),k=(up?a-b:b-a)/h,y=up?-(i+1)*h:i*h;x.save();x.transform(1,0,k,1,(up?b:a)-k*y,0);const o=(up?i:n-1-i)?3:0;x.drawImage(c,0,up?c.height-(i+1)*H:i*H,c.width,H+o*H/h,-c.W/2,y,c.W,h+o); // each slice tucks a little under the next, so no seam shows
  x.restore();a=b}};
const bend=(c,len,off)=>slices(g,c,len,off,0),grow=(c,len,off)=>slices(g,c,len,off,1);
const face=(set,a,b,x,y)=>{const m=a.e<.3?0:abs(b/4|0)%2?1+abs(b/2|0)%2:3;put(set[a.e<.3?0:(b|0)%8===7?3:m],x,y)};
const DRAW={
  jelly(a,b,t){const e=a.e,p=e*sin(PI*b),pul=1+.09*p,dn=1-.12*p;
    for(let i=0;i<7;i++){const x=(i-3)*46*pul,l=(250+(i*53%70))*(1-.1*p);at(x,70+(i%2)*8,-x*.0012,()=>bend(PIC.rib[i%3],l,v=>sin((e?PI*b:t*.9)-v*4.4+i*.9)*(10+34*e)*v))}
    at(0,0,0,()=>{put(PIC.bell,0,-20);face(PIC.jellyFace,a,b,0,8)},pul,dn)},
  turtle(a,b,t){const e=a.e,f=sin(PI*b)*e,f2=sin(PI*b+1.3)*e;
    at(150,60,-.5+f2*.5,()=>put(PIC.flip,0,0,60,20),.62);at(-120,66,.95+f2*.45,()=>put(PIC.flip,0,0,60,20),.7);
    at(0,-20,0,()=>put(PIC.shell,30,0),1,1+.03*f);
    at(60,56,.55-f*.95+.03*sin(t),()=>put(PIC.flip,0,0,60,20),.92);
    at(-196+6*f,24+(1-e)*18-10*f2,-.06+f*.1,()=>{put(PIC.tHead,0,0);face(PIC.turtleFace,a,b,-10,22)},.98)},
  fish(a,b,t){const e=a.e,S5=[[-130,-70,1,0],[60,-110,.86,1],[10,10,1.12,0],[-150,80,.84,2],[165,60,.92,2]];
    S5.forEach(([x,y,s,c],i)=>{const q=PI*b/4+i*TAU/5,cx=cos(q)*200,cy=sin(q)*105,k=e*e*(3-2*e),X=x+(cx-x)*k,Y=y+(cy-y)*k+sin(t*1.3+i*2)*6*(1-e)+e*sin(TAU*b/2+i)*12;
      const turn=k>.5?-sin(q):1,dir=Math.sign(turn||1)*Math.max(.25,Math.min(1,abs(turn)*2.4)),w=sin((e?TAU*b*1.5:t*2)+i)*(.1+.42*e);
      at(X,Y,e*cos(q)*.28*Math.sign(turn||1),()=>{at(-74,4,w,()=>put(PIC.tail[c],0,0,80,60));put(PIC.fish[c][e>.3?1:0],0,0)},s*dir,s)})},
  tubes(a,b,t){const e=a.e;[[-150,0,-.16,1.02],[148,0,.18,.94],[-82,1,-.06,1],[84,1,.08,.92]].forEach(([x,c,r,s],i)=>at(x,168,r+e*.09*sin(PI*b+i)+.012*sin(t+i),()=>put(PIC.tube[c],0,0,PIC.tube[c].W/2,PIC.tube[c].H),s*(1-e*.05*sin(TAU*b+i*1.6)),s*(1+e*.17*sin(TAU*b+i*1.6))));
    const p=e*sin(TAU*b+PI);at(0,184,e*.07*sin(PI*b),()=>{put(PIC.tube[2],0,0,PIC.tube[2].W/2,PIC.tube[2].H);face(PIC.tubeFace,a,b,0,-150)},1-.05*p,1+.1*p)},
  scallop(a,b,t){const e=a.e,o=e*abs(sin(PI*b*2))**.7*(b%1<.5?1:.62),tip=e*.1*sin(PI*b);
    at(0,70,tip,()=>{if(o>.02){at(0,-38-46*o,0,()=>put(PIC.inside,0,0),.96,.35+.85*o);at(0,-34-26*o,0,()=>put(PIC.pearl,0,0),.6+.4*o)}
      put(PIC.bowl,0,0);at(0,-6-104*o,-.05*o,()=>{put(PIC.lid,0,0,180,204);face(PIC.lidFace,a,b,0,-96)},1,1-.12*o)})},
  rock(a,b,t){const e=a.e,p=e*sin(TAU*b),lean=v=>v*v*(e*58*sin(PI*b-v*1.1)+4*sin(t*.9)); // the purple coral bends as one, its tips trailing behind
    at(0,222,e*.05*sin(PI*b),()=>{grow(PIC.antler,460,lean,48);face(PIC.antlerFace,a,b,lean(.3),-132)},1-.04*p,1+.07*p)}
};
