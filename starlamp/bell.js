// 晚钟归航 · limited encounter, profile and harbor companion
let bellBack='池2',bellPart=0
const bellText=[
 ['暮星港 · 北钟楼','港口的灯一盏盏熄灭。钟楼下，只有一扇窗还亮着。'],
 ['夏音璃——守钟人','「你迟到了。」她把掌心的光递过来，嘴角却悄悄扬了起来。'],
 ['夏音璃——守钟人','「我把最后一盏灯留在了这里。你看，果然等到你了。」']
]
function chime(){if(!S.quietBell)harborSound.cue('bell')}
const bellStrip=()=>`<div class=bellstrip><span>专属钟券 <b>× ${S.bells}</b></span><button data-go=试映>登场预览 ▷</button></div>`
function bellTrait(own){
 let buff=5+tier(S.heroes[XIA].stars)*2
 return `<div class=belltrait><strong>✧ 晚钟共鸣</strong>　上阵时全队战力 +${buff}%<small>每跨一阶再加 2 个百分点。守钟人是夏音璃的 SP 形态。与 UR 领航员同行时额外 +3%。</small><div class=bellopts>${back('重温','▷ 登场演出')}${own?back('陪伴',S.navXia?'换回原领航员':'让守钟人引路'):''}</div></div>`
}
function bellScene(){
 let c=document.querySelector('#cover')
 let [name,line]=bellText[bellPart]
 c.hidden=false
 c.innerHTML=`<section role=dialog aria-label="晚钟归航" class="bellScene step${bellPart}">
 ${poster(XIA)}
 <div class=glowbell></div>
 <div class=dial aria-hidden=true>${repeat(12,j=>'<span style="--turn:'+30*j+'deg">✦</span>')}</div>
 <div class=motes aria-hidden=true>${repeat(28,j=>'<b style="left:'+((j*49)%97)+'%;top:'+(20+j*23%76)+'%;animation-delay:-'+j*.29+'s">✧</b>')}</div>
 <div class=sceneTop><button data-go=铃声>${S.quietBell?'开启钟声':'关闭钟声'}</button><button data-go=略过>跳过 〉</button></div>
 <div class=lines><div>${bellPart===2?tagQ(XIA)+' 晚钟归航 · ':''}${name}</div>
 ${bellPart===2?stars(5):''}<p>${line}</p>
 <button class=sceneNext data-go=敲钟>${bellPart===0?'敲响晚钟':bellPart===1?'接过星灯':bellBack==='续灯'?'继续揭晓':bellBack==='结果'?'查看唤星结果':bellBack==='养成'?'返回旅伴档案':'返回唤星塔'}　✦</button></div></section>`
}
function meetBell(back){
 bellBack=back;bellPart=0;bellScene()
}
function bellUI(n){
 if(n==='试映'||n==='重温')return meetBell(n==='试映'?'池2':'养成')
 if(n==='铃声'){
  S.quietBell=!S.quietBell;localStorage.setItem(key,JSON.stringify(S))
  document.querySelector('.sceneTop button').textContent=S.quietBell?'开启钟声':'关闭钟声'
  if(!S.quietBell)chime()
  return
 }
 if(n==='略过')return go(bellBack)
 if(n==='敲钟'){
  if(bellPart===2)return go(bellBack)
  if(!bellPart)chime()
  bellPart++;return bellScene()
 }
 if(n==='陪伴'&&S.heroes[XIA].own){
  S.navXia=!S.navXia;draw();msg(S.navXia?'守钟人来到了主城':'领航员已回到主城');return
 }
 if(n==='引路'&&S.navXia){
  return show('夏音璃——守钟人','<div class=guide><img src="bell-guide.webp" alt="夏音璃"></div><p>'+(S.team.includes(XIA)?S.team.includes(0)?'听到了吗？两声钟响。无论哪个时候的我，都在等你回来。':'雾太大时就听钟声。我会一直敲到你找到回家的路。':'今天也带我一起出海吧？港口的钟，就让风替我敲。')+'</p>'+act('查看守钟人','档17')+act('调整编队','编队'))
 }
 return false
}
