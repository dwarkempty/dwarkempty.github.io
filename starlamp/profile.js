// Only the local profile fields live in the save. Party changes never modify the showcase.
const profileNews=[
 ['修复更新','0.6.1-fix · 港湾通讯','聊天显示头像和称号；点击头像或昵称可原地查看对方只读领航员档案。','好友','打开好友'],
 ['新版本','0.6.1 · 灯火安宁','主城通讯台显示世界消息和未读提醒，展开即可发送世界消息与好友私聊。离线保留草稿，支持名片、屏蔽与举报。','好友','好友管理'],
 ['版本更新','0.6.0 · 星海相逢','登录并绑定云存档后，在主城打开好友，按 UID 添加领航员。世界消息保存 7 天，好友私聊保存 30 天。','好友','打开好友'],
 ['版本更新','0.5.9 · 星海归档','在领航员档案中注册或登录，绑定后可在多台设备间接续游戏和剧情。','账号与云存档','进入账号中心'],
 ['版本更新','0.5.8 · 神罚与绝技','三位限定旅伴与两席神明新增专属演出。攻略可预览受击与终结技，诸神残响可直接预览神罚。','诸神残响','预览神罚'],
 ['版本更新','0.5.7 · 星辉百技','21 位旅伴更新专属动作与技能演出。攻略中可以直接预览普攻、战技和终结技。','攻略','查看演示'],
 ['版本更新','0.5.6 · 星光交锋','四系战技、终结技和破盾反馈焕新。点头像进入设置，可选战斗特效档位并单独调整镜头和震屏。','声音设置','调整演出'],
 ['版本更新','0.5.5 · 领航手册','查看旅伴技能和配队方案，或让夏音璃带你游览暮星港。七日登录新增 30 张唤星券。','攻略','查看攻略'],
 ['版本更新','0.5.4 · 诸神残响','日冕难度下，无量大日凝聚日轮时追加群攻。万世终丧在终丧难度转幕时清除讣告，开棺易伤随丧钟次数提升。','诸神残响','查看挑战'],
 ['存档','存档管理','从头像进入存档管理，手动保存或下载备份。只接受正式版存档，导入前自动备份当前进度。','存档管理','管理存档'],
 ['新机制','0.5.1 · 九只朝圣之手','每幕出现三只手。攻破它们让神性下降，留下可抵御天火的日影。末幕击倒朝圣之手可延缓第一滴日光坠落。','诸神残响','挑战无量大日'],
 ['版本更新','0.5.0 · 日冕王座','三座卫阵各需不同的旅伴。击破卫阵后，可以带上祝福迎战无量大日与三名侍从。','诸神残响','进入挑战'],
 ['称号','晚安，太阳','在日冕难度击败无量大日，永久解锁金黑动态称号。允许使用卫阵祝福。','称号册','查看称号'],
 ['活动','港口补给','每日任务合计 60 星芒，每周任务合计 200 星芒。每天签到与七日登录均可领取星芒。','活动中心','领取奖励'],
 ['货币','星芒与星晶','日常获取的星芒可用于唤星。星晶为模拟内购资源，按 1:1 单向兑换星芒。','星芒兑换','打开兑换'],
 ['新挑战','0.4.8 · 诸神残响','第一位神明虚影「无量大日」已经降临。虚影拥有独立的抗性表，关闭常规属性克制。选择难度，在 15 轮内击败它。','诸神残响','挑战无量大日'],
 ['主城','入口调整','调整星灯宝库、夜巡群岛和两侧入口间距，避免按钮重叠。','',''],
 ['活动','0.4.7 · 暮星港新航线','前往活动中心签到、领取七日登录礼和任务奖励。信箱支持一键领取附件。点击头像里的设置调整音乐。','活动中心','前往活动中心'],
 ['副本','补给航道','金币、进阶石、四系星砂和潮晶副本开放。每日 3 次，失败不扣次数。怪物图鉴新增港湾和远航记录。','资源副本','前往资源副本'],

 ['画面优化','0.4.6 · 高清立绘与手机体验','修复守钟人初始立绘的手部细节。立绘预览只保留高清画面，优化旅伴头像、画廊和唤星演出。公告每个版本仅自动弹出一次，也可从主城「港口公告」查看。','旅伴','查看旅伴'],
 ['新时装','0.4.6 · 天使休假日','希罗·玛利亚换上粉色棒球外套，带你去海边度假。可免费试穿、横屏欣赏。结识希罗后可穿戴，时装不改变属性。','衣装34','试穿新时装'],
 ['唤星塔','四个卡池启用完整名称','群星同行为常驻池。灯火归航、星环织梦、黑日临界分别对应守钟人、希罗和阿特亚。保底、概率和限定锁定进度不变。','唤星塔','前往唤星塔'],
 ['版本更新','0.4.5 · 星器共鸣','21 位旅伴技能、星器和星轨更新。同系互换后可使用通用效果，原主额外激活专属效果。点选战斗单位查看实时属性与状态，点击或悬停虚线词条查看说明。','旅伴','查看旅伴'],
 ['招募调整','旅伴统一通过唤星获得','云集市和星潮来信关闭，已有旅伴与道具保留。背包中的潮印可按 1:1 兑换星尘。新存档首次启航赠送常驻十连。','唤星塔','前往唤星塔'],
 ['补给调整','唤星券获取','七日登录合计 30 张。主线首领关和星穹塔每十层首通各得 2 张，每日巡航悬赏第 3 战得 1 张。巡游、快速作战、扫荡及补给箱不再产券。星灯宝库、累充和终身卡券量不变。','背包','查看背包'],
 ['时装','月下圣咏','守钟人新增时装。进入旅伴名册的「时装」查看横幅，结识守钟人后即可免费穿戴。','衣装','查看时装'],
 ['唤星','暮星港 · 钟楼与星轨','各池分别累计保底。UR 基础概率 2%，第 65 抽起每抽增加 3 个百分点，第 65 抽为 5%，获得 UR 后重置。十抽内至少获得一名 SSR 或 UR，八十抽内必得 UR。限定池获得常驻 UR 后，下一次 UR 必定为当期限定。','唤星塔','前往唤星塔'],
 ['说明','本地存档','进入好友系统后，其他领航员可查看你的云端昵称、头像、等级和 UID。展示旅伴不改变编队、战斗属性或看板。切换设备、浏览器或文件路径时，进度可能无法共用。','','']
]
function playerCard(){
 const v=S.profile||{},owned=showIds.filter(j=>S.heroes[j]?.own),valid=j=>owned.includes(j)
 const featured=Array.isArray(v.display)?v.display:S.team
 return {name:v.name||'领航员',bio:v.bio||'',icon:valid(v.icon)?v.icon:owned[0],bg:valid(v.bg)?v.bg:owned[0],display:[...new Set(featured.filter(valid))].slice(0,3)}
}
const pEsc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const profileBtn=(n,s,cls='')=>`<button class="${cls}" data-go="名片${n}">${s}</button>`
let profileDraft,profileTab
function profilePage(){
 const x=playerCard(),j=x.bg,n=showIds.filter(k=>S.heroes[k].own).length
 const cover=document.querySelector('#cover')
 cover.hidden=false
 cover.innerHTML=`<section class=profilePage role=dialog aria-label="领航员档案">
 <div class=profileArt style="${crewArt(j)}"></div>
 <div class=profileTop><button data-go=关 aria-label=返回>${uiIcon('back')}</button><strong>领航员档案</strong>
 ${profileBtn('公告',uiIcon('scroll')+'公告','newsKey')}<button data-go=声音设置 aria-label=设置>${uiIcon('tune')}设置</button></div>
 <div class=profileSpace><button class="wallKey archiveKey" data-go="存档管理">存档管理</button>${cloud59.link(true)}${profileBtn('背景',uiIcon('art')+'更换背景','wallKey')}</div>
 <div class=profileBody>
 <div class=identity>${profileBtn('头像',face(x.icon),'playerIcon')}
 <div><div class=nickname>${pEsc(x.name)}</div><div class=badges><b>Lv. ${12+S.stage}</b><span>VIP ${vip()}</span></div></div>
 ${profileBtn('编辑','编辑资料','editKey')}</div>
 <button class="honourLink" data-go="称号册"><span>称号</span>${honours.equipped()?honours.badge():'选择称号'}<span>›</span></button><div class=bio>${pEsc(x.bio)||'还没有填写签名'}</div>
 <div class=journey>${[['主线航程',S.stage>storyMax?'通关':sectorCode(S.stage)],['结识旅伴',n+' / '+showIds.length],['星穹塔',S.port.floor+' 层']].map(([s,v])=>`<div><strong>${v}</strong><small>${s}</small></div>`).join('')}</div>
 <div class=displayHead><b>✦　旅伴展示</b>${profileBtn('展示','调整展示　›')}</div>
 <div class=displayCards>${[0,1,2].map(i=>{
  const k=x.display[i]
  return k==null?profileBtn('展示','＋','emptyShow'):profileBtn('详情'+k,`${face(k)}${tagQ(k)}<strong>${shortHero(k)}</strong><small>Lv. ${S.heroes[k].level}</small>`,'shownCard '+band(k))
 }).join('')}</div>
 </div></section>`
}
function profileSheet(t){
 profileTab=t
 profileDraft=playerCard()
 const layer=layerOpen('profileLayer',t,`<div class="uiSheet personSheet"><div class=uiTitle><strong>${t==='编辑'?'编辑资料':t==='公告'?'港口公告':'更换'+t}</strong>${uiKey('dismiss','关闭','close')}</div><div class=personList></div>
 ${t==='公告'?'':`<div class=hostFoot>${uiCmd('dismiss','取消','quietBtn')}${profileBtn('保存','保存','lightBtn')}</div>`}</div>`)
 const list=layer.querySelector('.personList')
 if(t==='公告'){
  list.innerHTML=profileNews.map(([cat,title,body,dest,action])=>`<article><small>${cat}</small><strong>${title}</strong><p>${body}</p>${dest?profileBtn('跳转'+dest,action+' ›'):''}</article>`).join('')
 }else if(t==='编辑'){
  list.innerHTML=`<label>昵称<input name=playerName maxlength=12 placeholder="1 至 12 个字符" value="${pEsc(profileDraft.name)}"></label><label>个人签名<textarea name=playerBio maxlength=48 rows=3 placeholder="写下你的航海寄语">${pEsc(profileDraft.bio)}</textarea></label><div class=personHint role=status>昵称最多 12 字，签名最多 48 字。</div>`
 }else{
  list.innerHTML=`<div class=personHint role=status></div><div class=personPick>${showIds.filter(k=>S.heroes[k]?.own).map(k=>profileBtn('选'+k,face(k)+'<span>'+shortHero(k)+'</span><b></b>')).join('')}</div>`
  profileSelections()
 }
}
function profileSelections(){
 let a=profileTab==='展示'?profileDraft.display:[profileDraft[profileTab==='头像'?'icon':'bg']]
 const root=game.querySelector('.personSheet')
 root.querySelector('.personHint').textContent=profileTab==='展示'?'已选 '+a.length+' / 3　·　按选择顺序展示，再点取消':'从已结识旅伴中选择'
 root.querySelectorAll('.personPick button').forEach(b=>{
  const i=a.indexOf(+b.dataset.go.slice(3))
  b.setAttribute('aria-pressed',i>=0)
  b.querySelector('b').textContent=i<0?'':profileTab==='展示'?i+1:'✓'
 })
}
function profileRoute(n){
 if(n==='领航员档案'){profilePage();return true}
 if(!n?.startsWith('名片'))return false
 const op=n.slice(2)
 if(['公告','头像','背景','编辑','展示'].includes(op))profileSheet(op)
 else if(op.startsWith('详情'))detail(+op.slice(2),'领航员档案')
 else if(op.startsWith('跳转')){finishLayer();go(op.slice(2))}
 else if(op.startsWith('选')){
  const k=+op.slice(1)
  if(!S.heroes[k]?.own)return true
  if(profileTab==='展示'){
   const arr=profileDraft.display
   if(arr.includes(k))arr.splice(arr.indexOf(k),1)
   else if(arr.length<3)arr.push(k)
   else{game.querySelector('.personHint').textContent='已选满，请先取消一位旅伴。';return true}
  }else profileDraft[profileTab==='头像'?'icon':'bg']=k
  profileSelections()
 }else if(op==='保存'&&profileDraft){
  if(profileTab==='编辑'){
   profileDraft.name=game.querySelector('[name=playerName]').value.trim()
   if(!profileDraft.name){game.querySelector('.personHint').textContent='昵称不能为空';return true}
   profileDraft.bio=game.querySelector('[name=playerBio]').value.trim()
  }
  S.profile=profileDraft;finishLayer();draw();profilePage();msg('名片已保存')
 }
 return true
}
uiPaths.scroll='M4 4h14v16H4z M7 8h8 M7 12h8 M7 16h5 M18 8h3v11q0 1-2 1'

