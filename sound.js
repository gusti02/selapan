/* Semua suara dibuat langsung di browser, tanpa file audio. */
let ac,out,noise,mute=false;
export function wake(){if(ac){ac.resume();return}try{ac=new AudioContext}catch{return}out=ac.createDynamicsCompressor();const v=ac.createGain();v.gain.value=.55;out.connect(v).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
export const setMute=m=>mute=m;
const env=(g,v,d,t)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
function tone(f0,f1,d,v,type='sine',wait=0){const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,v,d,t);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(f0,f1,d,v,q=1,type='bandpass'){const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,v,d,t);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const gong=(f,v,d,w=0)=>[1,2.76,5.4].forEach((k,i)=>tone(f*k,f*k*.995,d/(i+1),v/(i*1.8+1),'sine',w));
const r=()=>.93+Math.random()*.14;
const S={
 swing:p=>hiss(900*r(),p==2?3600:2600,p==2?.26:.13,p==2?.5:.32,1.6),
 hit:p=>{const k=r();tone((p?190:240)*k,p?48:80,p?.24:.13,p?1:.7);hiss(2600*k,500,p?.13:.07,p?.8:.5,.8)},
 dash:()=>hiss(500,2400,.17,.42,.7),
 latch:()=>{hiss(3200,900,.09,.5,2);tone(330,520,.08,.25,'triangle')},
 bind:()=>{tone(130,38,.4,1);hiss(1800,250,.24,.9,.6);gong(196,.16,.8)},
 hurt:()=>{tone(150,55,.26,.9,'triangle');hiss(700,200,.18,.6,.7)},
 stomp:()=>{tone(90,30,.34,.95);hiss(420,90,.24,.7,.6,'lowpass')},
 weak:()=>gong(294,.2,.7),
 free:()=>[392,466,523,622].forEach((f,i)=>gong(f,.17,1.3,i*.09)),
 kill:()=>{hiss(3800,300,.22,.7,1);tone(120,36,.3,.8)},
 perfect:()=>{gong(784,.16,.9);gong(1046,.1,.8,.05)},
 warn:()=>tone(150,210,.16,.16,'triangle'),
 scream:()=>{tone(620,980,.35,.11,'sawtooth');hiss(1400,2600,.35,.2,3)},
 clear:()=>[262,311,392,523].forEach((f,i)=>gong(f,.2,1.6,i*.13)),
 pick:()=>gong(147,.34,1.8),
 habis:()=>tone(170,95,.16,.3,'triangle'),
 tukar:()=>{tone(220,660,.24,.3,'triangle');gong(330,.16,.7)},
 lahir:()=>{hiss(300,1400,.3,.28,1.2);tone(70,130,.28,.3)},
 jurus:()=>{gong(233,.24,.9);hiss(500,3800,.3,.5,1)},
 /* gumaman tanpa kata: beberapa suku kata bernada sesuai tokohnya */
 gumam:({f,ty,n})=>{for(let i=0;i<n;i++){const t=ac.currentTime+i*.105+Math.random()*.02,o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain(),k=f*(.88+Math.random()*.26);o.type=ty;o.frequency.setValueAtTime(k*1.06,t);o.frequency.exponentialRampToValueAtTime(k*.9,t+.1);b.type='bandpass';b.Q.value=2.2;b.frequency.value=Math.max(f*2,[520,760,980,640][Math.floor(Math.random()*4)]);env(g,.2,.1,t);o.connect(b).connect(g).connect(out);o.start(t);o.stop(t+.13)}}};
let last={};
export function sfx(n,p){if(!ac||mute||ac.state!='running')return;const t=ac.currentTime;if(t-(last[n]??-1)<.035)return;last[n]=t;S[n](p)}
