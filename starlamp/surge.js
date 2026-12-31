// All damage percentages below are multiplied by the active skill's displayed coefficient.
// Skill info, combat inspection, signature previews and the action bar share these records.
const surgeBook={
 0:['航标接力','星图领航','标记残血目标两轮，攻击前排 235%，全队下轮加速。','归港齐射','全体 330%，刷新航标。本轮只需两人命中即可协射。','群星引路','开场全队获得自身生命 12% 的盾。同轮三名不同旅伴命中航标，协射 340%，每轮一次。目标退场后转移。','战技改为攻击全体。',650],
 1:['灼烧追斩','燃羽突刺','攻击前排单体 430%，点燃两次并留剑印。','流火双斩','对前排连斩两次，每段 390%。首击点燃，目标退场后转斩下一人。','烬中剑','攻击燃烧目标伤害提高 45%。剑印目标行动后追斩 210%，阵亡时转斩前排。','战技追加 180% 火刃。',780],
 2:['应急治疗','薄荷清风','净化最虚弱两人的冰封与灼烧，各回复攻击的 420%，发放薄荷糖。','风息回春','全队净化并回复攻击的 390%，另对敌方前排造成 290% 伤害。','灯下糖果','每次行动后为最虚弱者回复攻击的 135%。持糖者在受伤后存活且低于半血时，自动消耗一颗，回复自身生命 24%。不可叠加。','战技多照顾一人。',560],
 5:['月相冻结','月相倒影','攻击后排 245%，各积一层月重。','幻月蚀','攻击全体 345%，各积两层月重。','月蚀回声','三层月重清空，基础 90% 冰封一次行动。首领改受 265% 回声。每次行动后自身获得 9% 生命盾。','战技扩至全体。',670],
 6:['蓄灯集火','巡灯','群攻 185%，点燃两次。每次命中积一灯。','万家灯火','消耗全部灯，每灯发射一箭，造成 205% 伤害。优先攻击航标，其次追踪残血。','长明','至多五灯，孤敌时每次点亮三灯。普攻命中可点灯。至少三灯才释放终结技，燃烧目标额外提供 30% 暴击率。','战技的灼烧延长至三次。',810],
 7:['防御反击','压阵','攻击敌方前排 260%，附加防御的 150%，保护生命比例最低的队友。','最后的甲板','挑战攻击最高者，攻击 465% 加防御的 320%，并获得生命 22% 的盾。','逆潮','每轮至多反击两次，每次为攻击的 175%。战技后两轮内，指定队友被直接攻击时减伤 28%，并由凛反击。','战技给己方前排提供防御 230% 的盾。',670],
 8:['延时收割','时线折光','穿盾攻击残血目标 395%，留下两枚箭影。','昨日重现','向残血目标发射三枚穿盾箭，每箭 275%，本轮箭影随即落下。','弦外回声','普攻和终结技各留一枚箭影。回合末每枚造成 155%，原目标退场则转向残血。击倒目标后回复自身 25% 生命。','战技追加一发 170% 穿盾箭。',825],
 17:['护盾救援','静夜祷歌','全队解除冰封，并获得守钟人生命 16% 的盾。','长夜归航','全队净化并回复攻击的 380%，生命最低的两人再获得守钟人生命 22% 的盾。','归航约定','每轮第一名被敌方破盾的队友回复守钟人生命的 9%。另有一次独立保命，致命时保留 1 点生命并回复受救者生命的 30%。','战技额外清除灼烧，回复攻击的 175%。',590],
 18:['破甲传信','飞火急件','攻击后排单体 350%，点燃两次。','越桅追风','攻击全体 255%，令全体本轮及下轮受到的直接攻击伤害提高 25%。','火漆封缄','持信者阵亡时，剩余破防转给防御最高者，每轮一次。','战技追加 155% 攻击，追踪残血。',615],
 21:['锁定补射','冰棱齐射','攻击至多两名后排敌人 265%，35% 基础概率冰封。标记后排攻击最高者。','裂雪穿云','锁定标记目标或后排，造成 690% 穿盾伤害。本轮已行动的目标额外受到 40% 伤害。','白隼','标记持续两轮。目标行动或因冰封跳过时，追加 180% 补射，每轮一次。','战技额外向标记发射 135% 冰箭。',690],
 22:['先手测绘','浮空测绘','全队获得施法者生命 12% 的盾，全队下轮加速。','子午线','攻击全体 245%，全队获得施法者生命 15% 的盾，未行动友方下次主动攻击增伤 30%。','风向预判','每轮排序后，敌方先手则为最虚弱者提供自身生命 10% 的盾，我方先手则首位下次主动攻击增伤 30%。','战技额外治疗最虚弱者，回复攻击的 220%。',610],
 23:['双人增益','邀舞','对残血目标造成 315% 伤害，吸血 30%。','满场喝彩','攻击残血目标三次，每次 200%。其他队友下次主动攻击增伤 35%。','轮舞','每轮前两名不同的其他友方主动攻击者获得 45% 暴伤，多段攻击仅占一个名额。','战技后为自身回复攻击的 160%。',600],
 24:['后排守护','晨光护卫','为前排提供自身生命 18% 的盾，并攻击首敌 245%。','不沉光垒','前排群攻 330% 加防御的 160%，全队获得自身生命 14% 的盾。','誓约','每轮第一位遭受直接攻击的后排队友在受击前获得施法者生命 12% 的盾。','战技护盾覆盖全队。',600],
 25:['钩索追击','掠帆钩','钩住后排攻击最高者两轮，穿盾攻击两段，每段 235%。','千帆过隙','穿盾攻击钩住者或后排两次，每段 285%。每层余索增加一段，随后清空。','收索','其他友方主动命中钩住者积一层余索，多段只计一次。三层时追击 360% 并清空，每轮一次。','战技初始积一层余索。',760],
 26:['键琴护盾','雷雨协奏','前排群攻 215%，40% 基础概率冰封。','回声穹顶','攻击全体 260%，为全队提供施法者生命 13% 的盾，解除冰封。','延音','每轮首位低于半血且遭受直接攻击的其他队友，受击前获得自身生命 16% 的盾。','战技额外给全队施加施法者生命 6% 的盾。',590],
 27:['灼烧引爆','千色花火','全体 195%，点燃前排并给全体挂引线两轮。','海下烟花','全体 290%。引爆每名燃烧者剩余的灼烧，结算后清除。','余烬','带引线的敌人阵亡，余火转移给生命最多的敌人。只剩一敌时，战技追加 280% 爆焰。','战技点燃所有敌人。',670],
 29:['炉温续航','炉门','前排群攻 230% 加防御的 175%，点燃两次。','回炉','前排群攻 350% 加防御的 210%，释放全部炉温，回复全队攻击的 190%，每层另加 70%。','炉心','直接受击和普攻各积一层炉温，上限四层。满层时受到的直接攻击伤害降低 25%。','战技后为己方前排施加自身生命 12% 的盾。',610],
 32:['花鸟合奏','轮唱','为生命最低的三人净化灼烧，回复攻击的 365%，本轮鸟鸣改为群攻。','春潮新曲','花铃鸟立即发动一次 280% 群攻，全队下轮加速并回复攻击的 245%。','花铃鸟','每轮结束时，铃芽存活则花铃鸟攻击一次，优先钩索目标，其次残血，造成 210% 伤害。鸟鸣不引发连锁。','战技额外解除冰封，治疗目标增至全体。',600],
 33:['鲸庭护盾','鲸庭敕令','前排群攻 240% 加防御的 175%，施加全队生命盾，数值为自身生命的 12%。','鲸庭加冕','展开两轮鲸庭。每轮末发动鲸歌，对全体造成攻击的 175%，消耗至多三格潮声，每格再追加防御的 105%。','潮声','全队护盾吸收伤害积潮声，每次敌方行动至多两格。普攻也积一格，至多六格。','战技额外积两格潮声。',690],
 34:['星环共鸣','虹环休止符','全体 195%，38% 基础概率冰封。全队下轮加速，为最虚弱两人回复攻击的 245%。','星河摇篮曲','群攻 275%，全队净化。为攻击最高的另一名队友提供安可，下次主动命中后希罗协击 320%。','安可星愿','每次成功冰封后为生命最低者回复攻击的 145%，每轮至多两次。','战技冰封概率升至 52%，治疗扩至全队。',620],
 35:['日蚀爆发','黑日焚海','日照时全体 210% 并点燃，日蚀时改为对残血单体造成 530% 穿盾伤害。','天火断界','全体 375%，进入日蚀，持续两个自身行动。','黑日余辉','每点燃一敌积一缕余辉，孤敌时积两缕，上限三缕。日蚀期间每次行动消耗一缕追击残血敌人 240%。','战技对残血目标额外穿盾打击 165%。',790]
}
function installSurge(){
 for(const j of crewIds){
  const [role,name,desc,ult,,talent,effect,weapon]=surgeBook[j],i=heroIcon(j)
  const kit=kits[i]
  kit.splice(0,5,name,role,desc,talent,effect+(j>=18?' '+attrs[awaken[j][0]]+' +'+awaken[j][1]+(awaken[j][0]==='speed'?'。':'%。'):''))
  sigNames[i]=ult
  relics[i]=[relics[i][0],weapon]
 }
}
const normalRatio=185,followRatio=125
function activeDescription(j,slot){
 const d=surgeBook[j],lv=orb(j).skills[slot]
 if(slot===0)return '攻击前排单体，造成攻击的 '+normalRatio+'% 伤害。'
 if(slot===1)return d[2]+crewSkillText(j)+(orb(j).owner===j?' 星器 · '+d[7]:'')
 if(slot===2)return d[4]
 if(slot===4)return kits[heroIcon(j)][4]
 const k=kits[heroIcon(j)],g=growthType[j]
 return roles[g]+'提高 '+(stats(j).pct+3*(lv-1))+'%，'+attrs[k[5]]+' +'+k[6]+(k[5]==='speed'?'':'%')+'。'
}
function skillGain(slot){return [.105,.12,.145][slot]||0}
function boostedSkill(j,slot){
 const factor=orbitFactor(j,slot)
 return activeDescription(j,slot)+(slot<3?' 当前系数 ×'+factor.toFixed(3).replace(/0$/,'')+'。':'')
}


// State belongs to the simulated fight, never the player save. Secondary strikes use
// the source's stats and do not recursively trigger assists, pursuit, or counters.
function createSurge(roster,api){
 const {note,living,damage,heal,shield,hit,odds}=api
 const hero=j=>roster.find(t=>t.j===j&&alive(t))
 const allies=()=>living(0),foes=()=>living(1)
 const low=list=>list.filter(alive).sort(weak)
 const high=(list,key)=>list.filter(alive).sort((a,b)=>b[key]-a[key])[0]
 const first=()=>rowTargets(foes())[0],weakest=()=>low(foes())[0]
 const rear=()=>rowTargets(foes(),false)
 const weakestAlly=()=>low(allies())[0]
 const announce=(u,label)=>{if(u)note(u,label,'proc')}
 const mark=(name)=>foes().find(t=>t[name]>=round)
 const haste=()=>allies().forEach(t=>{t.haste=2;note(t,'加速','barrier')})
 const clean=(t,both=true)=>{if(t.burn||(both&&t.freeze))note(t,'净化','healing');t.burn=0;if(both)t.freeze=false}
 const empower=(t,x)=>{if(t){t.empower=Math.max(t.empower||0,x);announce(t,'增幅')}}
 const add=(u,key,x,max,label)=>{if(u){u[key]=Math.min(max,(u[key]||0)+x);announce(u,label+' ×'+u[key])}}
 let round=0,relay,dancers,actor,type,contacts,absorbCount,iceCount,fireCount
 const shot=(from,to,pct,tag,extra=0,factor=1,through=false)=>{
  if(!from||!to||!alive(from)||!alive(to))return
  announce(from,tag)
  const mul=factor*crewMatch(from,to)*(1+(from.bonuses?.[12]||0)/100)
  damage(from,to,directDamage(from,to,pct,extra,mul),'riposte',through)
 }
 function beginRound(n,order){
  round=n;relay=new Set();dancers=0;iceCount=0
  for(const u of order)u.acted=false
  const j=hero(22)
  if(j){
   if(order[0].side)shield(j,weakestAlly(),j.hp*.10)
   else empower(order[0],.3)
   announce(j,'风向预判')
  }
 }
 function begin(u,category){
  actor=u;type=category;absorbCount=0;contacts=new Set();fireCount=0
  u.danceReady=!u.side&&u.j!==23&&!!hero(23)&&dancers<2
 }
 function beforeHit(u,t){
  if(!u.side||!alive(t))return
  let guard=hero(24),ino=hero(26)
  if(!t.front&&guard&&guard.covered!==round){
   guard.covered=round;shield(guard,t,guard.hp*.12);announce(t,'誓约')
  }
  if(ino&&ino!==t&&t.life<t.hp*.5&&ino.intercept!==round){
   ino.intercept=round;shield(ino,t,t.hp*.16);announce(t,'延音')
  }
 }
 function adjust(u,t){
  let x=1
  if(u.side){
   if(t.ward>=round&&hero(7))x*=.72
   if(t.j===29&&t.heat>=4)x*=.75
  }else{
   if(t.exposed>=round)x*=1+(t.exposure||.15)
   if(u.j===21&&type==='ult'&&t.acted)x*=1.4
  }
  return x
 }
 function onHurt(from,t,abs,loss,broken){
  if(from.side&&!t.side){
   if(abs>0&&absorbCount<2){absorbCount++;add(hero(33),'tide',1,6,'潮声')}
   const keeper=hero(17)
   if(broken&&keeper&&keeper.rescued!==round&&alive(t)){
    keeper.rescued=round;announce(t,'破盾救援');heal(keeper,t,keeper.hp*.09)
   }
   if(t.candy&&alive(t)&&loss>0&&t.life<t.hp*.5){
    t.candy=false;announce(t,'薄荷糖');heal(hero(2)||t,t,t.hp*.24)
   }
  }
  if(!alive(t)&&t.side){
   const next=foes()
   if(t.beacon>=round&&next.length){
    const target=low(next)[0];target.beacon=t.beacon;announce(target,'航标转移')
   }
   if(t.letter>=round&&next.length&&hero(18)&&hero(18).delivery!==round){
    hero(18).delivery=round
    const target=high(next,'def');target.letter=t.letter;announce(target,'转寄')
   }
   if(t.fuse>=round&&t.burn&&t.source&&next.length){
    const target=high(next,'life')
    if(target.burn<=t.burn){target.burn=t.burn;target.source=t.source;announce(target,'余烬转移')}
   }
  }
 }
 function frozen(u,t){
  if(u.j===34&&iceCount<2){iceCount++;heal(u,weakestAlly(),u.atk*1.45);announce(u,'安可星愿')}
 }
 function landed(u,t){
  if(u.side){
   if(t.j===29&&alive(t))add(t,'heat',1,4,'炉温')
   const guard=hero(7)
   if(guard&&(t.j===7||t.ward>=round)&&alive(u)){
    if(guard.counterRound!==round){guard.counterRound=round;guard.counters=0}
    if(guard.counters<2){guard.counters++;shot(guard,u,175,'逆潮')}
   }
   return
  }
  if(type==='follow')return
  contacts.add(t.id)
  const caller=hero(0)
  if(caller&&t.beacon>=round&&caller.assist!==round){
   relay.add(u.id)
   if(relay.size>=(caller.shortRelay===round?2:3)){
    caller.assist=round;shot(caller,alive(t)?t:weakest(),340,'航标协射')
   }
  }
  const hook=hero(25)
  if(hook&&hook!==u&&t.hook>=round&&hook.lastLink!==u.id+'-'+round){
   hook.lastLink=u.id+'-'+round
   add(hook,'rope',1,3,'收索')
   if(hook.rope>=3&&hook.caught!==round){hook.rope=0;hook.caught=round;shot(hook,t,360,'合围追击')}
  }
  if(u.encore&&hero(34)){
   u.encore=false;shot(hero(34),alive(t)?t:weakest(),320,'安可协击')
  }
  if(u.j===6&&type!=='ult')add(u,'lamps',foes().length<=1?3:1,5,'点灯')
  if(u.j===35&&t.burn&&t.source===u&&!u.eclipse&&type==='skill'){
   if(fireCount++===0||foes().length>1)add(u,'embers',foes().length===1?2:1,3,'余辉')
  }
 }
 function perform(u,category){
  const j=u.j,original=orb(j).owner===j
  const group=foes(),front=rowTargets(group),back=rear(),a=allies()
  const single=(t,r,fx='',chance=0,extra=0)=>{if(t&&alive(t)&&alive(u))hit(t,r,extra,fx,chance)}
  const sweep=(targets,r,fx='',chance=0,extra=0)=>targets.forEach(t=>single(t,r,fx,chance,extra))
  const multi=(t,n,r,fx='')=>{for(let m=0;m<n;m++)single(t&&alive(t)?t:weakest(),r,fx)}
  const restore=(t,pct)=>{if(alive(u)&&t&&alive(t))heal(u,t,u.atk*pct/100)}
  const cover=(t,pct)=>{if(alive(u)&&t&&alive(t))shield(u,t,u.hp*pct/100)}
  const markOne=(who,flag,label)=>{
   for(let t of group)t[flag]=0
   if(who){who[flag]=round+1;announce(who,label)}
  }
  const moon=(targets,stacks,ratio)=>{
   for(const t of targets){
    single(t,ratio)
    if(!alive(t)||!contacts.has(t.id))continue
    t.moons=(t.moons||0)+stacks;announce(t,'月重 ×'+t.moons)
    if(t.moons>=3){
     t.moons=0
     if(t.chief)shot(u,t,265,'月蚀回声')
     else if(!(t.thaw>=round)&&odds(90+u.control-t.resist)){t.freeze=true;note(t,'冰封','barrier')}
    }
   }
  }
  const echo=(t,n)=>{u.echoes=Array(n).fill(t?.id);announce(u,'封存箭影')}
  if(category==='basic'){
   const t=first();single(t,normalRatio)
   if(j===8)echo(t,1)
   if(j===33)add(u,'tide',1,6,'潮声')
   if(j===29)add(u,'heat',1,4,'炉温')
   return
  }
  if(category==='skill'){
   switch(j){
   case 0:markOne(weakest(),'beacon','航标');sweep(original?group:front,235);haste();break
   case 1:{
    const t=first();u.swordTarget=t.id;announce(t,'剑印')
    single(t,430,'burn',2);if(original)single(first(),180,'burn',2)
    break
   }
   case 2:low(a).slice(0,original?3:2).forEach(t=>{clean(t);restore(t,420);t.candy=true;announce(t,'薄荷糖')});break
   case 5:moon(original?group:back,1,245);break
   case 6:sweep(group,185,'burn',original?3:2);break
   case 7:{
    const t=low(a.filter(t=>t!==u))[0]
    if(t){t.ward=round+1;announce(t,'代守')}
    sweep(front,260,'',0,1.5*u.def)
    if(original)rowTargets(a).forEach(t=>shield(u,t,u.def*2.3))
    break
   }
   case 8:{const t=weakest();echo(t,2);single(t,395,'pierce');if(original)single(weakest(),170,'pierce');break}
   case 17:a.forEach(t=>{t.freeze=false;cover(t,16);if(original){t.burn=0;restore(t,175)}});break
   case 18:single(back[0],350,'burn');if(original)single(weakest(),155);break
   case 21:{
    const t=high(back,'atk');markOne(t,'sight','弱点')
    sweep(back.slice(0,2),265,'freeze',35);if(original)single(t,135)
    break
   }
   case 22:a.forEach(t=>cover(t,12));haste();if(original)restore(weakestAlly(),220);break
   case 23:single(weakest(),315,'drain',30);if(original)restore(u,160);break
   case 24:(original?a:rowTargets(a)).forEach(t=>cover(t,18));single(first(),245);break
   case 25:{
    const t=high(back,'atk');markOne(t,'hook','钩索');u.rope=original?1:0;multi(t,2,235,'pierce');break
   }
   case 26:sweep(front,215,'freeze',40);if(original)a.forEach(t=>cover(t,6));break
   case 27:for(const t of group){t.fuse=round+1;single(t,195,original||front.includes(t)?'burn':'')}
    if(group.length===1)single(first(),280);break
   case 29:sweep(front,230,'burn',2,1.75*u.def);if(original)rowTargets(a).forEach(t=>cover(t,12));break
   case 32:low(a).slice(0,original?5:3).forEach(t=>{clean(t,original);restore(t,365)});u.chorus=round;break
   case 33:sweep(front,240,'',0,1.75*u.def);a.forEach(t=>cover(t,12));if(original)add(u,'tide',2,6,'潮声');break
   case 34:sweep(group,195,'freeze',original?52:38);haste();low(a).slice(0,original?5:2).forEach(t=>restore(t,245));break
   case 35:if(u.eclipse)single(weakest(),530,'pierce');else sweep(group,210,'burn')
    if(original)single(weakest(),165,'pierce');break
   }
   castResonance(u,a,group,round,{note,heal,shield})
   return
  }
  switch(j){
  case 0:u.shortRelay=round;markOne(weakest(),'beacon','归港航标');sweep(group,330);break
  case 1:single(first(),390,'burn');single(first(),390);break
  case 2:a.forEach(t=>{clean(t);restore(t,390)});sweep(front,290);break
  case 5:moon(group,2,345);break
  case 6:{
   const n=u.lamps;u.lamps=0;announce(u,'万灯齐射')
   for(let k=0;k<n;k++)single(mark('beacon')||weakest(),205)
   break
  }
  case 7:single(high(group,'atk'),465,'',0,3.2*u.def);cover(u,22);break
  case 8:{let t=weakest();multi(t,3,275,'pierce');echo(t,1);looseArrows(u);break}
  case 17:a.forEach(t=>{clean(t);restore(t,380)});low(a).slice(0,2).forEach(t=>cover(t,22));break
  case 18:sweep(group,255)
   for(let t of foes()){t.exposed=round+1;t.exposure=.25;announce(t,'易伤')}break
  case 21:single(mark('sight')||back[0],690,'pierce');break
  case 22:sweep(group,245);a.forEach(t=>{cover(t,15);if(!t.acted&&t!==u)empower(t,.30)});break
  case 23:multi(weakest(),3,200);a.filter(t=>t!==u).forEach(t=>empower(t,.35));break
  case 24:sweep(front,330,'',0,1.6*u.def);a.forEach(t=>cover(t,14));break
  case 25:multi(mark('hook')||back[0],2+(u.rope||0),285,'pierce');u.rope=0;break
  case 26:sweep(group,260);a.forEach(t=>{t.freeze=false;cover(t,13)});break
  case 27:sweep(group,290)
   for(const t of foes())if(t.burn>0&&t.source){
    const n=t.burn;t.burn=0;announce(t,'引线引爆')
    damage(t.source,t,n*burnTick(t),'fire')
   }
   break
  case 29:sweep(front,350,'',0,2.1*u.def);a.forEach(t=>restore(t,190+70*(u.heat||0)));u.heat=0;break
  case 32:sweep(group,280);haste();a.forEach(t=>restore(t,245));break
  case 33:u.domain=round+1;announce(u,'鲸庭展开');break
  case 34:{
   sweep(group,275);a.forEach(t=>clean(t))
   const lead=high(a.filter(t=>t!==u),'atk')
   if(lead){lead.encore=true;announce(lead,'安可')}
   break
  }
  case 35:sweep(group,375);u.eclipse=2;announce(u,'日蚀');break
  }
 }
 function looseArrows(u){
  for(const id of u.echoes||[])shot(u,foes().find(t=>t.id===id)||weakest(),155,'箭影')
  u.echoes=[]
 }
 function afterAction(u,category){
  u.acted=true
  if(!u.side&&u.attacked){
   if(u.danceReady)dancers++
   u.empower=0
  }
  if(u.j===35&&u.eclipse&&['skill','basic'].includes(category)&&alive(u)){
   if(u.embers){u.embers--;shot(u,weakest(),240,'余辉追击')}
   u.eclipse--
  }
  const blade=hero(1),sniper=hero(21)
  if(blade?.swordTarget&&(u.id===blade.swordTarget||!foes().some(t=>t.id===blade.swordTarget))){
   const t=alive(u)&&u.id===blade.swordTarget?u:first()
   blade.swordTarget=null
   shot(blade,t,210,'剑印追斩')
  }
  if(sniper&&u.side&&alive(u)&&u.sight>=round&&sniper.fired!==round){
   sniper.fired=round;shot(sniper,u,180,'白隼补射')
  }
 }
 function endCasters(){
  return allies().filter(u=>u.j===8&&u.echoes?.length||u.j===32||u.j===33&&u.domain>=round)
 }
 function finish(u){
  if(u.j===8){looseArrows(u);return '弦外回声'}
  if(u.j===32){
   for(const t of u.chorus===round?foes():[mark('hook')||weakest()])shot(u,t,210,'鸟鸣')
   return '花铃鸟 · 轮唱'
  }
  const n=Math.min(3,u.tide||0);u.tide=(u.tide||0)-n
  for(const t of foes())shot(u,t,175,'鲸歌',1.05*n*u.def,orbitFactor(u.j,2))
  return '鲸歌 · '+n+' 格潮声'
 }
 return {beginRound,begin,perform,beforeHit,onHurt,adjust,landed,frozen,afterAction,endCasters,finish,follow(){type='follow'}}
}
function burnTick(t){return Math.ceil(t.source.atk*(t.source.side ? .28 : .95)*crewMatch(t.source,t))}


function surgeStatus(u,r){
 return [
  u.rage?'蓄势':null,u.beacon>=r?'航标':null,u.sight>=r?'弱点':null,u.hook>=r?'钩索':null,
  u.letter>=r?'破防':null,u.exposed>=r?'易伤':null,u.moons?'月重'+u.moons:null,
  u.tide?'潮声'+u.tide:null,u.domain>=r?'鲸庭':null,u.candy?'糖':null,u.heat?'炉温'+u.heat:null,
  u.lamps?'灯'+u.lamps:null,u.eclipse?'日蚀':null,u.embers?'余辉'+u.embers:null,
  u.ward>=r?'代守':null,u.dance?'邀舞':null,u.encore?'安可':null,u.fuse>=r?'引线':null
 ].filter(Boolean).join(' · ')
}

// All in-battle movement uses the existing playback clock, including pause and replay.
function burstFrame(w,actor,e){
 if(w.reduced||w.patrol||actor.side||e.category!=='ult'||S.pace===4)return
 const veil=sigilNode(w.zone,'surgeVeil')
 const panel=sigilNode(w.zone,'surgePanel')
 panel.style.setProperty('--flare',tints[actor.e])
 const [,cx,cy]=isHymn(actor.j)?[0,73,38]:crewBook[actor.j]
 const zoom=isHymn(actor.j)?2.1:[0,5,21,23,26,34,35].includes(actor.j)?1.53:1.72
 const aspect=isHymn(actor.j) ? .563 : 1.5
 const frameHeight=21.6/(1.04*.63*100)
 const clip=(x)=>Math.min(100,Math.max(0,x))+'%'
 panel.style.setProperty('--sweepX',clip((cx*zoom-39)/(zoom-1)))
 panel.style.setProperty('--sweepY',clip((cy*aspect*zoom-48*frameHeight)/(aspect*zoom-frameHeight)))
 panel.style.setProperty('--sweepZoom',zoom*100+'%')
 panel.innerHTML=`<span class=heroSweep style="${isHymn(actor.j)?hymnFace():crewArt(actor.j)}"></span>
 <span class=burstWords><small>${houses[actor.e]}　/　${shortHero(actor.j)}</small><b>${e.ability}</b></span>
 <span class=flareStreak></span>`
 warMotion(w,veil,[{opacity:0},{opacity:.54,offset:.29},{opacity:0}],0,.55)
 warMotion(w,panel,[
  {opacity:0,transform:'translateX(-32%)'},
  {opacity:1,transform:'translateX(0)',offset:.19},
  {opacity:1,transform:'translateX(1.2%)',offset:.74},
  {opacity:0,transform:'translateX(20%)'}
 ],0,.73)
 warMotion(w,panel.querySelector('.heroSweep'),[{transform:'translateX(-5%) scale(1.075)'},{transform:'translateX(4%) scale(1.01)'}],0,.7)
 warMotion(w,panel.querySelector('.flareStreak'),[{transform:'translateX(-10%) skewX(-30deg)'},{transform:'translateX(510%) skewX(-30deg)'}],.08,.55)
 const nova=sigilNode(w.zone,'seaNova')
 warMotion(w,nova,[{opacity:0,transform:'scale(.18)'},{opacity:.8,transform:'scale(.62)',offset:.24},{opacity:0,transform:'scale(1.5)'}],.32,.9)
}
function surgeImpact(w,el,marks,e){
 if(w.reduced||w.patrol||S.pace===4)return
 if(!marks.some(m=>m.kind==='critical'||m.kind==='proc')&&e.category!=='ult')return
 const fx=el.querySelector('.bursts'),count=e.category==='ult'?8:4
 for(let n=0;n<count;n++){
  const spark=sigilNode(fx,'novaShard')
  const angle=n*360/count+15
  const start='rotate('+angle+'deg) translateX(1.5cqw) scale(.15)'
  const end='rotate('+angle+'deg) translateX('+(10+3*(n%2))+'cqw) scaleX(1.7)'
  warMotion(w,spark,[{opacity:0,transform:start},{opacity:1,offset:.2},{opacity:0,transform:end}],.39,.84+.12*(n%2))
 }
}
function battleNumber(n){
 return n>=1e8?+(n/1e8).toFixed(2)+'亿':n>=10000?+(n/1e4).toFixed(2)+'万':fmt(n)
}
function compactMarks(parts){
 const data=Array.from(parts,([label,m])=>({label,...m}))
 const values=data.filter(o=>o.value&&['normal','critical','fire','riposte'].includes(o.kind))
 const normal=values.reduce((s,p)=>s+p.value,0)
 const crit=values.some(v=>v.kind==='critical')
 const cast=data.find(m=>m.kind==='proc')||data.find(m=>['冰封','闪避','归航约定','点燃','净化'].includes(m.label))
 const support=data.find(m=>m.kind==='healing'&&m.value)||data.find(m=>m.kind==='barrier'&&m.value)
 const amount=normal?`<b class="${crit?'critical':'normal'}">${crit?'暴击 ':'−'}${battleNumber(normal)}</b>`:''
 const buff=support?`<b class="${support.kind}">${support.label}${battleNumber(support.value)}</b>`:''
 const info=cast?`<b class=proc>${cast.label}${cast.value||''}</b>`:''
 return [info,amount,buff].filter(Boolean).slice(0,2).join('')||data.slice(0,1).map(m=>'<b class="'+m.kind+'">'+m.label+'</b>').join('')
}
function battleLogCard(w,e){
 const own=id=>w.roster.find(u=>u.id===id)
 const unit=own(e.actor)
 const chunks=[]
 for(const t of w.roster){
  const lines=e.marks.filter(m=>m.id===t.id)
  if(!lines.length)continue
  const text=lines.map(m=>`<span class="${m.kind}">${m.s}</span>`).join('')
  chunks.push(`<div><b>${t.side?t.name:shortHero(t.j)}</b><div>${text}</div></div>`)
 }
 return `<article class="turnCard ${unit.side?'them':'us'}"><header class="turnHead">${unit.side?sprite(unit.img):face(unit.j)}<strong>${unit.side?unit.name:shortHero(unit.j)}</strong><em>${e.ability}</em></header>${chunks.join('')||'<small>行动结束</small>'}</article>`
}

