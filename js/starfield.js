// Original Starlight Atlas V4 procedural sky.
(function(){
  const canvas=document.getElementById('starfield');
  const toggle=document.getElementById('star-toggle');
  const label=document.getElementById('star-toggle-label');
  const motion=document.querySelector('.motion');
  const ctx=canvas.getContext('2d');
  if(!ctx){if(motion)motion.hidden=true;toggle.disabled=true;label.textContent='Stars unavailable';return;}
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sky=document.createElement('canvas'),skyCtx=sky.getContext('2d');
  let w=0,h=0,stars=[],raf=0,previous=0,elapsed=0,paused=reduce.matches,lastDraw=0;
  try {if(sessionStorage.getItem('atlas-pause')==='yes')paused=true;} catch {}
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const palette=['211,225,255','242,244,255','160,191,244','255,225,185'];
  function seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
  function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
  function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(ix,iy)*(1-a)+hash(ix+1,iy)*a)*(1-b)+(hash(ix,iy+1)*(1-a)+hash(ix+1,iy+1)*a)*b;}
  function fbm(x,y){return .55*noise(x,y)+.26*noise(x*2.1+12,y*2.1+4)+.13*noise(x*4.3-3,y*4.3+15)+.06*noise(x*9,y*9);}
  function band(x){return .92-.88*x+.06*Math.sin(x*7);}
  // Cache a faint, organic dust band. This is a procedural decorative sky, not an astronomical photograph.
  function makeSky(){
    const sw=Math.min(600,Math.max(220,Math.round(w*.43))),sh=Math.max(150,Math.round(sw*h/w));
    sky.width=sw;sky.height=sh;
    const im=skyCtx.createImageData(sw,sh),d=im.data;
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
      const u=x/sw,v=y/sh,dist=v-band(u),n=fbm(u*6.4,v*5.2),fine=fbm(u*17+10,v*14+30);
      const haze=Math.exp(-Math.pow((dist+(n-.5)*.19)/.17,2));
      const dust=Math.max(0,n-.27)*haze*(.45+.55*fine);
      const filament=Math.exp(-Math.pow((dist+(n-.5)*.12)/.065,2))*Math.max(0,fine-.38);
      const cloud=(dust*1.0+filament*.36);
      const k=(y*sw+x)*4;d[k]=3+cloud*28;d[k+1]=5+cloud*42;d[k+2]=10+cloud*67;d[k+3]=255;
    }
    skyCtx.putImageData(im,0,0);
  }
  function resize(){
    const ratio=Math.min(window.devicePixelRatio||1,1.5);
    w=Math.max(1,window.innerWidth);h=Math.max(1,window.innerHeight);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    const rnd=seeded(2047);const gaussian=()=>Math.sqrt(-2*Math.log(Math.max(1e-6,rnd())))*Math.cos(2*Math.PI*rnd());
    const count=clamp(Math.round(w*h/1500),220,1450);
    stars=Array.from({length:count},(_,i)=>{
      const u=rnd(),cluster=rnd()<.38,v=cluster?clamp(band(u)+gaussian()*.11,0,1):rnd();
      const z=rnd(),b=rnd(),hero=i%103===0;
      const r=hero?1.55+rnd()*.35:z<.72?.34+rnd()*.34:.75+rnd()*.55;
      return {x:u*w,y:v*h,r,a:hero?.91:.30+Math.pow(b,.7)*.57,vx:.16+z*z*1.1,vy:.055+z*.19,tint:palette[Math.floor(rnd()*palette.length)],phase:rnd()*Math.PI*2,rate:.35+rnd()*.65,hero};
    });makeSky();draw();
  }
  function draw(){
    ctx.drawImage(sky,0,0,w,h);
    for(const s of stars){
      const a=clamp(s.a*(.88+.12*Math.sin(s.phase+elapsed*s.rate)),0,1);
      if(s.hero){
        const halo=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,7);
        halo.addColorStop(0,'rgba('+s.tint+','+(a*.42)+')');halo.addColorStop(.22,'rgba('+s.tint+','+(a*.14)+')');halo.addColorStop(1,'rgba('+s.tint+',0)');ctx.fillStyle=halo;ctx.fillRect(s.x-7,s.y-7,14,14);
        ctx.strokeStyle='rgba('+s.tint+','+(a*.43)+')';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(s.x-3.8,s.y);ctx.lineTo(s.x+3.8,s.y);ctx.moveTo(s.x,s.y-3.8);ctx.lineTo(s.x,s.y+3.8);ctx.stroke();
      }
      ctx.fillStyle='rgba('+s.tint+','+a+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    }
  }
  function frame(now){
    raf=0;if(paused||document.hidden)return;
    if(now-lastDraw>=63){const dt=previous?Math.min((now-previous)/1000,.1):0;previous=now;lastDraw=now;elapsed+=dt;
      for(const s of stars){s.x=(s.x+s.vx*dt)%w;s.y=(s.y+s.vy*dt)%h;}draw();}
    raf=requestAnimationFrame(frame);
  }
  function sync(){
    if(raf)cancelAnimationFrame(raf);raf=0;previous=0;lastDraw=0;
    toggle.setAttribute('aria-pressed',String(paused));label.textContent=paused?'Resume stars':'Pause stars';
    if(motion){
      motion.setAttribute('aria-pressed',String(paused));
      motion.title=paused?'Resume motion':'Pause motion';
      motion.setAttribute('aria-label',motion.title);
      label.textContent=motion.title;
    }
    document.documentElement.classList.toggle('paused',paused);
    document.dispatchEvent(new Event('atlas-motion'));
    if(!paused&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  motion?.addEventListener('click',()=>toggle.click());
  toggle.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('atlas-pause',paused?'yes':'no');}catch{}sync();});
  reduce.addEventListener('change',e=>{paused=e.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',resize,{passive:true});resize();sync();
})();
