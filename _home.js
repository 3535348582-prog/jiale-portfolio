(() => {
  const hero = document.querySelector('.cosmic-hero');
  const tools = hero.querySelector('.star-tools');
  const motion = document.getElementById('motionToggle');
  const control = document.getElementById('homeMotion');
  const english = () => document.documentElement.lang.startsWith('en');
  // Chrome can omit the synthesized click immediately after a canvas drag,
  // a fling, or a viewport resize. Activate a completed tap on these controls.
  for (const group of [tools,...document.querySelectorAll('.mirror-actions,.surface-nav,#voyagePanel,.atlas-controls,.atlas-head,.lunar-head,.lunar-foot')].filter(Boolean)) {
    let tap=null;
    group.addEventListener('touchstart',event=>{
      const control=event.target.closest('button,a,summary'), point=event.changedTouches[0];
      tap=control && event.touches.length===1 ? {control,x:point.clientX,y:point.clientY,at:performance.now()} : null;
    },{passive:true});
    group.addEventListener('touchcancel',()=>{tap=null;},{passive:true});
    group.addEventListener('touchend',event=>{
      const start=tap, point=event.changedTouches[0];
      tap=null;
      if(!start || !point || event.touches.length || !event.cancelable ||
         performance.now()-start.at>500 || Math.hypot(point.clientX-start.x,point.clientY-start.y)>10 ||
         !start.control.contains(document.elementFromPoint(point.clientX,point.clientY)))return;
      event.preventDefault();
      start.control.click();
    },{passive:false});
  }
  function updateMotion() {
    const paused = motion?.getAttribute('aria-pressed') === 'true';
    control.textContent = english() ? (paused ? 'Resume motion' : 'Pause motion') : (paused ? '恢复动画' : '暂停动画');
    control.setAttribute('aria-pressed', String(paused));
  }
  function localise() {
    for (const element of document.querySelectorAll('.cosmic-hero [data-zh], .still-album [data-zh], .home-shortcuts [data-zh], .feint-feature [data-zh]')) {
      element.textContent = english() ? element.dataset.en : element.dataset.zh;
    }
    updateMotion();
    hero.querySelector('#solarCanvas').setAttribute('aria-label',english()
      ? 'Drag to rotate Earth. Scroll down for projects, or select Planet viewer.'
      : '拖动旋转地球，下滑浏览作品。选择浏览模式中的行星观览可逐颗查看。');
  }
  document.getElementById('homeEarth').addEventListener('click', event => {
    if (!window.portfolioTunnel) return;
    event.preventDefault();
    window.portfolioSolar?.snap(2);
    document.getElementById('planetAction').click();
  });
  document.getElementById('homeDraw').addEventListener('click', () => {
    tools.open = false;
    tools.querySelector('summary').focus({preventScroll:true});
    document.getElementById('drawDock')?.click();
  });
  control.addEventListener('click', () => { motion?.click(); updateMotion(); });
  document.addEventListener('pointerdown', event => {
    if (tools.open && !tools.contains(event.target)) tools.open = false;
  });
  tools.addEventListener('keydown', event => {
    if (event.key === 'Escape') {tools.open = false; tools.querySelector('summary').focus();}
  });
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('home-in-view', entry.isIntersecting);
    if (!entry.isIntersecting) tools.open = false;
  }).observe(hero);
  addEventListener('portfolio-language-change', localise);
  localise();
})();
/* Natural document scrolling moves the camera; there is no wheel or touch scroll lock. */
(() => {
  const track = document.querySelector('.orbit-journey');
  if (!track) return;
  const hero = track.querySelector('.cosmic-hero');
  const space = hero.querySelector('.sleeve-space');
  const end = hero.querySelector('.flight-ending');
  const film = end.querySelector('video');
  const playButton = end.querySelector('#orbitPlay');
  const next = hero.querySelector('#journeyNext');
  const open = [...hero.querySelectorAll('.space-copy, #homeEarth, #homeFilm')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('motionToggle');
  const smooth = (a,b,x) => {
    const n=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return n*n*(3-2*n);
  };
  const planets = [
    ['sun','太阳','日冕','Corona',8], ['mercury','水星','撞击坑','Impact craters',0],
    ['venus','金星','云层','Cloud deck',1], ['earth','地球','海洋与云系','Oceans and clouds',2],
    ['mars','火星','峡谷','Canyons',3], ['jupiter','木星','云带与风暴','Bands and storms',4],
    ['saturn','土星','光环','Rings',5], ['uranus','天王星','倾斜的环','Tilted rings',6],
    ['neptune','海王星','深蓝色风暴','Blue storms',7]
  ];
  const albums = [["001", "One Last Time EP"], ["004", "Fall Away EP"], ["008", "Mirror Signal"], ["012", "Solace"], ["015", "She's A Killer Part 2"], ["018", "Fading Wind"], ["021", "Lost & Found"], ["024", "Last Summer (Feint Remix)"], ["027", "Treading Water"], ["030", "Hope I Did Okay"], ["033", "Bloom"], ["036", "Use That Love"]];
  const positions = [
    [-.75,-.40,1.48,-19],[.69,.36,1.65,18],[.85,-.55,2.05,11],[-.92,.51,2.22,-13],
    [-.62,-.60,2.74,-10],[.68,.48,2.99,14],[.63,-.37,3.32,10],[-.55,.33,3.55,-18],
    [-.54,-.47,3.93,-14],[.57,.46,4.12,14],[.50,-.46,4.55,13],[-.57,.43,4.87,-9]
  ];
  const jackets = albums.map(([id,title])=>{
    const img=new Image();img.className='orbit-sleeve';img.alt=title;img.decoding='async';
    img.dataset.asset='assets/listening-orbit/'+id+'.webp';space.append(img);return img;
  });
  const album = hero.querySelector('.album-stage');
  const albumTitle = album.querySelector('.album-heading');
  const caption = hero.querySelector('.world-caption');
  const name = caption.querySelector('h2'), detail=caption.querySelector('p');
  const stillSection = document.createElement('section');
  stillSection.className='still-album';stillSection.hidden=true;
  track.after(stillSection);
  const prompt = next.querySelector('.journey-prompt');
  const canvas = hero.querySelector('#solarCanvas');
  const measure=document.createElement('span');measure.className='orbit-measure';measure.setAttribute('aria-hidden','true');track.append(measure);
  const reelMeasure=document.createElement("i");reelMeasure.className="mirror-measure";reelMeasure.setAttribute("aria-hidden","true");track.append(reelMeasure);
  function distances(){
    const mirror=reelMeasure.offsetHeight,total=track.offsetHeight-hero.offsetHeight-mirror, lead=measure.offsetWidth, tail=measure.offsetHeight;
    const records=parseFloat(getComputedStyle(measure).marginBottom)||0;
    return {total,lead,tail,records,mirror,gallery:Math.max(1,total-lead-tail-records)};
  }
  const galleryStart=.18,galleryEnd=.76,albumEnd=.94;
  let frame=0,progress=0,visible=true,enabled=true;
  const picker=hero.querySelector('#coverMode');
  const steps=hero.querySelector('.planet-step');
  const prev=hero.querySelector('#prevBody'), following=hero.querySelector('#nextBody');
  let manual=false, bodyIndex=0, fromBody=0, shownBody=0, changedAt=0;
  function selectBody(index){
    fromBody=shownBody;
    bodyIndex=Math.max(0,Math.min(planets.length-1,index));
    changedAt=performance.now();
    prev.disabled=bodyIndex===0;following.disabled=bodyIndex===planets.length-1;
    hero.querySelector('#bodyCount').textContent=(englishView()?planets[bodyIndex][0]:planets[bodyIndex][1]);
    schedule();
  }
  const englishView=()=>document.documentElement.lang.startsWith('en');
  function updateViewer(){
    manual=picker.value==='planets';
    steps.hidden=!manual;
    fromBody=shownBody=0;selectBody(0);
    hero.toggleAttribute('data-planet-viewer',manual);
    if(manual){
      const top=track.getBoundingClientRect().top-(parseFloat(getComputedStyle(hero).top)||0);
      if(Math.abs(top)>1)window.scrollBy({top,behavior:'instant'});
    }
    draw();
  }
  picker.addEventListener('change',updateViewer);
  prev.addEventListener('click',()=>selectBody(bodyIndex-1));
  following.addEventListener('click',()=>selectBody(bodyIndex+1));
  let exploring=false, filmEntered=false;
  const allowsFlight=()=>!reduced.matches && motion?.getAttribute('aria-pressed')!=='true';
  let mapBookmark=null,coverIndex=2;
  const returnButton=hero.querySelector('#returnCover');
  const toolsPanel=hero.querySelector('.star-tools');
  function offsetAt(p){
    const {lead,tail,records,gallery}=distances();
    if(p<=galleryStart)return lead*p/galleryStart;
    if(p<=galleryEnd)return lead+gallery*(p-galleryStart)/(galleryEnd-galleryStart);
    if(p<=albumEnd)return lead+gallery+records*(p-galleryEnd)/(albumEnd-galleryEnd);
    return lead+gallery+records+tail*(p-albumEnd)/(1-albumEnd);
  }
  function seek(p,behavior='instant'){
    const start=track.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(hero).top)||0);
    window.scrollTo({top:start+offsetAt(p),behavior});
  }
  function closeMap(restore=true){
    if(!mapBookmark)return;
    const saved=mapBookmark;mapBookmark=null;
    hero.removeAttribute('data-map-active');returnButton.hidden=true;toolsPanel.open=false;
    window.portfolioSolar?.coverBody(saved.index,true);
    hero.dispatchEvent(new Event('mirror-map-closed'));
    if(restore){if(enabled)seek(saved.progress);toolsPanel.querySelector('summary').focus({preventScroll:true});}
    draw();
  }
  hero.addEventListener('open-star-map',()=>{
    if(!mapBookmark)mapBookmark={progress,index:coverIndex};
    hero.setAttribute('data-map-active','');returnButton.hidden=false;toolsPanel.open=false;
    draw();canvas.focus({preventScroll:true});
  });
  returnButton.addEventListener('click',()=>closeMap());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mapBookmark){e.preventDefault();closeMap();}});
  document.addEventListener('click',e=>{
    if(mapBookmark&&e.target.closest('a[href^="#"]'))closeMap(false);
  },true);
  hero.addEventListener('planet-choice',e=>{
    if(mapBookmark)return;
    if(manual){selectBody(planets.findIndex(planet=>planet[4]===e.detail));return;}
    coverIndex=e.detail;
    if(enabled && progress>.12){
      const i=planets.findIndex(p=>p[4]===coverIndex);
      seek(galleryStart+(galleryEnd-galleryStart)*i/(planets.length-1));draw();
    }
  });
  function visitFeint(){
    if(mapBookmark)closeMap(false);
    if(manual){picker.value='home';updateViewer();}
    startExploring();
    if(!enabled || !hero.mirrorGPU){document.getElementById('mirrorFinal').scrollIntoView({behavior:'instant'});return;}
    afterTourLayout(()=>seek(galleryEnd+(albumEnd-galleryEnd)*.42));
  }
  document.getElementById('homeFilm').addEventListener('click',visitFeint);
  document.getElementById('archiveFeint').addEventListener('click',visitFeint);
  document.getElementById('archiveFilm').addEventListener('click',()=>{
    playVideo(PORTFOLIO.videos.findIndex(v=>v.id==='box'));
    document.getElementById('mainVideo').scrollIntoView({block:'center',behavior:'instant'});
  });


  function drawWorlds(p,amount){
    const slot=(p-galleryStart)/(galleryEnd-galleryStart)*(planets.length-1);
    const integer=Math.floor(slot), t=slot-integer;
    const cursor=manual?shownBody:Math.max(-.58,Math.min(planets.length-1+.5,integer+t*t*(3-2*t)));
    const nearest=Math.max(0,Math.min(planets.length-1,Math.round(cursor)));
    const en=document.documentElement.lang.startsWith('en');
    const shots=[];
    for(let i=Math.max(0,nearest-1);i<=Math.min(planets.length-1,nearest+1);i++){
      const offset=i-cursor;
      const alpha=amount*(1-smooth(.16,.83,Math.abs(offset)));
      if(alpha>.002)shots.push({index:planets[i][4],offset,alpha});
    }
    const world=planets[nearest],textAlpha=amount*(1-smooth(.16,.55,Math.abs(nearest-cursor)));
    caption.hidden=textAlpha<.02;caption.style.opacity=textAlpha.toFixed(3);
    const ordinal=nearest?String(nearest).padStart(2,'0')+' / 08':'☉';
    const description=ordinal+'　'+(en?world[3]:world[1]+' · '+world[2]);
    if(amount>.02){coverIndex=world[4];window.portfolioSolar?.coverBody(coverIndex);}

    if(detail.textContent!==description){
      caption.dataset.body=world[0];
      name.textContent=['venus','neptune'].includes(world[0])?world[0][0].toUpperCase()+world[0].slice(1):world[0].toUpperCase();detail.textContent=description;
    }
    hero.dataset.flightPlanet=amount>.55?world[0]:'';
    return {shots};
  }

  function drawAlbums(t,opacity){
    const w=hero.clientWidth,h=hero.clientHeight,small=w<900;
    const advance=4.25*smooth(0,1,t);
    const titleFade=smooth(0,.17,t)*(1-smooth(.75,1,t));
    album.hidden=opacity<.003;
    albumTitle.style.opacity=titleFade;
    for(let i=0;i<jackets.length;i++){
      const img=jackets[i], [x,y,z,roll]=positions[i], depth=z-advance;
      if(t>-.18 && !img.hasAttribute('src')) img.src=img.dataset.asset;
      const alpha=opacity*smooth(.17,.54,depth)*(1-smooth(3.6,4.85,depth));
      img.hidden=alpha<.013;if(img.hidden)continue;
      const size=Math.min(w*(small?.48:.39),h*.47)/depth;
      const left=w*.50+Math.sign(x)*w*(small?.14:.13)+(x-.05*Math.sin(advance))*w*(small?.70:.57)/depth-size/2;
      const top=h*(small?.45:.47)+(y+.022*Math.cos(advance))*h*.84/depth-size/2;
      img.style.zIndex=String(20-i);img.style.opacity=alpha.toFixed(3);
      img.style.transform='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0) perspective(760px) rotate('+roll+'deg) rotateY('+(x<0?17:-17)+'deg) scale('+(size/200).toFixed(4)+')';
    }
  }
  function draw() {
    frame = 0;
    if(mapBookmark){
      hero.flightPose={progress:mapBookmark.progress,approach:0,planetOpacity:1,system:null};
      canvas.inert=false;open.forEach(el=>el.inert=true);
      caption.hidden=true;
      if(enabled){album.hidden=true;end.inert=true;end.style.visibility='hidden';}
      next.hidden=true;hero.removeAttribute('data-tour-mode');hero.dataset.flightScene='map';
      hero.dispatchEvent(new Event('flight-update'));return;
    }
    if(enabled&&progress===1&&hero.mirrorShot?.p>.18)return;
    next.hidden=!exploring || !allowsFlight();
    const {total,lead,tail,records,gallery}=distances();
    const top=parseFloat(getComputedStyle(hero).top)||0;
    const offset=Math.max(0,Math.min(total,top-track.getBoundingClientRect().top));
    if(!enabled || total<=0)progress=0;
    else if(offset<=lead)progress=galleryStart*offset/lead;
    else if(offset<=lead+gallery)progress=galleryStart+(galleryEnd-galleryStart)*(offset-lead)/gallery;
    else if(offset<=lead+gallery+records)progress=galleryEnd+(albumEnd-galleryEnd)*(offset-lead-gallery)/records;
    else progress=albumEnd+(1-albumEnd)*(offset-lead-gallery-records)/tail;
    if(exploring && enabled && !mapBookmark){
      if(progress>=.80)filmEntered=true;
      if(filmEntered && progress<galleryEnd){
        exploring=false;filmEntered=false;coast=null;swipeStart=null;
        film.pause();configure();
        window.scrollTo({top:0,behavior:'instant'});
        return;
      }
    }
    if(manual){
      const t=allowsFlight()?Math.min(1,(performance.now()-changedAt)/700):1;
      shownBody=fromBody+(bodyIndex-fromBody)*smooth(0,1,t);
      progress=galleryStart+(galleryEnd-galleryStart)*shownBody/(planets.length-1);
      if(t<1)schedule();
    }
    const p=progress;
    if(p<.12 && hero.hasAttribute('data-tour-mode')){
      coverIndex=2;window.portfolioSolar?.coverBody(2);
    }else if(p<.12)coverIndex=window.portfolioSolar?.selected??2;
    const intro=1-smooth(.025,.135,p), planet=1-smooth(.025,.125,p);
    const albumT=(p-galleryEnd)/(albumEnd-galleryEnd);
    const amount=smooth(.12,.18,p)*(1-smooth(0,.18,albumT));
    const system=drawWorlds(p,amount);
    const touring=p>=.125;
    const ending=smooth(.91,.98,p);
    hero.flightPose={progress:p, approach:smooth(.009,.14,p), planetOpacity:planet,system:touring?system:null};
    hero.toggleAttribute('data-tour-mode',touring);
    hero.style.setProperty('--opening',intro.toFixed(3));hero.style.setProperty('--planet',planet.toFixed(3));
    hero.style.setProperty('--ending',ending.toFixed(3));hero.style.setProperty('--screen-scale',(.77+.23*ending).toFixed(3));
    hero.style.setProperty('--copy-lift',(-32*(1-intro)).toFixed(1)+'px');
    open.forEach(el=>el.inert=intro<.1 && !(manual && el.id==='homeFilm'));canvas.inert=intro<.1;
    if(enabled){
      if(ending<.6&&!film.paused)film.pause();
      if(albumT>.2&&!hero.hasAttribute('data-mirror-warm')){hero.setAttribute('data-mirror-warm','');hero.dispatchEvent(new Event('mirror-prefetch'));}
      end.inert=ending<.7 || (hero.mirrorShot?.p||0)>.12;end.style.visibility=ending===0?'hidden':'visible';
      drawAlbums(albumT,smooth(.04,.22,albumT)*(1-smooth(.76,1.08,albumT)));
    }
    const en=document.documentElement.lang.startsWith('en');
    const hint=p<.12?(en?'Explore the solar system':'从太阳出发 · 探索太阳系')
      :p<.77?(en?'View FEINT':'看 FEINT'):p<.94?(en?'Go to the film':'去看原片'):(en?'All projects':'全部项目');
    if(prompt.textContent!==hint)prompt.textContent=hint;
    hero.dataset.flightScene=p<.125?'earth':p<.785?'worlds':p<.94?'albums':'film';
    hero.dispatchEvent(new Event('flight-update'));
  }
  function schedule(){if(!frame&&visible)frame=requestAnimationFrame(draw);}
  // Only limit high velocity within the sleeve sequence. Regular wheel ticks
  // and finger movement still scroll the document and preserve its direction.
  const bypass = 'button,a,input,video,summary,.star-tools';
  let wheelAt = -Infinity, wheelDirection = 0, credit = 0;
  let swipeStart = null, coast = null;
  function flightBounds() {
    if (mapBookmark || !track.classList.contains('flight-enabled')) return null;
    const {total,gallery} = distances();
    const start = scrollY + track.getBoundingClientRect().top - (parseFloat(getComputedStyle(hero).top) || 0);
    return {start,end:start + total + reelMeasure.offsetHeight,step:gallery/(planets.length-1)};
  }
  hero.addEventListener('wheel',event => {
    coast = null;
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey ||
        event.target.closest(bypass) || hero.querySelector('.star-tools').open ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const b = flightBounds(), sign = Math.sign(event.deltaY);
    if (!b || !sign || (sign < 0 && scrollY <= b.start+1) || (sign > 0 && scrollY >= b.end-1)) return;
    const now = performance.now(), elapsed = now-wheelAt;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = Math.abs(event.deltaY)*unit;
    if (sign !== wheelDirection || elapsed > 220) credit = b.step*.88;
    else credit = Math.min(b.step*.88,credit+elapsed*b.step/690);
    const allowed = Math.min(delta,credit,b.step*.53);
    wheelAt = now; wheelDirection = sign; credit -= allowed;
    if (allowed < delta && event.cancelable) {
      event.preventDefault();
      window.scrollBy({top:sign*allowed,behavior:'instant'});
    }
  },{passive:false});
  hero.addEventListener('touchstart',event => {
    coast = null; swipeStart = null;
    if (event.touches.length === 1 && !event.target.closest(bypass) && !hero.querySelector('.star-tools').open) {
      const bounds = flightBounds();
      if (bounds) swipeStart = {y:event.touches[0].clientY, scroll:scrollY, bounds};
    }
  },{passive:true});
  hero.addEventListener('touchend',event => {
    const start = swipeStart;
    swipeStart = null;
    if (!start || event.touches.length || !event.changedTouches.length) return;
    const travel = start.y-event.changedTouches[0].clientY;
    if (Math.abs(travel)<35) return;
    const sign = Math.sign(travel), b = start.bounds;
    const limit = start.scroll + sign*Math.max(Math.abs(scrollY-start.scroll)+b.step*.19,b.step*.95);
    if (limit <= b.start || limit >= b.end) return;
    coast = {sign,limit,expires:performance.now()+1100};
  },{passive:true});
  hero.addEventListener('touchcancel',()=>{swipeStart=null;coast=null;},{passive:true});
  window.addEventListener('scroll',()=>{
    if (!coast) return;
    if (performance.now()>coast.expires) {coast=null;return;}
    if ((scrollY-coast.limit)*coast.sign>2) window.scrollTo({top:coast.limit,behavior:'instant'});
  },{passive:true});
  const resetCoast = () => {coast=null;};
  window.addEventListener('keydown',resetCoast);
  window.addEventListener('pointerdown',resetCoast,{passive:true});
  window.addEventListener('click',resetCoast,{capture:true,passive:true});
  function configure(){
    if(mapBookmark)closeMap(false);
    enabled=exploring && allowsFlight();
    track.toggleAttribute('data-browsing',!exploring);
    picker.closest('.view-controls').hidden=exploring;
    track.classList.toggle('flight-enabled',enabled);next.hidden=!enabled;
    if(enabled || !exploring){
      if(album.parentElement!==hero){hero.insertBefore(album,caption);hero.insertBefore(end,next);}
      stillSection.hidden=true;
      if(!exploring){album.hidden=true;end.inert=true;end.style.visibility='hidden';}
    }else{
      stillSection.hidden=false;stillSection.append(album,end);album.hidden=false;end.inert=false;end.style.visibility='visible';
      albumTitle.style.opacity=1;
      jackets.forEach(img=>{img.hidden=false;img.style.cssText='';if(!img.hasAttribute('src'))img.src=img.dataset.asset;});
    }
    draw();
  }
  new ResizeObserver(schedule).observe(hero);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else if(enabled&&!film.paused)film.pause();}).observe(track);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&!film.paused)film.pause();}).observe(end);
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  window.addEventListener('portfolio-language-change',()=>{
    hero.querySelector('#bodyCount').textContent=englishView()?planets[bodyIndex][0]:planets[bodyIndex][1];
    prev.setAttribute('aria-label',englishView()?'Previous body':'上一颗');
    following.setAttribute('aria-label',englishView()?'Next body':'下一颗');
    schedule();
  });
  reduced.addEventListener('change',configure);
  if(motion)new MutationObserver(configure).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
  // The mirror controller expands the track and refreshes its trigger on the next frame.
  function afterTourLayout(move){
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(exploring)move();}));
  }
  function startExploring(){
    if(exploring)return;
    exploring=true;filmEntered=false;
    configure();
  }
  // Collapse before native anchor navigation calculates its destination.
  document.addEventListener('click',event=>{
    if(!event.target.closest('a[href="#projects"]'))return;
    if(manual){picker.value='home';updateViewer();}
    if(!exploring)return;
    exploring=false;coast=null;swipeStart=null;
    film.pause();configure();
  },true);
  next.addEventListener('click',()=>{
    if(!exploring)return;
    if (progress >= .94) {
      document.getElementById('tourProjects').click();
      return;
    }
    const {lead,tail,gallery,records}=distances();
    const travel=progress<.12?lead:progress<.77?lead+gallery+records*.42:lead+gallery+records+tail*.86;
    const top = track.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(hero).top) || 0);
    window.scrollTo({top:top + travel,behavior:'smooth'});
  });
  function playLabel(){
    const en=document.documentElement.lang.startsWith('en');
    playButton.textContent=film.paused?(en?'Play the FEINT film':'播放 FEINT 原片'):(en?'Pause film':'暂停原片');
  }
  playButton.addEventListener('click',()=>{
    if(!film.paused){film.pause();return;}
    if(!film.hasAttribute('src'))film.src=PORTFOLIO.videos.find(video=>video.id==='box').data;
    document.getElementById('mainVideo')?.pause();
    film.hidden=false;
    film.play().catch(()=>{playLabel();});
  });
  film.addEventListener('play',()=>{window.portfolioMusic?.duck(true);playLabel();});
  film.addEventListener('pause',()=>{window.portfolioMusic?.duck(false);playLabel();});
  film.addEventListener('ended',playLabel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();draw();});
  window.addEventListener('portfolio-language-change',playLabel);
  configure();
  window.FeintMirror?.bind({track,hero,film,end,distances});
})();
