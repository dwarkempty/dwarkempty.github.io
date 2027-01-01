// 灯火归航 · limited encounter, profile and harbor companion
// The summoning director owns all entrance sequences.
function chime(){if(!S.quietBell)harborSound.cue('bell')}
const bellStrip=()=>`<div class=bellstrip><span>专属灯券 <b>× ${S.bells}</b></span><button data-go=试映>登场预览 ▷</button></div>`
function bellTrait(own){
 return `<div class=belltrait><strong>✧ 零点守夜</strong><small>上阵后全队速度 +25，攻击增加各自基础攻击的 ${orb(XIA).rank>=4?38:30}%。本轮持有过护盾的队友获得 ${orb(XIA).rank>=5?28:20}% 属性增伤。</small><div class=bellopts>${back('重温','▷ 登场演出')}${own?back('陪伴',S.navXia?'换回原领航员':'让守钟人引路'):''}</div></div>`
}
function bellUI(n){
 if(n==='陪伴'&&S.heroes[XIA].own){
  S.navXia=!S.navXia;S.lookout=S.navXia?17:0;draw();msg(S.navXia?'守钟人来到了主城':'领航员已回到主城');return
 }
 if(n==='引路'&&S.navXia){
  return show('夏音璃——守钟人','<div class=guide>' + face(17) + '</div><p>'+(S.team.includes(XIA)?'起雾的时候，跟着钟声走。我会在岸边等你。':'今天也带我一起出海吧？钟上的缎带我系好啦。')+'</p>'+act('查看守钟人','档17')+act('调整编队','编队'))
 }
 return false
}
