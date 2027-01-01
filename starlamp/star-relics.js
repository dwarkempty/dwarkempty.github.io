// Each entry has a refinable value, a shared effect and a bearer-only effect.
const starBook={
 0:[12,'主动命中后，标记本次命中且仍存活的最虚弱敌人。至轮末，其他旅伴对其造成的下一段主动直伤提高#%。','星图领航改为攻击全体。航标协射结束后，触发协射的旅伴下次主动攻击穿透提高12个百分点，持续至下轮末。'],
 1:[18,'首次主动命中已处于灼烧状态的敌人时，该段伤害提高#%。','若持有烬羽时剑印目标再次结算或引爆灼烧，获得强化烬羽。下次消耗烬羽时，第2斩穿透提高20个百分点，不可叠加。'],
 2:[120,'成功净化后，为本次净化的最虚弱友方恢复相当于装备者攻击力#%的生命值。','薄荷清风的目标增加至3人。首席或代守目标消耗薄荷糖时，向最虚弱的其他无糖友方转赠1颗薄荷糖。转赠的糖本轮无法再次转赠。'],
 5:[120,'成功施加冰封或触发强回声时，为最虚弱的友方提供相当于装备者防御力#%的护盾。','月相倒影改为攻击全体。强回声命中白隼标记或钩索目标时，该次强回声穿透提高20个百分点。'],
 6:[110,'首次主动命中已处于灼烧状态的敌人时，对其造成攻击力#%的追加伤害。','巡灯施加的灼烧增加至3次。满灯时，长明溢出的第1盏灯转为余灯，万家灯火结束后返还。最多储存1盏。'],
 7:[6,'受到直接攻击后，获得相当于自身生命上限#%的护盾。','压阵额外为我方前排提供相当于防御力230%的护盾。因代守目标受击而反击后，为其补充相当于防御力130%的护盾。'],
 8:[15,'首次主动命中生命比例不高于50%的敌人时，本次攻击对该目标的穿透提高#个百分点。','每轮首枚箭影结算时，若原目标带有日痕、航标或钩索，则该枚箭影的倍率提高至315%并穿盾。'],
 17:[5,'为已经持有护盾的友方施盾后，为其中最虚弱的1人恢复相当于装备者生命上限#%的生命值。','静夜祷歌额外解除全队灼烧并恢复攻击力175%的生命值。余盾实际补回时，为护盾比例最低的其他友方提供补回量40%的护盾，至多为守钟人生命上限的8%，不转为余盾。'],
 18:[100,'主动命中处于破防或易伤状态的敌人时，对其造成攻击力#%的追加伤害。','当持信者带有日痕或航标时，首名主动命中该目标的其他旅伴在该次攻击中对其穿透提高12个百分点。副目标不触发。'],
 21:[125,'主动命中已被冰封或本轮因冰封跳过行动的敌人时，造成攻击力#%的追加伤害。','冰棱齐射优先对后排的钩索目标施加白隼标记，另一目标选择其他后排中攻击力最高者。白隼补射对钩索目标穿盾。'],
 22:[6,'为我方全体施加加速时，为最虚弱的友方提供相当于自身生命上限#%的护盾。','我方先手时，风向预判的受益者若命中航标或钩索目标，下轮首次主动攻击命中率提高15个百分点。敌方先手时，逆风盾目标的控制抵抗提高15个百分点，持续至本轮末。'],
 23:[20,'主动命中后，使攻击力最高的其他旅伴下次主动攻击的暴击伤害提高#个百分点，持续至下轮末。','每轮首位消耗舞票的旅伴若在该次主动攻击中触发暴击，另一名持票者下次主动攻击穿透提高15个百分点。若无其他持票者则返给使用者，持续至下轮末。'],
 24:[12,'为后排施盾时，使其中最虚弱的友方下次受到的直接伤害降低#%，持续至本轮末。','晨光护卫的护盾覆盖全队。誓约保护的后排在本次敌方行动中实际吸收伤害后，为护盾比例最低的前排提供吸收量35%的护盾，至多为茜朗生命上限的8%。'],
 25:[15,'首次主动命中后排敌人时，本次攻击对该目标的伤害提高#%。若无后排，对前排首位生效。','掠帆钩施加钩索后，获得1层余索。收索时，若目标带有白隼标记或航标，则保留1层余索，保留层不会再次触发收索。'],
 26:[130,'其他友方即将受到穿盾攻击时，在受击前为其恢复相当于装备者防御力#%的生命值。','雷雨协奏额外为全队提供伊诺生命上限6%的护盾。延音目标本轮首次被其他旅伴有效治疗后，控制抵抗提高20个百分点，持续至下轮末。'],
 27:[35,'对已有灼烧的敌人重新施加灼烧时，额外造成原灼烧单次伤害#%的伤害。仅延长次数不触发。','千色花火命中后对全部目标施加灼烧。海下烟花每次施放时，对命中且存活的敌人中余火最高的1人，额外结算该份余火的60%。'],
 29:[110,'受到直接攻击后，为前排护盾比例最低者提供相当于装备者防御力#%的护盾。','炉温已满时，敌方结算或引爆灼烧后，为最虚弱的友方恢复相当于赫铎防御力150%的生命值，不消耗炉温。'],
 32:[30,'首次出现溢出治疗时，将溢出量的#%转为该目标的护盾，至多为其生命上限的8%。','轮唱改为治疗全队并额外解除冰封。若鸟鸣主目标同时带有钩索和白隼标记，鸟鸣前补充相当于攻击力80%的花露，不超过储存上限。'],
 33:[90,'自身护盾首次吸收伤害后，对攻击者造成自身防御力#%的追加伤害。','鲸庭敕令额外获得2格潮声。鲸庭期间累计全队护盾的实际吸收量。每次鲸歌对生命上限最高的敌人额外造成记录值15%的伤害，上限为防御力的250%，随后清空记录。'],
 34:[95,'施放战技后，为生命比例最低的2名友方各恢复相当于装备者攻击力#%的生命值。','虹环休止符改为治疗全队，冰封基础概率提高至52%。星环再演后，按首席本轮最高单段主动直伤的8%，为首席和最虚弱的另一名友方提供护盾，每人至多为希罗生命上限的10%。'],
 35:[150,'终结技命中处于灼烧状态的敌人时，对其中生命上限最高的1人造成攻击力#%的追加伤害。','满5枚日核后，本期尚未供核的其他旅伴主动命中日痕目标时，储存1次残核。下次日蚀首次实际行动时，消耗残核，对主敌造成攻击力220%的穿盾伤害。初演与终幕不复制此伤害。']
}
function registerStarTerms(){
 for(const j of crewIds){
  const d=travellerData[j],weapon=relics[heroIcon(j)][0]
  for(const [title,,text] of d.skills.slice(0,3)){
   if(starBook[j].some(s=>typeof s==='string'&&s.includes(title)))termNotes[title]??=d.name+' · 基础技能。'+text
  }
  termNotes[weapon]=()=>d.name+'的原配星器。'+(classicStar()?d.weapon:starBook[j][1].replace('#',starValue(j,orb(j).weapon.refine))+' '+starBook[j][2])
 }
 refreshTermPattern()
}
function classicStar(){return false}
function starInfo(j){
 const id=orb(j).owner,w=orb(id).weapon,refine=w.refine
 return {id,own:id===j,refine,level:w.lv,classic:classicStar(),name:relics[heroIcon(id)][0],value:starValue(id,refine)}
}
function starValue(id,r){return +(starBook[id][0]*(9+r)/10).toFixed(2)}
function starCard(j,info=starInfo(j),live=null){
 const {id,name,level,refine,value,classic,own}=info
 const [,common,special]=starBook[id]
 const head='<div class="starHeading"><strong>'+terms(name)+'</strong><small>Lv. '+level+'　'+(classic?'精炼':terms('精炼'))+' '+refine+' / 5</small></div>'
 const row=(name,body,off=false)=>'<div class="starLine'+(off?' off':'')+'"><b>'+name+'</b> '+terms(body)+'</div>'
 const next=refine<5?'下一阶　'+value+' → '+starValue(id,refine+1)+(common.includes('#%')?'%':' 个百分点'):'精炼已满'
 return '<section class="starCard">'+head+'<small>'+houses[element[id]]+'系 · 原主 '+shortHero(id)+(classic?' · 旧版':'')+'</small>'+
 (classic?row('旧版精炼','攻击力 +'+4*refine+'%。原主战技系数 +'+(.08*refine).toFixed(2)+'。'):row('通用效果',common.replace('#',value)) )+
 row(own?'专属效果':'专属未激活',classic?travellerData[id].weapon:special,!own)+
 (classic?'':'<small>'+terms('通用效果与专属联动各限每轮1次，常驻战技强化除外。')+(live?'':'<br>'+next)+'</small>')+
 (live&&!classic?'<div class="starLive">本场触发　通用 '+live.common+'　专属联动 '+live.link+'</div>':'')+'</section>'
}
function starLedger(people){
 if(people[0]?.gear?.classic)return '<p class=labCaption>旧版星器 · 使用原有精炼与战技强化。</p>'
 return '<h3>星器战报</h3><p class=labCaption>点击星器查看效果。触发数按通用／专属联动显示。仅统计星器独立造成的伤害、有效治疗与护盾实际吸收量，常驻强化和技能增幅不拆分。</p>'+people.map(u=>{
  const g=u.gear,r=u.starLog
  return '<details class=starReport><summary>'+g.name+' · '+shortHero(u.j)+'<span>'+r.common+' / '+r.link+' 次</span></summary><div class=starNumbers>'+[['伤害',r.damage],['治疗',r.heal],['吸收',r.absorb],[g.id===32?'花露（点）':'资源（个）',r.resources]].map(([k,v])=>'<div>'+k+'<strong>'+fmt(v)+'</strong></div>').join('')+'</div>'+starCard(u.j,g,r)+'</details>'
 }).join('')
}
