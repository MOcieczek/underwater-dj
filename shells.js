/* ---------- three scallops, one sound: the big one knocks low and slow, the small one rattles high in the gaps ---------- */
{
const {bars,steps,bell}=TONE,tint=(c,col)=>{const o=mk(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='color';x.fillStyle=col;x.fillRect(0,0,o.width,o.height);x.globalCompositeOperation='destination-in';x.drawImage(c,0,0);o.W=c.W;o.H=c.H;return o};
const KIN={scallop2:'#f7b52c',scallop3:'#d98af0'},OWN={};
paintings.splice(-1,0,()=>{for(const id in KIN)OWN[id]=Object.fromEntries(['lid','bowl','inside'].map(n=>[n,tint(PIC[n],KIN[id])]))});
const one=DRAW.scallop;for(const id in KIN)DRAW[id]=(a,b,t)=>{const was={...PIC};Object.assign(PIC,OWN[id]);one(a,id==='scallop2'?b/2:b+.25,t);Object.assign(PIC,was)};
const clack=(k,t,g,q)=>{k.osc(t,.045/q**.7,{f:1500*q,f1:1150*q,ft:.03,g});k.osc(t,.03/q**.7,{f:2750*q,g:g*.5});k.noise(t,.018,{type:'bandpass',f:3200*q,g:g*.9});if(q<1)k.osc(t,.16,{f:420,f1:300,ft:.05,g:g*.8})};
PLAY.scallop2=(k,s)=>bars(b=>{s.cp.filter((_,i)=>i%3===0).forEach((x,i)=>clack(k,s.at(b,x),i?.75:1,i%2?.62:.5));clack(k,s.at(b,s.n-.5),.6,.7);if(b%2)clack(k,s.at(b,s.n-.25),.7,.5);bell(k,s.at(b,1),1.2,s.ch[b][0]+12,.34)});
PLAY.scallop3=(k,s)=>bars(b=>{for(const x of steps(s,.25))if(!s.cp.includes(x))clack(k,s.at(b,x),x%1===.5?.8:.42,x%.5?1.9:1.6);if(b%2===0)for(let i=0;i<6;i++)clack(k,s.at(b,s.n-1+i/6),.3+i*.1,1.5+i*.12);bell(k,s.at(b,s.n-.5),.6,s.ch[b][3]+24,.3)});
PLAY['scallop2+']=(k,s)=>bars(b=>steps(s,.25).forEach((x,i)=>clack(k,s.at(b,x),i%4?.45+.1*(i%4):1,[.5,.62,.74,.62][i%4])));
PLAY['scallop3+']=(k,s)=>bars(b=>steps(s,1/6).forEach((x,i)=>clack(k,s.at(b,x),i%6?.35+.08*(i%6):.9,1.4+.14*(i%6))));
Object.assign(GAIN,{scallop2:.62,scallop3:.5,'scallop2+':.65,'scallop3+':.55});SONGS.scallop2=SONGS.scallop3=SONGS.scallop;
}
