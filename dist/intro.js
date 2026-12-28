(() => {
  'use strict';
  const get = s => document.querySelector(s);
  const splash = get('#splash'), about = get('#about');
  const skip = get('#skip'), replay = get('#replay');
  const counter = get('.count'), value = get('#value');
  const krishna = get('.krishna'), arjuna = get('.arjuna');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0,Math.min(1,n));
  const smooth = n => (n=clamp(n), n*n*(3-2*n));
  const ready = Promise.allSettled([
    ...Array.from(document.images, img => img.decode()),
    ...['400 48px "Cormorant Unicase"','400 16px Manrope','italic 500 48px Cormorant','400 32px Montserrat'].map(f => document.fonts.load(f))
  ]);
  let frame, run=0, active=false, leaving=false;
  function draw(p) {
    // The counter measures the intro timeline. Never claim network byte progress.
    const n = Math.floor(p*100);
    if (value.textContent!==String(n)) {
      value.textContent=String(n);
      counter.setAttribute('aria-valuenow', String(n));
    }
    const left = (1-smooth(p/.97)) * (.27+.73*(1-smooth(p/.56)));
    const right = (1-smooth(p)) * (.32+.68*(1-smooth((p-.07)/.65)));
    krishna.style.transform='translate('+(-23*left)+'%,'+(-50-4*left)+'%)';
    arjuna.style.transform='translate('+(24*right)+'%,'+(-50+5*right)+'%)';
    krishna.style.setProperty('--unwritten', (100-100*smooth((p-.19)/.35))+'%');
    arjuna.style.setProperty('--unbuilt', (100-100*smooth((p-.54)/.38))+'%');
  }
  function finish() {
    active=false;
    const sendFocus = document.activeElement===skip;
    splash.hidden=true;
    document.body.classList.remove('intro');
    about.inert=false;
    if (sendFocus) about.focus({preventScroll:true});
  }
  function leave() {
    if (!active) return;
    if (motion.matches) { cancelAnimationFrame(frame); finish(); return; }
    if (leaving) return;
    leaving=true;
    cancelAnimationFrame(frame);
    const start=performance.now();
    function reveal(now){
      const t=clamp((now-start)/880);
      // Ease in, then let the bottom edge glide out above the viewport.
      const y=t<.45 ? 2.15*t*t : 1-.564625*Math.pow((1-t)/.55,2);
      splash.style.transform='translateY('+(-100*y)+'%)';
      if (t<1) frame=requestAnimationFrame(reveal); else finish();
    }
    frame=requestAnimationFrame(reveal);
  }
  function play(focus=false){
    const id=++run;
    cancelAnimationFrame(frame);
    active=true; leaving=false;
    splash.hidden=false;
    splash.style.transform='';
    document.body.classList.add('intro');
    about.inert=true;
    window.scrollTo(0,0);
    skip.textContent=motion.matches?'About me':'Skip intro';
    replay.textContent=motion.matches?'View cover':'Replay intro';
    if(focus) skip.focus({preventScroll:true});
    if(motion.matches) {draw(1);return;}
    draw(0);
    let loaded=false, elapsed=0, prev;
    ready.then(()=>{loaded=true;});
    function tick(now) {
      if (id!==run || !active || leaving) return;
      if (prev!==undefined) elapsed+=Math.min(80,now-prev);
      prev=now;
      if(!loaded && elapsed>7000) loaded=true;
      const p=Math.min(elapsed/3900,loaded?1:.94);
      draw(p);
      if (loaded && elapsed>=4300) leave();
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  skip.addEventListener('click',e=>{e.preventDefault();leave()});
  replay.addEventListener('click',e=>{e.preventDefault();play(true)});
  document.addEventListener('keydown',e=>{if(active && e.key==='Escape') leave()});
  motion.addEventListener('change',()=>{
    replay.textContent=motion.matches?'View cover':'Replay intro';
    if(active)play(true);
  });
  if(location.hash!=='#about')play();
  else splash.hidden=true;
})();