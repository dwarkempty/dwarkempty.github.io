// Manual snapshots are independent from the running save. Restores reload the
// normal startup path, including the visual novel reader.
const archives=(()=>{
 const historyKey=()=>cloud59.storyKey
 const slotKey=i=>key+'.archive.'+i
 const title=i=>i==='undo'?'读取前备份':i==='upgrade061'?'升级前备份（0.6.1）':'手动存档 '+i
 const validSlot=i=>['1','2','3','undo','upgrade061'].includes(i)
 // Keep the existing wire schema version for compatibility with deployed sync RPC and older clients.
 const snapshot=()=>({game:'starlamp',edition:'public',format:1,version:'0.6.0',saved:Date.now(),data:JSON.parse(JSON.stringify(S)),story:JSON.parse(localStorage.getItem(historyKey())||'null')})
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
 const read=i=>JSON.parse(localStorage.getItem(slotKey(i))||'null')
 const cmd=(name,label,cls='')=>'<button data-go="存档:'+name+'" class="'+cls+'">'+label+'</button>'
 const check=v=>{if(!v)throw Error('invalid')}
 function verify(a,owner=cloud59.owner){
  check(a?.game==='starlamp'&&a.edition==='public'&&a.format===1&&['0.5.2','0.5.3','0.5.4','0.5.5','0.5.6','0.5.7','0.5.8','0.5.9','0.6.0','0.6.1'].includes(a.version)&&Number.isSafeInteger(a.saved)&&a.saved>0&&a.saved<=8640000000000000)
  if(a.edition==='public'&&(a.data?.trial53||Object.hasOwn(a.data||{},'tester59')&&a.data.tester59!==owner))throw Error('trial')
  const o=a.data,arr=Array.isArray,num=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi
  function inspect(x,d){
   check(d<24)
   if(typeof x==='string'){check(x.length<=300);return}
   if(!x||typeof x!=='object')return
   for(const [k,v] of Object.entries(x)){
    check(k!=='__proto__'&&k!=='constructor'&&k!=='prototype'&&k.length<100)
    if(typeof v==='string'&&!['name','bio'].includes(k))check(!/[<>"`]/.test(v))
    inspect(v,d+1)
   }
  }
  inspect(a,0)
  check(o&&arr(o.heroes)&&arr(o.team)&&o.team.length>0&&o.team.length<=5&&new Set(o.team).size===o.team.length)
  check(o.team.every(j=>crewIds.includes(j)&&o.heroes[j]?.own))
  check(num(o.stage,1,storyMax+1)&&num(o.form,0,2)&&[1,2,4].includes(o.pace)&&o.harbor21&&o.orbitVersion)
  for(const k of ['sand','luck','pity','guaranteed'])check(arr(o[k])&&o[k].length===4)
  check(o.pity.every(x=>num(x,0,79))&&o.luck.every(x=>num(x,0,9)))
  for(const k of ['port','night','ocean','beacon','portEvents'])check(o[k]&&typeof o[k]==='object'&&!arr(o[k]))
  check(arr(o.port.bought)&&arr(o.ocean.pets)&&arr(o.ocean.hull)&&arr(o.night.seen)&&arr(o.beacon.lights))
  check(['login','mailIds','read','taken'].every(k=>arr(o.portEvents[k]))&&arr(o.portEvents.day?.claimed)&&arr(o.portEvents.week?.claimed))
  check(o.portEvents.mailIds.every(x=>typeof x==='string')&&!Object.hasOwn(o,'review49'))
  for(const k of ['gold','gem','glow','tickets','bells','stone','shards','total'])check(num(o[k],0,Number.MAX_SAFE_INTEGER))
  check(o.sand.every(v=>num(v,0,Number.MAX_SAFE_INTEGER))&&o.guaranteed.every(v=>typeof v==='boolean'))
  check(o.team.every(j=>o.heroes[j].own===true))
  check(poolOrder.includes(o.banner)&&num(o.ocean.at,0,360)&&num(o.port.floor,0,200)&&num(o.night.at,0,96))
  check(o.beacon.lights.length===3&&o.ocean.pets.length===4&&o.night.seen.length===32)
  if(o.fleetBook)check(Object.values(o.fleetBook).every(v=>!v||arr(v.team)&&v.team.every(j=>crewIds.includes(j)&&o.heroes[j].own)))
  for(const j of crewIds){
   const h=o.heroes[j],r=h?.orbit
   check(typeof h?.own==='boolean'&&num(h.level,1,100)&&r&&num(r.rank,0,6)&&num(r.gate,0,4)&&crewIds.includes(r.owner))
   check(r.skills?.every(v=>num(v,1,12))&&num(r.weapon?.lv,1,100)&&num(r.weapon.refine,1,5)&&arr(r.skills)&&r.skills.length===4&&arr(r.marks)&&r.marks.length===5)
   for(const m of r.marks)if(m)check(num(m.set,0,3)&&num(m.lv,0,25)&&num(m.main,0,14)&&arr(m.sub)&&m.sub.every(v=>arr(v)&&num(v[0],0,11)&&num(v[1],1,8)))
  }
  if(o.profile)check(['name','bio'].every(k=>o.profile[k]==null||typeof o.profile[k]==='string'))
  if(o.portEvents.login55!=null)check(arr(o.portEvents.login55)&&o.portEvents.login55.every(i=>num(i,0,6)&&o.portEvents.login.includes(i)))
  if(o.echo53){
   const d=o.echo53
   check(d.scores&&d.squads&&d.wins&&typeof d.bless==='boolean')
   for(const ids of [...Object.values(d.squads),...Object.values(d.wins).map(v=>v.team)])check(arr(ids)&&ids.length<=5&&ids.every(j=>crewIds.includes(j)&&o.heroes[j].own))
  }
  if(o.echo50)check(o.echo50.scores&&o.echo50.squads&&o.echo50.wins&&Object.values(o.echo50.wins).every(v=>arr(v.team)&&v.team.every(j=>crewIds.includes(j))))
  if(a.story!=null)check(a.story.version===2&&arr(a.story.books))
  return a
 }
 function captureUpgrade(raw){
  if(!raw||localStorage.getItem(slotKey('upgrade061'))!==null)return false
  try{
   const data=JSON.parse(raw),story=JSON.parse(localStorage.getItem(historyKey())||'null')
   if(!data||data.noticeRead==='0.6.1')return false
   const a={game:'starlamp',edition:'public',format:1,version:'0.6.0',saved:Date.now(),data,story}
   verify(a);put(slotKey('upgrade061'),a);return true
  }catch{return false}
 }
 function summary(a){
  const s=a.data
  return '<div class=saveSummary><b>'+pEsc(s.profile?.name||'领航员')+' · 主线 '+(s.stage>storyMax?'已通关':sectorCode(s.stage))+'</b><small>'+new Date(a.saved).toLocaleString('zh-CN',{hour12:false})+'　·　唤星 '+fmt(s.total)+' 次</small><div>'+s.team.map(j=>face(j)).join('')+'</div></div>'
 }
 function menu(){
  let cards=''
  for(const i of ['1','2','3','undo','upgrade061']){
   let a,broken=false
   try{a=read(i);if(a)verify(a)}catch{broken=true}
   if(['undo','upgrade061'].includes(i)&&!a&&!broken)continue
   cards+='<section class=sSlot><div class=sHead><b>'+title(i)+'</b>'+(['undo','upgrade061'].includes(i)?'':cmd('写:'+i,a||broken?'覆盖保存':'保存到此处','saveGold'))+'</div>'+
    (broken?'<p>该存档无法读取。</p>':a?summary(a):'<p>空存档</p>')+
    (broken||a?'<div class=sBtns>'+(!broken?cmd('读:'+i,'读取')+cmd('导:'+i,'导出'):'')+(i==='upgrade061'?'':cmd('删:'+i,'删除','danger'))+'</div>':'')+'</section>'
  }
  render('存档管理',cloud59.link()+'<div class=saveIntro><b>当前进度 · 自动保存</b><small>手动保存包含养成、队伍、称号、任务和剧情进度。更换浏览器或设备前，请导出文件。</small><div class=sBtns>'+cmd('导:current','导出当前进度','saveGold')+cmd('入','导入文件')+'</div></div>'+cards+'<div class=sFoot>'+cmd('清','删除当前进度','danger')+'<small>仅清除当前自动存档与剧情。手动存档、已下载的文件和声音设置会保留。</small></div>','领航员档案','savePage')
 }
 function ask(text,detail,ok,apply){
  const d=document.createElement('dialog')
  d.className='moneyDialog saveConfirm'
  d.innerHTML='<h3>'+text+'</h3>'+detail+'<div class=sBtns><button>取消</button><button class=confirmSave>'+ok+'</button></div>'
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()}
  d.querySelector('button').onclick=()=>d.close()
  d.querySelector('.confirmSave').onclick=()=>{d.close();try{apply()}catch{msg('操作未完成，请检查存档或本机存储空间')}}
  d.showModal()
 }
 function exportFile(a){
  verify(a)
  const url=URL.createObjectURL(new Blob([JSON.stringify(a)],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url;link.download='星灯纪行-0.6.1-'+new Date(a.saved).toISOString().replace(/[:.]/g,'-')+'.json'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function restore(a){
  verify(a)
  ask('读取此存档？',summary(a)+'<p>当前进度将存入「读取前备份」，替换上一次备份。读取后自动回到主城。</p>','确认读取',()=>{
   cloud59.suspend();const old=snapshot()
   put(slotKey('undo'),old)
   try{
    if(a.story)put(historyKey(),a.story);else localStorage.removeItem(historyKey())
    put(key,a.data)
   }catch(e){
    if(old.story)put(historyKey(),old.story);else localStorage.removeItem(historyKey())
    throw e
   }
   location.reload()
  })
 }
 function pick(){
  const input=document.createElement('input')
  input.type='file';input.accept='.json,application/json'
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return
   try{check(file.size<=1500000);const a=JSON.parse(await file.text());restore(a)}
   catch{msg('导入失败，请选择 0.5.2 至 0.6.1 正式版存档')}
  }
  input.click()
 }
 function route(n){
  if(n==='存档管理'){menu();return true}
  if(!n?.startsWith('存档:'))return false
  const [,op,i]=n.split(':')
  try{
   if(op==='入')pick()
   if(op==='清')ask('删除当前进度？','<p>当前养成、称号、任务和剧情进度会清空，随后从启航十连重新开始。请先保存或导出需要保留的进度。</p>','确认删除',()=>{
    const old=verify(snapshot());put(slotKey('undo'),old);cloud59.suspend();localStorage.setItem(key,'null');try{localStorage.removeItem(historyKey())}catch(e){put(key,old.data);throw e}location.reload()
   })
   if(op==='导'&&(validSlot(i)||i==='current'))exportFile(i==='current'?snapshot():read(i))
   if(validSlot(i)){
    if(op==='写'&&['1','2','3'].includes(i)){
     const write=()=>{const a=verify(snapshot());put(slotKey(i),a);menu();msg('已保存至 '+title(i))}
     if(localStorage.getItem(slotKey(i)))ask('覆盖'+title(i)+'？','<p>将用当前进度替换该存档。</p>','确认覆盖',write)
     else write()
    }
    if(op==='读')restore(read(i))
    if(op==='删'&&i!=='upgrade061')ask('删除'+title(i)+'？','<p>此操作无法撤销，当前游戏进度不变。</p>','确认删除',()=>{localStorage.removeItem(slotKey(i));menu();msg('已删除所选存档')})
   }
  }catch{msg('操作失败，请检查存档和存储空间')}
  return true
 }
 return {route,snapshot,summary,verify,ask,exportFile,captureUpgrade}
})()

