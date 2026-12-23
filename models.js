import * as T from 'three';
import * as PR from './props.js';
import {body,solid as benda,geo,inkMat,line,mood} from './skin.js';
const glow=c=>new T.MeshBasicMaterial({color:c});
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group;g.position.set(x,y,z);p.add(g);return g};
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
/* warna per titik untuk bentuk sederhana, supaya memakai bahan bertinta yang sama */
export function paint(g,c,lit=1){const n=g.attributes.position.count,q=new T.Color(c),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b,lit],i*4);g.setAttribute('color',new T.BufferAttribute(a,4));return g}
const prim=(g,c,p,x=0,y=0,z=0,w=.012,mt)=>{const m=new T.Mesh(paint(g,c),mt??inkMat());m.position.set(x,y,z);m.castShadow=true;p.add(m);if(w)m.add(new T.Mesh(g,line(w)));return m};

/* ---------- rangka manusia ---------- */
function human(n,w){const b=body(n,w),B=b.B,H=B.hips.position.y,A=s=>({u:B[s+'u'],l:B[s+'l'],h:B[s+'h']}),G=s=>({u:B[s+'Lu'],l:B[s+'Ll'],f:B[s+'Lf']});
 const r={...b,hips:B.hips,torso:B.torso,chest:B.chest,head:B.head,L:A('L'),R:A('R'),LL:G('L'),RL:G('R')},cur=r.cur={};
 r.pose=(P,a=1)=>{for(const k of KEYS)cur[k]=(cur[k]??0)+((P[k]??0)-(cur[k]??0))*a;const c=cur;
  r.hips.position.y=H+c.hy;r.torso.rotation.set(c.tx,c.ty,c.tz);r.head.rotation.set(c.hx,c.hyaw,0);
  r.L.u.rotation.set(c.lx,c.ly,c.lz);r.L.l.rotation.x=-c.le;r.R.u.rotation.set(c.rx,c.ry,-c.rz);r.R.l.rotation.x=-c.re;
  r.LL.u.rotation.set(c.ll,0,.05);r.LL.l.rotation.x=c.lk;r.LL.f.rotation.x=-c.ll*.35-c.lk*.35;r.RL.u.rotation.set(c.rl,0,-.05);r.RL.l.rotation.x=c.rk;r.RL.f.rotation.x=-c.rl*.35-c.rk*.35};
 for(const o of[r.L.u,r.R.u])o.rotation.order='YXZ';return r}
const KEYS=['hy','tx','ty','tz','hx','hyaw','lx','ly','lz','le','rx','ry','rz','re','ll','lk','rl','rk'];
const idle=t=>({hy:-.015+Math.sin(t*2.2)*.008,tx:.05,ty:.15,lx:.05,lz:.16,le:.35,rx:-.15,rz:.22,re:.5,ll:-.16,lk:.22,rl:.14,rk:.18,hx:-.02});
const run=p=>{const s=Math.sin(p),c=Math.cos(p);return{hy:Math.abs(c)*.07-.09,tx:.38,ty:s*.18,hx:-.22,lx:s*1,lz:.12,le:1.35,rx:-s*.8+.2,rz:.25,re:1.1,ll:-s*1.05,lk:Math.max(0,c)*1.6+.15,rl:s*1.05,rk:Math.max(0,-c)*1.6+.15}};

/* ---------- selendang: rantai titik ---------- */
export class Ribbon{
 constructor(scene,n=13,seg=.13,w=.17,c='#c4211a'){this.n=n;this.seg=seg;this.w=w;this.p=null;const g=this.geo=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));const ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);paint(g,c);this.mesh=new T.Mesh(g,inkMat({side:T.DoubleSide}));this.mesh.frustumCulled=false;this.mesh.castShadow=true;scene.add(this.mesh)}
 update(a,ang,dt,t){const n=this.n,sx=Math.cos(ang),sz=-Math.sin(ang),bx=-Math.sin(ang),bz=-Math.cos(ang);
  if(!this.p||this.p[0].distanceTo(a)>4){this.p=[...Array(n)].map((_,i)=>new T.Vector3(a.x+bx*i*.07,a.y-i*this.seg*.8,a.z+bz*i*.07));this.o=this.p.map(v=>v.clone())}
  const p=this.p,o=this.o;dt=Math.min(dt,.033);
  for(let i=1;i<n;i++){const v=p[i].clone().sub(o[i]).multiplyScalar(.93);o[i].copy(p[i]);p[i].add(v);p[i].y-=5.5*dt*dt;p[i].x+=(bx*1.6+Math.sin(t*3+i*.5)*1.1)*dt*dt;p[i].z+=(bz*1.6+Math.cos(t*2.4+i*.6)*.8)*dt*dt}
  for(let k=0;k<5;k++){p[0].copy(a);for(let i=0;i<n-1;i++){const d=p[i+1].clone().sub(p[i]),l=d.length()||.001;d.multiplyScalar((l-this.seg)/l);if(i){p[i].addScaledVector(d,.5);p[i+1].addScaledVector(d,-.5)}else p[1].sub(d)}for(let i=1;i<n;i++)p[i].y=Math.max(p[i].y,.05)}
  const q=this.geo.attributes.position;for(let i=0;i<n;i++){const w=this.w*(.35+.65*Math.min(1,i/4))/2,tw=Math.sin(t*2+i*.7)*.25;q.setXYZ(i*2,p[i].x-sx*w,p[i].y+tw*w,p[i].z-sz*w);q.setXYZ(i*2+1,p[i].x+sx*w,p[i].y-tw*w,p[i].z+sz*w)}q.needsUpdate=true;this.geo.computeVertexNormals()}
}


/* ---------- tokoh ---------- */
const swap=P=>{const o={...P};for(const[a,b]of[['lx','rx'],['ly','ry'],['lz','rz'],['le','re'],['ll','rl'],['lk','rk']]){o[a]=P[b];o[b]=P[a]}for(const k of['ty','ly','ry','hyaw'])if(o[k])o[k]=-o[k];return o};
export const make={
 raras(scene){const r=human('raras',.012),wp=grp(r.R.h,0,-.09,0),wl=grp(r.L.h,0,-.09,0);let kind='';wp.rotation.x=1.45;
  const rb=new Ribbon(scene,15,.13,.3),rb2=new Ribbon(scene,10,.11,.22),v=new T.Vector3;let ph=0;
  const o={g:r.g,rig:r,mat:r.mat,h:1.85,sk:r.sk,mesh:r.mesh,kill(){scene.remove(rb.mesh,rb2.mesh)},
   weapon(k){if(k==kind)return;kind=k;wp.clear();wl.clear();wp.add(benda(k));if(k=='celurit'){const m=benda(k);m.rotation.y=Math.PI;wl.add(m)}},
   anim(t,dt,st='idle',k=0,sp=1){let P,a=1-Math.exp(-dt*18),pit=null;ph+=dt*13*sp;r.hips.rotation.set(0,0,0);const tb=kind=='tombak',ce=kind=='celurit';
   if(st=='run'){P=run(ph);if(tb){P.rx=.35;P.re=1.1;P.rz=.35;pit=1.25}}
   else if(st=='dash'){P={tx:1.05,hx:-.8,hy:-.2,lx:1.1,lz:.3,le:.1,rx:1.2,rz:.4,re:.1,ll:-1.2,lk:1.5,rl:.7,rk:.3};a=1-Math.exp(-dt*45);pit=1.5}
   else if((st=='a0'||st=='a1'||st=='tusuk')&&tb){const e=k<.25?-k*1.6:Math.min(1,(k-.25)*6);P={hy:-.2,tx:.15+Math.max(0,e)*.35,ty:st=='a1'?-.5+e*.9:.5-e*1.1,rx:-1.5*Math.max(0,e)-.1+(e<0?.9:0),rz:.1,re:1.5*(1-Math.max(0,e)),lx:-1.1,lz:.2,le:.6,ll:-1.05*Math.max(.3,e),lk:.9,rl:.8,rk:.2};pit=1.5;a=1-Math.exp(-dt*60)}
   else if(st=='a0'||st=='a1'){const e=1-(1-Math.min(1,k*1.5))**3,b=ce&&st=='a1',y=st=='a0'||b?-1.5+e*2.7:1.3-e*2.9;P={hy:-.13,tx:.3,ty:y*.5,rx:-1.45,ry:y*.75,rz:0,re:.15,lx:.6,lz:.6,le:.8,ll:-.75,lk:.7,rl:.6,rk:.35,hyaw:-y*.35};if(b)P=swap(P);a=1-Math.exp(-dt*50)}
   else if(st=='a2'||st=='putar'){P={hy:.1+Math.sin(k*3.14)*(st=='a2'?.35:.12),tx:.2,rx:-1.5,ry:-.5,re:0,lx:ce?-1.5:-.4,lz:ce?.2:1.3,le:ce?0:.2,ll:-.9,lk:1.3,rl:.3,rk:1};r.hips.rotation.y=Math.min(1,k*1.35)*6.283*(st=='putar'?2:1);a=1-Math.exp(-dt*40);pit=1.57}
   else if(st=='throw'){P={hy:-.1,tx:.25,ty:-.6+k*.3,lx:-1.6,lz:0,le:.05,rx:.5,rz:.5,re:.8,ll:-.7,lk:.6,rl:.6,rk:.2};a=1-Math.exp(-dt*40)}
   else if(st=='free'){P={hy:-.42,tx:.5,lx:-1.1,le:.7,rx:-1.1+Math.sin(t*14)*.15,re:.8,ll:-1.5,lk:2,rl:.25,rk:1.5,hx:.2};a=1-Math.exp(-dt*14)}
   else if(st=='dead'){P={hy:-.55,tx:.9,hx:.7,lx:.2,rx:.2,le:.2,re:.2,ll:-.2,lk:2.2,rl:-.2,rk:2.2};a=1-Math.exp(-dt*5)}
   else{P=idle(t);P.ll=-.3;P.lk=.28;P.rl=.22;P.rk=.2;P.hy-=.03;P.hyaw=Math.sin(t*.55)*.22;if(tb){P.rx=-.55;P.re=.7;P.rz=.35;pit=.18}}
   r.pose(P,a);const c=r.cur,sw=tb?(pit??.4)-c.rx+c.re-c.tx*.7:st[0]=='a'||st=='putar'?2.9:st=='run'?2.2:1.45;wp.rotation.x+=(sw-wp.rotation.x)*Math.min(1,dt*40);wl.rotation.x=wp.rotation.x;
   r.g.updateWorldMatrix(true,true);const ang=r.g.rotation.y+r.hips.rotation.y;
   r.torso.localToWorld(v.set(.04,.12,-.13));rb.update(v,ang,dt,t);r.torso.localToWorld(v.set(-.06,.1,-.12));rb2.update(v,ang,dt,t+2)}};o.weapon('arit');return o},

 pocong(){const o=body('pocong',.014),{b,c,d}=o.B;let sy=1,pz=0;return{...o,h:1.95,anim(t,dt,s={}){const w=s.wind?.78:1;sy+=(w-sy)*.25;b.scale.set(1+(1-sy)*.5,sy,1+(1-sy)*.5);const y=s.y??0;b.position.y=y;pz+=(y-pz)*.18;const l=(y-pz)*.9;b.rotation.z=Math.sin(t*2.1)*.045;b.rotation.x=s.weak?.32:0;c.rotation.x=(s.weak?.4:s.wind?.32:.04)-l;d.rotation.x=(s.weak?.45:s.wind?-.2:.08)-l*1.2;c.rotation.z=Math.sin(t*2.1+.8)*.07;d.rotation.z=Math.sin(t*2.1+1.6)*.11}}},

 tuyul(){const r=human('tuyul',.012);r.g.scale.setScalar(.66);let ph=0;return{g:r.g,rig:r,mat:r.mat,h:1.15,anim(t,dt,s={}){ph+=dt*17;r.pose(s.weak?{hy:-.35,tx:.8,ll:-1.4,lk:2.2,rl:-1.2,rk:2.2,lx:-.8,rx:-.8,le:1.5,re:1.5,lz:.2,rz:.2}:s.mv?{...run(ph),lx:-2.4+Math.sin(ph)*.4,rx:-2.4-Math.sin(ph)*.4,lz:.4,rz:.4}:{...idle(t),tx:.4,lx:-.9,rx:-.9,lz:.35,rz:.35,le:1.4,re:1.4,hx:-.3,hyaw:Math.sin(t*1.7)*.35,ll:-.5,lk:.7,rl:-.1,rk:.5,hy:-.08},.3)}}},

 kunti(){const r=human('kunti',.013);return{g:r.g,rig:r,mat:r.mat,h:1.95,anim(t,dt,s={}){r.pose(s.weak?{tx:.9,hx:.5,hy:-.35,lx:-.5,rx:-.5,lz:.2,rz:.2,le:.3,re:.3}:s.wind?{tx:-.35,hx:-.4,lz:1.7,rz:1.7,le:.6,re:.6}:{tx:.18,hx:.12+Math.sin(t)*.05,hyaw:Math.sin(t*.8)*.3,lx:-1.1+Math.sin(t*1.7)*.1,rx:-1.1+Math.cos(t*1.5)*.1,le:.35,re:.35,lz:.25,rz:.25},.15);r.hips.position.y+=s.weak?0:.24+Math.sin(t*1.8)*.07;r.hips.rotation.x=s.weak?0:.1+Math.sin(t*2)*.05}}},

 genderuwo(){const r=human('genderuwo',.014);r.g.scale.setScalar(1.36);let ph=0;return{g:r.g,rig:r,mat:r.mat,h:2.75,anim(t,dt,s={}){ph+=dt*6;const w=run(ph);r.pose(s.weak?{hy:-.4,tx:.7,hx:.4,lx:-.9,rx:-.9,lz:.3,rz:.3,ll:-1.3,lk:1.9,rl:-.3,rk:1.9}:s.wind?{hy:-.05,tx:-.3,lx:-2.9,rx:-2.9,lz:.25,rz:.25,le:.4,re:.4,ll:-.3,lk:.4,rl:.3,rk:.3}:s.act?{hy:-.3,tx:.9,lx:-1.1,rx:-1.1,lz:.3,rz:.3,ll:-.9,lk:1.1,rl:.2,rk:.9}:{hy:-.12+Math.sin(t*1.6)*.02,tx:.35,hx:-.2,hyaw:Math.sin(t*.7)*.25,lx:s.mv?w.lx*.5:.1,rx:s.mv?w.rx*.5:.1,lz:.5+Math.sin(t*1.6)*.05,rz:.5+Math.sin(t*1.6)*.05,le:.5,re:.5,ll:s.mv?w.ll*.55:-.35,lk:.55,rl:s.mv?w.rl*.55:.12,rk:.45},s.act?.5:.14)}}},

 banaspati(){const o=body('banaspati',.014),{b,jaw}=o.B,fl=[],C=['#e2401c','#ff8420','#ffd23c'];
  for(let i=0;i<22;i++){const a=i*2.4,l=i/22,g=new T.ConeGeometry(.125-.03*l,.62,7,4).translate(0,.25,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);p.setX(j,p.getX(j)+Math.sin(y*5+i)*.07*y*2)}const m=new T.Mesh(g,glow(C[i%3]));if(i%3==0)m.add(new T.Mesh(g,line(.014)));m.position.set(Math.cos(a)*.19*(1-l*.5),.1+l*.13,Math.sin(a)*.17-.12);m.rotation.set(Math.sin(a)*.45-.35,0,-Math.cos(a)*.6);b.add(m);fl.push(m)}
  return{...o,h:1.75,anim(t,dt,s={}){b.position.y=(s.weak?.42:.95)+Math.sin(t*3)*.07;jaw.rotation.x=s.weak?.1:s.wind||s.act?.55:.12+Math.max(0,Math.sin(t*2.3))*.2;fl.forEach((c,i)=>c.scale.y=(s.weak?.35:s.wind?1.7:1)+Math.sin(t*13+i*1.9)*.25);b.rotation.x=s.act?.6:s.wind?-.3:0;b.rotation.z=Math.sin(t*1.3)*.1}}},

 juru(){const r=human('juru',.014);r.g.scale.setScalar(1.26);const st=grp(r.R.h,0,-.09,0);prim(new T.CylinderGeometry(.02,.026,1.75,8),'#5a2f1c',st,0,.15,0);const hk=prim(new T.TorusGeometry(.12,.018,6,14,3.1),'#e9a92b',st,0,1.03,.12);hk.rotation.y=1.57;const l=benda('lentera',PR,.02);l.scale.setScalar(.3);l.position.set(0,.55,.24);st.add(l);
  return{g:r.g,rig:r,mat:r.mat,h:2.55,anim(t,dt,s={}){st.rotation.x=s.wind?1.2:s.act?1.7:1.02;r.pose(s.weak?{tx:.7,hx:.6,hy:-.3,lx:-.3,rx:-.9,re:.2,lz:.2,rz:.2}:s.wind?{tx:-.2,rx:-2.7,re:.3,lz:.7}:s.act?{tx:.5,rx:-1,re:0,lx:.4,lz:.3}:{tx:.02+Math.sin(t*1.4)*.015,rx:-.7,ry:-.75,re:.3,rz:.3,lx:.05,lz:.25,le:.3,hx:.1+Math.sin(t*1.4)*.02,hyaw:Math.sin(t*.6)*.18},.2)}}},

 nyai(){const r=human('nyai',.012);r.g.scale.setScalar(1.1);const ex=[...Array(8)].map((_,i)=>[r.B[`E${i}u`],r.B[`E${i}l`],i<4?1:-1,i%4]);
  return{g:r.g,rig:r,mat:r.mat,h:2.3,anim(t){r.pose({lx:-.75,rx:-.75,le:1.35,re:1.35,ly:-.35,ry:.35,lz:.12,rz:.12,hx:.05,hyaw:Math.sin(t*.6)*.12,tz:Math.sin(t*.9)*.03},.2);for(const[u,l,x,j]of ex){u.rotation.z=x*(2.65-j*.48+Math.sin(t*1.1+j)*.06);l.rotation.z=x*(.35+Math.sin(t*1.4+j*2)*.12)}}}}
};

/* ---------- ruangan ----------
   Denah ditulis miring 45 derajat: u ke kanan-depan, v ke kanan-belakang.
   k = kotak [u,v,setengah lebar,setengah panjang], b = bundar [u,v,jari-jari] */
const Q=Math.SQRT1_2,ke=(u,v)=>[(u+v)*Q,(u-v)*Q],rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const jarak=(s,x,z)=>{const u=(x+z)*Q,v=(x-z)*Q;if(s.b)return Math.hypot(u-s.b[0],v-s.b[1])-s.b[2];const a=Math.abs(u-s.k[0])-s.k[2],b=Math.abs(v-s.k[1])-s.k[3];return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b))};
const DENAH=[
 {warna:['#54706c','#3f5a5a','#6d8a80'],aksen:'#c9b98a',tepi:'#2c4144',mood:['#d9f2d8','#4a7480','#38e0b4'],kabut:'#0d2226',dinding:'dinding',gaya:'ubin',kolam:'#2fd8b0',
  isi:[{b:[0,0,9.5]},{k:[-2,12,5,5.5]},{k:[12.5,-1,5.5,5]},{k:[-11,-3,4,3.6]}],lubang:[{b:[0,0,2.7]}],awal:[7,-6],tiang:[[-5.5,4.5],[5,5.5],[12.5,-3.5]],medali:[[-2,12.5,2.6],[13,-1,2.6]],
  benda:{pilar:[[-6.4,8.6],[2.2,8.8],[8.6,3.2]],obor:[[-12.5,-5.4],[16.6,-4.8],[-5.8,16.2],[1.8,16.2]],gentong:[[-6,16.4],[-5.2,15.6],[17,3],[16.2,3.4],[-13.8,-.6]],akar:[[-11.6,5.8,0,1.2],[6.4,14,1.2,1.1]],batu:[[-6.8,-7],[9.6,-7.4]]}},
 {warna:['#6d7a34','#4d5c2b','#8a8c44'],aksen:'#d8c878',tepi:'#2f3c20',mood:['#f6f4b4','#55703c','#c8f048'],kabut:'#17240f',dinding:'bambu',gaya:'tanah',kolam:'#7fd8a0',
  isi:[{k:[0,0,8,7]},{k:[-3,12.5,5.5,7]},{k:[13,3,6.5,5]},{b:[-10,-4,5.5]}],lubang:[{k:[2.5,-2.6,3.2,1]},{b:[-3.4,8,1.6]}],awal:[4.5,-5.2],tiang:[[-3,3],[9,5.5],[-3,15]],medali:[[13.5,3,2.4],[-10,-4,2.8]],
  benda:{bambu:[[-7.6,4.6],[4.6,9.4,0,.8],[8.4,-4.8,0,.55]],lentera:[[5.6,1.4],[-6,-6],[17.4,-.8],[0,17.8]],gentong:[[18.4,6.6],[17.6,7],[-7,17.6]],batu:[[-13.2,-7],[6,-6.4,1,.8]],obor:[[-7.6,18],[7.4,7.2]]}},
 {warna:['#6f5a70','#54445c','#8c7082'],aksen:'#f0c0b8',tepi:'#33283e',mood:['#ffe0d8','#6d5290','#ff6aa0'],kabut:'#1c1228',dinding:'dinding',gaya:'tanah',kolam:'#e85a98',
  isi:[{k:[0,0,10,8]},{k:[-5,12,6,6]},{k:[14,-2,6,5]},{k:[6,11,4,4.5]}],lubang:[{k:[-4.5,-1,.75,1.5]},{k:[1.5,2.6,.75,1.5]},{k:[14,-2,1.4,1.4]}],awal:[7.5,-5.5],tiang:[[-7,2.6],[5.4,.6],[-5,9.4]],medali:[[-5,13,2.6],[6,11.5,2.2]],
  benda:{pohon:[[-8.4,-5.4,0,1.05],[8.4,5.8,1,.95],[-9,16.2,2,.9]],nisan:[[-1.6,5.4],[-4.4,5.4],[4.6,-3.6],[-8.6,6],[-1.4,-4.6],[17.6,1.2],[17.6,-4.6],[-1.2,15],[-7.4,10.4],[4,13.8]],obor:[[9.2,-7],[19,2.2],[-10.2,17]],lentera:[[-9.2,-1.6],[2.6,7.2]],gentong:[[9.2,14.6],[8.4,15]]}},
 {warna:['#7d5344','#5f3d38','#9c6a4c'],aksen:'#f2b45c',tepi:'#38211f',mood:['#ffe2b4','#8c4a4c','#ff8a2c'],kabut:'#26100e',dinding:'bata',gaya:'pelat',kolam:'#ff8a24',
  isi:[{k:[0,0,11,8]},{k:[0,12.5,7,6]},{k:[15.5,1,6,5.5]},{k:[-13.5,3,4,4.5]}],lubang:[{k:[-4.4,1,2.1,2.6]},{k:[5.2,-1.6,2.1,2.1]},{b:[0,13,1.7]}],awal:[0,-6],tiang:[[.4,3.8],[-8.6,-4.6],[10.4,4]],medali:[[15.8,1,2.6],[-13.4,3,2.2]],
  benda:{ketel:[[-4.6,16.6,-.785],[18.6,4.6,-.785,.9]],roda:[[-9.8,6.6,-.785],[9.6,6.8,-.785,.8],[-16.4,.4,.785,.9]],pilar:[[-7.4,8.6],[7.4,8.6],[10.4,-7.2]],obor:[[-10.2,-7.2],[20.8,-3.8],[6.2,17.6]],gentong:[[20.6,6],[19.8,6.2],[-16.6,6.8]]}},
 {warna:['#5d6386','#464a6c','#7d7c9c'],aksen:'#f2d48c',tepi:'#262a48',mood:['#fff0c8','#545c9c','#ffc85a'],kabut:'#10142c',dinding:'',gaya:'ubin',kolam:'#ffc85a',
  isi:[{b:[0,1,12]},{k:[0,-13,3.6,6]},{k:[0,14,6,4.5]}],lubang:[{b:[-6.6,5.6,1.7]},{b:[6.6,-4,1.7]}],awal:[0,-9.5],tiang:[[-6.6,-3.6],[6.6,5.4]],medali:[[0,1,3.6]],
  benda:{gapura:[[1.7,18,-.785,1.15]],lentera:[[-2.9,-10],[2.9,-10],[-2.9,-15],[2.9,-15],[-10.6,2],[10.6,1],[-5,11.4],[5,11.4]],obor:[[-9,-5.4],[9,8],[-8,9.2],[8.6,-6.6]],pilar:[[-5.6,15.4],[5.6,15.4]],pohon:[[-12.4,10,0,.9],[12.4,8.8,2,.9]],gentong:[[-5.6,17.6]]}}
];
const RAD={pilar:.75,obor:.42,gentong:.42,batu:.8,bambu:1,lentera:.42,pohon:.55,nisan:.62,ketel:1.7,roda:.7,akar:0,gapura:0},API={pilar:3.36,obor:1.08};
/* lantai dilukis sekali per ruangan */
function lukis(d,E,S){return tex(S,S,g=>{const r=rnd(d.kabut.charCodeAt(3)*77+9),px=S/(2*E);g.translate(S/2,S/2);g.scale(px,px);g.rotate(Math.PI/4);
 const jalur=(L,o)=>{g.beginPath();for(const s of L){if(s.b){g.moveTo(s.b[0]+s.b[2]+o,-s.b[1]);g.arc(s.b[0],-s.b[1],Math.max(.05,s.b[2]+o),0,7)}else{const[u,v,a,b]=s.k;g.rect(u-a-o,-v-b-o,2*(a+o),2*(b+o))}}};
 const pita=()=>{g.fillStyle=d.tepi;g.fillRect(-E*1.5,-E*1.5,E*3,E*3);g.strokeStyle=d.aksen;g.lineWidth=.075;for(let u=-E*1.4;u<E*1.4;u+=.62)for(let v=-E*1.4;v<E*1.4;v+=.62){g.globalAlpha=.35+r()*.4;g.strokeRect(u+.09,v+.09,.44,.44);g.beginPath();g.moveTo(u+.2,v+.42);g.lineTo(u+.2,v+.2);g.lineTo(u+.42,v+.2);g.lineTo(u+.42,v+.34);g.lineTo(u+.31,v+.34);g.stroke()}g.globalAlpha=1};
 const isi=()=>{if(d.gaya!='tanah'){const n=d.gaya=='pelat'?2.2:1.5;for(let i=-22;i<22;i++)for(let j=-22;j<22;j++){const u=i*n+(j%2?n/2:0)*(d.gaya=='ubin'),v=j*n,q=r();g.fillStyle=d.warna[q<.5?0:q<.82?1:2];g.fillRect(u,v,n,n);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=.05;g.beginPath();g.moveTo(u+.07,v+n-.09);g.lineTo(u+.07,v+.07);g.lineTo(u+n-.09,v+.07);g.stroke();g.strokeStyle='rgba(8,6,14,.72)';g.lineWidth=.055;g.strokeRect(u,v,n,n);
   if(d.gaya=='pelat'){g.fillStyle='rgba(8,6,14,.6)';for(const[a,b]of[[.2,.2],[n-.2,.2],[.2,n-.2],[n-.2,n-.2]]){g.beginPath();g.arc(u+a,v+b,.06,0,7);g.fill()}}
   if(r()<.16){g.strokeStyle='rgba(8,6,14,.75)';g.lineWidth=.045;let x=u+r()*n,y=v+r()*n;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=(r()-.5)*.9,y+=(r()-.5)*.9);g.stroke()}}}
  else{g.fillStyle=d.warna[0];g.fillRect(-E*1.5,-E*1.5,E*3,E*3);for(let i=0;i<420;i++){g.fillStyle=d.warna[1+(r()<.4)];g.globalAlpha=.32;g.beginPath();g.ellipse((r()-.5)*E*2.6,(r()-.5)*E*2.6,.5+r()*1.8,.3+r()*.8,r()*3,0,7);g.fill()}g.globalAlpha=1;
   for(let i=0;i<46;i++){const u=(r()-.5)*E*1.9,v=(r()-.5)*E*1.9,n=1+r()*.5;g.fillStyle=d.warna[2];g.strokeStyle='rgba(8,6,14,.7)';g.lineWidth=.06;g.beginPath();g.roundRect(u,v,n,n*.8,.2);g.fill();g.stroke()}
   g.lineWidth=.05;for(let i=0;i<2600;i++){const x=(r()-.5)*E*2.6,y=(r()-.5)*E*2.6;g.strokeStyle=r()<.5?'rgba(8,6,14,.55)':d.warna[2];g.beginPath();g.moveTo(x,y);g.lineTo(x-.12-r()*.1,y-.16-r()*.16);g.stroke()}}};
 const med=(u,v,R)=>{g.save();g.translate(u,-v);g.fillStyle=d.tepi;g.beginPath();g.arc(0,0,R,0,7);g.fill();g.strokeStyle=d.aksen;g.lineWidth=.09;for(const q of[.95,.84,.34]){g.beginPath();g.arc(0,0,R*q,0,7);g.stroke()}g.fillStyle=d.aksen;for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.globalAlpha=.8;g.beginPath();g.ellipse(0,-R*.58,R*.12,R*.23,0,0,7);g.fill();g.beginPath();g.arc(R*.29,-R*.7,R*.05,0,7);g.fill()}g.beginPath();g.arc(0,0,R*.2,0,7);g.fill();g.restore()};
 g.save();pita();jalur(d.isi,-.72);g.fillStyle='#08060c';g.fill();jalur(d.isi,-.8);g.clip();isi();for(const m of d.medali)med(...m);g.restore();
 g.save();jalur(d.lubang,.72);g.fillStyle='#08060c';g.fill();jalur(d.lubang,.64);g.clip();pita();g.restore();
 /* arsiran tinta di pinggir dan cahaya kolam serta api */
 g.lineCap='round';for(let i=0;i<900;i++){const u=(r()-.5)*E*2.4,v=(r()-.5)*E*2.4,[x,z]=ke(u,v),w=Math.min(...d.isi.map(s=>jarak(s,x,z)));if(w<-.1&&w>-1.9){g.strokeStyle='rgba(8,6,14,.5)';g.lineWidth=.05+r()*.05;g.beginPath();g.moveTo(u,-v);g.lineTo(u+.25+r()*.5,-v-.25-r()*.5);g.stroke()}}
 g.globalCompositeOperation='overlay';const sinar=(u,v,R,c,a)=>{const q=g.createRadialGradient(u,-v,0,u,-v,R);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.globalAlpha=a;g.fillStyle=q;g.fillRect(u-R,-v-R,2*R,2*R)};
 for(const s of d.lubang){const q=s.b??s.k;sinar(q[0],q[1],(s.b?q[2]:Math.max(q[2],q[3]))+4,d.kolam,.95)}for(const n in API)for(const p of d.benda[n]??[])sinar(p[0],p[1],5.5,d.mood[2],.8);g.globalAlpha=1})}
/* tepi denah lewat marching squares */
function denah(f,E,h=.5){const n=Math.ceil(2*E/h),V=[],U=[],seg=[],at=(i,j)=>f(-E+i*h,-E+j*h),D=new Float32Array((n+1)**2);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)D[j*(n+1)+i]=at(i,j);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],d=c.map(([a,b])=>D[b*(n+1)+a]);if(d.every(x=>x>=0))continue;const P=[],M=[];for(let k=0;k<4;k++){const l=(k+1)%4,A=c[k],B=c[l];if(d[k]<0)P.push([A[0],A[1]]);if((d[k]<0)!=(d[l]<0)){const t=d[k]/(d[k]-d[l]),q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];P.push(q);M.push([q,d[k]<0])}}
  const w=P.map(([a,b])=>[-E+a*h,-E+b*h]);for(let k=1;k<w.length-1;k++)for(const q of[w[0],w[k],w[k+1]]){V.push(q[0],0,q[1]);U.push((q[0]+E)/(2*E),1-(q[1]+E)/(2*E))}if(M.length==2){const[a,b]=M[0][1]?M:[M[1],M[0]];seg.push([a[0],b[0]].map(([x,y])=>[-E+x*h,-E+y*h]))}}
 return{V,U,seg}}
const has=(x,z,s=1)=>{const q=Math.sin(x*12.9898+z*78.233+s*37.7)*43758.5453;return q-Math.floor(q)};
const cahaya=tex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.35,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const lidah=(()=>{const g=new T.ConeGeometry(.2,.8,7,5).translate(0,.36,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);p.setX(j,p.getX(j)*(1+.5*Math.sin(Math.min(1,y/.5)*3))+Math.sin(y*6)*.06)}return g})();
export function setMood(i){const m=DENAH[i]?.mood??['#ffe8c4','#8a5a78','#ff8a4c'];mood.key.value.set(m[0]);mood.mid.value.set(m[1]);mood.rim.value.set(m[2])}
export function room(i,S=2048){const d=DENAH[i],g=new T.Group,luar=(x,z)=>Math.min(...d.isi.map(s=>jarak(s,x,z))),lub=(x,z)=>Math.min(...d.lubang.map(s=>jarak(s,x,z))),walk=(x,z)=>Math.max(luar(x,z),-lub(x,z));
 let E=0;for(const s of d.isi){const q=s.b??s.k,r=s.b?q[2]:Math.hypot(q[2],q[3]),[x,z]=ke(q[0],q[1]);E=Math.max(E,Math.abs(x)+r,Math.abs(z)+r)}E=Math.ceil(E)+1;
 const q={g,col:[],hooks:[],api:[],sky:d.kabut,walk,luar,E,start:ke(...d.awal),rim:d.mood[2]};
 const L=denah(walk,E),fg=new T.BufferGeometry;fg.setAttribute('position',new T.Float32BufferAttribute(L.V,3));fg.setAttribute('uv',new T.Float32BufferAttribute(L.U,2));fg.setAttribute('normal',new T.Float32BufferAttribute(L.V.map((_,k)=>k%3==1?1:0),3));
 const map=lukis(d,E,S),fm=new T.MeshLambertMaterial({map});fm.onBeforeCompile=s=>{Object.assign(s.uniforms,mood);s.fragmentShader='uniform vec3 key,mid;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float sh=1.;
  #if defined(USE_SHADOWMAP)&&(NUM_DIR_LIGHT_SHADOWS>0)
  sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
  #endif
  outgoingLight=diffuseColor.rgb*mix(mid*.42,key*1.05,smoothstep(.3,.7,sh));
  #include <opaque_fragment>`)};fm.customProgramCacheKey=()=>'lantai';const lantai=new T.Mesh(fg,fm);lantai.receiveShadow=true;g.add(lantai);
 /* tebing */
 const cv=[],cc=[],cn=[],batu=new T.Color(d.warna[2]),gelap=new T.Color(d.warna[1]).multiplyScalar(.5),kb=new T.Color(d.kabut),baris=[[0,.04,batu],[-.42,.04,batu],[-.44,-.16,gelap],[-1.2,0,gelap.clone().lerp(kb,.35)],[-2.6,.2,gelap.clone().lerp(kb,.8)],[-7,.1,kb]];
 for(const[a,b]of L.seg){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;let nx=dz/l,nz=-dx/l;if(walk((a[0]+b[0])/2+nx*.2,(a[1]+b[1])/2+nz*.2)<0){nx=-nx;nz=-nz}
  const T_=(p,k)=>{const o=baris[k][1]+(k>2?(has(Math.round(p[0]*1.6),Math.round(p[1]*1.6),k)-.5)*.8:0);return[p[0]+nx*o,baris[k][0],p[1]+nz*o]};for(let k=0;k<baris.length-1;k++){const A=T_(a,k),B=T_(b,k),C=T_(b,k+1),D=T_(a,k+1);for(const[p,m]of[[A,k],[B,k],[C,k+1],[A,k],[C,k+1],[D,k+1]]){cv.push(...p);cn.push(nx,.1,nz);const w=baris[k==0?0:m][2];cc.push(w.r,w.g,w.b,1)}}}
 const cg=new T.BufferGeometry;cg.setAttribute('position',new T.Float32BufferAttribute(cv,3));cg.setAttribute('normal',new T.Float32BufferAttribute(cn,3));cg.setAttribute('color',new T.Float32BufferAttribute(cc,4));g.add(new T.Mesh(cg,inkMat({side:T.DoubleSide})));
 /* kolam menyala di dalam lubang */
 for(const s of d.lubang){const p=s.b??s.k,[x,z]=ke(p[0],p[1]),m=new T.Mesh(s.b?new T.CircleGeometry(p[2]+.3,40):new T.PlaneGeometry(2*p[2]+.5,2*p[3]+.5),new T.MeshBasicMaterial({color:new T.Color(d.kolam).multiplyScalar(.95),map:riak}));m.rotation.set(-Math.PI/2,0,Math.PI/4);m.position.set(x,-1.05,z);g.add(m);const h=new T.Sprite(new T.SpriteMaterial({map:cahaya,color:d.kolam,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,fog:false})),R=(s.b?p[2]:Math.max(p[2],p[3]))*3.4;h.scale.set(R,R,1);h.position.set(x,.1,z);g.add(h)}
 /* benda, satu gambar untuk semua salinan */
 const M=new T.Matrix4,taruh={},put=(n,x,z,r=0,s=1,y=0)=>(taruh[n]??=[]).push(M.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,s,s)).clone());
 const nyala=(x,y,z,s=1)=>{const a=new T.Group;a.position.set(x,y,z);[['#ff5a1c',1.25],['#ffa02c',.9],['#fff0a0',.5]].forEach(([c,k],j)=>{const m=new T.Mesh(lidah,glow(c));m.scale.setScalar(k*s);m.position.z=j*.05;m.position.x=(j-1)*.04;m.userData.k=k*s;a.add(m)});const h=new T.Sprite(new T.SpriteMaterial({map:cahaya,color:'#ff8a3c',transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,fog:false}));h.scale.set(4.4*s,4.4*s,1);h.position.y=.35;a.add(h);g.add(a);q.api.push(a)};
 for(const n in d.benda)for(const[u,v,r=(has(u,v)-.5)*.9,s=1]of d.benda[n]){const[x,z]=ke(u,v),lurus=/pilar|lentera|obor/.test(n);put(n,x,z,lurus?Math.PI/4:r,s);if(RAD[n])q.col.push([x,z,RAD[n]*s]);if(API[n])nyala(x,API[n],z,n=='pilar'?1.25:.85);if(n=='gapura'){const[a,b]=ke(u-3.4,v);put(n,a,b,r+Math.PI,s)}}
 for(const[u,v]of d.tiang){const[x,z]=ke(u,v);put('tiang',x,z,Math.PI/4);q.col.push([x,z,.35]);q.hooks.push([x,z])}
 if(d.dinding){let k=0;const pasang=(x,z,nx,nz)=>{if(luar(x+nx*1.4,z+nz*1.4)<.5||luar(x+nx*.05,z+nz*.05)<-.12)return;const a=Math.atan2(-nx,-nz);if(d.dinding=='bambu')put('bambu',x+nx*1.2+has(x,z)*.5,z+nz*1.2,has(z,x)*6,.8+has(x,z)*.4);else if(k++%4==3){put('pilar',x+nx*.4,z+nz*.4,Math.PI/4);nyala(x+nx*.4,3.36,z+nz*.4,1.25)}else put(d.dinding,x+nx*.4,z+nz*.4,a)};
  for(const s of d.isi){if(s.b){const n=Math.round(6.283*s.b[2]/2.42);for(let j=0;j<n;j++){const a=j/n*6.283,nx=Math.cos(a),nz=Math.sin(a);if(nz>-.25)continue;const[x,z]=ke(s.b[0],s.b[1]);pasang(x+nx*s.b[2],z+nz*s.b[2],nx,nz)}continue}
   const[u,v,a,b]=s.k,W=2.42;let n=Math.round(2*a/W);for(let j=0;j<n;j++){const[x,z]=ke(u-a+(j+.5)*2*a/n,v+b);pasang(x,z,Q,-Q)}n=Math.round(2*b/W);for(let j=0;j<n;j++){const[x,z]=ke(u-a,v-b+(j+.5)*2*b/n);pasang(x,z,-Q,-Q)}}}
 for(let j=0;j<16;j++){const a=j*.3927+.2,R=E*1.02+has(j,3)*7;put('batu',Math.cos(a)*R,Math.sin(a)*R,j,3+has(j,1)*3,-9-has(j,5)*4)}
 for(const n in taruh){const L=taruh[n],mk=mt=>{const m=new T.InstancedMesh(geo(n,PR),mt,L.length);L.forEach((x,j)=>m.setMatrixAt(j,x));m.frustumCulled=false;g.add(m);return m};const m=mk(inkMat());m.castShadow=m.receiveShadow=true;mk(line(.022))}
 /* abu melayang */
 const n=90,pp=new Float32Array(n*3);for(let j=0;j<n;j++)pp.set([(has(j,1)-.5)*2*E,has(j,2)*6-.5,(has(j,3)-.5)*2*E],j*3);const pg=new T.BufferGeometry;pg.setAttribute('position',new T.BufferAttribute(pp,3));const abu=new T.Points(pg,new T.PointsMaterial({color:d.mood[2],size:.09,map:cahaya,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));g.add(abu);
 q.anim=(t,dt)=>{q.api.forEach((a,j)=>a.children.forEach((m,k)=>{if(k<3){m.scale.y=m.userData.k*(1+Math.sin(t*(11+k*3)+j*2+k)*.2);m.rotation.z=Math.sin(t*(5+k)+j)*.13}else m.material.opacity=.4+Math.sin(t*9+j*3)*.05}));riak.offset.set(t*.02,Math.sin(t*.3)*.05);for(let j=0;j<n;j++){let y=pp[j*3+1]+dt*(.25+has(j,7)*.4);if(y>6)y=-.5;pp[j*3+1]=y;pp[j*3]+=Math.sin(t*.7+j)*dt*.25}pg.attributes.position.needsUpdate=true};
 q.free=()=>{map.dispose();g.traverse(m=>{if(m.isInstancedMesh)m.dispose()});for(const o of[fg,cg,pg])o.dispose();g.removeFromParent()};return q}
const riak=tex(256,256,(g,w)=>{const r=rnd(5);g.fillStyle='#9a9a9a';g.fillRect(0,0,w,w);g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<34;i++){const x=r()*w,y=r()*w,R=9+r()*26;for(const a of[-w,0,w])for(const b of[-w,0,w]){g.beginPath();g.ellipse(x+a,y+b,R,R*.7,0,0,7);g.stroke()}}g.strokeStyle='#555';g.lineWidth=3;for(let i=0;i<20;i++){g.beginPath();g.arc(r()*w,r()*w,6+r()*18,0,5);g.stroke()}},1.4,1.4);

export function lights(scene,shadow=12){scene.add(new T.HemisphereLight('#f4f2ff','#6f6a92',1.35));const s=new T.DirectionalLight('#ffedc9',2.9);s.position.set(-11,12.4,11.2);s.castShadow=true;s.shadow.mapSize.set(2048,2048);const c=s.shadow.camera;c.left=c.bottom=-shadow;c.right=c.top=shadow;c.far=60;s.shadow.bias=-.0008;s.shadow.normalBias=.03;scene.add(s,s.target);return s}
export {T,glow,tex};
