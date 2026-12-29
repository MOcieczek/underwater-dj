/* ---------- the sea grass: tall slender stalks rooted behind the star, with a face resting loosely among them ---------- */
paintings.splice(-1,0,()=>{
  PIC.blade=[['#2f9a5e','#57bd7c'],['#6cc24f','#a5df7c'],['#46ad55','#8ad487']].map(([c,l])=>sprite(70,640,x=>{P(x,'M25 634C12 560 6 450 10 330C13 210 18 100 30 22C33 6 41 6 43 24C54 110 62 220 60 340C58 460 54 560 45 634Z',c);K(x,'M36 80Q30 300 35 590',l,5)}));
  PIC.leafFace=faces(.6,'#f5805c')});
DRAW.grass=(a,b,t)=>{const e=a.e;
  // a slow wave runs up every stalk, and the tips trail behind it
  const flow=(i,v)=>v*(e*(74*sin(PI*b/2-v*4.6+i*.22)+30*v*sin(PI*b-v*3+i*.35))+(9+9*v)*sin(t*.8-v*2.4+i*.4));
  [[-104,-.2,0,.62],[-78,-.13,1,.82],[-50,-.075,2,.94],[-20,-.025,0,1.06],[12,.02,1,.98],[42,.07,2,1.04],[72,.125,0,.86],[100,.19,1,.68]].forEach(([x,r,c,s],i)=>at(x,338,r+e*.05*sin(PI*b/2+i*.2),()=>grow(PIC.blade[c],640*s*(1+e*.05*sin(PI*b+i)),v=>flow(i,v),110)));
  at(flow(3.5,.46),42+e*10*sin(TAU*b),e*.1*sin(PI*b/2),()=>face(PIC.leafFace,a,b,0,0))};
