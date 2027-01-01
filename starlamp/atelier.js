let atelierTab=0,slot=0,planEnd=0,match=null
const tile=(n,kind='sigil')=>`<span class="tile ${kind}" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%" aria-hidden=true></span>`
const gearIcon=n=>tile(n,'gear')
const signed=n=>n>0?'+'+fmt(n):fmt(n)
const flex=html=>'<div class=shortcuts>'+html+'</div>'
const hint=(text,command)=>`<button class=helper data-go="${command}">${text} ›</button>`
function refreshAcademy(){
 const top=document.querySelector('.dossier')?.scrollTop||0
 draw();academy(atelierTab)
 const page=document.querySelector('.dossier')
 if(!page)return
 page.classList.add('silentUpdate')
 page.scrollTop=top
}
function academy(tab=0){
 if(tab!==4)return openOrbit([0,2,4,1][tab]||0)
 atelierTab=tab
 const j=current,h=S.heroes[j]
 if(!h.own)return detail(j)
 render('星镜试炼', '<div class=row>'+back('前位','‹')+names[j]+' · Lv.'+h.level+back('后位','›')+'</div>'+trialPage(j,h,h.path,stats(j)),'研0','academy dossier')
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
 <p>10 回合内击破星核。旅伴先攻，普攻 185%，追击 125%。试炼终结技为 ${signature(j).ratio}% 攻击，单独计算技能系数。防御越高，受到的伤害越低。仅使用个人属性，不计队友增益和灯塔研修。</p>
 `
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
 <center>${loot?desc(loot):m.won?'练习完成':m.rounds.at(-1).life?'回合耗尽，试试逐日套装':'试试坚岩或归潮套装'}</center>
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
 if(/^研[0-4]$/.test(n)){
  planEnd=0;return academy(+n[1])
 }
 if(n==='前位'||n==='后位'){
  let ids=sorted(true)
  current=ids[(ids.indexOf(current)+ids.length+(n==='前位'?-1:1))%ids.length]
  planEnd=0;return academy(atelierTab)
 }
 if(n==='镜战')return startMatch()
 if(n==='石源')return show('进阶石',`<center>${gearIcon(12)}持有 ${S.stone} 颗</center><p>每次结算巡游，每满 10 分钟附赠 1 颗。快速作战、星穹塔扫荡、个人试炼也可获得。</p>${act('兑换 10 颗 · 300 星芒','兑进阶石')}${flex(back('巡游宝箱','前往巡游')+back('研0','返回养成'))}`)
 if(n==='兑进阶石'){
  if(S.glow<300)return msg('星芒不足')
  S.glow-=300;S.stone+=10;draw();academy(0);return msg('进阶石 +10')
 }
 return false
}
