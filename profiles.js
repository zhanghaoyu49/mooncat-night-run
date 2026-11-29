// Keep the wallet, equipment and expedition together so settlement is one write.
const slotPrefix='mooncat-night-home-slot-';
function readLocal(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function newProfile(){
  return {fish:0,tokens:0,scrap:0,workshop:{},module:'',machineLog:{},owned:['ginger','mat','empty'],skin:'ginger',bed:'mat',display:'empty',
    nest:0,interior:'wood',showModule:true,exhibits:[],regionClears:[],firstPass:{},bossWins:{},keepsakes:[],exhibit:null,firstClear:false,collar:'plainCollar',head:'plainHead',pack:'plainPack',
    training:{reach:0,roll:0,supply:0},trainingXP:0,trainingPoints:1,album:[],records:[],expedition:null,trips:0,receipt:null,version:0};
}
const volatileSlots=new Map();
function loadSlot(number){
  if(volatileSlots.has(number))return volatileSlots.get(number);
  const stored=readLocal(slotPrefix+number,null);
  if(stored)return catalogueSlot(Object.assign(newProfile(),stored));
  const slot=newProfile();
  if(number===1){
    slot.album=readLocal('mooncat-album',[]);
    slot.records=readLocal('mooncat-routes-v2',[]);
    const old=readLocal('mooncat-expedition',null);
    if(old&&Number.isInteger(old.seed)&&Number.isInteger(old.stage)&&old.stage>=0&&old.stage<8&&old.hp>0&&old.perks)slot.expedition=old;
  }
  return catalogueSlot(slot);
}
let slotNumber=Number(readLocal('mooncat-active-home',1));
if(![1,2,3].includes(slotNumber))slotNumber=1;
let profile=loadSlot(slotNumber), storageWarning='';
function writeSlot(){
  try{
    const latest=readLocal(slotPrefix+slotNumber,null);
    if(latest&&latest.version!==profile.version){
      profile=loadSlot(slotNumber);
      enterHome(false);
      homeMessage('另一个标签页已更新这个存档，已载入最新进度。');
      return false;
    }
    profile.version++;
    localStorage.setItem(slotPrefix+slotNumber,JSON.stringify(profile));volatileSlots.delete(slotNumber);storageWarning='';
  }catch{
    profile.version--;volatileSlots.set(slotNumber,profile);
    storageWarning='浏览器未允许保存，当前进度仅在本页有效。';
  }
  return true;
}
const goods=[
  {id:'heart',type:'buff',name:'护心项圈',desc:'每次出发多一颗生命。',fish:8},
  {id:'magnet',type:'buff',name:'寻物铃',desc:'扩大鱼干与街区藏品的拾取范围。',fish:5,tokens:1},
  {id:'claw',type:'buff',name:'磨爪石',desc:'每次出发，爪击伤害加一。',fish:12,tokens:1},
  {id:'ginger',type:'skin',name:'银虎斑折耳',desc:'银灰回纹、白胸白爪，琥珀眼和贴头的小折耳。',color:'#c6c4c2'},
  {id:'mist',type:'skin',name:'雾蓝短绒',desc:'蓝灰背毛与珍珠色白爪。',fish:9,color:'#809aae'},
  {id:'rust',type:'skin',name:'栗色玳影',desc:'深栗毛色与暖褐虎纹。',fish:8,color:'#a66f50'},
  {id:'plainCollar',type:'collar',name:'卸下项圈'},{id:'plainHead',type:'head',name:'卸下头饰'},{id:'plainPack',type:'pack',name:'卸下背饰'},
  {id:'bellCollar',type:'collar',name:'黄铜铃项圈',desc:'墨绿织带配一枚铜铃。',fish:6,color:'#a3b283'},
  {id:'nightPin',type:'head',name:'月牙耳夹',desc:'别在右耳边的银月。',tokens:1,color:'#dfcfb4'},
  {id:'fieldPack',type:'pack',name:'巡街地图卷',desc:'两道皮绳固定一卷帆布地图。',scrap:5,color:'#c1976b'},
  {id:'dawnCrown',type:'head',name:'黎明频标',desc:'天穹之眼首胜纪念，银色双翼之间亮起晨星。',gate:'eye',color:'#ffe5b2'},
  {id:'dawnEye',type:'display',name:'初晓接收器',desc:'来自塔顶的核心，把第一缕晨光带回阁楼。',gate:'eye',color:'#f6c993'},
  {id:'dockDisplay',type:'display',name:'港湾纪念吊钩',desc:'首次击败港湾搬运者可领取。',gate:'loader',color:'#e8b45f'},
  {id:'ink',type:'skin',name:'夜墨',desc:'炭黑毛色，银灰色下颌。',fish:6,color:'#454657'},
  {id:'snow',type:'skin',name:'初雪',desc:'象牙白毛色，浅灰色耳尖。',fish:5,tokens:1,color:'#e6dfda'},
  {id:'courier',type:'skin',name:'末班信使',desc:'奶油毛色、朱红信差包，替失联街区送信。',scrap:6,color:'#d66a49'},
  {id:'welder',type:'skin',name:'黄铜焊工',desc:'烟灰虎斑，额头戴着一副黄铜护目镜。',scrap:10,color:'#cd9c55'},
  {id:'aurora',type:'skin',name:'极光巡夜',desc:'蓝灰短毛，青色信标沿背脊依次亮起。',scrap:15,color:'#7de5db'},
  {id:'orchid',type:'skin',name:'兰花电台',desc:'淡紫银斑，领间系着旧电台的紫罗兰领结。',scrap:12,color:'#bc91d4'},
  {id:'cratebed',type:'bed',name:'邮务周转箱',desc:'拆下箱盖，铺上厚厚的红格软垫。',scrap:5,color:'#c67463'},
  {id:'coilbed',type:'bed',name:'线圈暖窝',desc:'铜线圈围住墨绿色圆垫，边缘留出入口。',scrap:12,color:'#ae956a'},
  {id:'radio',type:'display',name:'短波收音机',desc:'黄铜旋钮和伸缩天线，接收远处的街区广播。',scrap:4,color:'#dcaa6b'},
  {id:'orrery',type:'display',name:'齿轮星仪',desc:'用废弃转子制作，两颗小行星绕灯芯公转。',scrap:9,color:'#8acbc8'},
  {id:'lens',type:'display',name:'退役光眼',desc:'从机壳拆下的红镜头，装在回收支架上。',scrap:6,color:'#e39583'},
  {id:'mat',type:'bed',name:'旧地垫',desc:'第一次回家时留下的软垫。',color:'#89664f'},
  {id:'velvet',type:'bed',name:'莓红绒窝',desc:'圆绒靠枕围着厚厚的床沿。',fish:4,color:'#ad566d'},
  {id:'capsule',type:'bed',name:'月港睡舱',desc:'带青色夜灯的金属猫床。',fish:8,tokens:1,color:'#78d9cf'},
  {id:'empty',type:'display',name:'留白',desc:'把窝边的位置空出来。'},
  {id:'fern',type:'display',name:'蕨类盆栽',desc:'一盆从废弃花房带回的绿意。',fish:3,color:'#80b389'},
  {id:'beacon',type:'display',name:'微型灯塔',desc:'在窗边亮起的一盏港口信标。',fish:3,tokens:1,color:'#ffba72'}
];
let previewGood=null;
function appearance(type){return previewGood?.type===type?previewGood.id:profile[type]}
function coat(){
  const colors={mist:['#849daa','#d5e3e3','#5a7385'],rust:['#aa7859','#eed2a9','#614b4d'],courier:['#e2c299','#fbdfae','#957052'],welder:['#716e6d','#cac1a9','#393d42'],
    aurora:['#607789','#afcbd3','#334455'],orchid:['#b29cb4','#e7d4da','#77637f']};
  return colors[appearance('skin')]||(appearance('skin')==='ink'?['#494956','#b5b7bb','#32313b']:appearance('skin')==='snow'?['#ece4d9','#fff3db','#a5a3a4']:['#c6c4c2','#f7f4ee','#575757']);
}

const interiors={
 wood:{name:'日式原木',timber:'#b49470',fabric:'#a0ad88',light:'#ffcf98'},
 neon:{name:'霓虹机械',timber:'#526872',fabric:'#667998',light:'#75ead9'},
 garden:{name:'植物花园',timber:'#8c8261',fabric:'#6f9e77',light:'#cae69b'},
 cinema:{name:'复古影院',timber:'#75564c',fabric:'#a45763',light:'#f4bd8b'}
};
const nestNames=['雨巷阁楼','温暖小窝','屋顶维修站','月光之家'];
const nestCosts=[{fish:8,scrap:4},{fish:16,scrap:12,tokens:2},{fish:24,scrap:20,tokens:4}];
const keepsakes=[
 ['霓虹铃','鱼铺灯箱','夜市铜牌','调味罐'],['灯笼结','窗台水箱','青砖门牌','黄铜弯管'],
 ['玻璃叶','温室苗床','园丁胸针','种子瓶'],['潮汐锚','微缩货箱','船籍铭牌','信号浮筒'],
 ['紫晶簇','袖珍放映机','首映票章','胶片罐'],['纸风车','小型铅字盘','印坊徽记','油墨滚筒'],
 ['雪花针','霜纹冰盒','冷库温标','制冷芯管'],['电台徽章','微缩收音台','塔顶频标','真空电子管']
];
const districtTints=['#e79a6b','#7cb5a8','#94c580','#d9af5a','#cc86b2','#c29c71','#9edbec','#b99dd7'];
function catalogueSlot(slot){
 const known=slot.regionClears||[];
 // Earlier expeditions and classic records provide evidence of completed gates.
 // The old firstClear flag also fired at the first district; it cannot prove a final clear.
 const past=Math.max(slot.expedition?.stage||0,(slot.receipt?.stage||1)-1);
 for(let i=0;i<8;i++)if(i<past||Number.isFinite(slot.records?.[i]))if(!known.includes(i))known.push(i);
 slot.regionClears=known;
 slot.exhibits=Array.from({length:8},(_,i)=>{
   const id=slot.exhibits?.[i]??(Number.isInteger(slot.exhibit)&&Math.floor(slot.exhibit/4)===i?slot.exhibit:null);
   return Number.isInteger(id)&&Math.floor(id/4)===i&&slot.keepsakes?.includes(id)?id:null;
 });
 if(slot.bossWins?.eye)for(const id of ['dawnCrown','dawnEye'])if(!slot.owned.includes(id))slot.owned.push(id);
 for(const id of ['plainHead','plainCollar','plainPack'])if(!slot.owned.includes(id))slot.owned.push(id);
 slot.keepsakes??=[];
 for(const stage of slot.album)if(!slot.keepsakes.includes(stage*4))slot.keepsakes.push(stage*4);
 return slot;
}
function medals(){
 const count=profile.keepsakes.length, kills=Object.values(profile.machineLog).reduce((a,b)=>a+b,0);
 return [['初次归航',profile.firstClear],['港湾解放',profile.bossWins.loader],['黎明广播',profile.bossWins.eye],['拆机能手 · 50 台',kills>=50],['街区藏家 · 首套',keepsakes.some((_,i)=>[0,1,2,3].every(n=>profile.keepsakes.includes(i*4+n)))],['全城珍藏',count===32]];
}
