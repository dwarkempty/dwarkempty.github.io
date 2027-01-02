// 暮星港日历随本机日期更新。登录奖励与手动签到各自结算。
const portEvents=(()=>{
 const daily=[
  ['完成每日签到','stamp',1,{glow:10,gold:3500},'港:签到'],
  ['领取巡游宝箱','patrol',1,{glow:10,stone:3},'巡游宝箱'],
  ['通关资源副本','supply',1,{glow:15,shards:5},'资源副本'],
  ['赢得 3 场队战','wins',3,{glow:25,crystal:4,gold:6000},'出征']
 ]
 const weekly=[
  ['累计签到 3 天','stamp',3,{glow:20,stone:15},'港:签到'],
  ['领取 5 次巡游宝箱','patrol',5,{glow:20,gold:45000},'巡游宝箱'],
  ['通关 8 次资源副本','supply',8,{glow:20,crystal:18},'资源副本'],
  ['累计击败 40 只怪物','kills',40,{glow:20,shards:24},'出征'],
  ['赢得 15 场队战','wins',15,{glow:120,gold:30000},'出征']
 ]
 const loginLoot=[{glow:80,gold:18000},{glow:80,stone:10},{glow:160,shards:15},{glow:80,crystal:10},{glow:80,gold:35000},{glow:80,pearl:20},{glow:300,shards:25}]
 const loginTickets=[5,2,3,2,3,5,10]
 const stamps=[{glow:20,gold:6000},{glow:20,stone:4},{glow:20,shards:6},{glow:20,crystal:4},{glow:20,gold:10000},{glow:20,stone:6},{glow:60}]
 const mailBook=[
  ['welcome47','港务处','暮星港新航道开放','四条补给航道已经开放。今天的三次补给，等你来选。随信附上一份启航物资，祝你一路顺风。',{gold:12000,stone:5}],
  ['oldGift','夏音璃','初遇礼','初次相遇，愿星灯照亮你的旅途。',{glow:500}],
  ['oldMail','巡游船长','巡游船已靠岸','领航员，收下这笔补给，去唤星塔结识旅伴吧。',{gold:2000}],
  ['abyss','观测站','正午的黑星','领航员，日出时海面浮出第二轮太阳。有人看见许多手从光中伸出，接住那枚漆黑的日心。那是神明投下的虚影，我们称它为「无量大日」。',null]
 ]
 const routes=[
  ['鎏金货栈','金币',5,[0,8,16,24,12],n=>({gold:[22000,48000,90000][n]})],
  ['炉火矿坑','进阶石',2,[1,5,9,21,13],n=>({stone:[8,16,30][n]})],
  ['星砂花园','四系星砂',8,[2,6,18,26,30],n=>Object.fromEntries(houses.map((_,i)=>['sand'+i,[3,6,10][n]]))],
  ['沉蓝遗迹','潮晶',9,[3,7,11,23,31],n=>({crystal:[6,12,22][n]})]
 ]
 const difficulties=['浅滩','近海','深海'],limit=3
 let route=0,tier=0,lastPanel='',grade=-1,monsterTab=-1,monsterChoice=0,filter=-1,onlyKnown=false,genus=-1,mutated=false
 const state=()=>S.portEvents
 const dayId=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
 function sync(date=new Date()){
  const id=dayId(date),start=new Date(date)
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  const week=dayId(start)
  const s=S.portEvents??={days:0,login:[],signs:0,read:[],taken:[],kills:{},clears:[],mailIds:mailBook.filter(([id])=>id==='oldGift'?!!S.gift:id==='oldMail'?!!S.mail:true).map(m=>m[0])}
  let changed=false
  s.login55??=[]
  if(s.week?.id!==week){s.week={id:week,claimed:[]};changed=true}
  if(s.day?.id!==id){s.day={id,claimed:[]};s.days=Math.min(7,s.days+1);changed=true}
  return changed
 }
 function bump(k,n=1){
  sync()
  for(const r of [state().day,state().week])r[k]=(r[k]||0)+n
 }
 const remaining=()=>Math.max(0,limit-(state().day.supply||0))
 const ready=(period,list,i)=>!period.claimed.includes(i)&&(period[list[i][1]]||0)>=list[i][2]
 const tasksReady=(p,list)=>list.some((_,i)=>ready(p,list,i))
 const hasTask=()=>tasksReady(state().day,daily)||tasksReady(state().week,weekly)
 const hasLogin=s=>loginTickets.some((_,i)=>i<s.days&&!s.login55.includes(i))
 const hasEvent=()=>!state().day.stamp||hasLogin(state())
 const letters=()=>mailBook.filter(([id])=>state().mailIds.includes(id))
 const attached=([id,,,,loot])=>!!loot&&!state().taken.includes(id)
 const mailDot=()=>letters().some(m=>!state().read.includes(m[0])||attached(m))
 function dots(){
  for(const [id,on] of [['活动中心',hasEvent()],['每日任务',hasTask()],['信箱',mailDot()]]){
   game.querySelector('[data-port="'+id+'"]')?.classList.toggle('dot',on)
  }
 }
 function save(){saveTown();dots()}
 function tick(){
  if(!sync())return
  save()
  if(!war&&lastPanel&&game.querySelector('#cover:not([hidden]) .portDesk'))routeUI(lastPanel)
 }
 function town(){
  const side=(k,img,on)=>'<button class="portSide '+(on?'dot':'')+'" data-port="'+k+'" data-go="'+k+'">'+img+'<span>'+k+'</span></button>'
  return `<button class="mail047 ${mailDot()?'dot':''}" data-port="信箱" data-go="信箱" aria-label="邮件系统">${art('信')}<span>信箱</span></button>
  <aside class=lanes047>${side('活动中心',art('礼'),hasEvent())}${side('每日任务',treasureIcon(9),hasTask())}
  <button class="buyEntry ${!S.port.value||giftReady()?'dot':''}" data-go=星灯宝库><span></span>星灯宝库</button></aside>
  <button class="limited bellentry" data-go=池2>${face(XIA)}<b>UR</b>灯火归航</button>
  ${[['唤星塔',32,32,'wish'],['资源副本',67,32,'sup'],['夜巡群岛',18,45.5,'nightEntry','夜航'],['星穹塔',50,43,'towerEntry'],['星镜试炼',82,45.5,'mirror'],['星灯台',34,54,'beaconEntry'],['诸神残响',66,54,'sunGate'],['星痕工坊',18,63.5,'work'],['怪物图鉴',50,63.5,'book'],['港口公告',82,63.5,'notice47']].map(([label,x,y,cls,to])=>'<button class="tag portTag '+cls+'" style="left:'+x+'%;top:'+y+'%" data-go="'+(to||label)+'">'+(cls==='sunGate'?'<svg class=echoSigil55 viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 26V13L16 3l11 10v13M1 27h30M9 27V15l7-6 7 6v12"/><path fill="currentColor" stroke="none" d="m16 12 2 5 5 2-5 2-2 5-2-5-5-2 5-2zM1 11l2 2-2 2-1-2zm30 0 1 2-1 2-2-2z"/></svg>':'')+label+'</button>').join('')}`
 }
 function btn(to,text,type='',disabled=false){
  return '<button class="pBtn '+type+'" data-go="'+to+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
 }
 const tab=(to,text,active,dot=false)=>'<button data-go="'+to+'" aria-pressed="'+active+'" class="'+(dot?'dot':'')+'">'+text+'</button>'
 function show(title,content,back='关',extra=''){
  render(title,content,back,'portDesk '+extra)
 }
 const prize=loot=>Object.entries(loot).map(([k,v])=>'<span class=pGift>'+prizes[k][1]+' × '+short(v)+'</span>').join('')
 function collect(loot){
  grant(loot);save();harborSound.cue('collect')
  const keys=Object.keys(loot)
  msg(keys.length>2?'已领取 '+keys.length+' 种物资':desc(loot))
 }
 const heroBand=(map,tag,title,sub,icon='')=>`<div class="pBanner map${map}"><small>${tag}</small><strong>${title}</strong><p>${sub}</p>${icon}</div>`
 function eventPage(page){
  const s=state(),w=page==='周',r=w?s.week:s.day,list=w?weekly:daily
  const tabs='<div class=pTabs>'+tab('活动中心','活动',page==='活动',hasLogin(s))+tab('港:签到','签到',page==='签到',!s.day.stamp)+tab('每日任务','每日',page==='日',tasksReady(s.day,daily))+tab('每周任务','每周',w,tasksReady(s.week,weekly))+'</div>'
  let html=''
  if(page==='活动'){
   html=heroBand(1,'启航纪念　/　累计 '+s.days+' 天','七日登录','累计领取 30 张唤星券，漏登不重置。已领取旧奖励的日期可补领券。')+
    '<div class=pLogins>'+loginLoot.map((g,i)=>{
     const claimed=s.login55.includes(i),open=i<s.days,extra=s.login.includes(i)&&!claimed
     return '<button data-go="港:登录:'+i+'" class="pDay '+(claimed?'done':open?'now':'')+'" '+(!open||claimed?'disabled':'')+'><small>第 '+(i+1)+' 天</small>'+currency.icon('tickets')+'<strong>'+prize({tickets:loginTickets[i],...(extra?{}:g)})+'</strong><b>'+(claimed?'已领取':open?extra?'补领':'领取':'待登录')+'</b></button>'
    }).join('')+'</div>'+
    '<div class=pLinks>'+btn('港:签到','每日签到　'+(s.day.stamp?'✓':'›'))+btn('每日任务','日常任务　›')+btn('资源副本','资源副本　'+remaining()+'/3')+btn('信箱','港口邮件　›')+'</div>'
  }else if(page==='签到'){
   const active=(s.signs-(s.day.stamp||0))%7
   html=heroBand(8,'每日签到　/　累计 '+s.signs+' 次','樱桥留印','每天盖一枚印章，每满七次开启新一轮。')+
    '<div class=pStamps>'+stamps.map((g,i)=>'<div class="'+(i<active||i===active&&s.day.stamp?'done':i===active?'now':'')+'"><b>'+(i<active||i===active&&s.day.stamp?'✓':i+1)+'</b>'+prize(g)+'</div>').join('')+'</div>'+
    btn('港:盖章',s.day.stamp?'今日已签到':'签到领取 · '+desc(stamps[active]),'gold full',!!s.day.stamp)+'<p class=pHint>本机时间每日 00:00 刷新，漏签不清空已有印章。</p>'
  }else{
   const count=list.filter((q,i)=>ready(r,list,i)).length
   html=heroBand(w?6:0,w?'每周一 00:00 刷新':'每日 00:00 刷新',w?'每周任务':'每日任务','已领取 '+r.claimed.length+' / '+list.length+'　·　可领取 '+count)+
    list.map(([name,key,goal,reward,go],i)=>{
     const current=Math.min(goal,r[key]||0),done=r.claimed.includes(i),ok=current===goal
     return '<div class=pQuest><div><b>'+name+' <em>'+current+'/'+goal+'</em></b><div class=pMeter><i style="width:'+100*current/goal+'%"></i></div>'+prize(reward)+'</div>'+btn(ok?'港:领任务:'+page+':'+i:go,done?'已领取':ok?'领取':'前往',ok?'gold':'',done)+'</div>'
    }).join('')+
    btn('港:领任务:'+page+':全部','一键领取'+(count?' · '+count:''),'gold full',!count)+
    '<p class=pHint>队战按获胜场次累计，含资源副本扫荡。回放及巡游演示不计入。击败数量按实战胜利记录。</p>'
  }
  show('活动中心',tabs+html)
 }
 function claimTasks(page,index){
  const weeklyPage=page==='周',r=weeklyPage?state().week:state().day,list=weeklyPage?weekly:daily,reward={}
  list.forEach((q,i)=>{
   if((index==='全部'||i===+index)&&ready(r,list,i)){r.claimed.push(i);combine(reward,q[3])}
  })
  routeUI(weeklyPage?'每周任务':'每日任务')
  if(Object.keys(reward).length)collect(reward)
 }
 function inbox(id){
  const s=state(),all=letters(),m=all.find(x=>x[0]===id),count=all.filter(attached).length
  if(m){
   if(!s.read.includes(id)){s.read.push(id);save()}
   const [,from,title,body,g]=m
   show('信件详情','<div class=pLetter><small>寄件人　'+from+'</small><h2>'+title+'</h2><p>'+body+'</p><div class=pAttach>'+(g?prize(g):'无附件')+'</div></div>'+
    (g?btn('港:收信:'+id,attached(m)?'领取附件':'附件已领取','gold full',!attached(m)):btn('诸神残响','前往诸神残响　›','full')),'信箱')
  }else show('信箱',heroBand(7,'暮星港邮局　/　'+all.length+' 封信','港口来信','未读 '+all.filter(m=>!s.read.includes(m[0])).length+'　·　待领附件 '+count)+
   all.map(q=>'<button class="pPost '+(!s.read.includes(q[0])?'fresh':'')+'" data-go="港:邮件:'+q[0]+'">'+art('信')+'<span><b>'+q[2]+'</b><small>'+q[1]+' · '+(s.read.includes(q[0])?'已读':'未读')+'</small></span><em>'+(attached(q)?'有附件':q[4]?'已领取':'查看')+' ›</em></button>').join('')+
   '<div class=pLinks>'+btn('港:已读','全部已读')+btn('港:收信:全部','一键领取','gold',!count)+'</div><p class=pHint>信件与领取记录随本机存档保存。</p>')
 }
 function takeMail(id){
  const s=state(),items={}
  for(const m of letters())if((m[0]===id||id==='全部')&&attached(m)){
   s.taken.push(m[0]);if(!s.read.includes(m[0]))s.read.push(m[0])
   if(m[0]==='oldMail')S.mail=false
   if(m[0]==='oldGift')S.gift=false
   combine(items,m[4])
  }
  routeUI('信箱')
  if(Object.keys(items).length)collect(items)
 }
 function code(){return route*3+tier+1}
 function label(n){return routes[Math.floor((n-1)/3)][0]+' · '+difficulties[(n-1)%3]}
 function field(n){return 'coastField map'+routes[Math.floor((n-1)/3)][2]}
 function valid(n){return Number.isInteger(n)&&n>=1&&n<=12}
 function canRun(n){sync();return valid(n)&&remaining()>0}
 function loot(n){return routes[Math.floor((n-1)/3)][4]((n-1)%3)}
 function fleet(n){
  const t=(n-1)%3,ids=routes[Math.floor((n-1)/3)][3]
  const list=enemyFleet('tower',[1,35,115][t])
  return list.map((u,i)=>{
   const chief=t>0&&i===0,k=chief?ids[4]:ids[t?i-1:i]
   u.chief=chief
   u.speed=shoal[k].speed+[0,20,44][t]
   if(chief){u.hp=Math.ceil(u.hp*1.35);u.resist+=25}
   return assignBreed(u,k)
  })
 }
 function award(n){
  if(!canRun(n))return
  if(!state().clears.includes(n))state().clears.push(n)
  bump('supply')
  return grant(loot(n))
 }
 function resources(){
  const n=code(),d=routes[route],cleared=state().clears.includes(n),left=remaining()
  show('资源副本',heroBand(d[2],'今日剩余　'+left+' / '+limit+' 次',d[0],'每日共 3 次，失败和撤退不扣次数。')+
   '<div class=pRoutes>'+routes.map(([name,item,map],i)=>'<button class="map'+map+'" aria-pressed="'+(route===i)+'" data-go="港:选路:'+i+'"><b>'+item+'</b><small>'+name+'</small></button>').join('')+'</div>'+
   '<div class=pTabs>'+difficulties.map((v,i)=>tab('港:难度:'+i,v,tier===i)).join('')+'</div>'+
   '<div class=pBox><div class=pBetween><b>敌方阵容</b><small>点选查看技能</small></div>'+foeStrip('supply',fleet(n),n)+
   '<div class=pBetween><b>通关奖励</b><small>'+(cleared?'已解锁扫荡':'首胜解锁本难度扫荡')+'</small></div><div class=pRewards>'+prize(loot(n))+'</div></div>'+
   '<div class=pSquad>'+S.team.map(j=>face(j)).join('')+btn('港:编队','调整编队')+'</div>'+
   '<div class=pLinks>'+btn('港:扫荡:'+n,'扫荡 1 次','',!cleared||!left)+btn('港:挑战:'+n,left?'开始挑战':'次数已用完','gold',!left)+'</div><p class=pHint>每日 00:00 补满次数。扫荡和挑战共享次数。</p>')
 }
 function victory(roster){
  bump('wins')
  const s=state()
  for(const u of roster)if(u.side&&!u.life){
   if(u.breed==null)s.kills[u.img]=(s.kills[u.img]||0)+1
   bump('kills')
  }
 }
 const families=['自然种','元素种','植生种','亡灵种','构装种','幻想种','神话种']
 const lore=['具有魔力的动物，能繁殖、迁徙和护幼。','魔力在泉眼、火口等地凝聚成形。','由花木藤蔓生发，可能共享同一片根系。','依附遗物或旧地，常重复生前的动作。','古代文明的造物，至今仍执行最后的命令。','包括古龙、凤凰和深海巨兽。','只收录有神代证据的原初巨兽和神眷。神明虚影可在神明页查阅。']
 const genusByImg=[1,0,2,1,3,5,0,1,4,3,2,0,5,0,5,4,5,5]
 const genusByShoal=[0,0,0,1,4,1,0,0,4,0,0,5,0,4,5,3,0,0,0,0,4,4,4,0,1,0,2,1,5,5,5,5]
 // Field notes for the variants seen on this route. A mutation is not a new origin.
 const variants={1:'角内熔核持续发热，冲撞后会点燃目标。',9:'背甲变成炭炉，受热时钳足越发迅猛。',25:'前足长出蔷薇棘刺，突袭时留下灼痕。'}
 const grades=['普通','精英','首领','神明']
 const legends=[
 '清晨的雾气在码头石缝里凝成一团，最爱追着水手的靴尖跳。','夜翼白天倒挂在船底，入夜循着帆索的颤动捕食。','它用根须替迷路的幼苗探路，刺尖常结着细霜。','被潮水浇熄的熔岩里，仍跳着一颗滚烫的心。','锚链另一头的船早已腐朽，它依然守着当年的泊位。',
 '那年浓雾压港，守灯人眼看着灯火一盏接一盏熄灭。直到天明，人们才从海面下起伏的鳞片间，认出整条街的灯光。',
 '铜屑在背壳上年年沉积，年长的个体能以假乱真地扮成一片船礁。','它的触须总朝着涨潮的反方向舒展，渔人用它预报暗流。','火炮匠每晚打磨炮膛，炮口还留着出厂时刻的笑脸。','凑近才会发现，穿梭于浪间的白影由无数鱼骨拼成。','沉船的桅杆是她的拐杖，没入海底的名字都缠在她发间。','跑过的浪头凝成冰阶，整支狼群踏浪而来。','它俯冲时抖落的绒羽，足以点燃一张湿透的渔网。','月亮被遮住的夜里，夜幕鳐会把星光藏在腹鳍下。',
 '潮冠龙每年都回到同一片浅湾蜕角。它浮出水面的一刻，整片海湾会随它的呼吸升降。','熔港君的王座由废弃的船锚熔成。潮退时，那些船的龙骨还在岩浆里缓缓转舵。','老船长告诫学徒，深海里不要随意割断发亮的丝线。深渊织者只需轻轻一扯，就能让两艘相隔百里的船迎面相撞。','传说它曾驮着一轮白昼，横渡了长达百年的极夜。如今它盘踞在航道尽头，等最后一盏归航灯亮起才肯合眼。',
 '只要系好信笺，它就能借一阵顺风越过海峡。','羊群经过雪地时，滚烫的角会在雪墙里犁出两条沟。','受惊时它鼓起肚皮，脸上的木纹便拼成一张凶恶的面具。','迷雾中的灯火偶尔会停下来，等最后一位掉队者。','合拢蚌壳之前，它总要清点一遍身后的珍珠。','刚学飞的小焰翎一路洒下火星，巢边因此寸草不生。','它把第一对新芽赠给春天里最先受伤的同伴。','一片翅鳞就能让守夜人梦见故乡的雪。','它听得见分针的脚步，双爪总在报时前落下。','旧炉子成了它的新家，钳子一碰便溅出火花。','尾巴上的花开得越艳，它越容易藏进花丛。','浮冰开裂时的低鸣，是鲸群在远处应和。',
 '它的鹿角上悬着一张星图。跟随它走过整夜的人，总会在黎明前回到旅途的起点。','黑曜将在火山口站了三百年。甲胄开裂时，守军最后一道撤退令还在胸腔里回荡。','它将受伤的鱼群藏进回旋的潮水。渔网刚靠近，整片海就翻了过来。','王城沉没时，它命令水下的月亮照常升起。每逢满月，海底便传来群臣朝拜的声音。',
 '第一束晨光触及鬃毛时，它就跃出草丛。','它把撕下的红帆披在背上，学会了海盗的钩索。','莲叶积攒一夜的露水，刚好够它救回两位同伴。','它用长耳拉开冰弦，箭羽比雪花更轻。','箱盖里嵌着两排牙齿，最爱咬住伸向金币的手。','即便铁轨早已没入海中，它也准点鸣笛。','它背着灯塔沿海岸巡走，专为落单的小船照路。','月牙划过海面时，它的第二次扑击已经到了。','阳光穿过透明的伞盖，在水下织成金色的网。','花枝上最鲜红的两片花瓣，正是它收拢的前足。','风吹竹林时，老翁就从万千竹影中拄杖走出。','它将白夜折进斗篷，走到哪里，哪里就落下长霜。',
 '金砂谜兽从不问第二遍。正午的影子一旦消失，猜错的人就会听见沙漏在胸口翻转。','它从一场无人幸还的海战里走来。甲胄上的三朵红莲，每挥一次刀便盛开一朵。','海图上那座缓慢北移的松岛，数百年来只浮出过一次头颅。岛上至今供奉着那一天被它救起的船。','霜晶龙守着镜海最深处的一条裂缝。有人曾从裂缝中望见满天繁星，随即看见自己的船从天空坠落。'
 ]
 const prayers=['第一只手掌心向上，等候从未降下的雨。','它始终遮住双眼，指缝却已被阳光烧穿。','它捧着最初的火种，再也没有松开手。','十指深陷金轮，仍要攫取最后一丝余光。','它将自己的影子也献给了大日。','掌纹里流淌着一座城不眠不休的祷词。','过去曾试图接住一颗坠落的太阳。','每一次屈指，便有人永远停在正午。','它指向空无一物的天际，催促最后一滴日光落下。']
 function echoesList(){
  const counts=state().kills
  const rows=echoes.hands.map(([name,e,move,text],i)=>({name:'朝圣·'+name,img:110+i,e,move,text,story:prayers[i],tip:'击破可获得日影，削减神性和日轮。',grade:1}))
  funeral.units.forEach(([name,e,move,text,story],i)=>rows.push({name,img:120+i,e,move,text,story,grade:[0,2,6].includes(i)?2:1,tip:['白幡卫阵中会灼烧后排并压制治疗。','击败它可撤销尚未结算的引魂讣告。','青铜卫阵中持盾反击，先破盾再集火。','优先击破以减少回溯回复。','优先击破以瓦解王棋减伤。','在回溯前击破，保护终结技冷却。','寂灭卫阵中优先治愈血量最低者。'][i]}))
  rows.push({name:'无字墓碑',img:127,e:3,grade:1,move:'生者为死者送行',story:'石碑上空空如也。伸手擦去薄霜，倒影里却浮出自己的姓名。',text:'第二幕的五座墓碑各对应一个位置，单碑生命为 80 万、800 万或 2,600 万。本人有碑时输出降低 25%、受疗降低 20%，每三轮额外减寿一轮。',tip:'攻击王棋会将实际生命伤害的 50% 分别传给其他四碑。让队友替你碎碑，五碑尽碎获得止丧。'})
  for(const x of rows){
   if(x.img===126)continue
   x.summon=true
   x.parent=x.img<120?'无量大日 · 第'+'一二三'[Math.floor((x.img-110)/3)]+'幕 · 朝圣之手':'万世终丧 · '+(x.img===127?'第二幕 · 场地召唤物':x.img<123?'第一幕 · 送葬者':'第三幕 · 时间遗骸')
   if(x.img<120)x.text+=' 每只生命随难度为 500 万、2,000 万、6,000 万。'
   else if(x.img<123)x.text+=' 存活时王棋减伤 12%。各难度生命为 180 万、1,800 万、5,000 万。'
   else if(x.img!==127)x.text+=' 各难度生命为 240 万、2,400 万、6,000 万。全灭时取消回溯。'
  }
  rows.push({name:'无量大日',img:101,e:1,grade:3,move:'九重日冕',text:echoes.description,tip:'先破日轮，再借黯灭集火。末幕留意日光倒计时。',story:'最古老的航海日志里，黎明只有一次。人们围着那轮太阳建城，把永不落下的光叫作恩典。后来井水沸腾，石碑熔化，九位祭司一齐举手，想替最后一个孩子遮一遮眼睛。如今九只手仍悬在日轮旁。若你能让它们一一垂下，或许就能听见那个孩子第一次道出晚安。'},
  {name:'万世终丧',img:102,e:3,grade:3,move:'十三声丧钟',text:'四幕共享 15 轮。钟声与寿命跨幕继承，寿命耗尽直接退场。第十三声，万物无存。',tip:'队友互破墓碑，尽早斩断回溯。末幕用治疗、护盾和连续攻击拔钉。',story:'在时间诞生之前，曾有一场葬礼。那时还没有谁活过，白幡却已排到星河尽头。后来者从棺中拾起一张讣告，上面写着自己尚未出生的女儿的名字。第十二声钟响，他终于挤到队首，回过头来，发现一路替他抬棺的人，都长着他的脸。只有守钟人记得，最早的那口棺中空无一人。'})
  return rows.map(x=>({...x,zone:3,genus:6,count:counts[x.img]||((x.img===101&&S.titles?.sun||x.img===102&&S.titles?.funeral)?1:0)}))
 }
 function speciesList(){
  const hints=['将有护盾的旅伴放在首位。','保护后排末位，提防突袭。','使用净化或提高控制抵抗。','为前排提供群盾，清除灼烧。','穿盾攻击可以绕过它的护盾。','准备群体治疗和净化。']
  const land=beasts.map((name,i)=>({name,img:10+i,e:[3,0,2,1,3,0][i],move:beastMoves[i],text:moveGuide[i],tip:hints[i],zone:0,boss:i===5}))
  const sea=species.map(([name,e,move,,tip],i)=>({name,img:16+i,e,move,text:moveGuide[i+6],tip,zone:1,boss:i>=8}))
  return [...land,...sea,...shoal.map(b=>({...b,img:64+b.id,zone:2}))].map((b,i)=>({...b,story:legends[i],grade:b.boss?2:[3,4,8,10,12,13,22,26,27,28,29,38,39,40,42,43,44,45].includes(i)?1:0,genus:b.zone===2?genusByShoal[b.id]:genusByImg[b.img-10],mutation:b.zone===2?variants[b.id]:null,count:b.zone===2?S.night.seen[b.id]:state().kills[b.img]||0})).concat(echoesList())
 }
 function book(){
  const all=speciesList(),known=all.filter(x=>x.count).length
  const group=all.filter(x=>(grade===4?x.summon:grade<0||grade===x.grade)&&(monsterTab<0||x.zone===monsterTab)&&(genus<0||genus===x.genus)&&(!mutated||x.mutation)&&(filter<0||filter===x.e)&&(!onlyKnown||x.count))
  const b=group.find(x=>x.img===monsterChoice)||group[0]
  const tabs='<div class="pTabs ranks53">'+['全部',...grades].map((x,i)=>tab('港:品级:'+(i-1),x,grade===i-1)).join('')+'</div>'
  const nav=tabs+(grade>=3?'':'<div class="pTabs families">'+['全部种属',...families].map((x,i)=>tab('港:种属:'+(i-1),x,genus===i-1)).join('')+'</div><div class=pLineage><span>'+(genus<0?'异变保留原种，另记部位与行为。':lore[genus])+'</span>'+btn('港:异变',mutated?'✓ 异变':'异变',mutated?'gold':'')+'</div><div class=pTabs>'+['全域','港湾','远航','夜巡','残响'].map((x,i)=>tab('港:类:'+(i-1),x,monsterTab===i-1)).join('')+'</div>'+
   '<div class="pTabs pFilters">'+['全部',...houses].map((x,i)=>tab('港:属:'+i,x,filter===i-1)).join('')+'</div>')
  const detail=b?'<div class="pSpec map'+[0,1,6,11][b.zone]+(b.grade===3?' deity53 god'+b.img:'')+'"><div class=pPortrait>'+sprite(b.img)+'<div><small>'+(b.grade===3?'神明虚影':families[b.genus])+' · '+houses[b.e]+'系　·　'+grades[b.grade]+'</small><strong>'+b.name+'</strong><small>击败 '+b.count+' 次</small></div></div><div class=pSkills><p class=legend53>'+(b.parent?'<strong>'+b.parent+'</strong>':'')+b.story+'</p><b>'+b.move+'</b><p>'+terms(b.text)+'</p><p><em>应对　</em>'+terms(b.tip)+'</p>'+(b.grade===3?btn('神影:关卡:'+(b.img===101?3:9),'前往诸神残响　›','full'):'')+(b.mutation?'<p><em>异变　</em>'+b.mutation+'</p>':'')+'</div></div>':'<div class=pBox>'+'当前筛选下暂无记录。'+'</div>'
  show('怪物图鉴','<div class=pBetween><b>已击败 '+known+' / '+all.length+' 种</b>'+btn('港:品级:4',grade===4?'召唤物 · 16':'召唤物',grade===4?'gold':'')+btn('港:已见',onlyKnown?'显示全部':'只看已击败')+'</div>'+nav+detail+
   '<div class="monsterGrid '+(grade===4?'summons53':'')+'">'+group.map(x=>'<button class="'+(x.count?'known':'')+'" aria-pressed="'+(x===b)+'" data-go="港:怪:'+x.img+'">'+sprite(x.img)+'<span>'+x.name+'</span></button>').join('')+'</div>'+
   btn('图志','夜巡观察奖励　'+pendingCharts().length+' 项可领　›','full')+
   '<p class=pHint>继承夜巡记录。诸神残响统计胜利场次中实际击败的敌人。</p>','关','waterway')
 }
 function routeUI(n){
  if(!['活动中心','每日任务','每周任务','信箱','资源副本','怪物图鉴'].includes(n)&&!n?.startsWith('港:'))return false
  if(sync())save()
  const s=state(),[,action,arg,index]=n.split(':')
  if(game.querySelector('#toast')&&n!==lastPanel&&!['收信','登录','盖章','领任务','扫荡'].includes(action))game.querySelector('#toast').textContent=''
  if(!action||['签到','邮件'].includes(action))lastPanel=n
  switch(n){
   case '活动中心':eventPage('活动');return true
   case '每日任务':eventPage('日');return true
   case '每周任务':eventPage('周');return true
   case '资源副本':resources();return true
   case '信箱':inbox();return true
   case '怪物图鉴':book();return true

  }
  const k=Number(arg)
  switch(action){
   case '签到':eventPage('签到');break
   case '盖章':
    if(!s.day.stamp){const g=stamps[s.signs%7];s.signs++;bump('stamp');collect(g)}
    eventPage('签到');break
   case '登录':
    if(loginLoot[k]&&k<s.days&&!s.login55.includes(k)){
     const reward={tickets:loginTickets[k]}
     if(!s.login.includes(k)){s.login.push(k);Object.assign(reward,loginLoot[k])}
     s.login55.push(k);collect(reward)
    }
    routeUI('活动中心');break
   case '领任务':claimTasks(arg,index);break
   case '邮件':inbox(arg);break
   case '收信':takeMail(arg);break
   case '已读':s.read=s.mailIds.slice();save();inbox();break
   case '选路':if(routes[k])route=k;resources();break
   case '难度':if(difficulties[k])tier=k;resources();break
   case '编队':formationTo='资源副本';openFleet();break
   case '扫荡':
    if(code()===k&&s.clears.includes(k)&&canRun(k)){
     bump('supply');bump('wins');collect(loot(k))
    }
    resources();break
   case '挑战':if(code()!==k||!launch('supply',k))resources();break
   case '品级':grade=k;monsterTab=genus=filter=-1;mutated=onlyKnown=false;monsterChoice=0;book();break
   case '种属':genus=k;monsterTab=-1;filter=-1;monsterChoice=0;book();break
   case '异变':mutated=!mutated;book();break
   case '类':monsterTab=k;monsterChoice=0;filter=-1;book();break
   case '属':filter=k-1;book();break
   case '怪':monsterChoice=k;book();game.querySelector('.pSpec')?.scrollIntoView({block:'center'});break
   case '已见':onlyKnown=!onlyKnown;book();break
  }
  return true
 }
 return {sync,tick,dots,town,routeUI,bump,canRun,label,field,award,fleet,victory,remaining}
})()
