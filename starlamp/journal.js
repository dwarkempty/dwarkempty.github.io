// 近岸航图仅供挑战，故事在独立剧情页阅读。
const chapters=[
 [
  "麦穗镇外",
  "从镇东沿山路向旧船谷走，经过麦田和磨坊。"
 ],
 [
  "白石桥畔",
  "石桥跨过支流。桥东有岗亭，桥西的小道通往修闸小屋。"
 ],
 [
  "暮星港近岸",
  "顺着旧渠一路往西，穿过内湾，便能看见防波堤上的灯火。"
 ]
]
const ledger=[
 [
  "麦穗镇东"
 ],
 [
  "麦田小径"
 ],
 [
  "旧船谷口"
 ],
 [
  "山湾草坡"
 ],
 [
  "风车磨坊"
 ],
 [
  "磨坊下游"
 ],
 [
  "河谷岔路"
 ],
 [
  "桥东岗亭"
 ],
 [
  "白石桥面"
 ],
 [
  "河滩浅水"
 ],
 [
  "旧渠闸口"
 ],
 [
  "修闸小屋"
 ],
 [
  "驿车大道"
 ],
 [
  "港区水道"
 ],
 [
  "白石堤岸"
 ],
 [
  "旧船坞"
 ],
 [
  "内湾浅滩"
 ],
 [
  "港外礁群"
 ]
]
const atlas=[
 [
  "麦穗镇的半张地图",
  "麦穗镇以麦市和流动戏班闻名。从集市一路向西，可以走到海边。向东步行约半小时，就到了旧船谷。"
 ],
 [
  "暮星港",
  "大陆西岸的内湾里有一座朝西开的港口。屋瓦是暖色的，堤岸用白石砌成。沿岸往北是雪山，往南走，天气便慢慢暖和起来。"
 ],
 [
  "水闸间的传声孔",
  "西岸的旧渠沿河谷通往内湾。各处水闸之间隔得远，守闸人就用渠边的传声孔联络。"
 ],
 [
  "魔力与四系",
  "魔力是自然的一部分。战斗中，星辉克炎阳，炎阳克森风，森风克霜月，霜月克星辉。"
 ],
 [
  "魔物的七个种属",
  "风狼属于自然种，焰灵属于元素种。还有植生种、亡灵种、构装种、幻想种和神话种。遇到异变的个体，仍按原种记录，另记异变的部位与行为。"
 ],
 [
  "委托的危险等级",
  "从 F、E、D、C、B、A 到 S、SS、SSS，危险逐级上升。同行人数、周围环境和受困者都会影响委托的评级。危险等级与战斗数值、旅伴品质分开计算。"
 ],
 [
  "路上的旅伴",
  "夏音璃是和你一起出发的妹妹。「领航员」与「守夜人」记录她在不同阶段的模样。编队可以同时选用这两种形态。"
 ]
]
const mates=[
 "同行的妹妹。她把半张地图铺在膝上，已经在算路上能吃几顿带肉的饭了。",
 "船坞出身的剑士。学会挥剑之前，她先学会了怎么在木船上灭火。",
 "船医。她在船舷种薄荷，做成糖片，留给晕船的客人。",
 "游侠。她闭眼听风，也能分辨风是从麦地里来，还是从石桥底下吹上来的。",
 "白石桥的守卫。盾牌够大，能挡住扑来的风。口袋里还装着提神的硬糖。",
 "幻术师。她说月光也有重量，只是没人借她秤。",
 "巡灯弓手。她记得每一盏熄灭的灯，也记得最后一次替它添油的人。",
 "书库骑士。最后一个离开甲板的人，总是他。",
 "金发精灵伊莉丝把一小段黄昏藏在弓臂的蓝宝石里。她回眸时，弓上的白羽会先抖一下。",
 "银发红眸的守夜人。她把金色雪花绣在红裙上，每绣完一朵，就有一艘船循着铜钟声回港。"
]
const chapterOf=n=>Math.min(2,Math.floor((n-1)/6))
const stageCode=n=>(chapterOf(n)+1)+' - '+((n-1)%6+1)
const storyLoot=n=>n>18?coastLoot(n):n%6?{gold:1200*n,stone:3,shards:6}:{gold:5000*n,stone:20,shards:48,tickets:10}
function chronicle(tab=0){
 let body=`<div class=logcover><small>暮星港　·　战斗</small><h2>近岸航图</h2><b>已归航　${Math.min(S.stage-1,18)} / 18</b></div>
 <div class=tabs>${['航程','世界设定','旅伴手记'].map((s,i)=>`<button class="${i===tab?'selected':''}" data-go=卷${i}>${s}</button>`).join('')}</div>`
 if(tab===0)body+=act('主线剧情　·　海风吹来的地方','剧情')+act('外海航图　·　240 关','主线航图')+chapters.map(([name,summary],i)=>`<article class=chlog><strong>第${'一二三'[i]}区　${name}</strong><p>${summary}</p>
 ${ledger.slice(i*6,i*6+6).map(([site],k)=>{
 let n=i*6+k+1;return `<button ${n>S.stage?'disabled':''} data-go=航${n}><span>${stageCode(n)}　${site}</span><b>${n<S.stage?'重战 ›':n===S.stage?'出征 ›':'未抵达'}</b></button>`
 }).join('')}</article>`).join('')
 if(tab===1)body+=atlas.map(([title,t])=>`<article class=chlog><strong>✦　${title}</strong><p>${t}</p></article>`).join('')
 if(tab===2)body+=mates.map((t,i)=>`<article class="chlog author">${face(i>=9?i+8:i)}<div><strong>${names[i>=9?i+8:i]}</strong><p>${t}</p></div></article>`).join('')
 render('近岸航图',body,'关','journal')
}
function chapterScene(n){
 if(n>18)return coastPreview(n)
 if(n<1||n>ledger.length||n>S.stage)return
 let [site]=ledger[n-1],done=n<S.stage
 let squad=enemyFleet('story',n)
 render(stageCode(n)+'　'+site,`<div class="logcover light${chapterOf(n)}"><small>第${'一二三'[chapterOf(n)]}区 · ${chapters[chapterOf(n)][0]}</small><h2>${site}</h2><b>${n%6?'航路遭遇':'首领战'} · ${squad.length} 名敌人</b></div>
 <div class=lineTitle>敌方阵容　<small>建议战力 ${fmt(threat('story',n))}</small></div>
 ${foeStrip('story',squad,n)}
 <div class=lineTitle>我方 · ${forms[S.form].name}　${fmt(power())}${back('编队','调整编队')}</div>
 <div class=friends>${S.team.map(j=>face(j)).join('')}</div>
 ${act(done?'重演战斗 · 无奖励':'开始挑战','征'+n)}
 ${done?'':passageLink('story')}
 ${done?'':'<center class=fine>首胜 · '+desc(storyLoot(n))+'</center>'}
 ${back('主线航图','外海航图　›')}${flex(back('纪事','近岸航图')+back('战法'+n,'战斗规则'))}`,'纪事','journal')
}
