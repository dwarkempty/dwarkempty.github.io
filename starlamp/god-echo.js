// 每座卫阵独立保存编队。王座沿用玩家当前主队，允许重复使用参战旅伴。
const echoes=(()=>{
 const levels=[
  ['余晖',16800000,84000,14000,127,5],
  ['烈日',234000000,580000,58000,173,14],
  ['日冕',1860000000,2080000,158000,236,26]
 ]
 const acts=['万物仰望之时','众生蒙受其恩','日落从未发生']
 const actsText=['第一声钟响，九只手曾试图触碰太阳。','第一个文明，误将祂的沉寂视作仁慈。','他们最终发现，自己从未离开过祂的内部。']
 const gates=[
  {name:'赤潮卫阵',effect:'全队受到的伤害降低 20%',gift:'守夜',foes:[13,5,9],map:2,team:[7,29,1,27,2],tip:'前排连击与灼烧。用代守和净化稳住血线。'},
  {name:'霜镜卫阵',effect:'对朝圣之手造成的伤害提高 60%',gift:'断锁',foes:[15,3,7],map:6,team:[26,5,25,21,32],tip:'后排冰封与穿盾。先用钩索压制后排。'},
  {name:'暮星卫阵',effect:'全队伤害提高 30%，日轮护盾减半',gift:'破晓',foes:[28,16,8],map:11,team:[24,22,23,0,8],tip:'集中攻击主力。利用护盾与航标协射速战速决。'}
 ]
 const hands=[
  ['祈求',0,'祈光','攻击前排首位，倍率 70%。大日恢复总生命的 0.4%，不越过本幕起点。'],
  ['敬畏',3,'俯首','攻击后排末位，倍率 80%。命中后目标下轮排序速度降低 20 点。'],
  ['信仰',1,'献火','攻击生命比例最低者，倍率 65%。神性增加 4 点。'],
  ['贪求',2,'索取','攻击护盾最多者，倍率 85%。夺取其当前护盾的 20%。'],
  ['奉献',0,'焚身','攻击前排首位，倍率 85%。若大日正在蓄力，为日轮补充初始盾量的 10%，不修复已破裂的日轮。'],
  ['狂热',1,'燎原','全体攻击，倍率 34%。当神性达到 50 时，每个命中目标额外受到 1 次灼烧。'],
  ['过去',3,'回溯','攻击前排首位，倍率 85%。大日回复本幕已损失生命的 5%，每次至多为总生命的 0.6%。'],
  ['现在',1,'灼刻','对攻击力最高的旅伴造成两段伤害，每段倍率 52%。'],
  ['未来',0,'催落','攻击后排末位，倍率 75%。每完成两次行动，第一滴日光的倒计时额外缩短 1 轮。']
 ]
 function powerState(p){return p<25?'黯淡':p<50?'昼明':p<75?'炽盛':p<100?'极昼':'无量'}
 function handSkill(u){const h=hands[u.palm];return [h[2],h[3]+' 存活时使大日减伤 15%。被击败后留下 1 份日影，神性降低 6 点。']}
 function handMove(u,sun,{front,rear,all,hit,heal,note,change,round}){
  const single=front[0],tail=rear.at(-1)
  const restore=value=>{
   if(!sun.turnPage)heal(u,sun,Math.max(0,Math.min(value,Math.round(sun.hp*[1,.70,.35][sun.stage])-sun.life)))
  }
  switch(u.palm){
   case 0: hit(single,70);restore(sun.hp*.004);break
   case 1: if(hit(tail,80)&&alive(tail)){tail.awe=round+1;note(tail,'敬畏 · 下轮减速')}break
   case 2: hit(all.slice().sort(weak)[0],65);change(4);break
   case 3:{
    const t=all.slice().sort((a,b)=>b.shield-a.shield)[0]
    if(hit(t,85)&&t.shield){const amount=Math.floor(t.shield*.2);t.shield-=amount
     // Retire the newest portion first without counting shield dispel as damage blocked.
     const end=t.blocked+t.shield
     t.starLayers=t.starLayers.filter(l=>l.start<end)
     for(const l of t.starLayers)l.end=Math.min(end,l.end)
     note(t,'夺盾 −'+amount,'barrier')}
    break
   }
   case 4: hit(single,85);if(sun.charging&&sun.shield){sun.shield+=Math.floor(sun.crown*.1);note(sun,'日轮加固','barrier')}break
   case 5: for(const v of all)if(alive(u))hit(v,34,0,sun.divinity>=50?'burn':'',1);break
   case 6: hit(single,85);restore(Math.min(sun.hp*.006,(sun.hp*.35-sun.life)*.05));break
   case 7:{const t=all.slice().sort((a,b)=>b.atk-a.atk)[0];hit(t,52);hit(t,52);break}
   case 8: hit(tail,75);if((u.ticks=(u.ticks||0)+1)%2===0){sun.drop=Math.max(1,sun.drop-1);note(sun,'日光催落')}break
  }
  return hands[u.palm][2]
 }
 const stepNames=[['普照','垂怜','于是，便有了光'],['归还于光','永昼','一切所得，皆有所归'],['黑日','万象失色','九重日冕']]
 const rates=[75,60,75,90,75]
 const channels=[...houses,'普通']
 let selected=3,draft=null
 const second=n=>n>=7
 const firstGate=n=>second(n)?10:4
 function data(n=selected){
  return S[second(n)?'echo53':'echo50']??={wins:{},squads:{},scores:{},bless:true}
 }
 const kind=n=>n>=firstGate(n)?(second(n)?funeral.gates:gates)[n-firstGate(n)]:null
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=12
 const label=n=>kind(n)?.name||(second(n)?'万世终丧 · '+funeral.levels[n-7][0]:'无量大日 · '+levels[n-1][0])
 const reserved=n=>new Set(Object.entries(data(n).wins).filter(([i])=>+i!==n).flatMap(([,v])=>v.team))
 function squad(n){
  if(!kind(n))return S.team.slice()
  const candidates=data(n).squads[n]||data(n).wins[n]?.team||kind(n).team
  const locked=reserved(n)
  return candidates.filter(j=>S.heroes[j]?.own&&!locked.has(j))
 }
 function ready(n){
  if(!valid(n))return false
  const ids=squad(n)
  return ids.length>0&&ids.length<=5&&new Set(ids).size===ids.length
 }
 function gifts(n=selected){return gates.map((_,i)=>!!(data(n).bless&&data(n).wins[i+firstGate(n)]))}
 function make(n){
  if(second(n))return funeral.make(n,gifts(n))
  const [title,hp,atk,def,speed,anti]=levels[n-1]
  return {id:'b0',index:0,side:1,front:false,chief:true,divine:'sun',damageRates:rates.slice(),
   name:'无量大日',e:1,img:101,hp,atk,def,speed,anti,hit:121,dodge:0,crit:n===3?14:9,critDmg:150,pierce:6,guard:0,control:0,resist:100,follow:0,leech:0,
   sunStep:0,stage:0,brokenCrowns:0,falls:0,divinity:30,shadow:0,shaded:0,drop:0,doomAt:0,bless:gifts(n),difficulty:n}
 }
 function attendant(sun,index){
  const palm=sun.stage*3+index-1,[name,e]=hands[palm]
  const damageRates=rates.slice()
  return {id:'b'+index,index,side:1,front:true,chief:false,escort:true,palm,img:110+palm,name,e,
   hp:[5000000,20000000,60000000][sun.difficulty-1],atk:Math.round(sun.atk*(.255+.035*sun.stage)),
   def:Math.round(sun.def*.6),speed:Math.round(sun.speed*.83)+index*4,anti:10,hit:108,dodge:0,crit:8,critDmg:145,pierce:4,guard:0,control:0,resist:18,follow:0,leech:0,damageRates}
 }
 function fleet(n){
  if(second(n))return funeral.fleet(n,gifts(n))
  const g=kind(n)
  if(!g){
   const boss=make(n)
   return [attendant(boss,1),attendant(boss,2),attendant(boss,3),boss]
  }
  return g.foes.map((k,i)=>{
   const chief=i===0,b=shoal[k],rates=[100,100,100,100,100]
   rates[b.e]=80;rates[(b.e+3)%4]=130
   return {id:'b'+i,side:1,index:i,front:!chief,chief,breed:k,e:b.e,name:b.name,img:k+64,damageRates:rates,
    hp:chief?63800000:19200000,atk:chief?520000:274000,def:chief?82000:41000,speed:b.speed+59,
    anti:12,hit:114,dodge:0,crit:10,critDmg:145,pierce:5,guard:0,control:0,resist:chief?46:14,follow:0,leech:0}
  })
 }
 function factor(source,target){
  if(source.damageRates)return 1
  const k=!source.neutral&&Number.isInteger(source.e)&&source.e>=0&&source.e<4?source.e:4
  return (target.damageRates?.[k]??100)/100
 }
 function resistance(u){
  return '<div class="echoResist">'+channels.map((name,k)=>{
   const v=u.damageRates[k]
   return '<div class="'+(v>Math.min(...u.damageRates)&&v===Math.max(...u.damageRates)?'weak':v===Math.min(...u.damageRates)?'strong':'')+'"><span>'+name+'</span><b>'+v+'%</b><small>×'+(v/100).toFixed(2).replace(/0$/,'')+'</small></div>'
  }).join('')+'</div>'
 }
 const explanation='双方不触发常规克制。百分比直接乘入伤害，星兽按普通计算。每个目标独立结算。'
 const rules=[
  ['普照 · 受赐者','全体受到 62% 攻击伤害并获得 2 层灼痕。生命比例最高的旅伴获得神恩，持续 2 次行动。'],
  ['垂怜','连续 5 次攻击攻击力最高者，每次 20% 攻击力加目标生命上限的 2%。相邻存活队位承受 10% 攻击伤害，随后凝聚日轮。日冕难度每次凝聚时还会先对全队造成 65% 伤害。'],
  ['于是，便有了光','全体受到 158% 攻击伤害，日轮破裂时降为 70%。'],
  ['祂注视的地方 · 归还于光','注视最近伤害大日的旅伴，至大日下次行动。弹射 12 次，每次 10% 攻击伤害（日冕 15%），优先命中恩赐最高者并降低防御。'],
  ['永昼','全队下轮排序速度降低 20%，下次行动前承受生命上限 5% 的穿盾伤害。大日凝聚日轮（日冕额外群攻 65%）。'],
  ['一切所得，皆有所归','全体受到 210% 攻击伤害，另附 20% 恩赐值。破盾则降为 70%，并免除恩赐附伤。'],
  ['黑日','全体受到 75% 攻击伤害（日冕 90%）。可治疗生命上限下降 10%，最多 4 层。每击败一只末幕之手解除全队 1 层。'],
  ['万象失色','最近施放终结技的旅伴下次行动无法使用终结技，其他旅伴终结技冷却额外延长 1 轮。大日凝聚日轮（日冕额外群攻 65%）。'],
  ['九重日冕','全体连续受击 9 次，每段 32%。每击败一只朝圣之手，便有一段伤害降低 80%。破盾后每段基础倍率降至 8%。']
 ]
 const description='三幕共用 15 轮，生命降至 70% 和 35% 时转幕，溢出伤害不跨幕。大日与手独立计血，每只手的生命为余晖 500 万、烈日 2,000 万、日冕 6,000 万，存活时使本体减伤 15%。击败一只手可瓦解当前日轮初始盾量的三分之一，留下日影并降低 6 点神性。'
 function guide(stage){
  return rules.slice(stage*3,stage*3+3).map(([name,text])=>'<b>'+name+'</b><p>'+terms(text)+'</p>').join('')
 }
 function move(u,{all,hit,shield,note,round,random}){
  const k=u.stage*3+u.sunStep,name=rules[k][0]
  u.sunStep=(u.sunStep+1)%3
  const live=()=>all.filter(alive)
  for(const v of all)v.gaze=false
  if(k===0){
   for(const t of all)if(hit(t,62)&&alive(t)){t.scorch=Math.min(10,(t.scorch||0)+2);t.scorchEnd=round+2;note(t,'灼痕 ×'+t.scorch)}
   const t=live().sort((a,b)=>weak(b,a))[0]
   if(t){t.divineGift=2;note(t,'神恩 · 2 次')}
  }
  if(k===1){
   const t=live().sort((a,b)=>b.atk-a.atk)[0]
   if(t)for(let i=0;i<5&&alive(t)&&alive(u);i++){
    hit(t,20,Math.floor(t.hp*.02))
    for(const v of live())if(Math.abs(v.index-t.index)===1)hit(v,10)
   }
  }
  if(k===3){
   const mark=live().find(v=>v.id===u.lastHit)||live().sort((a,b)=>b.atk-a.atk)[0]
   if(mark){mark.gaze=true;note(mark,'注视')}
   for(let i=0;i<12&&alive(u)&&live().length;i++){
    const pool=live().sort((a,b)=>(b.grace||0)-(a.grace||0))
    const t=i%3===0?pool[0]:pool[Math.floor(random()*pool.length)]
    if(hit(t,u.difficulty===3?15:10)&&alive(t)){t.rend=Math.min(8,(t.rend||0)+1);t.rendEnd=round+1}
   }
   for(const t of live())if(t.rend)note(t,'裂光 ×'+t.rend)
  }
  if(k===4)for(const t of all){t.noon=round+1;note(t,'永昼')}
  if(k===6)for(const t of all)if(hit(t,u.difficulty===3?90:75)&&alive(t)){t.blackSun=Math.min(4,(t.blackSun||0)+1);note(t,'黑日 ×'+t.blackSun)}
  if(k===7)for(const t of all){
   if(t.id===u.lastUlt){t.ultLock=true;note(t,'封印终结技')}
   else {t.nextUlt=Math.max(t.nextUlt,round+(t.done?1:0))+1;note(t,'终结技延后')}
  }
  if(k%3===1&&alive(u)&&!u.turnPage){
   if(u.difficulty===3)for(const t of live())hit(t,65)
   u.crown=Math.round(u.hp*[.026,.04,.055][u.stage]*(u.bless[2]?.5:1))
   shield(u,u,u.crown);u.charging=true;note(u,'凝聚日轮','barrier')
  }
  if(k%3===2){
   const broken=!u.shield
   u.shield=0;u.charging=false
   const sheltered=new Set(live().sort(weak).slice(0,u.shadow))
   u.shaded+=sheltered.size;u.shadow=0
   for(const v of all){
    if(sheltered.has(v))note(v,'日影 · 免疫','barrier')
    else if(k<8)hit(v,broken?70:k===2?158:210,k===5&&!broken?Math.floor((v.grace||0)*.2):0)
    v.grace=0
   }
   if(k===8){
    const reduced=u.falls
    for(let i=0;i<9&&alive(u);i++)for(const v of all)if(!sheltered.has(v))hit(v,(broken?8:32)*(i<reduced?.2:1))
    note(u,'日冕衰减 ×'+reduced)
   }
   if(broken)return name+' · 衰减'
  }
  return name
 }
 function forecast(s){
  if(!s.life)return '虚影消散'
  if(s.charging)return s.shield?'破盾 · '+short(s.shield):'日轮已破 · 神罚衰减'
  return '下次 · '+stepNames[s.stage||0][s.sunStep||0]
 }
 function refresh(w,states){
  const el=w.zone.querySelector('.echoForecast')
  if(!el)return
  const i=w.roster.findIndex(u=>u.divine)
  if(i<0){el.textContent='卫阵 · 全歼敌军';return}
  if(second(w.n))return funeral.refresh(w,states,i)
  const s=states[i],stage=s.stage||0
  el.innerHTML='<small>'+['Ⅰ','Ⅱ','Ⅲ'][stage]+'　'+acts[stage]+'</small>'+forecast(s)
  const meter=w.zone.querySelector('.solarRead')
  const warning=s.divinity>=100?'世界初明 · 快击破':s.stage===2?'日光 '+s.drop+' 轮':'日影 ×'+s.shadow
  meter.innerHTML='<span>神性 <b>'+s.divinity+'</b> · '+powerState(s.divinity)+'</span><i><b style="width:'+s.divinity+'%"></b></i><span>'+warning+'</span>'
  meter.classList.toggle('threat',s.divinity>=75||s.drop===1)
  w.zone.dataset.sun=stage
  w.zone.classList.toggle('solarCharge',!!s.charging&&s.shield>0)
  w.zone.classList.toggle('solarBreak',!!s.charging&&!s.shield)
  for(let a=0;a<3;a++){
   const pos=i-3+a,node=w.units[pos],skin=states[pos].skin
   if(node.dataset.skin===String(skin.img))continue
   node.dataset.skin=skin.img;node.querySelector('.motion').innerHTML=sprite(skin.img)
   node.querySelector('small').textContent=skin.name;node.style.setProperty('--hue',tints[skin.e])
   node.querySelector('.examine').setAttribute('aria-label','查看'+skin.name+'的战斗数值')
  }
 }
 function record(w){
  const d=data(w.n),n=w.n,u=w.roster.find(v=>v.divine),r=d.scores[n]??={tries:0,damage:0,best:0}
  r.tries++
  r.damage=Math.max(r.damage,u?u.hp-u.life:w.roster.filter(v=>v.side).reduce((s,v)=>s+v.taken,0))
  if(!w.won)return
  const kills=S.portEvents.kills
  for(const img of [...(u?.slain||[]),...(u?[u.img]:w.roster.filter(v=>v.side&&v.shade!=null).map(v=>v.img))])kills[img]=(kills[img]||0)+1
  if(n===9&&u&&!u.life&&!S.titles?.funeral){
   S.titles??={};S.titles.funeral=true;S.titles.worn='funeral';w.newFuneral=true
  }
  if(!r.best||w.rounds<r.best)r.best=w.rounds
  if(kind(n))d.wins[n]={team:w.roster.filter(v=>!v.side).map(v=>v.j)}
  if(n===3&&u&&!u.life&&!S.titles?.sun){
   S.titles??={};S.titles.sun=true;S.titles.worn='sun';w.newSun=true
  }
 }
 function report(w){
  const u=w.roster.find(v=>v.divine)
  if(u?.divine==='funeral')return (w.newFuneral&&!w.replay?honours.reward('funeral'):'')+'<div class="echoScore"><b>'+(u.hidden?'棺中无人 · 为神明送葬':u.judgement|| (w.won?'虚影消散':w.timeout?'十五轮已尽':'送葬终止'))+' · '+w.rounds+' 轮</b><span>'+funeral.acts[u.stage]+'　削血 '+fmt(u.hp-u.life)+'</span><span>丧钟 '+u.bells+' / 13　止丧 '+u.used+' 次　'+(u.nails?'拔钉 '+u.nails.filter(v=>!v).length+' / 4':'击破随从 '+u.falls)+'</span>'+(w.replay?'<small>回放不改变战绩</small>':'')+'</div>'
  return (w.newSun&&!w.replay?honours.reward('sun'):'')+'<div class="echoScore"><b>'+ (u?.judgement?u.judgement:w.won?(u?'虚影消散':'卫阵突破')+' · '+w.rounds+' 轮':w.timeout?'十五轮已尽':'挑战结束')+'</b>'+
   (u?'<span>抵达 · '+acts[u.stage]+'　生命削减 '+fmt(u.hp-u.life)+'</span><span>击破日轮 '+u.brokenCrowns+' 次　朝圣之手 '+u.falls+' / 9</span><span>神性 '+u.divinity+' · 日影庇护 '+u.shaded+' 人次'+(u.totalEclipse?'　✦ 最后的日食':'')+'</span><span>群星引航　'+fmt(u.guided||0)+' 伤害</span>':w.won?'<span>获得祝福 · '+kind(w.n).gift+'　'+kind(w.n).effect+'</span>':'')+
   (w.replay?'<small>回放不改变战绩</small>':'')+'</div>'
 }
 function cast(w,e){
  if(second(w.n))return funeral.cast(w,e)
  const scene=e.category==='sunrise',outro=e.category==='sunset',fire=/于是，便有了光|一切所得，皆有所归|九重日冕/.test(e.ability)
  const doom=e.category==='judgement',hidden=e.category==='eclipse'
  if(!scene&&!fire&&!outro&&!doom&&!hidden)return false
  const boss=e.states[w.roster.findIndex(u=>u.divine)],idx=boss.stage
  const div=document.createElement('div')
  div.className='battleFX sunCut phase'+idx+(doom?' fall51':'')+(hidden?' dark51':'')+(outro?' sunset':'')+(fire?' nova':'')+(fire&&!boss.shield&&e.ability.includes('衰减')?' dim':'')
  div.innerHTML='<i></i><i></i><i></i><div class=sunDisc></div><div class=cutType><small>'+(doom?'神罚　／　终局':hidden?'隐幕　／　日全食':outro?'诸神残响　／　终幕':fire?'无量大日　／　神罚':'第 '+['一','二','三'][idx]+' 幕')+'</small><strong>'+(scene?acts[idx]:e.ability)+'</strong><span>'+(doom?'祂甚至未曾察觉你的存在。':hidden?'九只手都没有试图逃离祂。':outro?'自宇宙诞生以来，这是第一个夜晚。':scene?actsText[idx]:e.ability.includes('衰减')?'日轮破碎 · 神罚衰减':idx===2?'九道光环，逐一坠落。':'日影之外，无处藏身。')+'</span></div>'
  if(scene||hidden||fire&&idx===2){
   const arc=document.createElement('div');arc.className='handsArc'
   for(let j=0;j<9;j++)arc.insertAdjacentHTML('beforeend','<span style="--deg:'+(j*40)+'deg;--lit:'+(j>=idx*3&&j<idx*3+3&&!hidden?1:.28)+'">'+sprite(110+j)+'</span>')
   div.append(arc)
  }
  if(doom||idx===2&&scene)div.insertAdjacentHTML('beforeend','<div class=sunDrop></div>')
  w.zone.append(div)
  harborSound.cue(outro?'bell':scene?'boss':'flame')
  if(!w.reduced){
   const drop=div.querySelector('.sunDrop')
   if(drop)warMotion(w,drop,[{opacity:0,transform:'translateY(-9cqw)'},{opacity:1,offset:.4},{transform:'translateY(14cqw)',opacity:0}])
   for(const hand of div.querySelectorAll('.handsArc .actor'))warMotion(w,hand,[{opacity:0,transform:'translateY(6cqw)'},{opacity:1,offset:.35},{opacity:.4,transform:'translateY(-1.6cqw)'}])
   warMotion(w,div,[{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.67},{opacity:0}],0,1)
   warMotion(w,div.querySelector('.sunDisc'),[{scale:'.56',filter:'brightness(.45)'},{scale:'1',offset:.39,filter:'brightness(1.3)'},{scale:outro?'.07':fire?'1.75':'1.07',filter:'brightness(.87)'}])
   for(const [i,ring] of [...div.querySelectorAll('i')].entries())warMotion(w,ring,[{transform:'rotate(0deg) scale(.5)',opacity:0},{opacity:.86,offset:.32},{transform:'rotate('+(i%2?-96:126)+'deg) scale('+(fire?2:1.08)+')',opacity:0}])
   warMotion(w,div.querySelector('.cutType'),[{opacity:0,transform:'translateY(3cqw)'},{opacity:1,transform:'none',offset:.3},{opacity:1,transform:'none'}])
  }
  return true
 }
 function button(code,txt,cls='',off=false){return '<button class="'+cls+'" data-go="神影:'+code+'" '+(off?'disabled':'')+'>'+txt+'</button>'}
 function portraits(team){return team.map(j=>face(j)).join('')}
 function page(){
  const d=data(),count=gifts().filter(Boolean).length,g=kind(selected),u=g?null:make(selected),r=d.scores[selected],team=squad(selected)
  const f=second(selected),base=f?6:0,throne=f?'终丧王座':'日冕王座',name=f?'万世终丧':'无量大日'
  const chap=g?'卫阵　/　'+g.gift:'终局　/　'+(f?funeral.levels:levels)[selected-base-1][0]
  const board='<div class=gateGrid>'+(f?funeral.gates:gates).map((v,i)=>button('关卡:'+(base+4+i),'<small>'+(d.wins[i+4+base]?'✦ 已破阵':'卫阵 '+['Ⅰ','Ⅱ','Ⅲ'][i])+'</small><b>'+v.name+'</b>','map'+v.map+(selected===base+4+i?' chosen':''))).join('')+'</div>'
  const foes=fleet(selected)
  const lineup='<div class=echoUnits>'+foes.map(v=>button('侦察:'+v.id,sprite(v.img)+'<small>'+v.name+'</small>')).join('')+'</div>'
  render('诸神残响',`<div class=deities53>${button('关卡:3','壹　无量大日',f?'':'chosen')}${button('关卡:9','贰　万世终丧',f?'chosen':'')}</div>
   <div class="echoHero ${f?'mourning':''}">
   <button class=echoPoster data-go="神影:原图" aria-label="欣赏${name}原图"></button>
   <div class=echoWords><small>神明虚影　/　${f?'贰':'壹'}</small><strong>${name}</strong><em>${f?'The Funeral of Eternity':'The Immeasurable Sun'}</em>
   <div>${f?'霜月':'炎阳'}系　·　免疫冰封</div>
   ${button('关卡:'+(base+3),throne+'　›')}</div><span class=echoLens>${uiIcon('expand')}</span></div>
   ${board}
   <div class=gateLine><span>${count} / 3 祝福 · 可直接挑战</span>${button('演示','神罚演示')}${button('祝福',d.bless?'祝福已启用':'祝福已关闭')}${button('规则','规则')}</div>
   <div class=echoTabs>${(f?funeral.levels:levels).map((v,i)=>'<button aria-pressed="'+(selected===base+i+1)+'" data-go="神影:关卡:'+(base+i+1)+'">'+v[0]+'</button>').join('')}</div>
   <div class=echoLine><b>${chap}</b><span>${r?.best?'最快 '+r.best+' 轮':r?'最佳削血 '+short(r.damage):'尚未挑战'}</span></div>
   <section class="echoPanel stageCard"><div>${lineup}</div><div><b>${g?g.name:throne}</b><p>${g?g.tip+' 突破后，'+g.effect+'。':f?'生命 '+short(u.hp)+' · 四幕共 15 轮。初始寿命 '+(12-u.d*2)+'～'+(16-u.d*2)+' 轮，第十三声丧钟宣告无存。':'大日 '+short(u.hp)+' · 每只手 '+short(foes[0].hp)+'。独立计血，抗性相同。每幕神性至少 30 点。'}</p></div></section>
   ${g?'<p class=echoFoot>卫阵之间队员不可重复，王座不限制。'+(d.wins[selected]?button('释放','撤回本阵队伍'):'')+'</p>':'<div class=rate50>'+resistance(u)+'</div>'}
   <div class=echoTeam>${portraits(team)||'为本阵选择旅伴'}${button('编队','调整编队')}</div>
   ${button('挑战',g?'挑战卫阵　›':'挑战虚影　›','echoStart',!team.length)}
   <p class=echoFoot>${g?'点选敌人查看技能与抗性':f?'击败终丧解锁　【今日，死期未至】':selected===3?'通关获得限定称号　【晚安，太阳】':'仅最高难度「日冕」解锁称号'}</p>`, '关','echoPage')
 }
 function prepare(){
  const locks=reserved(selected)
  const ids=crewIds.filter(j=>S.heroes[j]?.own)
  render(kind(selected).name,'<div class=squadTip>按顺序点选 1～5 位旅伴，再点一次撤下。已驻守其他卫阵的旅伴不可重复出战。<br>阵型沿用主队 · '+forms[S.form].name+'</div><div class=echoTeam>'+portraits(draft)+button('推荐','推荐阵容')+'</div><div class=trialList>'+ids.map(j=>{
   const k=draft.indexOf(j)
   return button('选人:'+j,face(j)+'<small>'+shortHero(j)+'</small>'+(k>=0?'<b>'+(k+1)+'</b>':locks.has(j)?'<em>驻守</em>':''),k>=0?'inSquad':'',locks.has(j))
  }).join('')+'</div>'+button('保存','保存本阵队伍','echoStart',!draft.length),'诸神残响','echoPage')
 }
 function route(n){
  if(n==='诸神残响'){page();return true}
  if(n==='称号册'){honours.show();return true}
  if(n==='佩戴日冕'||n==='佩戴终丧'||n==='卸下称号'){
   const id=n==='佩戴日冕'?'sun':n==='佩戴终丧'?'funeral':''
   if(!S.titles||id&&!S.titles[id])return true
   S.titles.worn=id;draw();profilePage();return true
  }
  if(!n?.startsWith('神影:'))return false
  const [,cmd,str]=n.split(':'),i=+str,d=data()
  if(cmd==='演示'){rehearsal57.god(second(selected)?'funeral':'sun');return true}
  if(cmd==='关卡'&&valid(i)){selected=i;page()}
  if(cmd==='祝福'){d.bless=!d.bless;saveTown();page()}
  if(cmd==='编队'){
   if(kind(selected)){draft=squad(selected);prepare()}
   else {formationTo='诸神残响';openFleet()}
  }
  if(cmd==='选人'&&draft&&S.heroes[i]?.own&&!reserved(selected).has(i)){
   if(draft.includes(i))draft=draft.filter(j=>j!==i)
   else if(draft.length<5)draft.push(i)
   else return msg('请先点选一位旅伴撤下')||true
   prepare()
  }
  if(cmd==='推荐'&&kind(selected)){draft=kind(selected).team.filter(j=>S.heroes[j].own&&!reserved(selected).has(j));prepare()}
  if(cmd==='保存'&&draft?.length&&kind(selected)){
   d.squads[selected]=draft.slice();draft=null;saveTown();page()
  }
  if(cmd==='释放'&&kind(selected)){delete d.wins[selected];saveTown();page()}
  if(cmd==='侦察')fieldSheet(fleet(selected),null,str)
  if(cmd==='挑战'&&ready(selected))launch('divine',selected)
  if(cmd==='规则'&&second(selected)){render('终丧王座',funeral.rules(d),'诸神残响','echoPage');return true}
  if(cmd==='规则')render('日冕王座',`<div class=ruler50><h2>诸神残响</h2><p>选择任意难度直面大日，或先挑战三座卫阵。每阵独立编队，胜利后锁定该阵队员。撤回队伍会解除对应祝福。王座可自由使用所有旅伴。</p>
   ${gates.map((g,i)=>'<b>'+g.name+' · '+g.gift+(d.wins[i+4]?'　✓':'')+'</b><p>'+g.effect+'。'+(d.wins[i+4]?'驻守 · '+d.wins[i+4].team.map(shortHero).join('、'):'')+'</p>').join('')}
   <b>三幕 · 共享 15 轮</b><p>${description}</p>
   <b>群星引航</b><p>每轮末，4 或 5 名已行动的存活旅伴合力轰击大日，优先破盾，无视朝圣之手庇护。按全体参与者的攻击、防御和 8% 生命上限之和的 12 / 29 倍计算，至多为大日总生命的 2.4% / 7.5%。日冕难度五灯上限为 3.5%，第二幕引航对日轮护盾造成双倍伤害。</p><b>各幕行动</b>${acts.map((a,i)=>'<h3>'+a+'</h3>'+guide(i)).join('')}
   <p>每次转幕时召唤三只新的朝圣之手。破阵队伍不可重复使用，王座可自由编队。</p><p>护盾依次为总生命的 2.6%、4%、5.5%。破盾会削弱下一次神罚。大日进入黯灭，至下轮末受到的主动直伤提高 35% 且不受手的庇护，转幕清除。点击敌方形象可查看受伤倍率。击败大日即可获胜。</p>
   <b>神性 · 无量</b><p>每幕开始时神性不足 30 补至 30，高于 30 则保留。大日每次行动后 +8，我方每次施放终结技 +3。每击败一只手 −6，破盾 −9，日冕难度神性达到 60 后破盾改为 −24。低于 25 时，大日额外受到 12% 伤害。达到 50 / 75 时，大日攻击伤害分别提高 15% / 25%。满 100 后若到下一轮末仍未降下，触发「世界初明」，挑战失败。</p>
   <b>日影与恩赐</b><p>每只手留下 1 份日影，自动庇护下次神罚前生命比例最低的旅伴，每人 1 份，转幕清空。第二幕获得的有效治疗与护盾计入恩赐，最多记录自身生命的 100%。主动命中朝圣之手每次行动抵消 30%。神罚结算后清空，未破盾且没有日影时，额外承受恩赐值 20% 的伤害。</p>
   <b>日心暴露</b><p>第三幕剩余生命首次低于该幕的 70%、40%、10% 时，神性降低 10 点，至下一轮末主动直伤提高 80% 并无视手的庇护。与黯灭取高。</p><b>第一滴日光</b><p>进入第三幕后，从下一轮起倒计时。余晖 / 烈日 / 日冕分别有 8 / 7 / 5 轮，击倒末幕的每只手延长 1 轮。「未来」每完成两次行动加速 1 轮。归零仍未取胜则挑战失败，总上限仍为 15 轮。</p>
   <b>九只朝圣之手</b><div class=handIndex>${hands.map(([name,e,move,text],i)=>'<div>'+sprite(110+i)+'<span><b>'+name+' · '+move+'</b><small>'+text+'</small></span></div>').join('')}</div>
   <p>九只手尽数消散，神性低于 25 且全队五人存活时取胜，会出现隐藏终幕「最后的日食」。</p>
   ${honours.badge('sun')}<p>击败「日冕」解锁，携带祝福也有效。回放和低难度不解锁。</p></div>`,'诸神残响','echoPage')
  if(cmd==='原图'){
   const dlg=document.createElement('dialog');dlg.className='echoFull'
   dlg.innerHTML='<img src="'+localAsset(second(selected)?'funeral.webp':'sun-echo.webp')+'" alt="神明虚影"><button aria-label="关闭">×</button>'
   document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.onclick=()=>dlg.close()
   dlg.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()};dlg.showModal()
  }
  return true
 }
 return {hands,guide,make,valid,ready,squad,fleet,label,factor,move,forecast,refresh,resistance,route,record,report,explanation,description,attendant,acts,cast,handMove,handSkill,powerState}
})()
const honours=(()=>{
 const badge=(id=S.titles?.worn)=>id==='funeral'?'<span class="sunTitle violet53"><i>✧</i><b>今日，死期未至</b><i>✧</i></span>':'<span class=sunTitle><i>✦</i><b>晚安，太阳</b><i>✦</i></span>'
 const equipped=()=>['sun','funeral'].includes(S.titles?.worn)&&S.titles[S.titles.worn]
 const reward=id=>'<div class=titleWin><small>首胜称号 · 已自动佩戴</small>'+badge(id)+'<button data-go=称号册>查看称号　›</button></div>'
 function show(){
  render('称号册',['sun','funeral'].map((id,i)=>{
   const have=S.titles?.[id],on=have&&S.titles.worn===id,t=i?'终丧':'日冕'
   return '<section class="titleCase '+id+'Case"><small>诸神残响　/　'+t+'王座</small>'+badge(id)+'<p>'+(i?'守钟人将指针拨快一格。<br>「你的时间到了。」':'「太阳也会困吗？」<br>夏音璃把最后一盏灯，挂在了海平线上。')+'</p><strong>'+(have?'已获得 · '+(on?'佩戴中':'未佩戴'):'未获得 · 击败'+t+'难度的'+(i?'万世终丧':'无量大日'))+'</strong><button class=echoStart data-go="'+(have?(on?'卸下称号':'佩戴'+t):'神影:关卡:'+(i?9:3))+'">'+(have?(on?'卸下称号':'佩戴称号'):'前往挑战　›')+'</button></section>'
  }).join(''),'领航员档案','echoPage')
 }
 return {badge,equipped,reward,show}
})()
