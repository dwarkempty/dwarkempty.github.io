// Used for battle entry and the party preview. Only the named passive applies.
function entryStats(party){
 const bell=party.find(u=>u.j===17)
 if(!bell)return party
 const rank=orb(17).rank
 for(const u of party){
   const base=Math.floor(heroBase(u.j)*4*(1+.035*(S.heroes[u.j].level-1))*(growthType[u.j]===0?1.12:1))
   u.bellAtk=Math.floor(base*(rank>=4?.38:.30));u.atk+=u.bellAtk;u.speed+=25
 }
 return party
}
// Battle state lives only in the generator. The live player and instant simulation share it.
function* combatSteps(mode,n,boost=0,random=Math.random,trace=true){
 const party=mode==='sea'?useFinds(crew(boost)):crew(boost,mode==='divine'?echoes.squad(n):S.team)
 const rivals=enemyFleet(mode,n)
 const roster=party.concat(rivals)
 const sun=rivals.find(v=>v.divine==='sun'),toll=rivals.find(v=>v.divine==='funeral')
 const rite=toll?funeral.battle(toll,{party,rivals,mates:()=>mates(),round:()=>round,note:(...p)=>note(...p),damage,heal,shield,hit,clean,clearUnit,random,reset:u=>{newAction(u,'ritual');ctx.victims=new Set();ctx.lowHP=new Set(mates().filter(t=>t.life<t.hp/2))}}):null
 function* nextAct(){
  if(!toll?.turnPage)return
  marks=[];rite.enter()
  if(trace)yield event(toll,funeral.acts[toll.stage],'procession',true)
 }
 const attendants=()=>sun?rivals.filter(t=>t.escort&&t.life>0):[]
 function changeSun(amount){
  if(!sun||!alive(sun))return
  const previous=sun.divinity
  sun.divinity=Math.max(0,Math.min(100,previous+amount))
  if(sun.divinity<100)sun.doomAt=0
  else if(!sun.doomAt){sun.doomAt=round+1;note(sun,'世界初明 · 下一轮末')}
 }
 function breakSun(){
  const drain=n===3&&sun.divinity>=60?24:9
  sun.brokenCrowns++;changeSun(-drain);sun.dimUntil=round+1;note(sun,'日轮破碎 · 神性 −'+drain+' · 黯灭')
 }
 const stageLimit=()=>sun?Math.round(sun.hp*[.7,.35,0][sun.stage]):0
 // Transitions are resolved between actions so a multi-hit burst cannot skip a phase.
 function* enterAct(intro=false){
  if(!sun||!intro&&!sun.turnPage||!alive(sun))return
  marks=[]
  if(!intro){
   sun.turnPage=false;sun.stage++;sun.charging=false;sun.shield=0;sun.sunStep=0;sun.shadow=0;sun.dimUntil=0
   if(sun.divinity<30){changeSun(30-sun.divinity);note(sun,'神性回升至 30')}
   for(const v of party){v.grace=0;v.gaze=false;v.noon=0;v.rend=0}
   if(sun.stage===2){sun.drop=[8,7,5][n-1];sun.dawnRound=round}
   for(const [i,t] of rivals.slice(0,3).entries()){
    const next=echoes.attendant(sun,i+1)
    const tally={damage:t.damage,heals:t.heals,blocked:t.blocked,taken:t.taken,kills:t.kills}
    for(const k of Object.keys(t))delete t[k]
    Object.assign(t,next,tally,{life:next.hp,shield:0,burn:0,freeze:false,haste:0,peakLife:next.hp,peak:0,rank:0,arrows:[],born:round})
    note(t,'朝圣之手降临')
   }
  }
  if(trace)yield event(sun,echoes.acts[sun.stage],'sunrise',true)
 }
 if(mode==='night')applyNightFood(roster)
 const by=new Map(party.map(x=>[x.j,x]))
 const hero=j=>{let u=by.get(j);return u&&alive(u)?u:null}
 const living=side=>(side?rivals:party).filter(alive)
 const mates=()=>living(0), foes=()=>living(1)
 const low=xs=>xs.filter(alive).sort((a,b)=>weak(a,b)||a.index-b.index)
 const best=(xs,key)=>xs.filter(alive).sort((a,b)=>b[key]-a[key]||a.index-b.index)[0]
 const frail=()=>low(foes())[0], soft=()=>low(mates())[0]
 const first=()=>rowTargets(foes())[0], back=()=>rowTargets(foes(),false), chief=()=>best(foes(),'hp')
 const find=id=>id&&roster.find(t=>alive(t)&&t.id===id)
 const marked=tag=>foes().find(t=>t[tag]>=round)
 const lowestShield=xs=>xs.slice().sort((a,b)=>a.shield/a.hp-b.shield/b.hp||a.index-b.index)[0]
 const odds=p=>random()*100<Math.min(100,Math.max(0,p))
 let round=1,actor,marks=[],events=[],ctx,revived=false,lead,chorus,records,relay,dancers,danceUsed,tideStart
 let oath=new Set,keys=new Set
 const note=(u,s,kind='proc')=>{if(u&&trace)marks.push({id:u.id,s,kind})}
 const status=u=>surgeStatus(u,round)
 // Capture primitive values at impact so replay never reads later unit mutations.
 function inspection(u){
  const buffs=[],debuffs=[],resources=[],muse=hero(34),keeper=hero(17),nav=hero(0),guard=hero(7),archer=hero(8)
  const plus=(name,text)=>buffs.push([name,text]),minus=(name,text)=>debuffs.push([name,text]),stock=(name,text)=>resources.push([name,text])
  const duration=end=>end===round?'至本轮末':'至第'+end+'轮末'
  const timed=(key,name,detail='')=>{if(u[key]>=round)minus(name,(detail?detail+' · ':'')+duration(u[key]))}
  const values={atk:u.atk,def:+targetStats(u).def.toFixed(2),speed:u.speed+(u.haste?20:0),crit:u.crit,critDmg:u.critDmg,hit:u.hit}
  const delta={}
  if(alive(u)){
   if(rite){
    const f=rite.state(u)
    if(u===toll){
     stock(funeral.acts[u.stage],f.line);stock('丧钟',f.bells+' / 13 · 已止丧 '+f.used+' 次')
     if(u.vulnerable>=round)minus('失仪',duration(u.vulnerable))
    }
    if(!u.side){
     stock('剩余寿命',f.years+' 轮')
     if(f.obit)minus('讣告','下轮开始承受 '+fmt(f.obit)+' 伤害，护盾有效')
     if(rite.grave(u))minus('无字墓碑','伤害 −25% · 受疗 −20%')
     if(u.freed>=round)plus('碎碑','增伤 30% · '+duration(u.freed))
     timed('whiteFlag','白幡引路','易伤 25%')
     timed('silence','遗忘','无法使用终结技')
     toll.bless.forEach((on,i)=>{if(on)plus(funeral.gates[i].gift,funeral.gates[i].effect)})
    }
   }
   timed('blight','白幡蔽日','受疗 −35%')
   if(u===sun){
    plus('神明虚影','免疫冰封 · 无常规克制')
    plus(echoes.acts[u.stage],'第 '+(u.stage+1)+' 幕')
    if(attendants().length)plus('朝圣之手','减伤 '+attendants().length*15+'%')
    stock('神性',u.divinity+' / 100 · '+echoes.powerState(u.divinity))
    stock('日影',u.shadow+' 份待用')
    if(u.drop)stock('第一滴日光','剩余 '+u.drop+' 轮')
    if(u.doomAt)minus('世界初明','第 '+u.doomAt+' 轮末前降低神性')
    if(u.dimUntil>=round)minus('黯灭','直伤提高 35% · 无视手的庇护 · '+duration(u.dimUntil))
    if(u.exposed>=round)minus('日心暴露','主动直伤提高 80% · '+duration(u.exposed))
    if(u.turnPage)plus('转幕','本次行动剩余伤害无效')
    stock('日轮',echoes.forecast(u))
   }
   if(sun&&u.escort)plus('朝圣之手','独立生命 · 倒下时神性 −6')
   if(u.scorch&&u.scorchEnd>=round)minus('灼痕',u.scorch+' 层 · '+duration(u.scorchEnd))
   if(u.divineGift)plus('神恩','剩余 '+u.divineGift+' 次行动')
   if(u.gaze)plus('注视','主动增伤 40% · 每次攻击神性 +2')
   if(u.rend&&u.rendEnd>=round)minus('裂光','防御 −'+u.rend*5+'% · '+duration(u.rendEnd))
   if(u.noon>=round)minus('永昼','第 '+u.noon+' 轮减速并灼伤')
   if(u.blackSun)minus('黑日','治疗上限 '+(100-u.blackSun*10)+'%')
   if(u.ultLock)minus('万象失色','下次行动无法施放终结技')
   if(u.awe>=round)minus('敬畏','第 '+u.awe+' 轮排序速度 −20')
   if(u.grace&&sun?.stage===1)stock('恩赐',fmt(u.grace)+' / '+fmt(u.hp))
   if(sun&&!u.side){
    if(sun.bless[0])plus('守夜','受伤 −20%')
    if(sun.bless[1])plus('断锁','对侍从增伤 60%')
    if(sun.bless[2])plus('破晓','全队增伤 30% · 日轮护盾减半')
   }
   if(u.shield)plus('护盾',fmt(u.shield)+' 点')
   if(u.burn)minus('灼烧',u.source.name+' · '+fmt(burnTick(u))+' / 次 × '+u.burn)
   if(u.freeze)minus('冰封','跳过下次行动')
   if(u.thaw>=round)plus('冰封免疫',duration(u.thaw))
   if(u.haste)plus('加速','速度 +20 · 剩余 '+u.haste+' 次排序')
   if(u.rage)plus('蓄势','下次攻击伤害 +45%')
   if(u.breakwater&&!u.phase)plus('破浪','首次降至半血时触发')
   if(!u.side){
    if(keeper){
     plus('零点守夜','攻击 +'+fmt(u.bellAtk)+' · 速度 +25')
     if(u.imprint)plus('守夜印','属性增伤 +'+(keeper.rank>=5?28:20)+'% · 至轮末')
     if(keeper.clock>=round)plus('回钟','轮末回补生命与护盾 · '+duration(keeper.clock))
     if(u.reserve)plus('余盾',fmt(u.reserve)+' 点待补充')
     if(u.ticket)plus('借时','冷却期间可额外施放 1 次战技')
     if(keeper.rank>=2&&u.edge!==round)plus('以长夜铸刃','首段附加 '+fmt(Math.floor(Math.min(u.peak*.1,u.atk*.8)))+' 基础伤害')
    }
    if(muse){
     const crit=muse.rank>=4?30:25,cd=muse.rank>=4?90:muse.rank>=1?75:60
     values.crit+=crit;values.critDmg+=cd
     plus('群星首席','暴击 +'+crit+'% · 暴伤 +'+cd+'%')
     if(u.lead||!chorus&&u===mates().filter(x=>x!==muse).at(-1))plus('首席','溢出暴击转为暴伤 · 上限 '+(muse.rank>=3?80:50)+'%')
     if(u===muse&&u.concert>=round)plus('盛演','再演比例 '+(u.rank>=5?90:70)+'% · '+duration(u.concert))
    }
    if(u.ward>=round&&guard)plus('代守','直接减伤 '+(guard.rank>=3?35:28)+'% · '+duration(u.ward))
    if(u.candy)plus('薄荷糖','低于半血时回复 24% 生命 · 1 颗')
    if(u.dance>=round)plus('舞票','下次主动暴击 +24% · '+duration(u.dance))
    if(u.lightDance>=round)plus('轻旋','下次主动暴伤 +20% · '+duration(u.lightDance))
    if(u.empower&&u.empowerEnd>=round)plus('主动增伤','下次主动直伤 +'+Math.round(u.empower*100)+'% · '+duration(u.empowerEnd))
    if(u.accurate>=round)plus('子午线','第'+u.accurate+'轮主动命中率 +20%')
    if(u.nextPen)plus('弦外回声','下次战技或终结技穿透 +20%')
    if(u.priority===round)plus('风向预判','我方下次主动攻击增伤 '+(u.rank>=4?40:35)+'%')
    if(u.domain>=round)plus('鲸庭','轮末发动鲸歌 · '+duration(u.domain))
    if(u.double>=round)plus('誓约','每轮保护 2 人 · '+duration(u.double))
    if(u.safe===round)plus('誓约强化','本轮下次触发时减伤 '+(u.rank>=4?20:15)+'%')
    if(u.extra===round)plus('延音','本轮可保护 2 人')
    if(u.chorus===round)plus('鸟鸣','本轮末攻击全体')
    if(u.heat===4)plus('炉心','直接减伤 '+(u.rank>=5?30:25)+'%')
    if(u.eclipse)plus('日蚀','剩余 '+u.eclipse+' 次行动'+(u.spent===5?' · 穿透 +30%':''))
    if(u.hotRibbon)stock('强化烬羽','第2斩穿透 +20%')
    if(u.spareLamp)stock('余灯','齐射后返还 1 盏')
    if(u.solarStored)stock('残核','日蚀首次行动追加穿盾伤害')
    if(u.whaleRecord)stock('鲸骨王印','已吸收 '+fmt(u.whaleRecord))
    if(u.harmony>=round)plus('风暴簧片','控制抵抗 +20% · '+duration(u.harmony))
    if(u.windResist===round)plus('折角星图','控制抵抗 +15% · 本轮')
    if(u.buckle>=round)plus('月绫扣','下次暴伤 +'+u.buckleCD+'% · '+duration(u.buckle))
    if(u.dancePen>=round)plus('月绫扣','下次穿透 +15% · '+duration(u.dancePen))
    if(u.navPen>=round)plus('归途罗盘','下次穿透 +12% · '+duration(u.navPen))
    if(u.chartRound>=round)plus('折角星图','第'+u.chartRound+'轮首次主动命中 +15%')
    if(u.dawnRound===round)plus('破晓之钉','下次直接减伤 '+Math.round(1000*u.dawnGuard)/10+'% · 本轮')
    if(addedResist(u))values.resist=u.resist+addedResist(u)
    if(u.ribbon)stock('烬羽','1 / 1')
    if(u.license)stock('收索凭证','1 / 1')
    if(u.dew)stock('花露',fmt(u.dew)+' 点')
    if(u.arrows.length)stock('箭影',u.arrows.length+' 枚')
    for(let [id,key,label,max] of [[6,'lamps','灯火',5],[25,'rope','余索',3],[29,'heat','炉温',4],[33,'tide','潮声',6],[35,'nuclei','日核',5]])if(u.j===id)stock(label,(u[key]||0)+' / '+max)
   }else{
    if(u.compass===round)minus('归途罗盘','下一段队友直伤 +'+Math.round(1000*u.compassRate)/10+'% · 本轮')
    if(values.def!==u.def)minus('破防','防御 −'+Math.round((1-values.def/u.def)*100)+'%'+(u.letter>=round?'':' · 航标联动'))
    timed('letter','急件');timed('fuse','引线');timed('sword','剑印');timed('sight','白隼标记');timed('hook','钩索')
    timed('beacon','航标','主动直伤 +'+(nav?.rank>=4?22:12)+'%')
    timed('postEnd','易伤','主动直伤 +25%')
    if(guard)timed('challenge','挑战',u.taunt?'符合条件时转向凛':'可触发反击')
    timed('siege','缆绳合围')
    if(u.sunMark)minus('日痕','可为阿特亚提供日核')
    if(u.moons)minus('月重',u.moons+' / 3 层')
    if(u.ember&&u.emberUntil>=round)minus('余火',fmt(u.ember)+' 点 · '+duration(u.emberUntil))
    const arrows=archer?.arrows.filter(id=>id===u.id).length
    if(arrows)minus('箭影',arrows+' / 3 枚')
   }
   for(let k in values)delta[k]=+(values[k]-u[k]).toFixed(2)
   if(!u.side){delta.atk+=u.bellAtk||0;if(keeper)delta.speed+=25}
  }
  return {...rite?.state(u),round,values,delta,buffs,debuffs,resources,sunStep:u.sunStep,stage:u.stage,charging:u.charging,divinity:u.divinity,shadow:u.shadow,drop:u.drop,skin:u.escort?{shade:u.shade,palm:u.palm,img:u.img,name:u.name,breed:u.breed,e:u.e,hp:u.hp,damageRates:u.damageRates,atk:u.atk,def:u.def,speed:u.speed}:null,starLog:u.starLog?{...u.starLog}:null,nextSkill:u.nextSkill,nextUlt:u.nextUlt}
 }
 const snapshot=()=>roster.map(u=>({...(trace?inspection(u):{}),status:status(u),life:u.life,shield:u.shield,burn:u.burn,freeze:u.freeze,haste:u.haste,damage:u.damage,taken:u.taken,heals:u.heals,blocked:u.blocked,kills:u.kills}))
 const event=(u,ability,category='proc',special=false)=>{
   const e={actor:u.id,round,marks,ability,category,special,states:snapshot()};events.push(e);return e
 }
 for(const u of roster)Object.assign(bounded(u),{life:u.hp,shield:0,burn:0,freeze:false,haste:0,damage:0,taken:0,heals:0,blocked:0,kills:0,peakLife:u.hp,peak:0,rank:u.side?0:orb(u.j).rank,arrows:[],eclipse:0,lamps:0,rope:0,dew:0,heat:0,tide:0,ember:0})
 const modern=true
 for(const u of party){
  u.gear=starInfo(u.j)
  u.starLog={common:0,link:0,damage:0,heal:0,absorb:0,resources:0}
  u.starLayers=[]
 }
 const wield=(u,id)=>modern&&u?.gear?.id===id&&alive(u)
 const signatureStar=id=>{const u=hero(id);return wield(u,id)?u:null}
 const holder=id=>modern?party.find(u=>wield(u,id)):null
 const rate=u=>u.gear.value/100
 function trigger(u,id,link=false){
  if(!wield(u,id)||link&&!u.gear.own)return false
  const key=link?'starLink':'starCommon'
  if(u[key]===round)return false
  u[key]=round;u.starLog[link?'link':'common']++
  note(u,u.gear.name+(link?' · 专属联动':' · 通用效果'))
  return true
 }
 function resource(u,t,key,value,n=1){
  t[key]=value;u.starLog.resources+=n;note(t,u.gear.name+' · 获得资源')
 }
 function starHit(u,t,pct=0,extra=0,through=false,fixed=false){
  if(!u||!alive(u)||!t||!alive(t))return
  const raw=fixed?Math.floor(extra):directDamage(u,targetStats(t),pct,extra,attr(u)*crewMatch(u,t))
  if(raw>0)u.starLog.damage+=damage(u,t,raw,'star',through)
 }
 function starHeal(u,t,amount){
  if(!t||!alive(t))return
  heal(u,t,amount,Infinity,1,false,true)
 }
 // Absolute offsets in the shield queue let ordinary shields absorb first
 // if they were applied first, even when earlier layers are only partly spent.
 function starShield(u,t,amount,cap=Infinity){
  if(t&&alive(t))shield(u,t,amount,1,false,true,cap)
 }
 function spendLayers(t,n){
  if(!t.starLayers.length)return
  const end=t.blocked,start=end-n
  for(const layer of t.starLayers){
   const used=Math.min(end,layer.end)-Math.max(start,layer.start)
   if(used>0)by.get(layer.j).starLog.absorb+=used
  }
  t.starLayers=t.starLayers.filter(x=>x.end>end)
 }
 function pending(u,key,t){
  if(!u[key])u[key]=new Set()
  u[key].add(t)
 }
 function flushStars(){
  if(!modern)return
  for(const u of party){
   for(const [key,id] of [['starClean',2],['starGuard',17],['starRear',24]]){
    if(!u[key]?.size)continue
    const t=low([...u[key]])[0];u[key].clear()
    if(!t||!trigger(u,id))continue
    if(id===24){t.dawnRound=round;t.dawnGuard=rate(u);note(t,'破晓之钉 · 减伤')}
    else starHeal(u,t,(id===2?u.atk:u.hp)*rate(u))
   }
  }
 }
 function starFrost(u){
  if(trigger(u,5))starShield(u,soft(),u.def*rate(u))
 }
 function starAttack(u){
  const others=mates().filter(v=>v!==u)
  if(ctx.kind==='skill'&&trigger(u,34))for(const v of low(mates()).slice(0,2))starHeal(u,v,u.atk*rate(u))
  if(ctx.targets.size){
   if(wield(u,0)){
    const t=low([...ctx.targets])[0]
    if(t&&trigger(u,0)){t.compass=round;t.compassBy=u.j;t.compassRate=rate(u);note(t,'归途罗盘 · 集火')}
   }
   if(others.length&&trigger(u,23)){
    const t=best(others,'atk')
    t.buckle=round+1;t.buckleCD=u.gear.value;note(t,'月绫扣 · 暴伤')
   }
   if(ctx.kind==='ult'&&ctx.sunBurn?.size){
    const t=best([...ctx.sunBurn],'hp')
    if(t&&trigger(u,35))starHit(u,t,u.gear.value)
   }
   const wind=signatureStar(22)
   if(ctx.wind&&!wind?.behind&&(ctx.marks.size||ctx.hooks.size)&&trigger(wind,22,true)){
    u.chartRound=round+1;note(u,'折角星图 · 精准')
   }
  }
  const dancer=signatureStar(23)
  if(ctx.dance&&dancer&&dancer.firstTicket!==round){
   dancer.firstTicket=round
   if(ctx.starCrit&&trigger(dancer,23,true)){
    const t=others.find(v=>v.dance>=round)||u;t.dancePen=round+1;note(t,'月绫扣 · 穿透')
   }
  }
  if(ctx.starSolar){
   u.solarStored=false;starHit(u,find(u.lock)||chief(),220,0,true)
  }
  flushStars()
 }
 const bell=hero(17),music=hero(34)
 entryStats(party)
 function newAction(u,category){
  actor=u
  ctx={kind:category,scale:1,targets:new Set,hooks:new Set,marks:new Set,suns:new Set,damaged:new Set,broken:new Set,attacked:false,boost:1,dance:0,cd:0,control:0,moon:false,shot:false,queue:[],wardOnce:false,veil:new Set,guarded:null}
 }
 const gain=(u,key,count,max,label)=>{
  if(!u)return
  const last=u[key]||0
  u[key]=Math.min(max,last+count)
  if(last!==u[key])note(u,label+' ×'+u[key])
 }
 function shield(u,t,amount,scale=1,save=false,star=false,cap=Infinity){
  if(!t||!alive(t)||!u)return
  const value=Math.floor(amount*(1+(u.bonuses?.[14]||0)/100)*scale)
  const added=Math.min(value,Math.floor(cap),Math.max(0,t.hp-t.shield))
  if(save)t.reserve=Math.min(t.hp,Math.max(t.reserve||0,value-added))
  if(added>0){
   if(sun?.stage===1&&!t.side)t.grace=Math.min(t.hp,(t.grace||0)+added)
   if(modern&&!t.side){
    if(star){
     const start=t.blocked+t.shield
     t.starLayers.push({j:u.j,start,end:start+added})
    }else if(t.shield&&wield(u,17))pending(u,'starGuard',t)
    else if(!t.front&&wield(u,24))pending(u,'starRear',t)
   }
   t.shield+=added;rite?.support(t,added);t.peak=Math.max(t.peak,t.shield)
   if(!t.side&&hero(17))t.imprint=true
   note(t,'盾+'+added,'barrier')
  }
 }
 function heal(u,t,amount,limit=Infinity,scale=1,flat=false,star=false){
  if(!t||!alive(t)||!u)return 0
  amount*=t.blight>=round?.65:rite?.grave(t)?.8:1
  const total=Math.floor(Math.min(limit,flat?amount:amount*(1+(u.bonuses?.[13]||0)/100)*scale))
  const added=Math.min(total,Math.max(0,Math.floor(t.hp*(1-(t.blackSun||0)*.1))-t.life));t.life+=added;u.heals+=added;t.peakLife=Math.max(t.peakLife,t.life)
  if(added)rite?.support(t,added)
  if(added&&sun?.stage===1&&!t.side)t.grace=Math.min(t.hp,(t.grace||0)+added)
  if(added)note(t,'+'+added,'healing')
  const ino=hero(26)
  if(star)u.starLog.heal+=added
  if(added&&u!==t&&t.sustainRound===round&&trigger(ino,26,true)){
   t.harmony=round+1;note(t,'风暴簧片 · 控制抵抗')
  }
  if(!star&&total>added&&trigger(u,32))starShield(u,t,(total-added)*rate(u),t.hp*.08)
  if(ino?.rank>=6&&t.delay===round&&ino.sustain!==round&&added&&u===actor&&ctx?.kind!=='end'&&!flat){
   ino.sustain=round;t.burn=0;shield(ino,t,ino.def*1.5);note(ino,'余韵不绝')
  }
  return total-added
 }
 function clean(t,ice=true,fire=true){
  if(ice&&t.freeze||fire&&t.burn){
   note(t,'净化','healing')
   if(!t.side&&wield(actor,2))pending(actor,'starClean',t)
  }
  if(ice&&fire){t.whiteFlag=0;t.blight=0}
  if(ice)t.freeze=false;if(fire){t.burn=0;t.scorch=0}
 }
 function brand(t,tag,expiry=round+1){
  if(!t)return
  const old=marked(tag)
  if(old&&old!==t){
    if(tag==='beacon')relay.clear()
    if(tag==='hook'&&hero(25))hero(25).rope=0
    old[tag]=0
  }
  t[tag]=expiry;rite?.debuff(t)
  note(t,({beacon:'航标',hook:'钩索',letter:'急件',sword:'剑印',sight:'白隼'})[tag]||tag)
 }
 function clearUnit(u){
   if(u.j===17){
    for(let t of party){t.atk-=t.bellAtk||0;t.bellAtk=0;t.imprint=false;t.reserve=0;t.speed-=25}
   }
   const flags={0:'beacon',1:'sword',18:'letter',21:'sight',25:'hook',27:'fuse',35:'sunMark'}
   if(flags[u.j])for(let t of rivals)t[flags[u.j]]=0
   if(u.j===7)for(let t of party)t.ward=0
 }
 const pickLetter=()=>best(foes().filter(t=>t.sunMark),'hp')||marked('beacon')||best(foes(),'def')
 function transfer(t){
   const nav=hero(0),flame=hero(1),post=hero(18),hook=hero(25),ice=hero(21),bomb=hero(27),archer=hero(8)
   if(nav&&t.beacon>=round){
    const keeper=[...relay].find(j=>hero(j));relay.clear()
    if(nav.rank>=2&&keeper!==undefined)relay.add(keeper)
    const q=frail();if(q){q.beacon=t.beacon;note(q,'航标转移')}
   }
   if(post&&t.letter>=round&&post.delivery!==round){
    post.delivery=round;const q=pickLetter();if(q){q.letter=t.letter;note(q,'转寄')}
   }
   if(hook&&t.hook>=round){
    hook.rope=hook.rank>=2&&hook.moveHook!==round?Math.min(1,hook.rope):0
    if(hook.rank>=2&&hook.moveHook!==round){hook.moveHook=round;brand(best(back(),'atk'),'hook',t.hook)}
   }
   if(bomb&&t.fuse>=round&&t.ember&&bomb.sent!==round){
    bomb.sent=round;const q=best(foes(),'life')
    if(q){
     let rest=q.emberUntil>=round?q.ember:0
     q.ember=Math.max(rest,t.ember);q.emberUntil=Math.max(q.emberUntil||0,t.fuse);note(q,'余烬转移')
     if(rest&&bomb.rank>=2)damage(bomb,q,Math.floor(Math.min(rest,t.ember)/2),'fire')
    }
   }
   if(ice?.rank>=2&&t.sight>=round&&ice.fired!==round)falcon(ice,best(back(),'atk'))
   if(flame&&t.sword>=round){
    let q
    if(flame.rank>=2&&flame.shift!==round){flame.shift=round;q=low(foes().filter(x=>x.burn))[0];if(q)brand(q,'sword',t.sword)}
    sword(flame,q||first())
   }
   if(archer?.rank>=2&&archer.redirect!==round&&archer.arrows.includes(t.id)){
    archer.redirect=round;loose(archer,t.id)
   }
 }
 function damage(u,t,raw,style='normal',pierce=false,active=false){
   if(!t||!alive(t)||!u)return 0
   if(sun){
    if(t===sun&&sun.turnPage)return 0
    if(t===sun&&!u.side&&style!=='guiding')sun.lastHit=u.id
    if(!t.side&&t.scorch&&t.scorchEnd>=round)raw=Math.floor(raw*(1+.08*t.scorch))
    if(style!=='guiding'){
     if(t===sun)raw=Math.floor(raw*((sun.exposed>=round&&active?1.8:sun.dimUntil>=round&&active?1.35:1-.15*attendants().length)*(sun.divinity<25?1.12:1)))
     if(t.escort&&sun.bless[1])raw=Math.floor(raw*1.6)
     if(!t.side&&sun.bless[0])raw=Math.floor(raw*.8)
     if(t.side&&sun.bless[2]&&ctx?.kind==='pet')raw=Math.floor(raw*1.3)
    }
   }
   if(t===toll&&t.turnPage)return 0
   if(rite&&style!=='rite'&&style!=='obit')raw=Math.floor(raw*rite.mult(u,t,style))
   const before=t.shield
   const efficiency=t===toll&&toll.bless[1]&&!u.side?2:style==='guiding'&&n===3&&sun.stage===1?2:1
   const abs=pierce?0:Math.min(raw*efficiency,before)
   if(t===toll&&t.seal)t.sealAmount=Math.max(0,t.sealAmount-Math.max(0,abs-(before-t.sealAmount)))
   t.shield-=abs;t.blocked+=abs
   if(t.divine&&t.charging&&abs&&!t.shield)breakSun()
   let loss=Math.min(t.life,raw-Math.ceil(abs/efficiency))
   if(t===toll&&t.stage<3&&t.life-loss<=rite.floor()){loss=t.life-rite.floor();t.turnPage=true}
   if(t===sun&&sun.stage<2&&t.life-loss<=stageLimit()){
    loss=t.life-stageLimit();sun.turnPage=true
   }
   if(t.breakwater&&!t.phase&&t.life>t.hp*.5&&t.life-loss<=t.hp*.5){
    loss=t.life-Math.ceil(t.hp*.5);t.phase=true;t.rage=true;t.freeze=false
    note(t,'破浪 · 蓄势');shield(t,t,t.hp*.18)
   }
   t.life-=loss
   if(t===sun&&sun.stage===2&&t.life>0){
    const threshold=[.245,.14,.035][sun.opened||0]
    if(threshold&&sun.life<=sun.hp*threshold){
     sun.opened=(sun.opened||0)+1;sun.exposed=round+1
     changeSun(-10);note(sun,'日心暴露 · 神性 −10')
    }
   }
   if(style==='guiding')sun.guided=(sun.guided||0)+loss;else if(style!=='rite'||u!==t)u.damage+=loss
   t.taken+=loss
   if(abs)note(t,'吸收 '+abs,'barrier')
   if(loss)note(t,(style==='critical'?'暴击 ':style==='fire'?'灼烧 ':style==='riposte'?'反击 ':style==='star'?'星器 ':style==='guiding'?'引航 ':'')+'−'+loss,['star','guiding','rite','obit','encore'].includes(style)?'normal':style)
   if(t.side)rite?.impact(u,t,loss)
   if(t.guardId===1&&t.shield&&t.counterAt!==round&&active){t.counterAt=round;note(t,'棺山 · 反击');damage(t,u,directDamage(t,targetStats(u),80),'riposte')}
   if(modern&&abs&&!t.side){
    spendLayers(t,abs)
    const queen=signatureStar(33)
    if(queen&&queen.domain>=round)queen.whaleRecord=(queen.whaleRecord||0)+abs
    if(u.side&&alive(t)&&trigger(t,33))starHit(t,u,0,t.def*rate(t))
    if(ctx?.veil?.has(t)&&!ctx.oathShield)ctx.oathShield=t
    if(ctx?.oathShield===t)ctx.oathAbs=(ctx.oathAbs||0)+abs
   }
   if(active&&!u.side&&t.side&&music&&alive(music)){
    if(u===lead)music.bestHit=Math.max(music.bestHit||0,loss+abs)
    let row=records.get(t.id)||[0,0]
    row[u===lead?0:1]+=loss+abs;records.set(t.id,row)
   }
   if(!t.side){
    if(abs&&u.side&&ctx?.kind==='enemy'){
     ctx.damaged.add(t)
     if(!t.shield)ctx.broken.add(t)
    }
    const keeper=hero(17)||(!t.life&&t===bell?t:null)
    if(!t.life&&keeper&&!revived){
     revived=true;t.life=1;note(t,'归航约定','barrier');heal(keeper,t,t.hp*.30);rite?.lowLife(t)
     return loss
    }
    if(t.life)rite?.lowLife(t)
    if(t.life){
     if(abs&&before&&!t.shield&&u.side){
      if(keeper&&keeper.rescued!==round){keeper.rescued=round;heal(keeper,t,keeper.hp*.09);note(t,'破盾救援')}
      const guard=hero(24)
      if(guard?.rank>=6&&guard.restored!==round&&ctx.veil.has(t)){
       guard.restored=round;shield(guard,t,guard.hp*.17);note(guard,'日出之前')
      }
     }
     if(loss&&t.life<t.hp/2&&t.candy){
      t.candy=false;const mint=by.get(2);heal(mint||t,t,t.hp*(mint?.rank>=4?.28:.24));note(t,'薄荷糖')
      if((t.lead||t.ward>=round)&&t.giftRound!==round&&wield(mint,2)){
       const q=low(mates().filter(v=>v!==t&&!v.candy))[0]
       if(q&&trigger(mint,2,true)){resource(mint,q,'candy',true);q.giftRound=round;note(q,'薄荷糖 · 转赠')}
      }
      if(mint?.rank>=6&&mint.sweet!==round){mint.sweet=round;clean(t)}
     }
     const bird=hero(32)
     if(loss&&t.life<t.hp/2&&bird?.dew&&bird.help!==round&&u.side&&ctx.kind==='enemy'){
      bird.help=round;giveDew(bird,t,Math.ceil(t.hp/2)-t.life)
     }
     if(hero(26)?.rank>=6&&ctx?.delayTarget===t&&t.life<t.hp/2)t.delay=round
    }
   }
   if(!t.life){
    if(t===sun){
     for(const v of attendants()){v.life=0;v.shield=0;note(v,'随大日消散')}
    }else if(sun&&t.escort&&alive(sun)){
     (sun.slain??=[]).push(t.img);sun.falls++;sun.shadow++;changeSun(-6)
     if(sun.stage===2){sun.drop++;for(const v of party)if(v.blackSun)v.blackSun--}
     if(sun.charging&&sun.shield){
      sun.shield=Math.max(0,sun.shield-Math.ceil(sun.crown/3))
      if(!sun.shield)breakSun()
     }
     note(sun,'日影 +1')
    }
    u.kills++
    if(u.j===8&&alive(u)&&u.reward!==round&&(active||style==='riposte')){
     u.reward=round;u.nextPen=true;heal(u,u,u.hp*.25)
    }
    if(!t.side){
     if(t.ward>=round&&hero(7)){const q=low(mates().filter(v=>v.j!==7))[0];if(q)q.ward=t.ward}
     if(t.dance>=round&&hero(23)?.rank>=2&&hero(23).transfer!==round){
      hero(23).transfer=round;const q=best(mates().filter(v=>v.j!==23&&!(v.dance>=round)),'atk')
      if(q)q.dance=t.dance
     }
     clearUnit(t)
    }else transfer(t)
   }
   return loss
 }
 function attr(u){return (sun?.bless[2]&&!u.side?1.3:1)*(1+((u.bonuses?.[12]||0)+(u.imprint&&hero(17)?(bell.rank>=5?28:20):0))/100)}
 function targetStats(t){
   let pct=0
   if(!t.side&&t.rend&&t.rendEnd>=round)return {...t,def:t.def*(1-.05*t.rend)}
   const letter=hero(18)
   if(letter){
    const v=letter.rank>=4?.28:.25
    if(t.letter>=round)pct=v
    else if(letter.rank>=6&&marked('letter')&&t.beacon>=round)pct=v/2
   }
   return pct?{...t,def:t.def*(1-pct)}:t
 }
 function shot(u,t,pct,label,extra=0,through=false,pen=0){
  if(!u||!alive(u)||!t||!alive(t))return
  note(u,label)
  const a=pen?{...u,pierce:u.pierce+pen}:u
  damage(u,t,directDamage(a,targetStats(t),pct,extra,attr(u)*crewMatch(u,t)),'riposte',through)
 }
 function falcon(u,t){
  if(!t||u.fired===round)return
  const through=t.hook>=round&&trigger(u,21,true)
  u.fired=round;shot(u,t,u.rank>=4?275:225,'白隼补射',0,through)
 }
 function sword(u,t){
  if(!t||u.cut===round)return
  u.cut=round;shot(u,t,240,'剑印追斩')
 }
 function loose(u,id){
  const arrows=u.arrows.filter(x=>!id||x===id)
  u.arrows=u.arrows.filter(x=>id&&x!==id)
  for(const a of arrows){
   const original=rivals.find(t=>t.id===a),target=find(a)||frail()
   const strong=u.firstArrow!==round&&original&&(original.sunMark||original.beacon>=round||original.hook>=round)&&trigger(u,8,true)
   u.firstArrow=round
   shot(u,target,strong?315:u.rank>=5?220:195,'箭影',0,!!strong)
  }
 }
 function giveDew(u,t,cap=Infinity){
  if(!t||!alive(t)||!u.dew)return
  let used=Math.min(u.dew,t.hp-t.life,cap)
  if(used>0){u.dew-=used;u.paid=round;heal(u,t,used,Infinity,1,true);note(u,'花露')}
 }
 function heat(t){
  const f=hero(1),kiln=hero(29)
  if(t.side&&kiln?.heat===4&&trigger(kiln,29,true))starHeal(kiln,soft(),kiln.def*1.5)
  if(t.sword>=round&&f&&f.ribbon&&!f.hotRibbon&&trigger(f,1,true))resource(f,f,'hotRibbon',true)
  if(t.sword>=round&&f){f.ribbon=true;note(f,'烬羽')}
  if(kiln&&kiln.furnace!==round){kiln.furnace=round;gain(kiln,'heat',1,4,'炉温')}
 }
 function ignite(u,t,k=2){
  if(!alive(t))return
  const b=hero(27)
  const oldFire=t.side&&t.burn&&wield(u,27)?burnTick(t):0
  if(t.side&&t.burn&&t.fuse>=round&&b){
   t.ember=Math.max(t.ember||0,Math.floor(burnTick(t)*(b.rank>=4?.65:.5)));t.emberUntil=t.fuse
  }
  t.source=u;t.burn=k;rite?.debuff(t);note(t,'点燃','fire')
  if(oldFire&&trigger(u,27))starHit(u,t,0,oldFire*rate(u),false,true)
 }
 function moons(u,t,count,chain=false){
  if(!u||!t||!alive(t))return
  t.moons=(t.moons||0)+count;rite?.debuff(t)
  if(t.moons<3)return
  t.moons-=3
  if(t.chief||t.freeze||t.thaw>=round){
   starFrost(u)
   const bonus=(t.sight>=round||t.hook>=round)&&trigger(u,5,true)
   shot(u,t,u.rank>=4?390:330,'月蚀回声',0,false,bonus?20:0)
   if(!chain&&u.rank>=6&&u.spread!==round){
    u.spread=round;const q=foes().filter(y=>y!==t).sort((a,b)=>(b.moons||0)-(a.moons||0))[0]
    if(q)moons(u,q,1,true);else if(t.chief)shot(u,t,210,'霜月同辉')
   }
  }else if(!freeze(u,t,90)){
   shot(u,t,180,'月蚀回声')
   if(u.rank>=2&&t.luna!==round){t.luna=round;t.moons++}
  }
 }
 function addedResist(t){return (t.harmony>=round?20:0)+(t.windResist===round?15:0)}
 function freeze(u,t,chance){
  if(t.divine||t.thaw>=round||t.freeze||!odds(chance+u.control-t.resist-addedResist(t)))return false
  t.freeze=true;note(t,'冰封','barrier')
  if(!u.side){
   starFrost(u)
   ctx.control++
   if(u.j===34&&ctx.control<=2){heal(u,soft(),u.atk*1.45);note(u,'安可星愿')}
   if(u.j!==5&&hero(5)&&t.lunar!==round){t.lunar=round;ctx.queue.push(()=>moons(hero(5),t,1))}
  }
  return true
 }
 function protect(t,piercing){
  const ino=hero(26),guard=hero(24)
  const reed=piercing&&holder(26)
  if(reed&&t!==reed&&trigger(reed,26))starHeal(reed,t,reed.def*rate(reed))
  if(ino&&t!==ino&&ctx.lowHP.has(t)&&!keys.has(t)&&keys.size<(ino.extra===round?2:1)){
   keys.add(t);ctx.delayTarget=t;t.sustainRound=round;note(t,'延音')
   if(piercing){heal(ino,t,t.hp*.12);if(ino.rank>=2)clean(t,true,false)}
   else shield(ino,t,ino.hp*(ino.rank>=4?.20:.18))
  }
  if(!t.front&&guard&&!oath.has(t)&&oath.size<(guard.double>=round?2:1)){
   oath.add(t);ctx.veil.add(t);shield(guard,t,guard.hp*(guard.rank>=5?.17:.14));note(t,'誓约')
   if(guard.safe===round){guard.safe=0;ctx.safe=t}
  }
 }
 function beginAttack(u){
  if(ctx.attacked)return
  ctx.attacked=true
  if(u.buckle>=round){ctx.cd+=u.buckleCD;u.buckle=0}
  ctx.starPen=(u.dancePen>=round?15:0)+(u.navPen>=round?12:0)
  u.dancePen=0;u.navPen=0
  if(u.chartRound===round){ctx.chartHit=15;u.chartRound=0}
  ctx.boost=1+(u.empowerEnd>=round?u.empower||0:0)
  u.empower=0
  if(u.dance>=round){ctx.dance=24;u.dance=0}
  if(u.lightDance>=round){ctx.cd+=20;u.lightDance=0}
  let ally=hero(23),sail=hero(22)
  if(ally&&u!==ally&&dancers<2){ctx.cd+=ally.rank>=4?38:32;dancers++}
  if(sail?.priority===round){
   ctx.wind=true;ctx.boost=Math.max(ctx.boost,sail.rank>=4?1.4:1.35);sail.priority=0;note(u,'风向预判')
  }
 }
 function hit(t,ratio,extra=0,fx='',chance=0,opt={}){
  const u=actor
  if(!t||!alive(t)||!alive(u))return false
  const active=!u.side&&!ctx.follow
  if(active)beginAttack(u)
  if(!odds(Math.max(5,u.hit+(u.accurate===round&&active?20:0)+(active?ctx.chartHit||0:0)-t.dodge))){note(t,'闪避','miss');return false}
  const through=fx==='pierce'
  if(u.side&&!opt.predict)protect(t,through)
  let crit=u.crit-t.anti,cd=u.critDmg
  let scale=active?ctx.scale:1
  let penetration=opt.pen||0,mul=crewMatch(u,t)*attr(u)*(opt.factor||1)
  if(active&&u.divineGift){cd+=75;mul*=1.5}
  if(active&&u.gaze)mul*=1.4
  if(u.side){
   if(u.divine&&u.divinity>=50)mul*=u.divinity>=75?1.25:1.15
   if(t.dawnRound===round){mul*=1-t.dawnGuard;if(!opt.predict)t.dawnRound=0}
   if(ctx.raging)mul*=1.45
   if(t.ward>=round&&hero(7))mul*=hero(7).rank>=3?.65:.72
   if(t.j===29&&t.heat>=4)mul*=t.rank>=5?.7:.75
   if(ctx.safe===t)mul*=hero(24)?.rank>=4?.8:.85
  }else{
   const muse=hero(34)
   if(muse){
    crit+=muse.rank>=4?30:25;cd+=muse.rank>=4?90:muse.rank>=1?75:60
   }
   if(active){
    crit+=ctx.dance;cd+=ctx.cd
    if(modern){
     penetration+=ctx.starPen||0
     if(t.compass===round&&t.compassBy!==u.j){mul*=1+t.compassRate;t.compass=0;note(t,'归途罗盘 · 集火命中')}
     const post=signatureStar(18)
     if(u!==post&&t.letter>=round&&(t.sunMark||t.beacon>=round)&&trigger(post,18,true))ctx.postPen=t
     if(ctx.postPen===t)penetration+=12
     if(wield(u,8)&&t.life<=t.hp*.5&&trigger(u,8))ctx.wheel=t
     if(ctx.wheel===t)penetration+=u.gear.value
     if(wield(u,25)&&(!t.front||!foes().some(v=>!v.front)&&first()===t)&&trigger(u,25))ctx.seaHook=t
     if(ctx.seaHook===t)mul*=1+rate(u)
     if(t.burn&&trigger(u,1))mul*=1+rate(u)
     if(t.burn&&ctx.kind==='ult'&&wield(u,35))(ctx.sunBurn??=new Set()).add(t)
     if(t.burn&&trigger(u,6)||(t.skipped||t.freeze)&&trigger(u,21)||
        wield(u,18)&&(t.postEnd>=round||t.beacon>=round||t.letter>=round||targetStats(t).def<t.def)&&trigger(u,18))ctx.starExtra=t
    }
    if(u.j===6&&t.burn)crit+=u.rank>=4?36:30
    if(u.j===1&&t.burn)mul*=u.rank>=4?1.55:1.45
    if(ctx.pen)penetration+=20
    mul*=ctx.boost
    let vuln=Math.max(t.postEnd>=round?.25:0,t.beacon>=round&&hero(0)?(hero(0).rank>=4?.22:.12):0)
    mul*=1+vuln
    if(hero(17)?.rank>=2&&u.edge!==round){
     u.edge=round
     const edge=Math.min(u.peak*.1,u.atk*.8)
     if(edge){extra+=edge;note(u,'以长夜铸刃')}
    }
    if(t.escort&&u.grace&&!ctx.touchedPalm){ctx.touchedPalm=true;u.grace=Math.max(0,u.grace-Math.round(u.hp*.30))}
    ctx.targets.add(t)
    if(t.sunMark)ctx.suns.add(t)
    if(t.beacon>=round)ctx.marks.add(t)
    if(t.hook>=round)ctx.hooks.add(t)
   }
   if(muse&&u===lead)cd+=Math.min(muse.rank>=3?80:50,Math.max(0,crit-100)*2)
  }
  const critical=odds(crit)
  if(active&&critical)ctx.starCrit=true
  const a=penetration?{...u,pierce:u.pierce+penetration}:u
  const target=targetStats(t)
  const amount=directDamage(a,opt.half?{...target,def:target.def/2}:target,ratio,extra,mul*scale*(critical?cd/100:1))
  if(opt.predict)return Math.floor(amount*rite.incoming(t))
  const loss=damage(u,t,amount,critical?'critical':'normal',through,active)
  if(active&&ctx.starExtra===t){ctx.starExtra=null;starHit(u,t,u.gear.value)}
  if(u.side&&alive(t)){
   if(trigger(t,7))starShield(t,t,t.hp*rate(t))
   if(trigger(t,29))starShield(t,lowestShield(rowTargets(mates())),t.def*rate(t))
   if(t.ward>=round)ctx.wardTarget=t
  }
  if((u.leech||fx==='drain')&&alive(u))heal(u,u,Math.min(.8,(u.leech+(fx==='drain'?chance:0))/100)*loss,loss*.8,active?ctx.scale:1)
  if(alive(t)){
   if(fx==='burn')ignite(u,t,chance||2)
   if(fx==='freeze')freeze(u,t,chance)
  }
  if(u.side){
   ctx.victims.add(t)
   if(t.j===29&&alive(t)&&!ctx.kiln){ctx.kiln=true;gain(t,'heat',1,4,'炉温')}
   if(t.ward>=round||t.j===7)ctx.wardOnce=true
  }
  return true
 }
 function linkAfter(u){
  const nav=hero(0),hook=hero(25),sun=hero(35),lamp=hero(6),sail=hero(22)
  if(ctx.targets.size){
   if(u.j!==34)chorus.add(u.j)
   if(sun&&u!==sun&&ctx.suns.size&&!sun.eclipse&&!sun.givers.has(u.j)){
    if(sun.nuclei===5&&!sun.solarStored&&trigger(sun,35,true))resource(sun,sun,'solarStored',true)
    sun.givers.add(u.j);gain(sun,'nuclei',1,5,'日核')
   }
   if(lamp&&u!==lamp&&lamp.got!==round&&[...ctx.targets].some(t=>alive(t)&&t.burn)){
    if(lamp.lamps===5&&!lamp.spareLamp&&trigger(lamp,6,true))resource(lamp,lamp,'spareLamp',true)
    lamp.got=round;gain(lamp,'lamps',1,5,'点灯')
   }
   if(ctx.wind&&sail?.rank>=6&&sail.cross!==round){
    sail.cross=round;shield(sail,soft(),sail.hp*.14)
   }
   if(ctx.dance&&hero(23)?.rank>=6&&++danceUsed===2){
    let dancer=hero(23);shot(dancer,[...ctx.targets].find(alive),300,'双人回旋')
    for(const v of mates().filter(x=>x.usedDance===round||x===u))heal(dancer,v,dancer.atk*1.2)
   }
   if(ctx.dance)u.usedDance=round
  }else if(ctx.wind&&sail?.rank>=2&&sail.retry!==round){sail.retry=round;sail.priority=round}
  const triggers=[]
  if(nav&&ctx.marks.size&&nav.assist!==round){
   let original=[...ctx.marks][0]
   if(alive(original))relay.add(u.j)
   else if(ctx.countBefore+1>=(nav.shortRelay===round?2:3)&&!ctx.hadBefore)ctx.finishMark=true
   if(ctx.finishMark||relay.size>=(nav.shortRelay===round?2:3)){
    nav.assist=round
    triggers.push([nav.index,()=>{
     for(let z=0;z<(nav.rank>=6?3:1);z++)shot(nav,marked('beacon'),nav.rank>=5?710:nav.rank>=3?520:420,'航标协射')
     if(trigger(nav,0,true)){u.navPen=round+1;note(u,'归途罗盘 · 穿透')}
    }])
   }
  }
  if(hook&&hook!==u&&ctx.hooks.size){
   const prey=[...ctx.hooks][0]
   if(alive(prey)){
    gain(hook,'rope',1,3,'余索')
    if(hook.rope===3&&hook.caught!==round)triggers.push([hook.index,()=>reel(hook,prey)])
    if(prey.siege>=round){prey.siege=0;triggers.push([hook.index,()=>shot(hook,prey,360,'缆绳合围',0,true)])}
   }
  }
  for(const [,fn] of triggers.sort((a,b)=>a[0]-b[0]))fn()
 }
 function reel(u,t){
  if(!alive(t)||u.caught===round||u.rope<3)return
  const keep=(t.sight>=round||t.beacon>=round)&&trigger(u,25,true)
  u.rope=0;if(keep)resource(u,u,'rope',1)
  u.license=true;u.caught=round;shot(u,t,u.rank>=4?455:390,'合围追击')
 }
 function empower(t,value){if(t){t.empower=Math.max(t.empowerEnd>=round?t.empower||0:0,value);t.empowerEnd=round+1}}
 function arrows(u,t,count){
  const v=alive(t)?t:frail();if(!v)return
  for(let i=0;i<count&&u.arrows.filter(x=>x===v.id).length<3;i++)u.arrows.push(v.id)
  note(u,'封存箭影')
 }
 function ray(u,count,part){
   const r=u.rank
   // A replay is part of this action. It has no separate action, cooldown or orbit trigger.
   const old=ctx.scale;ctx.scale=orbitFactor(35,2)*part
   for(let t of foes())hit(t,r>=5?650:500)
   let main=chief(),others=foes().filter(t=>t!==main)
   const focus=(r>=5?200:160)*(r>=2?1+5/count:1)
   for(let i=0;i<count&&main;i++){
    if(!alive(main))main=chief()
    if(!main)break
    let t=r>=2||!i?main:others.find(v=>alive(v)&&v!==main)||main
    others=others.filter(v=>v!==t)
    hit(t,focus)
   }
   ctx.scale=old
   const chosen=main&&alive(main)?main:chief();u.lock=chosen?.id
 }
 function action(u,kind){
   const j=u.j,r=u.rank,skill=kind==='skill',ult=kind==='ult',basic=kind==='basic'
   const own=u.gear.own
   if(j===35&&u.eclipse&&u.solarStored)ctx.starSolar=true
   const all=foes(),front=rowTargets(all),rear=rowTargets(all,false),friends=mates(),others=friends.filter(t=>t!==u)
   const lowA=()=>low(mates()),highBack=()=>best(back(),'atk')
   const give=(t,pct)=>shield(u,t,u.hp*pct/100,ctx.scale)
   const restore=(t,pct)=>heal(u,t,u.atk*pct/100,Infinity,ctx.scale)
   const area=(xs,v,add=0)=>{for(const t of xs)hit(t,v,add)}
   const haste=()=>{for(let t of mates()){t.haste=2;note(t,'加速','barrier')}
    if(trigger(u,22))starShield(u,soft(),u.hp*rate(u))
   }
   const passive=hero(0)
   let base=first()
   if(basic&&passive&&u!==passive&&passive.guide!==round&&marked('beacon')&&[2,7,17,18,24,26,33,34,35].includes(j)&&!u.eclipse&&!(j===18&&marked('letter'))){
    base=marked('beacon');passive.guide=round
   }
   ctx.scale=orbitFactor(j,basic?0:skill?1:2)
   ctx.countBefore=relay.size;ctx.hadBefore=relay.has(j)
   if(j===8&&!basic&&u.nextPen){ctx.pen=true;u.nextPen=false}
   if(basic)switch(j){
    case 0:{if(!marked('beacon'))brand(frail(),'beacon');hit(marked('beacon'),225);break}
    case 1:{const t=marked('sword')||first();if(hit(t,240)&&alive(t)&&!t.burn)ignite(u,t,1);break}
    case 2:hit(base,195);if(!friends.some(t=>t.candy))soft().candy=true;break
    case 5:{let t=all.sort((a,b)=>(b.moons||0)-(a.moons||0)||+(b.sight>=round)-+(a.sight>=round)||a.front-b.front)[0];if(hit(t,205))moons(u,t,1);break}
    case 6:if(hit(marked('beacon')||low(all.filter(t=>t.burn))[0]||frail(),210))gain(u,'lamps',all.length===1?3:1,5,'点灯');break
    case 7:hit(base,185,u.def*1.45);if(u.lastCounter!==round-1)give(friends.find(t=>t.ward>=round)||u,10);break
    case 8:{let t=all.sort((a,b)=>weak(a,b)||+!!b.sunMark-+!!a.sunMark)[0];if(hit(t,235,0,'pierce'))arrows(u,t,1);break}
    case 17:hit(base,220);give(lowestShield(friends),12);break
    case 18:{let t=marked('letter')||highBack();if(hit(t,205)&&t.letter>=round&&t.burn)t.burn=Math.min(3,t.burn+1);break}
    case 21:{let t=marked('sight')||marked('hook')||highBack();hit(t,235,0,'',0,{pen:t.freeze?25:0});break}
    case 22:{let t=best(all,'speed');hit(t,210);if(t.acted)give(soft(),9);break}
    case 23:{hit(frail(),195);let t=best(others,'atk');if(t)t.lightDance=round+1;break}
    case 24:hit(base,195,u.def*1.15);shield(u,lowestShield(rowTargets(friends)),u.def*1.6,ctx.scale);break
    case 25:{let t=marked('hook')||highBack();if(hit(t,215,0,'pierce')&&t.hook>=round)t.hook=round+1;break}
    case 26:if(hit(base,185,.95*u.def))shield(u,soft(),u.def*1.35,ctx.scale);break
    case 27:{let t=low(all.filter(v=>v.fuse>=round))[0]||marked('sword')||first();hit(t,220,0,'burn',1);break}
    case 29:{let t=front.find(t=>t.burn)||first();hit(t,180,1.3*u.def);gain(u,'heat',t.burn?2:1,4,'炉温');break}
    case 32:if(hit(marked('hook')||marked('beacon')||frail(),215))restore(soft(),160);break
    case 33:hit(base,185,u.def);gain(u,'tide',1,6,'潮声');break
    case 34:hit(base,220);if(u.performed===round-1)restore(soft(),160);break
    case 35:if(u.eclipse)hit(find(u.lock)||chief(),r>=4?750:550,0,'pierce',0,{pen:u.spent===5?30:0});else hit(base,185);break
   }
   if(skill)switch(j){
    case 0:{
     const t=marked('beacon')||frail();brand(t,'beacon')
     area(own?all:[...new Set([...front,t])],285,.9*u.def);haste();break
    }
    case 1:{
     const t=first(),hot=t.burn>0
     if(hit(t,r>=3?555:490)&&alive(t)){
      ignite(u,t);brand(t,'sword');if(hot)hit(t,r>=6?430:160)
     }
     if(own&&!modern)shot(u,t,180,'火刃');break
    }
    case 2:{
     const priority=t=>t.freeze&&!t.done?(t===lead?0:1):t.burn?2:3
     let picked=lowA().sort((a,b)=>priority(a)-priority(b)).slice(0,own?3:2),redirect=false
     for(let t of picked){
      clean(t);restore(t,r>=3?485:445)
      if(t.candy&&r>=2&&!redirect){let v=lowA().find(x=>!x.candy&&!picked.includes(x));if(v){v.candy=true;redirect=true}}
      t.candy=true;note(t,'薄荷糖')
     }break
    }
    case 5:for(const t of own?all:rear)if(hit(t,r>=3?350:315))moons(u,t,t.freeze?2:1);break
    case 6:{
     let bonus=false
     for(const t of all){
      const hot=t.burn>0
      if(hit(t,r>=3?275:245,0,'burn',own?3:2)){bonus||=hot;gain(u,'lamps',all.length===1?3:1,5,'点灯')}
     }
     if(bonus)gain(u,'lamps',1,5,'点灯');break
    }
    case 7:{
     for(const v of friends)v.ward=0
     const t=lead&&lead!==u&&lead.life<lead.hp*.5?lead:low(others)[0]
     if(t){t.ward=round+1;note(t,'代守')}
     area(front,295,u.def*1.75)
     if(own)for(const v of rowTargets(friends))shield(u,v,u.def*2.3,ctx.scale)
     break
    }
    case 8:{
     const t=frail(),k=t.life<=t.hp*.5?3:2
     if(hit(t,r>=3?595:560,0,'pierce'))arrows(u,t,k)
     if(own&&!modern)shot(u,frail(),170,'穿盾箭',0,true);break
    }
    case 17:for(const t of friends){
     clean(t,true,own);shield(u,t,u.hp*(r>=3?.32:.20),ctx.scale,true);if(own)restore(t,175)
    }break
    case 18:{
     const t=pickLetter();brand(t,'letter');u.sentAt=round;hit(t,r>=3?425:395,0,'burn',2)
     if(own&&!modern)shot(u,frail(),155,'加急');break
    }
    case 21:{
     const hook=own&&modern?rear.find(v=>!v.front&&v.hook>=round):null
     let a=rear.slice().sort((x,y)=>Number(y===hook)-Number(x===hook)||y.atk-x.atk).slice(0,2);brand(a[0],'sight')
     for(let t of a)hit(t,r>=3?350:315,0,'freeze',40)
     if(own&&!modern)shot(u,a[0],135,'冰箭');break
    }
    case 22:for(let t of friends)give(t,r>=3?17:15)
     if(u.behind)cleanIf(lowA().find(t=>t.freeze))
     if(own&&!modern)restore(soft(),220)
     haste();break
    case 23:hit(frail(),r>=3?375:345,0,'drain',30)
     for(const t of others.sort((a,b)=>b.atk-a.atk).slice(0,2)){t.dance=round+1;t.renew=false;note(t,'舞票')}
     if(own&&!modern)restore(u,160);break
    case 24:for(const t of own?friends:rowTargets(friends))give(t,r>=3?22:20)
     hit(first(),275,u.def*1.5);if(!oath.size)u.safe=round;break
    case 25:{
     let t=highBack();brand(t,'hook');if(own)gain(u,'rope',1,3,'余索')
     for(let z=0;z<2;z++)hit(t,r>=3?300:270,0,'pierce')
     if(own)reel(u,t);break
    }
    case 26:{
     for(let t of front)hit(t,r>=3?290:255,0,'freeze',40)
     let a=lowA().sort((x,y)=>weak(x,y)||+!!y.lead-+!!x.lead)
     give(a[0],18);if(ctx.control)give(a[1],9)
     if(own)for(let t of friends)give(t,6);break
    }
    case 27:{
     for(let t of all)if(hit(t,r>=3?295:255)&&alive(t)){
      t.fuse=round+1;rite?.debuff(t);if(t.ember)t.emberUntil=t.fuse
      if(front.includes(t)||own||all.length===1)ignite(u,t)
      if(all.length===1)shot(u,t,320,'爆焰')
     }break
    }
    case 29:for(let t of front)if(hit(t,245,u.def*(r>=3?2.5:2.15))&&alive(t)){
     if(t.burn)t.burn=Math.min(3,t.burn+1);else ignite(u,t)
    }
     if(own&&!modern)for(let t of rowTargets(friends))give(t,12);break
    case 32:{
     const pr=t=>t===lead&&t.life<t.hp/2?0:1
     for(let t of lowA().sort((a,b)=>pr(a)-pr(b)).slice(0,own?5:3)){
      clean(t,own);let over=restore(t,r>=3?445:395)
      u.dew=Math.min(Math.floor(u.atk*(r>=4?4.2:3)),u.dew+Math.floor(over/2))
     }
     u.chorus=round;break
    }
    case 33:for(let t of friends)give(t,r>=3?24:15)
     for(let t of front)hit(t,265,2.1*u.def,'',0,{pen:t.shield>0?25:0})
     if(own)gain(u,'tide',2,6,'潮声');break
    case 34:for(let t of all)hit(t,240,0,'freeze',own?52:38)
     for(let t of lowA().slice(0,own?5:2))restore(t,r>=3?295:245);break
    case 35:{
     let pen=u.eclipse&&u.spent===5?30:0
     if(u.eclipse){
      for(let c=0;c<2;c++){
       let t=find(u.lock)||chief();if(!t)break
       u.lock=t.id;hit(t,r>=4?550:450,0,'pierce',0,{pen})
      }
     }else{
      u.nuclei=3;u.givers=new Set();note(u,'日核 ×3')
      for(let t of all)if(hit(t,r>=3?460:400,0,'burn',2)&&alive(t)){t.sunMark=true;rite?.debuff(t)}
      const post=hero(18),letter=marked('letter')
      if(post?.rank>=2&&post.sentAt===round&&letter&&!letter.sunMark&&foes().some(t=>t.sunMark))brand(pickLetter(),'letter',letter.letter)
     }
     if(own&&!modern)shot(u,frail(),165,'残阳',0,true,pen)
     break
    }
   }
   if(ult)switch(j){
    case 0:u.shortRelay=round;brand(marked('beacon')||frail(),'beacon');area(all,380,1.25*u.def);break
    case 1:{
     let t=marked('sword')||first(),ready=u.ribbon;u.ribbon=false
     hit(t,450,0,'burn',2)
     hit(alive(t)?t:first(),ready?(r>=5?800:680):450,0,ready?'pierce':'',0,{pen:ready&&u.hotRibbon?20:0})
     if(ready)u.hotRibbon=false
     if(ready&&r>=6)hit(alive(t)?t:first(),450)
     break
    }
    case 2:for(let t of friends){clean(t);restore(t,r>=5?465:420)} area(front,335);break
    case 5:for(let t of all)if(hit(t,r>=5?465:420,0,'',0,{factor:t.sight>=round?1.25:1}))moons(u,t,2);break
    case 6:{
     const k=u.lamps;u.lamps=0;let kills=u.kills
     for(let z=1;z<=k&&foes().length;z++){
      let t=marked('beacon')||frail()
      if(hit(t,z===5?(r>=5?395:345):245,0,z===5?'pierce':'')&&z===5&&r>=6){
       let a=foes().filter(v=>v!==t)
       if(!a.length)shot(u,t,200,'长街不眠')
       else for(let v of a)shot(u,v,125,'长街不眠')
      }
     }
     if(u.spareLamp){u.spareLamp=false;gain(u,'lamps',1,5,'余灯归还')}
     if(r>=2&&u.kills>kills)gain(u,'lamps',1,5,'余灯')
     break
    }
    case 7:{
     const t=find(u.nemesis)||best(all,'atk'),more=r>=6&&u.nemesis
     u.nemesis=null
     for(let v of all)v.challenge=0
     t.challenge=round+1;t.taunt=true;rite?.debuff(t)
     hit(t,540,3.65*u.def);give(u,r>=5?32:25)
     if(more)hit(t,0,3.5*u.def)
     break
    }
    case 8:{
     let t=frail(),changed=false
     for(let k=0;k<3&&t;k++){
      if(!alive(t)){t=frail();changed=true}
      hit(t,(r>=4?370:340)+(k===2&&changed?140:0),0,'pierce')
     }
     if(r>=6&&frail()){t=frail();hit(t,275,0,'pierce')}
     if(ctx.targets.size)arrows(u,Array.from(ctx.targets).at(-1),1)
     loose(u);break
    }
    case 17:
     for(let t of friends){clean(t);restore(t,380);if(r>=6&&t!==u){t.ticket=true;note(t,'借时')}}
     for(let t of lowA().slice(0,2))give(t,22)
     u.clock=round+1;note(u,'回钟');break
    case 18:for(let t of all)if(hit(t,r>=5?355:320)){t.postEnd=round+1;rite?.debuff(t);note(t,'易伤','advantage')}
     if(marked('letter'))marked('letter').letter=round+1
     break
    case 21:{
     let t=marked('sight')||highBack()
     if(hit(t,r>=5?865:815,0,'pierce',0,{factor:t.acted?1.4:t.skipped||t.freeze?1.3:1})&&r>=6&&t.skipped)shot(u,alive(t)?t:back()[0],260,'雪尽天开',0,true)
     break
    }
    case 22:area(all,295)
     for(let t of friends){give(t,r>=5?20:17);if(t!==u){if(t.done)t.accurate=round+1;else empower(t,.3)}}break
    case 23:{
     let t=frail()
     for(let z=0;z<3&&t;z++){if(!alive(t))t=frail();hit(t,r>=5?245:225)}
     for(let v of others){empower(v,.3);if(v.dance>=round&&!v.renew){v.dance++;v.renew=true}}
     break
    }
    case 24:area(front,370,u.def*2.35);for(let t of friends)give(t,16);u.double=round+1;break
    case 25:{
     let t=marked('hook')||highBack()
     const count=2+Math.max(u.rope,u.license?2:0)
     if(u.license&&r>=6){t.siege=round+1;rite?.debuff(t)}
     u.rope=0;u.license=false
     for(let z=0;z<count&&t;z++){if(!alive(t))t=frail();hit(t,r>=5?325:305,0,'pierce')}
     break
    }
    case 26:{
     if(friends.some(t=>t.freeze))u.extra=round
     for(let t of friends){clean(t,true,false);give(t,r>=5?17:15)}
     area(all,310);break
    }
    case 27:{area(all,r>=5?425:365)
     const richest=best([...ctx.targets].filter(t=>t.ember>0),'ember')
     for(let t of ctx.targets){
      if(!alive(t))continue
      const burned=t.burn
      if(burned){
       let dmg=burned*burnTick(t);t.burn=0;heat(t);note(t,'引线引爆');damage(u,t,dmg,'fire')
      }
      if(t.ember&&alive(t)){
       let fire=t.ember;t.ember=0;damage(u,t,fire,'fire')
       if(t===richest&&alive(t)&&trigger(u,27,true))starHit(u,t,0,fire*.6,false,true)
      }
      if(burned&&r>=6&&alive(t)&&!t.burn)ignite(u,t,1)
     }
     }break
    case 29:{
     const h=u.heat;u.heat=0;area(front,365,u.def*2.6)
     let over=0;for(let t of friends)over+=restore(t,210+(r>=4?85:75)*h)
     if(h===4){
      for(let t of rowTargets(friends))shield(u,t,1.8*u.def,ctx.scale)
      if(r>=6)shield(u,lowestShield(rowTargets(friends)),Math.min(over*.35,u.hp*.2))
      if(r>=2)u.heat=1
     }break
    }
    case 32:for(let t of all)shot(u,t,350,'花鸟合奏')
     haste();for(let t of friends)restore(t,285);giveDew(u,soft());break
    case 33:area(all,230,u.def*1.2);u.domain=round+1;u.spent=0;note(u,'鲸庭展开');break
    case 34:area(all,350);for(let t of friends)clean(t);u.concert=round+1;note(u,'盛演');break
    case 35:
     u.spent=u.nuclei;u.nuclei=0
     for(let t of rivals)t.sunMark=false
     ray(u,u.spent,1)
     if(r>=6&&foes().length){note(u,'日落 · 初演');ray(u,5,.6)}
     u.eclipse=2;note(u,'日蚀');break
   }
   if(j===35&&!ult&&u.eclipse&&--u.eclipse===0){
     if(r>=6&&foes().length){note(u,'日落 · 终幕');ray(u,u.spent,.4)}
     u.lock=null;u.spent=0;u.givers=new Set()
   }
   for(let fn of ctx.queue)fn()
   if(modern)starAttack(u)
   linkAfter(u)
   if(j===5)shield(u,u,u.hp*.11)
   if(j===2)heal(u,soft(),u.atk*1.45)
   flushStars()
 }
 function cleanIf(t){if(t)clean(t,true,false)}
 function move(u){
  let j=u.j,kind='basic',borrow=false
  let iceOrLow=mates().some(t=>t.freeze||t.burn||t.life<t.hp*.8)
  const ultimateOK=j===35?!u.eclipse&&u.nuclei>=3:j===6?u.lamps>=3:j===2?iceOrLow:true
  const skillOK=j!==2||mates().some(t=>t.freeze||t.burn||t.life<t.hp*.9)||!mates().some(t=>t.candy)
  const locked=!!u.ultLock||u.silence===round;u.ultLock=false
  if(!locked&&round>=u.nextUlt&&ultimateOK){kind='ult';u.nextUlt=round+crewBook[j][8]}
  else if(round>=u.nextSkill&&skillOK){kind='skill';u.nextSkill=round+crewBook[j][7]}
  else if(u.ticket&&round<u.nextSkill&&skillOK){borrow=true;kind='skill';u.ticket=false;note(u,'借时 · 免耗')}
  newAction(u,kind)
  if(sun&&kind==='ult'){changeSun(3);sun.lastUlt=u.id}
  const eclipse=u.eclipse
  action(u,kind)
  if(sun&&u.gaze&&ctx.attacked)changeSun(2)
  if(ctx.targets.size&&foes().length&&u.follow&&odds(u.follow)){
   ctx.follow=true;hit(first(),followRatio);note(u,'追击')
  }
  if(sun&&u.divineGift&&u.life){
   u.divineGift--
   const paid=Math.min(u.life-1,Math.floor(u.hp*.12))
   u.life-=paid;note(u,'神恩 −'+paid)
  }
  return {category:kind,special:kind!=='basic',ability:(borrow?'借时 · ':'')+(eclipse?'日蚀 · ':'')+travellerData[j].skills[kind==='ult'?2:kind==='skill'?1:0][0]}
 }
 function enemyAction(actor){
  newAction(actor,'enemy')
  if(actor.rage){actor.rage=false;ctx.raging=true;note(actor,'破浪强袭')}
  const i=actor.img,allies=foes(),regular=mates(),foesTeam=regular.slice()
  const protector=hero(7),watch=hero(24)
  if(protector?.rank>=2&&protector.switchAt!==round){
   const old=regular.find(t=>t.ward>=round),q=low(regular.filter(v=>v!==protector))[0]
   if(old&&old.life>old.hp*.5&&q&&q.life<q.hp*.5){
    q.ward=old.ward;old.ward=0;protector.switchAt=round;note(q,'同守一线')
   }
  }
  ctx.lowHP=new Set(regular.filter(v=>v.life<v.hp/2));ctx.victims=new Set()
  const front=rowTargets(regular),rear=low(rowTargets(regular,false)),hurt=low(regular)[0]
  let first=front[0],ability='',special=false
  if(!actor.escort&&!actor.divine&&actor.breed==null&&round%3!==1&&actor.taunt&&actor.challenge>=round&&protector){
   first=protector;actor.taunt=false
  }
  // Existing monster scripts keep their native target rules.
  {
   const foes=foesTeam
  if(rite){
   special=true;ability=rite.move(actor,front[0],rowTargets(regular,false).at(-1))
  }else if(actor.shade!=null){
   special=actor.guardId!=null;ability=funeral.guardMove(actor,{hit,front,rear,shield,hurt,round,note})
  }else if(actor.divine){
   special=true;ability=echoes.move(actor,{all:foes,hit,shield,note,round,random});changeSun(8)
  }else if(actor.escort){
   special=true;ability=echoes.handMove(actor,sun,{front,rear,all:foes,hit,heal,note,change:changeSun,round})
  }else if(actor.breed!=null&&round%3===1){
   special=true;ability=shoal[actor.breed].move;shoalCast(actor,allies,foes,{hit,heal,shield,note})
  }else if(actor.side&&round%3===1){
   ability=i>=16?species[i-16][2]:beastMoves[i-10];special=true
   if(i===16){shield(actor,actor,actor.hp*.18);hit(first,115)}
   if(i===17)rear.forEach(t=>hit(t,82,0,'freeze',35))
   if(i===18)front.forEach(t=>hit(t,108,0,'burn'))
   if(i===19)hit(hurt,140,0,'pierce')
   if(i===20)[...allies].sort(weak).slice(0,2).forEach(t=>{heal(actor,t,actor.atk*1.4);t.freeze=false;t.burn=0;note(t,'净化','healing')})
   if(i===21){hit(rear[0],83);hit(rear[0],83)}
   if(i===22)foes.forEach(t=>hit(t,75,0,t===hurt?'burn':''))
   if(i===23){front.forEach(t=>hit(t,108));allies.forEach(t=>{t.haste=2;note(t,'加速','barrier')})}
   if(i===24){foes.forEach(t=>hit(t,85));allies.forEach(t=>heal(actor,t,actor.atk*.6))}
   if(i===25){front.forEach(t=>hit(t,135));allies.forEach(t=>shield(actor,t,t.hp*.1))}
   if(i===26){hit(hurt,130,0,'pierce');rear.forEach(t=>hit(t,65,0,'freeze',44))}
   if(i===27)foes.forEach(t=>hit(t,actor.life<actor.hp/2?128:92,0,'burn'))
   if(i===10)hit(first,130)
   if(i===11)hit(rear.at(-1),130)
   if(i===12)hit(first,110,0,'freeze',36)
   if(i===13)front.forEach(t=>hit(t,95,0,'burn'))
   if(i===14){shield(actor,actor,actor.hp*.16);hit(first,115)}
   if(i===15)foes.forEach(t=>hit(t,90,0,'burn'))
  }else if(actor.side){ability='普通攻击';hit(first,100)}

  }
  const whale=hero(33),sail=hero(22)
  if(whale&&ctx.damaged.size){
   let ct=Math.min(2,ctx.damaged.size+(whale.rank>=2&&ctx.broken.size?1:0))
   gain(whale,'tide',ct,6,'潮声')
  }
  if(sail?.rank>=6&&sail.behind&&sail.cross!==round&&[...ctx.broken].some(t=>t.id===sail.windWard)){
   sail.priority=round;sail.cross=round
  }
  if(hero(17))for(const t of ctx.damaged)if(alive(t)&&t.reserve){
   const v=Math.min(t.reserve,t.hp-t.shield);t.shield+=v;rite?.support(t,v);t.reserve-=v;t.peak=Math.max(t.peak,t.shield);if(v)note(t,'余盾 +'+v,'barrier')
   const keeper=hero(17),q=lowestShield(mates().filter(a=>a!==t))
   if(v&&q&&trigger(keeper,17,true))starShield(keeper,q,v*.4,keeper.hp*.08)
  }
  if(protector&&alive(protector)&&alive(actor)&&(ctx.wardOnce||actor.challenge>=round&&ctx.victims.size)&&protector.counters<2){
   protector.counters++;protector.lastCounter=round;protector.nemesis=actor.id
   shot(protector,actor,225,'逆潮',protector.def*(protector.rank>=4?1.25:.85))
   if(ctx.wardTarget&&alive(ctx.wardTarget)&&trigger(protector,7,true))starShield(protector,ctx.wardTarget,protector.def*1.3)
  }
  if(ctx.oathAbs&&trigger(watch,24,true))starShield(watch,lowestShield(rowTargets(mates())),ctx.oathAbs*.35,watch.hp*.08)
  flushStars()
  return {ability,special,category:'enemy'}
 }
 function endPhase(u){
  newAction(u,'end')
  switch(u.j){
   case 8:loose(u);return '弦外回声'
   case 32:{
    const x=marked('hook')||marked('beacon')||frail()
    if(x&&x.hook>=round&&x.sight>=round&&u.dew<Math.floor(u.atk*(u.rank>=4?4.2:3))&&trigger(u,32,true)){
     const dew=Math.min(Math.floor(u.atk*(u.rank>=4?4.2:3)),u.dew+Math.floor(u.atk*.8))
     resource(u,u,'dew',dew,dew-u.dew)
    }
    const bird=t=>shot(u,t,u.rank>=5?325:260,'鸟鸣')
    if(u.chorus===round){
     for(let t of foes())bird(t)
     shot(u,x,115,'主旋律')
    }else bird(x)
    if(u.rank>=2&&x&&(x.hook>=round||x.beacon>=round))giveDew(u,soft())
    if(u.rank>=6&&u.paid===round){
     shot(u,marked('hook')||marked('beacon')||frail(),420,'春潮重奏');heal(u,soft(),2.1*u.atk)
    }
    return '花铃鸟'
   }
   case 33:{
    const cost=Math.min(u.tide,3)
    u.tide-=cost;u.spent+=cost
    for(let t of foes())shot(u,t,195,'鲸歌',cost*u.def*(u.rank>=4?1.5:1.25))
    if(u.whaleRecord&&chief()&&trigger(u,33,true))starHit(u,chief(),0,Math.min(u.whaleRecord*.15,u.def*2.5),false,true)
    u.whaleRecord=0
    if(cost===3)for(let v of mates())if(!v.shield)shield(u,v,u.hp*.08)
    if(u.domain===round&&u.spent>=4&&u.rank>=6)for(let t of foes())shot(u,t,0,'鲸庭归潮',u.def*u.spent*.95)
    return '鲸歌 · '+cost+' 格潮声'
   }
   case 34:{
    if(!lead||!alive(lead)||!chorus.has(lead.j)||chorus.size<(u.rank>=2?2:3))return
    let pct=u.concert>=round?(u.rank>=5?.90:.7):(u.rank>=5?.55:.4)
    for(let t of foes()){
     let row=records.get(t.id);if(!row)continue
     let v=Math.floor(pct*(u.rank>=6?row[0]*1.5+row[1]:row[0]))
     if(v>0){note(u,'星环再演');damage(u,t,v,toll?.d===2&&toll.stage===3?'encore':'riposte');u.performed=round}
    }
    if(u.performed===round&&u.bestHit&&trigger(u,34,true)){
     for(const target of [lead,low(mates().filter(v=>v!==lead))[0]])starShield(u,target,u.bestHit*.08,u.hp*.1)
    }
    return '星环再演'
   }
   case 17:{
    for(const t of mates()){
     heal(u,t,Math.max(0,t.peakLife-t.life),t.hp*.2,1,true)
     const v=Math.max(0,Math.floor(Math.min(t.peak-t.shield,t.hp*.15)))
     if(v){t.shield+=v;rite?.support(t,v);note(t,'回钟 +'+v,'barrier')}
    }
    return '回钟'
   }
   case 24:{
    const t=low(mates().filter(v=>!v.front))[0]
    if(t){shield(u,t,u.hp*(u.rank>=5?.17:.14));return '移防'}
   }
  }
 }
 if(hero(0))for(const t of mates())shield(hero(0),t,hero(0).hp*.12)
 flushStars()
 const start=snapshot()
 if(trace)yield {roster,start,events}
 if(sun)yield* enterAct(true)
 if(toll&&trace){
  marks=[]
  if(bell)yield event(toll,'这口钟，好像已经响过十三次了。','keeper53',true)
  yield event(toll,funeral.acts[0],'procession',true)
 }
 for(;round<=15;round++){
  if(music)music.bestHit=0
  records=new Map();relay=new Set();chorus=new Set();dancers=0;danceUsed=0;oath.clear();keys.clear()
  lead=hero(34)?mates().filter(v=>v!==music).at(-1):null
  for(const u of roster){
   if(u.scorchEnd<round)u.scorch=0
   if(u.rendEnd<round)u.rend=0
   u.done=false;u.acted=false;u.skipped=false;u.lead=u===lead;u.peak=u.shield;u.peakLife=u.life
   u.imprint=!!hero(17)&&!!u.shield&&!u.side;u.counters=0
   if(!(u.emberUntil>=round))u.ember=0
   if(u.j===25&&!marked('hook'))u.rope=0
   if(u.j===35&&!u.givers){u.givers=new Set();u.nuclei=0}
  }
  if(rite){
   marks=[]
   if(rite.begin()){
    flushStars();rite.nails()
    if(trace)yield event(toll,'讣告 · 结算','proc')
    yield* nextAct()
    if(!mates().length||!foes().length)break
   }
  }
  newAction(mates()[0],'pet')
  if(round%3===2&&S.ocean?.pet>=0){
   const o=S.ocean,k=o.pet,m=mascots[k],ratio=(m[3]+m[4]*o.pets[k])/100
   const allies=living(0),foes=living(1),mean=allies.reduce((v,u)=>v+u.atk,0)/allies.length
   actor=allies[0];marks=[]
   if(k===0)allies.forEach(u=>shield(actor,u,u.hp*ratio))
   if(k===1)foes.forEach(u=>damage(actor,u,directDamage({atk:mean},u,ratio*100,0,echoes.factor({},u))))
   if(k===2)allies.forEach(u=>{u.burn=0;heal(actor,u,u.hp*ratio);note(u,'净化','healing')})
   if(k===3){allies.forEach(u=>{u.haste=1;note(u,'加速','barrier')});let t=foes.sort(weak)[0];damage(actor,t,directDamage({atk:mean},t,ratio*100,0,echoes.factor({},t)))}
   rite?.nails()
   if(trace){events.push({actor:actor.id,round,marks,ability:m[0]+' · '+m[1],special:true,states:snapshot()});yield events[events.length-1]}
   if(sun?.turnPage)yield* enterAct()
   if(rite)yield* nextAct()
   if(!living(1).length)break
  }

  let speed=u=>u.speed*(u.noon===round?.8:1)+(u.haste?20:0)-(u.awe===round?20:0)-(u.exile===round?25:0)-(u.slow===round?60:0)
  const order=roster.filter(alive).sort((a,b)=>speed(b)-speed(a)||a.side-b.side||a.index-b.index)
  for(const t of order)if(t.haste)t.haste--
  const sail=hero(22)
  if(sail){
   marks=[];sail.behind=!!order[0].side
   if(sail.behind){const t=soft();shield(sail,t,sail.hp*.14);t.burn=0;sail.windWard=t.id
    if(trigger(sail,22,true))t.windResist=round
   }
   else sail.priority=round
   if(trace&&marks.length)yield event(sail,'风向预判')
  }
  for(const u of order){
   if(!alive(u)||u.born===round)continue
   if(!mates().length||!foes().length)break
   marks=[];newAction(u,'turn')
   if(sun&&u.noon===round){u.noon=0;damage(sun,u,Math.floor(u.hp*.05),'fire',true)}
   if(alive(u)&&u.burn){if(u.side)heat(u);u.burn--;damage(u.source,u,burnTick(u),'fire')}
   let effect={ability:'灼烧倒下',special:false}
   if(alive(u)){
    if(u.freeze){u.freeze=false;u.skipped=true;u.thaw=round+1;note(u,'冰封 · 跳过行动','barrier');effect.ability='冰封 · 跳过行动'}
    else{
     if(u.j===17)for(let v of party)v.reserve=0
     if(toll?.stage===3&&!u.side)toll.actions++
     effect=u.side?enemyAction(u):move(u);u.acted=true
    }
    if(u.side&&alive(u)){
     if(u.sword>=round&&hero(1))sword(hero(1),u)
     if(u.sight>=round&&hero(21))falcon(hero(21),u)
    }
   }
   u.done=true;rite?.nails()
   if(trace)yield event(u,effect.ability,effect.category,effect.special)
   if(sun?.turnPage)yield* enterAct()
   if(rite)yield* nextAct()
  }
  for(const j of [8,32,33,34,17,24]){
   if(!foes().length||!mates().length)break
   const u=hero(j);if(!u)continue
   if(j===8&&!u.arrows.length||j===33&&!(u.domain>=round)||j===17&&!(u.clock>=round)||j===24&&(u.rank<2||oath.size))continue
   marks=[];const name=endPhase(u);flushStars();rite?.nails()
   if(trace&&name&&marks.length)yield event(u,name)
   if(sun?.turnPage)yield* enterAct()
   if(rite)yield* nextAct()
  }
  if(sun&&alive(sun)&&mates().length){
   const lamps=mates().filter(v=>v.acted)
   if(lamps.length>=4){
    const focus=lamps.reduce((v,t)=>v+t.atk+t.def+t.hp*.08,0)
    const hitTotal=lamps.length===5?Math.min(sun.hp*(n===3?.035:.075),focus*29):Math.min(sun.hp*.024,focus*12)
    const carrier=lamps.slice().sort((a,b)=>a.damage-b.damage)[0]
    marks=[];newAction(carrier,'end')
    note(carrier,'引航 ×'+lamps.length)
    damage(carrier,sun,Math.floor(hitTotal*echoes.factor({},sun)),'guiding')
    if(trace)yield event(carrier,'群星引航 · '+lamps.length+' 灯','guide',true)
    if(sun.turnPage)yield* enterAct()
   }
  }
  if(!mates().length||!foes().length)break
  if(rite){
   marks=[]
   const name=rite.end();flushStars();rite.nails()
   if(trace)yield event(toll,name,toll.hidden?'hidden53':toll.judgement?'void53':'toll53',true)
   yield* nextAct()
   if(!mates().length||!foes().length)break
  }
  if(sun){
   if(sun.stage===2&&round>sun.dawnRound)sun.drop--
   if(sun.doomAt&&round>=sun.doomAt||sun.stage===2&&sun.drop<=0){
    sun.judgement=sun.divinity===100?'世界初明':'此后，世间再无夜晚'
    marks=[]
    for(const v of mates()){v.life=0;v.shield=0;note(v,'神罚 · 沉寂')}
    if(trace)yield event(sun,sun.judgement,'judgement',true)
    break
   }
  }
 }
 if(sun&&!sun.life&&mates().length===5&&sun.divinity<25&&sun.falls===9){
  sun.totalEclipse=true
  if(trace){marks=[];yield event(sun,'最后的日食','eclipse',true)}
 }
 if(trace&&sun&&!sun.life&&mates().length){
  marks=[];yield event(sun,'晚安，太阳','sunset',true)
 }
 if(toll&&trace&&!toll.life&&!toll.hidden){marks=[];yield event(toll,'今日，死期未至','victory53',true)}
 for(const u of roster){delete u.source;delete u.givers;delete u.obits}
 return {roster,start,events,rounds:Math.min(15,round),won:!foes().length&&!!mates().length,timeout:round>15}
}
