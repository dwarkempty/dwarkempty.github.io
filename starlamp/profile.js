// Only the local profile fields live in the save. Party changes never modify the showcase.
const profileNews=[
 ['版本更新','1.0-Alpha','所有角色的技能组及星痕将由制作人亲自重置。相关开发工作暂停，等待制作人提供正式设计文档后再跟进。','',''],
 ['试更新','月下圣咏','守钟人新增时装。进入旅伴名册的「时装」查看横幅，结识守钟人后即可免费穿戴。','衣装','查看时装'],
 ['唤星','暮星港 · 钟楼与星轨','各卡池分别累计保底。十抽内至少获得一名 SSR 或 UR，八十抽内必得 UR。限定池获得常驻 UR 后，下一次 UR 必定为当期限定。','唤星塔','前往唤星塔'],
 ['说明','本地存档','个人名片仅保存在当前浏览器中。展示旅伴不改变编队、战斗属性或看板。切换设备、浏览器或文件路径时，进度可能无法共用。','','']
]
function playerCard(){
 const v=S.profile||{},owned=showIds.filter(j=>S.heroes[j]?.own),valid=j=>owned.includes(j)
 const featured=Array.isArray(v.display)?v.display:S.team
 return {name:v.name||'夏音璃',bio:v.bio||'',icon:valid(v.icon)?v.icon:owned[0],bg:valid(v.bg)?v.bg:owned[0],display:[...new Set(featured.filter(valid))].slice(0,3)}
}
const pEsc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const profileBtn=(n,s,cls='')=>`<button class="${cls}" data-go="名片${n}">${s}</button>`
let profileDraft,profileTab
function profilePage(){
 const x=playerCard(),j=x.bg,n=showIds.filter(k=>S.heroes[k].own).length
 const cover=document.querySelector('#cover')
 cover.hidden=false
 cover.innerHTML=`<section class=profilePage role=dialog aria-label="个人主页">
 <div class=profileArt style="${crewArt(j)}"></div>
 <div class=profileTop><button data-go=关 aria-label=返回>${uiIcon('back')}</button><strong>个人主页</strong>
 ${profileBtn('公告',uiIcon('scroll')+'公告','newsKey')}<button data-go=声音设置 aria-label=设置>${uiIcon('tune')}设置</button></div>
 <div class=profileSpace>${profileBtn('背景',uiIcon('art')+'更换背景','wallKey')}</div>
 <div class=profileBody>
 <div class=identity>${profileBtn('头像',face(x.icon),'playerIcon')}
 <div><div class=nickname>${pEsc(x.name)}</div><div class=badges><b>Lv. ${12+S.stage}</b><span>VIP ${vip()}</span></div></div>
 ${profileBtn('编辑','编辑资料','editKey')}</div>
 <div class=bio>${pEsc(x.bio)||'还没有填写签名'}</div>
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
 if(n==='旅人档案'){profilePage();return true}
 if(!n?.startsWith('名片'))return false
 const op=n.slice(2)
 if(['公告','头像','背景','编辑','展示'].includes(op))profileSheet(op)
 else if(op.startsWith('详情'))detail(+op.slice(2),'旅人档案')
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

