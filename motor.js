// Motor 3D del laboratori: sala, càmera en primera persona, objectes, animacions i so
import * as T from 'three';
import {GLTFLoader} from 'j/loaders/GLTFLoader.js';
import {RGBELoader} from 'j/loaders/RGBELoader.js';
import {buildHand} from './hand.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp;
const TEST=location.hash.includes('test');
export const W={speed:1,TEST};
let R,cam,host; export const scene=new T.Scene();
const tv=V(0,0,0);

/* ---------- temps i animacions ---------- */
const tws=new Set(); let clock=0;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lin=t=>t;
export function tw(ms,f,e=ease){return new Promise(r=>{tws.add({t:0,ms:Math.max(1,ms),f,e,r})})}
export const wait=ms=>tw(ms,()=>{});
export function mv(o,to,ms=700,arc=0){const p=o.position.clone(),q=o.quaternion.clone(),s=o.scale.x,P=to.p||p,Q=to.q||(to.r?new T.Quaternion().setFromEuler(new T.Euler(...to.r)):q),S=to.s??s;
  return tw(ms,t=>{o.position.lerpVectors(p,P,t);o.position.y+=arc*Math.sin(Math.PI*t);o.quaternion.slerpQuaternions(q,Q,t);if(S!==s)o.scale.setScalar(Math.max(1e-4,lerp(s,S,t)))})}
const ticks=new Set(); export const onTick=f=>{ticks.add(f);return()=>ticks.delete(f)}; export const now=()=>clock;

/* ---------- so sintetitzat ---------- */
let ac,mst; export const snd={on:true};
function actx(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();mst=ac.createGain();mst.connect(ac.destination)}return ac}
export function so(on){snd.on=on;if(mst)mst.gain.value=on?1:0}
export function engega(){if(TEST)return;try{const c=actx();c.resume();if(engega.f)return;engega.f=1;for(const [f,v] of[[50,.012],[100,.006],[151,.002]]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(mst);o.start()}}catch{}}
function soroll(d,f,q,v,f1=f){const c=actx(),t=c.currentTime,b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=b;l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l);l.connect(g);g.connect(mst);s.start()}
function to(f0,f1,d,v,ty='sine',at=0){const c=actx(),t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=ty;o.connect(g);g.connect(mst);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)}
/** arrossegar objectes amb el dit: man.it={ids:Map,eix:'x'|'z',v,agafa,mou,deixa}. El punt segueix un pla vertical */
export const man={it:null,act:null};
function puntMan(x,y){const w=host.clientWidth,h=host.clientHeight;nd.set(x/w*2-1,1-y/h*2);rc.setFromCamera(nd,cam);const o=rc.ray.origin,d=rc.ray.direction,k=man.it.eix;return o.clone().addScaledVector(d,(man.it.v-o[k])/d[k])}
const SONS={tos:()=>{for(const k of[0,.32,.7])setTimeout(()=>{soroll(.16,620,1.2,.30,240);to(210,120,.13,.06,'sawtooth')},k*1000)},vidre:()=>{for(const k of[0,.05,.11])to(2600+k*9000,1900,.10,.03,'triangle',k)},clic:()=>to(1500,1100,.03,.03,'square'),ok:()=>{to(660,660,.14,.05,'triangle');to(990,990,.25,.05,'triangle',.1)},no:()=>to(210,150,.28,.08,'triangle'),gota:()=>to(900,420,.09,.09),tecla:()=>to(1250,1250,.07,.04,'square'),
  llum:()=>{soroll(.12,2600,1,.12);to(120,100,.35,.05,'sawtooth')},porta:()=>{soroll(.5,180,1,.5,70);to(70,42,.5,.25)},xiu:()=>soroll(.9,900,.7,.07,300),pany:()=>{soroll(.06,1800,2,.3);to(190,120,.12,.12,'square',.09)},truca:()=>{for(const k of[0,.18,.7,.88])to(880,880,.13,.04,'triangle',k)},
  aigua:()=>soroll(.35,1400,2,.05,800),mola:()=>soroll(.22,520,2,.12,300),paper:()=>soroll(.18,3200,.8,.08,1800),bum:()=>{soroll(1.4,120,.7,1.1,45);to(62,28,1.3,.5);soroll(.5,900,.6,.18,200)},fuita:()=>soroll(3.2,4200,.7,.055,2600),alarma:()=>{to(520,700,.5,.035,'triangle');to(700,520,.5,.03,'triangle',.5)},cor:()=>{to(58,40,.13,.30);to(52,36,.16,.22,'sine',.24)},alè:()=>{soroll(1.1,700,.5,.028,1300);setTimeout(()=>snd.on&&soroll(1.3,1100,.5,.022,450),1500)},cruix:()=>{soroll(.9,260,3,.22,90);to(90,60,.8,.07,'sawtooth')},rovell:()=>soroll(1.1,5200,.9,.07,3400),cop:()=>{soroll(.16,240,1,.6,90);to(85,50,.18,.35)},roda:()=>to(1900,1500,.025,.04,'square'),fi:()=>[523,659,784,1046].forEach((f,i)=>to(f,f,.7,.05,'triangle',i*.13))};
export function beep(k){if(!snd.on||TEST)return;try{SONS[k]()}catch{}}

/* ---------- càmera en primera persona ---------- */
const C={p:V(0,1.6,.9),y:0,x:0,f:60},U={y:0,x:0,z:1,ty:0,tx:0,tz:1};let lim={y:9,x:.75},camTw=null,off=[0,0],offT=[0,0];
const dirDe=(p,l)=>{const d=V(...l).sub(V(...p));return[Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
/** porta la càmera a p mirant l. lliure: quant es pot girar */
export function go(p,l,f=55,ms=1700,lliure={y:.55,x:.35}){if(camTw){tws.delete(camTw);camTw.r()}
  const a={p:C.p.clone(),y:C.y+U.y,x:C.x+U.x,f:C.f,z:U.z},[Y,X]=dirDe(p,l),P=V(...p);let dy=(Y-a.y)%(Math.PI*2);if(dy>Math.PI)dy-=Math.PI*2;if(dy<-Math.PI)dy+=Math.PI*2;
  C.y=a.y;C.x=a.x;U.y=U.x=U.ty=U.tx=0;U.tz=1;lim=lliure;mov.z=mov.g=mov.d=0;document.body.classList.toggle('mou',!!lliure.mou);const d=a.p.distanceTo(P);if(!ms){C.p.copy(P);C.y=Y;C.x=X;C.f=f;U.z=1;return Promise.resolve()}
  return new Promise(r=>{camTw={t:0,ms,e:ease,r:()=>{camTw=null;r()},f:t=>{C.p.lerpVectors(a.p,P,t);C.p.y+=Math.min(d,2)*.008*Math.sin(t*Math.PI*4);C.y=a.y+dy*t;C.x=lerp(a.x,X,t);C.f=lerp(a.f,f,t)}};tws.add(camTw)})}
export const camAt=()=>cam.position; export const ull=h=>{C.p.y=h}; export const mira=l=>{const[y,x]=dirDe(C.p.toArray(),l);C.y=y;C.x=x};
/** desplaça el centre de la vista per deixar lloc a la targeta */
export const marge=(x,y)=>{offT=[x,y]};
export const angle=()=>C.y+U.y;
/* moure's lliurement per la sala: mov.f endavant, mov.l de costat, mov.g gir, mov.d apropar-se cap on es mira */
export const mov={f:0,l:0,g:0,d:0,z:0,b:null}; const rm=new T.Raycaster(),tecl={};
function xoca(p,d,l){rm.set(p,d);rm.camera=cam;rm.near=0;rm.far=l;return rm.intersectObject(mov.g0,true).some(i=>{for(let o=i.object;o;o=o.parent)if(!o.visible||o.userData.lliure)return false;return !i.object.isSprite})}
function prova(v,terra){const l=v.length();if(l<1e-5)return false;const d=v.clone().divideScalar(l),B=mov.b,q=C.p.clone().add(v);if(q.x<B[0]||q.x>B[1]||q.z<B[2]||q.z>B[3]||q.y<.42||q.y>2.3||(mov.n&&q.x<mov.n[0]&&q.z<mov.n[1]&&C.p.z>=mov.n[1]))return false;if(xoca(C.p,d,l+.26))return false;if(terra&&xoca(V(C.p.x,.62,C.p.z),d,l+.24))return false;C.p.copy(q);return true}
function mouUpdate(dt){if(!lim.mou||camTw||!mov.g0)return;const t=tecl,f=clamp(mov.f+(t.w||0)-(t.s||0),-1,1),l=clamp(mov.l+(t.d||0)-(t.a||0),-1,1);if(mov.g){U.ty+=mov.g*dt*1.5}const y=C.y+U.y;
  if(f||l){const v=V(-Math.sin(y)*f+Math.cos(y)*l,0,-Math.cos(y)*f-Math.sin(y)*l).multiplyScalar(dt*1.45);prova(v,true)||prova(V(v.x,0,0),true)||prova(V(0,0,v.z),true);if(Math.abs(C.p.y-1.6)>.01){const k=clamp((1.6-C.p.y)*3,-1,1)*dt;prova(V(0,k,0))}}
  if(Math.abs(mov.d)>.002){const k=mov.d*Math.min(dt*9,1);mov.d-=k;const x=C.x+U.x,v=V(-Math.sin(y)*Math.cos(x),Math.sin(x),-Math.cos(y)*Math.cos(x)).multiplyScalar(k);if(!prova(v))mov.d=0}}
function camUpdate(dt){mouUpdate(dt);const k=1-Math.exp(-dt*11);U.y+=(U.ty-U.y)*k;U.x+=(U.tx-U.x)*k;U.z+=(U.tz-U.z)*k;const m=1-Math.exp(-dt*6);off[0]+=(offT[0]-off[0])*m;off[1]+=(offT[1]-off[1])*m;
  cam.position.copy(C.p);cam.rotation.set(clamp(C.x+U.x,-1.35,1.2),C.y+U.y,0,'YXZ');const w=host.clientWidth||2,h=host.clientHeight||2,ew=Math.max(w-Math.abs(off[0]),80),eh=Math.max(h-Math.abs(off[1]),80);
  const base=Math.tan(C.f*Math.PI/360)*clamp(1.55/(ew/eh),1,1.9)*h/eh*U.z;const f=clamp(2*Math.atan(base)*180/Math.PI,12,100);cam.fov=f;cam.aspect=w/h;cam.setViewOffset(w,h,off[0]/2,off[1]/2,w,h)}

/* ---------- punts clicables ---------- */
let hsBox; const hss=new Map();
export function hot(id,label,pos,cb,cls=''){unhot(id);const b=document.createElement('button');b.className='hs '+cls;b.type='button';b.dataset.id=id;b.innerHTML='<i></i><span></span>';b.lastChild.textContent=label;if(!label)b.classList.add('nu');b.setAttribute('aria-label',label||id);
  b.onclick=e=>{e.stopPropagation();cb(id)};hsBox.append(b);hss.set(id,{b,pos});return b}
export function unhot(id){if(id===undefined){for(const h of hss.values())h.b.remove();hss.clear();return}const h=hss.get(id);if(h){h.b.remove();hss.delete(id)}}
function hsUpdate(){const w=host.clientWidth,h=host.clientHeight,vo=[0,0];for(const o of hss.values()){tv.copy(typeof o.pos==='function'?o.pos():o.pos).project(cam);const vis=tv.z<1&&Math.abs(tv.x)<1.05&&Math.abs(tv.y)<1.05;if(o.b.classList.contains('lloc')){const p=typeof o.pos==='function'?o.pos():o.pos,bw=o.b.offsetWidth;o.b.classList.toggle('vora',!vis);o.b.style.visibility='visible';if(!vis){const d=((Math.atan2(-(p.x-cam.position.x),-(p.z-cam.position.z))-C.y-U.y)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;const y=h*(w<860?.62:.46)+52*(vo[d>0?0:1]++);o.b.style.transform=`translate(${d>0?bw/2+8:w-bw/2-8}px,${y}px) translate(-50%,-50%)`;o.b.classList.toggle('esq',d>0);continue}}o.b.style.visibility=vis?'visible':'hidden';if(!vis)continue;const bw=o.bw||(o.bw=o.b.offsetWidth);
  o.b.style.transform=`translate(${clamp((tv.x*.5+.5)*w,bw/2+6,w-bw/2-6).toFixed(1)}px,${((-tv.y*.5+.5)*h).toFixed(1)}px) translate(-50%,-50%)`}}
export function aPantalla(p){tv.copy(p).project(cam);return{x:(tv.x*.5+.5)*host.clientWidth,y:(-tv.y*.5+.5)*host.clientHeight,davant:tv.z<1}}
/** objectes de l'escena que es poden tocar */
const picks=new Map(),PICKS=picks; let onBuit=null;
export const toca=(id,o,cb,q={})=>picks.set(id,{o,cb,...q}); export const notoca=id=>id===undefined?picks.clear():picks.delete(id); export const buit=f=>{onBuit=f};
const rc=new T.Raycaster(),nd=new T.Vector2();
function busca(x,y,picks=PICKS,r0=34){const w=host.clientWidth,h=host.clientHeight;nd.set(x/w*2-1,1-y/h*2);rc.setFromCamera(nd,cam);let best=null,d=1e9;for(const[id,p] of picks){const r=rc.intersectObject(p.o,true).find(i=>{for(let o=i.object;o;o=o.parent)if(!o.visible)return false;return true});if(r&&r.distance<d){d=r.distance;best=id}}
  if(!best){let bd=r0;for(const[id,p] of picks){p.o.getWorldPosition(tv);tv.y+=p.dy||0;const q=aPantalla(tv.clone()),e=Math.hypot(q.x-x,q.y-y);if(q.davant&&e<bd){bd=e;best=id}}}return best}

/* ---------- materials ---------- */
export const std=(c,r=.5,m=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
export const M={steel:std('#c9ced2',.25,1),white:std('#f1f3f4',.42),black:std('#1b1e21',.45)};
function glass(op=.10,tint='#eef6f8'){const m=new T.MeshPhysicalMaterial({color:tint,roughness:.04,transparent:true,opacity:op,depthWrite:false,envMapIntensity:1.5,ior:1.5,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
  float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);float sp=max(max(totalSpecular.r,totalSpecular.g),totalSpecular.b);gl_FragColor.a=clamp(${op.toFixed(3)}+fr*.5+sp*.6,0.,.92);`)};return m}
export const gGlass=glass();
const G=(p,seg=28)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),seg);
const ms=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=sh;return o};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData={g,w,h};return t}
export {canvasTex};
// líquid amb un front de color que es barreja com tinta dins l'aigua
function liqMat(c){const u={uB:{value:new T.Color(c)},uMix:{value:0},uBase:{value:0},uH:{value:.03},uT:{value:0}};const m=new T.MeshPhysicalMaterial({color:c,roughness:.16,clearcoat:.8,clearcoatRoughness:.08,envMapIntensity:.8});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=`varying vec3 vWp;uniform vec3 uB;uniform float uMix,uBase,uH,uT;
  float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.545);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float dp=1.-clamp((vWp.y-uBase)/uH,0.,1.);vec3 q=vWp*vec3(260.,110.,260.);float nn=n3(q+vec3(0.,uT*.9,uT*.35))*.65+n3(q*2.3-vec3(uT*.6,-uT*1.1,0.))*.35;
  float fr0=smoothstep(-.22,.22,uMix*2.1-.45-dp*.85-(nn-.5)*1.1);fr0=mix(fr0,1.,smoothstep(.93,1.,uMix));diffuseColor.rgb=mix(diffuseColor.rgb,uB,fr0*step(.0001,uMix));`)};
  m.userData.u=u;return m}


/* ---------- tub d'assaig ---------- */
const TR=.0068,TH=.078; let gT,gL1,gL2,gM;
export class Tub{constructor(code,cap='#b3161c'){
  const r=TR,a=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;a.push([r*Math.sin(t),r-r*Math.cos(t)])}
  gT||(gT=G([...a,[r,TH],[r*.86,TH],[r*.86,r],[r*.6,r*.35],[0,r*.14]]));const ri=r*.88;const b=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;b.push([ri*Math.sin(t),ri-ri*Math.cos(t)])}
  gL1||(gL1=G(b));gL2||(gL2=new T.CylinderGeometry(ri,ri,1,28,1,true).translate(0,.5,0));gM||(gM=G([[0,0],[ri*.8,0],[ri,ri*.12]]));
  const g=this.g=new T.Group();this.mat=liqMat('#dfeaec');this.lq=new T.Group();this.b=ms(gL1,this.mat);this.c=ms(gL2,this.mat);this.top=ms(gM,this.mat);this.b.position.y=this.c.position.y=.001;this.c.position.y+=ri;this.ri=ri;this.lq.add(this.b,this.c,this.top);
  this.gl=ms(gT,gGlass);this.gl.castShadow=false;this.gl.renderOrder=3;g.add(this.lq,this.gl);
  this.cap=new T.Group();const cm=std(cap,.45);this.cap.add(ms(G([[r*1.05,-.0125],[r*1.3,-.012],[r*1.28,.004],[0,.0045]]),cm),ms(new T.CylinderGeometry(r*.8,r*.8,.008,20),cm,0,-.006,0));this.cap.children[0].material=cm;this.cap.position.y=TH+.003;g.add(this.cap);
  this.level(0);if(code)this.label(code)}
  level(h){this.h=h;const k=Math.max(h-this.ri,.0001);this.lq.visible=h>.0005;this.c.scale.y=k;this.top.position.y=.001+this.ri+k}
  label(t,bg='#ffffff',fg='#14233a'){if(this.lb)this.g.remove(this.lb);const tx=canvasTex(256,150,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.font='700 '+(t.length>5?52:74)+'px Lexend,Arial';g.fillText(t,w/2,86);for(let i=0;i<38;i++)if((i*7)%3)g.fillRect(34+i*5,106,(i*5)%4+1,26)});
    const ge=new T.CylinderGeometry(TR*1.03,TR*1.03,.020,20,1,true,-1.05,2.1);this.lb=ms(ge,new T.MeshStandardMaterial({map:tx,roughness:.7,side:T.DoubleSide}),0,.060,0,false);this.lb.renderOrder=4;this.g.add(this.lb);this.code=t}
  to(c,m){const u=this.mat.userData.u;u.uB.value.set(c);if(m!==undefined)u.uMix.value=m}
  set mix(v){this.mat.userData.u.uMix.value=v} get mix(){return this.mat.userData.u.uMix.value}
  fix(c){this.mat.color.set(c);this.mix=0}
  sync(){const u=this.mat.userData.u;this.g.getWorldPosition(tv);u.uBase.value=tv.y;u.uH.value=Math.max(this.h,.01);u.uT.value=clock}
  surf(){return this.g.localToWorld(V(0,this.h+.002,0))} mouth(){return this.g.localToWorld(V(0,TH,0))}}
/* ---------- gradeta ---------- */
export function rack(xs,w){const g=new T.Group(),d=.052,plate=(hole)=>{const s=new T.Shape();const x=w/2,y=d/2,r=.005;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  if(hole)for(const q of xs){const p=new T.Path();p.absarc(q,0,.0082,0,Math.PI*2);s.holes.push(p)}const ge=new T.ExtrudeGeometry(s,{depth:.0035,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:2,curveSegments:20});ge.rotateX(-Math.PI/2);return ge};
  const m=std('#eef1f2',.4);g.add(ms(plate(0),m,0,.004,0),ms(plate(1),m,0,.0135,0),ms(plate(1),m,0,.048,0));for(const s of[-1,1]){const e=ms(new T.BoxGeometry(.004,.052,d*.8),m,s*(w/2-.006),.027,0);g.add(e)}
  g.userData.slot=i=>g.localToWorld(V(xs[i],.0088,0));return g}
export function dropper(col){const g=new T.Group();const gl=ms(G([[.0008,0],[.0014,.001],[.0022,.022],[.0034,.03],[.0034,.085]],20),gGlass);gl.renderOrder=3;const lq=ms(G([[0,.001],[.0010,.002],[.0018,.022],[.0028,.031],[.0028,.058],[0,.058]],18),new T.MeshPhysicalMaterial({color:col,roughness:.1,clearcoat:1,transparent:true,opacity:.92}));
  const bulb=ms(G([[.0036,.078],[.0048,.079],[.0050,.088],[.0062,.094],[.0064,.108],[.0042,.118],[0,.120]],24),std('#7d1418',.55));g.add(gl,lq,bulb);g.userData={lq,bulb,grip:V(0,.100,0)};return g}
/* ---------- mà amb guant ---------- */
let handG; export let hand;
function makeHand(g){const m=new T.MeshPhysicalMaterial({color:'#2c62c9',roughness:.46,clearcoat:.18,clearcoatRoughness:.5});hand=new T.Group();const h=buildHand(g,m);hand.add(h);const w=h.userData.wrist;
  const cuff=ms(G([[.0315,0],[.0345,.004],[.033,.022],[.036,.05],[.0365,.052]],28),m,w.x-.004,w.y-.056,w.z),sl=ms(G([[.034,0],[.0425,.001],[.0435,.006],[.0415,.03],[.045,.075],[.0445,.13],[.050,.2],[.056,.42]],32),std('#f4f6f7',.85));
  sl.position.set(w.x-.002,w.y-.020,w.z);sl.rotation.z=-.10;cuff.scale.set(1,1,1.12);sl.scale.z=1.1;hand.add(cuff,sl);hand.visible=false;scene.add(hand)}
/** agafa un objecte: la mà segueix el punt 'grip' de l'objecte */
let held=null;
export function hold(o,grip=V(0,0,0),r=[-.75,-.95,0]){held={o,grip,q:new T.Quaternion().setFromEuler(new T.Euler(...r,'YXZ'))};hand.visible=true;syncHand()}
export function release(){held=null;hand.visible=false}
function syncHand(){if(!held)return;held.o.updateWorldMatrix(true,false);hand.position.copy(held.o.localToWorld(held.grip.clone()));hand.quaternion.copy(held.q)}

// parteix els triangles molt llargs: algunes targetes gràfiques els dibuixen amb la profunditat equivocada
function parteix(o,max=2.4){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,K=Object.keys(g.attributes),A=K.map(k=>g.attributes[k]),out=K.map(()=>[]),P=K.indexOf('position');let hi=false;
  const get=i=>A.map(a=>{const r=[];for(let c=0;c<a.itemSize;c++)r.push(a.getComponent(i,c));return r}),mid=(a,b)=>a.map((v,k)=>v.map((x,c)=>(x+b[k][c])/2)),d=(a,b)=>Math.hypot(...a[P].map((x,c)=>x-b[P][c]));
  const put=t=>{const e=[d(t[0],t[1]),d(t[1],t[2]),d(t[2],t[0])],m=Math.max(...e);if(m<=max){for(const v of t)v.forEach((x,k)=>out[k].push(...x));return}hi=true;const k=e.indexOf(m),a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],q=mid(a,b);put([a,q,c]);put([q,b,c])};
  for(let i=0;i<g.attributes.position.count;i+=3)put([get(i),get(i+1),get(i+2)]);if(!hi)return;const n=new T.BufferGeometry();K.forEach((k,x)=>n.setAttribute(k,new T.Float32BufferAttribute(out[x],A[x].itemSize)));o.geometry=n}
// Els models i panorames van desats com a mòduls .js (base64): així es carreguen en qualsevol allotjament
async function bin(u){const s=atob((await import('./'+u+'.js')).default),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
async function hdrTex(u){const d=new RGBELoader().parse(await bin(u)),t=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);t.colorSpace=T.LinearSRGBColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.flipY=true;t.needsUpdate=true;return t}

/* ---------- sala ---------- */
const UL={uDark:{value:null},uMix:{value:0},uSL:{value:Math.PI*3},uSD:{value:Math.PI*1},uAl:{value:0}};
/** cada sala té la seva llum calculada; uAl és el vermell de l'alarma, compartit */
const ulDe=lm=>({uDark:{value:lm},uMix:{value:1},uSL:UL.uSL,uSD:UL.uSD,uAl:UL.uAl});
function patch(m,UL){m.onBeforeCompile=s=>{Object.assign(s.uniforms,UL);s.vertexShader='varying float vWy;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWy=(modelMatrix*vec4(transformed,1.)).y;');s.fragmentShader='varying float vWy;uniform sampler2D uDark;uniform float uMix,uSL,uSD,uAl;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nreflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);')
  .replace('#include <lights_fragment_maps>',`vec3 keepI=iblIrradiance;
  #include <lights_fragment_maps>
  iblIrradiance=keepI;float shd=1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  shd=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
  #endif
  // només ombra a sobre de les taules: la sala ja té les seves ombres calculades
  shd=mix(1.,shd,smoothstep(.6,.9,vWy)*step(.5,inverseTransformDirection(normal,viewMatrix).y));
  irradiance=mix(texture2D(uDark,vLightMapUv).rgb*uSD,texture2D(lightMap,vLightMapUv).rgb*uSL,uMix)*mix(.42,1.,shd)*mix(vec3(1.),vec3(1.12,.34,.28),uAl);
  radiance*=mix(.6,1.,shd);`)}}
export const O={}; const envs={}; export const salas={}; let sun,cur; export const LEDS=[];
/** 0 = llum d'emergència, 1 = llum normal */
export function llum(k){UL.uMix.value=k;const on=k>.5;scene.environment=on?envs.lit:envs.dark;scene.environmentIntensity=on?1.25:1.5;solC.set(on?'#ffe9cc':'#8fb0ff');solI=on?1.1:.12;envI=scene.environmentIntensity;R.toneMappingExposure=on?1.32:1.5;for(const l of LEDS)l.m.color.copy(l.c).multiplyScalar(.06+.94*k)}
let solI=.12,envI=1.5;const solC=new T.Color('#8fb0ff'),VER=new T.Color('#ff3a20');
/** canvia de sala: la sala nova queda visible i s'hi posen els objectes amb add() */
export function entra(n){cur=salas[n];mov.g0=cur.g;mov.b={lab:[-3.3,3.3,-2.4,2.45],mag:[-2.75,2.75,-2.1,2.15],sort:[-2.7,2.7,-2.1,2.15]}[n];mov.n=n==='mag'?[.8,-1.55]:null;for(const k in salas)salas[k].g.visible=k===n;if(n==='lab')llum(UL.uMix.value);else{scene.environment=envs[n];scene.environmentIntensity=envI=n==='mag'?1.5:1.7;solC.set(n==='mag'?'#ffd9a8':'#fff0dc');solI=.9;R.toneMappingExposure=n==='mag'?1.55:1.6}return cur}
export const llestes=()=>!!(salas.mag&&salas.sort);
export const exposicio=k=>{R.toneMappingExposure*=k};

/* ---------- clima: alarma, gas i sacsejades ---------- */
const CL={al:0,gas:0,to:0};let sac=0;const pufs=[];
export const clima=(al,gas,v=.35)=>{CL.al=al;CL.to=gas;CL.v=v};export const sacseja=k=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)sac=Math.max(sac,k)};
let gasT;/** raig de gas: partícules que surten de p cap a d */
export function doll(p,d,n=46){const S=[];let on=true;for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:gasT,color:'#a6d22e',transparent:true,opacity:0,depthWrite:false,fog:false,rotation:i*1.7}));s.userData={t:-i/n*2.2,lliure:1};add(s);S.push(s)}const v=S.map(()=>d.clone().add(V((Math.random()-.5)*.5,(Math.random()-.5)*.5,(Math.random()-.5)*.5)).multiplyScalar(.8+Math.random()*.7));
  const off=onTick(dt=>{S.forEach((s,i)=>{const u=s.userData;u.t+=dt;if(u.t<0)return;if(u.t>2.2){if(!on){s.visible=false;return}u.t=0}const k=u.t/2.2;s.position.copy(p).addScaledVector(v[i],(1-Math.exp(-k*3))*1.1);s.position.y+=k*k*.35;s.scale.setScalar(.06+k*1.35);s.material.opacity=.62*(1-k)*Math.min(k*14,1)})});return{para:()=>{on=false;setTimeout(()=>{off();S.forEach(s=>s.removeFromParent())},3500)}}}
/* finestra petita amb una segona càmera (per mirar la proveta a nivell d'ull) */
let fin=null;const FC=new T.PerspectiveCamera(20,1,.02,6);export const finestra=o=>{fin=o};
function finDraw(){if(!fin)return;const r=fin.el.getBoundingClientRect(),h=host.getBoundingClientRect();if(r.width<4)return;const{p,l}=fin.f();FC.position.copy(p);FC.lookAt(l);FC.aspect=r.width/r.height;FC.fov=fin.fov||20;FC.updateProjectionMatrix();const vis=pufs.map(s=>s.visible);pufs.forEach(s=>s.visible=false);R.shadowMap.autoUpdate=false;const y=h.bottom-r.bottom;R.setScissorTest(true);R.setScissor(r.left-h.left,y,r.width,r.height);R.setViewport(r.left-h.left,y,r.width,r.height);R.render(scene,FC);R.setScissorTest(false);R.setViewport(0,0,h.width,h.height);R.shadowMap.autoUpdate=true;pufs.forEach((s,i)=>s.visible=vis[i])}
function muntaGas(){scene.fog=new T.FogExp2('#5c6a22',0);const t=canvasTex(256,256,g=>{for(let i=0;i<46;i++){const a=Math.random()*6.3,d=Math.random()**.7*78,r=22+Math.random()*34,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d*.8,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.13)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}const v=g.createRadialGradient(128,128,50,128,128,127);v.addColorStop(0,'#fff');v.addColorStop(1,'#fff0');g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(0,0,256,256)});
  gasT=t;for(let i=0;i<16;i++){const m=new T.SpriteMaterial({map:t,color:'#b4d83a',transparent:true,opacity:0,depthWrite:false,depthTest:false,rotation:i*2.1,fog:false}),s=new T.Sprite(m);s.userData={x:(i%5-2)*1.35+Math.random()*.6,z:(Math.floor(i/5)-1.4)*1.5+Math.random()*.5,f:Math.random()*9,s:1.5+Math.random()*1.1};s.renderOrder=8;s.visible=false;scene.add(s);pufs.push(s)}}
function climaTick(dt){CL.gas+=(CL.to-CL.gas)*Math.min(dt*(CL.v||.35),1);const p=.5+.5*Math.sin(clock*1.7),k=CL.al*p*p;UL.uAl.value=k;sun.color.copy(solC).lerp(VER,k*.8);sun.intensity=solI*(1-k*.3);scene.environmentIntensity=envI*(1-k*.45);scene.fog.density=CL.gas*.15;scene.fog.color.setRGB(.13+.16*k,.17*(1-k*.6),.04);
  for(const s of pufs){const u=s.userData;s.visible=CL.gas>.01;if(!s.visible)continue;s.position.set(u.x+.35*Math.sin(clock*.17+u.f),.05+.25*CL.gas+(.35+.75*CL.gas)*(.5+.5*Math.sin(clock*.13+u.f*2)),u.z+.3*Math.cos(clock*.15+u.f));s.material.rotation+=dt*.05*(u.f>4?1:-1);const c=cam.position.distanceTo(s.position);s.material.opacity=(.12+.42*CL.gas)*clamp((c-.8)/1.3,0,1);s.scale.setScalar(u.s*(1+.4*CL.gas))}}
export function obj(n){const o=O[n].clone();o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});return o}
export const add=(...o)=>{cur.g.add(...o);return o[0]};
const tubs=[]; export {tubs};
const DRETA=()=>scene.environmentRotation.set(0,-Math.PI/2,0);
async function carregaSala(n,mapes,gl,tick){const img=u=>new T.TextureLoader().loadAsync(u).then(tick),k=Object.keys(mapes);const[g,...r]=await Promise.all([bin('m/'+n+'.glb').then(x=>gl.parseAsync(x,'')).then(tick),...k.map(x=>img('m/'+x+'_lm.jpg')),...k.map(x=>hdrTex('m/'+x+'.hdr'))]);
  const lms=r.slice(0,k.length);for(const t of lms){t.flipY=false;t.channel=1;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}const pm=new T.PMREMGenerator(R);k.forEach((x,i)=>{const h=r[k.length+i];h.mapping=T.EquirectangularReflectionMapping;envs[x]=pm.fromEquirectangular(h).texture;h.dispose()});pm.dispose();DRETA();
  const lab=n==='sala',a=lms[0];if(lab)UL.uDark.value=lms[1];const U=lab?UL:ulDe(a),grp=new T.Group();
  g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,lm=o.geometry.attributes.uv1;if(m.map){m.map.anisotropy=8;if(m.name==='oak'&&lab)m.map.repeat.set(1.9,1.3)}if(lm){parteix(o);const P=o.geometry.attributes.position;if(lab)for(let i=0;i<P.count;i++)if(Math.abs(P.getZ(i)-2.7)<.002&&(Math.abs(P.getX(i)-.2)<.002||Math.abs(P.getX(i)-2.6)<.002))P.setZ(i,2.72);m.lightMap=a;m.lightMapIntensity=1;patch(m,U);o.receiveShadow=true}else if(m.name==='glass'){o.material=gGlass;o.renderOrder=3}
    if(m.name==='outside'&&m.map){const c=lab?1.5:1.25;o.material=new T.MeshBasicMaterial({map:m.map,color:new T.Color(c,c,c),fog:false})}if(/^led/.test(m.name)){const c=m.name==='led2'?new T.Color(2.4,2.0,1.45):new T.Color(2.3,2.15,1.95);o.material=new T.MeshBasicMaterial({color:c.clone()});if(m.name!=='ledc'&&lab)LEDS.push({m:o.material,c})}});grp.add(g.scene);
  if(lab)for(const[x,w,y,h] of[[-1.4,4.4,1.45,2.9],[2.8,1.6,1.45,2.9],[1.4,1.2,2.53,.74]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:'#12282a'}));m.position.set(x,y,2.715);m.rotation.y=Math.PI;grp.add(m)}
  grp.visible=false;scene.add(grp);salas[lab?'lab':n]={g:grp}}
let GL,resta;/** el magatzem i la sortida es carreguen mentre es juga la primera sala */
export const altres=()=>resta||(resta=(async()=>{await carregaSala('mag',{mag:1},GL,x=>x);await carregaSala('sort',{sort:1},GL,x=>x)})());

/* ---------- la doctora ---------- */
export class Persona{constructor(g){this.g=g.scene;this.mx=new T.AnimationMixer(this.g);const a=this.mx.clipAction(g.animations[0]);a.setLoop(T.LoopPingPong,Infinity);a.play();this.b={};
  this.g.traverse(o=>{if(o.isBone)this.b[o.name.replace('Bip01_','')]=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=true;const m=o.material;m.metalness=0;if(m.name==='opacity'){m.transparent=false;m.alphaTest=.42;m.side=T.DoubleSide;m.depthWrite=true}if(m.map)m.map.anisotropy=8;if(m.normalMap)m.normalScale.set(.8,.8)}});
  this.n=2;this.lids=['LEyeBlinkTop','REyeBlinkTop'].map(k=>this.b[k]).filter(Boolean);this.lp=this.lids.map(l=>l.position.clone())}
  update(dt){this.mx.update(dt);this.n-=dt;const k=this.n<0?Math.max(0,1-Math.abs(this.n+.09)/.09):0;if(this.n<-.18)this.n=2+Math.random()*4;const q=new T.Quaternion();this.lids.forEach((l,i)=>{l.position.copy(this.lp[i]);if(k){l.parent.getWorldQuaternion(q).invert();l.position.add(tv.set(0,-.0095*k,0).applyQuaternion(q))}})}}
export let dra; const VS=new T.Scene(),VC=new T.PerspectiveCamera(24,1.66,.1,10); let RT; export const video={on:false,dins:false};
/** la doctora surt a la videotrucada (escena a part) o al passadís */
export function draA(lloc){dra.grp.removeFromParent();if(lloc==='video'){VS.add(dra.grp);dra.grp.position.set(0,-.915,0);dra.grp.rotation.set(0,0,0)}else{cur.g.add(dra.grp);dra.grp.position.set(...lloc.p);dra.grp.rotation.y=lloc.r}}
export const videoTex=()=>RT.texture;

/* ---------- inici ---------- */
export async function init(el,box,prog){host=el;hsBox=box;R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST});R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.prepend(R.domElement);
  cam=new T.PerspectiveCamera(60,1,.03,16);sun=new T.DirectionalLight('#ffe9cc',1.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.position.set(.5,5.2,.9);sun.target.position.set(0,0,0);const s=sun.shadow.camera;s.left=-3.7;s.right=3.7;s.top=3.2;s.bottom=-3.2;s.near=1.8;s.far=6.2;sun.shadow.normalBias=.006;sun.shadow.bias=-.0006;sun.shadow.radius=5;scene.add(sun,sun.target);
  let n=0;const tick=x=>{prog(++n/6);return x},gl=GL=new GLTFLoader(),L=u=>bin(u).then(b=>gl.parseAsync(b,'')).then(tick);
  const[,ob,h,d]=await Promise.all([carregaSala('sala',{lit:1,dark:1},gl,tick),L('m/objectes.glb'),L('m/hand.glb'),L('m/dra.glb')]);
  for(const o of[...ob.scene.children]){O[o.name]=o;o.traverse(m=>{if(m.isMesh&&m.material.name==='coat'){m.material.map=null;m.material.envMapIntensity=1.7}if(m.isMesh&&m.material.name==='glass'){m.material=gGlass;m.renderOrder=3;m.castShadow=false}})}
  makeHand(h.scene);dra=new Persona(d);dra.grp=new T.Group();dra.grp.add(dra.g);RT=new T.WebGLRenderTarget(800,480,{samples:4,type:T.HalfFloatType});VS.environment=envs.lit;VS.environmentIntensity=1.5;VS.background=canvasTex(512,307,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#1d4a55');q.addColorStop(1,'#0c2028');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#ffffff14';for(let i=0;i<4;i++)g.fillRect(40+i*120,0,60,h);g.filter='blur(6px)';g.fillStyle='#ffffff22';g.fillRect(320,30,150,90)});
  muntaGas();entra('lab');llum(0);let pr=1.75;const lay=()=>{const a=el.clientWidth||2,b=el.clientHeight||2;R.setPixelRatio(Math.min(devicePixelRatio||1,pr));R.setSize(a,b);R.domElement.style.width=R.domElement.style.height='100%';hss.forEach(o=>o.bw=0)};new ResizeObserver(lay).observe(el);lay();
  let dr=null;const pts=new Map(),K=()=>cam.fov/60*.0042;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(man.it&&!pts.size&&!man.act){const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,id=busca(x,y,man.it.ids,48);if(id){man.act=id;man.pid=e.pointerId;const p=puntMan(x,y);if(man.it.agafa(id,p)===false)man.act=null;else{R.domElement.style.cursor='grabbing';return}}}pts.set(e.pointerId,[e.clientX,e.clientY]);dr={x:e.clientX,y:e.clientY,ty:U.ty,tx:U.tx,m:0,d:0,z:U.tz}});
  addEventListener('pointermove',e=>{if(man.act){if(e.pointerId===man.pid&&man.it){const r=el.getBoundingClientRect();man.it.mou(man.act,puntMan(e.clientX-r.left,e.clientY-r.top),e.clientX,e.clientY)}return}if(!pts.has(e.pointerId)||!dr){if(e.pointerType==='mouse'&&e.target===R.domElement){const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(man.it){R.domElement.style.cursor=busca(x,y,man.it.ids,48)?'grab':'default';return}const id=picks.size?busca(x,y):null;R.domElement.style.cursor=id&&!picks.get(id).q?'pointer':'grab'}return}pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!dr.d){dr.d=d;dr.z=U.tz}if(lim.mou){mov.d+=(d/dr.d-1)*1.3;dr.d=d;dr.m=99;return}U.tz=clamp(dr.z*dr.d/d,.38,1.1);dr.m=99;return}
    const dx=e.clientX-dr.x,dy=e.clientY-dr.y;dr.m=Math.max(dr.m,Math.hypot(dx,dy));if(W.arrossega&&W.arrossega(dx,dy,dr))return;U.ty=lim.y>3?dr.ty+dx*K():clamp(dr.ty+dx*K(),-lim.y,lim.y);U.tx=clamp(dr.tx+dy*K()*.8,-lim.x,lim.x)});
  const up=e=>{if(man.act&&e.pointerId===man.pid){const a=man.act;man.act=null;R.domElement.style.cursor='';man.it?.deixa(a);return}if(!pts.delete(e.pointerId))return;if(dr&&dr.m<8&&!pts.size&&e.type==='pointerup'){const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,id=busca(x,y);if(id)picks.get(id).cb(id);else onBuit?.(x,y)}if(!pts.size)dr=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();if(lim.mou){mov.d=clamp(mov.d-e.deltaY*.0022,-.8,.8);return}U.tz=clamp(U.tz*(1+e.deltaY*.0009),.38,1.1)},{passive:false});
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const kk={w:'w',s:'s',a:'a',d:'d',W:'w',S:'s',A:'a',D:'d'}[e.key];if(kk){tecl[kk]=1;return}const d={ArrowLeft:[.16,0],ArrowRight:[-.16,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!d)return;e.preventDefault();U.ty+=d[0];if(lim.y<3)U.ty=clamp(U.ty,-lim.y,lim.y);U.tx=clamp(U.tx+d[1],-lim.x,lim.x)});
  addEventListener('keyup',e=>{delete tecl[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const k in tecl)delete tecl[k];mov.f=mov.l=mov.g=0});
  const step=dt=>{clock+=dt;for(const o of[...tws]){o.t+=dt*1000*W.speed;const k=Math.min(o.t/o.ms,1);o.f(o.e(k));if(k>=1){tws.delete(o);o.r()}}if(video.on||video.dins)dra.update(dt);for(const f of ticks)f(dt);for(const t of tubs)t.sync();syncHand();climaTick(dt);camUpdate(dt);if(sac>.0005){sac*=Math.exp(-dt*2.6);cam.position.x+=sac*Math.sin(clock*47)*.5;cam.position.y+=sac*Math.sin(clock*61)*.6;cam.rotation.z+=sac*Math.sin(clock*39)*.35}};
  const draw=()=>{cam.updateMatrixWorld();hsUpdate();if(video.on){const y=1.60;VC.position.set(0,y,1.2);VC.lookAt(0,y-.03,0);const e=R.toneMappingExposure;R.setRenderTarget(RT);R.render(VS,VC);R.setRenderTarget(null)}R.render(scene,cam);finDraw()};
  if(TEST){let l=performance.now();setInterval(()=>{const n=performance.now();step(Math.min((n-l)/1000,.1));l=n;cam.updateMatrixWorld();hsUpdate()},30);W.draw=()=>{for(let i=0;i<10;i++)step(.05);draw()}}
  else{let l=performance.now(),acc=0,k=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min((t-l)/1000,.1);l=t;if(document.hidden||W.pausa)return;step(dt);draw();if(dt<.1){acc+=dt;if(++k===50){const a=acc/k;if(a>.034&&pr>.9){pr=Math.max(.9,Math.min(pr,devicePixelRatio||1)*.82);lay()}acc=k=0}}};requestAnimationFrame(loop)}
  Object.assign(W,{R,cam,scene,U,C})}
export {T,ms,G,liqMat};
