const face=j=>newFace(j)
const glyph={
城:'........rgg....../........rr....b../...b....g.....g../...g...grg...bcb./..bcb.grwrg..bcb./.bbbbbgggggbbbbb./..wvw.wgggw.wvw../..wdw.wwvww.wdw../..wvw.wwdww.wvw../..ggggwvdvwgggg../..wwwvwwwwwvwww../..wdwwwgggwwwdw../..wvwvgdddg v wvw../..vvvvgdddg vvvv../.ggggggdd dgggggg.',
包:'......ggggg....../.....ghhhhgg...../.....g....hg...../...ggggggggggg.../..gyyywwyyyyyhg../..gyyyyyyyyyyhg../.ggygggggggggygg./.gygrrrrrrrrhgyg./.ghgrwwrrrhhhg hg./.ghgggggwggggghg./.ghrrrhgwghrrrhg./.ghrrrhggghrrrhg./.gghrrrrrrrrrhgg./..ggggggggggggg../...hhhhhhhhhhh...',
盾:'........w......../......ggwgg....../...gggyyyyyggg.../.gggybbbbbbbyggg./.gybbccwcbbbbbyg./.gybccgwgbbbbbyg./.gybcggwggbbbbyg./.gycggwwwggbbbyg./..gybbgwgbbbbyg../..gybbgwgbbbbyg../...gybbgbbbbyg.../....gybbbbbyg..../.....gybbbyg...../......gyyyg....../........g........',
卷:'.....ggggggggggg./....gywwwwwwwwyg./...gwyyyyyyyyggh./...gwwwwwwwwyg.../...gwvvvvvvwyg.../...gwwwwwwwwyg.../...gwvvvvwwyyg.../...gwwwwwrrryg.../...gwvvvrryrrg.../...gwwwyrryrrg.../.gggggggyrrryg.../gywwwwwyrgrgyg.../gyyyyyyyrgryhg.../.ghhhhhhhhhhg....',
箱:'..ggggggggggggg../.gyyyyyyyyyyyyyg./gyggrrrrrrrrrggyg/gygrrwwrrrrrrrgyg/ghgrrrrrrrrrrrghg/ggggggggggggggggg/hhhhhgyyy yghhhhhh/gyggggywyygggggyg/gygrrgyddygrrrgyg/ghgrrgyddygrrrghg/ghgrrhgggghrrrghg/ghgrrrrrrrrrrrghg/ggggggggggggggggg/.hhhhhhhhhhhhhhh.',
信:'..ggggggggggggg../.gwwwwwwwwwwwwwg./.gywwwwwwwwwwwyg./.gwywwwwwwwwwywg./.gwwyywwwwwyywwg./.gwwwwyrrrywwwwg./.gwwwwrrwrrwwwwg./.gwwwyrrrrrywwwg./.gwwywwrrrwwywwg./.gyywwwwwwwwwyyg./.gyyyyyyyyyyyyyg./..hhhhhhhhhhhhh..',
礼:'....rrr...rrr..../...rwrrr.rrwrr.../...rr..rrr..rr.../....rrrrrrrrr..../.ggggggrrrgggggg./.gywwwyr rrywwyyg./.gyyyyyrrryyyyyg./..hhhhhr rrhhhhh../..gyyyyrrryyyyg../..gyyyyrrryyyyg../..gyyyyrrryyyyg../..gyyyyrrryyyyg../..ghhhhrrrhhhhg../..ggggggggggggg..'
}
const harborGlyphs=Object.create(null)
function art(k,n=0){
 if(harborGlyphs[k])return harborGlyphs[k]
 if(k==='人')return face(n)
 if(!glyph[k])return icon(k,n)
 const lines=glyph[k].replaceAll(' ','').split('/'),C={g:'#ffb747',w:'#fff9de',r:'#ff5068',h:'#a24a3c',v:'#a899d8',b:'#4275df',c:'#61e7ff',y:'#ffe395',d:'#372453'}
 const paths=new Map([['#221530','']])
 lines.forEach((line,y)=>[...line].forEach((s,x)=>{
  if(!C[s])return
  paths.set('#221530',paths.get('#221530')+'M'+x+' '+y+'h3v3h-3Z')
  paths.set(C[s],(paths.get(C[s])||'')+'M'+(x+1)+' '+(y+1)+'h1v1h-1Z')
 }))
 const data=[...paths].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')
 return harborGlyphs[k]='<svg aria-hidden="true" class="glyph" viewBox="0 0 19 '+(lines.length+2)+'" shape-rendering="crispEdges">'+data+'</svg>'
}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function atmosphere(){
 // The residents and the waterfalls are already painted into town.webp.
 return '<div class=air aria-hidden=true>'+repeat(phoneMode?6:18,j=>`<b class=glint style="left:${(j*37+4)%98}%;top:${6+(j*19)%21}%;animation-delay:-${j*.64}s"></b>`)+'</div>'
}
const tales=['灯塔的光照不到的地方，就由我来领航吧。','练剑的时候，她喜欢跟海浪比快。','把薄荷种在船舷上，连风都带着清香。','她能听出每座海岛独有的风声。','从不卸甲的守卫，最怕小猫挠他的靴子。','她说月光也有重量，只是没人借她秤。','每射出一支箭，就有一盏星灯亮起。','最后一个离开甲板的人，总是他。']
let category=0
const back=(n,label)=>'<button class=ghost data-go="'+n+'">'+label+'</button>'
function page(title,body,returnTo='关',type=''){
 let c=document.querySelector('#cover');c.hidden=false
 c.innerHTML=`<section class="page ${type}" role=dialog aria-label="${title}"><div class=top><button data-go="${returnTo}" aria-label=返回>‹</button><strong>${title}</strong><button data-go=主城 aria-label=回到主城>⌂</button></div><div class=wallet>${icon('币')} ${S.gold.toLocaleString()}　 ${icon('晶')} ${S.gem}</div>${body}</section>`;paint()
}
function lineup(){
 return '<div class=party>'+repeat(5,i=>S.team[i]==null?'<span class=empty>+</span>':'<button data-go="队'+S.team[i]+'" aria-label="撤下'+names[S.team[i]]+'">'+face(S.team[i])+'</button>')+'</div>'
}
function extra(n){
 if(n=='引路')return show('夏音璃——领航员','<div class=guide>' + face(0) + '</div><p>'+ (S.stage>storyMax?'灯塔又亮起来了！要看看我们走过的路吗？':S.team.length<5?'队伍还有空位，带上其他旅伴再出发吧！':'队伍集结完毕，下一站是'+sectorTitle(S.stage)+'。')+'</p>'+act(S.stage>storyMax?'查看航图':S.team.length<5?'去编队':'继续出征',S.stage>storyMax?'主线航图':S.team.length<5?'编队':'出征'))
 return false
}
