/* A record under a hand: plays a short piece of sound forwards and backwards. Left alone it scratches in time; when the finger moves, the finger decides. */
const STROKES=[[0,.25,0,.3],[.25,.25,.3,0],[.5,.25,0,.3],[.75,.125,.3,.1],[.875,.125,.1,.3],[1,.5,.3,0],[1.5,.125,0,.16],[1.625,.125,.16,0],[1.75,.125,0,.16],[1.875,.125,.16,0]];
const hand=b=>{const x=((b%2)+2)%2,[s,l,a,z]=STROKES.findLast(q=>q[0]<=x);return a+(z-a)*(.5-.5*Math.cos(Math.PI*(x-s)/l))};
registerProcessor('scratch',class extends AudioWorkletProcessor{
  constructor(){super();this.pos=0;this.aim=0;this.moved=-1;this.loud=0;this.port.onmessage=({data:d})=>{if(d.seg)Object.assign(this,d);if(d.move){if(currentTime-this.moved>.15)this.aim=this.pos;this.aim+=d.move;this.moved=currentTime}if(d.off)this.off=1}}
  process(_,[[o]]){const s=this.seg;if(!s)return true;const n=s.length;
    for(let i=0;i<o.length;i++){const t=currentTime+i/sampleRate,free=t-this.moved<.15,to=free?this.aim:hand((t-this.t0)/this.beat),was=this.pos;
      this.pos+=(to-this.pos)*(free?110:260)/sampleRate;const v=Math.abs(this.pos-was)*sampleRate;this.loud+=(Math.min(1,v*1.6)-this.loud)*.01;
      let p=this.pos*this.rate%n;if(p<0)p+=n;const j=p|0,f=p-j;o[i]=(s[j]*(1-f)+s[(j+1)%n]*f)*this.loud}
    return !this.off}
});
