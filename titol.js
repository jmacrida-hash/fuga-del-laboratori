// Pantalla de títol: lletres gegants i fum de la Toxina Ombra
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
export async function titol(el){await Promise.all([document.fonts.load('400 80px Anton','FUGAÓ')]).catch(()=>{});
  const c=el.querySelector('canvas'),g=c.getContext('2d');let W,H,k,viu=true,L=[],fonts=[],txt,mask;const P=[];
  const spr=(a,b)=>{const s=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d');for(let i=0;i<9;i++){const x=64+26*Math.cos(i*2.4),y=64+26*Math.sin(i*2.4)*.8,r=26+i%3*7,d=q.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,a);d.addColorStop(1,b);q.fillStyle=d;q.fillRect(0,0,128,128)}return s};
  const clar=spr('rgba(214,240,70,.22)','rgba(150,180,20,0)'),fosca=spr('rgba(8,14,6,.40)','rgba(4,8,3,0)');
  const mida=()=>{k=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;const alt=H>W;
    const ample=alt?W-36:Math.min(W*.60,H*1.12,Math.max((H-(H<460?118:176))/.60,150)),x=alt?18:Math.max(28,W*.055);L=[];const fit=(t,w,ls)=>{g.font='400 100px Anton';g.letterSpacing=ls*100+'px';return 100*w/g.measureText(t).width};
    const s1=fit('FUGA DEL',ample*.80,0),s2=fit('LABORATORI',ample,0),s3=fit('LA TOXINA OMBRA',ample,.05),tot=s1*.90+s2*.93+s3*1.05;let y=alt?H*.10:Math.max(H<460?8:24,(H-tot-150)/2);
    y+=s1*.86;L.push(['FUGA DEL',x,y,s1,0]);y+=s2*.93;L.push(['LABORATORI',x,y,s2,0]);y+=s3*1.12;L.push(['LA TOXINA OMBRA',x,y,s3,.05]);el.style.setProperty('--ty',y+Math.max(14,s3*.22)+'px');el.style.setProperty('--tx',x+'px');el.style.setProperty('--tw',ample+'px');
    // capa del text, amb la vora de baix menjada pel gas
    const capa=()=>{const q=document.createElement('canvas');q.width=c.width;q.height=c.height;const a=q.getContext('2d');a.scale(k,k);return a};
    const a=capa();L.forEach(([t,x,y,s,ls],i)=>{a.font=`400 ${s}px Anton`;a.letterSpacing=ls*s+'px';const d=a.createLinearGradient(x,0,x+ample,0);if(i<2){d.addColorStop(0,'#fbf6e6');d.addColorStop(.55,'#f2efcf');d.addColorStop(1,'#d3e455')}else{d.addColorStop(0,'#c6e02e');d.addColorStop(1,'#e6ff62')}a.fillStyle=d;a.fillText(t,x,y)});
    a.globalCompositeOperation='destination-out';let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const y2=L[1][2],s=L[1][3];for(let i=0;i<150;i++){const u=R(),px=x+ample*(.25+.8*Math.sqrt(u)),py=y2-s*.02-R()*R()*s*.55,r=4+R()*s*.10,d=a.createRadialGradient(px,py,0,px,py,r);d.addColorStop(0,`rgba(0,0,0,${.26*u+.05})`);d.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=d;a.fillRect(px-r,py-r,2*r,2*r)}
    txt=a.canvas;const m=capa();const[t,ox,oy,os,ol]=L[2];m.font=`400 ${os}px Anton`;m.letterSpacing=ol*os+'px';const w0=m.measureText('LA TOXINA ').width;m.fillText('OMBRA',ox+w0,oy);const im=m.getImageData(0,0,c.width,c.height).data;fonts=[];const st=Math.max(3,Math.round(6*k));for(let yy=0;yy<c.height;yy+=st)for(let xx=0;xx<c.width;xx+=st)if(im[(yy*c.width+xx)*4+3]>120)fonts.push([xx/k,yy/k])};
  const neix=(p,vell)=>{const f=Math.random()<.62&&fonts.length?fonts[Math.random()*fonts.length|0]:[W*(.55+.5*Math.random()),H*(.55+.45*Math.random())];p.x=f[0];p.y=f[1];p.v=vell?Math.random():0;p.d=3.4+Math.random()*4;p.r=W*.02+Math.random()*30;p.g=70+Math.random()*Math.min(W,H)*.22;p.vx=-6-Math.random()*20;p.vy=-10-Math.random()*26;p.a=Math.random()*7;p.w=(Math.random()-.5)*.5;p.f=Math.random()<.42;p.b=p.f||Math.random()<.35;return p};
  mida();addEventListener('resize',mida);const N=W<700?46:84;for(let i=0;i<N;i++)P.push(neix({},1));
  const fum=(p,al)=>{const e=Math.sin(Math.PI*Math.min(p.v,1)),r=p.r+p.g*p.v;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=e*al;g.globalCompositeOperation=p.f?'source-over':'lighter';g.drawImage(p.f?fosca:clar,-r,-r,2*r,2*r);g.restore()};
  let l=performance.now(),T=0;const pinta=dt=>{T+=dt;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);
    for(const p of P){p.v+=dt/p.d;if(p.v>=1)neix(p);p.x+=(p.vx+10*Math.sin(T*.7+p.a))*dt;p.y+=p.vy*dt;p.a+=p.w*dt}
    for(const p of P)if(p.b)fum(p,.9);
    // ombra llarga i text, amb la llum de l'alarma
    const al=.5+.5*Math.sin(T*1.7),x=quiet?0:(Math.random()<.012?6*(Math.random()-.5):0);g.save();g.globalAlpha=.55;g.filter='none';g.setTransform(1,0,0,1,0,0);g.shadowColor=`rgba(${120+135*al|0},${40+20*(1-al)|0},20,.75)`;g.shadowBlur=(26+30*al)*k;g.drawImage(txt,x*k,0);g.shadowColor='transparent';g.globalAlpha=1;g.drawImage(txt,x*k,0);g.restore();
    for(const p of P)if(!p.b)fum(p,.32)};
  if(quiet){pinta(0);addEventListener('resize',()=>viu&&pinta(0))}else{const loop=t=>{if(!viu)return;requestAnimationFrame(loop);const dt=Math.min((t-l)/1000,.06);l=t;if(!document.hidden)pinta(dt)};requestAnimationFrame(loop)}
  el.classList.add('on');const b=el.querySelector('button');await new Promise(r=>b.onclick=r);el.classList.remove('on');setTimeout(()=>{viu=false;el.hidden=true;c.width=c.height=1},900)}
