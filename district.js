// Each occupied cell is a traversable chamber. Vertical neighbours share a
// stairwell; horizontal neighbours are joined by a short, jumpable street.
const legacyDistricts = [
  [' R.K', ' .F.', 'P..E'],
  ['K..R ', '.F..E', 'P... '],
  ['  R.E', 'K.F..', '. .. ', 'P..K '],
  ['R..K ', '..F.E', 'K. ..', 'P... '],
  [' E..R', 'K.F .', '. ..K', 'P... '],
  ['.K.. E', '..F...', 'R. ..K', 'P.... '],
  ['E.. R.', '. .K..', 'K.F. .', 'P.....'],
  ['K.. ..E', '..F.. .', '. R..K.', 'P..... ']
];
// The bay spacing, vertical pitch and access pattern are specific to each district.
const districts=[
 ['   RE','  K. ',' KF. ','P..  '],
 ['KR E','.. K',' F..','K. .','P.. '],
 [' R.   KE',' ..   ..',' K.F... ','P..  .. '],
 ['  R.  K.   ',' ...  ..  K','P..K.F....E'],
 ['  R  ',' KFK ','P...E'],
 [' K.   R.   K',' .... ... ..','P..F.......E'],
 ['P.R ',' ..K',' KF.',' .. ','K.. ',' .E '],
 ['  E ',' K..',' .R ',' ..K',' F. ',' .. ','K.. ','P.  ']
];
// A stall, courtyard, printing line and loading apron have different footprints.
const bayWidths=[
 [134,172,145,188,148], [116,154,128,161], [188,223,166,243,182,226,165,181],
 [224,340,237,290,351,246,304,252,327,286,212], [128,146,264,146,132],
 [221,274,190,247,302,211,284,187,276,221,263,193], [148,192,139,168], [136,209,218,151]
];
const neighborhoodNames=[
 ['商业街','雨棚街','霓虹十字街','屋顶'],
 ['居民楼','狭窄天井','住宅夹层','屋顶水箱'],
 ['露天苗圃','空中连廊','中央玻璃温室'],
 ['货柜区','装卸区','临海区','搬运者泊位'],
 ['门厅','放映大厅','二楼包厢','放映机室'],
 ['原料仓库','轮转机组','传送区','成品区'],
 ['冷藏仓库','冻结货架','地下制冷设备','制冷核心'],
 ['通信设备区','钢结构高塔','云层维修平台','天穹天线阵']
];
function neighborhood(stage,row,col,rows,cols,mark){
 const top=row===0,bottom=row===rows-1;
 switch(stage){
 case 0:return top?3:mark==='F'||col===2?2:bottom?0:1;
 case 1:return top?3:bottom?0:col===1||col===2?1:2;
 case 2:return mark==='R'||(top&&col<3)?2:col>=3&&col<=5?1:0;
 case 3:return mark==='E'?3:col<4?0:col<7?1:2;
 case 4:return top?3:row===1?2:col<2?0:1;
 case 5:return Math.min(3,Math.floor(4*col/cols));
 case 6:return row===rows-1?3:row>=3?2:row>=1?1:0;
 default:return top?3:row<3?2:row<6?1:0;
 }
}
const storeys=[63,86,80,65,68,64,88,82];
let roomWidth=154,roomHeight=82;
let district=null, camY=0;
function buildDistrict(){
  const modern=typeof run==='undefined'||run.regionVersion===2;
  roomHeight=modern?storeys[level]:82;
  const rows=(modern?districts:legacyDistricts)[level], cols=Math.max(...rows.map(row=>row.length));
  const mirror=stageRng()<.5, rooms=[], floors=[], fish=[];
  const widths=modern?bayWidths[level].slice():Array(cols).fill(154);
  const quality=modern&&(typeof run==='undefined'||run.edition===21);
  if(quality&&[2,3,5].includes(level)){
    // Shorten transit bays while retaining the full footprint of the landmarks and boss arena.
    for(let i=1;i<widths.length-1;i++)if(i%3!==0)widths[i]=Math.max(148,Math.round(widths[i]*.81));
  }
  if(mirror)widths.reverse();
  const edges=[0];for(const width of widths)edges.push(edges[edges.length-1]+width);
  roomWidth=edges[cols]/cols;
  rows.forEach((line,row)=>Array.from(line).forEach((mark,col)=>{
    if(mark===' ')return;
    const column=mirror?cols-1-col:col;
    const x=edges[column]+5+Math.floor(stageRng()*6), y=74+row*roomHeight;
    const w=widths[column]-22-Math.floor(stageRng()*8);
    rooms.push({column,row,mark,x,y,w,zone:neighborhood(level,row,col,rows.length,cols,mark)});
  }));
  // Spawn is index zero and the exit is last, matching checkpoint semantics.
  const place=room=>room.mark==='P'?-1:room.mark==='E'?1:0;
  rooms.sort((a,b)=>place(a)-place(b));
  district={rooms,cols,edges,rows:rows.length,width:edges[cols],height:74+(rows.length-1)*roomHeight+66,
    modern,quality,required:rooms.filter(r=>r.mark==='K').length,lit:0};
  const focus=['F','R','R','E','F','F','E','E'][level];
  rooms.find(r=>r.mark===focus).landmark=true;
  for(const room of rooms){
    const {x,y,w,mark,row,column}=room;
    const index=floors.length;
    let style=mark==='F'?'F':'.';
    if(mark==='.' && level>=2 && stageRng()<.24) style=level>=4&&stageRng()<.5?'H':'S';
    room.floor=index;
    floors.push({type:style,base:x,x,y,w,crack:-1,room});
    if(!['P','F','E'].includes(mark)){
      fish.push({index,high:false,taken:false});
      const loot={K:'seal',R:'relic'}[mark];
      if(loot)treasures.push({x:x+w*.67,y:y-14,type:loot,room,taken:false});
      else if(stageRng()<.25)treasures.push({x:x+w*.32,y:y-12,type:'cache',taken:false});
      if(mark==='K'||stageRng()<.42+level*.035){
        const roll=stageRng(),kind=level>1&&roll>.7?'turret':level&&roll>.38?'rotor':'rover';
        enemies.push({kind,home:index,x:x+w*.5,y:y-7,phase:stageRng()*6.28,fire:1.5,flash:0});
      }
    }
    if(!rooms.some(r=>r.column===column&&r.row===row-1))continue;
    const flip=stageRng()<.5;
    for(let j=1;j<=2;j++){
      const base=modern?x+w/2+((j===1)===flip?-40:-7):x+((j===1)===flip?18:w-62);
      const type=j===2&&level>=3&&stageRng()<.22&&(!modern||level===5)?'M':'U';
      floors.push({base,x:base,y:y-j*roomHeight/3,w:48,type,crack:-1,host:room,hostStep:j});
    }
  }
  // The exit can have a stairwell above it, so resolve its index explicitly.
  district.exit=rooms.find(r=>r.mark==='E');
  if(modern){
    const relic=treasures.find(t=>t.type==='relic');
    if(relic)relic.piece=0;
    const candidates=rooms.filter(r=>r.mark==='.'||r.mark==='K');
    for(let piece=1;piece<4;piece++){
      const room=candidates[Math.floor((piece-.5)*candidates.length/3)];
      treasures.push({type:'souvenir',piece,x:room.x+room.w*.21,y:room.y-13,taken:false});
    }
  }
  return {platforms:floors,items:fish};
}
function isExit(index){return rogue?index===district.exit.floor:index===streetRoute.original-1}
function paintChamberWalls(s){
 for(const room of district.rooms){
  const x=room.x-cam,y=room.y,w=room.w;
  if(x+w<0||x>W||y<camY||y-roomHeight>camY+H)continue;
  g.globalAlpha=.68;
  const top=y-67;
  rect(x+4,top,w-8,3,s.wall);
  for(const col of [x+6,x+w-13]){
   rect(col,top,5,64,s.mid);rect(col-2,top+2,9,4,s.wall);
   line(col+2,top+18,col+17,top+4,s.wall);
  }
  if(room.row>0){
   rect(x+20,top+7,w-40,41,s.wall);
   for(let k=27;k<w-31;k+=18){rect(x+k,top+13,11,23,s.mid);rect(x+k+4,top+13,2,23,s.wall)}
  }
  g.globalAlpha=1;
  if(room.mark==='K'||room.mark==='E'){
   const label=room.mark==='K'?'灯芯室':'灯门';
   g.fillStyle=room.mark==='K'?'#ffda99':'#afeccf';g.font='bold 8px sans-serif';g.fillText(label,x+13,top+14);
  }
 }
}
function paintChamber(r,s){
  const {room}=r,x=r.x-cam,y=r.y;
  // Shallow beams leave the passages below visible and playable.
  rect(x,y,r.w,3,s.trim);rect(x+1,y+3,r.w-2,6,s.wall);
  for(let k=6;k<r.w-5;k+=16){rect(x+k,y+4,7,2,s.mid);rect(x+k,y+8,2,4,s.wall)}
  const gx=x+r.w*.67;
  if(r.type==='H')for(let k=-7;k<=7;k+=7)peak(x+r.w*.5+k,y-9,4,9,'#ff807e');
  if(r.type==='S'){rect(x+r.w-37,y-4,21,3,'#8bf0b8');line(x+r.w-34,y-1,x+r.w-22,y-5,s.trim)}
  if(room.mark==='E'){
    const active=district.lit===district.required,c=active?'#a5ffd1':'#e9af87';
    rect(gx-13,y-30,27,30,s.wall);rect(gx-12,y-30,25,2,c);
    rect(gx-12,y-29,2,29,c);rect(gx+11,y-29,2,29,c);
    for(let j=0;j<4;j++)rect(gx-9+j*5,y-27,active?1:3,26,active?s.mid:'#937e88');
    disc(gx,y-34,3,c);
  }else if(room.mark==='F'){
    rect(x+21,y-28,2,28,s.trim);rect(x+23,y-27,14,8,'#c9fc9a');
  }else if(room.mark==='K'||room.mark==='R'){
    const c=room.mark==='K'?'#ffc979':'#d0a4f1';
    rect(gx-9,y-4,18,4,s.mid);rect(gx-7,y-5,14,2,c);
  }else{
    rect(x+4,y-12,2,12,s.far);rect(x+4,y-13,22,1,s.far);rect(x+24,y-13,2,13,s.far);
  }
}
function paintSurvey(){
  const map=$('survey'),ctx=map.getContext('2d');
  const cw=14,ch=9,ox=4,oy=4;
  const width=district.cols*cw+ox*2,height=district.rows*ch+oy*2;
  if(map.width!==width||map.height!==height){map.width=width;map.height=height}
  ctx.clearRect(0,0,width,height);
  for(const r of district.rooms){
    const x=ox+r.column*cw,y=oy+r.row*ch;
    ctx.fillStyle='#736780';ctx.fillRect(x,y,12,6);
    if(r.mark==='E'||r.mark==='K'||r.mark==='F'||r.mark==='R'){
      ctx.fillStyle={E:'#b1f4d1',K:'#ffca7a',F:'#ccee95',R:'#d0a4f1'}[r.mark];
      if(r.mark==='K'&&r.collected)ctx.fillStyle='#907d68';
      ctx.fillRect(x+4,y+1,4,4);
    }
  }
  const col=Math.max(0,district.edges.findIndex((right,i)=>i>0&&player.x<right)-1);
  const x=ox+(col+(player.x-district.edges[col])/(district.edges[col+1]-district.edges[col]))*cw,y=oy+((player.y-74)/roomHeight)*ch+3;
  ctx.fillStyle='#fff';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);
}
