// A single globe lives for the lifetime of the open dialog. Texture switches do
// not disturb the selected planet or camera in the portfolio beneath it.
(() => {
  const T=window.THREE, byId=id=>document.getElementById(id);
  const dialog=byId('surfaceViewer'), stage=dialog.querySelector('.atlas-stage');
  const picker=byId('atlasBody'), slider=byId('atlasScale'), status=byId('atlasStatus');
  const hero=document.querySelector('.cosmic-hero');
  const names={moon:'月球',mercury:'水星',venus:'金星',earth:'地球',mars:'火星',jupiter:'木星',saturn:'土星',uranus:'天王星',neptune:'海王星',sun:'太阳'};
  const english=()=>document.documentElement.lang.startsWith('en');
  let key='moon',scale=1,playing=true,last=0,frame=0,dirty=true,version=0,trigger;
  let globe,camera,scene,renderer,image,texture,pixels,software,lastPaint=0;
  let rotation,axisY,forward,spinDelta,drawWidth=0,drawHeight=0,drawDpr=0;
  const fingers=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const survey={
    jupiter:['Hubble / OPAL 2024','3,600 px','https://archive.stsci.edu/hlsp/opal/opal-jupiter-cycle-31'],
    saturn:['Hubble / OPAL 2024','1,800 px','https://archive.stsci.edu/hlsp/opal/opal-saturn-cycle-31'],
    uranus:['Hubble / OPAL 2024','720 px','https://archive.stsci.edu/hlsp/opal/opal-uranus-cycle-32'],
    neptune:['Hubble / OPAL 2023','720 px','https://archive.stsci.edu/hlsp/opal/opal-neptune-cycle-30'],
    sun:['SDO / HMI · 2024.05','11,520 px','https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/'],
    moon:['LROC + LOLA','16,384 px','https://svs.gsfc.nasa.gov/4720/'],
    mercury:['MESSENGER · MDIS + DEM','23,040 px','https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_basemap_enhanced_color_global_mosaic_665m'],
    venus:['Magellan · SAR','18,432 px','https://astrogeology.usgs.gov/search/map/venus_magellan_global_c3_mdir_mosaic_2025m'],
    earth:['NASA Blue Marble','21,600 px','https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/'],
    mars:['Viking + MOLA','23,040 px','https://astrogeology.usgs.gov/search/map/mars_viking_global_color_mosaic_925m']
  };
  const photoLabels={
    moon:['环形山侧光','Side-lit craters'],jupiter:['朱诺号 · 云涡','Juno · cloud swirls'],
    saturn:['卡西尼号 · 风眼','Cassini · storm eye'],uranus:['凯克 · 红外云带','Keck · infrared bands'],
    neptune:['旅行者 2 号 · 云影','Voyager 2 · cloud shadows'],sun:['SDO · 太阳黑子','SDO · sunspots']
  };
  const appearance={
    venus:{width:4096,observation:['看雷达地表','Radar surface']},
    earth:{width:21600,observation:['看无云地表','Cloud-free surface']},
    uranus:{width:2048,observation:['看哈勃云图','Hubble cloud map']},
    neptune:{width:2048,observation:['看哈勃云图','Hubble cloud map']}
  };
  let exterior=false;
  const atlasRoot='assets/listening-orbit/surfaces/';
  function sourceNote(){
    const info=survey[key],link=byId('atlasSource'),en=english();
    const layer=byId('atlasLayer');layer.hidden=!appearance[key];
    if(appearance[key]){
      layer.textContent=exterior?appearance[key].observation[en?1:0]:(en?'Planet appearance':'看行星外观');
    }
    const earthClouds=exterior&&key==='earth';
    link.href=exterior&&!earthClouds?'https://www.solarsystemscope.com/textures/':info[2];
    link.textContent=earthClouds?'NASA Blue Marble':exterior?'Solar System Scope':info[0]+' · '+info[1];
    const note=byId('atlasCoverage'),opal=info[0].startsWith('Hubble');
    let label='';
    if(earthClouds)label=en?'Cloud composite':'云层合成';
    else if(exterior)label=en?'Appearance model':'外观示意';
    else if(opal)label=en?'Filter composite · zonal fill in gaps':'多滤镜合成 · 缺测区为纬带底色';
    else if(key==='sun')label=en?'Six dates · polar gaps':'六期合成，极区缺测';
    else if(key==='venus')label=en?'Radar · gaps use local mean brightness':'雷达地表 · 缺测区以邻域亮度示意';
    else if(key==='earth')label=en?'Cloud-free surface':'无云地表';
    note.textContent=label?' · '+label:'';
    byId('atlasLicense').hidden=!(exterior||opal);
    byId('atlasCloudCredit').hidden=!earthClouds;
    const photo=byId('surfaceLro');photo.hidden=!photoLabels[key];
    if(photoLabels[key])photo.textContent=photoLabels[key][english()?1:0];
  }
  const detail=createSurfaceDetail(T,stage,()=>{dirty=true;});
  // Keep an explicit user pause or resume across automatic focus changes.
  let autoHeld=false,spinOverride=false;
  function language(){
    sourceNote();
    for(const option of picker.options)option.textContent=english()?option.value[0].toUpperCase()+option.value.slice(1):names[option.value];
    byId('atlasSpin').textContent=english()?(playing?'Pause rotation':'Rotate'):(playing?'暂停自转':'继续自转');
    byId('atlasSpin').setAttribute('aria-pressed',String(playing));
  }
  for(const value of Object.keys(names))picker.add(new Option(names[value],value));
  document.addEventListener('portfolio-language-change',language);language();
  const orbitKeys=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','sun'];
  let ringPass,orbitBack,rockAtlas,orbitClock=0,orbitPainted=false;
  function paintOrbits(){
    const index=orbitKeys.indexOf(key);
    const alpha=Math.min(1,Math.max(0,(1.55-scale)/.4));
    if((index<0||!alpha)&&!orbitPainted)return;
    ringPass.begin();
    const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    const back=orbitBack.canvas;
    if(back.width!==Math.round(w*dpr)||back.height!==Math.round(h*dpr)){
      back.width=Math.round(w*dpr);back.height=Math.round(h*dpr);orbitBack.setTransform(dpr,0,0,dpr,0,0);
    }
    orbitBack.clearRect(0,0,w,h);
    orbitPainted=index>=0&&alpha>0;
    if(orbitPainted)ringPass.draw(orbitBack,rockAtlas,index,{x:w/2,y:h/2},radius(),orbitClock,alpha,w,h,[-.50,.53,.68]);
  }
  function setup(){
    if(rotation)return;
    rotation=new T.Quaternion();spinDelta=new T.Quaternion();axisY=new T.Vector3(0,1,0);forward=new T.Vector3(0,0,1);
    let canvas=stage.querySelector('canvas');
    try{
      renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
      renderer.outputEncoding=T.sRGBEncoding;
      renderer.setClearColor(0x030509,0);scene=new T.Scene();
      camera=new T.OrthographicCamera(-1,1,1,-1,.01,10);camera.position.z=4;
      globe=new T.Mesh(new T.SphereGeometry(1,192,96),new T.MeshLambertMaterial());scene.add(globe);
      globe.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <encodings_fragment>',`
          #ifndef USE_EMISSIVEMAP
            float peak=max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b);
            if(peak>.70){
              float mapped=.70+.26*(1.-exp(-((peak-.70)/.26)));
              gl_FragColor.rgb*=mapped/peak;
            }
          #endif
          #include <encodings_fragment>
        `);
      };
      scene.add(new T.AmbientLight(0xffffff,.57));
      const light=new T.DirectionalLight(0xfff8ed,.69);light.position.set(-3,3.5,4);scene.add(light);
    }catch{
      renderer=null;
      const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);software=fresh.getContext('2d');
    }
    const background=document.createElement('canvas');background.className='atlas-orbit-back';background.setAttribute('aria-hidden','true');
    stage.append(background);orbitBack=background.getContext('2d');
    ringPass=window.createTourDebris(stage);rockAtlas=new Image();rockAtlas.onload=()=>{dirty=true;};
    rockAtlas.src='assets/listening-orbit/asteroid-portraits.webp';
  }
  const radius=()=>Math.max(1,.46*Math.min(stage.clientWidth,stage.clientHeight)*scale);
  function resize(){
    if(!dialog.open||!rotation)return;
    const w=stage.clientWidth,h=stage.clientHeight,r=radius();
    if(renderer){
      const dpr=Math.min(devicePixelRatio||1,scale>=1.7&&!playing?3:2,Math.sqrt(5500000/Math.max(1,w*h)));
      if(w!==drawWidth||h!==drawHeight||dpr!==drawDpr){
        renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);drawWidth=w;drawHeight=h;drawDpr=dpr;
      }
      camera.left=-w/(2*r);camera.right=-camera.left;
      camera.top=h/(2*r);camera.bottom=-camera.top;camera.updateProjectionMatrix();
    }else{
      const ratio=scale>=1.7&&!playing?Math.min(devicePixelRatio||1,2.5,Math.sqrt(3600000/(w*h))):Math.min(1,680/Math.max(w,h));
      const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
      if(software.canvas.width!==width||software.canvas.height!==height){
        software.canvas.width=width;software.canvas.height=height;
      }
    }
    dirty=true;
  }
  function softwareFrame(){
    if(!pixels)return;
    const {width:w,height:h}=software.canvas,r=radius()*w/stage.clientWidth;
    const out=software.createImageData(w,h),dst=out.data,src=pixels.data;
    const basis=new T.Matrix4().makeRotationFromQuaternion(rotation.clone().invert()).elements;
    for(let j=0;j<h;j++){
      const ny=(h/2-j-.5)/r;
      for(let i=0;i<w;i++){
        const nx=(i+.5-w/2)/r,z2=1-nx*nx-ny*ny;if(z2<0)continue;
        const nz=Math.sqrt(z2),x=basis[0]*nx+basis[4]*ny+basis[8]*nz;
        const y=basis[1]*nx+basis[5]*ny+basis[9]*nz,z=basis[2]*nx+basis[6]*ny+basis[10]*nz;
        const u=(Math.atan2(z,-x)/(2*Math.PI)+1)%1;
        const v=Math.acos(clamp(y,-1,1))/Math.PI;
        const tile=detail.softwareTile(u,v);
        const data=tile?tile.data:src;
        const width=tile?tile.cell:pixels.width,height=tile?tile.cell:pixels.height;
        const uLocal=tile?u*tile.cols%1:u,vLocal=tile?Math.min(v*tile.rows,tile.rows-1e-8)%1:v;
        const tx=clamp(uLocal*width-.5,0,width-1),ty=clamp(vLocal*height-.5,0,height-1);
        const x0=Math.floor(tx),y0=Math.floor(ty),p=4*(x0+y0*width),k=4*(i+j*w);
        const light=key==='sun'?1:.48+.52*Math.max(0,-.50*nx+.53*ny+.68*nz);
        if(!playing){
          const right=x0+1<width?4:0,down=y0+1<height?4*width:0,fx=tx-x0,fy=ty-y0;
          for(let ch=0;ch<3;ch++){
            const a=p+ch,b=a+down;
            dst[k+ch]=light*((data[a]*(1-fx)+data[a+right]*fx)*(1-fy)+(data[b]*(1-fx)+data[b+right]*fx)*fy);
          }
        }else{
          dst[k]=data[p]*light;dst[k+1]=data[p+1]*light;dst[k+2]=data[p+2]*light;
        }
        dst[k+3]=255;
      }
    }
    software.putImageData(out,0,0);
  }
  const spinStep=new Map([['venus',-1],['uranus',-1]]);
  function tick(t){
    frame=0;if(!dialog.open)return;
    const dt=last?Math.min(.075,(t-last)/1000):0;last=t;
    if(!document.hidden && !byId('lunarViewer').open && image){
      if(playing&&!fingers.size){orbitClock+=dt;rotation.multiply(spinDelta.setFromAxisAngle(axisY,dt*.094*(spinStep.get(key)||1)/scale));dirty=true;}
      detail.update(exterior?(key==='earth'?'earth-clouds':null):key,scale,t,rotation,radius(),stage.clientWidth,stage.clientHeight,globe,renderer);
      if(dirty&&(renderer||t-lastPaint>48)){
        paintOrbits();
        if(renderer){globe.quaternion.copy(rotation);renderer.render(scene,camera);}else softwareFrame();
        dirty=false;lastPaint=t;
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function setScale(n){
    scale=clamp(n,1,8);slider.value=scale;
    if(scale>=1.7 && playing && !spinOverride){playing=false;autoHeld=true;language();}
    if(scale<1.5){if(autoHeld){playing=true;autoHeld=false;language();}spinOverride=false;}
    byId('atlasValue').value=Number(scale.toFixed(2))+'×';
    byId('atlasPlus').disabled=scale>=8;byId('atlasMinus').disabled=scale<=1;resize();
  }
  function reset(){
    rotation.setFromAxisAngle(axisY,key==='earth'?-3.32:key==='moon'?-Math.PI/2:Math.PI/2);
    if(key==='earth')rotation.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.34));
    setScale(1);dirty=true;
  }
  async function select(keyValue,keepView=false){
    if(!keepView)exterior=!!appearance[keyValue];
    detail.clear();ringPass.begin();orbitBack.clearRect(0,0,orbitBack.canvas.width,orbitBack.canvas.height);orbitPainted=false;key=keyValue;picker.value=key;const id=++version;
    sourceNote();
    stage.dataset.ready='false';image=null;stage.querySelector('canvas').style.visibility='hidden';
    status.textContent=english()?'Loading surface…':'正在载入球面地图…';
    if(!keepView)reset();
    const im=new Image();im.src=atlasRoot+(exterior?'appearance/':'')+key+'.webp';
    try{
      await im.decode();if(id!==version||!dialog.open)return;
      if(renderer){
        const next=new T.Texture(im);next.encoding=T.sRGBEncoding;next.needsUpdate=true;
        next.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());// Non-power-of-two survey widths retain their original samples on WebGL 1.
        if(!T.MathUtils.isPowerOfTwo(im.width)||!T.MathUtils.isPowerOfTwo(im.height)){
          next.generateMipmaps=false;next.minFilter=T.LinearFilter;
        }else next.wrapS=T.RepeatWrapping;
        const solar=key==='sun';
        globe.material.color.setHex(solar?0x000000:0xffffff);
        globe.material.emissive.setHex(solar?0xffffff:0x000000);
        globe.material.emissiveMap=solar?next:null;
        globe.material.map=next;globe.material.needsUpdate=true;texture?.dispose();texture=next;
      }else{
        const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
        const ctx=c.getContext('2d');ctx.drawImage(im,0,0);pixels=ctx.getImageData(0,0,c.width,c.height);
      }
      if(exterior&&key!=='earth')stage.dataset.detail='ready';
      image=im;dirty=true;status.textContent='';stage.dataset.ready='true';stage.querySelector('canvas').style.visibility='';
    }catch{if(id===version)status.textContent=english()?'Could not load surface. Select a body to retry.':'球面地图未载入，可切换天体重试。';}
  }
  function open(body,el){
    trigger=el;fingers.clear();autoHeld=false;spinOverride=false;dialog.showModal();setup();
    playing=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!window.__noMotion;
    language();select(body);last=0;if(!frame)frame=requestAnimationFrame(tick);
  }
  for(const id of ['earthMoon','lunarOpen'])byId(id).onclick=e=>open('moon',e.currentTarget);
  byId('surfaceOpen').onclick=e=>{
    const body=hero.hasAttribute('data-map-active')?hero.dataset.selectedPlanet:hero.dataset.flightPlanet||hero.dataset.selectedPlanet;
    open(body?.toLowerCase() in names?body.toLowerCase():'earth',e.currentTarget);
  };
  byId('atlasClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if(dialog.open)return; // A queued close may belong to the previous visit.
    ++version;detail.clear();cancelAnimationFrame(frame);frame=0;fingers.clear();image=null;pixels=null;
    if(globe){globe.material.map=null;globe.material.emissiveMap=null;}texture?.dispose();texture=null;trigger?.focus({preventScroll:true});
  });
  picker.onchange=()=>select(picker.value);
  byId('atlasLayer').onclick=()=>{exterior=!exterior;select(key,true);};
  byId('atlasSpin').onclick=()=>{playing=!playing;autoHeld=false;spinOverride=playing&&scale>=1.5;language();resize();};
  byId('atlasReset').onclick=reset;
  byId('atlasNative').onclick=()=>{
    if(!image)return;
    const width=exterior?appearance[key].width:Number(survey[key][1].replace(/[^0-9]/g,''));
    const dpr=renderer?Math.min(devicePixelRatio||1,3,Math.sqrt(5500000/(stage.clientWidth*stage.clientHeight))):Math.min(devicePixelRatio||1,2.5,Math.sqrt(3600000/(stage.clientWidth*stage.clientHeight)));
    setScale(width/(2*Math.PI*(radius()/scale)*dpr));
  };
  byId('atlasPlus').onclick=()=>setScale(scale*1.5);
  byId('atlasMinus').onclick=()=>setScale(scale/1.5);
  slider.oninput=()=>setScale(Number(slider.value));
  function point(e){
    const r=stage.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  }
  function normal(p){
    const r=radius(),x=p.x/r,y=-p.y/r;
    return new T.Vector3(x,y,Math.sqrt(Math.max(0,1-x*x-y*y))).normalize();
  }
  function turn(from,to){
    rotation.premultiply(new T.Quaternion().setFromUnitVectors(from,to)).normalize();dirty=true;
  }
  function anchoredZoom(target,p){
    const old=normal(p);setScale(target);turn(old,normal(p));
  }
  stage.onwheel=e=>{
    e.preventDefault();e.stopPropagation();
    anchoredZoom(scale*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-220,220)*.0028),point(e));
  };
  stage.onpointerdown=e=>{
    if(e.button!==0)return;stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);
    const p=point(e);fingers.set(e.pointerId,{p,start:p,drag:false});
    if(fingers.size>1)for(const f of fingers.values())f.drag=true;
  };
  stage.onpointermove=e=>{
    const f=fingers.get(e.pointerId);if(!f)return;
    const p=point(e),other=[...fingers.entries()].find(([id])=>id!==e.pointerId)?.[1].p;
    if(other){
      const d=Math.hypot(f.p.x-other.x,f.p.y-other.y),d2=Math.hypot(p.x-other.x,p.y-other.y);
      if(d>2){const prev=normal({x:(f.p.x+other.x)/2,y:(f.p.y+other.y)/2});
        setScale(scale*d2/d);turn(prev,normal({x:(p.x+other.x)/2,y:(p.y+other.y)/2}));}
    }else{
      f.drag||=Math.hypot(p.x-f.start.x,p.y-f.start.y)>3;turn(normal(f.p),normal(p));
    }
    f.p=p;
  };
  stage.onpointerup=e=>{
    const f=fingers.get(e.pointerId);if(!f)return;
    if(!f.drag&&Math.hypot(f.p.x,f.p.y)<=radius())turn(normal(f.p),forward);
    fingers.delete(e.pointerId);
  };
  stage.onlostpointercapture=stage.onpointercancel=e=>fingers.delete(e.pointerId);
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();if(e.target!==stage)return;
    const step=radius()*.15/scale;
    const arrows={ArrowLeft:{x:step,y:0},ArrowRight:{x:-step,y:0},ArrowUp:{x:0,y:step},ArrowDown:{x:0,y:-step}};
    if(arrows[e.key]){e.preventDefault();turn(forward,normal(arrows[e.key]));}
    else if(e.key==='+'||e.key==='='){e.preventDefault();setScale(scale*1.25);}
    else if(e.key==='-'){e.preventDefault();setScale(scale/1.25);}
  });
  new ResizeObserver(resize).observe(stage);
})();


