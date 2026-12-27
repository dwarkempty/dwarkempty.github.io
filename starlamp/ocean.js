// 远航委托的来信，与主线剧情进度独立。
const waters=[
 [
  "风邮屿",
  0,
  8,
  "顺风时，邮船一早就能到。今天过了晌午，还没听见船笛。",
  "礁滩上挂着一排湿漉漉的邮袋。先把信晾干，封蜡可别碰碎了。",
  "最后一封寄到磨坊。信封上歪歪扭扭画着风车，邮差看一眼就知道送到哪儿。"
 ],
 [
  "玻璃雨庭",
  2,
  10,
  "雨打在玻璃顶上，药圃里几乎听不见人说话。",
  "排水沟藏着一窝水滴史莱姆。给它们留一条通向池塘的路。",
  "药苗保住了。园丁托我带一包晒干的薄荷叶给你。"
 ],
 [
  "鲸骨栈桥",
  3,
  9,
  "鲸骨栈桥的木板松了，北边的渔船要在涨潮前靠岸。",
  "风从空心的骨节穿过去，哪块桥板在晃，一听便知。",
  "最后一颗钉子敲下去的时候，第一条小船刚好靠岸。"
 ],
 [
  "绯焰船坞",
  1,
  11,
  "修船的木匠没法开工，锻炉边的火星已经蹦到了帆布上。",
  "一群焰灵钻进了风箱。借铁匠一只空炉子，把它们引出来吧。",
  "炉火小下去了。厨子借走一点余火，烤了整整两盘饼。"
 ],
 [
  "眠潮书院",
  7,
  10,
  "海水漫进了书院的底层，得把最下面两排书架腾空。",
  "书页夹着旧海图，画的浅滩比现在的海岸线还远。",
  "海图已装进防潮的铜筒。书院给帮忙的人都办了一张借阅证。"
 ],
 [
  "白昼暗礁",
  4,
  8,
  "正午海面太亮，过往的船很难看清暗礁。",
  "在两头立上红旗。再给我一条粗绳，我来固定旗杆。",
  "船家说离岸两里就看见了那排红旗。这趟不用再绕路了。"
 ],
 [
  "镜月市场",
  5,
  11,
  "有人在市场捡到一箱镜子。箱子底下压着半张褪色的货单。",
  "把字对着镜面看，才认出那是船铺的印章。",
  "店主收回了镜子，送了我们一面小的。正好用来检查船底的裂缝。"
 ],
 [
  "烟花列岛",
  6,
  9,
  "岛上的海祭快开始了，码头却堆满了被冲上岸的碎木。",
  "帮忙留出一条路，让抬着纸灯的孩子们先过去。",
  "最后一朵烟花在港口上空炸开。你从船上看，水里也开了一朵。"
 ],
 [
  "逆时冰川",
  8,
  10,
  "北边的浮冰挡住航道。贴着背风的一侧走，小心冰层下的暗流。",
  "我把测深线系在箭上。等它落稳，帮我记一下水深。",
  "测好的水道画在图上了，记得给回程的船队也留一份。"
 ],
 [
  "纸鸢海眼",
  0,
  8,
  "一只断线的纸鸢挂住了桅杆，海面下还拖着长长的一截线。",
  "线尾打的是水手结。别急着剪，那是渔民留在浅滩上的标记。",
  "我把它画到图上了。下次经过这片浅滩，抬头找那条红尾巴就行。"
 ],
 [
  "失声钟港",
  17,
  9,
  "入夜后，码头有一段路格外暗。帮我提着油壶，先去堤岸看看。",
  "挡风罩上结了层白盐。借块干布给我，从里面擦会亮些。",
  "过路的人已经能看清石阶了。剩下这点灯油，留给回港的渔船。"
 ],
 [
  "明日灯塔",
  17,
  11,
  "灯塔来信，说要把沿岸坏掉的灯罩都换一遍。",
  "我从堤岸往回数。你站在船头帮我看，哪一处还照不到水面？",
  "好了。我把最后一盏灯画在了这封信的背面，等你回来再添上船。"
 ]
]
const species=[
 ['铜礁蟹',1,'钳锁','痛击前排并为自己套盾','用穿盾技能优先突破。'],
 ['溯潮母',3,'寒丝','冰封后排并造成伤害','优先控制后排，选守势抗控。'],
 ['火炮匠',1,'散射','炮火灼烧前排','携带净化，或用群盾消耗。'],
 ['白骨梭',0,'穿骨','穿盾追击最虚弱者','注意残血，尽早回复。'],
 ['藻婆婆',2,'缝叶','治疗两位伤员并净化','集火或冰封，避免拖长战局。'],
 ['霜牙狼',3,'逐月','连续两次撕咬后排','保护后排或用减伤抵消。'],
 ['焰翎隼',1,'流火','群攻并灼烧最虚弱者','适合带上晴岚。'],
 ['夜幕鳐',0,'暗涌','攻击前排并加速全队','用疾行抢先手。'],
 ['潮冠龙',2,'万叶归潮','向全体喷吐潮水并治疗同伴','优先削减随从，阻止续航。'],
 ['熔港君',1,'燃城','重击前排并给全队套盾','破浪阵集中火力，配合穿盾。'],
 ['深渊织者',3,'沉睡之网','穿盾攻击残血并尝试冰封后排','用净化和控制抵抗破局。'],
 ['昼轮天龙',0,'日蚀','全体灼烧，半血后伤害提高','保留治疗，速战或用星兽净化。']
]
const mascots=[
 ['云团','星绒守护','全队护盾',8,1,'生命'],
 ['炭栗','燃尾','攻击全体',36,4,'攻击'],
 ['小屿','鲸歌','群体治疗并清除灼烧',5,1,'生命'],
 ['金梭','夜巡','加速全队并攻击最虚弱敌人',90,10,'攻击']
]
const finds=[
 ['逐风帆','攻击 +16%','atk',16],['鲸骨甲','生命 +22%','hp',22],['月岩锚','防御 +35%','def',35],
 ['琉璃瞳','暴击 +18%','crit',18],['潮声螺','吸血 +12%','leech',12],['火鸟羽','追击 +25%','follow',25],
 ['避雷针','减伤 +12%','guard',12],['破浪锥','穿透 +28%','pierce',28],['沙漏','速度 +35，命中 +18%','speed',35],
 ['解梦花','抗控 +40%，抗暴 +15%','resist',40],['燧石','暴伤 +55%','critDmg',55],['雾灯芯','闪避 +12%','dodge',12]
]
const seas=['晴海','暮潮','蚀夜']
const omens=['逆风 · 敌方速度 +20','暗礁 · 敌方减伤 +8%','炽浪 · 敌方攻击 +10%','浓雾 · 敌方闪避 +9%','寒潮 · 敌方生命 +15%','惊雷 · 敌方暴击 +12%']
function initOcean(s){
 s.ocean??={at:0,route:0,bag:[],offers:[],pets:[0,0,0,0],pet:-1,kills:Array(12).fill(0),won:[],puzzle:0,boards:{},badge:[]}
 s.ocean.hull??=Array(6).fill(0);s.ocean.mounted??=[]
 s.pearl??=0
}
const oceanTotal=360
const seaInfo=n=>({zone:Math.floor((n-1)/10)%12,rank:Math.floor((n-1)/120),step:(n-1)%10+1})
const seaTitle=n=>{let {zone,rank,step}=seaInfo(n);return seas[rank]+' · '+waters[zone][0]+' '+step}
const nextSea=()=>S.ocean.at+1
const seaLimit=n=>Math.round(3550*Math.pow(1.018,n-1)*(n%10?1:1.09))
const forecast=(n,r)=>(n+seaInfo(n).zone+3*r+Math.floor(n/8))%6
function seaFleet(n,r=S.ocean.route){
 const {zone,rank,step}=seaInfo(n),boss=step===10
 const number=n<=4?3:n<16?4:5,q=seaLimit(n)/number
 const ids=[0,1,2,3,4,5,6,7],weather=forecast(n,r)
 let seed=n*391+zone*239+31*r+1
 const pick=()=>ids.splice((seed=seed*16807%2147483647)%ids.length,1)[0]
 return Array.from({length:number},(_,i)=>{
  const chief=boss&&i===0,k=chief?(waters[zone][2]-8+rank)%4+8:pick()
  const scale=q*(chief?1.52:1)*(r?1.09:1)
  const tank=k===0||k===9
  let u={id:'b'+i,index:i,side:1,img:k+16,e:species[k][1],name:species[k][0],chief,front:i<(number===3?1:2),
   atk:Math.round(scale*(tank ? .275 : .325)),hp:Math.round(scale*(tank?3.2:2.5)),def:Math.round(scale*(tank ? .21 : .14)),
   speed:[79,116,88,130,93,122,116,125,103,96,115,132][k]+Math.floor(Math.sqrt(n)*2.8),hit:103,crit:10,dodge:6,anti:6,critDmg:150,control:6,resist:chief?52:10,pierce:5,guard:0,follow:0,leech:0}
  if(weather===0)u.speed+=20
  if(weather===1)u.guard+=8
  if(weather===2)u.atk=Math.round(u.atk*1.1)
  if(weather===3)u.dodge+=9
  if(weather===4)u.hp=Math.round(u.hp*1.15)
  if(weather===5)u.crit+=12
  if(rank>=1)u.pierce+=14
  if(rank>=2)u.leech+=10
  return u
 })
}
function useFinds(team){
 for(const u of team)for(const k of S.ocean.mounted){
  const [,,stat,x]=fittings[k],lv=S.ocean.hull[k]
  if(k<2)u[stat]=Math.round(u[stat]*(1+lv*x/100))
  else u[stat]+=x*lv
  if(k===2)u.hit+=2*lv
  if(k===3)u.critDmg+=4*lv
  if(k===5)u.guard+=lv
 }
 for(const u of team)for(const k of S.ocean.bag){
  let [,,stat,x]=finds[k]
  if(k<3)u[stat]=Math.round(u[stat]*(1+x/100))
  else u[stat]+=x
  if(k===8)u.hit+=18
  if(k===9)u.anti+=15
 }
 return team
}
function seaGift(n,r=S.ocean.route){
 let boss=n%10===0,f=1+Math.floor((n-1)/120)
 return {...(S.jewels?{ore:2,seal:1,dew:1}:{}),pearl:(boss?10:2)+(r?2:0),gold:(boss?30000:6000)*(f===3?7:f),shards:(boss?30:6)*f,...(boss?{crystal:16,stone:20}:{})}
}
function settleSea(n,roster){
 const o=S.ocean
 if(n!==nextSea()||n>oceanTotal||o.offers.length)return
 let reward=seaGift(n)
 for(const u of roster)if(u.side&&u.img>=16&&!u.life)o.kills[u.img-16]++
 o.at++;o.route=0
 if(n%10===0)o.bag=[]
 else if(n%2){
  let pool=finds.map((_,i)=>i).filter(i=>!o.bag.includes(i))
  for(let i=0;i<3;i++)o.offers.push(pool.splice((n*11+i*7+o.bag.length)%pool.length,1)[0])
 }
 return grant(reward)
}
function chooseFind(i){
 const o=S.ocean
 if(!o.offers.includes(i))return false
 o.bag.push(i);o.offers=[];return true
}
const petCost=l=>3+l*2
function growPet(i){
 const o=S.ocean,l=o.pets[i]
 if(l==null||l>=12||S.pearl<petCost(l))return false
 S.pearl-=petCost(l);o.pets[i]++;return true
}
function awardBook(i){
 const o=S.ocean
 if(!o.kills[i]||o.badge.includes(i))return
 o.badge.push(i);return grant({pearl:6,shards:15})
}
// 灯阵存储从全亮状态到当前状态的按键集合，任意一步后都可提示一条复原路线。
const boardSize=k=>k<12?3:k<48?4:5
function touchCells(k,j){
 const size=boardSize(k),row=Math.floor(j/size),col=j%size
 const offsets=k>=96?[[0,0],[1,1],[-1,-1],[1,-1],[-1,1]]:[[0,0],[1,0],[-1,0],[0,1],[0,-1]]
 return offsets.map(([a,b])=>[row+a,col+b]).filter(([a,b])=>a>=0&&b>=0&&a<size&&b<size).map(([a,b])=>a*size+b)
}
function toggleSet(list,id){let i=list.indexOf(id);if(i<0)list.push(id);else list.splice(i,1)}
function darkCells(k,moves){
 let dark=[]
 for(let id of moves)for(let idx of touchCells(k,id))toggleSet(dark,idx)
 return dark
}
function newBoard(k){
 let size=boardSize(k),seed=(k+1)*8719,pool=Array.from({length:size*size},(_,i)=>i),moves=[]
 for(let j=0;j<Math.min(2+Math.floor(k/5),Math.floor(size*size*.6));j++)moves.push(pool.splice((seed=seed*16807%2147483647)%pool.length,1)[0])
 if(!darkCells(k,moves).length)toggleSet(moves,0)
 return {moves,count:0}
}
function pressLamp(k,i){
 const o=S.ocean
 if(k!==o.puzzle||o.won.includes(k)||k<0||k>=120||!Number.isInteger(i)||i<0||i>=boardSize(k)**2)return
 const b=o.boards[k]??=newBoard(k)
 toggleSet(b.moves,i);b.count++
 if(darkCells(k,b.moves).length)return
 o.won.push(k);delete o.boards[k]
 return grant({pearl:4,gold:8000,crystal:2})
}

// 远航船的改造只在远航内生效，使用独立的龙骨点数。
const fittings=[
 ['裂潮炮','攻击','atk',3,'火力覆盖，优先击溃敌方前排。'],
 ['鲸骨舷','生命','hp',4,'以耐久抵挡穿盾与灼烧。'],
 ['琥珀帆','速度','speed',5,'抢占先机，每级另加 2% 命中。'],
 ['引雷桅','暴击','crit',3,'每级另加 4% 暴伤。'],
 ['回春舱','吸血','leech',2,'造成直接伤害时持续回复。'],
 ['雾灯塔','控制抵抗','resist',5,'每级另加 1% 减伤。']
]
const hullFree=()=>Math.floor(S.ocean.at/10)*2-S.ocean.hull.reduce((s,x)=>s+x,0)
function improveHull(i){
 const o=S.ocean
 if(!fittings[i]||hullFree()<=0||o.hull[i]>=12)return false
 o.hull[i]++
 if(!o.mounted.includes(i)&&o.mounted.length<2)o.mounted.push(i)
 return true
}
function fitHull(i){
 const o=S.ocean
 if(!o.hull[i])return false
 if(o.mounted.includes(i)){o.mounted=o.mounted.filter(v=>v!==i);return true}
 if(o.mounted.length>=2)return false
 o.mounted.push(i);return true
}
function sailQuote(){
 let gap=seaLimit(nextSea())*(S.ocean.route?1.09:1)-power()
 let count=Math.max(0,Math.min(Math.ceil(gap/(200*(1+echoBonus(S)/100))),Math.floor(S.gold/800)))
 return {count,cost:count*800}
}
function sailForge(){
 const x=sailQuote()
 if(!x.count||S.ocean.at>=oceanTotal)return false
 S.gold-=x.cost;S.atk+=200*x.count
 return true
}
