/* Memasang permukaan hasil pahatan (mesh.js) ke tulang, plus gaya gambar bertinta */
import * as T from 'three';
import * as M from './mesh.js';
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
/* cahaya ruangan, dipakai bersama semua bahan bertinta */
export const mood={key:{value:new T.Color('#ffe2b0')},mid:{value:new T.Color('#8a5f86')},rim:{value:new T.Color('#ff7a3c')},ink:{value:new T.Color('#0b0712')},dir:{value:new T.Vector3(-.55,.62,.56)}};
export function inkMat(o={}){const m=new T.MeshLambertMaterial({vertexColors:true,side:o.side??T.FrontSide});const hit={value:0},tint={value:new T.Color('#fff')};m.userData={hit,tint};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,mood,{hit,tint});
  s.vertexShader='attribute vec2 ku;varying vec2 vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=ku;');
  s.fragmentShader=`uniform vec3 key,mid,rim,ink,dir,tint;uniform float hit;varying vec2 vK;
  float kawung(vec2 u){float d=1.;for(int i=0;i<2;i++){vec2 p=abs(fract(u+.5*float(i))-.5);d=min(d,length(vec2((p.x+p.y)*.7071-.2,(p.x-p.y)*.7071)*vec2(1.,1.9))-.15);d=min(d,length(p)-.035);}return d;}
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 base=vColor.rgb;float glo=step(vColor.a,.25),wajah=step(vColor.a,.75)*(1.-glo);
  if(vK.x>.5){float w=fwidth(vK.y)*1.2,k=smoothstep(w,-w,kawung(vK*.5));base=mix(base,base*2.6+vec3(.42,.22,.05),k*.85);}
  vec3 N=normalize(normal),V=normalize(vViewPosition);vec3 L=normalize((viewMatrix*vec4(dir,0.)).xyz);
  float sh=1.;
  #if defined(USE_SHADOWMAP)&&(NUM_DIR_LIGHT_SHADOWS>0)
  sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
  #endif
  sh=mix(sh,1.,wajah);float nl=dot(N,L)+wajah*.16;float a=fwidth(nl)*.9+.012;
  float lit=smoothstep(.2-a,.2+a,nl)*smoothstep(.35,.65,sh),dark=smoothstep(-.2+a,-.2-a,nl);
  vec3 c=base*mix(mid*1.05,key*1.28,lit);
  c+=base*key*.42*smoothstep(.8-a,.8+a,nl)*lit;
  c=mix(c,ink+base*.045,dark*.96);
  float fr=1.-max(dot(N,V),0.);float r=smoothstep(.56,.62,fr)*smoothstep(-.05,.1,N.x*.75+N.y*.55);
  c+=rim*(base*.8+.12)*r*(1.-lit*.55);
  c=mix(c,mix(vColor.rgb*1.25,rim*1.2+.12,step(.97,min(vColor.r,vColor.b))),glo);
  outgoingLight=mix(c,tint,hit);
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'tinta';return m}
const lines={};
export const line=(w,c='#08060c')=>lines[w+c]??=(()=>{const m=new T.MeshBasicMaterial({color:c,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;').replace('#include <project_vertex>',`#ifdef USE_SKINNING
  vec3 on=normalize((skinMatrix*vec4(normal,0.)).xyz);on=normalize((bindMatrixInverse*vec4(on,0.)).xyz);
  #else
  vec3 on=normal;
  #endif
  vec3 vn=normalize(normalMatrix*on);transformed+=on*${w.toFixed(4)}*(.75+.9*max(0.,vn.x*.6-vn.y*.6));
  #include <project_vertex>`)};m.customProgramCacheKey=()=>'garis'+w;return m})();
const store={};
export function geo(n,src=M){const key=n;if(store[key])return store[key];const h=src.H[n];const b=bufs.get(src)??(bufs.set(src,bytes(src.B)),bufs.get(src));const g=new T.BufferGeometry,at=(k,A,z,nm)=>new T.BufferAttribute(new A(b,h[k],h.n*z),z,nm);
 const p=new Float32Array(h.n*3),q=new Uint16Array(b,h.p,h.n*3);for(let i=0;i<p.length;i++)p[i]=q[i]/65535*h.s+h.lo[i%3];g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('normal',at('o',Int8Array,3,true));
 const c=new Float32Array(h.n*4),cc=new Uint8Array(b,h.c,h.n*4);for(let i=0;i<c.length;i++){const v=cc[i]/255;c[i]=i%4==3?v:v**2.2}g.setAttribute('color',new T.BufferAttribute(c,4));
 g.setAttribute('skinIndex',at('b',Uint8Array,4));g.setAttribute('skinWeight',at('w',Uint8Array,4,true));
 const k=new Float32Array(h.n*2);if(h.k>=0){const kk=new Uint16Array(b,h.k,h.n*2);for(let i=0;i<k.length;i++)k[i]=kk[i]/256}g.setAttribute('ku',new T.BufferAttribute(k,2));
 g.userData.simpan=1;g.setIndex(new T.BufferAttribute(new (h.n>65535?Uint32Array:Uint16Array)(b,h.x,h.t),1));return store[key]=g}
const bufs=new Map;
/* tokoh bertulang */
export function body(n,w=.011){const h=M.H[n],B={},g=new T.Group,list=h.bones.map(([k,pa,p,rz])=>{const o=new T.Bone;o.position.set(...p);o.rotation.z=rz;(pa?B[pa]:g).add(o);return B[k]=o});
 g.updateMatrixWorld(true);const sk=new T.Skeleton(list),mt=inkMat(),m=new T.SkinnedMesh(geo(n),mt);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);m.bind(sk,new T.Matrix4);const l=new T.SkinnedMesh(geo(n),line(w));l.frustumCulled=false;g.add(l);l.bind(sk,new T.Matrix4);
 for(const o of list)o.rotation.z=0;return{g,B,mat:mt,sk,mesh:m}}
/* benda kaku */
export function solid(n,src=M,w=.011,mt){const g=geo(n,src),m=new T.Mesh(g,mt??inkMat());m.castShadow=m.receiveShadow=true;if(w)m.add(new T.Mesh(g,line(w)));return m}
