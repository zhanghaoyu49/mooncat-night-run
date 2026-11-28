const shadowProjection=`
  uniform vec4 shadowView;
  vec3 fromLight(vec3 p){
    vec3 d=p-vec3(shadowView.xy,-18.);
    return vec3(dot(d,vec3(.843,0.,.538))/shadowView.z,
      dot(d,vec3(.422,.620,-.661))/shadowView.w,dot(d,vec3(.334,-.785,-.522))/-240.);
  }`;
function readCatSurface(low=false){
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const data=decode(low?tabbyAsset.lowVertices:tabbyAsset.vertices),view=new DataView(data.buffer);
  const vertices=new Float32Array(data.length/17*14);
  for(let a=0,i=0;a<data.length;a+=17,i+=14){
    for(let n=0;n<3;n++){vertices[i+n]=view.getInt16(a+n*2,true)/256;vertices[i+3+n]=view.getInt8(a+6+n)/127}
    for(let n=0;n<4;n++){vertices[i+6+n]=data[a+9+n];vertices[i+10+n]=data[a+13+n]/255}
  }
  return {vertices,indices:new Uint16Array(decode(low?tabbyAsset.lowIndices:tabbyAsset.indices).buffer)};
}
function makeCatSurface(gl,program,rgb){
  const vert=`#version 300 es
  layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;
  layout(location=2) in vec4 joints;layout(location=3) in vec4 weights;
  uniform float earTime;uniform mat4 bones[28];uniform vec4 camera;uniform bool shadowPass;
  ${shadowProjection}
  out vec3 N;out vec3 rest;out vec3 P;out vec3 restN;
  void main(){
    mat4 skin=bones[int(joints.x)]*weights.x+bones[int(joints.y)]*weights.y+bones[int(joints.z)]*weights.z+bones[int(joints.w)]*weights.w;
    vec3 local=pos;float earTip=smoothstep(2.8,3.9,abs(pos.z))*smoothstep(16.45,17.35,-pos.y)*smoothstep(6.7,7.7,pos.x);
    float flick=pow(max(0.,sin(earTime*2.2+sign(pos.z)*1.94)),26.);
    local.x-=earTip*flick*.18;local.z+=sign(pos.z)*earTip*flick*.13;
    P=(skin*vec4(local,1.)).xyz;N=normalize(mat3(skin)*normal);rest=pos;restN=normal;
    if(shadowPass){gl_Position=vec4(fromLight(P),1.);return;}
    float w=1.-P.z/610.;gl_Position=vec4((P.xy-camera.xy+P.z*vec2(-.13,.23))*vec2(2./camera.z,-2./camera.w),(-P.z/500.-.1)*w,w);
  }`;
  const frag=`#version 300 es
  precision highp float;in vec3 N;in vec3 rest;in vec3 P;in vec3 restN;
  uniform sampler2D portrait;uniform bool useFace;uniform float eyeOpen;uniform int skinIndex;
  uniform vec3 fur;uniform vec3 bib;uniform vec3 stripes;uniform vec3 keyColor;out vec4 col;
  float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    vec3 p=rest;float cheek=smoothstep(6.8,9.,p.x);
    float spine=1.-smoothstep(-10.8,-6.7,p.y);
    float phase=p.x*2.5+sin(abs(p.z)*1.25+p.x*.63)*1.0+sin(p.y*1.35+p.x*.44)*.92;
    float brow=p.y*4.3+abs(p.z)*2.8+sin(p.x*2.3)*.68;
    float stripe=smoothstep(.25,.89,cos(mix(phase,brow,cheek)));
    float cap=1.-smoothstep(-14.4,-12.7,p.y);
    float forehead=cheek*(1.-smoothstep(-16.5,-14.75,p.y));
    float mask=mix(.42*spine+.10,cap*.50,cheek)+.13*forehead;
    // Broad classic tabby whorls on the ribs, with finer bars on the limbs.
    float flankX=(p.x+3.2)*.64;
    float flankY=(p.y+9.4)*.78+.58*sin(p.x*.67);
    float whorl=length(vec2(flankX,flankY))+.46*sin(p.y*.88+p.x*.32);
    float openArc=smoothstep(-1.4,.6,flankX-flankY*.82);
    float flank=smoothstep(1.6,3.45,abs(p.z))*(1.-cheek)*(1.-smoothstep(-7.,-4.8,p.y));
    stripe=mix(stripe,smoothstep(-.38,.82,cos(whorl*2.85))*(.38+.62*openArc),flank);
    mask=max(mask,.65*flank+.16*spine*(1.-cheek));
    float tail=1.-smoothstep(-11.6,-10.,p.x);
    stripe=mix(stripe,max(1.-smoothstep(-22.45,-21.75,p.x),smoothstep(-.17,.55,cos((p.x+11.)*2.65))),tail);
    mask=mix(mask,.79,tail);
    float chest=smoothstep(1.,5.6,p.x)*smoothstep(-12.4,-8.6,p.y);
    float belly=smoothstep(-8.1,-5.1,p.y)*(1.-smoothstep(2.3,3.5,abs(p.z)));
    float socks=smoothstep(-3.2,-1.1,p.y+.24*sin(p.z*2.+p.x));
    float white=max(max(belly,chest),socks)*(1.-tail);
    vec3 base=mix(mix(fur,stripes,stripe*mask),bib,white);
    float fiber=hash(floor(vec2(p.x*22.+p.y*5.,p.y*63.+abs(p.z)*24.)));
    float guard=sin(p.x*46.+sin(p.y*3.+p.z*2.5)*9.+p.y*15.);
    float hair=(1.-smoothstep(.1,1.6,fwidth(guard)))*guard;
    base*=.935+.09*fiber+.032*hair;
    if(useFace){
      // An original frontal albedo is registered to the rounded muzzle and
      // cheekbones in rest space. It stays on the skin during turns and grooming.
      vec2 uv=vec2(.503+p.z*(.061+.011*abs(p.z)),.465+(p.y+15.36)*.109);
      vec2 eye=vec2(uv.x<.503?.339:.668,.465);
      vec2 e=(uv-eye)/vec2(.081,.061);
      vec2 lookup=uv;float eyelid=0.;
      if(eyeOpen<.999 && dot(e,e)<1.6){
        float closure=1.-eyeOpen;
        float band=sqrt(max(0.,1.-e.x*e.x));
        float height=max(.035,eyeOpen)*band;
        if(abs(e.y)<height)lookup.y=eye.y+(uv.y-eye.y)/max(.035,eyeOpen);
        else{
          lookup.y=eye.y+sign(e.y)*(.064*band+abs(uv.y-eye.y)*.22);
          eyelid=closure*(1.-smoothstep(.025,.14,abs(e.y)))*band;
        }
        lookup=mix(uv,lookup,1.-smoothstep(1.,1.57,dot(e,e)));
      }
      vec3 face=texture(portrait,clamp(lookup,.012,.988)).rgb;
      float feature=max(1.-smoothstep(.78,1.12,dot(e,e)),1.-smoothstep(.5,1.1,length((uv-vec2(.503,.612))/vec2(.069,.045))));
      if(skinIndex!=0){
        float luminance=dot(face,vec3(.28,.58,.14));
        face=mix(fur*(.54+luminance*.83),face,feature);
      }
      face*=1.-eyelid*.59;
      vec2 nap=abs(fract(vec2(p.x*.115+p.y*.042,p.y*.105+abs(p.z)*.09))-.5)*2.;
      vec3 undercoat=texture(portrait,vec2(.31,.17)+nap*vec2(.32,.16)).rgb;
      base*=.76+.48*dot(undercoat,vec3(.28,.58,.14));
      float front=smoothstep(7.75,10.0,p.x)*smoothstep(-.23,.45,restN.x);
      float outline=(1.-smoothstep(.384,.462,abs(uv.x-.503)))*smoothstep(.07,.16,uv.y)*(1.-smoothstep(.85,.95,uv.y));
      base=mix(base,face,front*outline);
    }
    vec3 n=normalize(N);float key=max(0.,dot(n,normalize(vec3(.38,-.69,.61))));
    float fill=max(0.,dot(n,normalize(vec3(-.68,-.38,-.5))));
    float rim=pow(1.-abs(n.z),3.);
    col=vec4(base*(vec3(.48,.48,.51)+key*keyColor*.65+fill*vec3(.12,.20,.26))+.075*rim*vec3(.82,.85,.79),1.);
  }`;
  const model=program(gl,vert,frag),mesh=readCatSurface(),vao=gl.createVertexArray();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
  for(const [i,size,off] of [[0,3,0],[1,3,3],[2,4,6],[3,4,10]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,56,off*4)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const portrait=gl.createTexture();let ready=false;
  gl.bindTexture(gl.TEXTURE_2D,portrait);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([218,166,111,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const photo=new Image();
  photo.onload=()=>{
    if(gl.isContextLost())return;
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,portrait);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);ready=true;
  };
  photo.src=document.getElementById('scene3d').dataset.catAlbedo;
  const draw=(camera,indoors,shadowView,shadowPass=false)=>{
    gl.useProgram(model.id);gl.bindVertexArray(vao);
    const [fur,bib,stripes]=coat();
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,portrait);gl.uniform1i(model.u.portrait,6);
    gl.uniform1i(model.u.useFace,ready?1:0);gl.uniform1f(model.u.eyeOpen,FelineRig.blink);
    gl.uniform1i(model.u.skinIndex,appearance('skin')==='ginger'?0:1);
    gl.uniform1f(model.u.earTime,clock);gl.uniform1i(model.u.shadowPass,shadowPass?1:0);gl.uniform4fv(model.u.shadowView,shadowView);
    gl.uniformMatrix4fv(model.u.bones,false,FelineRig.mats);gl.uniform4fv(model.u.camera,camera);
    gl.uniform3fv(model.u.fur,rgb(fur));gl.uniform3fv(model.u.bib,rgb(bib));gl.uniform3fv(model.u.stripes,rgb(stripes));
    gl.uniform3fv(model.u.keyColor,indoors?[1.08,.91,.78]:[.93,.99,1.04]);
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
  };
  draw.portraitReady=()=>ready;return draw;
}
