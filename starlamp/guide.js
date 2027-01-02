// 攻略只读取旅伴实装数据。试排沿用编队草稿，保存前不更改主队。
const pilot55=(()=>{
 const plans=[
  ['启航小队','主线 · 开荒',0,[7,26,2,18,6],'凛和伊诺守住前排，晴岚净化保命。让绯鸢先投递急件，千灯在后排攒灯打齐射。','没有凛可用赫铎或茜朗顶在首位。缺千灯时换伊莉丝，优先收掉残血敌人。'],
  ['引线与烬羽','灼烧 · 群攻',1,[29,2,1,27,6],'赫铎独守前排，延长灼烧。绯羽借剑印追斩，焰梨引爆余火，千灯负责清场。','查看首轮速度，尽量让挂火者先于焰梨行动。若敌人频繁净化，可改用航标队。'],
  ['白隼追月','夜巡 · 切后排',0,[24,26,25,5,21],'沧翎先给后排挂钩索，露娜叠月重，霜弦靠白隼补射。茜朗保护后排，伊诺接住残血队友。','打免疫冰封的首领，换伊莉丝做单点输出。需要净化时用晴岚替换伊诺。'],
  ['星图连携','航标 · 集火',0,[7,0,32,18,8],'夏音璃·领航员用航标统一目标，绯鸢削弱防御，伊莉丝用穿盾和箭影收尾。铃芽把过量治疗留作花露。','缺铃芽可换晴岚。航标协射按不同旅伴计数，一人多段攻击只算一次。'],
  ['双星领舞','先手 · 双输出',1,[33,22,23,32,8],'弥尔争取先手，宵绫把舞票送给主力。铃芽照看队伍血线，维尔汐让护盾吸收转为潮声。','对面前排压力大时换双桅阵，把茜朗放在第二位。想清杂兵可用千灯替换伊莉丝。'],
  ['鲸庭与黑日','诸神残响 · 后期',0,[33,17,34,18,35],'维尔汐与守钟人叠盾。希罗记录直伤，绯鸢负责破防。把阿特亚放在末位接首席，让天火断界在轮末再演。','日冕看神性与破盾时机。终丧让队友互破墓碑，留意绯鸢的寿命和讣告。站位、星轨及星器都会影响结果。']
 ]
 const roles=[
  [7,29,24,33,0,26],[26,24,0,17,7,29,33],[2,32,26,34,17],[18,22,23,25,27,0,21],[6,8,1,21,35,27,5]
 ]
 const own=j=>!!S.heroes[j]?.own
 const label=j=>j===0?'夏音璃':j===17?'守钟人':j===34?'希罗':names[j]
 const cmd=(op,html,cls='')=>'<button class="'+cls+'" data-go="攻略:'+op+'">'+html+'</button>'
 let filter=-1,chosen=0
 function frame(body,team=false,back='关'){
  game.querySelector('#toast').textContent=''
  render('攻略','<div class=bookNav55>'+cmd('技能','旅伴技能',team?'':'on')+cmd('配队','配队推荐',team?'on':'')+cmd('重温','重温教程','review55')+'</div>'+body,back,'book55')
 }
 function list(){
  const ids=crewIds.filter(j=>filter===-1||(filter===-2?own(j):element[j]===filter))
  frame('<div class="atlas55"><div><small>暮星港　／　领航手册</small><strong>旅伴档案</strong><p>点选头像，查阅技能与搭配。</p></div>'+pose(2)+'</div>'+
   '<div class=filters55>'+['全部','已结识',...houses].map((t,i)=>{const k=[-1,-2,0,1,2,3][i];return cmd('筛选:'+k,t,k===filter?'on':'')}).join('')+'</div>'+
   '<div class=roster55>'+ids.map(j=>cmd('旅伴:'+j,face(j)+'<div><small>'+travellerData[j].tier+' · '+houses[element[j]]+'</small><b>'+label(j)+'</b><span>'+travellerData[j].role+'</span></div>',own(j)?'known55':'missing55')).join('')+'</div><p class=foot55>已结识 '+crewIds.filter(own).length+' / '+crewIds.length+'　·　未结识的旅伴也可查看</p>')
 }
 function detailPage(j,returnTeam){
  const v=travellerData[j],o=orb(j),r=own(j)?o.rank:0
  const ability=v.skills.map(([name,cd,text],i)=>{
   const type=['普攻','战技','终结技','专属被动','通用被动'][i],slot=[0,1,2,4,3][i]
   const line=own(j)&&slot<3?'　·　当前系数 ×'+Number(orbitFactor(j,slot).toFixed(3)):''
   return '<article class=ability55><div><em>'+type+'</em><b>'+name+'</b></div><small>'+(i===0?'战技与终结技不可用时施放':cd?'冷却 '+cd+' 轮':'常驻效果')+line+'</small><p>'+terms(text)+'</p></article>'
  }).join('')
  const links=plans.map(([title,,form,ids],i)=>ids.includes(j)?cmd('阵容:'+i,title+'　›'):'').join('')
  frame('<div class="atlas55 hero55">'+face(j)+'<div><small>'+v.tier+' · '+v.element+'系 · '+v.growth+'成长</small><strong>'+names[j]+'</strong><p>'+v.role+'　·　'+(own(j)?'Lv. '+S.heroes[j].level+'　'+r+' 轨':'未结识')+'</p></div></div>'+
   cmd('演示:'+j,'<span class=play57>▶</span> 技能演示　<small>普攻 · 战技 · 终结技 · 受击</small>　›','try57')+
   '<section class=synergy55><h3>搭配要点</h3><p>'+terms(v.combo.replaceAll('领航员','夏音璃·领航员'))+'</p><div>'+links+'</div></section>'+
   '<h3>技能详解</h3><p>战斗自动选技。终结技从第 2 轮起可用，满足条件时优先于战技。点带下划线的词查看解释。</p>'+ability+
   '<details><summary>原配星器 · '+relics[heroIcon(j)][0]+'</summary><p>精炼 1　'+terms(starBook[j][1].replace('#',starValue(j,1)))+'</p><p>专属联动　'+terms(starBook[j][2])+'</p></details>'+
   '<details><summary>星轨详解　'+r+' / 6</summary>'+v.tracks.map(([name],i)=>'<h4>'+(i<r?'◆':'◇')+' '+(i+1)+' 轨 · '+name+'</h4><p>'+crewTalentText(j,i,false)+'</p>').join('')+'</details>'+
   cmd('技能','返回旅伴列表','go55'),false,returnTeam?'攻略:配队':'攻略:技能')
 }
 function suggested(ids,form){
  const used=new Set(ids.filter(own))
  const pool=crewIds.filter(j=>own(j)&&!used.has(j)).sort((a,b)=>S.heroes[b].level-S.heroes[a].level)
  return ids.map((j,i)=>{
   if(own(j))return j
   const fit=roles[i<forms[form].front?i:[2,32,26,17].includes(j)?2:i===4?4:3]
   const sub=fit.find(v=>pool.includes(v))??pool[0]
   if(sub!=null)pool.splice(pool.indexOf(sub),1)
   return sub
  }).filter(Number.isInteger)
 }
 function teams(){
  const [name,kind,form,ids,plan,tip]=plans[chosen],f=forms[form],team=suggested(ids,form),missing=ids.filter(j=>!own(j))
  const row=arr=>'<div class=row55>'+arr.map((j,i)=>'<div><small>'+(i<f.front?'前':'后')+(i+1)+'</small>'+cmd('配员:'+j,face(j)+'<span>'+label(j)+'</span>',own(j)?'known55':'missing55')+'</div>').join('')+'</div>'
  frame('<div class=recipes55>'+plans.map(([title],i)=>cmd('阵容:'+i,title,i===chosen?'on':'')).join('')+'</div>'+
   '<section class=plan55><small>'+kind+'</small><h2>'+name+'</h2><b>'+f.name+'　·　'+f.note+'</b>'+row(ids)+'</section>'+
   '<h3>出手与配合</h3><p>'+terms(plan)+'</p><h3>换人思路</h3><p>'+terms(tip)+'</p>'+
   (missing.length?'<section class=synergy55><h3>用已结识的旅伴试排</h3><p>还缺'+missing.map(label).join('、')+'。以下按职责和等级补位，实际联动会有变化。</p>'+row(team)+'</section>':'')+
   cmd('试排','前往编队试排　›','go55')+'<p class=foot55>确认保存后才会更改当前方案。</p>',true)
 }
 const moods=['挥手','指路','看图','欢呼','敬礼']
 function pose(n){
  if(!n)return bust(0)
  return '<i role=img aria-label="夏音璃 · '+moods[n]+'" class="pilotPose55 mood'+n+'" style="--px:'+((n-1)%2*100)+'%;--py:'+(n>2?100:0)+'%"></i>'
 }
 const steps=[
  ['.result .loot',3,'第一批旅伴','启航十连已经送到啦！我帮你把前几位旅伴编进了队伍。重复结识的旅伴会留下本体，用来点亮星轨。'],
  ['.me',4,'欢迎来到暮星港','领航员，我是夏音璃。点左上角头像，可以改昵称、换头像。换设备之前，记得进「存档管理」导出进度哦。'],
  ['[data-go="活动中心"]',1,'先领启航补给','这里能签到、领任务奖励。七日登录一共送 30 张唤星券，今天就有 5 张。忙的时候漏登一天也没关系。'],
  ['[data-go="唤星塔"]',2,'去唤星塔结识旅伴','一张唤星券可以唤星一次。选「优先用券」时，缺的每一张会补扣 160 星芒，出手前先看看按钮上的花费。'],
  ['nav [data-go="旅伴"]',1,'培养你的旅伴','点旅伴头像就能查看技能、提升等级。先把资源给主力输出和前排，缺金币或进阶石就去资源副本。'],
  ['nav [data-go="编队"]',2,'把队伍排好','双桅阵的前两位有减伤。让能扛伤的旅伴站前面，把治疗和输出留在后排。调整完记得保存方案。'],
  ['.chest',3,'别忘了巡游宝箱','离开港口时，巡游船也在收集物资。看到宝箱旁的小红点就可以来收取，背包里能查看材料的用途。'],
  ['.guideGate55',0,'遇到难关就翻攻略','想知道谁能接上队友的技能？攻略里可以查阅所有旅伴，按你已结识的伙伴试排阵容，还能随时重温这段引导。'],
  ['footer [data-go="出征"]',4,'准备出航','点「继续出征」推进主线。战斗会自动进行，点场上的旅伴或敌人就能暂停查看状态。领航员，风向正好！']
 ]
 let tour=null
 function finish(){
  S.tutorial55=-1;saveTown()
  window.removeEventListener('resize',locate)
  tour.close();tour.remove();tour=null
 }
 function locate(){
  if(!tour)return
  const target=game.querySelector(steps[S.tutorial55][0])
  const mask=tour.querySelector('.spot55')
  if(!target||!target.getClientRects().length){mask.hidden=true;return}
  const t=target.getBoundingClientRect(),base=tour.getBoundingClientRect()
  mask.hidden=false
  Object.assign(mask.style,{left:t.left-base.left-4+'px',top:t.top-base.top-4+'px',width:t.width+8+'px',height:t.height+8+'px'})
  tour.classList.toggle('north55',t.top>innerHeight*.52)
 }
 function step(i){
  if(i===1&&!game.querySelector('#cover').hidden)go('关')
  S.tutorial55=i;saveTown();tour.classList.toggle('first55',i===0)
  const [,expression,title,text]=steps[i],last=i===steps.length-1
  const button=(key,title)=>'<button data-tutorial="'+key+'">'+title+'</button>'
  tour.innerHTML='<div class=spot55></div><div class=lesson55>'+pose(expression)+'<section><div class=lessonCap55><strong>夏音璃</strong><small>'+ (i+1)+' / '+steps.length+'</small>'+button('skip','跳过引导')+'</div><h2>'+title+'</h2><p>'+text+'</p><div class=lessonFoot55>'+(i>1?button('back','上一步'):'')+button('next',last?'完成引导　✓':i===0?'逛逛暮星港　›':'下一步　›')+'</div></section></div>'
  locate();tour.querySelector('[data-tutorial=next]').focus({preventScroll:true})
 }
 function start(first=false,from=1){
  if(tour)return
  if(!first)go('关')
  tour=document.createElement('dialog');tour.className='tutorial55'
  tour.setAttribute('aria-label','夏音璃的新手教程')
  game.append(tour)
  tour.oncancel=e=>{e.preventDefault();finish()}
  tour.onkeydown=e=>e.stopPropagation()
  tour.onclick=e=>{
   e.stopPropagation()
   const op=e.target.closest('button')?.dataset.tutorial
   if(!op)return
   if(op==='skip'||op==='next'&&S.tutorial55===steps.length-1){finish();return}
   step(S.tutorial55+(op==='back'?-1:1))
  }
  tour.showModal();window.addEventListener('resize',locate)
  step(first?0:from)
 }
 function resume(){
  const n=S.tutorial55
  if(Number.isInteger(n)&&n>=0&&n<steps.length&&!tour)start(false,n||1)
 }
 function route(n){
  if(n!=='攻略'&&!n?.startsWith('攻略:'))return false
  const [,op,id]=n.split(':'),j=+id
  if(op==='演示'&&crewIds.includes(j))rehearsal57.open(j)
  else if(op==='重温')start()
  else if(op==='试排'){
   const [,,form,ids]=plans[chosen]
   formationTo='攻略';openFleet()
   fleetDraft.team=suggested(ids,form);fleetDraft.form=form;fleetView()
  }else if(op==='旅伴'||op==='配员')detailPage(j,op==='配员')
  else if(op==='阵容'||op==='配队'){if(plans[j])chosen=j;teams()}
  else if(!op&&formationTo==='攻略'&&fleetDraft===null){formationTo='出征';teams()}
  else{if(!op)filter=-1;if(op==='筛选')filter=j;list()}
  return true
 }
 return {route,start,resume,pose,moods}
})()
