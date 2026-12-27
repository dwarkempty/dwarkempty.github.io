let atelierTab=0,slot=0,planEnd=0,match=null
const tabNames=['养成','升星','装备','符文','试炼']
const tile=(n,kind='sigil')=>`<span class="tile ${kind}" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%" aria-hidden=true></span>`
const gearIcon=n=>tile(n,'gear')
const signed=n=>n>0?'+'+fmt(n):fmt(n)
const flex=html=>'<div class=shortcuts>'+html+'</div>'
const hint=(text,command)=>`<button class=helper data-go="${command}">${text} ›</button>`
function refreshAcademy(){
 const top=document.querySelector('.dossier')?.scrollTop||0
 draw();academy(atelierTab)
 const page=document.querySelector('.dossier')
 page.classList.add('silentUpdate')
 page.scrollTop=top
}
function academy(tab=0){
 atelierTab=tab
 let j=current,h=S.heroes[j],p=h.path,a=stats(j),e=element[j]
 if(!h.own)return detail(j)
 let pic='<button data-go=赏图 class=portraitBtn aria-label=查看完整立绘>'+face(j)+'<span>立绘</span></button>'
 let header=`<div class="profile ${band(j)} tier${tier(h.stars)}">
 <button class=flip data-go=前位 aria-label=上一位>‹</button>${pic}
 <div class=heroInfo><div>${tagQ(j)} <strong>${names[j]}</strong></div><small style="color:${tints[e]}">Lv.${h.level}　${houses[e]} · ${jobs[j]}　${p.rank} 阶</small>
 ${stars(h.stars)}<b>✦ 战力 ${fmt(a.power)}</b></div><button class=flip data-go=后位 aria-label=下一位>›</button></div>
 <button class=skillsEntry data-go=战技>${skillTile(j)}<span>属性与技能</span><small>${kits[heroIcon(j)][1]} · ${stances[h.style]}　›</small></button><button class=relicLink data-go=专属星器>${skillTile(j)} ${relics[heroIcon(j)][0]} · 星器 +${relicLevel(j)} <b>强化 ›</b></button><div class=sheetstats>${roles.map((r,i)=>`<div>${r}<b>${fmt(a.values[i])}</b></div>`).join('')}</div>
 <div class=tabs>${tabNames.map((n,i)=>`<button data-go=研${i} class="${tab===i?'selected':''}">${n}</button>`).join('')}</div>`
 render('旅伴养成',header+[trainingPage,starsPage,gearPage,runePage,trialPage][tab](j,h,p,a),sourceView,'dossier academy')
}
function trainingPage(j,h,p,a){
 let b=levelBatch(j),bill=stoneNeed(j),wall=bill&&h.level>=gates[p.rank],sk=signature(j)
 let control=wall?`<div class=row>进阶石　${S.stone} / ${bill} ${hint('获取进阶石','石源')}</div>${act('进阶 · 解锁'+[sk.name,'第二符文槽','精通'][p.rank],'晋阶')}`:
 h.level>=a.cap?(h.stars<25?act('升星提高等级上限','研1'):'<center>等级圆满 · Lv.250</center>'):
 `<div class=levelBtns>${back('训练','升 1 级 · '+fmt(80*h.level))}${b.count>1?act('升 '+b.count+' 级 · '+fmt(b.fee),'批量升级'):back('巡游宝箱','领取金币')}</div>`
 return `<article><div class=row><strong>Lv.${h.level} / ${trainCap(j)}</strong><small>星级上限 Lv.${a.cap}　·　进阶石 ${S.stone}</small></div>
 <div class=meter><div style="width:${100*h.level/trainCap(j)}%"></div></div>${control}</article>
 <div class=lineTitle>技能与天赋 ${hint('单人试炼','研4')}</div>
 <article class=lesson>${skillTile(j)}<div><strong>${sk.name} · Lv.${sk.lv}</strong>　<small>${p.rank?'已解锁':'10 级进阶解锁'}</small><p>${sk.text}。队战第 2 回合、星镜第 1 回合释放，之后每 3 回合一次。</p></div></article>
 <article class=lesson>${tile(10+growthType[j])}<div><strong>${passive[j]}</strong>　${roles[growthType[j]]} +${a.pct}%<p>每跨一段五星，绝技升 1 级，天赋再提高 5 个百分点。</p></div></article>
 <div class=steps>${gates.map((n,i)=>`<span class="${p.rank>i?'lit':''}">${p.rank>i?'✓ ':''}Lv.${n}<br>${['绝技','双符文','精通'][i]}</span>`).join('')}</div>
 <p>升级消耗金币。每次进阶提高三项基础属性各 5%，三阶精通额外提高 10% 攻击。</p>
 ${j===XIA?bellTrait(true):''}${flex(back('材料','星砂工坊')+back('编队','编队')+back('星穹塔','星穹塔'))}<center class=fine>「${tales[j]}」</center>`
}
function starsPage(j,h,p,a){
 let s=h.stars
 if(s===25)return `<article><h2>✦ 虹冕圆满 ✦</h2><center>${stars(25)}</center><p>绝技已达 Lv.5。继续强化装备与符文，挑战试炼吧。</p>${act('前往试炼','研4')}</article>`
 let end=planEnd>s&&planEnd<=25?planEnd:s+1,x=stepPlan(j,end),t=stats(j,end)
 let choices=[...new Set([s+1,Math.min(25,tier(s)*5+6),Math.min(25,(tier(s)+2)*5),25])].sort((a,b)=>a-b)
 let ok=S.gold>=x.gold&&S.shards>=x.shards,sk=signature(j,end)
 return `<div class=lineTitle>选择目标星级 ${hint('星阶图谱','图谱')}</div>
 <div class="tabs targets">${choices.map(n=>`<button data-go=目标星${n} class="${end===n?'selected':''}">${n===s+1?'升一星':n+' 星'}</button>`).join('')}</div>
 <article><div class="row evolve">${stars(s)} ➜ ${stars(end)}</div>
 <center class=boost>战力 +${fmt(t.power-a.power)}　等级上限 +${(end-s)*10}</center>
 <div class=statline>${roles.map((r,i)=>infoLine(r,fmt(t.values[i]),t.values[i]-a.values[i])).join('')}</div>
 ${t.pct>a.pct?`<div class=lesson>${skillTile(j)}<div><strong>${sk.name}　Lv.${tier(s)+1} → ${sk.lv}</strong><p>${sk.text}。${passive[j]} +${a.pct}% → +${t.pct}%</p></div></div>`:''}
 <small>持有 / 消耗</small><div class=prices>${price(x.copies,h.copies,'同名本体')}${price(x.dust,S.sand[element[j]],houses[element[j]]+'星砂')}${price(x.gold,S.gold,'金币')}</div>
 ${x.shards?`<p>还缺 ${x.missing} 个本体、${x.sand} 份星砂。补齐需 ${x.shards} 星尘，持有 ${S.shards}。</p>`:'<center class=boost>材料齐备 · 不消耗旅伴</center>'}
 ${ok?act(x.shards?'补齐并升星 · '+x.shards+' 星尘':'确认升至 '+end+' 星','突破星'+end):act(S.gold<x.gold?'金币不足 · 前往巡游':'星尘不足 · 前往唤星',S.gold<x.gold?'巡游宝箱':'唤星塔')}</article>
 ${flex(back('材料','材料兑换')+back('星灯宝库','模拟礼包'))}`
}
function breakout(end){
 let j=current,h=S.heroes[j],before=h.stars,a=stats(j)
 if(!riseTo(j,end))return msg('请检查升星材料')
 let t=stats(j);planEnd=0;draw();chime()
 render(t.pct>a.pct?'星阶突破':'升星成功',`<div class="shine tier${tier(end)}"><div class=burst></div>${face(j)}</div><h2>${names[j]} · ${rankNames[tier(end)]}</h2><center>${stars(before)} → ${stars(end)}</center><div class=gain>战力 +${fmt(t.power-a.power)}</div><div class=statline>${roles.map((r,i)=>infoLine(r,fmt(t.values[i]),t.values[i]-a.values[i])).join('')}</div><p>等级上限 ${a.cap} → ${t.cap}</p>${t.pct>a.pct?`<center class=boost>${signature(j).name}　Lv.${tier(before)+1} → Lv.${tier(end)+1}</center>`:''}${act('继续升星','研1')}${back('研0','返回养成')}`,'研1','victory')
}
function gearPage(j,h,p,a){
 let selected=p.gear[slot],which=selected?.set??growthType[j],price=equipBill(j,slot)
 let full=p.gear.every(Boolean),cost=p.gear.reduce((v,g,i)=>v+(!g||full?equipBill(j,i):0),0)
 return `<div class=lineTitle>随身装备 <small>选中部位可免费换套，保留强化等级</small></div>
 <div class=slots>${p.gear.map((g,i)=>`<button class="piece ${i===slot?'chosen':''} q${g?Math.floor((g.lv-1)/2):0}" data-go=部位${i}>${setPic(g?.set??growthType[j],i)}<b>${g?'+'+g.lv:'待铸'}</b>${armSlots[i]}</button>`).join('')}</div>
 <div class=forgeNav>${back('精锻','升品 · 洗练')}${back('玉作','宝石镶嵌')}${back('验算','伤害试算')}</div>
 ${back('铸图','星海武库 · 套装试穿')}${selected?gearSummary(j):''}
 <article><div class=row><strong>${selected?armName(which,slot):'待铸 · '+armSlots[slot]}</strong><small>${roles[[0,1,2,0][slot]]} +${selected?(2+selected.lv)*(slot===1?2:1)+(selected.grade||0)*[2,4,3,2][slot]:0}%</small></div>
 ${themes.slice(0,6).map((set,i)=>`<button class="setrow ${selected?.set===i?'activeSet':''}" data-go=配装${i}>${setPic(i,slot)}<span>${set}　${setSize(p,i)} / 4<small>2 件 · ${setTwo[i]}　4 件 · ${setFour[i]}</small></span><b>${!selected?'铸造':selected.set===i?'✓':'换装'}</b></button>`).join('')}
 <small>${selected?'换装免费，可混搭两套各两件。':'点选套装铸造本部位，消耗 1,000 金币。'}</small>
 ${selected&&price?act('强化'+armSlots[slot]+' · '+fmt(price)+' 金币','锤单'):''}
 ${cost?act((full?'全身强化':'补齐'+themes[which]+'套件')+' · '+fmt(cost)+' 金币','锤全'):'<center>全身强化已满</center>'}</article>
 <p>每件可强化至 +10。铸造后自动穿戴，属该旅伴专用。全身强化会跳过满级装备。</p>`
}
function runePage(j,h,p,a){
 let offer=p.pending
 return `<div class=lineTitle>天赋研习 <small>星尘 ${fmt(S.shards)}　${hint('获取星尘','唤星塔')}</small></div>
 <article><div class=row><strong>${cuts[p.talent]} · Lv.${p.points}</strong><small>${effectLabel(p.talent,p.points)}</small></div>
 <div class=talents>${cuts.map((c,i)=>`<button class="${p.talent===i?'chosen':''}" data-go=专精${i}>${tile(10+i)}${c}</button>`).join('')}</div>
 ${p.points<5?act('研习至 Lv.'+(p.points+1)+' · '+(8*(p.points+1))+' 星尘','研习'):'<center class=boost>已达最高等级</center>'}
 <small>点击切换天赋，免费保留等级。同名天赋和符文仅最高级生效。</small></article>
 <div class=lineTitle>符文重铸 <small>等级 1～3 随机 · 可保留旧效果</small></div>
 ${p.runes.map((r,i)=>`<article class=lesson>${r?tile(10+r.id):gearIcon(13)}<div><strong>${r?cuts[r.id]+' · Lv.'+r.lv:'符文 '+(i+1)}</strong><p>${r?effectLabel(r.id,r.lv)+(r.id===p.talent?' · 同名取高':''):i*2>p.rank?'30 级进阶解锁':'可镌刻'}</p></div>${i*2<=p.rank&&!offer?back('刻印'+i,(r?'重铸':'镌刻')+' · 5 星尘'):''}</article>`).join('')}
 ${offer?`<article class=offer><div class=lesson>${tile(10+offer.id)}<div>符文 ${offer.slot+1} 候选 · ${cuts[offer.id]} Lv.${offer.lv}<p>${effectLabel(offer.id,offer.lv)}${offer.id===p.talent?' · 同名取高':''}</p></div></div>${flex(back('舍印','舍弃候选')+back('取印','采用新符文'))}</article>`:''}
 <p>追击、减伤、吸血参与个人试炼，并折算为旅伴战力。重铸每次消耗 5 星尘，舍弃候选不返还。</p>`
}
function trialPage(j,h,p,a){
 let n=Math.min(p.trial+1,30),foe=trialTarget(n),done=p.trial===30
 return `<div class=lineTitle>星镜试炼 · ${p.trial} / 30 <small>个人最佳记录</small></div>
 <article class=arena>
 <div class=duel>${face(j)}<b>VS</b>${tile(10+(n-1)%3)}</div>
 <center>第 ${n} 关 · ${foe.name}　生命 ${fmt(foe.hp)}　攻击 ${fmt(foe.atk)}</center>
 <div class=talley>追击 ${a.follow}%　减伤 ${a.guard}%　吸血 ${a.leech}%</div>
 ${done?'<center>试炼全通 · 可重复练习</center>':'<small>首胜奖励</small>'+drops(trialGift(n))}
 ${act(done?'练习最终关':'开始试炼','镜战')}${done?'':passageLink('trial')}</article>
 <p>10 回合内击破星核。旅伴先攻，追击追加 60% 攻击伤害。防御越高，受到的伤害越低。仅使用个人属性，不计队伍共鸣和全队淬炼。</p>
 ${!p.rank?hint('10 级进阶解锁专属绝技','研0'):''}`
}
function startMatch(){
 let j=current,n=Math.min(pathOf(j).trial+1,30)
 match={j,n,...simulate(j,n),idx:0}
 render('星镜试炼 · 第 '+n+' 关',`<div class=sceneFight></div><div class=matchBtns>${act('跳至结算','速战')}</div>`,'研4','academy arenaView')
 advanceFight()
}
function advanceFight(){
 let m=match,round=m.rounds[m.idx++]
 let bars=(val,max)=>`<div class=meter><div style="width:${100*val/max}%"></div></div>${fmt(val)} / ${fmt(max)}`
 let log=r=>`<div class=roundline>第 ${r.turn} 回合　${r.special?signature(m.j).name:'普攻'}${r.combo?' + 追击':''}　伤害 ${fmt(r.dmg)}<small>受伤 ${fmt(r.hurt)}${r.heal?'　回复 '+fmt(r.heal):''}${r.blocked?'　护盾抵挡 '+fmt(r.blocked):''}</small></div>`
 document.querySelector('.sceneFight').innerHTML=`<div class=duel><div><button class=mirrorTarget data-go=察看旅伴>${face(m.j)}</button>${names[m.j]}${bars(round.life,m.hp)}</div><b>VS</b><div><button class=mirrorTarget data-go=察看镜核>${tile(10+(m.n-1)%3)}</button>${m.enemy.name}${bars(round.left,m.enemy.hp)}</div></div>
 <div class="strike ${round.special?'magic':''}">${round.special?skillTile(m.j):''}${round.special?signature(m.j).name:'普通攻击'}${round.combo?' · 追击':''} <strong>−${fmt(round.dmg)}</strong></div>
 <center>第 ${round.turn} / 10 回合　护盾 ${fmt(round.shield)}　·　点头像看数值</center>
 <article>${m.rounds.slice(Math.max(0,m.idx-3),m.idx).reverse().map(log).join('')}</article>`
 harborSound.cue(round.special?'cast':round.combo?'crit':'hit')
 if(m.idx<m.rounds.length)m.timer=setTimeout(advanceFight,660)
 else finishFight()
}
function finishFight(){
 let m=match
 clearTimeout(m.timer)
 if(m.idx<m.rounds.length){m.idx=m.rounds.length-1;return advanceFight()}
 let loot=m.won&&clearTrial(m.j,m.n)
 if(loot){localStorage.setItem(key,JSON.stringify(S));chime()}
 document.querySelector('.matchBtns').innerHTML=`<h2>${m.won?'✦ 挑战胜利 ✦':'挑战未通过'}</h2>
 <center>${loot?desc(loot):m.won?'练习完成':m.rounds.at(-1).life?'回合耗尽，试试赤焰套装':'试试霜卫套装或汲取天赋'}</center>
 ${act(m.won&&m.n<30?'挑战下一关':'再战一次','镜战')}${back('研4','返回试炼')}`
 document.querySelector('.matchBtns').scrollIntoView({block:'nearest'})
 let w=document.querySelector('.arenaView .wallet')
 w.textContent='金币 '+fmt(S.gold)+'　进阶石 '+S.stone+'　星尘 '+S.shards
}
function atelierUI(n){
 if(match){
  if(n==='速战')return finishFight()
  clearTimeout(match.timer);match=null;draw()
 }
 if(n==='试炼入口'){current=S.team[0];sourceView='名册';return academy(4)}
 if(n==='旅伴装备'){
  current=S.team[0];sourceView='锻火坊';slot=0;return academy(2)
 }
 if(/^研[0-4]$/.test(n)){
  planEnd=0;return academy(+n[1])
 }
 if(n==='前位'||n==='后位'){
  let ids=sorted(true)
  current=ids[(ids.indexOf(current)+ids.length+(n==='前位'?-1:1))%ids.length]
  planEnd=0;return academy(atelierTab)
 }
 if(n==='镜战')return startMatch()
 if(n==='石源')return show('进阶石',`<center>${gearIcon(12)}持有 ${S.stone} 颗</center><p>每次结算巡游，每满 10 分钟附赠 1 颗。快速作战、星穹塔扫荡、个人试炼也可获得。</p>${act('兑换 10 颗 · 300 星晶','兑进阶石')}${flex(back('巡游宝箱','前往巡游')+back('研0','返回养成'))}`)
 if(n==='兑进阶石'){
  if(S.gem<300)return msg('星晶不足')
  S.gem-=300;S.stone+=10;draw();academy(0);return msg('进阶石 +10')
 }
 if(n.startsWith('目标星')){planEnd=+n.slice(3);return refreshAcademy()}
 if(n.startsWith('突破星'))return breakout(+n.slice(3))
 if(n.startsWith('部位')){slot=+n[2];return refreshAcademy()}
 if(!/^(晋阶|配装[0-5]|锤单|锤全|专精[0-5]|研习|刻印[01]|取印|舍印)$/.test(n))return false
 let j=current,p=pathOf(j),old=stats(j).power,tip
 if(n==='晋阶'){
  if(!promote(j))return go('石源')
  tip='进阶成功 · '+[signature(j).name,'第二符文槽','攻击精通'][p.rank-1]+'已解锁'
 }else if(n.startsWith('配装')){
  let set=+n[2]
  if(p.gear[slot])p.gear[slot].set=set
  else if(!smith(j,slot,set))return msg('金币不足')
  tip=themes[set]+' · '+parts[slot]+'已装备'
 }else if(n==='锤全'||n==='锤单'){
  let empty=p.gear.some(g=>!g)
  if(!smith(j,n==='锤全'?4:slot,p.gear[slot]?.set??growthType[j]))return msg('金币不足或已满级')
  tip=empty&&n==='锤全'?'套件已补齐':'强化成功'
 }else if(n.startsWith('专精')){
  p.talent=+n[2];tip='天赋 · '+cuts[p.talent]
 }else if(n==='研习'){
  if(!study(j))return msg('星尘不足，可前往唤星')
  tip='天赋提升至 Lv.'+p.points
 }else if(n.startsWith('刻印')){
  if(!carve(j,+n[2]))return msg('星尘不足或符文槽未解锁')
  tip='获得候选符文'
 }else if(n==='取印'){
  if(!acceptRune(j))return
  tip='符文已装备'
 }else{delete p.pending;tip='已舍弃候选'}
 let change=stats(j).power-old
 refreshAcademy()
 if(change>0)chime()
 if(n==='锤全'||n==='锤单')document.querySelector('.academy [data-go='+n+']')?.scrollIntoView({block:'center',behavior:'instant'})
 if(n.startsWith('刻印'))document.querySelector('.offer').scrollIntoView({block:'nearest'})
 msg(tip+(change?' · 战力 '+signed(change):''))
}
