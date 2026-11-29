// A painter's renderer for browsers without WebGL. Geometry, rig, camera and
// behaviour come from the same scene as the accelerated renderer.
function createSoftwareScene(){
  const cat=readCatSurface(true),unitMeshes={};
  const cube=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
  unitMeshes.box={points:cube,faces:[[4,5,6,7],[1,0,3,2],[0,4,7,3],[5,1,2,6],[0,1,5,4],[7,6,2,3]]};
  for(const name of ['orb','cone','tube']){
    const points=[],faces=[],n=8,rings=name==='orb'?4:1;
    for(let k=0;k<=rings;k++)for(let i=0;i<n;i++){
      const t=k/rings,a=i/n*Math.PI*2,b=(t-.5)*Math.PI;
      const r=name==='orb'?Math.cos(b):name==='cone'?Math.max(.001,t):1;
      points.push([Math.cos(a)*r*.5,(name==='orb'?Math.sin(b):2*t-1)*.5,Math.sin(a)*r*.5]);
      if(k){const j=k*n+i,next=k*n+(i+1)%n;faces.push([j-n,j,next,next-n])}
    }
    if(name!=='orb')faces.push(Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>2*n-i-1));
    unitMeshes[name]={points,faces};
  }
  unitMeshes.pad=unitMeshes.box;unitMeshes.shade=unitMeshes.tube;
  const swatches=new Map();
  function color(c,l){
    const r=Math.min(255,Math.round(c[0]*l*255)),g=Math.min(255,Math.round(c[1]*l*255)),b=Math.min(255,Math.round(c[2]*l*255));
    const key=(r<<16)|(g<<8)|b;
    let css=swatches.get(key);
    if(!css){css='#'+key.toString(16).padStart(6,'0');swatches.set(key,css)}
    return css;
  }
  const tone=(c)=>[0,1,2].map(i=>parseInt(c.slice(1+i*2,3+i*2),16)/255);
  const layers=new Map(),foregroundTiles=new WeakMap();
  const loftAtlas=new Image();loftAtlas.onload=()=>layers.clear();loftAtlas.src=$('scene3d').dataset.loft;
  const portrait=new Image();let restingFace;
  portrait.onload=()=>{
    restingFace=document.createElement('canvas');restingFace.width=portrait.width;restingFace.height=portrait.height;
    const ctx=restingFace.getContext('2d');ctx.drawImage(portrait,0,0);
    ctx.scale(portrait.width,portrait.height);
    for(const x of [.339,.668]){
      ctx.save();ctx.beginPath();ctx.ellipse(x,.465,.079,.061,0,0,Math.PI*2);ctx.clip();
      ctx.drawImage(portrait,(x-.08)*portrait.width,.33*portrait.height,.16*portrait.width,.059*portrait.height,x-.08,.40,.16,.14);
      ctx.strokeStyle='#766248';ctx.lineWidth=.005;ctx.beginPath();ctx.moveTo(x-.067,.461);
      ctx.quadraticCurveTo(x,.49,x+.067,.461);ctx.stroke();ctx.restore();
    }
  };
  portrait.src=$('scene3d').dataset.catAlbedo;
  function paintFace(ctx,points,uv){
    const [a,b,c]=points,[s,t,u]=uv,dx=t[0]-s[0],dy=t[1]-s[1],ex=u[0]-s[0],ey=u[1]-s[1],det=dx*ey-dy*ex;
    if(Math.abs(det)<1e-7)return;
    const m=((b[0]-a[0])*ey-(c[0]-a[0])*dy)/det,n=((b[1]-a[1])*ey-(c[1]-a[1])*dy)/det;
    const k=((c[0]-a[0])*dx-(b[0]-a[0])*ex)/det,l=((c[1]-a[1])*dx-(b[1]-a[1])*ex)/det;
    ctx.save();ctx.clip();ctx.transform(m,n,k,l,a[0]-m*s[0]-k*s[1],a[1]-n*s[0]-l*s[1]);
    ctx.drawImage(FelineRig.blink<.4?restingFace:portrait,0,0,1,1);ctx.restore();
  }
  const furTriangles=[];
  for(let i=0;i<cat.indices.length;i+=3){
    const a=cat.indices[i],b=cat.indices[i+1],c=cat.indices[i+2],k=a*14,v=cat.vertices;
    const x=v[k],y=v[k+1],z=v[k+2],white=y>-2.4||(x>3&&y>-10)||(y>-6&&Math.abs(z)<2.8);
    const marking=x< -10?Math.cos((x+11)*2.65):Math.cos((Math.hypot((x+3.2)*.64,(y+9.4)*.78+.58*Math.sin(x*.67))+.46*Math.sin(y*.88+x*.32))*2.85);
    const shade=white?1:x< -22.45||marking>.54?2:0;
    const face=x>8.65&&v[k+3]>.1&&y>-18.1&&y< -11.7;
    const uv=face?[a,b,c].map(j=>{const n=j*14,z=v[n+2];return [.503+z*(.061+.011*Math.abs(z)),.465+(v[n+1]+15.36)*.109]}):null;
    furTriangles.push({a,b,c,shade,light:.81-.18*v[k+4]+.08*v[k+5],uv});
  }
  const render=function(scene,showCat,cw,ch){
    const {camera,front,visible,indoors}=scene,scale=Math.min(1,(indoors?680:560)/cw,410/ch);
    const width=Math.round(cw*scale),height=Math.round(ch*scale);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const project=(x,y,z)=>[(.5+(x-camera[0]-.13*z)/(camera[2]*(1-z/610)))*width,(.5+(y-camera[1]+.23*z)/(camera[3]*(1-z/610)))*height,z];
    function paint(context,batches,withCat,margin=0){
      const polys=[];
      const halfX=camera[2]*(.5+margin/width),halfY=camera[3]*(.5+margin/height);
      function polygon(pts,c,l,tile=-1,uv=null){
        const z=pts.reduce((v,p)=>v+p[2],0)/pts.length;
        if(pts.every(p=>p[0]<-margin)||pts.every(p=>p[0]>width+margin)||pts.every(p=>p[1]<-margin)||pts.every(p=>p[1]>height+margin))return;
        polys.push([z,pts,color(c,l),tile,uv]);
      }
      for(const data of batches)for(const name of Object.keys(unitMeshes)){
        const rows=data[name],shape=unitMeshes[name];
        for(let k=0;k<rows.length;k+=20){
          // Reject the transformed bounding box before generating and sorting any faces.
          const x=rows[k+3],y=rows[k+7],z=rows[k+11],perspective=1-z/610;
          const extentZ=(Math.abs(rows[k+2])+Math.abs(rows[k+6])+Math.abs(rows[k+10]))*.5;
          const extentX=(Math.abs(rows[k])+Math.abs(rows[k+4])+Math.abs(rows[k+8]))*.5;
          const extentY=(Math.abs(rows[k+1])+Math.abs(rows[k+5])+Math.abs(rows[k+9]))*.5;
          if(Math.abs(x-camera[0]-.13*z)>halfX*perspective+extentX+(.13+halfX/610)*extentZ ||
             Math.abs(y-camera[1]+.23*z)>halfY*perspective+extentY+(.23+halfY/610)*extentZ)continue;
          const trans=(x,y,z)=>project(rows[k+3]+rows[k]*x+rows[k+4]*y+rows[k+8]*z,rows[k+7]+rows[k+1]*x+rows[k+5]*y+rows[k+9]*z,rows[k+11]+rows[k+2]*x+rows[k+6]*y+rows[k+10]*z);
          const pts=shape.points.map(p=>trans(...p)),c=[rows[k+12],rows[k+13],rows[k+14]];
          shape.faces.forEach((face,i)=>{
            const points=face.map(j=>pts[j]);
            let area=0;
            for(let j=1;j<points.length-1;j++){
              const a=points[0],b=points[j],c=points[j+1];
              area+=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
            }
            if(area<=0)return;
            polygon(points,c,.51+.08*(i%5)+Math.min(.8,rows[k+15]),
              name==='box'&&rows[k+16]===9&&(i===0||i===4)?rows[k+17]:-1);
          });
          if(rows[k+16]===6){
            for(let row=1;row<12;row++)for(let col=1;col<6;col++){
              if((row*7+col*3+k)%5>2)continue;
              const x=col/6-.53,y=row/12-.53;
              polygon([[x,y],[x+.043,y],[x+.043,y+.032],[x,y+.032]].map(([a,b])=>trans(a,b,.505)),row%2?[.6,.78,.76]:[.89,.70,.48],.93);
            }
          }
        }
      }
      if(withCat){
        const transformed=[],mat=FelineRig.mats,v=cat.vertices,palette=coat().map(tone);
        for(let i=0;i<v.length;i+=14){
          let x=0,y=0,z=0;
          for(let j=0;j<4;j++){const w=v[i+10+j];if(!w)continue;const k=v[i+6+j]*16;
            x+=w*(mat[k]*v[i]+mat[k+4]*v[i+1]+mat[k+8]*v[i+2]+mat[k+12]);
            y+=w*(mat[k+1]*v[i]+mat[k+5]*v[i+1]+mat[k+9]*v[i+2]+mat[k+13]);
            z+=w*(mat[k+2]*v[i]+mat[k+6]*v[i+1]+mat[k+10]*v[i+2]+mat[k+14]);
          }
          transformed.push(project(x,y,z));
        }
        const textured=render.hasPortrait();
        for(const tri of furTriangles){
          const a=transformed[tri.a],b=transformed[tri.b],c=transformed[tri.c];
          if((b[0]-a[0])*(c[1]-a[1])<=(b[1]-a[1])*(c[0]-a[0]))continue;
          polys.push([(a[2]+b[2]+c[2])/3,[a,b,c],color(palette[tri.shade],tri.light),-1,textured?tri.uv:null]);
        }
      }
      polys.sort((a,b)=>a[0]-b[0]);
      for(const [,points,fill,tile,uv] of polys){context.fillStyle=fill;context.beginPath();context.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)context.lineTo(points[i][0],points[i][1]);context.closePath();context.fill();
        if(uv)paintFace(context,points,uv);
        if(tile>=0&&loftAtlas.naturalWidth){
          const [a,b,,d]=points,sw=loftAtlas.width/2,sh=loftAtlas.height/2;
          context.save();context.clip();context.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
          context.globalAlpha=.81;context.drawImage(loftAtlas,(tile%2)*sw,Math.floor(tile/2)*sh,sw,sh,0,0,1,1);context.restore();
        }
      }
    }
    // Cache world geometry at three depths. Far streets slide more slowly than the
    // cat's ground plane. A vertical pan uses the same projection as a horizontal one.
    const key=[width,height,indoors,level,camera[2],camera[3],rogue,run.seed,indoors?profile.interior+profile.nest+profile.exhibits.join(","):0].join('/');
    const padding=48;
    for(const depth of (indoors?[0]:[-365,-232,0])){
      let layer=layers.get(depth);
      if(!layer){
        layer={surface:document.createElement('canvas')};layers.set(depth,layer);
      }
      const perspective=1-depth/610;
      let dx=(layer.x-camera[0])*width/(camera[2]*perspective);
      let dy=(layer.y-camera[1])*height/(camera[3]*perspective);
      if(layer.key!==key||layer.field!==platforms||Math.abs(dx)>28||Math.abs(dy)>20){
        layer.x=camera[0];layer.y=camera[1];layer.key=key;layer.field=platforms;dx=dy=0;
        const surface=layer.surface;
        if(surface.width!==width+2*padding||surface.height!==height+2*padding){
          surface.width=width+2*padding;surface.height=height+2*padding;
        }
        const c=surface.getContext('2d',{willReadFrequently:true});
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,surface.width,surface.height);
        if(indoors||depth===-365){
          const sky=c.createLinearGradient(0,padding,0,height+padding);
          const hues=[['#29343e','#9b7568'],['#172c33','#68817a'],['#273951','#a5bdc1'],
            ['#424a64','#bf8a72'],['#302639','#786279'],['#37444c','#9e866b'],
            ['#203747','#6c8a94'],['#465273','#d09c87']];
          const tones=indoors?['#13212c','#526670']:hues[level];
          sky.addColorStop(0,tones[0]);sky.addColorStop(1,tones[1]);c.fillStyle=sky;c.fillRect(0,0,surface.width,surface.height);
        }
        c.translate(padding,padding);
        paint(c,visible.filter(v=>!v.foreground&&(indoors||(v.depth||0)===depth)).map(v=>v.data),false,padding);
      }
      g.drawImage(layer.surface,Math.round(dx)-padding,Math.round(dy)-padding);
    }
    paint(g,[front],showCat);
    for(const bay of visible)if(bay.foreground){
      // This prop is rigid. Reproject its tile origin every frame and rebuild only after
      // appreciable camera travel, so cables and pipework do not retriangulate on each pan.
      const [cx,cy]=project(bay.x,bay.y-23,62);
      let tile=foregroundTiles.get(bay.data);
      if(!tile||tile.key!==key||Math.abs(camera[0]-tile.x)>35||Math.abs(camera[1]-tile.y)>27){
        const sheet=tile?.sheet||document.createElement('canvas');
        const hw=Math.ceil(width/camera[2]*49),hh=Math.ceil(height/camera[3]*63);
        sheet.width=hw*2;sheet.height=hh*2;
        const ctx=sheet.getContext('2d',{willReadFrequently:true});
        ctx.translate(hw-cx,hh-cy);paint(ctx,[bay.data],false,Math.max(hw,hh));
        tile={sheet,hw,hh,x:camera[0],y:camera[1],key};foregroundTiles.set(bay.data,tile);
      }
      g.globalAlpha=bay.opacity;g.drawImage(tile.sheet,Math.round(cx)-tile.hw,Math.round(cy)-tile.hh);
    }
    g.globalAlpha=1;
    if(!indoors&&rogue)paintSurvey();
  };
  render.hasPortrait=()=>Boolean(restingFace)&&appearance('skin')==='ginger';
  return render;
}
