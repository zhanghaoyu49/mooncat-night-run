// All dimensions are in the same world units as the cat and walkable platforms.
function buildScenery({box,ball,part,beam,sign}){
  const steel='#43565b',brass='#a48454',wood='#8f6244',dark='#293337';
  const random=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  function cityBlock(id,layer,stage,base,spacing){
    const salt=id*29+stage*59+layer*13,r=random(salt),far=layer===1;
    const x=(id+.48)*spacing,y=base,z=far?-365:-178;
    const w=spacing*(.61+.35*r),h=(far?150:104)+(far?200:145)*random(salt+1);
    const depth=far?40:32,face=z+depth*.5;
    box(x,y-h/2,z,w,h,depth,far?'#354e60':'#48555a',6,0,0,0,0,salt);
    box(x,y-h-1,z,w+2,2,depth+2,'#445259',.63);
    box(x+w*.16,y-h-6,z,w*.34,11,depth*.7,steel,.6);
    if(far){beam(x,y-h-5,z,x,y-h-22-r*26,z,.55,'#547081');return}
    for(let k=1;k<4;k++)box(x,y-k*h/4,face,w+1,1.15,3,'#778384',.58);
    const neon=stages[stage].trim;
    // Deep foundations continue through street level below the lowest catwalk.
    box(x,y+105,z,w,210,depth,'#354448',4,0,0,0,0,3);
    box(x,y+13,face+6,w+10,6,21,'#52615e',.65);
    if((id&1)===0){
      for(let j=0;j<3;j++){const by=y-h*.25-j*19,bx=x-w*.19;
        box(bx,by,face+3,w*.38,1.4,7,'#556462',.56);
        for(const k of [-1,0,1])box(bx+k*w*.17,by-2.5,face+5,.55,4.5,.6,'#647a78');
        box(bx,by-4.6,face+5,w*.38,.55,.65,'#82918a');
      }
      const panels=['#ec9e70','#81d3d7','#d48294','#84acab'];
      box(x-w*.37,y-h*.4,face+2.5,1.15,h*.34,1,panels[Math.abs(id+stage)%4],.28,1.4);
    }
    if(id%3!==0){
      box(x+w*.45,y-h*.55,face+2,5.5,h*.32,3,dark);
      sign(x+w*.45,y-h*.55,face+4,4.8,h*.23,id%2?neon:'#ed8978',stage*2);
    }
    const px=x-w*.33;
    if(stage===2){
      for(let k=0;k<6;k++){const a=k*Math.PI/5,b=(k+1)*Math.PI/5;beam(x+Math.cos(a)*w*.43,y-h-1-Math.sin(a)*19,z,x+Math.cos(b)*w*.43,y-h-1-Math.sin(b)*19,z,1.4,'#95ba9f')}
      for(let k=0;k<3;k++)ball(x+(k-1)*8,y-h-7,z,11,17,10,'#587d60');
    }else if(stage===3){
      box(px,y-h-19,z,3,38,5,'#9b7750');beam(px-7,y-h-30,z,px+38,y-h-48,z,1.75,'#ceb080');beam(px,y-h-38,z,px+38,y-h-48,z,.85,steel);beam(px+35,y-h-47,z,px+35,y-h-18,z,.34,dark);
    }else if(stage===4||stage===7){
      for(const side of [-1,1])beam(px+side*6,y-h,z,px,y-h-35,z,.9,steel);
      for(let k=0;k<4;k++)beam(px-8+k,y-h-15-k*6,z,px+8-k,y-h-15-k*6,z,.55,'#a8af9e');
      ball(px,y-h-38,z,1.8,2,1.8,'#f28a65',.2,1.3);
    }else if(stage===5){
      for(let k=0;k<2;k++){part('tube',x+k*9,y-h-14,z,6,30,6,'#90735f');part('tube',x+k*9,y-h-30,z,7,2,7,brass)}
    }else if(stage===6){part('cone',x,y-h-15,z,w*.94,30,depth,'#b3cacf',.4)}
    else{
      part('tube',px,y-h-8,z,15,15,15,'#846e5a');part('cone',px,y-h-18,z,17,6,17,'#5e7174');
      if(stage===1)for(let j=0;j<4;j++)ball(x-w*.4+j*w*.25,y-h*.71,face+2,3.3,4.8,3.2,'#e49c6f',.3,.6);
    }
    for(let k=0;k<4;k++){
      const xx=x+k*spacing/4;
      beam(xx,y-h*.62+Math.sin(k*Math.PI/4)*7,face+2,xx+spacing/4,y-h*.62+Math.sin((k+1)*Math.PI/4)*7,face+2,.42,'#343f43');
    }
  }
  // A small, close object at a real bay end. All eight have different silhouettes.
  function foreground(stage,x,y){
    const z=62,iron='#202e32',edge='#425151',wood='#71513b';
    const bar=(dx,dy,w,h,d,color=iron)=>box(x+dx,y+dy,z,w,h,d,color);
    const line=(a,b,c,d,r,tint=iron)=>beam(x+a,y+b,z,x+c,y+d,z,r,tint);
    const wheel=(dx,dy,r,tint)=>part('tube',x+dx,y+dy,z,r*2,3,r*2,tint,.46,0,0,0,Math.PI/2);
    bar(0,2,32,4,20,'#455052');
    for(const dx of [-11,11])beam(x+dx,y+4,z,x+dx,y+14,19,1.3,edge);
    if(stage===0){
      bar(0,-29,2.4,58,3,wood);line(-21,-43,1,-56,1.2,wood);
      for(let j=0;j<5;j++)box(x-18+4*j,y-49-j*.9,z+2,4.4,1.1,18,j%2?'#7e594a':'#553d35',.23,0,-.2);
      line(-13,-51,-13,-45,.27);part('pad',x-13,y-42,z,6,7,6,'#c27b4c',.32,.22);
      bar(-13,-38,3,.8,3);bar(4,-5,12,10,10,wood);
      for(const dy of [-8,-3])bar(4,dy,13,.7,11,edge);
    }else if(stage===1){
      for(const dx of [-3,4]){line(dx,-52,dx,-23,1.45,edge);line(dx,-23,dx+4,-18,1.45,edge);line(dx+4,-18,dx+4,0,1.45,edge)}
      bar(-8,-28,13,12,8);wheel(-8,-28,4,edge);
      for(const dy of [-31,-28,-25])box(x-8,y+dy,z+4.5,10,.65,.8,iron);
      line(4,-48,17,-45,.42);line(17,-45,24,-47,.42);
    }else if(stage===2){
      part('tube',x,y-4,z,15,8,15,'#614737');
      for(let j=0;j<9;j++){const dx=Math.sin(j*2.4)*(6+j*.9),h=13+(j*7)%19;
        line(0,-7,dx,-h,.4,'#405d49');
        part('orb',x+dx,y-h,z+j%3,5,13,2.4,j%2?'#456849':'#628562',.18,0,dx*.052);}
      line(-11,0,-11,-47,.95,edge);line(-11,-47,7,-55,.85,edge);
    }else if(stage===3){
      bar(0,-2,19,4,14);part('tube',x-3,y-7,z,8,9,8,'#41484a');bar(-3,-12,13,3,8,edge);
      for(let j=0;j<5;j++)part('tube',x-3,y-4-j*1.3,z,10,1.2,10,'#795f45');
      line(0,-9,15,-5,.9,wood);line(15,-5,28,-8,.9,wood);bar(15,-31,2,61,3);
      line(15,-60,27,-57,1);line(27,-57,27,-49,.5);wheel(27,-47,2.7,edge);
    }else if(stage===4){
      for(let j=0;j<5;j++)part('pad',x+j*2.8,y-33,z+j*.4,5, 56-j*2.4,6,j%2?'#632d3c':'#3d2634',.1,0,j*.016);
      bar(6,-59,19,3,6,'#785d43');bar(5,-24,14,2,6,'#a88654');
      line(13,-24,19,-18,.55,'#a88654');line(19,-18,17,-13,.55,'#a88654');
    }else if(stage===5){
      bar(0,-5,25,9,12);bar(-8,-14,3,24,6,edge);bar(8,-14,3,24,6,edge);
      for(const [dx,dy,r] of [[-5,-22,9],[8,-13,6]]){
        wheel(dx,dy,r,'#584c3e');wheel(dx,dy,r*.6,'#958674');
        for(let j=0;j<8;j++){const a=j*Math.PI/4;
          box(x+dx+r*Math.sin(a),y+dy+r*Math.cos(a),z+1,2.8,3.3,3.4,iron,.5,0,-a);}
      }
    }else if(stage===6){
      line(-5,-55,-5,-24,2.8,edge);line(-5,-24,4,-18,2.8,edge);line(4,-18,4,0,2.8,edge);
      for(const yy of [-51,-32,-12])bar(yy===-12?4:-5,yy,9,2.2,9,'#718c90');
      for(let j=0;j<5;j++)part('cone',x-8+j*3,y-51+j%2,z+2,2.8,6+j%3*2,3,'#95b7bd',.54,0,Math.PI);
      wheel(5,-15,5,'#815654');bar(5,-15,11,1.4,3);
    }else{
      line(-6,0,-1,-50,1.25);line(8,0,1,-50,1.25);
      for(let j=0;j<4;j++)line(-6+j,-4-j*10,6-j,-13-j*10,.68,edge);
      part('shade',x+6,y-35,z,15,5,15,'#788487',.54,0,.55,.15,1);
      line(5,-35,13,-42,.55);line(0,-50,0,-57,.6);ball(x,y-58,z,2,2,2,'#e39a79',.2,.8);
    }
  }

  // Room-scale equipment at the relic, workshop and exit, set behind the playable deck.
  function installation(stage,r){
    const x=r.x+r.w*.52,y=r.storeyY??r.y,z=-52;
    const iron='#39494b',brass='#a48758',ivory='#cec3a2',gasket='#283537';
    const block=(dx,dy,dz,w,h,d,col,mat=.44,lit=0,tilt=0)=>box(x+dx,y+dy,z+dz,w,h,d,col,mat,lit,tilt);
    const rod=(a,b,c,d,e,f,rad,col)=>beam(x+a,y+b,z+c,x+d,y+e,z+f,rad,col);
    const cylinder=(dx,dy,dz,dia,h,col,forward=false)=>part('tube',x+dx,y+dy,z+dz,dia,h,dia,col,.52,0,0,0,forward?Math.PI/2:0);
    const bulb=(dx,dy,dz,d,col)=>ball(x+dx,y+dy,z+dz,d,d,d,col,.18,.83);
    const plaque=(dx,dy,dz,w,h,col)=>sign(x+dx,y+dy,z+dz,w,h,col,stage*2);
    if(stage===0){
      // A noodle counter, exhaust canopy and fabric shop curtain.
      block(0,-1,0,62,2,21,'#795d45');block(-2,-13,0,53,3,17,'#ab9074');
      for(const side of [-1,1]){block(side*24,-7,0,3,13,14,iron);block(side*27,-29,-6,2,56,3,brass)}
      block(0,-55,-3,61,3,17,iron);
      for(let j=0;j<6;j++)block(-22+j*9,-49,5,8,10+j%2,1.1,j%2?'#bd7857':'#96624d',.14,0,.026*(j%3-1));
      cylinder(8,-18,0,12,7,'#93978a');cylinder(8,-21.8,0,13,1.2,ivory);
      for(let j=0;j<4;j++)part('shade',x-20+j*5,y-15,z+4,4.4,2.5,4.4,ivory,.24,0,Math.PI);
      plaque(36,-38,0,8,21,'#efb269');
    }else if(stage===1){
      block(0,-25,-6,56,48,4,'#71837d',4);
      for(const dx of [-14,12]){
        block(dx,-30,-3,19,18,3,iron);block(dx,-30,-.9,15,14,1.2,'#b1b69b',.23,.23);
        block(dx,-30,.1,1.2,15,1.5,iron);block(dx,-22,2,23,1.5,7,'#85958b');
      }
      block(15,-11,4,20,12,11,'#9aa394');cylinder(17,-11,10,9,1.2,iron,true);
      for(let j=-2;j<=2;j++)block(17+1.6*j,-11,10.9,.5,8,.4,'#b9bba7');
      rod(-27,-41,2,-4,-37,6,.34,gasket);rod(-4,-37,6,27,-43,3,.34,gasket);
      for(let j=0;j<4;j++)block(-16+j*9,-33-j%2,6,6,10+j,1.4,j%2?'#8b9e9d':'#a99581',.11,0,.07*(j-1));
    }else if(stage===2){
      // Propagation bench fed by a raised irrigation manifold.
      block(-2,-15,0,65,2.2,16,'#a7956f');
      for(const xx of [-30,27])for(const dz of [-6,5])block(xx,-7,dz,1.8,14,1.8,iron);
      for(let j=0;j<5;j++){
        const xx=-26+j*12; cylinder(xx,-18,1,8,5,'#a47755');rod(xx,-19,1,xx+1,-29-j%3,1,.45,'#6f8d57');
        for(let n=0;n<4;n++)part('orb',x+xx+(n%2?2.2:-2.2),y-20-n*2.3,z+1,3.1,7.8,1.6,n%2?'#86a568':'#507d64',.22,0,n%2?.68:-.72);
      }
      rod(-36,-15,-6,-36,-44,-6,.9,brass);rod(-36,-44,-6,31,-44,-6,.9,brass);
      for(let j=-2;j<=2;j++)cylinder(j*12,-42,-6,2.6,3,'#9cb6aa');
    }else if(stage===3){
      // Numbered loading shutter and hazard-painted dock bumpers.
      block(0,-22,-8,60,44,9,'#847866');
      block(0,-21,-2,48,39,3,iron);
      for(let j=0;j<12;j++)block(0,-3-j*3.2,.2,46,2.3,1.7,j%2?'#77827b':'#69756f');
      for(const side of [-1,1]){block(side*28,-21,1,3,43,7,brass);block(side*20,-2,8,13,4,10,gasket)}
      for(let j=0;j<6;j++)block(-17+j*7,-40,1.5,4,5,1.2,j%2?'#b99b4c':'#4d5144',.35,0,.42);
      plaque(36,-32,0,10,17,'#f3af66');bulb(-28,-40,6,2.4,'#e7a65c');
    }else if(stage===4){
      // Two spoked film reels feed an actual projector body and brass lens.
      block(0,-8,0,23,15,15,'#514854');block(-2,-22,1,21,13,13,iron);
      for(const dx of [-9,7]){
        cylinder(dx,-34,1,16,2.4,'#8c847b',true);cylinder(dx,-34,2.5,12,1.2,iron,true);
        for(let j=0;j<3;j++)block(dx,-34,3.3,1.25,13,.6,'#c4b393',.53,0,j*Math.PI/3);
        cylinder(dx,-34,4,2.2,1,brass,true);
      }
      for(let j=0;j<3;j++)block(12+j*2.4,-23,2,3,6-j,6-j,brass);
      block(19,-23,2,1.4,4.3,4.3,'#fae6bd',.2,1);block(-14,-20,0,3,6,5,gasket);
      rod(-14,-18,-4,-15,-8,-4,.5,iron);plaque(-30,-27,-4,8,17,'#e4a5c0');
    }else if(stage===5){
      block(-1,-5,2,67,10,20,'#58665c');block(0,-17,-7,59,21,5,iron);
      const rolls=[[-22,-20,19],[-3,-13,10],[17,-25,15]];
      for(const [dx,dy,d] of rolls){
        cylinder(dx,dy,1,d,15,ivory,true);cylinder(dx,dy,9,d*.26,2.2,brass,true);
      }
      block(-12,-23,0,19,1.1,10,'#d6c8a7',.16,0,.35);
      block(7,-20,0,22,1.1,10,'#d6c8a7',.16,0,-.48);
      block(28,-23,6,8,7,4,'#697c70',.35,0,-.13);bulb(27,-24,8,1.6,'#eab068');
    }else if(stage===6){
      for(const dx of [-17,11]){
        cylinder(dx,-18,0,21,31,'#9faeaf');ball(x+dx,y-34,z,21,7,21,'#b0bfc1');
        cylinder(dx,-10,0,21.6,1.6,iron);cylinder(dx,-27,0,21.6,1.6,iron);
        rod(dx,-36,0,dx,-43,0,1.6,'#8ba4ac');
      }
      rod(-17,-43,0,11,-43,0,1.6,'#93b1b6');
      block(28,-16,2,10,24,8,'#657d83');cylinder(28,-22,6.8,7,1.3,ivory,true);
      block(28,-22,7.9,.6,4,.3,iron,.4,0,.58);
      for(let j=0;j<4;j++)block(28,-13+j*1.5,6.3,7,.5,.5,iron);
    }else{
      // Two legs of the load-bearing tower continue below the maintenance floor.
      for(const dz of [-6,12])for(const side of [-1,1]){
        rod(side*29,0,dz,side*35,81,dz,1.9,iron);
        rod(side*30,9,dz,-side*32,44,dz,1.1,'#787d7a');
        rod(side*32,44,dz,-side*35,80,dz,1.1,'#787d7a');
      }
      // The maintenance rack feeds a concave microwave antenna on a triangular mast.
      block(-17,-13,-2,16,26,11,'#55646a');
      for(let j=0;j<7;j++){block(-17,-23+j*3,4.1,13,1.85,1,iron);bulb(-12,-23+j*3,5,1,'#8ce2db')}
      rod(7,0,0,14,-27,0,1.4,iron);rod(20,0,0,14,-27,0,1.4,iron);
      const dish=(radius,angle)=>[14+radius*Math.cos(angle),-36+radius*Math.sin(angle)*.67,z+radius*radius*.034+radius*Math.sin(angle)*.36];
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=a+Math.PI/6;
        const [ax,ay,az]=dish(15,a),[bx,by,bz]=dish(15,b),[mx,my,mz]=dish(8,a);
        beam(x+ax,y+ay,az,x+bx,y+by,bz,.85,'#a6b1ae');
        beam(x+mx,y+my,mz,x+ax,y+ay,az,.62,'#a6b1ae');
        beam(x+14,y-36,z,x+mx,y+my,mz,.55,'#8e9d9d');
      }
      rod(14,-36,0,14,-39,17,.9,brass);bulb(14,-39,18,2.6,'#e0b897');
    }
  }
  // Distant silhouettes belong to the district, including the enclosed buildings.
  function horizon(id,stage,base,spacing){
    const x=(id+.5)*spacing,z=-365,r=random(id*23+stage*17),road=base-37;
    if(stage<2){cityBlock(id,1,stage,base,spacing);return}
    const steel='#596877',wall='#475765',lamp='#b8cabf',h=105+r*112;
    if(stage===2){
      box(x,road-h*.5,z,spacing*.92,h,48,wall,6,0,0,0,0,id);
      for(const dz of [-17,17])for(const side of [-1,1])
        beam(x+side*43,road-h,z+dz,x,road-h-24,z+dz,1.6,steel);
      for(let j=-2;j<3;j++)ball(x+j*12,road-h-6,z,13,15+r*6,11,j%2?'#657b72':'#526e6b');
    }else if(stage===3){
      const deck=road-7;
      box(x,road+1,z+48,spacing+.3,2,78,'#526f80',.79);
      box(x+12,road+.05,z+44,28,.3,1.2,'#bc907c',.6,.1);
      box(x-12,road+.05,z+60,16,.3,1.0,'#89a5a2',.6,.1);
      box(x,road+3,z,spacing+1,10,77,'#526f7a');box(x,deck-5,z,89,12,24,'#576677');
      for(let j=-1;j<=1;j++)box(x+j*20,deck-16,z,19,11,18,j%2?'#755e60':steel);
      box(x+26,deck-27,z,19,17,18,'#97a9a4');box(x+26,deck-38,z,23,5,21,steel);
      beam(x-27,deck-10,z,x-27,deck-56,z,.8,steel);beam(x-27,deck-54,z,x-5,deck-17,z,.4,steel);
    }else if(stage===4||stage===5||stage===6){
      const top=stage===6?-116:road-149-r*45;
      box(x,(top+road)/2,z,spacing+1,road-top,24,stage===4?'#625064':stage===5?'#746b60':'#596d7c');
      for(let y=top+10;y<road;y+=56){
        const lit=stage===4?'#af869e':stage===5?'#bfac8a':'#a5c9cf';
        box(x,y,z+14,71,20,3,steel);box(x,y,z+16,67,16,1,lit,.3,.3);
        for(const dx of [-23,0,23])box(x+dx,y,z+17,1.8,17,1,steel);
      }
    }else{
      const ht=Math.max(110,road-(105+r*195))+r*37;
      box(x,road-ht/2,z,60,ht,42,wall,6,0,0,0,0,id);
      box(x+5,road-ht-7,z,41,14,34,steel);beam(x+5,road-ht-14,z,x+5,road-ht-38,z,.8,lamp);
      for(const dx of [-14,18])box(x+dx,road-ht-2,z+17,2,4,2,steel);
      box(x+2,road-ht-4,z+17,34,.8,1,steel);
      if(id%3===0)ball(x+5,road-ht-40,z,2.1,2.1,2.1,'#f6a586',.2,1);
    }
  }
  // Rear architecture uses the same world coordinates and projection as the walkable route.
  // Each bay spans 184 units. Its footprint stays fixed through pans and floor changes.
  function rearBay(id,stage,road){
    const x=(id+.5)*184,z=-232,variation=random(id*17+stage),offset=variation*17;
    const concrete='#697879',trim='#899e9e',graphite='#344951';
    const deck=(y,width,tint)=>box(x,y,z,width,4,65,tint,4,0,0,0,0,3);
    if(stage===0||stage===1){
      const h=(stage===0?160:256)+offset*3,face=z+23;
      box(x,road-h/2,z,139,h,46,stage===0?'#8d7161':'#577570',6,0,0,0,0,id);
      const roof=road-h;deck(roof,148,concrete);
      for(let y=roof+28;y<road-15;y+=41){
        box(x-24,y,face+5,63,3,13,trim);
        box(x-24,y-7,face+10,65,1,1,graphite);
        for(const dx of [-54,6])box(x+dx,y-3,face+10,1,7,1,graphite);
      }
      if(stage===0){
        for(const dx of [-43,42])sign(x+dx,roof+36,face+8,12,44,dx<0?'#f6ac68':'#59c9c4',dx<0?0:1);
        part('tube',x-19,roof-12,z,25,22,25,'#a27c5b');
        part('cone',x-19,roof-25,z,28,6,28,graphite);
        for(let j=0;j<4;j++){
          const dx=-45+j*27;
          beam(x+dx,roof+29,face+6,x+dx+24,roof+33+(j%2)*3,face+6,.45,graphite);
          part('pad',x+dx+13,roof+36,face+7,6,8,5,j%2?'#d39361':'#bd675a',.2,.35);
        }
      }else{
        for(const dx of [-59,52])box(x+dx,road-h/2,face+5,3,h,4,'#93a7a2');
        for(let y=roof+40;y<road;y+=54)box(x+31,y,face+6,19,11,11,trim);
      }
    }else if(stage===2){
      const base=road-167-offset,crest=base-53;
      box(x,(base+road)/2,z,139,road-base,50,'#667f7e',6,0,0,0,0,id);
      deck(base,153,trim);
      for(const dz of [-25,25]){
        for(const dx of [-65,65]){
          box(x+dx,base-16,z+dz,3,32,3,trim);
          beam(x+dx,base-32,z+dz,x,crest,z+dz,1.45,'#acc1ab');
        }
      }
      beam(x,crest,z-25,x,crest,z+25,1.1,trim);
      // Narrow glazed panels enclose the rear roof pitch, with an open ventilation strip.
      for(const side of [-1,1])for(let bay=0;bay<3;bay++){
        const xx=x+side*34,zz=z-19+bay*16;
        box(xx,crest+10.8,zz,63,1.3,13.5,'#80a8ac',.82,.07,side*.312);
      }
      for(let j=-2;j<=2;j++){
        const px=x+j*20;box(px,base-3,z,18,6,14,'#956e51');
        ball(px,base-12-Math.abs(j),z,14,20+offset*.4,12,j%2?'#708a56':'#528264');
      }
    }else if(stage===3){
      const y=road-11,top=y-105-offset;
      box(x,road+5,z,185,9,88,'#496d77');
      for(const dz of [-25,20]){
        for(const dx of [-49,49])beam(x+dx,y,z+dz,x+dx*.79,top,z+dz,3,'#c79c68');
        box(x+8,top,z+dz,147,6,5,'#d6ad73');
      }
      box(x+27,top-5,z,17,11,46,'#8d795a');
      for(const dx of [23,31])beam(x+dx,top,z+5,x+dx,top+43,z+5,.55,graphite);
      box(x+27,top+48,z+5,34,11,15,'#9f695b');
      for(let j=-3;j<=3;j++)box(x+27+j*4,top+48,z+13,1.1,10,1,'#b08466');
      for(let j=0;j<5;j++){
        const ax=x-62+j*22;
        beam(ax,top-1,z+19,ax+21,top-10,z+19,.85,steel);
        beam(ax+21,top-10,z+19,ax+22,top-1,z+19,.85,steel);
      }
    }else if(stage===4){
      const height=240;box(x,road-height/2,z-23,185,height,12,'#70505f',4,0,0,0,0,1);
      for(const dx of [-75,75])for(let k=0;k<3;k++)
        part('pad',x+dx+5*k,road-height/2,z-9+k,8,height-4*k,13,k%2?'#9e465d':'#743346');
      if(Math.abs(id)%3===1){
        box(x,road-144,z-12,115,64,5,'#c8b8a7');
      }else{
        for(let j=-2;j<=2;j++){
          box(x+j*22,road-135,z-13,2,108,5,'#987a68');
          if(j%2===0){part('shade',x+j*22,road-137,z-7,9,6,6,'#e6b791',.35,.48);
            box(x+j*22,road-129,z-6,1.4,12,1.4,brass);}
        }
      }
      box(x,road-181,z-7,133,4,11,'#b69770');
      for(let j=0;j<3;j++){
        box(x,road-j*9,z+j*12,130,8,14,'#584451');
        for(let k=-2;k<=2;k++)part('pad',x+k*22,road-j*9-8,z+j*12,17,12,5,'#965261');
      }
    }else if(stage===5){
      const top=road-193-offset;
      box(x,road-105,z-39,185,210,8,'#716254',4,0,0,0,0,1);
      for(const dx of [-76,76])box(x+dx,(road+top)/2,z,5,road-top,10,'#73604b');
      box(x,top,z,183,6,12,'#b99a69');
      for(let j=0;j<3;j++){
        const px=x-54+j*53,y=road-68-(j%2)*29;
        box(px,y+23,z,42,18,36,'#5d746e');
        part('tube',px,y,z,37,36,37,'#c2b394',.28,0,0,0,Math.PI/2);
        part('tube',px,y,z+20,9,5,9,graphite,.6,0,0,0,Math.PI/2);
      }
    }else if(stage===6){
      const top=-80;box(x,(road+top)/2,z-30,185,road-top,11,'#526d78',4,0,0,0,0,7);
      for(const dx of [-58,-44,62])box(x+dx,(road+top)/2,z,7,road-top,8,'#97b3b7');
      for(let y=top+46;y<road;y+=88){
        box(x,y,z,181,3,15,'#779297');box(x+7,y-30,z,61,34,21,'#829b9d');
        for(const dx of [-6,20])part('tube',x+dx,y-30,z+11,21,2,21,graphite,.56,0,0,0,Math.PI/2);
        box(x+8,y-49,z+3,50,1,4,'#acdfed',.3,.7);
      }
    }else{
      const top=road-485-offset*9;
      for(const dz of [-18,18]){
        for(const side of [-1,1])beam(x+side*34,road,z+dz,x+side*4,top,z+dz,2,trim);
        for(let y=road;y>top+52;y-=52){
          const span=4+30*(y-top)/(road-top);
          beam(x-span,y,z+dz,x+span-2,y-52,z+dz,1.2,'#758d96');
        }
      }
      beam(x,top,z,x,top-31,z,.95,trim);ball(x,top-32,z,4,4,4,'#ff9a73',.2,1);
      for(let k=0;k<2;k++){
        const y=top+47+k*69;box(x,y+7,z,43,3,43,concrete);
        part('shade',x+17,y-5,z+21,23,6,23,'#c0bec0',.5,0,.5,0,1);
      }
    }
  }
  function loft(w,h){
    const floor=h*.865,back=-69,wx=w*.855,windowW=w*.25;
    const left=wx-windowW/2,right=wx+windowW/2;
    const walnut='#754b34',oak='#a17751',linen='#ddc6a1',sage='#77816a';
    const timber=(x,y,z,width,height,depth,tint=oak)=>box(x,y,z,width,height,depth,tint,10);
    const fabric=(x,y,z,width,height,depth,tint,tilt=0)=>part('pad',x,y,z,width,height,depth,tint,11,0,tilt);
    // Front-facing print and shelf inserts, plus textile surfaces on the bed and floor.
    const panel=(x,y,z,width,height,depth,tint,tile)=>box(x,y,z,width,height,depth,tint,9,0,0,0,0,tile);
    timber(w/2,floor+2,1,w*2,4,179,'#a37a54');
    for(let i=-1;i<=9;i++)box(w/2,floor+.01,-62+i*14,w*1.45,.15,.19,'#5f4534');
    box(left/2-10,37,back,left+20,125,5,'#c3a484');
    box((right+w+16)/2,37,back,w+16-right,125,5,'#d5ba98');
    box(wx,87,back,windowW,38,5,'#bc9c77');
    box(wx,-8,back,windowW,37,5,'#b99978');
    timber(w*.40,82,back+3,w*.83,26,2,walnut);
    for(let j=0;j<18;j++)timber(w*(j*.048),82,back+4.2,.45,25,1,'#997253');
    for(const side of [-1,1])timber(side<0?-4:w+4,40,-35,5,120,66,walnut);
    timber(w/2,5,back+4,w+11,4,5,walnut);
    for(let i=0;i<5;i++)timber(i*w/4,-.6,-32,3.1,5,77,walnut);
    // Deep window reveal, tied-back linen curtains and a cushioned window seat.
    for(const edge of [left,right])timber(edge,39,back+3,2,61,6,'#a17d55');
    timber(wx,38,back+2,1,59,4,'#a88a62');
    for(const y of [10,39,68])timber(wx,y,back+3,windowW+2,1.3,5.4,'#9c7955');
    for(let j=0;j<5;j++)timber(wx,13+j*1.8,back+5,windowW,1,2,'#b49670');
    beam(left-5,9,-59,right+5,9,-59,.52,brass);
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const x=(side<0?left:right)+side*(j*1.5-.8);
      fabric(x,37,-58+j*.45,2.9,54,.95,j%2?'#d0af89':'#ead4af',side*.022);
    }
    timber(wx,75,-58,windowW+5,14,16,'#916747');
    fabric(wx,66.1,-56,windowW+4,3.3,15,sage);
    for(const [off,tint,angle] of [[-.27,'#b67959',.14],[.12,'#cfb99a',-.09],[.30,'#636e60',-.16]])
      fabric(wx+windowW*off,61.4,-60,8.8,8.7,4,tint,angle);
    // A linen-covered daybed at the back leaves the cat's route open in front.
    const bedX=w*.525,bedW=Math.min(76,w*.294),bedZ=-49;
    timber(bedX,70,-62,bedW+4,29,3.2,walnut);
    for(let j=-3;j<=3;j++)timber(bedX+j*bedW/8,70,-60.2,.6,25,.7,'#b58b62');
    for(const side of [-1,1])timber(bedX+side*(bedW/2-2),floor-3.7,-37,3.1,7.4,4,walnut);
    timber(bedX,86,bedZ,bedW+2,7,26,walnut);
    fabric(bedX,79,bedZ,bedW,8.7,26.5,'#c9af8d');
    fabric(bedX,76.2,-47,bedW-1,7.2,24,'#d1b99b');
    for(const [offset,tint,angle] of [[-.26,'#777d65',-.10],[.03,'#d9bd92',.05],[.28,'#ac7057',.11]])
      fabric(bedX+offset*bedW,70.8,-56.2,bedW*.30,9.4,6.8,tint,angle);
    panel(bedX+bedW*.09,73.15,-45,bedW*.77,.9,16,'#dcc4a1',2);
    panel(bedX+bedW*.09,77.8,-36.7,bedW*.77,8.6,1.2,'#ddc7a6',2);
    fabric(bedX-bedW*.28,75.6,-40,bedW*.24,5.1,14,'#a45f4a',-.025);
    // Original print on paper, inset in a walnut frame.
    const artX=bedX,artW=Math.min(31,bedW*.50);
    timber(artX,38,back+4,artW+3.4,34,2,walnut);
    box(artX,38,back+5.1,artW+1.6,32.2,.5,'#e4cfad');
    panel(artX,38,back+5.5,artW-1.2,29.8,.4,'#e9d3ac',0);
    // The small clock and mail shelf occupy the quiet wall beside the bookcase.
    const clockX=w*.135,clockY=43;
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6,dx=Math.sin(angle),dy=Math.cos(angle);
      beam(clockX+dx*5,clockY+dy*5,back+5,clockX+dx*9,clockY+dy*9,back+5,.28,brass);
      ball(clockX+dx*9,clockY+dy*9,back+5,1.4,1.4,1.1,walnut);
    }
    ball(clockX,clockY,back+5,10,10,2,'#d8bc89');
    beam(clockX,clockY,back+6.2,clockX-2.6,clockY-1.4,back+6.2,.29,walnut);
    beam(clockX,clockY,back+6.2,clockX+1.6,clockY-3.5,back+6.2,.23,walnut);
    timber(clockX,66,back+6,21,1.2,6.4,walnut);
    for(let i=0;i<3;i++)box(clockX-4+i*.4,65-i*.8,back+6.5,6-i*.5,.77,4.4,['#63776a','#bb925c','#aa6751'][i]);
    part('orb',clockX+4.5,62.3,back+6.5,3.4,6,3.1,'#898c79',.26);
    function bookcase(cx,width,bays){
      const z=-59,top=17,bottom=84,dy=(bottom-top)/bays;
      timber(cx,(top+bottom)/2,z-3,width,bottom-top,3.6,'#61412e');
      for(const side of [-1,1])timber(cx+side*width/2,50.5,z,1.9,69,10,walnut);
      for(let i=0;i<=bays;i++)timber(cx,top+i*dy,z,width+1.7,1.4,10,oak);
      for(let i=0;i<bays;i++){
        const y=top+(i+.5)*dy,span=width-3;
        if((i+bays)%3===0){
          for(let j=0;j<4;j++){
            const bw=span*(.43+.08*random(i*4+j)),bx=cx-span*.18+j%2*.65,by=top+(i+1)*dy-1.8-j*1.65;
            box(bx,by,z+1,bw,1.55,4.8,['#795349','#7c8970','#b48a5f','#687273'][j]);
            box(bx+.15,by,z+3.42,bw-.55,.88,.08,'#c3ab88');
          }
          ball(cx+span*.32,top+(i+1)*dy-3.4,z+1,span*.21,5.2,4.1,'#a89e83',.35);
        }else panel(cx,y+.6,z-.45,span,dy-2.6,.8,'#b99b77',1);
        // A few volumes sit proud of the row and break its silhouette.
        if(i%2===0&&(i+bays)%3!==0){
          const px=cx+span*(i===0?.21:-.29);
          for(let j=0;j<3;j++)box(px+j*1.65,y+1.9,z+.65,1.45,dy*(.63-j*.05),3.1,['#8e694e','#695e54','#849083'][j],.25,0,j===2?.11:0);
        }
      }
    }
    bookcase(w*.28,Math.min(31,w*.14),4);
    bookcase(w*.684,Math.min(19,w*.073),3);
    const nightX=bedX-bedW*.5-8;
    timber(nightX,83,-48,13,10,12,walnut);
    for(const side of [-1,1])timber(nightX+side*4.6,90,-43,1.65,8,1.7,oak);
    box(nightX,82.7,-41.8,3.1,.55,.4,brass);
    ball(nightX,75,-48,4,5.4,4,'#a07543',.45);
    part('shade',nightX,70.2,-48,10,6.5,9,'#ffe0a8',.2,.5);
    ball(nightX,73.4,-47.4,5.4,.55,5,'#ffd69a',.2,.83);
    // Woven rug sits flush to the running surface, with short knotted ends.
    const rugX=w*.65,rugW=Math.min(140,w*.58),rugZ=9;
    panel(rugX,floor-.12,rugZ,rugW,.25,52,'#995839',3);
    for(const side of [-1,1])for(let j=-9;j<=9;j++)box(rugX+side*(rugW/2+.65),floor-.12,rugZ+j*2.7,1.5,.18,.55,'#c8ab82');
    // Keep a glimpse of the night market beyond the window.
    const sx=wx+windowW*.14,sy=53,sz=-121;
    sign(sx,sy,sz,5.6,18,'#d9a27d',0);
    const trayX=w*.595;
    box(trayX,floor-.7,-20,13,1.5,8,'#82665b');box(trayX,floor-1.5,-20,11.5,.65,6.6,'#c8ac8b');
    for(const dz of [-3.8,3.8])box(trayX,floor-1.7,-20+dz,13,2,.7,'#967d6c');
    for(const dx of [-6,6])box(trayX+dx,floor-1.7,-20,.7,2,8,'#967d6c');
    const perch=w*.69;
    for(const dx of [-4,4])for(const dz of [-2.8,2.8])box(perch+dx,floor-4,-24+dz,1.3,8,1.3,wood);
    part('pad',perch,floor-9,-24,14,2,10,'#927762',4,0,0,0,0,0);
    const plant=(x,y,z,size)=>{
      part('tube',x,y-size*2,z,size*5.3,size*4,size*5.3,'#a17758',.38);
      for(let j=0;j<11;j++){const a=j*2.4,l=(5+j%4)*size;
        beam(x,y-3*size,z,x+Math.sin(a)*l*.55,y-size*4-l,z+Math.cos(a)*l*.5,.2*size,'#708158');
        part('orb',x+Math.sin(a)*l*.5,y-size*4-l,z+Math.cos(a)*l*.5,2.2*size,5.8*size,.42*size,j%2?'#74945d':'#446e50',.12,0,Math.sin(a)*.75,a)}
    };
    plant(right-5,65,-58,1.10);plant(w*.34,floor,-38,1.75);
    plant(w*.704,floor,-43,1.75);
    // Upholstered armchair: legs, seed-stitch fabric, arms and loose cushion.
    const ax=w*.91,az=-37;
    for(const dx of [-8,8])for(const dz of [-5,5])box(ax+dx,floor-3,az+dz,2,6,2,wood,4,0,0,0,0,0);
    box(ax,floor-8,az,23,8,16,'#955641',4,0,0,0,0,2);
    part('pad',ax,floor-19,az-6.7,23,20,6.5,'#ad6c4a',4,0,0,-.12,-.12,2);
    for(const dx of [-10.5,10.5])part('pad',ax+dx,floor-12.4,az,4.8,8,18,'#a96d52',4,0,0,-.12,0,2);
    part('pad',ax,floor-12.1,az,18.5,4.4,16,'#b28262',4,0,0,-.12,0,2);
    box(ax+4,floor-13.5,az+3,7.7,.9,10,'#839a87',4,0,0,0,0,2);
    box(ax+4,floor-10.8,az+8,7.7,5.5,.9,'#839a87',4,0,0,0,0,2);
    // A bulb nested inside the folded shade casts warm local light.
    const lx=w*.82;part('tube',lx,floor-.7,-49,8,1.4,8,brass);beam(lx,floor-1,-49,lx,41,-49,.6,brass);
    part('shade',lx,42,-49,15,9,15,'#d9b18a',.26,.42);ball(lx,47,-49,5,1.4,5,'#ffd598',.1,1);
    for(const [x,r] of [[.565,2.8],[.59,2.45]]){
      part('tube',w*x,floor-1,-6,r*2,2,r*2,'#a99d85',.7);
      ball(w*x,floor-2,-6,r*1.65,.35,r*1.65,x===.565?'#8ac5c8':'#876545',.55);
    }
    const px=w*.89+4;box(px,floor-.8,-14,7,1.6,6,wood,4,0,0,0,0,0);
    part('tube',px,floor-9,-14,3.7,17,3.7,'#bc9c79',4,0,0,0,0,2);
    for(let k=0;k<9;k++)part('tube',px,floor-2-k*1.7,-14,3.95,.42,3.95,'#927451',.38);
    ball(w*.85+3,floor-1.05,6,2.2,2.2,2.2,'#d09178',.4);
  }
  function landmark(id,stage,base){
    const x=(id+.45)*160,z=-109,ground=base-38,rand=random(id*39+stage);
    const y=ground-20-rand*36;
    if(stage===0){
      const sx=x+12;
      box(sx,y-42,z,2.2,87,3,steel);beam(sx,y-75,z,sx+17,y-75,z,.95,steel);
      sign(sx+14,y-55,z+1,9,38,id%2?'#db8873':'#77c6bf',0);
    }else if(stage===1){
      for(const dx of [-42,42])box(x+dx,y-31,z,3.7,65,5,'#965844',4,0,0,0,0,0);
      box(x,y-62,z,95,3.7,8,'#b78455',4,0,0,0,0,0);
      for(let k=0;k<8;k++){
        const xx=x-43+k*12,yy=y-61+7*Math.sin(Math.PI*k/7);
        beam(xx,yy,z,xx+12,y-61+7*Math.sin(Math.PI*(k+1)/7),z,.48,steel);
        if(k%2===0){beam(xx,yy,z,xx,yy+3,z,.28,wood);ball(xx,yy+7,z,7.6,9,6.8,'#d98766',.18,.62);box(xx,yy+12,z,.8,3.5,.7,brass)}
      }
    }else if(stage===2){
      for(const zz of [z-32,z]){
        for(let j=0;j<8;j++){const a=Math.PI*j/8,b=Math.PI*(j+1)/8;
          beam(x+Math.cos(a)*61,y-26-Math.sin(a)*44,zz,x+Math.cos(b)*61,y-26-Math.sin(b)*44,zz,1.35,'#87aca1');
          if(zz===z)beam(x+Math.cos(a)*61,y-26-Math.sin(a)*44,z,x+Math.cos(a)*61,y-26-Math.sin(a)*44,z-32,.7,'#71988e');
        }
        for(const d of [-61,61])box(x+d,y-10,zz,2.7,34,4,'#66877b');
      }
      for(let j=0;j<7;j++){
        const xx=x-44+j*14,yy=y-20-random(id*19+j)*15;
        beam(xx,y,z-13,xx+3,yy,z-13,1.3,'#5b7151');
        for(let k=0;k<4;k++)part('orb',xx+(k%2?5:-3),yy+k*3,z-13,5.5,13,5,'#5c8a68',.19,0,k%2?.75:-.7);
      }
    }else if(stage===3){
      box(x-27,y-40,z,5,90,6,'#a28a68',4,0,0,0,0,3);
      beam(x-39,y-80,z,x+51,y-113,z,1.8,'#b5a17d');beam(x-33,y-91,z,x+51,y-113,z,1.15,'#9d9169');
      for(let j=0;j<8;j++)beam(x-36+j*10,y-83-j*3.7,z,x-26+j*10,y-92-j*2.5,z,.72,brass);
      beam(x+48,y-111,z,x+48,y-56,z,.47,steel);
      for(let j=0;j<4;j++){const xx=x-47+(j%3)*30,yy=y-Math.floor(j/3)*13;
        box(xx,yy,z+3,28,12,14,j%2?'#917163':'#62797a',4,0,0,0,0,3);
        for(let k=-11;k<13;k+=4)box(xx+k,yy,z+10.2,.8,10,.62,steel)}
    }else if(stage===4){
      for(let j=0;j<3;j++){const xx=x-33+j*30,ht=64+random(id*4+j)*65;
        box(xx,y-ht/2,z-j*8,18,ht,19,'#5b5266',6,0,0,0,0,id+j);
        part('cone',xx,y-ht-20,z-j*8,21,42,22,'#8c7299',.77,.08);
        box(xx+8,y-ht*.5,z+9-j*8,1,ht,1,'#ce8bc7',.35,.9)}
    }else if(stage===5){
      for(let j=0;j<3;j++){const xx=x-29+j*26;
        part('tube',xx,y-13,z,24,36,24,'#a89a89',.67);
        part('cone',xx,y-33,z,25,8,25,'#6d7880',.72);
        if(j!==1)part('tube',xx,y-49,z,5,35,5,'#896f5f',.72);
      }
      beam(x-44,y-11,z+13,x+49,y-11,z+13,2.6,'#9c8d70');
    }else if(stage===6){
      box(x,y-30,z-8,109,62,44,'#9aa89d',4,0,0,0,0,7);
      for(let j=0;j<3;j++){
        const xx=x-33+j*32;box(xx,y-18,z+14,22,33,3,'#77938e',4,0,0,0,0,3);
        part('tube',xx,y-67,z,17,14,17,'#85918a',.64);part('tube',xx,y-74,z,18,1.8,18,'#b8c3ba',.68);
      }
      beam(x-52,y-48,z+16,x+52,y-48,z+16,1.6,'#a6b5aa');
    }else{
      const height=94+rand*29;
      for(const zz of [z,z-13]){
        for(const side of [-1,1])beam(x+side*15,y,zz,x+side*1.5,y-height,zz,1.25,'#9d9681');
        for(let j=0;j<8;j++){const r=15-j*1.7;
          beam(x-r,y-j*height/8,zz,x+r-1.7,y-(j+1)*height/8,zz,.85,steel);
          beam(x+r,y-j*height/8,zz,x-r+1.7,y-(j+1)*height/8,zz,.73,steel);}
      }
      beam(x,y-height,z,x,y-height-18,z,.6,brass);ball(x,y-height-19,z,2.2,2.2,2.2,'#ff845e',.16,1.5);
      for(let j=0;j<2;j++){const xx=x-8+j*14,yy=y-height*.66-j*14;ball(xx,yy,z+3,12,10,3,'#a9a799',.77,0,.28,.46);beam(xx,yy,z+4,xx+3,yy-3,z+8,.38,brass)}
    }
  }
  function oppositeBlock(id,stage,road){
    const lot=142,x=id*lot,seed=random(id*31+stage*7),z=-119-seed*17;
    const industrial=[2,3,5,6,7].includes(stage);
    const w=lot*(.73+seed*.18),m=x+w/2,h=industrial?70+seed*96:135+seed*110;
    // A single paved plane runs from the opposite shop doors through Z=0.
    box(x+lot/2,road+2,-66,lot,4,166,'#888e84',4,0,0,0,0,4);
    // Continue the street towards the lens. Splitting the near paving into
    // strips keeps its ground-plane projection stable in the software renderer.
    for(let z=17;z<217;z+=40)box(x+lot/2,road+2,z+20,lot,4,40,'#7b8179',4,0,0,0,0,4);
    for(const z of [41,113]){
      box(x+lot*.63,road-.09,z,28,.16,.85,'#a9a18b');
      box(x+lot*.17,road-.09,z,8,.16,.85,'#a9a18b');
    }
    for(const offset of [18,88])box(x+offset,road-.12,-10,18,.16,1.1,'#ada688');
    box(x+lot*.44,road-.1,10,10,.18,4,'#475553');
    for(let j=-4;j<=4;j+=2)box(x+lot*.44+j,road-.21,10,.6,.1,3.4,'#95a09a');
    if(stage>1)return;
    box(m,road-h/2,z-16,w,h,33,'#838979',4,0,0,0,0,industrial?7:5);
    box(m,road+43,z-12,w,86,24,'#606b62',4,0,0,0,0,1);
    box(m,road-h,z,w+3,2.7,10,'#75786c',.54);
    const entranceX=x+w*.55;
    box(entranceX,road-18,z+1.8,w*.67,36,2.7,'#445953');
    for(const side of [-1,1]){
      box(entranceX+side*w*.21,road-19,z+4,w*.17,29,3,'#899c89');
      box(entranceX+side*w*.21,road-19,z+6,w*.18,1.4,3,steel);
    }
    box(entranceX,road-37,z+5,w*.70,2,10,'#647468',4,0,0,0,0,7);
    const rows=Math.floor((h-44)/27);
    for(let k=0;k<rows;k++){
      const yy=road-51-k*27;
      for(let j=0;j<3;j++){
        const xx=x+w*(.18+.29*j);
        box(xx,yy,z+1,15,12,2,'#324544');
        box(xx,yy,z+2.2,13,10,1,(j+k+id)%3?'#748b84':'#d2aa75',.38,(j+k+id)%3?.04:.27);
        box(xx,yy,z+3,.75,10.8,.75,'#65716a');
      }
      if(k%2===0){
        box(x+w*.28,yy+8,z+5,w*.41,1.3,9,steel);
        for(const xx of [x+w*.09,x+w*.28,x+w*.47])box(xx,yy+4,z+8.3,.65,7,.7,steel);
        box(x+w*.28,yy+.9,z+8.3,w*.4,.65,.7,'#829085');
      }
    }
    const sx=x+w*.88;
    beam(sx,road-82,z+2,sx,road-82,z+20,.78,steel);
    sign(sx,road-60,z+19,10,38,id%2?'#67dcbc':'#eda16c',(stage*2+1)%16);
    beam(x+4,road-h+1,z+3,x+4,road+4,z+3,1.4,'#84988a');
    for(let j=0;j<4;j++){
      const xx=x+lot*j/4,yy=road-76+Math.sin(j*Math.PI/4)*8;
      beam(xx,yy,z+13,xx+lot/4,road-76+Math.sin((j+1)*Math.PI/4)*8,z+13,.48,steel);
    }
  }
  return {loft,cityBlock,horizon,foreground,installation,rearBay,landmark,oppositeBlock};
}

// An authored room's zone follows the route when the expedition is mirrored.
function buildNeighborhoodArt({box,ball,part,beam}){
  return function(stage,r,zone,landmark){
    const x=r.x+r.w*.5,y=r.storeyY??r.y,z=-66,w=Math.min(r.w-4,160);
    const iron='#48565c',oak='#986e51',brass='#be9762',ice='#a5d3df',glass='#7aaba7';
    const B=(a,b,c,width,height,depth,tint,glow=0,tilt=0)=>box(x+a,y+b,z+c,width,height,depth,tint,.45,glow,tilt);
    const T=(a,b,c,d,h,tint,front=false)=>part('tube',x+a,y+b,z+c,d,h,d,tint,.46,0,0,0,front?Math.PI/2:0);
    const L=(a,b,c,d,e,f,rad,tint)=>beam(x+a,y+b,z+c,x+d,y+e,z+f,rad,tint);
    const arch=(span,height,c,tint)=>{
      for(let j=0;j<12;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
        L(span*Math.cos(a),-height*Math.sin(a),c,span*Math.cos(b),-height*Math.sin(b),c,1.5,tint)}
    };
    const shelves=(tint,stock)=>{
      for(const a of [-w*.4,w*.4])B(a,-23,0,2,46,18,iron);
      for(let j=0;j<3;j++){B(0,-2-j*15,0,w*.8,2,18,tint);
        for(let k=-2;k<=2;k++)B(k*w*.145,-7-j*15,0,9+(j+k+3)%3*2,8,10,stock)}
    };
    if(stage===0){
      if(zone===0)shelves(oak,'#ad835c');
      if(zone===1)for(let j=0;j<7;j++)B((j-3)*w/8,-42,j%2,w/8-.3,1.8,29,j%2?'#a16754':'#ddbe92',0,.04);
      if(zone===2)for(const d of [-1,1]){B(d*w*.28,-34,0,6,68,5,iron);B(d*w*.28,-44,5,11,25,3,d<0?'#7fd6cb':'#f6a176',.75)}
      if(zone===3){T(-15,-10,0,19,20,'#857968');for(const a of [8,28])L(a,0,0,a,-38,0,.8,iron);L(8,-33,0,37,-33,0,.8,iron)}
      if(landmark){arch(52,72,-13,brass);B(0,-63,-8,64,13,9,'#823e40');for(const d of [-1,1]){B(d*18,-63,-2,23,1,2,'#ffe1a4',1.3,d*.24);T(d*46,-38,-11,10,18,'#ee935a')}}
    }else if(stage===1){
      if(zone===0)for(let j=-2;j<=2;j++){B(j*w*.17,-27,-5,17,26,4,iron);B(j*w*.17,-26,-2,14,21,2,'#baae89',.14)}
      if(zone===1)for(const d of [-1,1]){B(d*w*.43,-29,-4,11,62,34,'#536761');L(d*w*.37,-61,12,d*w*.37,0,12,1.4,glass)}
      if(zone===2){B(0,-27,0,w*.8,2,21,oak);for(let j=-3;j<=3;j++)B(j*w*.12,-32,10,1,10,1,iron);B(0,-37,10,w*.75,1,1,iron)}
      if(zone===3||landmark){const h=landmark?39:16;for(const d of [-1,1])L(d*h*.44,0,0,d*h*.38,-h*.8,0,1.6,iron);
        T(0,-h*1.18,0,h*1.22,h,'#899a8c');for(const f of [.83,1.45])T(0,-h*f,0,h*1.27,2,brass);part('cone',x,y-h*1.81,z,h*1.36,h*.3,h*1.36,iron)}
    }else if(stage===2){
      if(zone===0)for(let j=-3;j<=3;j++){B(j*15,-3,0,13,6,15,oak);ball(x+j*15,y-11,z,10,12+(j+3)%3*4,10,'#74975e')}
      if(zone===1){for(const d of [-1,1]){L(-w*.46,-21,d*9,w*.46,-21,d*9,.8,glass);for(let j=-3;j<4;j++)L(j*w*.13,-1,d*9,j*w*.13,-21,d*9,.65,iron)}}
      if(zone===2||landmark){const h=landmark?66:36,span=landmark?65:35;
        for(const c of [-25,-7,11])arch(span,h,c,glass);
        for(let j=1;j<8;j++){const a=j*Math.PI/8;L(span*Math.cos(a),-h*Math.sin(a),-25,span*Math.cos(a),-h*Math.sin(a),11,.8,'#c2d4bb')}
        B(0,-h-1,-6,15,3,38,brass)}
    }else if(stage===3){
      if(zone===0)for(let j=0;j<5;j++){const a=(j%3-1)*30,b=-9-Math.floor(j/3)*17;B(a,b,0,29,16,24,j%2?'#9b6657':'#678789');for(let k=-2;k<=2;k++)B(a+k*5,b,12,1,14,1,iron)}
      if(zone===1){B(0,-34,0,w*.7,4,9,brass);for(const a of [-24,24])L(a,-35,0,a,-11,0,.7,iron);B(0,-9,0,54,3,12,iron)}
      if(zone===2){for(const a of [-33,27]){T(a,-4,4,8,8,iron);L(a,-6,4,a+21,-3,-15,.68,oak)}B(0,-1,-36,w,2,45,'#4e727f')}
      if(zone===3||landmark){for(const c of [-20,8]){for(const d of [-1,1])L(d*56,0,c,d*42,-74,c,2.4,brass);B(11,-76,c,142,6,6,brass)}
        B(22,-78,-6,20,9,34,iron);for(const a of [17,27])L(a,-75,4,a,-44,4,.6,iron);B(22,-44,4,24,3,8,brass)}
    }else if(stage===4){
      if(zone===0){B(0,-12,0,55,24,15,oak);for(const a of [-24,0,24])B(a,-33,0,2,20,3,brass);B(0,-46,0,61,5,12,'#a56459')}
      if(zone===1)for(let j=-3;j<=3;j++){B(j*16,-7,1,13,12,3,'#955269');B(j*16,-2,6,13,3,9,'#854957')}
      if(zone===2){B(0,-19,6,w*.78,11,9,'#77515f');B(0,-26,6,w*.8,2,11,brass);for(let j=-4;j<=4;j++)B(j*w*.084,-19,11,1,8,1,brass)}
      if(zone===3)for(const a of [-19,18]){T(a,-32,0,22,6,iron,true);for(let j=0;j<3;j++)B(a,-32,4,1.4,18,1,brass,0,j*Math.PI/3)}
      if(landmark){B(0,-41,-15,90,52,5,'#d9c6a1',.15);for(const d of [-1,1])for(let j=0;j<4;j++)B(d*(47+j*4),-37,-7+j,5,72-j*4,8,j%2?'#893d50':'#652f44');arch(58,77,-18,brass)}
    }else if(stage===5){
      if(zone===0)for(let j=0;j<5;j++)T((j%3-1)*23,-10-Math.floor(j/3)*18,0,19,20,'#c4b699',true);
      if(zone===1||landmark){const k=landmark?1.5:1;B(0,-12*k,-5,73*k,23*k,24,iron);
        for(const [a,b,d] of [[-23,-31,27],[4,-21,14],[25,-37,22]]){T(a*k,b*k,0,d*k,22,'#cec2a6',true);T(a*k,b*k,12,d*.23*k,3,brass,true)}
        B(-10*k,-34*k,0,27*k,1.5,19,'#e2d2af',0,.34);B(16*k,-33*k,0,28*k,1.5,19,'#e2d2af',0,-.45)}
      if(zone===2){B(0,-9,0,w*.78,4,16,iron);for(let j=-4;j<=4;j++)T(j*w*.08,-9,7,5,5,'#a5997a',true)}
      if(zone===3)for(let j=-2;j<=2;j++){B(j*15,-7,0,14,14,16,'#b89e79');B(j*15,-7,8,.9,14,1,oak)}
    }else if(stage===6){
      if(zone===0)shelves(iron,'#86a4ae');
      if(zone===1){shelves(ice,'#a0b9bb');for(let j=-4;j<=4;j++)part('cone',x+j*w*.08,y-38,z+10,3,8+(j+4)%4*2,3,ice,.42,0,Math.PI)}
      if(zone===2){for(const a of [-28,0,28]){T(a,-18,0,18,30,'#92a5a9');L(a,-33,0,a,-42,0,1.8,ice)}L(-28,-42,0,28,-42,0,1.8,ice)}
      if(zone===3||landmark){T(0,-31,0,36,58,'#647b85');for(let j=0;j<6;j++)T(0,-8-j*9,0,39,2,j%2?ice:iron);
        for(const d of [-1,1]){B(d*11,-30,17,2,44,2,'#b1f4ef',1);L(d*15,-53,0,d*31,-65,-9,2,ice)}}
    }else{
      if(zone===0)shelves('#596871','#75949b');
      if(zone===1)for(const d of [-1,1]){L(d*34,0,0,d*22,-68,0,2.2,iron);L(d*30,-12,0,-d*25,-48,0,1.2,brass)}
      if(zone===2){B(0,-1,0,w*.65,3,20,iron);L(-26,0,0,-18,-24,0,1,iron);part('shade',x-16,y-28,z,28,8,28,'#a6b1ad',.55,0,.5,0,1)}
      if(zone===3||landmark){const cy=-62;for(let j=0;j<20;j++){const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
        L(44*Math.cos(a),cy+20*Math.sin(a),-10+10*Math.sin(a),44*Math.cos(b),cy+20*Math.sin(b),-10+10*Math.sin(b),1.65,'#bdaf9e');
        if(j%2===0)L(0,cy+9,-19,44*Math.cos(a),cy+20*Math.sin(a),-10+10*Math.sin(a),.75,iron)}
        for(const d of [-1,1])L(d*23,0,-14,0,cy,-14,2.2,iron);B(0,-76,-10,2,25,2,brass);ball(x,y-90,z-10,4,4,4,'#f6ac80',.3,1)}
    }
    if(landmark&&stage===5){
      T(-46,-35,4,40,9,iron,true);T(-46,-35,10,6,3,brass,true);
      for(let j=0;j<5;j++)B(-46,-35,9,1.8,35,2,brass,0,j*Math.PI/5);
    }
    if(landmark&&stage===6){
      for(let j=0;j<18;j++){const a=j*Math.PI/5,b=(j+1)*Math.PI/5;
        L(21*Math.cos(a),-9-j*2.8,21*Math.sin(a),21*Math.cos(b),-11.8-j*2.8,21*Math.sin(b),1.25,ice)}
    }
    if(landmark&&stage===7){
      arch(27,83,-26,brass);T(0,-72,-23,18,5,'#c9b783',true);
      ball(x,y-72,z-19,9,9,5,'#ffdbac',.3,.8);
    }
  };
}
