(() => {
  const dialog=document.getElementById('lunarViewer');
  const open=document.getElementById('surfaceLro');
  const stage=dialog.querySelector('.lunar-stage'),photo=document.getElementById('lunarPhoto');
  const plus=document.getElementById('lunarIn'),minus=document.getElementById('lunarOut');
  const pointers=new Map();
  const photos={
    moon:['环形山侧光','Side-lit lunar craters','NASA / SVS · LRO','https://svs.gsfc.nasa.gov/5187/'],
    jupiter:['木星云涡','Jupiter’s layered swirls','NASA / JPL-Caltech / SwRI / MSSS · Kevin M. Gill (CC BY)','https://science.nasa.gov/photojournal/layered-swirls/'],
    saturn:['土星北极风眼 · 假彩色','Saturn’s north polar storm · false color','NASA / JPL-Caltech / SSI','https://science.nasa.gov/photojournal/the-rose/'],
    uranus:['天王星云带 · 红外双视图','Uranus · two infrared views','L. Sromovsky, P. Fry, H. Hammel, I. de Pater / UW–Madison','https://science.nasa.gov/resource/uranus-in-detail/'],
    neptune:['海王星云层与投影','Neptune’s clouds and shadows','NASA / JPL · Voyager 2','https://www.nasa.gov/image-article/clouds-of-neptune/'],
    sun:['太阳黑子 · 2024.05.10','Sunspots · 2024.05.10','NASA / SDO · HMI, 12:00 UTC','https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/10/20240510_120000_4096_HMIIC.jpg']
  };
  let scale=1,x=0,y=0,body='moon';
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const aspect=()=>photo.naturalHeight?photo.naturalWidth/photo.naturalHeight:1;
  const diameter=()=>Math.min(stage.clientWidth*.94,stage.clientHeight*.97*aspect(),photo.naturalWidth?photo.naturalWidth/(devicePixelRatio||1):Infinity);
  const nativeScale=()=>photo.naturalWidth/Math.max(1,diameter()*(devicePixelRatio||1));
  const maximum=()=>body==='moon'?4:Math.max(1,nativeScale());
  function paint() {
    if(!dialog.open)return;
    const d=diameter();scale=clamp(scale,1,maximum());
    const horizontal=Math.max(0,(scale*d-stage.clientWidth*.94)/2);
    const vertical=Math.max(0,(scale*d/aspect()-stage.clientHeight*.97)/2);
    x=clamp(x,-horizontal,horizontal);y=clamp(y,-vertical,vertical);
    photo.style.width=d+'px';
    photo.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+scale+')';
    stage.style.cursor=scale>1?'grab':'zoom-in';
    document.getElementById('lunarZoom').value=Number(scale.toFixed(1))+'×';
    plus.disabled=scale>=maximum();minus.disabled=scale<=1;
  }
  function zoom(next,ax=0,ay=0) {
    next=clamp(next,1,maximum());
    x=ax+(x-ax)*next/scale;y=ay+(y-ay)*next/scale;scale=next;paint();
  }
  function point(e){
    const r=stage.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  }
  open.addEventListener('click',()=>{
    body=document.getElementById('atlasBody').value;
    const meta=photos[body];if(!meta)return;
    const en=document.documentElement.lang.startsWith('en'),title=meta[en?1:0];
    document.getElementById('lunarTitle').textContent=title;photo.alt=title;
    const credit=dialog.querySelector('.lunar-foot a');credit.href=meta[3];credit.textContent=meta[2];
    const hint=document.getElementById('lunarHint');
    hint.textContent=en?'Zoom, then drag to explore this observation.':'放大后拖动查看这张观测图。';
    document.getElementById('lunarDetail').textContent=body==='moon'?(en?'Crater detail':'环形山特写'):(en?'Native pixels':'原像素');
    photo.onload=paint;
    photo.src=body==='moon'?'assets/listening-orbit/moon-relief.webp':'assets/listening-orbit/surfaces/observations/'+body+'.webp';
    x=0;y=0;scale=1;dialog.showModal();paint();
  });
  document.getElementById('lunarClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{pointers.clear();open.focus({preventScroll:true});});
  document.getElementById('lunarReset').onclick=()=>zoom(1);
  document.getElementById('lunarDetail').onclick=()=>{
    if(body!=='moon'){zoom(nativeScale());return;}
    scale=3.2;x=.14*diameter()*scale;y=-.26*diameter()*scale;paint();
  };
  plus.onclick=()=>zoom(scale*1.5);minus.onclick=()=>zoom(scale/1.5);
  stage.addEventListener('wheel',e=>{
    e.preventDefault();e.stopPropagation();const p=point(e);
    zoom(scale*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-180,180)*.0028),p.x,p.y);
  },{passive:false});
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,point(e));
  });
  stage.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const old=pointers.get(e.pointerId),p=point(e);
    const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];
    pointers.set(e.pointerId,p);
    if(other){
      const d0=Math.hypot(old.x-other.x,old.y-other.y),d1=Math.hypot(p.x-other.x,p.y-other.y);
      if(d0<2)return;
      const ax=(old.x+other.x)/2,ay=(old.y+other.y)/2,next=clamp(scale*d1/d0,1,maximum());
      x=(p.x+other.x)/2+(x-ax)*next/scale;y=(p.y+other.y)/2+(y-ay)*next/scale;scale=next;
    }else{x+=p.x-old.x;y+=p.y-old.y;}
    paint();
  });
  stage.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
  stage.addEventListener('dblclick',e=>{const p=point(e);zoom(scale>1?1:2.4,p.x,p.y);});
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.target!==stage)return;
    const steps={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]};
    if(steps[e.key]){e.preventDefault();x+=steps[e.key][0];y+=steps[e.key][1];paint();}
    else if(e.key==='+'||e.key==='='){e.preventDefault();zoom(scale*1.5);}
    else if(e.key==='-'){e.preventDefault();zoom(scale/1.5);}
  });
  new ResizeObserver(paint).observe(stage);
})();
