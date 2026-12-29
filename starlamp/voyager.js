const seaSprite=i=>`<span aria-hidden=true class="actor beast" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%"></span>`
const originalArt=j=>`--pic:url(duo${Math.floor(heroIcon(j)/2)}.webp);--side:${heroIcon(j)%2?100:0}%;--fx:${[18,87,23,82,22,83,20,83,19,81,24,88,22,82,17,81,16,83,15,85,16,86,11,86,17,87,20,85][heroIcon(j)]}%;--fy:${[19,17,18,9,10,17,15,9,19,17,8,12,12,12,6,36,10,8,8,9,4,12,3,15,20,18,6,15][heroIcon(j)]}%`
const sceneTitles=['星图穹顶','枫火剑庭','百草温室','霜林雪岭','拂晓城垒','月蚀幻镜','花火灯市','冰湖深处','时砂回廊','暮雪钟楼','纸翼天际','水母幽庭','深蓝沉船','绯雪古塔','万卷图室','夜幕剧场','白羽圣堂','迎风扬帆','风暴管风琴','流金花夜','弦月海鳐','地心熔炉','黑潮之眼','金隼决斗场','铃兰春庭','极光鲸歌','星环花园','蚀日火山']
const artEdition=()=>typeof S!=='undefined'&&S.oldArt
// Face center as a percentage of the full image, followed by the crop zoom.
const urFocus={8:[41.5,16,3.45],17:[43,14.7,3.1],33:[49.5,16.9,2.94],34:[41.6,19.5,2.65],35:[48,19.3,2.53]}
function flashArt(j){
 if(artEdition())return originalArt(j)
 if(urFocus[j]){
  const [cx,cy,zoom]=urFocus[j],vertical=zoom*16/11
  return `--pic:url(ur${j}.webp?v=av6);--side:50%;--fx:${(cx*zoom-50)/(zoom-1)}%;--fy:${(cy*vertical-50)/(vertical-1)}%;--zoom:${zoom*100}%`
 }
 const i=heroIcon(j),[x,y]=faceFocus[i]||[i%2?75:25,16]
 return `--pic:url(folio${Math.floor(i/2)}.webp);--side:${i%2?100:0}%;--fx:${(x*5-50)/4}%;--fy:${(y*5-50)/4}%;--zoom:500%`
}
const faceFocus=[[26,22],[76,24],[27,18],[74,13],[27,18],[75,25],[25,22],[75,16],[26,21],[75,18],[32,21],[74,17],[27,17],[76,34],[27,15],[78,22],[28,24],[74,23],[26,18],[77,22],[23,25],[75,21],[25,19],[81,24],[25,23],[75,23],[26,20],[75,17]]
function changeArt(){
 S.oldArt=!S.oldArt
 draw()
}
const newFace=j=>`<span aria-hidden=true class="face newFace" style="${flashArt(j)}"></span>`
const poster=j=>`<span class="poster ${artEdition()?'archivePic':urFocus[j]?'scenePic v6Art':'scenePic'}" role=img aria-label="${names[j]}立绘" style="${flashArt(j)}"></span>`
const showIds=[0,1,2,3,4,5,6,7,8,17]
let imagePos=0,albumTo='名册',pictureTo='画廊',hideText=false
function album(){
 render('旅伴画廊',`<div class=folioNav><button data-go=换画册>${artEdition()?'旧版 · 切换新绘':'全身新绘 · 切换旧版'}</button><button data-go=灯塔画>特别篇 · 海岬巡灯员</button></div><div class=folio>${showIds.map((j,i)=>`<button data-go=画卷${i} class="${band(j)}">${poster(j)}<span>${tagQ(j)}　${names[j]}<small>${jobs[j]} · ${houses[element[j]]}</small></span></button>`).join('')}</div>`,albumTo,'gallery')
}
function displayPicture(){
 let j=showIds[imagePos]
 const cover=document.querySelector('#cover')
 cover.hidden=false
 cover.innerHTML=`<section role=dialog aria-label="旅伴立绘" class="illustration folioView ${hideText?'plain':''}" style="${flashArt(j)}">
 <button class=artFull data-go=收起字 aria-label="切换立绘说明">${poster(j)}</button>
 <button class=artClose data-go="${pictureTo}" aria-label=关闭>×</button>
 <div class=artText><button class=edition data-go=换画>${artEdition()?'看新绘':'看旧版'}</button><small>${String(imagePos+1).padStart(2,'0')} / ${showIds.length}　·　${artEdition()?jobs[j]:sceneTitles[imagePos]}</small>
 <h2>${names[j]} ${tagQ(j)}</h2><p>「${tales[j]}」</p>
 <div class=row>${back('上幅','‹ 上一位')}${back('画档','旅伴档案')}${back('下幅','下一位 ›')}</div></div></section>`
}
// 画廊支持单指横滑。点击图片可临时将说明隐藏。
if(typeof document!=='undefined'){
 let start
 document.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&e.target.closest('.artFull')?e.touches[0]:null
 },{passive:true})
 document.addEventListener('touchend',e=>{
  if(!start||!e.target.closest('.artFull'))return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy)){
   if(e.cancelable)e.preventDefault()
   go(dx>0?'上幅':'下幅')
  }
 },{passive:false})
}
prizes.pearl=['星','月珠']
const channels=['远航','星兽','异兽志','灯谜','海图']
const seaNav=['远航','星兽','图鉴','灯阵','海图']
let monsterTab=0,petTab=0
function seaPage(index,body){
 const o=S.ocean
 page('群星远航',`<div class=seaTop><span>✦ 战力 ${fmt(power())}</span><b>◈ 月珠 ${fmt(S.pearl)}</b></div>
 <div class="tabs seaTabs">${channels.map((c,i)=>`<button data-go=${c} class="${i===index?'selected':''}">${seaNav[i]}</button>`).join('')}</div>${body}`,'关','starpage voyagePage')
}
function seaReport(n){
 const {zone,step,rank}=seaInfo(n),a=waters[zone]
 if(rank)return step===10?`<article class=chlog>${seas[rank]} · ${a[0]}已平定，龙骨点 +2。${n===360?'三重海域全部归航。':'新海域的风向已经改变。'}</article>`:''
 if(step!==5&&step!==10)return ''
 return `<article class="chlog author">${face(a[1])}<div><strong>${names[a[1]]}</strong><p>${a[step===5?4:5]}</p>${step===10?'<small>龙骨点 +2，可前往船坞改造远航船。</small>':''}</div></article>`
}
function seaView(){
 const o=S.ocean,n=nextSea()
 if(n>oceanTotal)return seaPage(0,`<div class=seaCover><small>360 / 360</small><h2>全境归航</h2></div><article>明天的第一班邮船已经出港。<p>你已完成全部三重海域。前往海图重读十二封来信，或继续破解灯阵。</p>${act('查看海图','海图')}${back('船坞','远航船坞')}${back('灯谜','星灯谜阵')}</article>`)
 const {zone,rank,step}=seaInfo(n),isle=waters[zone],r=o.route
 const top=`<div class="seaCover sc${zone%4}"><small>远航委托 · 十二海域　${o.at} / 360</small>
 <h2>${isle[0]}</h2><div>${seas[rank]}　·　第 ${zone+1} 海域　${step} / 10</div>
 <div class=tracks>${repeat(10,i=>`<b class="${i<step-1?'past':i===step-1?'here':''}">${i===9?'♛':i+1}</b>`)}</div></div>`
 if(o.offers.length)return seaPage(0,top+`<div class=lineTitle>拾获遗物 <small>三选一 · 本海域有效</small></div>
 ${o.offers.map(i=>`<button class=choice data-go=遗物${i}>${tile(i)}<div>${finds[i][0]}<small>${finds[i][1]}</small></div><b>装入 ›</b></button>`).join('')}<p>遗物可叠加，每十关靠岸后清空。中途离开会保留选择。</p>`)
 const fleet=seaFleet(n),gift=seaGift(n)
 seaPage(0,top+`${step===1?`<article class="chlog author">${face(isle[1])}<div><strong>${names[isle[1]]}</strong><p>${rank?['','暮潮逆流，所有敌人额外获得 14% 穿透。','蚀夜降临，所有敌人额外获得 14% 穿透和 10% 吸血。'][rank]:isle[3]}</p></div></article>`:''}
 <div class=lineTitle>${step===10?'领主封锁':'选择航线'}${back('航说','规则')}</div>
 <div class=routePick>${[0,1].map(k=>`<button data-go=择路${k} class="${r===k?'on':''}">${k?'险滩 · 月珠 +2':'顺流 · 稳步前行'}<small>${omens[forecast(n,k)]}</small></button>`).join('')}</div>
 <div class=foes>${fleet.map(u=>`<button data-go=兽览${u.img-16}>${seaSprite(u.img-16)}<small style="color:${tints[u.e]}">${u.name}</small></button>`).join('')}</div>
 <div class=row><small>建议战力 ${fmt(Math.round(seaLimit(n)*(r?1.09:1)))}</small><small>首胜　月珠 ×${gift.pearl}　${back('航奖','详情')}</small></div>
 ${power()<seaLimit(n)*(r?1.09:1)?'<div class=atSea>'+back('随船淬炼','随船淬炼 · 补足战力')+back('巡游宝箱','巡游补给')+'</div>':''}
 ${act('扬帆出战','征海')}${passageLink('sea')}
 <div class=seaTools>${back('远航阵','编队 '+S.team.length+'/5') }${back('星兽',o.pet<0?'携带星兽':mascots[o.pet][0])}${back('航藏','遗物 '+o.bag.length+'/5')}</div>
 <div class=seaTools>${back('旅伴','养成旅伴')}${back('船坞','船坞'+(hullFree()?' · '+hullFree()+' 点':''))}${back('星灯台','星灯台')}</div>`)
}
function seaHelp(){
 show('航行规则',`<p>12 片海域，每片 10 战。依次航行晴海、暮潮和蚀夜。每战恢复全员生命，败退不扣资源，首胜推进进度。</p><p>两条航线的守军和天气不同。险滩敌人攻防生命额外提高 9%，首胜多获 2 月珠。点击敌人可查看技能。</p><p>每片海域第 1、3、5、7、9 战后各选一件遗物，第 10 战击败领主后清空。本航程遗物直接作用于队战属性，未计入面板战力。</p><p>暮潮敌人额外穿透 14%，蚀夜再获得 10% 吸血。阵型、星器、星兽均可使用。灯阵与图鉴也能获取月珠。</p>${act('返回远航','远航')}`)
}
function seaMap(){
 const o=S.ocean
 seaPage(4,`<div class=seaCover><small>航海书信　·　第一重海域</small><h2>十二海域来信</h2><div>已收齐 ${Math.min(12,Math.floor(o.at/10))} / 12 封信</div></div>
 <p>依次穿越晴海、暮潮、蚀夜，每重 120 关。点岛名可回看已解锁的书信。</p>
 ${seas.map((name,i)=>`<div class=row>${name}<span>${Math.min(120,Math.max(0,o.at-120*i))} / 120</span></div><div class=meter><div style="width:${Math.min(100,Math.max(0,(o.at-120*i)/1.2))}%"></div></div>`).join('')}
 <div class=islands>${waters.map(([name,j],i)=>`<button data-go=岛信${i} ${i*10>o.at?'disabled':''}>${face(j)}<span>${name}<small>${o.at>=i*10+10?'已收齐':o.at>=i*10?'阅读来信':'尚未抵达'}</small></span></button>`).join('')}</div>`)
}
function seaMail(i){
 const a=waters[i],n=S.ocean.at-i*10
 if(n<0)return
 show(a[0],`<article class="chlog author">${face(a[1])}<strong>${names[a[1]]}</strong></article><p>${a[3]}</p><p>${n>=5?a[4]:'第 5 战后可读下一段'}</p>${n>=10?'<p>'+a[5]+'</p>':''}${act('返回海图','海图')}`)
}
function petHome(){
 const o=S.ocean,k=petTab,p=mascots[k],level=o.pets[k]
 const text=lv=>p[3]+lv*p[4]+'%'
 seaPage(1,`<div class=petHero>${seaSprite(k+12)}<div><small>${k===o.pet?'✦ 随队中':'可随时切换'}</small><h2>${p[0]}　Lv.${level}</h2><b>${p[1]}</b></div></div>
 <div class=petRow>${mascots.map(([name],i)=>`<button data-go=兽选${i} class="${k===i?'chosen':''}">${seaSprite(i+12)}${name}<small>${o.pet===i?'随队 · ':''}Lv.${o.pets[i]}</small></button>`).join('')}</div>
 <article><div class=lineTitle>${p[2]}</div><p>${p[4]===1?'基于每名队友的最大生命':'基于存活队员的平均攻击，直接造成伤害'}，当前倍率 <b>${text(level)}</b>。${k===3?'速度 +20，持续本回合。':''}</p>
 <div class=meter><div style="width:${level/12*100}%"></div></div>
 ${level<12?act('培养至 Lv.'+(level+1)+' · '+petCost(level)+' 月珠','兽养')+'<center class=boost>下级倍率 '+text(level+1)+'</center>':'<center>已满级</center>'}
 ${flex(back('兽带',o.pet===k?'取消随队':'设为随队')+back('远航','去远航'))}</article>
 <p>每场队战第 2、5、8、11、14 回合开始时，随队星兽会自动行动。战果归入首位存活旅伴，星镜单人试炼除外。四只星兽均可直接携带，远航、灯阵、图鉴可获得月珠。</p>`)
}
function monsterHome(){
 const o=S.ocean,i=monsterTab,[name,e,move,desc,hint]=species[i]
 seaPage(2,`<article class=monsterInfo><div class=relTitle>${seaSprite(i)}<div><strong>${name}　·　${houses[e]}</strong><small>${i>=8?'海域领主':'雾潮异兽'}　击退 ${o.kills[i]} 次</small></div></div><p><b>${move}</b>　${desc}。<br>${hint}</p>
 ${o.badge.includes(i)?'<center class=boost>已收录</center>':o.kills[i]?act('领取 6 月珠 · 15 星尘','录兽'):'<center>首次击退可领取收录奖励</center>'}</article>
 <div class=lineTitle>异兽志　${o.badge.length} / 12 ${back('远航','返回航线')}</div>
 <div class=monsterGrid>${species.map(([s],k)=>`<button data-go=兽览${k} class="${i===k?'chosen':''} ${o.kills[k]&&!o.badge.includes(k)?'dot':''}">${seaSprite(k)}${s}</button>`).join('')}</div>`)
}
let suggested=-1
function puzzleHome(){
 const o=S.ocean,k=o.puzzle,b=o.boards[k]||newBoard(k),size=boardSize(k),done=o.won.includes(k),dark=done?[]:darkCells(k,b.moves)
 seaPage(3,`<div class=lineTitle>星灯谜阵 · ${k+1} / 120 ${back('谜册','选关 '+o.won.length+'/120')}</div>
 <article class=boardBox><p>点一盏灯，翻转它和${k>=96?'斜角相邻':'上下左右相邻'}的灯。点亮所有星灯即可通关。</p>
 <div class=lampGrid style="--size:${size}">${repeat(size*size,i=>`<button data-go=翻灯${i} aria-label="灯 ${i+1} ${dark.includes(i)?'熄灭':'亮起'}" class="${dark.includes(i)?'':'lit'} ${i===suggested?'suggested':''}" ${done?'disabled':''}>${dark.includes(i)?'◇':'✦'}</button>`)}</div>
 ${done?'<center class=boost>✦ 已点亮 · 奖励已领取</center>'+act(o.won.length===120?'全部完成 · 回到远航':'下一道谜题',o.won.length===120?'远航':'下一谜'):`<div class=row>已走 ${b.count} 步 ${back('提示灯','提示一步') }${back('再排灯','重新开始')}</div>${drops({pearl:4,gold:8000,crystal:2})}`}
 </article><div class=shortcuts>${k?back('谜题'+(k-1),'上一关'):''}${back('星兽','培养星兽') }${k<119?back('谜题'+(k+1),'下一关'):''}</div>`)
}
function saveOcean(){savePort()}
function voyagerUI(n){
 const o=S.ocean
 if(n==='换画册'){changeArt();return album()}
 if(n==='换画'){changeArt();return displayPicture()}
 if(n==='灯塔画'){
  const cover=document.querySelector('#cover')
  cover.hidden=false
  cover.innerHTML=`<section role=dialog aria-label="特别篇 · 海岬巡灯员" class="illustration keeper"><img src="folio14.webp" alt="海岬巡灯员的全身立绘"><button class=artClose data-go=画廊 aria-label=返回>×</button><div><small>特别篇　/　海岬灯塔</small><h2>海岬巡灯员</h2>「雾里看不见岸的时候，听我的声音。」</div></section>`
  return
 }
 if(n==='赏图'||n==='画廊'||n==='收起字'||n==='上幅'||n==='下幅'||n==='画档'||n.startsWith('画卷')){
  if(n==='画廊'){
   if(document.querySelector('.forge'))albumTo='星潮'
   else if(document.querySelector('.library'))albumTo='名册'
   else if(document.querySelector('.box'))albumTo='旅人档案'
   return album()
  }
  if(n==='画档')return detail(showIds[imagePos],'画廊')
  if(n==='赏图'||n.startsWith('画卷')){
   if(document.querySelector('.invite'))albumTo='星潮'
   imagePos=n==='赏图'?heroIcon(current):+n.slice(2)
   pictureTo=n==='赏图'?'养成':'画廊';hideText=false
  }else if(n==='收起字')hideText=!hideText
  else imagePos=(imagePos+(n==='上幅'?showIds.length-1:1))%showIds.length
  return displayPicture()
 }
 if(!o)return false
 if(dockControls(n)!==false)return
 if(channels.includes(n)){
  if(n==='星兽'&&o.pet>=0)petTab=o.pet
  suggested=-1
  return [seaView,petHome,monsterHome,puzzleHome,seaMap][channels.indexOf(n)]()
 }
 if(n==='航说')return seaHelp()
 if(n==='航奖')return show('首胜补给',drops(seaGift(nextSea()))+act('返回航线','远航'))
 if(n==='航藏')return show('航行遗物',(o.bag.length?o.bag.map(i=>'<p>'+finds[i][0]+'　'+finds[i][1]+'</p>').join(''):'<p>通过第 1、3、5、7、9 战后可选择遗物。</p>')+act('返回航线','远航'))
 if(n==='征海')return launch('sea',nextSea())
 if(n.startsWith('择路')){o.route=+n[2];saveOcean();return seaView()}
 if(n.startsWith('遗物')){chooseFind(+n.slice(2));saveOcean();return seaView()}
 if(n.startsWith('岛信'))return seaMail(+n.slice(2))
 if(n.startsWith('兽选')){petTab=+n[2];return petHome()}
 if(n==='兽养'){
  if(!growPet(petTab))return msg('月珠不足，可在灯阵或远航中收集')
  saveOcean();chime();return petHome()
 }
 if(n==='兽带'){o.pet=o.pet===petTab?-1:petTab;saveOcean();return petHome()}
 if(n.startsWith('兽览')){monsterTab=+n.slice(2);return monsterHome()}
 if(n==='录兽'){if(awardBook(monsterTab)){draw();monsterHome();msg('月珠 +6，星尘 +15')}return}
 if(n==='谜册')return seaPage(3,`<div class=lineTitle>选关 · ${o.won.length} / 120 ${back('灯谜','返回灯阵')}</div><div class=puzzleList>${repeat(120,i=>`<button class="${o.won.includes(i)?'lit':''}" data-go=谜题${i}>${i+1}</button>`)}</div>`)
 if(n.startsWith('谜题')||n==='下一谜'){
  o.puzzle=n==='下一谜'?Array.from({length:120},(_,i)=>(i+1+o.puzzle)%120).find(i=>!o.won.includes(i))??0:+n.slice(2)
  suggested=-1;saveOcean();return puzzleHome()
 }
 if(n.startsWith('翻灯')||n==='提示灯'||n==='再排灯'){
  const k=o.puzzle
  suggested=-1
  if(n==='提示灯')suggested=(o.boards[k]||newBoard(k)).moves[0]
  else if(n==='再排灯')delete o.boards[k]
  else if(pressLamp(k,+n.slice(2))){draw();chime();puzzleHome();return msg('月珠 +4 · 金币 +8,000 · 潮晶 +2')}
  saveOcean();puzzleHome();document.querySelector('.voyagePage').classList.add('silentUpdate');return
 }
 return false
}

function shipyard(){
 const o=S.ocean
 seaPage(0,`<div class=seaCover><small>远航船　·　已改造 ${o.mounted.length} / 2</small><h2>远航船坞</h2><div>可用龙骨点　${hullFree()}</div></div>
 <p>每打通一片海域获得 2 点，每项可升至 12 级。装配两项后可自由更换，仅远航生效。首次强化时有空位会自动装配。</p>
 ${fittings.map(([name,label,key,v,desc],i)=>{
 let l=o.hull[i],on=o.mounted.includes(i)
 return `<article class="chlog module ${on?'installed':''}"><div class=relTitle>${gearIcon(i+4)}<div><strong>${name}　Lv.${l}</strong><small>${label} +${l*v}${i===2?'':'%'}　每级 +${v}${i===2?'':'%'}</small></div>${l?back('配船'+i,on?'卸下':'装配'):''}</div><p>${desc}</p>
 <button class=ghost data-go=造船${i} ${l===12||!hullFree()?'disabled':''}>${l===12?'已满级':hullFree()?'强化 · 1 点':'通过海域获取龙骨点'}</button></article>`
 }).join('')}${flex(back('远航','返回远航')+back('重造','免费重置'))}`)
}
function dockControls(n){
 const o=S.ocean
 if(n==='船坞')return shipyard()
 if(n==='重造')return show('重置船坞','<p>卸下全部组件并返还所有已用龙骨点。海域进度和战利品保留。</p>'+act('确认重置','归还龙骨')+back('船坞','取消'))
 if(n==='归还龙骨'){o.mounted=[];o.hull.fill(0);saveOcean();return shipyard()}
 if(/^(配船|造船)[0-5]$/.test(n)){
  let i=+n[2],top=document.querySelector('.page').scrollTop
  if(n.startsWith('配船')?!fitHull(i):!improveHull(i))return msg('请先卸下一件组件')
  saveOcean();shipyard();document.querySelector('.page').scrollTop=top;return
 }
 if(n==='随船淬炼'){
  const q=sailQuote()
  return show('随船淬炼',`<p>按本关建议战力和现有余额，最多淬炼至建议值附近。沿用锻火坊价格，每 800 金币永久增加 200 点全队淬炼战力。</p><p>持有 ${fmt(S.gold)} 金币<br>淬炼 ${q.count} 次 · 消耗 ${fmt(q.cost)} 金币<br>全队淬炼 +${fmt(q.count*200)}</p>${q.count?act('确认淬炼','确认随船'):act('领取金币','巡游宝箱')}${back('远航','返回远航')}`)
 }
 if(n==='确认随船'){
  const prev=power()
  if(!sailForge())return seaView()
  draw();seaView();return msg('队伍战力 +'+fmt(power()-prev))
 }
 return false
}
