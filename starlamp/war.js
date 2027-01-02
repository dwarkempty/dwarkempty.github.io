let war=null,patrolBattle=null,previousWar=null,formationTo='出征'
// Battle image IDs use a different index from the permanent character IDs.
const v6Sprite={8:0,9:1,53:2,54:3,55:4}
const sprite=i=>i===102?'<span class="actor bell53" aria-hidden=true></span>':i>=120&&i<=127?shadeArt(i-120):i>=110&&i<119?'<span class="actor handArt51" style="--handX:'+((i-110)%3*50)+'%;--handY:'+Math.floor((i-110)/3)*50+'%" aria-hidden="true"></span>':i===101?'<span class="actor sunAvatar" aria-hidden=true></span>':pixelUnit(i)||legacySprite(i)
const legacySprite=i=>v6Sprite[i]!=null?`<span class="actor ${i>=38?'guest':'skin'+i} v6Unit" aria-hidden=true style="--x:${v6Sprite[i]*25}%;--y:50%"></span>`:i>=64?shoalSprite(i-64):i>=38?`<span class="actor guest" aria-hidden=true style="--x:${(i-38)%5*25}%;--y:${Math.floor((i-38)/5)*100/3}%"></span>`:i>=16?seaSprite(i-16):`<span class="actor skin${i}" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%" aria-hidden=true></span>`
function tactics(j){
 const h=S.heroes[j],i=heroIcon(j),k=kits[i],v=heroSheet(j),sk=signature(j)
 const lines=[
  [i,k[0],'战技 · 冷却 '+crewBook[j][7]+' 回合',boostedSkill(j,1),true],
  [10+growthType[j],passive[j],'常驻 · 随技能提升',activeDescription(j,3),true],
  [i,sk.name+' Lv.'+effectiveSkill(j,2),'终结技 · 冷却 '+crewBook[j][8]+' 回合',boostedSkill(j,2),true],
  [13+i%3,k[3],'专属被动',activeDescription(j,4),true],
  [i,travellerData[j].skills[0][0],'普通攻击',boostedSkill(j,0),true]
 ]
 render('属性与技能',`<div class=rankhead>${sprite(j>=18?j+20:i)}<div><b>${names[j]} · ${k[1]}</b><small>${houses[element[j]]}系　${jobs[j]}　星轨 ${orb(j).rank}/6</small></div></div>
 <div class=attributes>${Object.entries({atk:'攻击',def:'防御',hp:'生命',...attrs}).map(([id,title])=>`<span>${title}<b>${fmt(v[id])}${['atk','def','hp','speed'].includes(id)?'':'%'}</b></span>`).join('')}</div>
 <div class=tabs>${stances.map((s,idx)=>`<button class="${h.style===idx?'selected':''}" data-go=战术${idx}>${s}</button>`).join('')}</div>
 <center class=boost>${stanceNotes[h.style]}　·　可免费切换</center>
 <div class=lineTitle>队伍技能 <small>全体队战生效</small></div>
 ${lines.map(([img,title,info,t,on],idx)=>`<article class="lesson ${on?'':'sealed'}">${idx===0||idx===2?skillTile(j):tile(img)}<div><strong>${title}</strong>　<small>${!on?idx===2?'10 级进阶解锁':'6 星解锁':info}</small><p>${terms(t)}</p></div></article>`).join('')}
 <p>数值为个人面板，出战另计阵型、灯塔与旅伴技能。技能轮空时普通攻击。星镜试炼沿用个人规则。</p>
 ${act('伤害公式与试算','验算')}${act('返回养成','养成')}`,'养成','academy tactics')
}
function formation(){
 return `<div class=formation><div class=tabs>${forms.map((f,i)=>`<button class="${S.form===i?'selected':''}" data-go=阵${i}>${f.name}</button>`).join('')}</div>
 <center class=boost>${forms[S.form].note}</center>
 <div class=formationrow>${S.team.map((j,i)=>`<button data-go=首位${i}>${face(j)}<b>${i<forms[S.form].front?'前':'后'}${i+1}</b></button>`).join('')}</div>
 <small>点上方头像移至首位。普通攻击优先前排，点下方卡片可上下阵。</small></div>`
}
function rules(n){
 render('战斗手册',`<article><strong>出手与胜负</strong><p>最多 5 位旅伴。每轮双方按速度从高到低行动，同速时我方优先、同队依序。15 回合内击倒全部敌人即获胜。超时视为撤退。</p><strong>主动与绝技</strong><p>战技首回合就绪，终结技第二回合就绪。技能分别计时，同时就绪优先终结技。其余时间普攻。专属被动初始解锁。</p><strong>阵型与加成</strong><p>普通攻击先打前排，再打后排，优先靠前的站位。灯塔研修提高全员攻、防、生命。减伤上限 65%，吸血上限 80%。暴击和暴伤无面板上限，暴击率先扣抗暴，再进行概率判定。</p>
 <strong>星辉 → 炎阳 → 森风 → 霜月 → 星辉</strong><p>顺向增伤 30%，逆向降低 30%，SR 攻击中立。命中扣除敌方闪避，暴击扣除抗暴。穿透降低防御影响。追击触发时追加 125% 攻击。控制命中和抵抗修正冰封概率。</p><strong>异常状态</strong><p>灼烧在目标接下来两次行动前（千灯装备自己的星器时为三次）造成旅伴 95% 或敌人 28% 攻击的伤害，刷新不叠加。冰封跳过一次行动，解冻后免疫冰封至下一轮结束。中后段破浪首领首次降至半血时获得 18% 生命盾并解冻，下次行动伤害提高 45%。护盾优先抵挡伤害。加速影响下一回合排序。</p></article>${act('返回备战',n?'航'+n:'星穹塔')}`,n?'航'+n:'星穹塔','academy')
}
function launch(mode,n,boost=0){
 if(mode==='divine'&&!echoes.ready(n))return false
 if(mode==='supply'&&!portEvents.canRun(n)){msg('今日资源副本次数已用完');return false}
 if(mode==='hunt'){
  if(n!==huntNext()||n>3)return
  S.night.hunt=huntToday()
 }
 if(mode==='night'&&(n!==S.night.at+1||n>96))return
 if(mode==='sea'&&(n!==nextSea()||n>oceanTotal||S.ocean.offers.length))return
 if(mode==='tide'&&(n!==S.beacon.floor+1||n>tideCap))return
 if(mode==='story'&&(n<1||n>S.stage||n>storyMax)||mode==='tower'&&(n!==S.port.floor+1||n>floorCap))return
 const stream=combatSteps(mode,n,boost)
 war={mode,n,boost,stream,...stream.next().value,idx:0,paused:false}
 if(passage?.fast){endWar();return true}
 playWar()
 return true
}
function playWar(){
 let w=war
 const title=w.mode==='divine'?echoes.label(w.n):w.mode==='supply'?portEvents.label(w.n):w.mode==='hunt'?'巡航悬赏 · 第 '+w.n+' 场':w.mode==='night'?nightTitle(w.n):w.mode==='sea'?seaTitle(w.n):w.mode==='tide'?tideTitle(w.n):w.mode==='story'?sectorCode(w.n)+'　'+sectorTitle(w.n):'星穹塔 · '+w.n+' 层'
 render(title,`<div class="warzone ${w.mode==='sea'?'seaField':''} ${battleField(w.mode,w.n)}">
 <div class=barFight><b>暮星港</b><span class=roundNow>第 1 / 15 回合</span><b>雾潮</b></div>
 <div class=vitals></div>${w.mode==='divine'?'<div class=echoForecast></div><div class=solarRead></div>':''}<div class=notice>✦　战斗开始　✦</div><div class=stage56><div class=actors></div><canvas class=paint56 aria-hidden=true></canvas></div></div>
 <div class=warControls>${harborSound.button()}${back('战停','暂停') }${back('战速','×'+S.pace+' 倍速')}${autoSwitch(w)}${back('战跳','跳至结算')}</div>
 <div class=warPulse></div><div class=warNotes></div>
 <div class=warTip>点选旅伴或敌人查看属性与状态　·　自动暂停</div>`,w.mode==='divine'?'诸神残响':w.mode==='supply'?'资源副本':w.mode==='hunt'?'悬赏':w.mode==='night'?'夜航':w.mode==='sea'?'远航':w.mode==='tide'?'潮汐航路':w.mode==='story'?'航'+w.n:'星穹塔','warPage')
 mountWar(w)
}
function patrolWave(root,wave=1){
 if(!root.isConnected||root.closest('[hidden]'))return
 const n=Math.max(1,Math.min(storyMax,S.stage-1))
 const stream=combatSteps('story',n)
 const w={stream,...stream.next().value,patrol:root,wave,idx:0,paused:false}
 root.querySelector('.warzone').className='warzone '+(n>18?battleField('story',n):'seaField')
 root.querySelector('.warzone').innerHTML='<div class=barFight><b></b><span class=roundNow>第 '+wave+' 波</span><b></b></div><div class=vitals></div><div class=notice>巡游 · '+sectorTitle(n)+'</div><div class=actors></div>'
 root.querySelector('.warPulse').textContent='巡游 · 第 '+wave+' 波'
 root.querySelector('.warNotes').replaceChildren()
 patrolBattle=w
 mountWar(w)
}
function mountWar(w){
 const zone=(w.patrol||document).querySelector('.warzone')
 if(w.mode==='hunt'){
  w.scenery??=battleField('hunt',w.n)
  zone.className='warzone '+w.scenery
 }
 if(!w.patrol&&harborSound.visual().level===2&&zone.classList.contains('coastField')&&typeof coastWeather==='function')coastWeather(zone)
 zone.querySelector('.actors').innerHTML=w.roster.map(u=>{
  const row=w.roster.filter(x=>x.side===u.side&&x.front===u.front)
  const x=u.divine?16.5:u.escort?40.5:u.front?36:13, count=row.length
  const y=u.divine?52:u.escort?[0,32,55,78][u.index]:60+(row.indexOf(u)-(count-1)/2)*[0,0,31,25,19,15][count]
  return `<div class="fighter ${u.escort?'sunGuard':''} ${count>=4?'compact':''} ${u.side?'opponent':''} ${u.chief?'chief':''}" style="left:${u.side?100-x:x}%;top:${y}%;--hue:${tints[u.e]};--lag:-${u.index*.32}s">
  <div class=unitCard><small>${u.side?u.name:shortHero(u.j)}</small><div class=hpLine><div></div></div><div class=armorLine></div>${!u.side&&w.mode==='divine'&&w.n>=7&&w.n<=9?'<span class=years53></span>':''}</div>
  <div class=motion>${sprite(u.img)}</div><span class=affects></span><div class=bursts></div><button class=examine data-go=验人${u.id} aria-label="查看${u.name}的战斗数值"></button></div>`
 }).join('')
 w.visibleStates=null;w.units=Array.from(zone.querySelectorAll('.fighter'))
 w.zone=zone;w.duration=w.patrol&&w.wave>1?330:500;w.elapsed=0;w.action=null
 w.animations=[];w.reduced=!harborSound.visual().level
 impact56.mount(w)
 showVitals(w,w.start)
 if(w.patrol&&w.wave>1){
  for(const el of zone.querySelectorAll('.opponent'))
   warMotion(w,el,[{transform:'translateX(6cqw)',opacity:0},{transform:'none',opacity:1}],0,.9)
 }
 if(!w.patrol)harborSound.cue(w.roster.some(u=>u.chief)?'boss':'start')
 runWar(w)
}
function showVitals(w,states){
 const prev=w.visibleStates
 w.visibleStates=states
 if(w.mode==='divine')echoes.refresh(w,states)
 const totals=[0,1].map(side=>{
  let health=0,hp=0,count=0
  w.roster.forEach((u,i)=>{
   if(u.side!==side)return
   const s=states[i],el=w.units[i]
   if(!u.escort){health+=s.life;hp+=s.hp||u.hp}if(s.life)count++
   const old=prev?.[i]
   if(old&&old.life===s.life&&old.shield===s.shield&&old.freeze===s.freeze&&old.burn===s.burn&&old.haste===s.haste&&old.status===s.status)return
   el.classList.toggle('fainted',!s.life)
   el.classList.toggle('iced',!!s.freeze)
   el.querySelector('.hpLine div').style.width=100*s.life/(s.skin?.hp||s.hp||u.hp)+'%'
   el.querySelector('.armorLine').style.width=Math.min(100,100*s.shield/(s.skin?.hp||s.hp||u.hp))+'%'
   el.querySelector('.affects').textContent=[s.burn?'燃':'',s.freeze?'冻':'',s.haste?'速':'',s.shield?'盾':''].join('').slice(0,2)+(s.status?' '+s.status.split(' · ')[0]:'')
   el.classList.toggle('raging',!!s.status?.includes('蓄势'))
   el.classList.toggle('aimed',!!s.status?.includes('航标'))
  })
  return {pct:100*health/hp,count}
 })
 const vitals=w.zone.querySelector('.vitals')
 if(!vitals.childElementCount)vitals.innerHTML='<span><b></b></span><span><b></b></span>'
 w.zone.querySelectorAll('.barFight b').forEach((el,i)=>{
  const value=i&&w.mode==='divine'&&(w.n<=3||w.n>=7&&w.n<=9)?(w.n<=3?'无量大日 · ':'万世终丧 · ')+Math.ceil(totals[i].pct)+'%':(i?'雾潮':'暮星港')+'  '+totals[i].count+'人 · '+Math.ceil(totals[i].pct)+'%'
  if(el.textContent!==value)el.textContent=value
  vitals.children[i].firstElementChild.style.width=totals[i].pct+'%'
 })
}
function warMotion(w,node,frames,from=0,to=1){
 if(w.reduced||!node.animate)return
 const anim=node.animate(frames,{duration:(to-from)*w.duration,fill:'both',easing:'linear'})
 anim.pause()
 w.animations.push({anim,from})
}
function clearAction(w){
 w.units.forEach(el=>{el.classList.remove('activeF');el.querySelector('.bursts').replaceChildren()})
 w.zone.querySelectorAll('.flight,.battleFX').forEach(el=>el.remove())
}
function historicalActor(w,e,id){
 const i=w.roster.findIndex(u=>u.id===id),u=w.roster[i],skin=e.states?.[i]?.skin
 return skin?{...u,...skin}:u
}
function beginAction(w,e){
 const zone=w.zone,index=w.roster.findIndex(u=>u.id===e.actor),actor=historicalActor(w,e,e.actor),me=w.units[index]
 clearAction(w)
 me.classList.add('activeF')
 zone.querySelector('.roundNow').textContent=w.patrol?'第 '+w.wave+' 波':e.round+' / 15 回合'
 zone.style.setProperty('--magic',tints[actor.e])
 zone.querySelector('.notice').innerHTML=`<div>${e.special&&!actor.divine&&!actor.escort?(actor.side?tile(10+actor.img%6):skillTile(actor.j)):''}${actor.side?actor.name:shortHero(actor.j)}　${e.ability}</div>`
 const ids=new Set(e.marks.map(m=>m.id))
 const targets=w.units.filter((_,i)=>w.roster[i].side!==actor.side&&ids.has(w.roster[i].id))
 const moving=me.querySelector('.motion')
 impact56.reset(w)
 if(actor.divine&&!(w.fx&&!w.reduced&&theater58.divine(actor,e))&&(!w.reduced||['procession','void53','victory53','keeper53','hidden53','sunrise','sunset','judgement','eclipse'].includes(e.category))&&echoes.cast(w,e))return
 if(w.reduced)return
 if(impact56.begin(w,e,actor,index))return
 if(!w.patrol&&typeof chargeAura==='function')chargeAura(w,me,actor,e)
 burstFrame(w,actor,e)
 if(e.special){
  harborSound.cue('cast',actor.side?.3:-.3)
  warMotion(w,moving,[{transform:'none'},{transform:'translateY(-2cqw) scale(1.16)',filter:'brightness(1.55)',offset:.31},{transform:'none'}])
  for(const target of targets){
   const dx=target.offsetLeft-me.offsetLeft,dy=target.offsetTop-me.offsetTop
   const orb=document.createElement('span')
   orb.className='flight'
   orb.style.cssText='left:'+me.offsetLeft+'px;top:'+me.offsetTop+'px;rotate:'+Math.atan2(dy,dx)+'rad'
   zone.append(orb)
   warMotion(w,orb,[{translate:'-50% -50%',opacity:0},{opacity:1,offset:.18},{translate:'calc(-50% + '+dx+'px) calc(-50% + '+dy+'px)',opacity:1},{opacity:0}],.12,.43)
  }
 }else if(targets.length){
  const dx=targets[0].offsetLeft-me.offsetLeft,dy=targets[0].offsetTop-me.offsetTop
  const dash='translate('+(dx-Math.sign(dx)*zone.clientWidth*.135)+'px,'+dy+'px)'
  warMotion(w,moving,[{transform:'none'},{transform:dash+' scale(1.08)',offset:.38},{transform:dash,offset:.5},{transform:'none'}])
  harborSound.cue('slash',actor.side?.25:-.25)
 }
}
function impact(w,e){
 const kinds=e.marks.map(m=>m.kind)
 const critical=kinds.includes('critical')
 let sound=critical?'crit':e.marks.some(m=>m.s==='冰封')?'frost':kinds.includes('fire')?'flame':kinds.includes('healing')?'heal':kinds.includes('normal')?'hit':kinds.includes('barrier')?'shield':'turn'
 if(w.fx?.scene?.broken)sound='fracture'
 else if(w.fx?.scene?.heavy&&sound!=='heal'&&sound!=='shield')sound='smash'
 harborSound.cue(sound,e.actor.startsWith('a')?.32:-.32)
 showVitals(w,e.states)
 let total=0,healed=0
 w.roster.forEach((u,i)=>{
  const marks=e.marks.filter(m=>m.id===u.id)
  if(!marks.length)return
  const target=w.units[i],box=target.querySelector('.bursts')
  const parts=new Map()
  let hit=false
  for(const m of marks){
   const value=Number(m.s.match(/\d+$/)?.[0]||0),label=m.s.replace(/\d+$/,'')
   if(['normal','critical','fire','riposte'].includes(m.kind)&&value){total+=value;hit=true}
   if(m.kind==='healing')healed+=value
   const prev=parts.get(label)
   parts.set(label,{kind:m.kind,value:(prev?.value||0)+value})
  }
  const text=compactMarks(parts)
  if(w.fx?.scene){
   impact56.contact(w,i,hit,text)
   return
  }
  if(w.reduced){
   box.innerHTML='<div class=popups>'+text+'</div>'
   return
  }
  box.innerHTML=`<div class="${hit?'impactStar':'haloWard'}"></div><div class=popups>${text}</div>`
  if(!w.patrol&&typeof strikeAura==='function')strikeAura(w,target,marks,hit)
  surgeImpact(w,target,marks,e)
  const flash=box.firstElementChild
  warMotion(w,flash,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.25)',opacity:.85,offset:.32},{transform:'scale(1.55)',opacity:0}],.39,.86)
  warMotion(w,box.querySelector('.popups'),[{transform:'scale(.72)'},{transform:'translateY(-4cqw) scale(1.12)',offset:.34},{transform:'translateY(-8cqw)',opacity:.85}],.39,1)
  if(hit)warMotion(w,target.querySelector('.actor'),[{filter:'brightness(2.4)',translate:(u.side?3:-3)+'cqw 0'},{filter:'brightness(1)',translate:'0 0'}],.39,.8)
 })
 const actor=historicalActor(w,e,e.actor)
 const seen=new Set(e.marks.map(m=>historicalActor(w,e,m.id).name))
 const panel=w.patrol||document
 panel.querySelector('.warPulse').innerHTML=`<span>${actor.side?actor.name:shortHero(actor.j)} · ${e.ability}</span><b>${total?'伤害 '+battleNumber(total):''} ${healed?'治疗 +'+battleNumber(healed):''}</b>`
 const log=panel.querySelector('.warNotes')
 log.insertAdjacentHTML('afterbegin',`<div><small>第 ${e.round} 回合</small> <b style="color:${actor.side?'#ff9eaa':'#92ffe4'}">${actor.side?actor.name:shortHero(actor.j)}</b> → ${[...seen].join('、')||'自身'} <span>${e.ability}</span></div>`)
 if(log.children.length>3)log.lastChild.remove()
}
// Keep the intermission on the same pausable clock as the action. Cancelling
// a filled animation alone restores the projectile and the damage at frame 0.
function turnPatrolWave(w,won){
 clearAction(w)
 w.action=null;w.between=true;w.elapsed=0;w.duration=w.reduced?240:420
 const notice=w.zone.querySelector('.notice')
 notice.textContent=won?'海雾散去 · 继续巡游':'整队休息 · 即将出发'
 notice.style.color='#ffe5a4'
 for(const el of w.zone.querySelectorAll('.opponent'))
  warMotion(w,el,[{opacity:1},{opacity:0,transform:'translateX(2cqw)'}],0,.8)
 warMotion(w,notice,[{opacity:1},{opacity:1,offset:.55},{opacity:0,transform:'translateY(-1cqw)'}])
}
function runWar(w){
 let last=performance.now()
 function frame(now){
  if(w.paused)return
  if(w.patrol?patrolBattle!==w||!w.patrol.isConnected||w.patrol.closest('[hidden]'):w!==war)return
  const dt=Math.min(90,Math.max(0,now-last))
  last=now
  const speed=w.patrol?1.5:S.pace
  const held=Math.min(dt,w.stop56||0)
  w.stop56=(w.stop56||0)-held
  w.elapsed+=(dt-held)*speed
  // When a mobile frame runs late, still display contact before advancing.
  if(w.action&&!w.hit&&w.elapsed>w.duration*.65)w.elapsed=w.duration*.65
  if(w.action&&!w.hit&&w.elapsed>=w.duration*.39){
   w.hit=true
   impact(w,w.action)
   impact56.freeze(w,speed)
  }
  if(w.elapsed>=w.duration){
   for(const {anim} of w.animations)anim.cancel()
   w.animations=[]
   if(w.between)return patrolWave(w.patrol,w.wave+1)
   if(w.stream){
    const step=w.stream.next()
    if(step.done){
     if(w.patrol){
      turnPatrolWave(w,step.value.won)
      w.frame=requestAnimationFrame(frame)
      return
     }
     Object.assign(w,step.value);delete w.stream;return endWar()
    }
   }
   if(w.idx>=w.events.length)return endWar()
   w.elapsed-=w.duration
   w.action=w.events[w.idx++];w.hit=false
   w.duration=['procession','void53','victory53','keeper53','hidden53','sunrise','sunset','judgement','eclipse'].includes(w.action.category)||/于是，便有了光|一切所得，皆有所归|九重日冕/.test(w.action.ability)?(w.reduced?620:2150)*Math.min(2,S.pace):w.action.category==='ult'&&!w.reduced&&!w.patrol?1450:w.action.special?980:680
   if(w.fx&&!w.reduced&&theater58.divine(w.roster.find(u=>u.id===w.action.actor),w.action))w.duration=1550
   beginAction(w,w.action)
  }
  if(impact56.tick(w,now,dt)){
   for(const {anim,from} of w.animations)anim.currentTime=Math.max(0,w.elapsed-from*w.duration)
  }
  w.frame=requestAnimationFrame(frame)
 }
 w.frame=requestAnimationFrame(frame)
}

function endWar(){
 let w=war
 if(!w)return
 cancelAnimationFrame(w.frame);war=null
 if(w.stream){Object.assign(w,finishCombat(w.stream));delete w.stream}
 if(!w.replay&&w.mode==='divine')echoes.record(w)
 else if(!w.replay){w.loot=settleWar(w.mode,w.n,w.won,w.roster);if(w.loot){portEvents.victory(w.roster);logKills(w.roster);workOrders();S.night.dayWins++}}
 impact56.dispose(w)
 delete w.zone;delete w.units;delete w.animations
 previousWar=w
 draw()
 if(passageResult(w))return
 harborSound.cue(w.won?'win':'loss')
 resultWar()
}
function resultWar(){

 let w=previousWar,story=w.mode==='story',tide=w.mode==='tide',sea=w.mode==='sea',night=w.mode==='night',hunt=w.mode==='hunt',supply=w.mode==='supply',divine=w.mode==='divine',next=divine?'诸神残响':supply?'资源副本':hunt?'悬赏':night?'夜航':sea?'远航':tide?'潮汐航路':story?'出征':'星穹塔'
 let party=w.roster.filter(u=>!u.side),record=Math.max(1,...party.map(u=>u.damage))
 let champ=party.find(u=>u.damage===record)
 let subtitle=divine?echoes.label(w.n):supply?portEvents.label(w.n):hunt?'悬赏 · '+w.roster.find(u=>u.side).name:night?nightTitle(w.n):sea?seaTitle(w.n):tide?tideTitle(w.n):story?sectorCode(w.n)+' · '+sectorTitle(w.n):'星穹塔 · '+w.n+' 层'
 render(w.won?'胜利':'暂时撤退',`<div class=medal>${sprite((champ||party[0]).img)}<div><strong>${subtitle}</strong><p>${w.rounds} 回合　${champ?'输出最高 · '+champ.name:'战斗结束'}</p></div></div>
 ${sea&&w.won?seaReport(w.n):''}
 ${w.won?'':`<article class=chlog>${w.timeout?'回合耗尽。换上强袭战术，提升队伍伤害。':'试试让守卫站到首位，后排放入治疗或群盾旅伴。'}</article>`}
 ${!w.won&&!w.replay?growthLink(w.mode):''}
 ${divine?echoes.report(w):w.replay||w.won&&!w.loot?'<center class=fine>战斗回顾 · 无重复奖励</center>':w.loot?drops(w.loot):''}
 <div class=tableWar><div><span>旅伴</span><span>伤害</span><span>承伤</span><span>治疗</span><span>吸收</span></div>
 ${party.map(u=>`<div style="--bar:${u.damage*100/record}%"><b>${shortHero(u.j)}</b><b>${short(u.damage)}</b><span>${short(u.taken)}</span><span>${short(u.heals)}</span><span>${short(u.blocked)}</span></div>`).join('')}</div>
 ${divine?act('再次挑战','重战'):supply?act('返回资源副本 · 剩余 '+portEvents.remaining()+' 次','资源副本'):w.won?act(hunt?(w.n===3?'查看今日悬赏':'下一场悬赏'):night?(S.night.at===96?'群岛全通':'继续夜巡'):sea?(S.ocean.offers.length?'选择遗物':w.n%10?'继续远航':'返回航图'):tide?'返回潮汐航路':story?S.stage>storyMax?'外海通关 · 航图':w.n===S.stage-1?'下一关':'继续主线':'返回星穹塔',next):act('调整编队',hunt?'赏阵':night?'夜阵':sea?'远航阵':tide?'潮阵':story?'编队':'塔阵')}
 ${starLedger(party)}
 ${flex(back('战回','回放')+back('战详','回合战报')+(divine?back('诸神残响','返回诸神残响'):supply?back('港:编队','调整编队'):back(w.won?'旅伴':'重战',w.won?'养成':'再战一次')))}`,next,'journal resultsPage')
}
function warLog(){
 const w=previousWar
 render('回合战报',w.events.map((e,i)=>(!i||w.events[i-1].round!==e.round?'<h2>第 '+e.round+' 回合</h2>':'')+battleLogCard(w,e)).join(''),'战果','journal surgeLog')
}
function warUI(n){
 if(war){
  if(n==='战速'){
   S.pace=S.pace===4?1:S.pace*2
   localStorage.setItem(key,JSON.stringify(S))
   document.querySelector('[data-go=战速]').textContent='×'+S.pace+' 倍速';return
  }
  if(n==='战停'){
   war.paused=!war.paused;cancelAnimationFrame(war.frame)
   document.querySelector('.warPage').classList.toggle('halted',war.paused)
   document.querySelector('[data-go=战停]').textContent=war.paused?'继续':'暂停'
   if(!war.paused)runWar(war)
   return
  }
  if(n==='战跳')return endWar()
  cancelAnimationFrame(war.frame);impact56.dispose(war);war=null
 }
 if(n==='纪事')return chronicle()
 if(n==='夜阵'){formationTo='夜航';return collection(true)}
 if(n==='出征')return S.stage>storyMax?coastMap():chapterScene(S.stage)
 if(/^卷[012]$/.test(n))return chronicle(+n[1])
 if(/^航\d+$/.test(n))return chapterScene(+n.slice(1))
 if(/^战法\d+$/.test(n))return rules(+n.slice(2))
 if(/^征\d+$/.test(n))return launch('story',+n.slice(1))
 if(n==='战详')return warLog()
 if(n==='战果')return resultWar()
 if(n==='战回'){war={...previousWar,replay:true,idx:0,paused:false};return playWar()}
 if(n==='重战'){if(previousWar.mode==='hunt'&&huntNext()!==previousWar.n)return huntView();return launch(previousWar.mode,previousWar.n,0)}
 if(n==='远航阵'){formationTo='远航';return collection(true)}
 if(n==='潮阵'){formationTo='潮汐航路';return collection(true)}
 if(n==='塔阵'){formationTo='星穹塔';return collection(true)}
 if(n==='编队'){formationTo='出征';return collection(true)}
 if(n==='战技')return tactics(current)
 if(/^战术[012]$/.test(n)){
  S.heroes[current].style=+n[2];draw();return tactics(current)
 }
 if(/^阵[012]$/.test(n)){S.form=+n[1];draw();return collection(true)}
 if(/^首位[0-4]$/.test(n)){
  S.team.unshift(...S.team.splice(+n[2],1));draw();return collection(true)
 }
 if(n==='灯战')return lampTrial()
 return false
}
