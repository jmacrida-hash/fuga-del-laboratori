// Mà amb guant: reordena els ossos en cadena i posa la mà en posició de pinça
import * as T from 'three';
const F=['index','middle','ring','pinky'], J=['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'];
const v=()=>new T.Vector3();
function rotW(b,axis,a){const q=b.parent.getWorldQuaternion(new T.Quaternion()),w=new T.Quaternion().setFromAxisAngle(axis,a);b.quaternion.premultiply(q.clone().invert().multiply(w).multiply(q));b.updateMatrixWorld(true)}
function rotQ(b,w){const q=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(q.clone().invert().multiply(w).multiply(q));b.updateMatrixWorld(true)}
export function buildHand(g,mat,gap=.012){
  g.updateMatrixWorld(true);const B=n=>g.getObjectByName(n),w=B('wrist');
  const chain=(ns)=>{w.attach(B(ns[0]));for(let i=1;i<ns.length;i++)B(ns[i-1]).attach(B(ns[i]))};
  for(const f of F)chain(J.map(j=>f+'-finger-'+j));chain(['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']);
  g.updateMatrixWorld(true);const Z=new T.Vector3(0,0,1),P=n=>B(n).getWorldPosition(v());
  const flex=(f,a,b,c)=>{rotW(B(f+'-finger-phalanx-proximal'),Z,-a);rotW(B(f+'-finger-phalanx-intermediate'),Z,-b);rotW(B(f+'-finger-phalanx-distal'),Z,-c)};
  flex('index',.78,.72,.38);flex('middle',.85,.7,.4);flex('ring',1.05,.95,.5);flex('pinky',1.15,1.0,.5);
  // el polze busca la punta de l'índex
  const goal=P('index-finger-tip').add(new T.Vector3(-gap*.35,.004,-gap*.2));
  for(let k=0;k<30;k++)for(const [n,l] of[['thumb-phalanx-distal',.25],['thumb-phalanx-proximal',.35],['thumb-metacarpal',.6]]){const p=P(n),a=P('thumb-tip').sub(p).normalize(),b=goal.clone().sub(p).normalize();const q=new T.Quaternion().setFromUnitVectors(a,b);rotQ(B(n),new T.Quaternion().slerp(q,l))}
  const pin=P('thumb-tip').add(P('index-finger-tip')).multiplyScalar(.5);
  g.traverse(o=>{if(o.isMesh){o.material=mat;o.frustumCulled=false;o.castShadow=true}});
  const out=new T.Group();out.add(g);g.position.sub(pin);out.userData={wrist:P('wrist').sub(pin),err:P('thumb-tip').distanceTo(P('index-finger-tip'))};return out}
