/* ---------- the jellyfish plays the lead: a new melody every time it wakes, and synth-pop when it is first ---------- */
PLAY.jelly=PLAY.seahorse;SONGS.jelly=SONGS.seahorse;GAIN.jelly=GAIN.seahorse;for(const o of[PLAY,SONGS,GAIN])delete o.seahorse;
// the turtle opens its mouth to sing
const swim=DRAW.turtle;DRAW.turtle=(a,b,t)=>{const F=PIC.turtleFace;if(b%2<1.4)PIC.turtleFace=[F[0],F[3],F[3],F[3]];swim(a,b,t);PIC.turtleFace=F};
