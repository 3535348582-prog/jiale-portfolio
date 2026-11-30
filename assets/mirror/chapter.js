(() => {
  const mirror=window.FeintMirror;
  function bind(api){
    const {track,hero,film,end,distances}=api;
    const final=document.getElementById('mirrorFinal'), frame=final.querySelector('figure');
    const filmScreen=end.querySelector('.film-screen'), replay=final.querySelector('button');
    const spectral=document.createElementNS('http://www.w3.org/2000/svg','svg');
    spectral.setAttribute('viewBox','0 0 1000 1000');spectral.setAttribute('preserveAspectRatio','none');
    spectral.setAttribute('class','mirror-cracks');spectral.setAttribute('aria-hidden','true');
    for(const path of mirror.fracture){
      const p=document.createElementNS(spectral.namespaceURI,'path');
      p.setAttribute('d',path.map(([x,y],i)=>(i?'L':'M')+(x*1000).toFixed(1)+','+(y*1000).toFixed(1)).join(' '));
      p.setAttribute('pathLength','1');spectral.append(p);
    }
    filmScreen.append(spectral);
    const sourcePoster=film.getAttribute('poster');
    const still=track.nextElementSibling;
    let active=false,tl=null,renderState=null,refreshFrame=0;
    const containFinal=()=>final.contains(film);
    function putFilm(atEnd){
      if(atEnd===containFinal())return;
      film.pause();film.hidden=true;
      (atEnd?frame:filmScreen).append(film);film.poster=atEnd?'assets/mirror/feint-film-cover.jpg':sourcePoster;
    }
    replay.addEventListener('click',()=>{
      putFilm(true);document.getElementById('orbitPlay').click();
    });
    function playText(){
      const en=document.documentElement.lang.startsWith('en');
      replay.textContent=film.paused?(en?'Play the FEINT film':'播放 FEINT 原片'):(en?'Pause film':'暂停原片');
    }
    film.addEventListener('play',playText);film.addEventListener('pause',playText);window.addEventListener('portfolio-language-change',playText);
    const rect={x:0,y:0,w:0,h:0};
    function posterBounds(){
      const a=filmScreen.getBoundingClientRect(),b=hero.getBoundingClientRect();
      if(a.width&&a.height)Object.assign(rect,{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height});
    }
    function sync(){
      const p=renderState.progress, live=active&&p>.00001&&!hero.hasAttribute('data-map-active');
      const phase=p<.1?'mirror':p<.18?'cracks':p<.24?'burst':p<.85?'covers':p<.95?'turn':'still';
      hero.mirrorShot=live?{p,rect,phase}:null;
      // Between chapter boundaries only the WebGL pose changes. Avoid
      // invalidating the sticky hero's DOM and inherited styles on each tick.
      // Let the last turning shard hand off to the responsive poster on scroll.
      if(phase==='turn'||phase==='still'){
        const blend=Math.min(1,Math.max(0,(p-.918)/.032));
        final.style.opacity=String(blend*blend*(3-2*blend));
      }
      if(live && p>=.24 && phase!=='turn' && hero.dataset.mirrorPhase===phase){
        hero.dispatchEvent(new Event('flight-update'));return;
      }
      if(live){
        hero.dataset.mirrorPhase=phase;
        hero.style.setProperty('--glass-light',String(renderState.sheen));
        hero.style.setProperty('--mirror-charge',String(renderState.charge));
        hero.style.setProperty('--crack-trace',String(renderState.trace));
        hero.style.setProperty('--mirror-copy',String(renderState.copy));
        if(p<.18)posterBounds();
      }else delete hero.dataset.mirrorPhase;
      const onFinal=live&&p>=.95;
      if(active){
        // Keep the earlier HTML player operable when the user scrolls back.
        putFilm(onFinal);
        final.hidden=!(live&&p>=.918);final.inert=!onFinal;
        if(live&&p>.12)end.inert=true;
        if(end.inert && p<=.12 && hero.flightPose?.progress>.97 && !hero.hasAttribute('data-map-active'))end.inert=false;
      }
      hero.dispatchEvent(new Event('flight-update'));
    }
    function rebuild(){
      const allowed=track.classList.contains('flight-enabled')&&Boolean(hero.mirrorGPU&&window.gsap&&window.ScrollTrigger);
      if(allowed===active&&tl)return;
      if(tl){tl.scrollTrigger?.kill();tl.kill();tl=null;}
      active=allowed;track.classList.toggle('mirror-enabled',active);
      delete hero.dataset.mirrorPhase;hero.mirrorShot=null;
      if(!active){
        still.after(final);final.style.opacity='1';final.hidden=false;final.inert=false;final.classList.add('mirror-static');putFilm(true);
        const introPlayer=document.getElementById('orbitPlay');introPlayer.onclick=()=>{if(!containFinal())return;final.scrollIntoView({behavior:'instant'});};
        return;
      }
      document.getElementById('orbitPlay').onclick=null;
      hero.append(final);final.classList.remove('mirror-static');final.hidden=true;final.inert=true;putFilm(false);
      gsap.registerPlugin(ScrollTrigger);
      renderState={progress:0,sheen:0,charge:0,trace:0,copy:1};
      // The homepage already pins this stage with CSS. The trigger reads the
      // last five viewports of that same track and never creates a second pin.
      const start=()=>track.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(hero).top)||0)+distances().total;
      let previousWidth=innerWidth,previousHeight=innerHeight,restoreProgress=null;
      tl=gsap.timeline({defaults:{ease:'none'},onUpdate:sync,scrollTrigger:{
        id:'feint-fall',trigger:track,start,end:()=>start()+distances().mirror,
        scrub:true,invalidateOnRefresh:true,
        onRefreshInit:self=>{
          if(previousWidth===innerWidth&&previousHeight===innerHeight)return;
          previousWidth=innerWidth;previousHeight=innerHeight;
          if(self.progress>0 && self.progress<1)restoreProgress=self.progress;
        },
        onRefresh:self=>{
          if(restoreProgress!==null){
            const next=self.start+(self.end-self.start)*restoreProgress;
            restoreProgress=null;
            window.scrollTo({top:next,behavior:'instant'});self.update();
          }
          posterBounds();
        }
      }});
      ['mirror','cracks','break','records','turn','hold'].forEach((n,i)=>tl.addLabel(n,[0,.10,.18,.24,.85,.95][i]));
      tl.to(renderState,{progress:1,duration:1},0)
        .to(renderState,{sheen:1,duration:.13},.008)
        .to(renderState,{charge:1,duration:.14,ease:'power1.inOut'},.025)
        .to(renderState,{trace:1,duration:.073,ease:'power2.out'},.10)
        .to(renderState,{copy:0,duration:.070,ease:'power1.inOut'},.09);
      requestAnimationFrame(()=>ScrollTrigger.refresh());
      sync();
    }
    function ensureRefresh(){
      if(refreshFrame)return;
      refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;if(active)ScrollTrigger.refresh();});
    }
    new ResizeObserver(ensureRefresh).observe(hero);
    new MutationObserver(rebuild).observe(track,{attributes:true,attributeFilter:['class']});
    hero.addEventListener('mirror-gpu-ready',rebuild);
    hero.addEventListener('open-star-map',()=>{if(active)sync();});
    hero.addEventListener('mirror-map-closed',()=>{if(active)sync();});
    hero.addEventListener('mirror-prefetch',()=>hero.mirrorGPU?.warm());
    rebuild();
  }
  mirror.bind=bind;
})();

