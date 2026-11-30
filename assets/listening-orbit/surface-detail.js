/* High magnification uses native-resolution geographic tiles over the same globe.
   Geometry uses the overview's meridians and parallels so the view never shifts. */
window.createSurfaceDetail = function(T,stage,invalidate){
  const sizes={moon:1024,mercury:1440,venus:1152,earth:1350,'earth-clouds':1350,mars:1440,sun:720};
  let cols=16,rows=8,level='survey';
  const records=new Map(),failed=new Map(),direction=new T.Vector3(),inverse=new T.Quaternion();
  let sequence=0,active='',wanted=new Set(),group=null,pending=0,stamp=0,lastCheck=-Infinity;
  function dispose(rec){
    if(rec.mesh){group?.remove(rec.mesh);rec.mesh.geometry.dispose();rec.mesh.material.dispose();rec.tex.dispose();}
  }
  function clear(){
    sequence++;for(const rec of records.values())dispose(rec);
    records.clear();failed.clear();wanted.clear();group?.removeFromParent();group=null;
    pending=0;active='';lastCheck=-Infinity;stage.dataset.detail='overview';
  }
  function updateStatus(){
    stage.dataset.detail=wanted.size&&[...wanted].every(id=>records.get(id)?.loading===false)?'ready':'loading';
  }
  function load(id,globe,renderer){
    const rec={loading:true,stamp};records.set(id,rec);
    const cell=level==='survey'?sizes[active]:1024,task=sequence,im=new Image(),col=id%cols,row=Math.floor(id/cols);
    pending++;im.src='assets/listening-orbit/surfaces/'+level+'/'+active+'/'+col+'-'+row+'.webp';
    im.decode().then(()=>{
      if(task!==sequence)return;
      if(renderer){
        const geometry=new T.SphereGeometry(1,192/cols,96/rows,col*2*Math.PI/cols,2*Math.PI/cols,row*Math.PI/rows,Math.PI/rows);
        const tex=new T.Texture(im);tex.encoding=T.sRGBEncoding;tex.needsUpdate=true;
        tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
        const mat=globe.material.clone();mat.onBeforeCompile=globe.material.onBeforeCompile;mat.map=tex;if(mat.emissiveMap)mat.emissiveMap=tex;
        mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1;
        rec.tex=tex;rec.mesh=new T.Mesh(geometry,mat);rec.mesh.renderOrder=1;group.add(rec.mesh);
      }else{
        const c=document.createElement('canvas');c.width=c.height=cell;
        const ctx=c.getContext('2d');ctx.drawImage(im,0,0);rec.data=ctx.getImageData(0,0,cell,cell).data;rec.cell=cell;rec.cols=cols;rec.rows=rows;
      }
      rec.loading=false;
    }).catch(()=>{if(task===sequence){records.delete(id);failed.set(id,performance.now());}})
    .finally(()=>{if(task===sequence){pending--;lastCheck=-Infinity;invalidate();}});
  }
  function update(key,scale,time,rot,r,w,h,globe,renderer){
    if(scale<1.7||!sizes[key]){if(active)clear();return;}
    const desired=scale<3.25?'survey-mid':'survey';
    if(active!==key||level!==desired){
      clear();active=key;level=desired;
      cols=level==='survey'?16:8;rows=cols/2;
      if(renderer){group=new T.Group();globe.add(group);}
    }
    if(time-lastCheck<100)return;lastCheck=time;stamp++;wanted=new Set();
    inverse.copy(rot).invert();
    function sample(x,y){
      const nx=x/r,ny=-y/r,zz=1-nx*nx-ny*ny;if(zz<0)return;
      direction.set(nx,ny,Math.sqrt(zz)).applyQuaternion(inverse);
      const u=(Math.atan2(direction.z,-direction.x)/(2*Math.PI)+1)%1;
      const v=Math.acos(Math.max(-1,Math.min(1,direction.y)))/Math.PI;
      wanted.add(Math.min(rows-1,Math.floor(v*rows))*cols+Math.floor(u*cols));
    }
    sample(0,0);
    for(let j=0;j<=12;j++)for(let i=0;i<=16;i++)sample(w*(i/16-.5),h*(j/12-.5));
    for(const id of wanted){
      const rec=records.get(id);
      if(rec){rec.stamp=stamp;continue;}
      if(pending<3&&(!failed.has(id)||time-failed.get(id)>10000))load(id,globe,renderer);
    }
    if(records.size>16){
      for(const [id,rec] of [...records].sort((a,b)=>a[1].stamp-b[1].stamp)){
        if(records.size<=16)break;
        if(!rec.loading&&!wanted.has(id)){dispose(rec);records.delete(id);}
      }
    }
    updateStatus();
  }
  function softwareTile(u,v){
    const record=records.get(Math.min(rows-1,Math.floor(v*rows))*cols+Math.floor(u*cols));
    return record?.data?record:null;
  }
  return {update,clear,softwareTile};
};
