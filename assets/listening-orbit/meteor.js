// A small optical profile baked once per colour. Screen-space motion stays
// linear; exposure and the length of the residual trail evolve separately.
window.paintSkyMeteor = (() => {
  const textures = new Map();
  function texture(warm) {
    if (textures.has(warm)) return textures.get(warm);
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 40;
    const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(256,40);
    for(let y=0;y<40;y++) for(let x=0;x<256;x++){
      const back=(244-x)/236, h=y-19.5, wake=Math.max(0,back);
      const shoulder=Math.max(0,1-wake);
      const core=back>=0?Math.exp(-4.2*wake-h*h/(1.1+1.3*wake))*shoulder:0;
      const vapour=back>=0?.24*Math.exp(-1.6*wake-h*h/(8+34*wake))*shoulder**1.7:0;
      const head=.86*Math.exp(-((x-244)**2/7+h*h/2.5));
      const amount=Math.min(1,core+vapour+head);
      const hot=Math.min(1,(head+.65*core)/(amount+.003));
      const cold=warm?[184,136,101]:[125,157,178];
      const lit=warm?[255,237,211]:[246,244,229];
      const i=4*(y*256+x);
      for(let c=0;c<3;c++)pixels.data[i+c]=cold[c]+(lit[c]-cold[c])*hot;
      pixels.data[i+3]=255*amount;
    }
    ctx.putImageData(pixels,0,0);textures.set(warm,canvas);return canvas;
  }
  return (ctx,x,y,vx,vy,length,thickness,progress,warm=false)=>{
    const p=Math.max(0,Math.min(1,progress));
    const envelope=Math.sin(Math.PI*p)**.82;
    if(envelope<.012)return;
    const span=length*(.26+.74*Math.min(1,p*4.8))*(1-.18*p);
    const height=thickness*10.5;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(vy,vx));
    ctx.globalCompositeOperation='screen';ctx.globalAlpha*=.92*envelope;
    ctx.drawImage(texture(warm),-span*(244/256),-height*.5,span,height);
    ctx.restore();
  };
})();
