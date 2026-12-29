// 星潮来信。旧卡及素材 ID 永久保留。每条依次为身份、战斗参数、技能、觉醒、专属星器、绝技和来信。
const guestNotes={"33":"维尔汐把耳朵贴近海蓝盾面，能听见很远的鲸歌。她的珊瑚冠上，蓝宝石正随潮汐一明一暗。","34":"希罗的粉色发辫里藏着星尘。她眨眼比出一个小小的剪刀手，金翼杖里的星河便跟着转了一圈。","35":"阿特亚把赤色披带系在黑袍外。掌心的黑日只剩一圈火光，照亮了他银发下的眼睛。"}
const newcomers=[
['绯鸢','飞邮使',1,0,1770,131,'crit',9,'飞火急件','后列单体 145%，点燃两次','疾递','speed',20,'火漆戳','越桅追风',[110,2,0,0,0,0],'信封上有一道焦痕？那是我赶在夕阳落海前，借了它一点火。'],
['汀萤','潮间医师',3,2,1710,114,'resist',16,'浮灯疗愈','最虚弱两人回复 150% 攻击，解除灼烧','微光','guard',8,'玻璃浮盏','海月回流',[135,1,22,0,0,0],'每只水母都听得见心跳。把手伸进水里，让它替你数。'],
['卡洛','沉箱潜师',3,1,1830,88,'anti',14,'千钧潜锤','前列单体 130% 加自身防御 85%，自身获 12% 生命盾','闭气','guard',10,'深海气阀','铜鲸撞角',[158,1,0,12,0,90],'沉箱下有座小房子，门没锁，里面还有热汤。'],
['霜弦','雪线猎人',3,0,1910,127,'hit',12,'冰棱齐射','后列最多两名各 110%，35% 冰封','白隼','critDmg',28,'冰羽箭簇','裂雪穿云',[226,1,0,0,0,0],'从这座屋顶看出去，所有的雪都沿着同一条航线落下。'],
['弥尔','星图学者',2,2,1790,105,'speed',14,'浮空测绘','全队获得施法者生命 8% 的盾，下轮速度 +20','定向','resist',24,'折角星图','子午线',[164,1,12,10,0,0],'地图的空白处还有风，留给下一艘船吧。'],
['宵绫','灯市舞者',0,0,1860,126,'dodge',8,'旋夜绫','最虚弱敌人 165%，吸血 25%','回身','follow',12,'月绫扣','蝶影三折',[75,3,0,0,12,0],'你说广场太小？抬头，整片夜空都是舞台。'],
['茜朗','灯塔骑士',0,1,1960,93,'guard',7,'晨光护卫','前列友军获得施法者生命 16% 的盾，攻击首敌 90%','誓约','anti',18,'破晓之钉','不沉光垒',[134,1,0,20,0,70],'盾牌背后的刻字，是我护送过的每一艘船的名字。'],
['沧翎','索具师',2,0,1760,133,'follow',10,'掠帆钩','后列首敌两段 88%，贯穿护盾','顺风','hit',12,'海燕钩','千帆过隙',[106,2,0,0,0,0],'桅杆最上面那一截，从来不属于船长，只属于海燕。'],
['伊诺','风琴师',3,1,1840,110,'control',12,'雷雨协奏','前列各 96%，40% 冰封','延音','control',12,'风暴簧片','回声穹顶',[178,1,0,14,0,0],'雨点落在甲板上，是这座城最老的节拍器。'],
['焰梨','焰彩师',1,0,1990,107,'pierce',9,'千色花火','全体 62%，点燃最虚弱敌人两次','引火','crit',12,'金砂引线','万花炽夜',[79,3,0,0,0,0],'有一朵烟花会在海面以下绽开。猜猜是给谁看的？'],
['澜音','月海谕者',3,2,2240,121,'resist',20,'月鳐巡游','全队回复 95% 攻击，解除冰封','潮汐预言','speed',18,'鳐翼耳坠','弦月潮生',[165,1,19,8,0,0],'海鳐拂过月亮的倒影，今夜会有两次涨潮。'],
['赫铎','熔炉匠',1,1,2280,97,'pierce',12,'裂炉震击','前列各 110% 加防御 65%，点燃两次','余温','guard',10,'不灭炉芯','赤铁陨落',[168,1,0,10,0,120],'我第一次打的铁，是给小船系住缆绳的那枚环。'],
['玄锚','黑潮提督',3,1,2310,104,'anti',18,'镇海令','全体 75%，前列友军获得施法者生命 14% 的盾','军纪','guard',10,'定海铁环','潮落重锚',[180,1,0,16,0,95],'撤退的号角由我亲自吹。最后一艘船离港之前，我不走。'],
['莱因','金隼剑士',0,0,2360,129,'critDmg',30,'猎隼决斗','三段 74%，每段追踪最虚弱敌人','决胜','crit',14,'黄金羽穗','逐光剑阵',[91,3,0,0,0,0],'我把挑战书折成一只纸隼，它竟真的飞去了海的另一头。'],
['铃芽','花铃乐师',2,2,2250,120,'speed',16,'百花轮唱','最虚弱三人回复 150% 攻击并解除灼烧，全队下轮速度 +20','重奏','resist',20,'银铃花枝','春潮新曲',[190,1,15,10,0,0],'这些铃兰每年只开一夜。听，第二声是去年的回响。'],
['维尔汐','鲸庭女王',3,1,2870,100,'guard',10,'鲸庭敕令','前列各 108% 加防御 75%，全队获施法者生命 13% 的盾','深蓝王冠','resist',25,'鲸骨王印','深渊加冕',[178,1,0,18,0,130],'把耳朵贴在盾上。听见了吗？那头小鲸又在学着叫我的名字。'],
['希罗·玛利亚','星环织梦师',0,2,2810,132,'control',18,'虹环休止符','敌方全体 68%，38% 基础概率冰封一次行动。全队下轮速度 +20，最虚弱两人回复 90% 攻击','安可星愿','speed',20,'第七色星仪','星河摇篮曲',[92,2,12,12,0,0],'一、二，眨眼！看，杖里的星星也跟着你眨了一下。'],
['阿特亚','烬日行者',1,0,2890,119,'pierce',15,'坠日焚海','全体 84% 并点燃两次，追加 124% 穿盾打击，追踪最虚弱敌人','日蚀','critDmg',35,'新日残核','天火断界',[98,3,0,0,10,0],'别怕，掌心这一圈火足够照路。走吧，我送你回港。']
]
const awaken=[]
function initFestival(s){
 newcomers.forEach(([name,job,e,g,base,speed,key,v,skill,desc,awake,buff,val,relic,ult,coef,tale],i)=>{
  const j=i+18,k=heroIcon(j)
  names[j]=name;jobs[j]=job;tales[j]=tale;mates[k]=guestNotes[j]??tale;showIds[k]=j
  quality[j]=i<10?'SSR':i<15?'UR':'UR+';growthType[j]=g;element[j]=e
  passive[j]=job+'之证';sigNames[k]=ult
  kits[k]=[skill,j===34?'控制 / 辅助':j===35?'爆发输出':job,desc,awake,attrs[buff]+' +'+val+(buff==='speed'?'':'%'),key,v]
  awaken[j]=[buff,val]
  relics[k]=[relic,'主动伤害、治疗和护盾量提高 20%',j===34?'冰封基础概率提高至 52%，治疗全队':j===35?'追加第二次 124% 穿盾打击':g===0?'追加 90% 攻击，追踪最虚弱敌人':g===1?'全队额外获得施法者生命 7% 的盾':'全队额外回复 65% 攻击']
  s.heroes[j]??={own:false,stars:startStar(j),level:1,copies:0}
 })
 initForge(s)
}
function festivalCast(j,u,team,foes,a,b,{hit,heal,shield,note}){
 const front=rowTargets(foes),rear=rowTargets(foes,false),first=front[0],scale=a?1.2:1
 const weakest=()=>foes.filter(alive).sort(weak)[0]
 function strike(t,r,fx='',chance=0,d=0){if(t&&alive(u))hit(t,r*scale,u.def*d*scale,fx,chance)}
 function protect(ts,f){if(alive(u))ts.filter(alive).forEach(t=>shield(u,t,u.hp*f*scale))}
 function mend(n,f,clean=''){if(alive(u))team.filter(alive).sort(weak).slice(0,n).forEach(t=>{if(clean)t[clean]=0;heal(u,t,u.atk*f*scale)})}
 function speedUp(){if(alive(u))team.filter(alive).forEach(t=>{t.haste=2;note(t,'加速','barrier')})}
 switch(j){
  case 18:strike(rear[0],145,'burn');break
  case 19:mend(2,1.5,'burn');break
  case 20:strike(first,130,'',0,.85);protect([u],.12);break
  case 21:rear.slice(0,2).forEach(t=>strike(t,110,'freeze',35));break
  case 22:protect(team,.08);speedUp();break
  case 23:strike(weakest(),165,'drain',25);break
  case 24:protect(rowTargets(team),.16);strike(first,90);break
  case 25:for(let k=0;k<2;k++)strike(rear[0],88,'pierce');break
  case 26:front.forEach(t=>strike(t,96,'freeze',40));break
  case 27:{let w=weakest();foes.forEach(t=>strike(t,62,t===w?'burn':''));break}
  case 28:mend(5,.95,'freeze');break
  case 29:front.forEach(t=>strike(t,110,'burn',2,.65));break
  case 30:foes.forEach(t=>strike(t,75));protect(rowTargets(team),.14);break
  case 31:for(let k=0;k<3;k++)strike(weakest(),74);break
  case 32:mend(3,1.5,'burn');speedUp();break
  case 33:front.forEach(t=>strike(t,108,'',0,.75));protect(team,.13);break
  case 34:foes.forEach(t=>strike(t,68,'freeze',b?52:38));speedUp();mend(b?5:2,.9);break
  case 35:foes.forEach(t=>strike(t,84,'burn'));strike(weakest(),124,'pierce');if(b)strike(weakest(),124,'pierce');break
 }
 if(!b||j>=34||!alive(u))return
 if(growthType[j]===0){let t=weakest();if(t)hit(t,90)}
 else team.filter(alive).forEach(t=>growthType[j]===1?shield(u,t,u.hp*.07):heal(u,t,u.atk*.65))
}
