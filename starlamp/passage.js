// 战中观察。以最后一帧已落地的数据为准，回放不会提前显示战果。
const moveGuide=[
 '攻击前排首位，造成 130% 攻击伤害。','突袭后排末位，造成 130% 攻击伤害。','攻击前排首位，造成 110% 伤害，36% 基础概率冰封。','前排全体受到 95% 攻击伤害并灼烧。','获得 16% 生命护盾，攻击前排首位 115%。','全体受到 90% 攻击伤害并灼烧。',
 '获得 18% 生命护盾，攻击前排首位 115%。','后排全体受到 82% 伤害，35% 基础概率冰封。','前排全体受到 108% 伤害并灼烧。','穿盾打击生命比例最低者，造成 140% 伤害。','为最虚弱的两位同伴各治疗 140% 攻击，净化冰封和灼烧。','攻击后排首位两次，每次 83%。','对全体造成 75% 伤害，点燃最虚弱者。','攻击前排全体 108%，全队加速。','攻击全体 85%，全队回复 60% 攻击的生命。','攻击前排全体 135%，全队获得各自 10% 生命护盾。','对最虚弱者穿盾一击 130%，再对后排造成 65% 伤害并有 44% 基础概率冰封。','全体受到 92% 攻击伤害并灼烧。半血以下倍率提高到 128%。'
]
function fieldSkill(u){
 if(u.breed!=null)return [shoal[u.breed].move,shoal[u.breed].text]
 if(u.side)return [u.img>=16?species[u.img-16][2]:beastMoves[u.img-10],moveGuide[u.img-10]]
 const k=kits[heroIcon(u.j)]
 return [k[0],k[2]+'。'+relicNote(u.j)]
}
function inspectCombat(id){
 const w=war||patrolBattle
 if(!w?.zone?.isConnected||document.querySelector('.fieldSheet'))return
 const resume=!w.paused
 w.paused=true;cancelAnimationFrame(w.frame);clearTimeout(w.timer)
 const page=w.zone.closest('.warPage')
 page?.classList.add('halted')
 fieldSheet(w.roster,w.visibleStates,id,()=>{
  if(!resume||!w.zone.isConnected||(!w.patrol&&war!==w))return
  w.paused=false;page?.classList.remove('halted')
  if(w.between)w.timer=setTimeout(()=>patrolWave(w.patrol,w.wave+1),800)
  else runWar(w)
 },resume?'继续战斗':'返回暂停')
}

function fieldSheet(roster,states,id,onClose,label='返回备战'){
 const sheet=document.createElement('dialog')
 sheet.className='fieldSheet'
 sheet.setAttribute('aria-label','战斗数据')
 document.body.append(sheet)
 function show(key){
  const index=roster.findIndex(u=>u.id===key)
  if(index<0)return sheet.close()
  const u=roster[index],s=states?.[index]||{life:u.hp}
  const [skill,description]=fieldSkill(u)
  const effects=[s.shield?'护盾 '+fmt(s.shield):'',s.burn?'灼烧 '+s.burn+' 次':'',s.freeze?'冰封 1 次':'',s.haste?'加速 +20':''].filter(Boolean)
  const tags=[['damage','伤害'],['taken','承伤'],['heals','治疗'],['blocked','吸收'],['kills','击倒']]
  sheet.innerHTML=`<div class=fieldCap><span>${states?'战斗暂停':'敌阵侦察'}　·　${u.side?'敌方':'我方'}${u.front?'前排':'后排'}</span><button aria-label="关闭详情" data-exit>×</button></div>
   <div class=fieldHero style="--a:${tints[u.e]}">${sprite(u.img)}<div><strong>${u.name}</strong>
   <small>${houses[u.e]}系　·　${u.chief?'首领':u.side?'雾潮':jobs[u.j]}${s.life?'':'　已倒下'}</small>
   <div class=fieldHP><i style="width:${100*s.life/u.hp}%"></i></div>生命　${fmt(s.life)} / ${fmt(u.hp)}</div></div>
   <div class=statusRow>${effects.join('　')||'无附加状态'}</div>
   <div class=inspectValues>${Object.entries({atk:'攻击',def:'防御',...attrs}).map(([k,title])=>`<div>${title}<b>${fmt(u[k]+(k==='speed'&&s.haste?20:0))}${['atk','def','speed'].includes(k)?'':'%'}</b></div>`).join('')}</div>
   ${states?`<div class=recordRow>${tags.map(([key,name])=>`<span>${name}<b>${fmt(s[key]||0)}</b></span>`).join('')}</div>`:''}
   <article><b>${skill}</b>　<small>第 1、4、7… 回合</small><p>${description}</p>
   ${!u.side&&u.ult?`<b>${signature(u.j).name}</b>　<small>第 2、5、8… 回合</small><p>${signature(u.j).text}</p>`:''}
   ${!u.side&&u.awake?`<b>${kits[heroIcon(u.j)][3]}</b>　<small>觉醒</small><p>${kits[heroIcon(u.j)][4]}</p>`:''}</article>
   <div class=fieldFoot><button data-step="-1" aria-label="上一位">‹</button><button data-exit>${label}</button><button data-step="1" aria-label="下一位">›</button></div>`
  sheet.onclick=e=>{
   const b=e.target.closest('button')
   if(b?.hasAttribute('data-exit'))return sheet.close()
   if(b?.dataset.step){
    harborSound.cue('select')
    show(roster[(index+roster.length+Number(b.dataset.step))%roster.length].id)
   }
   if(e.target===sheet){
    const r=sheet.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
   }
  }
  sheet.scrollTop=0
 }
 show(id)
 sheet.onclose=()=>{sheet.remove();onClose?.()}
 sheet.showModal()
}
function foeStrip(mode,units,n=passageNext(mode)){
 return `<div class="foes scouting" data-scout=${n}>${units.map(u=>`<button data-go="勘敌${mode}${u.index}" aria-label="查看${u.name}">${sprite(u.img)}<small style="color:${tints[u.e]}">${u.name}</small></button>`).join('')}</div>`
}
function passageUI(n){
 if(n==='察看镜核'||n==='察看旅伴'){mirrorSheet(n==='察看镜核');return true}
 if(/^验人[ab]\d+$/.test(n)){inspectCombat(n.slice(2));return true}
 const scout=/^勘敌([a-z]+)(\d+)$/.exec(n)
 if(scout){
  const mode=scout[1],floor=Number(document.querySelector('[data-scout]')?.dataset.scout)||passageNext(mode)
  fieldSheet(enemyFleet(mode,floor),null,'b'+scout[2])
  return true
 }
 return handlePassage(n)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('dialog.fieldSheet[open]'))e.stopImmediatePropagation()},true)

// 全程复用单关结算。连战只持有界面状态，刷新后由玩家决定是否再启航。
let passage=null,plan=null
const routeLabel={hunt:'巡航悬赏',story:'主线',tower:'星穹塔',tide:'潮汐航路',sea:'群星远航',trial:'星镜试炼',night:'夜巡群岛'}
const routeEntry={hunt:'悬赏',story:'出征',tower:'星穹塔',tide:'潮汐航路',sea:'远航',trial:'研4',night:'夜航'}
function passageNext(m){
 if(m==='hunt')return huntNext()
 return ({story:S.stage,tower:S.port.floor+1,tide:S.beacon.floor+1,sea:nextSea(),trial:(S.heroes[current]?.path?.trial||0)+1,night:(S.night?.at||0)+1})[m]
}
function lastStop(m){
 return {hunt:3,story:storyMax,tower:floorCap,tide:tideCap,sea:oceanTotal,trial:30,night:96}[m]
}
const passageLink=m=>`<button class=autoLink data-go="连航${m}"><i aria-hidden="true">▷▷</i><b>自动连战</b><span>自动下一关　›</span></button>`
function planPassage(mode,refresh=false){
 if(!refresh)plan={mode,limit:0,fast:mode==='tower'||mode==='trial'||mode==='hunt',find:1,route:S.ocean.route}
 const from=passageNext(mode),cap=lastStop(mode)
 if(from>cap||mode==='sea'&&S.ocean.offers.length)return go(routeEntry[mode])
 const stop=plan.limit?Math.min(cap,from+plan.limit-1):cap
 const options=(name,labels,values,selected)=>`<div class=choiceLine>${labels.map((t,i)=>`<button data-go="连选${name}${values[i]}" aria-pressed="${values[i]===selected}">${t}</button>`).join('')}</div>`
 const trial=mode==='trial',solo=trial?names[current]:S.team.length+' 人　·　'+forms[S.form].name
 render('自动连战',`<div class="routeHero ${mode}"><small>${routeLabel[mode]}　/　${solo}</small><h2>第 ${from} ${mode==='tower'?'层':'关'} <i>→</i> ${stop}</h2>
 <div>最多 ${stop-from+1} 场　·　落败自动停止</div></div>
 <div class=runCrew>${(trial?[current]:S.team).map(j=>face(j)).join('')}</div>
 <article><b>连战场数</b>${mode==='hunt'?options('limit',['1 场','2 场','全部'],[1,2,0],plan.limit):options('limit',['5 场','10 场','30 场','直到终点'],[5,10,30,0],plan.limit)}
 ${trial?'':`<b>战斗演出</b>${options('fast',['观看战斗','快速结算'],[0,1],+plan.fast)}
 <p>${plan.fast?'按正常规则计算每场胜负，略过招式演出。可回放最后一战。':'沿用当前倍速。点选旅伴或敌人时暂停，关闭详情后继续。'}</p>`}
 ${mode==='sea'?`<b>航线</b>${options('route',['顺流','险滩'],[0,1],plan.route)}
 <b>遇到遗物</b>${options('find',['停下手选','优先输出','优先生存'],[0,1,2],plan.find)}
 <p>${['遇到三选一时停船。','优先攻击、暴击和追击。','优先减伤、生命和吸血。'][plan.find]}遗物只在本片海域生效。</p>`:''}
 ${mode==='story'&&from<=18?'<p>航图只进行战斗。主线故事可从主城的「剧情」独立阅读。</p>':''}
 </article>
 ${act('开始连战','启连'+mode)}${mode!=='trial'&&power()<recommended(mode,from)?temperLink(mode):''}<center class=fine>每场单独存档　·　${mode==='night'?'胜利扣补给次数':'不自动花费'}　·　可随时停止</center>`,routeEntry[mode],'runPlan')
}
function openPassage(mode,live=false){
 const from=passageNext(mode)
 if(!routeLabel[mode]||passage||from>lastStop(mode)||mode==='sea'&&S.ocean.offers.length)return
 const p=live?{limit:0,fast:false,find:1,route:S.ocean.route}:plan
 if(!p||!live&&p.mode!==mode)return
 passage={...p,mode,from,won:0,items:{},picked:[],cap:Math.min(lastStop(mode),p.limit?from+p.limit-1:lastStop(mode))}
 plan=null
 if(!live)nextPassage()
}
function nextPassage(){
 const r=passage
 if(!r||r.paused||war)return
 const m=r.mode,n=passageNext(m)
 if(n!==r.from+r.won||n>r.cap)return finishPassage('已抵达目标')
 if(m==='sea')S.ocean.route=r.route
 if(m==='trial'){
  const won=simulate(current,n).won
  const loot=won&&clearTrial(current,n)
  draw()
  return passageResult({mode:m,n,loot,won})
 }
 const started=launch(m,n)
 if(!started&&passage===r)return finishPassage('关卡已变动，请重新选择')
}
function pickRelic(r){
 const o=S.ocean
 if(!o.offers.length||!r.find)return
 const order=r.find===1?[0,3,5,10,7,8,4,6,1,11,2,9]:[6,1,4,11,2,9,8,0,5,3,7,10]
 const i=order.find(k=>o.offers.includes(k))
 if(i!=null&&chooseFind(i)){r.picked.push(finds[i][0]);localStorage.setItem(key,JSON.stringify(S))}
}
function passageResult(w){
 const r=passage
 if(!r||r.mode!==w.mode||w.replay)return false
 r.last=w
 if(!w.won||!w.loot){finishPassage(w.won?'进度已变动':'第 '+w.n+' 关未通过');return true}
 r.won++;combine(r.items,w.loot)
 if(w.mode==='hunt'&&S.night.hunt.date!==dayKey()){finishPassage('昨日已结算，今日悬赏已更新');return true}
 if(w.mode==='sea'&&r.won+r.from<=r.cap)pickRelic(r)
 if(w.mode==='sea'&&S.ocean.offers.length){finishPassage('已靠岸，等待选择遗物');return true}
 if(w.n>=r.cap){finishPassage(w.n===lastStop(w.mode)?'全程通关':'已抵达目标');return true}
 if(document.hidden)r.paused=true
 runSummary(r)
 deferPassage(r)
 return true
}
function deferPassage(r){
 clearTimeout(r.timer)
 if(!r.paused)r.timer=setTimeout(()=>{if(passage===r)nextPassage()},r.fast?980:1950)
}
function finishPassage(note){
 const r=passage
 if(!r)return
 clearTimeout(r.timer);passage=null
 if(!r.last)return go(routeEntry[r.mode])
 runSummary(r,note)
 harborSound.cue(r.last.won?'collect':'loss')
}

function runSummary(r,note=''){
 const m=r.mode,w=r.last,end=!!note,to=routeEntry[m],goal=r.cap-r.from+1
 const foes=w.roster?.filter(u=>u.side)||[],now=passageNext(m)
 const stageName=m==='tower'?'层':'关'
 const route=m==='sea'&&S.ocean.offers.length?'选择遗物':!w.won?'返回备战':'返回'+routeLabel[m]
 render(end?'连战结算':r.paused?'已暂停':'自动连战中',`<div class="routeHero ${m}"><small>${routeLabel[m]}　·　第 ${r.from} ${stageName} 出发</small>
 <h2>${r.won} <i>连胜</i>　<small>${r.won} / ${goal}</small></h2><progress value="${r.won}" max="${goal}"></progress>
 <div aria-live=polite>${note||('第 '+w.n+' '+stageName+' 通过　·　'+(r.paused?'等待继续':'即将进入 '+now))}</div></div>
 ${end?`<div class=summaryButtons>${act(route,to)}${m!=='trial'?back('战果','最后一战'):''}</div>`:
 `<div class=summaryButtons>${act('停止连战','休航')}${back('缓航',r.paused?'继续':'暂停')}</div>`}
 ${foes.length?`<div class=foes>${foes.map(u=>`<span>${sprite(u.img)}<small>${u.name}</small></span>`).join('')}</div>`:''}
 ${!w.won?`<article><b>${w.timeout?'回合耗尽':'在这里休息一下'}</b><p>${w.timeout?'可以加强攻击与穿透，再试一次。':'本次没有损失道具，前面关卡的奖励已经入包。'}</p>${temperLink(m)}${flex(back('旅伴','培养旅伴')+back('锻火坊','提升战力'))}</article>`:''}
 ${r.won?`<article><div class=row><b>累计战利品</b><small>已存入背包</small></div>${drops(r.items)}</article>`:''}
 ${r.picked.length?`<article>最近装入　${r.picked.slice(-3).join('、')}</article>`:''}
 ${end&&w.won&&now<=lastStop(m)&&!(m==='sea'&&S.ocean.offers.length)?passageLink(m):''}`,end?to:'休航','runPlan runSummary'+(!end&&!r.fast?' playingWar':m==='night'||m==='hunt'?' nightRun':m==='sea'?' seaRun':''))
}
function autoSwitch(w){
 if(w.replay||w.n!==passageNext(w.mode))return ''
 return `<button class="ghost autoSwitch" aria-pressed="${!!passage}" data-go=挂战>${passage?'连战中':'自动'}</button>`
}
function handlePassage(n){
 if(n.startsWith('补战')){const m=n.slice(2);temperView(m,power()>=recommended(m,passageNext(m))?15:0);return true}
 if(n.startsWith('淬幅')&&temperPlan){temperView(temperPlan.m,+n.slice(2));return true}
 if(n==='淬确认'){confirmTemper();return true}
 if(n==='挂战'&&war&&!war.replay){
  if(passage){clearTimeout(passage.timer);passage=null}
  else openPassage(war.mode,true)
  const b=document.querySelector('.autoSwitch')
  if(b)b.outerHTML=autoSwitch(war)
  msg(passage?'连战开启'+(war.mode==='sea'?' · 遗物优先输出':''):'本场结束后停止')
  return true
 }
 if(passage){
  if(n==='缓航'&&!war){passage.paused=!passage.paused;runSummary(passage);deferPassage(passage);return true}
  if(!war&&(n==='休航'||n==='关')){finishPassage('已手动停止');return true}
  if(!['战速','战跳','战停'].includes(n)){clearTimeout(passage.timer);passage=null}
 }
 if(n.startsWith('连航')||n==='连战'){planPassage(n==='连战'?'tower':n.slice(2));return true}
 if(n.startsWith('连选')&&plan){
  const [,k,v]=/^连选(\w+?)(\d+)$/.exec(n)
  plan[k]=+v;planPassage(plan.mode,true);return true
 }
 if(n.startsWith('启连')){openPassage(n.slice(2));return true}
 return false
}
document.addEventListener('visibilitychange',()=>{
 if(!passage||!document.hidden||war||passage.paused)return
 passage.paused=true;clearTimeout(passage.timer);runSummary(passage)
})

// 星镜为单人规则，界面只列出试炼中实际参与计算的属性。
function mirrorSheet(enemy){
 const m=match
 if(!m||document.querySelector('.fieldSheet'))return
 const finished=m.idx>=m.rounds.length
 clearTimeout(m.timer)
 const r=m.rounds[m.idx-1],h=stats(m.j),[atk,def,hp]=h.values,t=m.enemy
 const sheet=document.createElement('dialog')
 sheet.className='fieldSheet'
 sheet.setAttribute('aria-label','试炼数值')
 document.body.append(sheet)
 const show=other=>{
  const rows=other?[['攻击',t.atk],['防御',0],['暴击','无'],['闪避','无']]:[['攻击',atk],['防御',def],['减伤',h.guard+'%'],['护盾',r.shield],['追击',h.follow+'%'],['吸血',h.leech+'%']]
  const left=other?r.left:r.life,max=other?t.hp:hp
  sheet.innerHTML=`<div class=fieldCap>星镜试炼　·　第 ${r.turn} 回合<button aria-label=关闭>×</button></div>
  <div class=fieldHero>${other?tile(10+(m.n-1)%3):sprite(m.j>=18?m.j+20:heroIcon(m.j))}<div>
  <strong>${other?t.name:names[m.j]}</strong><div class=fieldHP><i style="width:${100*left/max}%"></i></div>生命 ${fmt(left)} / ${fmt(max)}</div></div>
  <div class=inspectValues>${rows.map(([k,v])=>`<div>${k}<b>${fmt(v)}</b></div>`).join('')}</div>
  <article><b>${other?'镜核反击':pathOf(m.j).rank?signature(m.j).name:'普通攻击'}</b>
  <p>${other?'旅伴先攻。镜核存活时反击，伤害按防御与减伤计算。':pathOf(m.j).rank?'第 1、4、7、10 回合发动。'+signature(m.j).text:'普通攻击，10 级进阶后可释放绝技。'}</p></article>
  <div class=fieldFoot><button data-swap>${other?'旅伴':'镜核'}</button><button>${finished?'返回结果':'继续试炼'}</button></div>`
  sheet.onclick=e=>{if(e.target.hasAttribute('data-swap'))show(!other);else if(e.target.closest('button'))sheet.close()}
 }
 sheet.onclose=()=>{sheet.remove();if(!finished&&m===match)m.timer=setTimeout(advanceFight,660)}
 show(enemy);sheet.showModal()
}


// 使用现有 800 金币换 200 点淬炼的规则，计算达到目标所需的最少次数。
function recommended(m,n){
 if(m==='story')return threat('story',n)
 if(m==='hunt')return huntPower(n)
 if(m==='night')return nightPower(n)
 if(m==='tower')return enemy(n)
 if(m==='tide')return tideThreat(n)
 if(m==='sea')return Math.round(seaLimit(n)*(S.ocean.route?1.09:1))
 return 0
}
function temperQuote(m,margin=0){
 const n=passageNext(m),target=Math.ceil(recommended(m,n)*(1+margin/100))
 const before=power(),initial=S.atk,wallet=Math.floor(S.gold/800)
 let lo=0,hi=Math.max(0,Math.ceil((target-before)/200))
 try{
  while(lo<hi){
   const middle=Math.floor((lo+hi)/2)
   S.atk=initial+middle*200
   if(power()>=target)hi=middle
   else lo=middle+1
  }
  const count=Math.min(lo,wallet)
  S.atk=initial+count*200
  return {n,before,target,after:power(),count,cost:count*800,missing:Math.max(0,lo-wallet)*800}
 }finally{S.atk=initial}
}
let temperPlan=null
function temperLink(m){
 if(m==='trial'||passageNext(m)>lastStop(m))return ''
 const q=temperQuote(m,15)
 if(!q.count&&!q.missing)return ''
 return `<button class=autoLink data-go="补战${m}"><b>按需淬炼</b><span>${fmt(q.before)} 战力　›</span></button>`
}
function temperView(m,margin=0){
 const q=temperQuote(m,margin)
 temperPlan={...q,m,margin}
 render('按需淬炼',`<div class="routeHero ${m}"><small>${routeLabel[m]}　·　第 ${q.n} 关</small><h2>${short(q.before)} <i>→</i> ${short(q.after)}</h2>
 <div>目标战力　${fmt(q.target)}</div></div>
 <div class=choiceLine>${[0,15,30].map(v=>`<button aria-pressed="${v===margin}" data-go=淬幅${v}>${v?'建议 +'+v+'%':'建议战力'}</button>`).join('')}</div>
 <article><div class=row><b>${fmt(q.count)} 次　·　全队淬炼 +${fmt(200*q.count)}</b></div><p>每次消耗 800 金币，增加 200 点淬炼。与锻火坊相同，另计共鸣加成。战力仅供参考。</p>
 <div class=row>持有金币<b>${fmt(S.gold)}</b></div>
 <div class=row>淬炼后剩余<b>${fmt(S.gold-q.cost)}</b></div>
 ${q.missing?`<p class=poor>达到目标还差 ${fmt(q.missing)} 金币。可先领取巡游补给。</p>`:''}</article>
 ${q.count?act('确认花费 '+fmt(q.cost)+' 金币','淬确认'):q.missing?'':`<center>已达目标战力</center>`}
 ${flex(back(routeEntry[m],'返回关卡')+back('巡游宝箱','巡游补给'))}`,routeEntry[m],'runPlan')
}
function confirmTemper(){
 const p=temperPlan
 if(!p)return
 const q=temperQuote(p.m,p.margin)
 if(!q.count||q.cost!==p.cost||q.n!==p.n||q.before!==p.before)return temperView(p.m,p.margin)
 S.gold-=p.cost;S.atk+=200*p.count;temperPlan=null
 draw();go(routeEntry[p.m]);harborSound.cue('metal');msg('战力 +'+fmt(q.after-q.before))
}
