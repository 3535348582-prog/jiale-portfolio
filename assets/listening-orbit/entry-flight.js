(() => {
  const base = 'assets/listening-orbit/entry-art/';
  // Optional deployment override applies only to lion videos; artwork stays on the site origin.
  const lionVideoBase = document.currentScript?.dataset.lionVideoBase || base;
  const guestNames = ['spring-bloom-silver'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  function preload(names) {
    return Promise.all(names.map(name => {
      if (!cache.has(name)) {
        const image = new Image();
        image.src = base + name + '.webp';
        cache.set(name, {image, ready:image.decode().then(() => true, () => {
          // A transient network error should not poison later entry attempts.
          if (cache.get(name)?.image === image) cache.delete(name);
          return false;
        })});
      }
      return cache.get(name).ready;
    })).then(flags => flags.every(Boolean));
  }

  document.querySelector('#entryOwner')?.addEventListener('click', () => {
    if (!reduced.matches) warmLeo();
  });

  const signs=[
    ['Ari','白羊座'],['Tau','金牛座'],['Gem','双子座'],['Cnc','巨蟹座'],
    ['Vir','处女座'],['Lib','天秤座'],['Sco','天蝎座'],['Sgr','射手座'],
    ['Cap','摩羯座'],['Aqr','水瓶座'],['Psc','双鱼座']
  ];
  guestNames.push(...signs.map(([star])=>'folio-'+star));
  if(!reduced.matches){
    preload(guestNames);
    document.fonts.load('540 24px "Zodiac Song"','白羊座').catch(()=>{});
  }
  function layer(parent, name) {
    const node = document.createElement('div');
    node.className = name;
    parent.append(node);
    return node;
  }

  function ease(t) {
    const u=Math.max(0,Math.min(1,t));
    return u*u*(3-2*u);
  }
  // Neighbours share a general heading during handoff. The arc turns between
  // passes, so the next sign never has to brake against the departing one.
  const headings=[[.91,.48],[1,.15],[.97,-.33],[.62,-.87],[.59,-1],
    [-.66,-.90],[-.94,-.49],[-1,.13],[-.62,.86],[.62,.97],[.82,.41],[.85,-.88]];
  function zodiac(stage,track) {
    const flight=layer(stage,'entry-art-plane');
    const names=layer(stage,'entry-name-band');
    for (const [i,[star,name]] of signs.entries()) {
      const start=70+i*320, incoming=headings[i], outgoing=headings[i+1];
      const figure=layer(flight,'entry-glyph entry-figure');
      figure.dataset.star=star;
      figure.style.setProperty('--strip','url('+base+'folio-'+star+'.webp)');
      const echo=layer(figure,'entry-trail');
      layer(figure,'entry-ink');
      const near=layer(figure,'entry-lit-near'), far=layer(figure,'entry-lit-far');
      const path=[];
      // Low but nonzero velocity through the centre. Position, scale and
      // tangent are continuous as the incoming arc becomes the outgoing arc.
      for(let j=0;j<=64;j++){
        const ms=j*725/64, z=(ms-345)/345;
        const turn=ease((z+.72)/1.44);
        const x=incoming[0]+(outgoing[0]-incoming[0])*turn;
        const y=incoming[1]+(outgoing[1]-incoming[1])*turn;
        const distance=.072*z+(z<0?1.25:1.67)*z*z*z;
        const scale=.95+.16*z+(z<0?-.40:1.02)*z*z;
        const roll=(i%2===0?1:-1)*6*z;
        // Keep the lowest ink (including rotation and the silver afterimage)
        // above its centre-pose baseline throughout approach and departure.
        const radians=Math.abs(roll)*Math.PI/180;
        const trail=ease((ms-414)/246)*.12*Math.abs(outgoing[1]);
        const bottom=scale*(.45*Math.cos(radians)+.51*Math.sin(radians)+trail);
        const clearance=Math.max(0,bottom-.426);
        const lift=z*z*(.22+.49*Math.abs(z))*(.28+.80*Math.abs(y));
        const height='calc(-'+(100*lift)+'vh - var(--folio-side)*'+clearance+')';
        path.push([start+ms,{opacity:ease(ms/165)*(1-ease((ms-670)/55)),
          transform:'translate3d('+100*x*distance+'vw,'+height+',0) rotate('+roll+'deg) scale('+scale+')'}]);
      }
      track(figure,path);
      const caption=layer(names,'entry-star-name');
      caption.dataset.forStar=star;
      caption.textContent=name;
      track(caption,[[0,0],[210,0],[233,1],[461,1],[484,0]].map(([ms,opacity])=>
        [start+ms,{opacity}]));
      const glint=(el,keys)=>track(el,keys.map(([ms,opacity])=>[start+ms,{opacity,easing:'ease-in-out'}]));
      glint(near,[[0,0],[160,.39],[271,1],[345,.58],[436,0]]);
      glint(far,[[0,0],[244,0],[336,.56],[409,1],[519,0]]);
      track(echo,[[0,0,0],[414,0,0],[541,.38,6],[660,0,12]].map(([ms,opacity,d])=>
        [start+ms,{opacity,transform:'translate3d('+(-outgoing[0]*d)+'%,'+(-outgoing[1]*d)+'%,0)'}]));

    }
  }

  let lionMovie, useHighRate=false;
  if(!reduced.matches){
    const intervals=[];
    let last=0;
    requestAnimationFrame(function measure(now){
      if(last && now>last) intervals.push(now-last);
      last=now;
      if(intervals.length<10) requestAnimationFrame(measure);
      else useHighRate=intervals.sort((a,b)=>a-b)[5]<12;
    });
  }
  function warmLeo(){
    const portrait=matchMedia('(orientation: portrait)').matches;
    const name=portrait?'leo-launch-portrait':'leo-launch';
    const film=name+(useHighRate?'':'-60');
    if(lionMovie?.dataset.plate===name && lionMovie.dataset.film===film) return lionMovie;
    const v=document.createElement('video');
    v.dataset.plate=name;v.dataset.film=film;
    v.defaultMuted=true;v.muted=true;v.playsInline=true;v.preload='auto';v.disablePictureInPicture=true;
    v.poster=base+name+'.webp?v=gaze-strike-8';
    v.src=new URL(film+'.mp4?v=gaze-strike-8',new URL(lionVideoBase.endsWith('/')?lionVideoBase:lionVideoBase+'/',document.baseURI)).href;
    lionMovie=v;
    v.load();
    return v;
  }

  function leo(stage){
    const rig=layer(stage,'entry-glyph entry-lion-rig');
    rig.dataset.star='Leo';
    const movie=warmLeo();
    rig.append(movie);
    stage.classList.toggle('portrait-lion',movie.dataset.plate.endsWith('-portrait'));

    return movie;
  }

  function enter(role) {
    // Visitors following a section link already know where they want to go.
    if (location.hash && document.getElementById(location.hash.slice(1))?.matches('section,main,footer')) return;
    if (reduced.matches || document.querySelector('#motionToggle')?.getAttribute('aria-pressed')==='true' ||
        document.querySelector('.entry-flight')) return;
    const gold=role==='owner', duration=4400;
    const stage=document.createElement('div');
    stage.className='entry-flight '+(gold?'lion':'silver');
    stage.setAttribute('aria-hidden','true');
    const root=document.documentElement, tracks=[];
    const track=(el, keys)=>{
      const frames=keys.map(([ms,props])=>({offset:ms/duration,...props}));
      if(frames[0].offset>0) frames.unshift({...frames[0],offset:0});
      if(frames.at(-1).offset<1) frames.push({...frames.at(-1),offset:1});
      tracks.push([el,frames]);
    };
    const veil=layer(stage,'entry-veil');
    const times=[4010,4150,4170,4400];
    const [begin,peak,reveal,end]=times;
    const movie=gold?leo(stage):null;
    if(!movie){
      track(veil,[[0,{opacity:1}],[peak,{opacity:1}],[reveal,{opacity:0}]]);
      zodiac(stage,track);
      const flash=document.createElement('img');
      flash.className='entry-flash';flash.alt='';
      flash.src=base+'spring-bloom-silver.webp';
      stage.append(flash);
      track(flash,[[0,0,.012],[begin,0,.012],[begin+(peak-begin)*.52,.81,.70],[peak,1,1.28],
        [reveal,1,1.35],[end,0,1.48]].map(([ms,opacity,s])=>[ms,{opacity,transform:'scale('+s+')'}]));
      const peakLight=layer(stage,'entry-peak');
      track(peakLight,[[0,{opacity:0}],[peak-60,{opacity:0}],[peak,{opacity:1}],[reveal,{opacity:1}],[end,{opacity:0}]]);
    }
    root.classList.add('entry-playing');
    document.body.append(stage);
    root.classList.add('entry-covered');
    let closed=false, homePrimed=false, timer, stallTimer, uncoverTimer, animations=[], zoomFrame;
    let loading, skip, priorFocus;
    function showLoading(message){
      // Keep loading and buffering accessible and escapable on a slow connection.
      if(loading){loading.querySelector('span').textContent=message;return;}
      priorFocus=document.activeElement;
      loading=document.createElement('div');
      loading.setAttribute('role','status');
      loading.setAttribute('aria-live','polite');
      loading.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;background:#080808;color:#eee4cf;font:16px/1.5 system-ui,sans-serif;padding:24px;text-align:center';
      const text=document.createElement('span');
      text.textContent=message;
      skip=document.createElement('button');
      skip.type='button';skip.textContent='跳过动画，进入主页';
      skip.style.cssText='font:inherit;color:#f7edd5;background:#29241c;border:1px solid #baa77d;border-radius:4px;padding:10px 18px;cursor:pointer';
      loading.append(text,skip);document.body.append(loading);
      skip.addEventListener('click',dispose);
      document.addEventListener('keydown',onLoadingKey);
      skip.focus({preventScroll:true});
    }
    showLoading(movie?'正在准备站主入场动画…':'正在准备访客星座动画…');
    function onLoadingKey(event){if(event.key==='Escape'){event.preventDefault();dispose();}}
    function clearLoading(){
      if(!loading)return;
      const restore=loading.contains(document.activeElement);
      document.removeEventListener('keydown',onLoadingKey);
      loading.remove();loading=null;
      if(restore && priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
    }
    function onMovieWaiting(){
      showLoading('动画正在缓冲，请稍候…');
      clearTimeout(stallTimer);stallTimer=setTimeout(dispose,20000);
    }
    function onMoviePlaying(){clearTimeout(stallTimer);clearLoading();}
    function dispose(){
      if(closed) return;
      closed=true;
      clearTimeout(timer);clearTimeout(stallTimer);clearTimeout(uncoverTimer);
      if(zoomFrame)cancelAnimationFrame(zoomFrame);
      clearLoading();
      if(movie){
        movie.removeEventListener('waiting',onMovieWaiting);
        movie.removeEventListener('playing',onMoviePlaying);
        movie.removeEventListener('error',dispose);
        movie.removeEventListener('ended',dispose);
        if(failListener)movie.removeEventListener('error',failListener);
      }
      movie?.pause();
      if(movie) lionMovie=null;
      stage.remove();root.classList.remove('entry-covered','entry-prime-earth');
      if(movie && homePrimed){
        // Commit the name and the prepared Earth together before resuming the animation.
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if(!document.querySelector('.entry-flight')) root.classList.remove('entry-playing');
        }));
      }else root.classList.remove('entry-playing');
      window.removeEventListener('wheel',onScrollIntent,true);
      window.removeEventListener('pagehide',dispose);reduced.removeEventListener('change',dispose);
    }
    function onScrollIntent(e){
      if(e.deltaY && !e.ctrlKey && !e.metaKey && !e.shiftKey && Math.abs(e.deltaY)>=Math.abs(e.deltaX)) dispose();
    }
    window.addEventListener('wheel',onScrollIntent,{passive:true,capture:true});
    window.addEventListener('pagehide',dispose,{once:true});
    reduced.addEventListener('change',dispose);
    // Both films need time to load on a cold cache. Keep the waiting state
    // visible until the artwork is decoded, with an explicit way to skip.
    const deadline=new Promise(resolve=>{timer=setTimeout(()=>resolve(false),20000);});
    let failListener;
    const failed=movie?new Promise(resolve=>{
      failListener=()=>resolve(false);
      if(movie.error)resolve(false);
      else movie.addEventListener('error',failListener,{once:true});
    }):new Promise(()=>{});
    async function ready(){
      if((!movie && !await preload(guestNames)) || closed) return false;
      if(movie){
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        if(closed) return false;
        await movie.play();
        if(closed){movie.pause();return false;}
      }
      return !closed;
    }
    Promise.race([ready(),deadline,failed]).then(ok=>{
      clearTimeout(timer);
      if(!ok || closed){dispose();return;}
      clearLoading();
      if(!movie) uncoverTimer=setTimeout(()=>root.classList.remove('entry-covered'),begin-160);
      animations=tracks.map(([el,frames])=>el.animate(frames,{duration,fill:'both'}));
      if(movie){
        movie.removeEventListener('error',failListener);
        // Add a gentle final push on landscape screens only.  Using the
        // decoded media timestamp keeps the push locked to the lion even
        // when playback pauses or buffers; portrait keeps its original crop.
        function updateLungeZoom(time){
          if(!matchMedia('(orientation: landscape)').matches){movie.style.transform='';return;}
          const duration=Number.isFinite(movie.duration)?movie.duration:2;
          const progress=ease((time-(duration-.50))/.40);
          movie.style.transform='scale('+(1+.2*progress)+')';
        }
        // The home is already painting beneath the opaque movie. Finish
        // on the black tail's presentation clock, including on muted devices.
        if(movie.requestVideoFrameCallback){
          function afterFrame(now,frame){
            if(closed) return;
            updateLungeZoom(frame.mediaTime);
            if(!homePrimed && frame.mediaTime>=movie.duration-1.1){
              homePrimed=true;
              root.classList.remove('entry-covered');
              root.classList.add('entry-prime-earth');
            }
            // Keep the prepared home composited behind the closing frames.
            // A fully opaque fullscreen video may otherwise occlude its tiles.
            if(frame.mediaTime>=movie.duration-.40) stage.style.opacity='.998';
            // One presented black frame plus the next refresh gives the cut
            // its beat. Decoded PTS is rounded to microseconds in Chromium.
            if(frame.mediaTime+.0001>=movie.duration-.05) dispose();
            else movie.requestVideoFrameCallback(afterFrame);
          }
          movie.requestVideoFrameCallback(afterFrame);
        }else{
          // currentTime does not advance during buffering or pause.
          const update=()=>{if(closed)return;updateLungeZoom(movie.currentTime);zoomFrame=requestAnimationFrame(update);};
          zoomFrame=requestAnimationFrame(update);
        }
        movie.addEventListener('waiting',onMovieWaiting);
        movie.addEventListener('playing',onMoviePlaying);
        movie.addEventListener('ended',dispose,{once:true});
        movie.addEventListener('error',dispose,{once:true});
        return;
      }
      animations.at(-1).finished.then(dispose,dispose);
    }).catch(dispose);
  }
  document.addEventListener('portfolio-entered',e=>enter(e.detail));
})();




