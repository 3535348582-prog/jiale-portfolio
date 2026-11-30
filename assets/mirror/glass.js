/* Local coordinates are measured in cover widths. */
window.FeintMirror = (() => {
  const covers = [
  {
    "id": "012",
    "title": "Solace",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "001",
    "title": "One Last Time EP",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "004",
    "title": "Fall Away EP",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "008",
    "title": "Mirror Signal",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "015",
    "title": "She's A Killer Part 2",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "018",
    "title": "Fading Wind",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "021",
    "title": "Lost & Found",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "024",
    "title": "Last Summer (Feint Remix)",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "027",
    "title": "Treading Water",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "030",
    "title": "Hope I Did Okay",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "033",
    "title": "Bloom",
    "exit": [
      1,
      0.5
    ]
  },
  {
    "id": "036",
    "title": "Use That Love",
    "exit": [
      1,
      0.5
    ]
  }
];
  const silhouette = [
    [-.61,-.38],[-.51,-.60],[.29,-.66],[.56,-.54],
    [.65,.18],[.54,.57],[-.38,.63],[-.57,.53]
  ];
  const stress = [.62,.37];
  const perimeter = [[0,0],[.31,0],[.73,0],[1,0],[1,.29],[1,.69],[1,1],[.71,1],[.32,1],[0,1],[0,.63],[0,.26]];
  const fracture = perimeter.map(([x,y],i)=>{
    const [sx,sy]=stress, dx=x-sx,dy=y-sy;
    return [stress,[sx+dx*.31+dy*.035*Math.sin(i),sy+dy*.31-dx*.035*Math.sin(i)],
      [sx+dx*.64-dy*.025*Math.cos(i),sy+dy*.64+dx*.025*Math.cos(i)],[x,y]];
  });
  const clip = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease = x=>{x=clip(x);return x*x*(3-2*x);};
  const mix = (a,b,t)=>a+(b-a)*t;
  // The perimeter is cut out of the artwork itself. The tip below the
  // astronaut's boot and the nick in the right edge survive the close pass.
  const solaceCut = [
    [-.49,-.38],[-.33,-.44],[.44,-.50],[.414,-.25],[.474,-.188],
    [.356,.035],[.326,.055],[.334,.086],[.174,.390],[-.018,.495],
    [-.214,.259],[-.340,-.014]
  ];
  // The second sleeve has a broad crown for the title, a point off to the
  // right and a long diagonal under the riders. UVs stay attached to the cut.
  const oneLastTimeCut = [
    [-.499,.165],[-.318,-.279],[-.290,-.265],[-.172,-.468],
    [.190,-.476],[.242,-.416],[.500,-.174],[.362,-.080],
    [.374,-.042],[.106,.144],[-.294,.453],[-.358,.378],[-.339,.272]
  ];
  function solacePose(t,w,h){
    const arrival=ease((t-.055)/.40), reveal=ease((t-.185)/.255);
    const reading=clip((t-.435)/.29);
    const tip=ease((t-.725)/.112), flip=ease((t-.837)/.093);
    const fly=Math.pow(clip((t-.917)/.083),1.52);
    const side=Math.min(w,h)*(w<680?.84:.635);
    const size=side*(.49+.51*arrival+.13*tip+.036*flip);
    return {
      x:w*(.195+.301*arrival+.012*reading+.079*tip+.151*flip+.46*fly),
      y:h*(.355+.129*arrival-.010*reading-.016*tip-.031*fly),
      width:size,height:size,depth:-1.43*(1-arrival)+.018*reading+.19*tip+.09*flip,
      rx:mix(.025,-.115,arrival)+.097*reading+.018*flip,
      ry:mix(1.573,.145,reveal)-.228*reading-.64*tip-.849*flip-.014*fly,
      rz:mix(-.78,-.077,arrival)+.094*reading-.087*tip+.036*flip,
      alpha:ease((t-.016)/.065),glint:.25+.18*arrival+.17*reading+.25*tip,
      cutLight:.060+.32*reading+.027*tip,edgeFlash:ease((flip-.48)/.49),
      reveal:ease((t-.204)/.22)
    };
  }
  // Both shots use the same clock. Negative time is the handoff visible
  // behind Solace. The second piece pitches up before travelling to center.
  function secondPose(t,w,h){
    const travel=ease((t+.32)/.60), unfold=ease((t+.183)/.265);
    const settle=ease((t-.105)/.215), reading=clip((t-.32)/.38);
    const out=Math.pow(clip((t-.70)/.20),2.55);
    const size=Math.min(w,h)*(w<680?.84:.64)*(.54+.46*travel);
    return {
      x:w*(.170+.285*travel+.045*settle-.006*reading-1.32*out),
      y:h*(.58-.079*travel-.014*settle-.004*reading-.42*out),
      width:size,height:size,depth:-.93*(1-travel)+.014*reading+.47*out,
      rx:1.556-1.21*unfold-.43*settle+.062*reading+.56*out,
      ry:-.48+.30*unfold+.30*settle-.088*reading-.92*out,
      rz:-.56+.41*travel+.215*settle-.031*reading-.20*out,
      alpha:ease((t+.32)/.082)*(1-ease((t-.875)/.025)),
      glint:.69-.26*unfold+.16*reading,cutLight:.77-.30*travel-.10*reading,
      edgeFlash:0,reveal:ease((t+.18)/.135)
    };
  }
  function albumPose(index,t,w,h){
    const item=covers[index],side=Math.min(w,h)*(w<680?.72:.51);
    const a=ease(t/.35), hold=clip((t-.35)/.35), out=Math.pow(clip((t-.70)/.20),2.55);
    const incoming=(1-a);
    return {x:w*(.5+item.entry[0]*.59*incoming+item.exit[0]*1.32*out)+side*.013*(hold-.5),
      y:h*(.48+item.entry[1]*.60*incoming+item.exit[1]*1.2*out)-side*.009*hold,
      width:side*mix(.51,1,a),height:side*mix(.51,1,a),depth:-1.6*incoming+.48*out,
      rx:(index%2?-.88:.47)*incoming+(hold-.5)*.027+.54*out,
      ry:item.yaw*incoming-.024+.036*hold+item.exit[0]*1.02*out,
      rz:(index%2?.6:-.44)*incoming+(hold-.5)*.024+item.exit[1]*.32*out,
      alpha:ease(t/.075)*(1-ease((t-.875)/.025)),glint:.14+.46*incoming+.30*out};
  }
  function makeGPU(gl,hero){
    const vertex=`
      attribute vec2 aPoint;
      attribute float aRelief, aFacet, aAlong;
      uniform vec2 resolution, center, extent;
      uniform vec3 angles;
      uniform float depth;
      varying vec2 local;
      varying float facet, along;
      void main(){
        local=aPoint; facet=aFacet; along=aAlong;
        vec3 q=vec3(aPoint*extent,aRelief*min(extent.x,extent.y));
        vec3 c=cos(angles),s=sin(angles);
        q.yz=mat2(c.x,s.x,-s.x,c.x)*q.yz;
        q.xz=mat2(c.y,-s.y,s.y,c.y)*q.xz;
        q.xy=mat2(c.z,s.z,-s.z,c.z)*q.xy;
        float lens=min(resolution.x,resolution.y)*1.48;
        float z=max(.19,1.-depth-q.z/lens);
        vec2 p=(center/resolution*2.-1.)*z+q.xy/resolution*2.;
        gl_Position=vec4(p.x,-p.y,0.,z);
      }`;
    const fragment=`
      precision mediump float;
      varying vec2 local;
      varying float facet, along;
      uniform sampler2D cover;
      uniform vec2 uvOffset;
      uniform float mode,opacity,glint,variant,cutLight,edgeFlash;
      void main(){
        vec2 uv=local+vec2(.5)+uvOffset;
        vec3 rgb;
        float a=opacity;
        if(mode>4.5){
          float lobe=exp(-abs(local.y+.08)*3.4);
          rgb=mix(vec3(.57,.73,.82),vec3(1.),lobe);
          a*=mix(1.,.20+.80*lobe,edgeFlash);
        }else if(mode>3.5){
          float light=.5+.5*cos(facet-glint*3.1);
          float chip=.65+.35*sin(dot(local,vec2(61.,97.))+facet*3.);
          vec2 refractUV=.012*vec2(cos(facet),sin(facet));
          vec3 tint=texture2D(cover,clamp(uv+refractUV,0.,1.)).rgb;
          float distanceOnCut=abs(fract(along-cutLight+.5)-.5);
          float sideLight=.90*exp(-distanceOnCut*29.)+.28*exp(-distanceOnCut*8.);
          rgb=tint*.42+mix(vec3(.045,.085,.10),vec3(.59,.73,.79),light*light*chip)
            +vec3(.78,.88,.95)*sideLight;
          float edgeLobe=.45+.55*exp(-abs(local.y+.15)*4.7);
          rgb=mix(rgb,rgb*.39+edgeLobe*vec3(.32,.48,.56)+sideLight*.30,edgeFlash);
        }else if(mode>2.5){
          vec3 image=texture2D(cover,clamp(uv,0.,1.)).rgb;
          float band=abs(dot(uv,vec2(.70,.39))-glint);
          float reflection=.072*exp(-band*11.)+.087*exp(-band*66.);
          rgb=image+vec3(.74,.88,.98)*reflection*(1.-.45*image);
        }else if(mode>.5&&mode<1.5){
          rgb=vec3(.66,.83,.91);a*=.88;
        }else if(mode>1.5){
          rgb=texture2D(cover,clamp(uv,0.,1.)).rgb;
        }else if(min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))>=0.){
          rgb=texture2D(cover,uv).rgb;
          float shine=exp(-abs(uv.x*.62+uv.y*.36-glint)*31.);
          rgb+=vec3(.060,.078,.082)*shine;
        }else{
          float streak=.5+.5*sin(local.x*10.+local.y*7.+variant);
          rgb=mix(vec3(.025,.046,.061),vec3(.30,.43,.48),pow(streak,5.)*.79);a*=.83;
        }
        gl_FragColor=vec4(rgb,a);
      }`;
    function shader(type,source){
      const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;
    }
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
    gl.bindAttribLocation(program,0,'aPoint');gl.bindAttribLocation(program,1,'aRelief');gl.bindAttribLocation(program,2,'aFacet');gl.bindAttribLocation(program,3,'aAlong');gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const buf=gl.createBuffer(),U={};
    for(const n of ['resolution','center','extent','angles','depth','cover','uvOffset','mode','opacity','glint','variant','cutLight','edgeFlash'])U[n]=gl.getUniformLocation(program,n);
    const textures=new Map();
    function texture(file){
      if(textures.has(file))return textures.get(file);
      const info={handle:gl.createTexture(),ready:false};textures.set(file,info);
      const img=new Image();img.onload=()=>{
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,info.handle);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        info.ready=true;hero.dispatchEvent(new Event('flight-update'));
      };img.src=file;return info;
    }
    function setMaterial(pose,file,mode,uv=[0,0],variant=0){
      if(pose.alpha<.002)return;
      const tex=texture(file);if(!tex.ready)return;
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.handle);
      gl.uniform2f(U.center,pose.x,pose.y);gl.uniform2f(U.extent,pose.width,pose.height);
      gl.uniform3f(U.angles,pose.rx||0,pose.ry||0,pose.rz||0);gl.uniform1f(U.depth,pose.depth||0);
      gl.uniform1f(U.mode,mode);gl.uniform1f(U.glint,pose.glint||0);gl.uniform1f(U.variant,variant);
      if(mode>=3){gl.uniform1f(U.cutLight,pose.cutLight);gl.uniform1f(U.edgeFlash,pose.edgeFlash);}
      gl.uniform1f(U.opacity,pose.alpha);gl.uniform2f(U.uvOffset,...uv);
      return true;
    }
    function mesh(points,pose,file,mode,uv=[0,0],line=false,variant=0){
      if(!setMaterial(pose,file,mode,uv,variant))return;
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points.flat()),gl.DYNAMIC_DRAW);
      gl.drawArrays(line?gl.LINE_LOOP:gl.TRIANGLE_FAN,0,points.length);
    }
    const picture='assets/listening-orbit/feint-cover-flight.webp', last='assets/mirror/feint-film-cover.jpg';
    function outline(i){
      return silhouette.map(([x,y],j)=>[x*(1+.045*Math.sin(i*2.4+j)),y*(1+.047*Math.cos(i+j*1.2))]);
    }
    // A thin extruded cut: each side has its own reflected light. The face
    // and its narrow chipped bevel both sample the original cover coordinates.
    const cutBuffer=gl.createBuffer(),vertices=[];
    function buildGlass(points,leadEdge,tipEdge){
      const distance=[0];
      points.forEach(([x,y],i)=>{
        const next=points[(i+1)%points.length];
        distance.push(distance[i]+Math.hypot(next[0]-x,next[1]-y));
      });
      const along=distance.map(length=>length/distance[points.length]);
      function vertex(i,z,facet,inset=1){
        const [x,y]=points[i%points.length];
        vertices.push(x*inset,y*inset,z,facet,along[i]);
      }
      function band(bevel){
        const start=vertices.length/5;
        const z=bevel?.004:.0005,top=bevel?.007:.004,inset=bevel?.985:1;
        points.forEach((a,i)=>{
          const j=i+1,b=points[j%points.length],normal=Math.atan2(a[0]-b[0],b[1]-a[1]);
          vertex(i,z,normal);vertex(j,z,normal);vertex(j,top,normal,inset);
          vertex(i,z,normal);vertex(j,top,normal,inset);vertex(i,top,normal,inset);
        });
        return {start,count:vertices.length/5-start};
      }
      function edge(indices){
        const start=vertices.length/5;
        for(const i of indices)vertex(i,.003,0);
        return {start,count:indices.length};
      }
      const wall=band(false),bevel=band(true);
      const face={start:vertices.length/5,count:points.length*3};
      points.forEach((_,i)=>{
        vertices.push(0,0,.007,0,0);
        vertex(i,.007,0,.985);vertex(i+1,.007,0,.985);
      });
      return {wall,bevel,face,lip:edge(leadEdge),tip:edge(tipEdge)};
    }
    const solace=buildGlass(solaceCut,[1,0,11,10,9],[2,3,4,5,6,7,8,9]);
    const encore=buildGlass(oneLastTimeCut,[0,12,11,10,9],[4,5,6,7]);
    const pieces=covers.map((_,i)=>{
      if(i<2)return i===0?solace:encore;
      const shape=i%2?oneLastTimeCut:solaceCut;
      const cut=shape.map(([x,y],j)=>[
        (i%4<2?-x:x)*(.96+.04*Math.sin(i+j*1.7)),
        y*(.95+.05*Math.cos(i*.7+j))
      ]);
      return buildGlass(cut,i%2?[0,12,11,10,9]:[1,0,11,10,9],[2,3,4,5]);
    });
    function relay(i,t,w,h){
      const direction=i<2||i%2===0?1:-1;
      // Keep the approaching face oblique until the last part of the approach.
      // A short terminal interval then carries the entire close pass.
      const entryEnd=.54, release=.79;
      let pose;
      if(i===0){
        const u=t<entryEnd?t*.455/entryEnd:t<release?.455+(t-entryEnd)*.270/(release-entryEnd):.725+(t-release)*.275/(1-release);
        pose=solacePose(u,w,h);
      }else if(t<release){
        const u=t<entryEnd?-.32+(t+.32)*.64/(entryEnd+.32):.32+(t-entryEnd)*.38/(release-entryEnd);
        pose=secondPose(u,w,h);
        if(i>1){
          const far=1-ease((t+.32)/(entryEnd+.32));
          pose.y+=h*.24*Math.sin(i*2.4)*far;
          pose.rz+=.48*Math.sin(i*1.6)*far;
        }
      }else{
        pose=solacePose(.725+(t-release)*.275/(1-release),w,h);
        const join=1-ease((t-release)/.055),end=secondPose(.70,w,h),base=solacePose(.725,w,h);
        for(const key of ['x','y','width','height','depth','rx','ry','rz','glint','cutLight'])pose[key]+=(end[key]-base[key])*join;
      }
      if(t<entryEnd){
        const oblique=1-ease((t-.29)/.25);
        if(i===0)pose.ry=Math.max(pose.ry,1.32*oblique);
        else pose.rx=Math.max(pose.rx,1.26*oblique);
      }
      if(direction<0){pose.x=w-pose.x;pose.ry=-pose.ry;pose.rz=-pose.rz;}
      drawGlass(pose,pieces[i],'assets/mirror/sleeves/'+covers[i].id+'.webp');
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,cutBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    function drawGlass(p,cut,file){
      if(p.alpha<.002)return;
      gl.bindBuffer(gl.ARRAY_BUFFER,cutBuffer);
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);
      for(let i=1;i<=3;i++){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,1,gl.FLOAT,false,20,4+4*i);
      }
      const facing=Math.abs(Math.cos(p.rx)*Math.cos(p.ry));
      function pass(range,mode,opacity,primitive=gl.TRIANGLES){
        if(setMaterial({...p,alpha:p.alpha*opacity},file,mode)){
          gl.drawArrays(primitive,range.start,range.count);
        }
      }
      pass(cut.wall,4,.14+.86*p.reveal);
      pass(cut.face,3,p.reveal*ease((facing-.014)/.095));
      pass(cut.bevel,4,p.reveal);
      pass(cut.lip,5,1-.90*p.reveal,gl.LINE_STRIP);
      if(p.edgeFlash>0)pass(cut.tip,5,p.edgeFlash,gl.LINE_STRIP);
      for(let i=1;i<=3;i++){gl.disableVertexAttribArray(i);gl.vertexAttrib1f(i,0);}
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    }
    function shard(index,t,w,h,pose=albumPose(index,t,w,h)){
      if(t>=.90)return;
      const file='assets/mirror/sleeves/'+covers[index].id+'.webp',shape=outline(index);
      if(t>.74 && t<.89){
        for(const lag of [.030,.015]){
          const trail=albumPose(index,t-lag,w,h);trail.alpha*=.16;mesh(shape,trail,file,1,[0,0],true);
        }
      }
      // A second edge sits just behind the face and catches light on the turn.
      mesh(shape,{...pose,x:pose.x+1.7,y:pose.y+1.2,alpha:pose.alpha*.6},file,1,[0,0],true);
      mesh(shape,pose,file,0,[0,0],false,index);
      mesh(shape,{...pose,alpha:pose.alpha*.80},file,1,[0,0],true);
    }
    function burst(t,rect,w,h){
      const q=clip(t),power=q*q,fade=1-ease((q-.55)/.45),scale=Math.min(w,h);
      for(let i=0;i<fracture.length;i++){
        const left=fracture[i],right=fracture[(i+1)%fracture.length];
        const pts=[...left,...right.slice(1).reverse()];
        const ux=pts.reduce((a,b)=>a+b[0],0)/pts.length,uy=pts.reduce((a,b)=>a+b[1],0)/pts.length;
        const local=pts.map(([x,y])=>[x-ux,y-uy]);
        const dx=ux-stress[0],dy=uy-stress[1],length=Math.max(.13,Math.hypot(dx,dy));
        const reach=(.62+.31*Math.sin(i*4.12))*scale*(.14*q+1.5*power);
        const p={x:rect.x+rect.w*ux+dx/length*reach,y:rect.y+rect.h*uy+dy/length*reach+scale*.11*power,width:rect.w,height:rect.h,
          rx:q*Math.sin(i*1.6)*2.4,ry:q*Math.cos(i*2.1)*2.8,rz:q*(dx-dy)*1.8,depth:.22*q,alpha:fade};
        mesh(local,p,picture,2,[ux-.5,uy-.5]);
        mesh(local,{...p,alpha:fade*.65},picture,1,[0,0],true);
      }
      const count=w<680?5:15;
      for(let i=0;i<count;i++){
        const ang=i*2.399,dist=scale*q*(.4+.065*(i%7));
        const p={x:rect.x+rect.w*stress[0]+Math.cos(ang)*dist,y:rect.y+rect.h*stress[1]+Math.sin(ang)*dist,width:6+i%5,height:11+i%11,rz:q*6+ang,alpha:q*fade*.8};
        mesh([[-.5,-.5],[.5,-.26],[.13,.5]],p,picture,1);
      }
    }
    return {
      warm(){[picture,last,...covers.map(a=>'assets/mirror/sleeves/'+a.id+'.webp')].forEach(texture);},
      draw(progress,w,h,rect){
        gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
        gl.uniform2f(U.resolution,w,h);gl.uniform1i(U.cover,0);
        if(progress>=.18&&progress<.24)burst((progress-.18)/.06,rect,w,h);
        else if(progress>=.24&&progress<.85){
          const cursor=(progress-.24)/.61*covers.length,i=Math.min(covers.length-1,Math.floor(cursor));
          const t=cursor-i;
          if(t>.68 && i+1<covers.length)relay(i+1,t-1,w,h);
          relay(i,t,w,h);
        }else if(progress>=.85&&progress<.95){
          // Pick up the last sleeve on its exit side. Its square art dissolves
          // into the portrait film frame while both images keep their aspect.
          const lastIndex=covers.length-1,sleeve=covers[lastIndex];
          const t=ease((progress-.85)/.10),hh=Math.min(h*.78,w*1.36),ww=hh*9/16;
          const cx=w*(.5+.42*sleeve.exit[0]*(1-t)),cy=h*.05+hh*.5+h*.46*sleeve.exit[1]*(1-t);
          const p={x:cx,y:cy,width:ww,height:hh,rx:.41*(1-t),ry:sleeve.exit[0]*1.43*(1-t),rz:sleeve.exit[1]*.48*(1-t),depth:-.95*(1-t),alpha:ease((progress-.85)/.012)};
          const opening=ease((t-.65)/.35);
          const shape=outline(lastIndex).map(([x,y])=>[x*(1+opening*3.2),y*(1+opening*1.8)]);
          const reveal=ease((t-.20)/.48);
          mesh(shape,{...p,alpha:p.alpha*(1-opening)},last,0);
          mesh([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],p,last,2);
          if(reveal<1){
            const side=ww*(1-.13*reveal);
            mesh([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],{...p,width:side,height:side,alpha:p.alpha*(1-reveal)},'assets/mirror/sleeves/'+sleeve.id+'.webp',2);
          }
          mesh(shape,{...p,alpha:p.alpha*(1-opening)},last,1,[0,0],true);
        }
      }
    };
  }
  return {covers,fracture,makeGPU};
})();

