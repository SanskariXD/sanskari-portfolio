(() => {
  'use strict';
  const art = document.querySelector('.art');
  const about = document.querySelector('#about');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = window.matchMedia('(max-aspect-ratio: 6/5)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {const x=clamp(n); return x*x*(3-2*x)};
  let scheduled=false;
  let done=false;

  // The scroll belongs to the browser. Only the two margins of the paper move.
  function compose() {
    scheduled=false;
    if (reduce.matches) {
      art.removeAttribute('style');
      done=false;
      return;
    }
    const h=art.clientHeight;
    if (!h) return;
    const narrow=stacked.matches;
    const distance=h-about.getBoundingClientRect().top;
    const runway=Math.max(1,Math.min(h,about.offsetHeight));
    const t=clamp(distance/runway);
    const travel=ease(t/(narrow ? .86 : .94));
    const strength=narrow ? .62 : .72;
    const edge=ease(t/.88);
    // The stacked figures travel with their title on narrow screens.
    art.style.setProperty('--drift',(narrow ? t*runway : 0).toFixed(2)+'px');
    art.style.setProperty('--shift',((narrow ? 15 : 11)*travel).toFixed(3)+'%');
    art.style.setProperty('--lift',(8*travel).toFixed(3)+'%');
    art.style.setProperty('--size',(1-(narrow ? .1 : .16)*travel).toFixed(4));
    art.style.setProperty('--fade',(1-strength*travel).toFixed(4));
    art.style.setProperty('--corners',(1-(narrow ? .86 : .48)*edge).toFixed(4));
    art.style.setProperty('--feather',(58*edge).toFixed(2)+'%');
    done=t>=1;
  }
  function schedule() {
    if(!scheduled){scheduled=true;requestAnimationFrame(compose)}
  }
  window.addEventListener('scroll',()=>{
    if(reduce.matches || (done && window.scrollY>art.clientHeight+1)) return;
    schedule();
  },{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  reduce.addEventListener('change',schedule);
  compose();

  // A single, short ink-registration pass. The permanent layer is always the
  // original transparent PNG. This optional plate never obscures the text.
  if(reduce.matches || window.scrollY>1 || location.hash==='#about' || location.hash==='#work') return;
  const begin=performance.now();
  const plateFor = (img,side) => {
    if(!img.naturalWidth || !img.clientWidth || performance.now()-begin>350 || reduce.matches) return;
    const plate=document.createElement('canvas');
    const ctx=plate.getContext('2d');
    if(!ctx) return;
    const w=plate.width=Math.min(img.naturalWidth,Math.ceil(img.clientWidth*Math.min(devicePixelRatio||1,1.5)));
    const h=plate.height=Math.round(w*img.naturalHeight/img.naturalWidth);
    const ratio=w/img.clientWidth;
    const pitch=Math.max(3,Math.round(4*ratio));
    const dots=document.createElement('canvas');
    dots.width=dots.height=pitch*2;
    const d=dots.getContext('2d');
    if(!d) return;
    d.fillRect(0,0,pitch*.67,pitch*.67);
    d.fillRect(pitch,pitch,pitch*.67,pitch*.67);
    const screen=ctx.createPattern(dots,'repeat');
    plate.className='plate';
    img.after(plate);
    const stop=()=>{img.style.removeProperty('opacity');plate.remove()};
    const start=performance.now();
    function expose(now){
      const time=clamp((now-start)/850);
      if(time>=1 || reduce.matches || window.scrollY>8 || document.hidden){stop();return}
      try{
        const sharp=ease(time), remaining=1-sharp;
        ctx.clearRect(0,0,w,h);
        ctx.globalCompositeOperation='source-over';
        ctx.globalAlpha=1;
        // Deterministic staggered bands settle into the engraving, without flicker.
        for(let y=0,i=0;y<h;i++){
          const rows=Math.min(h-y,Math.ceil((3+((i*13)%9))*ratio));
          const offset=side*ratio*remaining*(7+(i%5===0?6:2)*Math.sin(i*2.41+time*2));
          ctx.drawImage(img,0,y*img.naturalHeight/h,img.naturalWidth,rows*img.naturalHeight/h,offset,y,w,rows);
          y+=rows;
        }
        if(screen){
          ctx.globalCompositeOperation='destination-out';
          ctx.globalAlpha=.84*remaining;
          ctx.fillStyle=screen;
          ctx.fillRect(0,0,w,h);
        }
        plate.style.filter='blur('+(remaining*2.5).toFixed(2)+'px)';
        const swap=ease((time-.53)/.47);
        plate.style.opacity=String((.55+.45*sharp)*(1-swap));
        img.style.opacity=String(.16+.84*swap);
        requestAnimationFrame(expose);
      }catch{stop()}
    }
    expose(start);
  };
  document.querySelectorAll('.ink').forEach((img,i)=>{
    const show=()=>plateFor(img,i===0?-1:1);
    if(img.complete) show();
    else img.addEventListener('load',show,{once:true});
  });
})();
