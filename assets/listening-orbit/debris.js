// One focus per encounter. Distances are in body radii; one scene second
// represents 90 physical seconds. GM is in km³/s² and R in km.
window.createTourDebris = function(hero) {
  const bodies = [
    [22032,2440,3], [324859,6052,4], [398600,6371,5], [42828,3390,17],
    [126686534,69911,39], [37931187,58232,32], [5793939,25362,14],
    [6836529,24622,12], [132712440018,695700,12]
  ];
  const tau=2*Math.PI, random=Math.random, between=(lo,hi)=>lo+(hi-lo)*random();
  const systems=[];
  const near=document.createElement('canvas');
  near.className='near-asteroids';near.setAttribute('aria-hidden','true');hero.append(near);
  const front=near.getContext('2d');
  function axes(node,peri,inc){
    const cn=Math.cos(node),sn=Math.sin(node),cw=Math.cos(peri),sw=Math.sin(peri);
    const ci=Math.cos(inc),si=Math.sin(inc);
    return {xx:cn*cw-sn*sw*ci,xy:-cn*sw-sn*cw*ci,yx:sn*cw+cn*sw*ci,
      yy:-sn*sw+cn*cw*ci,zx:sw*si,zy:cw*si};
  }
  // Neighbouring orbital elements produce a loose train that gradually shears.
  // This is an illustrative encounter, not a catalogue of observed fragments.
  const familySizes=[[5],[6],[6],[18,12],[34,28,22,17,13],[28,20,16,12],[18,12,10],[16,12,9],[]];
  function companions(index,tracks,mu,closest){
    familySizes[index].forEach((count,group)=>{
      const leader=tracks[group===0?0:group*4];
      const node=group===0?leader.node:group===1?between(-1.87,-1.58):group===2?between(.91,1.30):between(1.45,2.90);
      const peri=group===0?leader.peri:between(-.14,.14);
      const inc=group===0?leader.inc:between(.65,1.2);
      const q=group===0?leader.a*(1-leader.e):closest+between(.06,.42);
      const ecc=group===0?leader.e:between(.08,.24);
      const phase=group===0?leader.phase:between(-.12,.12);
      for(let j=0;j<count;j++){
        const shard=j%7===0;
        const delta=(random()+random()+random()-1.5);
        const e=clampE(ecc+between(-.013,.013)),a=Math.max(closest+.003,q*(1+between(-.038,.038)))/(1-e);
        tracks.push({a,e,end:Math.PI,flyby:false,rate:Math.sqrt(mu/a**3),
          phase:phase+delta*.39,...axes(node+between(-.045,.045),peri+between(-.05,.05),inc+between(-.060,.060)),
          width:shard?between(.042,.075):.008+.041*random()**1.55,angle:between(-.52,.52),
          opacity:shard?between(.75,.94):between(.41,.85),picture:Math.floor(random()*3)});
      }
    });
    if(index!==4)return;
    // Jupiter's dust is concentrated near the equatorial plane; reduce contrast
    // against the bright disc and keep individual grains below rock size.
    for(let j=0;j<125;j++){
      const a=between(1.68,2.12),e=between(.003,.027);
      tracks.push({a,e,end:Math.PI,flyby:false,phase:between(-Math.PI,Math.PI),rate:Math.sqrt(mu/a**3),
        ...axes(between(-.15,-.12),between(-.08,.08),between(1.34,1.42)),width:between(.003,.010),
        opacity:between(.19,.48),angle:0,picture:j%3});
    }
  }
  function clampE(e){return Math.min(.8,Math.max(.015,e));}
  function populate(index) {
    const [gm,radius,count]=bodies[index],mu=gm*90**2/radius**3;
    const ringed=index===5||index===6;
    const closest=ringed?2.6:index===8?2.8:1.13;
    const tracks=Array.from({length:count},(_,k)=>{
      const lead=k===0;
      const flyby=index===8||k%4===2;
      const e=flyby?between(1.3,2.6):between(.10,.55);
      const q=closest+between(.03,lead?.38:1.65);
      const a=q/Math.abs(1-e);
      const node=lead?between(2.65,3.10):between(0,tau);
      const peri=lead?between(.60,1.03):between(0,tau);
      const inc=lead?between(.86,1.16):Math.acos(between(-.92,.92));
      const limit=flyby?Math.acosh((12/a+1)/e):0;
      const end=flyby?e*Math.sinh(limit)-limit:Math.PI;
      return {a,e,flyby,end,rate:Math.sqrt(mu/a**3),
        phase:lead?between(-.16,.09):between(-end,end),
        node,peri,inc,...axes(node,peri,inc),
        width:lead?between(.13,.20):.018+.103*random()**2.9, angle:between(-.32,.32),
        opacity:lead?.91:between(.46,.86),picture:Math.floor(random()*3)};
    });
    companions(index,tracks,mu,closest);return tracks;
  }
  function draw(ctx,atlas,index,center,r,clock,opacity,width,height,light) {
    if(!atlas.naturalWidth)return;
    const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(near.width!==w||near.height!==h){near.width=w;near.height=h;front.setTransform(dpr,0,0,dpr,0,0);}
    const lightLength=Math.hypot(...light);
    const tracks=systems[index]||(systems[index]=populate(index));
    for(const b of tracks){
      const period=2*b.end;
      const m=((b.phase+clock*b.rate+b.end)%period+period)%period-b.end;
      let u=b.flyby?Math.asinh(m/b.e):m;
      for(let j=0;j<5;j++){
        const f=b.flyby?b.e*Math.sinh(u)-u-m:u-b.e*Math.sin(u)-m;
        const df=b.flyby?b.e*Math.cosh(u)-1:1-b.e*Math.cos(u);
        u-=f/df;
      }
      const px=b.flyby?b.a*(b.e-Math.cosh(u)):b.a*(Math.cos(u)-b.e);
      const py=b.flyby?b.a*Math.sqrt(b.e*b.e-1)*Math.sinh(u):b.a*Math.sqrt(1-b.e*b.e)*Math.sin(u);
      const dist=Math.hypot(px,py),z=b.zx*px+b.zy*py;
      const dx=b.xx*px+b.xy*py,dy=b.yx*px+b.yy*py;
      const along=(dx*light[0]-dy*light[1]+z*light[2])/lightLength;
      const miss=Math.sqrt(Math.max(0,dist*dist-along*along));
      const lit=index===8||along>=0?1:Math.min(1,Math.max(.16,(miss-.95)/.13));
      const alpha=opacity*b.opacity*lit*Math.max(0,Math.min(1,(11-dist)/2));
      if(alpha<.012)continue;
      // Orthographic centers share the planet camera; a modest depth cue
      // changes apparent rock size without warping the projected orbit.
      const size=Math.max(.95,r*b.width)*Math.max(.65,Math.min(1.35,1+z*.07));
      const x=center.x+r*dx-size/2;
      const y=center.y+r*dy-size/2;
      if(x+size<0||y+size<0||x>width||y>height)continue;
      const flip=index===2?1:-1;
      const layer=z<=0?ctx:front;
      layer.save();layer.globalAlpha=alpha;layer.translate(x+size/2,y+size/2);
      layer.rotate(b.angle);layer.scale(flip,1);
      layer.drawImage(atlas,b.picture*256,0,256,256,-size/2,-size/2,size,size);layer.restore();
    }
  }
  return {begin(){front.clearRect(0,0,near.width,near.height);},draw};
};

