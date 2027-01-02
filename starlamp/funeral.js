// 关卡 7–9 为第二席王座，10–12 为独立卫阵。
const funeral=(()=>{
 const levels=[['送行',24000000,96000,16000,132,5],['归寂',360000000,720000,72000,185,16],['终丧',1680000000,1470000,148000,225,30]]
 const acts=['葬礼尚未开始','生者为死者送行','死者为生者送行','此世最后的送葬者']
 const prologue=['一条白幡自星空垂落。','五枚灵牌上，刻着你们的名字。','纸钱飞回天空，钟声正倒着响。','领头的人抬起头来。那是你的脸。']
 const gates=[
  {name:'白幡卫阵',gift:'长生',effect:'生命上限 +30%，受伤 −20%，寿命 +2',team:[7,29,1,27,2],map:6,tip:'执幡者灼烧后排，削弱治疗。'},
  {name:'青铜卫阵',gift:'破棺',effect:'对召唤物增伤 60%，破盾效率翻倍，击杀召唤物全队回复 10% 生命',team:[26,5,25,21,32],map:8,tip:'抬棺者持盾时会反击，优先破盾。'},
  {name:'寂灭卫阵',gift:'止丧',effect:'全队增伤 30%，开场止丧 +1，回溯回复减半',team:[24,22,23,0,8],map:11,tip:'守墓者延长冷却，追击残血。'}
 ]
 const bells=['辞生 · 损失当前生命 10%','离乡 · 下轮速度 −25','报丧 · 王棋攻击 +10%','起灵 · 全体受击 60%','断念 · 战技冷却 +1','封棺 · 4% 护盾两轮','回魂 · 回复 3% 生命','入土 · 生命上限 −15%','立碑 · 王棋减伤 15%','守夜 · 寿命 −1','遗忘 · 下轮封印终结技','安息 · 寿命至多 2','无存 · 挑战失败']
 const units=[
  ['执幡者',3,'引路','首位受击 100%，下轮减速 20。','白幡总向着无风的那一岸飘。'],
  ['提灯者',1,'引魂','为最虚弱者写下 130% 讣告。','它提着一盏冷灯，沿途收拢无人认领的影子。'],
  ['抬棺者',2,'负重','后排末位受击 90%，王棋获得 0.6% 生命护盾。','棺中尚且无人，它的脚印却已深过膝盖。'],
  ['昨日',3,'旧痕','普攻 100%，回溯回复比例额外增加 20 个百分点。','每当沙漏倒转，它便替你重受一次昨天的伤。'],
  ['今日',0,'此刻','普攻 100%，王棋减伤 20%。','两枚停在同一刻的指针，撑起了王棋的盾。'],
  ['明日',1,'余刻','普攻 100%，回溯时全队终结技冷却 +1。','它偷走了明日清晨的第一缕阳光。'],
  ['守墓者',3,'刻名','猛击最虚弱者，延长战技冷却并追击残血。','它抬眼看过每一个来客，才俯身刻下最后一笔。']
 ]
 const guards=[['白幡蔽日','后排受击 95% 并灼烧，受治疗降低 35%，持续两轮。'],['棺山','获得 16% 护盾，前排受击 115%。持盾每轮反击一次。'],units[6].slice(2,4)]
 const moves=[
  [['报丧','全体 75%，追加最虚弱者 100%。'],['请柬','攻击最高两人收到 180% 讣告，已有讣告则为 230%。'],['吉时已至','全体 130%，每名送葬者再加一段 35%。无人则王棋易伤 40% 两轮。']],
  [['生辰八字','攻击最高者受击 160%，有碑再受 100%。'],['白幡引路','全体 85%，有碑者易伤 25% 两轮，可净化。'],['一拜天地，二拜亡魂','全体 90%，有碑者另受 220% 且寿命 −1。无碑则王棋损血 3%（终丧 15%）。']],
  [['追悼','累计伤害最高者收到 250% 讣告。'],['旧日残响','弹射八次，每次 65%，优先讣告目标，每人至多三次。'],['历史从未改变','全体 160%，每具遗骸回复王棋 1% 生命，无遗骸则王棋易伤 50% 两轮。']],
  [['盖棺','全体 120%，每钉追加一段 25%（终丧 20%）。'],['尘归尘','寿命最短两人受击 150%，寿命 −1。两人均存活则各收 180% 讣告（终丧 150%）。'],['土归土','最虚弱者受击 300%（终丧 270%），血量低于 30% 忽略一半防御。斩杀回复王棋 2%。'],['阖目','全体 200%（终丧 180%），终结技冷却 +1，每钉追加当前生命 10%。开棺时改为普通攻击。']]
 ]
 const detail=[
 '每名送葬者提供 12% 减伤。击败时王棋损血 1%，击杀者续命一轮。全灭获得止丧。',
 '五座墓碑不占站位。对王棋实际生命伤害的 50% 分别传至其余四碑。本人有碑时输出 −25%、受疗 −20%，每三轮额外减寿一轮。碎碑回复 30%、续命三轮、双冷却 −1、增伤 30% 两轮。全碎获得止丧。',
 '每两轮回溯本段失血的 50%（上限 8% 总生命），战技冷却回到记录值。击败全部遗骸取消回溯，王棋损血 4%，全队战技就绪，获得止丧。',
 '王棋攻击 +25%、速度 +40（终丧为 +15%、+25）。每钉减伤 15%。生 · 有效治疗与新增盾达初始总生命 60%，全队回复 35%、寿命 +1。老 · 行动 10 次（终丧 15 次），战技冷却 −1、王棋下轮速度 −60。病 · 施加 8 次负面或命中 30 段，王棋防御 −35%、全队净化。死 · 打掉总生命 8%（终丧 6%），额外损血 3%、终结技冷却 −1（终丧改为全体获得 20% 生命护盾）。拔尽开棺两轮（终丧三轮），王棋失去减伤、易伤 120%，全队增伤 30%，暂停自然减寿。终丧难度的开棺易伤改为每声已响丧钟 +8%，星环再演不会重复享受开棺增伤。'
 ]
 const guide=i=>'<p>'+detail[i]+'</p>'+moves[i].map(([k,v])=>'<b>'+k+'</b><p>'+v+'</p>').join('')
 function make(n,bless){
  const d=n-7,[,hp,atk,def,speed,anti]=levels[d]
  return {id:'b0',side:1,index:0,front:false,chief:true,divine:'funeral',img:102,name:'万世终丧',e:3,damageRates:[85,75,60,90,75],hp,atk,def,speed,anti,hit:110+d*10,dodge:0,crit:[10,15,8][d],critDmg:[150,160,145][d],pierce:5+5*d,guard:0,control:0,resist:100,follow:0,leech:0,d,bless,stage:0,step:0,bells:0,stops:+bless[2],used:0,falls:0,slain:[]}
 }
 function minion(b,index){
  const id=(b.stage===2?3:0)+index-1,[name,e]=units[id]
  return {id:'b'+index,index,side:1,front:true,chief:false,escort:true,shade:id,img:120+id,name,e,hp:(b.stage===2?[24,240,600]:[18,180,500])[b.d]*100000,atk:Math.round(b.atk*.35),def:Math.round(b.def*.6),speed:[120,160,195][b.d],anti:10,hit:110,dodge:0,crit:8,critDmg:145,pierce:4,resist:18,control:0,follow:0,leech:0,damageRates:b.damageRates.slice()}
 }
 function fleet(n,bless){
  const b=make(n<10?n:8,bless)
  if(n<10)return [1,2,3].map(i=>minion(b,i)).concat(b)
  return [[0,1,3],[2,4,0],[6,5,1]][n-10].map((id,i)=>{
   const [name,e]=units[id],v=minion(b,i+1)
   return {...v,name,e,img:120+id,shade:id,escort:false,chief:!i,front:!!i,guardId:i?null:n-10,hp:i?19200000:63800000,atk:i?274000:520000,def:i?41000:n===11?125000:82000,speed:i?168:193,resist:i?14:46}
  })
 }
 function skill(u){
  if(u.divine==='funeral')return ['十三声丧钟','四幕共用 15 轮。寿命耗尽直接退场。讣告锁定伤害，下轮开始结算，可用护盾吸收。']
  if(u.guardId!=null)return guards[u.guardId]
  if(u.shade!=null)return u.escort?units[u.shade].slice(2,4):['普通攻击','对前排首位造成 100% 伤害。']
 }
 function guardMove(u,{hit,front,rear,shield,hurt,round,note}){
  if(u.guardId==null){hit(front[0],100);return '普通攻击'}
  if(u.guardId===0)for(const t of rear)if(hit(t,95,0,'burn',2)){
   t.blight=round+1;note(t,'受疗 −35%')
  }
  if(u.guardId===1){shield(u,u,u.hp*.16);for(const t of front)hit(t,115)}
  if(u.guardId===2&&hit(hurt,170)&&alive(hurt)){hurt.nextSkill=Math.max(hurt.nextSkill,round+ +hurt.done)+1;note(hurt,'战技延后');if(hurt.life<hurt.hp*.5)hit(hurt,125)}
  return guards[u.guardId][0]
 }
 function battle(b,{party,rivals,mates,round,note,damage,heal,shield,hit,clean,clearUnit,random,reset}){
  const adds=()=>rivals.filter(t=>t.escort&&alive(t))
  const cap=()=>Math.round(b.hp*[1,.8,.55,.30][b.stage])
  const floor=()=>Math.round(b.hp*[.8,.55,.3,0][b.stage])
  const open=()=>b.openUntil>=round()
  const grave=u=>b.stage===1&&b.graves[u.index]>0
  const pending=u=>u.obits.reduce((a,x)=>a+x.value,0)
  const haste=(t,key,delta)=>t[key]=Math.max(round()+ +t.done,t[key])+delta
  const stop=()=>{if(b.stops+b.used<3){b.stops++;note(b,'止丧 +1')}}
  const restore=value=>{if(!b.turnPage&&b.life)heal(b,b,Math.min(value,cap()-b.life))}
  const cost=p=>damage(b,b,Math.floor(b.hp*p),'rite',true)
  function life(t,v){
   if(!t||!alive(t)||t.side)return
   t.years=Math.max(0,Math.min(18,t.years+v))
   if(!t.years){t.life=t.shield=0;clearUnit(t);note(t,'死期已至')}
   else if(v>0)note(t,'寿命 +'+v)
  }
  party.forEach((u,i)=>{
   if(b.bless[0])u.hp=Math.round(u.hp*1.3)
   u.years=12-b.d*2+i+(b.bless[0]?2:0);u.obits=[]
  })
  const initial=party.reduce((s,t)=>s+t.hp,0)
  const lowLife=t=>{if(!t.side&&t.life&&t.life<t.hp*.3&&!t.dying){t.dying=true;life(t,-1);note(t,'濒危 · 寿命 −1')}}
  function record(){
   b.since=round();b.past=b.life;b.cd=party.map(u=>Math.max(0,u.nextSkill-round()- +u.done))
  }
  function rewind(){
   if(b.stage!==2||!adds().length)return 0
   return Math.max(0,Math.floor(Math.min(b.hp*.08,(b.past-b.life)*(adds().some(v=>v.shade===3)?.7:.5))*(b.bless[2]?.5:1)))
  }
  function enter(){
   b.stage++;b.step=0;b.turnPage=false;b.entered=round()
   for(const k of ['burn','freeze','scorch','beacon','hook','sword','sight','postEnd','letter','sunMark','fuse','ember','challenge','taunt','compass','vulnerable','siege','moons','shield','seal'])b[k]=0
   for(const t of mates()){life(t,1);t.obits=t.obits.filter(o=>o.from===b&&b.d!==2)}
   for(const t of rivals.filter(v=>v.escort)){
    t.life=t.shield=0
    if(b.stage!==2)continue
    const next=minion(b,t.index),tally={damage:t.damage,heals:t.heals,taken:t.taken,blocked:t.blocked,kills:t.kills}
    for(const k of Object.keys(t))delete t[k]
    Object.assign(t,next,tally,{life:next.hp,shield:0,peakLife:next.hp,peak:0,burn:0,haste:0,rank:0,arrows:[],born:round()})
   }
   if(b.stage===1)b.graves=Array(5).fill([800000,8000000,26000000][b.d])
   if(b.stage===2)record()
   if(b.stage===3){b.atk=Math.round(b.atk*(b.d===2?1.15:1.25));b.speed+=b.d===2?25:40;b.nails=[true,true,true,true];b.support=b.actions=b.debuffs=b.hits=b.loss=0}
  }
  function support(t,value){if(!t.side&&b.stage===3)b.support+=value}
  function debuff(t){if(t===b&&b.stage===3)b.debuffs++}
  function nails(){
   if(!alive(b)||b.stage!==3||!b.nails.some(Boolean))return
   const r=round(),goals=[b.support>=initial*.6,b.actions>=(b.d===2?15:10),b.debuffs>=8||b.hits>=30,b.loss>=b.hp*(b.d===2?.06:.08)]
   for(let i=0;i<4;i++)if(b.nails[i]&&goals[i]){
    b.nails[i]=false;note(b,'拔钉 · '+'生老病死'[i])
    if(i===0)for(const t of mates()){heal(t,t,t.hp*.35,Infinity,1,true);life(t,1)}
    if(i===1){for(const t of mates())t.nextSkill--;b.slow=r+1}
    if(i===2){b.def=Math.round(b.def*.65);mates().forEach(t=>clean(t))}
    if(i===3){cost(.03);for(const t of mates())if(b.d===2)shield(t,t,t.hp*.2);else t.nextUlt--}
    if(!b.nails.some(Boolean)){b.openUntil=r+(b.d===2?2:1);note(b,b.d===2?'开棺 · 三轮':'开棺 · 两轮')}
   }
  }
  function mult(u,t,style){
   if(!t.side)return incoming(t)
   let m=(b.bless[2]?1.3:1)*(grave(u)?.75:1)*(u.freed>=round()?1.3:1)
   if(t.escort)return m*(b.bless[1]?1.6:1)
   if(open())return style==='encore'?1:m*(b.d===2?1+.08*b.bells:2.2)*1.3
   const reduction=(b.bells>=9?.15:0)+(b.stage===0?adds().length*.12:b.stage===2&&adds().some(v=>v.shade===4)?.2:b.stage===3?b.nails.filter(Boolean).length*.15:0)
   return m*(1-reduction)*(b.vulnerable>=round()?(b.stage===0?1.4:1.5):1)
  }
  function incoming(t){return (b.bless[0]?.8:1)*(t.whiteFlag>=round()?1.25:1)}
  function impact(u,t,loss){
   if(!t.side){lowLife(t);return}
   if(t.escort&&!t.life){
    b.slain.push(t.img);b.falls++
    for(const v of mates()){
     v.obits=v.obits.filter(o=>o.from!==t)
     if(b.bless[1])heal(v,v,v.hp*.1,Infinity,1,true)
    }
    if(b.stage===0){life(u,1);cost(.01)}
    if(!adds().length){
     stop()
     if(b.stage===2){cost(.04);for(const v of mates())v.nextSkill=0;note(b,'历史断绝')}
    }
   }
   if(t!==b||u.side)return
   if(b.stage===1&&loss){
    for(let i=0;i<5;i++)if(i!==u.index&&b.graves[i]){
     b.graves[i]=Math.max(0,b.graves[i]-Math.floor(loss/2))
     if(b.graves[i])continue
     b.slain.push(127)
     const v=party[i]
     if(v&&alive(v)){
      heal(v,v,v.hp*.30,Infinity,1,true);life(v,3);v.nextSkill--;v.nextUlt--;v.freed=round()+1;note(v,'碎碑 · 增伤')
     }
     if(!b.graves.some(Boolean))stop()
    }
   }
   if(b.stage===3){b.hits++;b.loss+=loss}
  }
  function mark(u,t,ratio){
   if(!t||!alive(t)||!alive(u))return
   const value=hit(t,ratio,0,'',0,{predict:true})
   if(value){t.obits.push({from:u,value});note(t,'讣告 '+fmt(value))}
  }
  function begin(){
   if(!mates().some(pending))return false
   reset(b)
   for(const t of mates()){
    const list=t.obits;t.obits=[];if(list.length)note(t,'讣告结算 '+fmt(list.reduce((sum,x)=>sum+x.value,0)))
    for(const o of list)if(alive(o.from)&&alive(t))damage(o.from,t,o.value,'obit')
   }
   nails();return true
  }
  function move(u,first,last){
   const r=round(),low=()=>mates().sort(weak)[0],top=()=>mates().sort((a,b)=>b.atk-a.atk),wave=p=>mates().forEach(t=>hit(t,p))
   if(u!==b){
    if(u.shade===0){if(hit(first,100))first.awe=r+1}
    else if(u.shade===1)mark(u,low(),130)
    else if(u.shade===2){hit(last,90);if(alive(u))shield(u,b,b.hp*.006)}
    else hit(first,100)
    return units[u.shade][2]
   }
   const k=b.step,name=moves[b.stage][k][0]
   b.step=(k+1)%moves[b.stage].length
   if(b.stage===0){
    if(!k){wave(75);hit(low(),100)}
    if(k===1)for(const t of top().slice(0,2))mark(b,t,pending(t)?230:180)
    if(k===2){wave(130);for(const v of adds())wave(35);if(!adds().length)b.vulnerable=r+1}
   }else if(b.stage===1){
    if(!k){const t=top()[0];hit(t,160);if(grave(t))hit(t,100)}
    if(k===1)for(const t of mates())if(hit(t,85)&&grave(t)){t.whiteFlag=r+1;note(t,'易伤 25%')}
    if(k===2){
     wave(90)
     for(const t of mates().filter(grave)){hit(t,220);life(t,-1)}
     if(!b.graves.some(Boolean))cost(b.d===2?.15:.03)
    }
   }else if(b.stage===2){
    if(!k)mark(b,mates().sort((a,c)=>c.damage-a.damage)[0],250)
    if(k===1){
     const counts=Array(5).fill(0)
     for(let i=0;i<8;i++){
      const pool=mates().filter(t=>counts[t.index]<3),marked=pool.filter(pending),list=marked.length?marked:pool
      if(!list.length)break
      const t=list[Math.floor(random()*list.length)];counts[t.index]++;hit(t,65)
     }
    }
    if(k===2){wave(160);if(adds().length)restore(b.hp*.01*adds().length);else b.vulnerable=r+1}
   }else{
    const ct=b.nails.filter(Boolean).length
    if(!k){wave(120);for(let i=0;i<ct;i++)wave(b.d===2?20:25)}
    if(k===1){
     const pair=mates().sort((a,c)=>a.years-c.years).slice(0,2)
     for(const t of pair){hit(t,150);life(t,-1)}
     if(pair.length===2&&pair.every(alive))for(const t of pair)mark(b,t,b.d===2?150:180)
    }
    if(k===2){const t=low();hit(t,b.d===2?270:300,0,'',0,{half:t.life<t.hp*.3});if(!alive(t))restore(b.hp*.02)}
    if(k===3){
     if(open()){hit(first,100);return '开棺 · 普通攻击'}
     wave(b.d===2?180:200)
     for(const t of mates()){haste(t,'nextUlt',1);if(ct)damage(b,t,Math.floor(ct*t.life*.1))}
    }
   }
   return name
  }
  function end(){
   const r=round()
   reset(b)
   if(b.seal&&r>=b.seal){b.shield=Math.max(0,b.shield-b.sealAmount);b.seal=0}
   if(b.stage===2&&adds().length&&r-b.since>=1){
    const v=rewind();restore(v);note(b,'昨日重现 +'+fmt(v))
    for(const t of mates()){t.nextSkill=r+1+b.cd[t.index];if(adds().some(v=>v.shade===5))haste(t,'nextUlt',1)}
    record();b.since=r+1
   }
   if(!open())for(const t of mates())life(t,-1-Number(grave(t)&&(r-b.entered+1)%3===0))
   if(!mates().length)return '死期已至'
   if(b.stops){b.stops--;b.used++;for(const t of mates())life(t,1);return '止丧 · 全队续命'}
   const k=++b.bells
   if(k===1)for(const t of mates())damage(b,t,Math.floor(t.life*.1),'rite',true)
   if(k===2)for(const t of mates())t.exile=r+1
   if(k===3)b.atk=Math.round(b.atk*1.1)
   if(k===4)for(const t of mates())hit(t,60)
   if(k===5)for(const t of mates())t.nextSkill=Math.max(r+1,t.nextSkill)+1
   if(k===6){b.seal=r+2;b.sealAmount=Math.min(b.hp-b.shield,Math.round(b.hp*.04));shield(b,b,b.sealAmount)}
   if(k===7)restore(b.hp*.03)
   if(k===8)for(const t of mates()){t.hp=Math.floor(t.hp*.85);t.life=Math.min(t.hp,t.life)}
   if(k===10)for(const t of mates())life(t,-1)
   if(k===11)for(const t of mates())t.silence=r+1
   if(k===12)for(const t of mates())t.years=Math.min(t.years,2)
   if(k===13){
    if(b.d===2&&b.stage===3&&mates().length===5&&b.life<b.hp*.1&&b.used>=2&&!b.nails.some(Boolean)){
     b.hidden=true;damage(b,b,b.life,'rite',true);return '为神明送葬'
    }
    b.judgement='无存 · 第十三声'
    for(const t of mates()){t.life=t.shield=0;note(t,'无存')}
    return '未查询到本次挑战记录。'
   }
   nails()
   return '丧钟 '+k+' · '+bells[k-1].split(' · ')[0]
  }
  function state(t){
   if(!t.side)return {years:t.years,obit:pending(t),hp:t.hp}
   if(t!==b)return {}
   const r=round()
   const line=b.stage===0?'送葬者　'+(adds().map(v=>v.name).join(' · ')||'尽灭'):
    b.stage===1?'碑　'+b.graves.map(v=>v?(v<10000?fmt(v):Math.ceil(v/1e4)+'万'):'碎').join(' / '):
    b.stage===2?adds().length?'回溯 '+Math.max(0,2+b.since-r)+' 轮 · 预计回复 '+short(rewind()):'历史断绝 · 回溯已取消':
    open()?'开棺 · 易伤 '+(b.d===2?8*b.bells:120)+'%　剩余 '+(b.openUntil-r+1)+' 轮':
    [Math.floor(100*b.support/(initial*.6))+'%',b.actions+(b.d===2?'/15':'/10'),Math.max(Math.floor(100*b.hits/30),Math.floor(100*b.debuffs/8))+'%',Math.floor(100*b.loss/(b.hp*(b.d===2?.06:.08)))+'%'].map((v,i)=>'生老病死'[i]+(b.nails[i]?v:'✓')).join('　')
   return {line,stones:b.stage===1?b.graves.map(v=>100*v/[800000,8000000,26000000][b.d]):null,bells:b.bells,stops:b.stops,used:b.used,next:moves[b.stage][b.step][0]}
  }
  return {enter,floor,support,grave,debuff,mult,incoming,impact,move,begin,end,state,nails,lowLife}
 }
 function refresh(w,states,i){
  const s=states[i],z=w.zone
  z.dataset.act=s.stage
  let stones=z.querySelector('.stones53')
  if(!stones){stones=document.createElement('div');stones.className='stones53';z.append(stones)}
  stones.innerHTML=s.stones?s.stones.map((hp,j)=>'<div class="'+(hp?'':'broken')+'">'+sprite(127)+'<i style="--stone:'+hp+'%"></i>'+(j+1)+'</div>').join(''):''
  z.querySelector('.echoForecast').innerHTML='<small>第'+'一二三四'[s.stage]+'幕</small>'+acts[s.stage]+'<br><b>'+(s.life?'下次 · '+s.next:'虚影消散')+'</b>'
  z.querySelector('.solarRead').innerHTML='<div><b>丧钟 '+s.bells+'/13　止丧 '+s.stops+' · 已用 '+s.used+'/3</b><span>'+(s.stops?'轮末止丧 · 续命 1 轮':bells[s.bells]||'无存')+'</span></div>'+s.line
  for(let j=0;j<i-3;j++){
   const v=states[j],el=w.units[j].querySelector('.years53')
   el.textContent=v.life?'寿 '+v.years+(v.obit?' · 讣 '+short(v.obit):''):''
   el.className='years53 '+(v.obit?'marked ':'')+(v.years<=1?'last':v.years<4?'few':v.years<7?'some':'')
  }
  for(let j=i-3;j<i;j++){
   const el=w.units[j],v=states[j].skin
   el.hidden=s.stage%2===1
   if(el.dataset.skin===String(v.img))continue
   el.dataset.skin=v.img;el.querySelector('.motion').innerHTML=sprite(v.img)
   el.querySelector('small').textContent=v.name;el.style.setProperty('--hue',tints[v.e])
   el.querySelector('.examine').setAttribute('aria-label','查看'+v.name+'的战斗数值')
  }
 }
 function cast(w,e){
  const k=e.category,idx=e.states.at(-1).stage,keeper=w.roster.some(v=>v.j===17)
  const texts={keeper53:['夏音璃 · 守钟人','她低头看向怀表。指针正在逆时针转动。'],procession:['第'+'一二三四'[idx]+'幕',prologue[idx]],victory53:['终幕','白幡落地，风又开始吹了。'],hidden53:['棺中无人','古钟坠入棺椁。'+(keeper?'夏音璃拨动指针。「你的时间到了。」':'第一次，祂成为自己的钟舌。')],void53:['无存　／　第十三声','旅伴 0　轮次 0　伤害 0　治疗 0　承伤 0']}
  if(!texts[k])return false
  const div=document.createElement('div')
  div.className='battleFX funeralCut '+k
  div.innerHTML='<i></i><div><small>'+texts[k][0]+'</small><strong>'+e.ability+'</strong><span>'+texts[k][1]+'</span></div>'
  w.zone.append(div);harborSound.cue('bell')
  if(!w.reduced){
   warMotion(w,div,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.85},{opacity:0}])
   warMotion(w,div.querySelector('i'),[{scale:'1.02'},{scale:'1.13',offset:.56},{translate:k==='hidden53'?'0 40%':'0 0',scale:k==='hidden53'?'.3':'1.2',opacity:k==='void53'?0:1}])
   if(k==='void53')warMotion(w,w.zone.querySelector('.actors'),[{opacity:1},{opacity:0,filter:'grayscale(1)'}])
  }
  return true
 }
 function rules(d){
  return '<div class=ruler50><h2>万世终丧 · 四幕共 15 轮</h2><p>王座可直接挑战。三座卫阵独立编队，驻守旅伴不可重复，主队不受限。撤回解除祝福，也可以一键关闭全部祝福。</p>'+
   gates.map((g,i)=>'<b>'+g.name+' · '+g.gift+'</b><p>'+g.effect+'。'+(d.wins[i+10]?'驻守 · '+d.wins[i+10].team.map(shortHero).join('、'):'')+'</p>').join('')+
   '<h3>既定之死</h3><p>第一位寿命按难度为 12 / 10 / 8 轮，往后每位多一轮，上限 18。每轮末 −1，首次低于 30% 生命 −1，归零直接退场。转幕、成功止丧各 +1。讣告在标记时锁定伤害，下轮开始结算，护盾可吸收，击杀提灯者可消除它的讣告。终丧难度转幕时清除尚未结算的讣告。</p><h3>十三声丧钟</h3><p>轮末自动消耗止丧跳过一次钟响，全场最多三次。钟声跨幕保留。'+bells.map((v,i)=>'<br>'+(i+1)+'　'+v).join('')+'</p><p>生命降至 80%、55%、30% 时转幕。溢出不跨幕，回复不超过本幕起点。召唤物与普通负面状态在转幕时清除。</p>'+
   acts.map((v,i)=>'<h3>第'+'一二三四'[i]+'幕 · '+v+'</h3>'+guide(i)).join('')+
   '<h3>棺中无人</h3><p>终丧难度，拔尽四钉、五人存活、王棋生命低于 10%、已成功止丧至少两次，等候真正的第十三声钟响。</p>'+honours.badge('funeral')+'<p>击败「终丧」解锁，携带祝福也有效。</p></div>'
 }
 return {levels,acts,gates,units,make,fleet,guide,guardMove,battle,skill,refresh,cast,rules}
})()
