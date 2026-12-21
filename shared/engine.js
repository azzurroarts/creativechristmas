/* Layered parallax scene engine. Reads window.SCENE (see each site's scene.js). */
(()=>{'use strict';
const SC=window.SCENE,MOBILE=document.body.dataset.mode==='mobile';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,AM=RM?.2:1;
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const stage=$('stage'),sky=$('sky'),cvs=$('fx'),ctx=cvs.getContext('2d'),hud=$('hud');
const rs=document.documentElement.style;rs.setProperty('--sky-top',SC.bg[0]);rs.setProperty('--sky-bottom',SC.bg[1]);
sky.style.backgroundImage=`url(${SC.sky})`;document.title=SC.title;$('h1').textContent=SC.title;
const openMenu=()=>window.DSMenu&&window.DSMenu.toggle();
let gv=0,ga=0;
const TOP=['cloud','star','dot','ufo','balloon'],ease=p=>{const c=1.5;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const S=SC.sprites;
S.forEach((s,i)=>{
  s.i=i;s.ph=(i*2.399)%6.283;
  s.in=TOP.includes(s.t)?[.1+Math.min(i,12)*.05,1.4,-300]:s.t==='swim'?[.3+(i%12)*.1,1.4,0]:s.t==='logo'?[1.5,1.1,0]:s.t==='peek'?[.9,1.4,320]:(s.t==='btn'||s.t==='credit')?[2,1.1,300]:[.45+Math.min(i,30)*.03,1.2,520];
  const im=new Image();im.draggable=false;im.alt='';im.src=s.f||s.fr[0];if(s.fr)s.fr.forEach(p=>{new Image().src=p});
  if(MOBILE&&(s.t==='logo'||s.t==='btn')){im.className='hud-'+s.t;s.hud=true;hud.appendChild(im)}
  else{im.style.cssText=`left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;transform-origin:${s.ox*100}% ${s.oy*100}%;opacity:0`;stage.appendChild(im)}
  s.el=im;
  if(s.t==='logo')im.alt=SC.title;
  if(s.t==='btn'||s.t==='gear'){
    im.classList.add('btn');im.tabIndex=0;im.setAttribute('role','button');im.alt=s.t==='btn'?'Enter':'Settings';if(s.t==='btn'&&SC.enter)im.setAttribute('role','link');im.setAttribute('aria-label',im.alt);
    const on=v=>()=>s.hov=v;im.addEventListener('pointerenter',on(1));im.addEventListener('pointerleave',on(0));im.addEventListener('focus',on(1));im.addEventListener('blur',on(0));
    const go=()=>{if(s.t==='btn'){SC.enter?location.href=SC.enter:openMenu()}else gv=900};
    im.addEventListener('click',go);im.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  }
});
// ---- corner links: other sites (bottom left) and artist brand (bottom right)
if(SC.sites&&SC.sites.length){const nav=document.createElement('nav');nav.id='sites';nav.setAttribute('aria-label','Other Creative sites');
  SC.sites.forEach(x=>{const a=document.createElement('a');a.href=x.url;a.title=x.name;a.setAttribute('aria-label',x.name);const i=new Image();i.src=x.img;i.alt=x.name;i.draggable=false;a.appendChild(i);nav.appendChild(a)});document.body.appendChild(nav)}
if(SC.brand){const a=document.createElement('a');a.id='brand';a.href=SC.brand.url;a.textContent=SC.brand.text;document.body.appendChild(a)}
// ---- camera
let vw,vh,dpr=1,k=1,camMin=960,camMax=960,cx=0,pdir=1,vx=0,dragging=false,lx=0,lt=0,lastIn=-9;
let tx=0,ty=0,px=0,py=0,lastMove=-9;
function fit(){
  vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cvs.width=vw*dpr;cvs.height=vh*dpr;
  if(MOBILE){k=Math.max(vh/1080,vw/1920)*1.04;const W=vw/k;camMin=Math.min(960,W/2);camMax=Math.max(960,1920-W/2);cx=clamp(cx||camMin,camMin,camMax)}
  else{const portrait=vw/vh<1;k=(portrait?vw/1300:Math.max(vw/1920,vh/1080))*1.05;
    stage.style.transform=`translate(${vw/2-960*k}px,${portrait?vh-1080*k+30*k:vh/2-540*k}px) scale(${k})`}
}
addEventListener('resize',fit);fit();
// ---- input
const inMenu=e=>e.target.closest&&e.target.closest('#ds-menu,.ds-fab,#sites,#brand,#home-button,img.btn');
addEventListener('pointerdown',e=>{if(inMenu(e))return;if(MOBILE){dragging=true;lx=e.clientX;lt=performance.now();vx=0}lastIn=performance.now()/1000});
addEventListener('pointermove',e=>{
  if(MOBILE){if(!dragging)return;const n=performance.now(),dx=e.clientX-lx;lx=e.clientX;cx=clamp(cx-dx/k,camMin,camMax);vx=-dx/Math.max(8,n-lt)*1000/k;lt=n;lastIn=n/1000;if(dx)pdir=dx<0?1:-1}
  else{tx=e.clientX/vw*2-1;ty=e.clientY/vh*2-1;lastMove=performance.now()/1000}});
const up=()=>{dragging=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('deviceorientation',e=>{if(MOBILE||e.gamma==null)return;tx=clamp(e.gamma/25,-1,1);ty=clamp((e.beta-45)/25,-1,1);lastMove=performance.now()/1000});
// ---- particles
const COL=['#ff6fa8','#ffd23f','#7bea4c','#5fe6ff','#b983ff','#ff9a3c'];
const P=Array.from({length:SC.fx==='bubbles'?90:150},(_,i)=>({x:Math.random(),y:Math.random(),z:Math.random()**1.6,p:Math.random()*6.28,c:i%6}));
function particles(t,dt,camX){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);const fx=SC.fx;if(!fx)return;
  for(const f of P){
    f.y+=dt*(fx==='snow'?(.02+f.z*.085):-(fx==='bubbles'?.03+f.z*.09:.015+f.z*.06));
    f.x+=Math.sin(t*(fx==='bubbles'?1.1:.8)+f.p)*dt*(fx==='bubbles'?.02:.012);
    if(f.y>1.04||f.y<-.04){f.y=fx==='snow'?-.03:1.03;f.x=Math.random()}
    const X=((f.x-(MOBILE?(camX-960)/1920:px*.05)*f.z*(MOBILE?.5:1))%1+1)%1*vw,Y=f.y*vh;
    if(fx==='bubbles'){const r=3+f.z*13;ctx.globalAlpha=.3+f.z*.5;ctx.lineWidth=1.2+f.z*1.6;ctx.strokeStyle='#eaffff';ctx.fillStyle='rgba(255,255,255,.14)';
      ctx.beginPath();ctx.arc(X,Y,r,0,6.283);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(X,Y,r*.62,3.5,4.6);ctx.stroke()}
    else{ctx.globalAlpha=(fx==='snow'?.45:.35)+f.z*.5;ctx.fillStyle=fx==='snow'?'#fff':COL[f.c];ctx.beginPath();ctx.arc(X,Y,1.3+f.z*4.2,0,6.283);ctx.fill()}
  }
}
// ---- main loop
const t0=performance.now();let prev=0;
const home=$('home-button'),introEnd=Math.max(0,...S.map(s=>s.in[0]+s.in[1]));
let homeShown=false;
function frame(now){
  const t=(now-t0)/1000,dt=Math.min(.05,t-prev);prev=t;let camX=960;
  if(home&&!homeShown&&(RM||t>=introEnd)){homeShown=true;home.classList.add('on')}
  if(MOBILE){
    const idle=now/1000-lastIn>2.5;
    if(!dragging){cx+=(vx+(idle?pdir*34*AM*clamp(Math.min(cx-camMin,camMax-cx)/150,.25,1):0))*dt;vx*=Math.exp(-dt*3.5)}
    if(cx>=camMax){cx=camMax;pdir=-1;vx=0}if(cx<=camMin){cx=camMin;pdir=1;vx=0}
    camX=cx;stage.style.transform=`translate(${vw/2-cx*k}px,${vh/2-540*k}px) scale(${k})`;
  }else{const idle=now/1000-lastMove>3,gx=idle?Math.sin(t*.35)*.55:tx,gy=idle?Math.cos(t*.27)*.3:ty;px+=(gx-px)*.07;py+=(gy-py)*.07}
  gv*=Math.exp(-dt*2);ga+=gv*dt;
  for(const s of S){
    const d=s.d,ph=s.ph,p=RM?1:clamp((t-s.in[0])/s.in[1],0,1),e=ease(p);
    if(s.t==='btn')s.hv=(s.hv||0)+((s.hov?1:0)-(s.hv||0))*.15;
    if(s.hud){
      s.el.style.opacity=Math.min(1,p*3);
      s.el.style.transform=s.t==='logo'
        ?`translate3d(-50%,${Math.sin(t*1.2)*5*AM}px,0) rotate(${Math.sin(t*.7)*AM-(1-e)*14}deg) scale(${Math.max(.0001,e)})`
        :`translate3d(-50%,${Math.sin(t*1.6)*4*AM+(1-e)*180}px,0) scale(${1+(s.hv||0)*.08})`;
      continue}
    let x=0,y=0,r=0,sx=1,sy=1,op=Math.min(1,p*3);
    if(MOBILE)x=(1-(.6+.4*d))*(camX-960);else{x=-px*(d-.45)*110;y=-py*(d-.45)*55}
    switch(s.t){
      case 'cloud':x+=Math.sin(t*.16+ph)*34*AM;y+=Math.sin(t*.5+ph)*7*AM;sx=sy=1+.015*Math.sin(t*.7+ph)*AM;break;
      case 'star':{const w=Math.sin(t*3+ph);sx=sy=1+.14*w*AM;r=Math.sin(t*.6+ph)*6*AM;op*=.8+.2*w;break}
      case 'dot':sx=sy=1+.18*Math.sin(t*2.2+ph)*AM;y+=Math.sin(t*.9+ph)*8*AM;break;
      case 'ufo':x+=Math.sin(t*.45)*90*AM;y+=Math.sin(t*1.1)*14*AM;r=Math.cos(t*.45)*7*AM;break;
      case 'balloon':y+=Math.sin(t*.7+ph)*26*AM;x+=Math.sin(t*.35)*16*AM;r=Math.sin(t*.7+1)*3*AM;break;
      case 'tree':case 'palm':r=Math.sin(t*.9+ph)*(s.t==='palm'?2:1.5)*AM;break;
      case 'cane':r=Math.sin(t*1.1+ph)*2.4*AM;break;
      case 'plant':r=Math.sin(t*1.4+ph)*1.2*AM;break;
      case 'snowman':y-=Math.abs(Math.sin(t*1.5))*10*AM;r=Math.sin(t*2.2)*2.4*AM;break;
      case 'peek':x+=s.dx??165;y-=(s.dy??272)+Math.sin(t*.8+ph)*5*AM;r=Math.sin(t*1.3)*1.6*AM;break;
      case 'kelp':r=Math.sin(t*.8+ph)*(s.amp||2)*AM+Math.sin(t*1.9+ph*2)*.6*AM;break;
      case 'fish':x+=Math.sin(t*.7+ph)*9*AM;y+=Math.sin(t*1.5+ph)*6*AM;r=Math.sin(t*3.2+ph)*2.6*AM;break;
      case 'swim':{s.pos=(s.pos==null?s.off:s.pos)+dt*s.sp*s.dir*(1+.15*Math.sin(t*.5+ph));
        const m=s.w+200,span=1920+2*m;x+=((s.pos%span)+span)%span-m;
        y+=s.y0+Math.sin(t*.8+ph)*s.amp*AM;r=Math.sin(t*(2.5+s.sp/25)+ph)*2.6*AM+Math.cos(t*.8+ph)*s.amp*.12*s.dir*AM;sx=s.dir;break}
      case 'credit':y+=Math.sin(t*1.3)*3*AM;break;
      case 'btn':y+=Math.sin(t*1.6)*5*AM;r=Math.sin(t*1.1)*1.4*AM;sx=sy=1+(s.hv||0)*.1;break;
      case 'gear':r=t*18*AM+ga;sx=sy=1+(s.hov?.15:0);break;
      case 'logo':y+=Math.sin(t*1.2)*8*AM;r=Math.sin(t*.7)*1.2*AM;break;
    }
    if(s.t==='logo'){const q=Math.max(.0001,e);sx*=q;sy*=q;r+=(1-e)*-14}else y+=(1-e)*s.in[2];
    if(s.fr){const f=((t*10)|0)%s.fr.length;if(f!==s.f0){s.f0=f;s.el.src=s.fr[f]}}
    s.el.style.opacity=op;s.el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${sx},${sy})`;
  }
  sky.style.transform=MOBILE?`translate3d(${-(camX-960)*k*.06}px,0,0)`:`translate3d(${px*40}px,${py*22}px,0)`;
  particles(t,dt,camX);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
