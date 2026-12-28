// Draw result presentation state; timers are canceled when the modal is closed.
let drawRevealTimers = [];
let drawRevealSession = 0;

function clearDrawReveal() {
  drawRevealTimers.forEach(timer => clearTimeout(timer));
  drawRevealTimers = [];
  drawRevealSession++;
  document.querySelectorAll(".draw-ritual").forEach(overlay => overlay.remove());
}

function showDrawAnimation(results, poolType) {
  clearDrawReveal();
  const session = drawRevealSession;
  const modal = document.getElementById("drawModal");
  const container = document.getElementById("drawResults");
  const title = document.getElementById("drawTitle");
  const skipButton = document.getElementById("skipDrawReveal");
  if (!modal || !container || !title) return;
  container.innerHTML = "";
  container.classList.toggle("is-single", results.length === 1);
  modal.classList.remove("hidden");
  const isTen = results.length > 1;
  title.innerHTML = `<div class="draw-heading"><span>${poolType === "char" ? "✧" : "⚔"}</span><div><strong>${poolType === "char" ? (isTen ? "十连角色" : "单抽角色") : (isTen ? "十连武器" : "单抽武器")}</strong><small>${isTen ? "命运的十次回响" : "新的相遇"}</small></div></div>`;
  renderDrawCardShells(results, poolType, container, session);
  if (skipButton) {
    skipButton.disabled = false;
    skipButton.onclick = () => revealAllDrawCards(results, poolType, container, session);
  }

  const ritual = document.createElement("div");
  ritual.className = "draw-ritual";
  ritual.innerHTML = `<div class="ritual-mark" aria-hidden="true">✧</div><p>星轨正在回应</p><span>结果已记录，正在揭晓</span>`;
  document.body.appendChild(ritual);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealDelay = reduceMotion ? 0 : 700;
  drawRevealTimers.push(setTimeout(() => {
    if (session !== drawRevealSession || !modal.isConnected) return;
    ritual.classList.add("is-fading");
    drawRevealTimers.push(setTimeout(() => ritual.remove(), reduceMotion ? 0 : 220));
    revealDrawCardAt(results, poolType, container, 0, session, reduceMotion);
  }, revealDelay));
}

function renderDrawCardShells(results, poolType, container, session) {
  results.forEach((item, index) => {
    const data = poolType === "char" ? window.getCharacterData(item.id) : window.getWeaponData(item.id);
    if (!data) return;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "draw-card draw-card-hidden";
    card.dataset.drawIndex = String(index);
    card.setAttribute("aria-label", `第${index + 1}张结果，点击揭晓`);
    card.innerHTML = `<span class="draw-card-back" aria-hidden="true">✧</span><span class="draw-card-front"><img src="${data.image}" alt=""><b>${data.name}</b><small>${data.rarity} · ${data.category || data.type || ""}</small></span>`;
    card.addEventListener("click", () => revealDrawCardAt(results, poolType, container, index, session, false));
    container.appendChild(card);
  });
}

function revealDrawCardAt(results, poolType, container, index, session, reduceMotion) {
  if (session !== drawRevealSession) return;
  const card = container.querySelector(`[data-draw-index="${index}"]`);
  if (!card || card.classList.contains("is-revealed")) {
    if (index + 1 < results.length) scheduleNextReveal(results, poolType, container, index + 1, session, reduceMotion);
    return;
  }
  const item = results[index];
  const data = poolType === "char" ? window.getCharacterData(item.id) : window.getWeaponData(item.id);
  card.classList.remove("draw-card-hidden");
  card.classList.add("is-revealed", `rarity-${data.rarity.toLowerCase()}`);
  card.setAttribute("aria-label", `${data.rarity} ${data.name}，打开详情`);
  card.onclick = () => {
    if (poolType === "char") window.showCharacterDetailById?.(item.id);
    else window.showWeaponDetailById?.(item.id);
  };
  if (data.rarity === "SSR" || data.rarity === "UR") card.classList.add("is-rare-reveal");
  if (index + 1 < results.length) scheduleNextReveal(results, poolType, container, index + 1, session, reduceMotion);
}

function scheduleNextReveal(results, poolType, container, index, session, reduceMotion) {
  drawRevealTimers.push(setTimeout(() => revealDrawCardAt(results, poolType, container, index, session, reduceMotion), reduceMotion ? 0 : 260));
}

function revealAllDrawCards(results, poolType, container, session) {
  if (session !== drawRevealSession) return;
  drawRevealTimers.forEach(timer => clearTimeout(timer));
  drawRevealTimers = [];
  container.querySelectorAll(".draw-card").forEach((card, index) => {
    if (!card.classList.contains("is-revealed")) revealDrawCardAt(results, poolType, container, index, session, true);
  });
  const skipButton = document.getElementById("skipDrawReveal");
  if (skipButton) { skipButton.disabled = true; skipButton.textContent = "全部揭晓"; }
  const hasEpic = results.some(item => (poolType === "char" ? window.getCharacterData(item.id) : window.getWeaponData(item.id))?.rarity === "UR");
  if (hasEpic) triggerEpicEffects(results, poolType);
}

function getRarityBorderClass(r) {
  return r === "UR" ? "border-orange-400 shadow-[0_0_50px_#f59e0b]" :
         r === "SSR" ? "border-yellow-400 shadow-[0_0_35px_#eab308]" :
         r === "SR" ? "border-purple-500" : "border-blue-500";
}

function getRarityBadge(r) {
  return r === "UR" ? "bg-gradient-to-r from-orange-500 to-red-500 text-white" :
         r === "SSR" ? "bg-gradient-to-r from-yellow-300 to-amber-400 text-black" :
         r === "SR" ? "bg-purple-600 text-white" : "bg-blue-600 text-white";
}

function createEpicParticles(card, rarity) {
  const count = rarity === "UR" ? 18 : 10;
  const colors = rarity === "UR" ? ["#fb923c","#f59e0b","#ef4444"] : ["#fde047","#eab308","#c084fc"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "absolute w-[5px] h-[5px] rounded-full pointer-events-none";
    p.style.background = colors[i % colors.length];
    p.style.left = Math.random()*100 + "%";
    p.style.top = Math.random()*100 + "%";
    card.appendChild(p);
    setTimeout(() => {
      p.animate([
        { transform: "scale(1) translate(0,0)", opacity: 0.9 },
        { transform: `scale(0) translate(${(Math.random()-0.5)*180}px, ${(Math.random()-0.5)*140}px)`, opacity: 0 }
      ], { duration: 1100 + Math.random()*600, easing: "ease-out" }).onfinish = () => p.remove();
    }, 30);
  }
}

function createURLightBeam(card) {
  const beam = document.createElement("div");
  beam.className = "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] pointer-events-none";
  beam.style.background = "conic-gradient(transparent, #fb923c33, transparent)";
  beam.style.animation = "spin 2.8s linear infinite";
  card.appendChild(beam);
  setTimeout(() => beam.remove(), 5200);
}

function triggerEpicEffects(results, poolType) {
  // 屏幕闪光
  const flash = document.createElement("div");
  flash.className = "fixed inset-0 bg-white z-[99999] pointer-events-none";
  flash.style.opacity = "0.18";
  document.body.appendChild(flash);
  setTimeout(() => { flash.style.transition = "opacity .9s"; flash.style.opacity = "0"; setTimeout(() => flash.remove(), 900); }, 120);
  // UR 专属彩带爆裂
  if (results.some(r => (poolType === "char" ? window.getCharacterData(r.id) : window.getWeaponData(r.id)).rarity === "UR")) {
    createConfettiBurst();
  }
}

function createConfettiBurst() {
  const emojis = ["⭐", "🎉", "✨", "🔥", "🎆"];
  for (let i = 0; i < 45; i++) {
    const c = document.createElement("div");
    c.className = "fixed text-3xl z-[99999] pointer-events-none";
    c.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    c.style.left = Math.random() * window.innerWidth + "px";
    c.style.top = "-30px";
    document.body.appendChild(c);
    const drift = (Math.random() - 0.5) * 220;
    c.animate([
      { transform: "translateY(0) rotate(0deg)", opacity: 1 },
      { transform: `translateY(${window.innerHeight + 120}px) translateX(${drift}px) rotate(${Math.random()*900-450}deg)`, opacity: 0 }
    ], { duration: 2400 + Math.random()*900, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => c.remove();
  }
}

function hideDrawModal() {
  clearDrawReveal();
  document.getElementById("drawModal").classList.add("hidden");
  const skipButton = document.getElementById("skipDrawReveal");
  if (skipButton) { skipButton.disabled = false; skipButton.textContent = "跳过动画"; }
}

function resetGame() {
  if (!confirm("确定初始化网页吗？\n\n这会删除本地全部存档（抽卡记录、角色、武器和材料），且无法撤销。")) return;
  window.isResettingGame = true;
  try { localStorage.removeItem("gachaGame"); }
  catch {
    window.isResettingGame = false;
    alert("无法访问本地存储，未能重置。");
    return;
  }
  window.location.reload();
}

function setDrawPool(type) {
  currentDrawPool = type;
  document.getElementById("poolCharBtn").classList.toggle("active", type === "char");
  document.getElementById("poolWeaponBtn").classList.toggle("active", type === "weapon");
  document.getElementById("poolTitle").textContent = type === "char" ? "角色池抽取" : "武器池抽取";
  // 更新称号
  const titleEl = document.getElementById("playerTitle");
  if (titleEl) titleEl.textContent = `当前称号：${window.getPlayerTitle()}`;
}

function setRecordTab(n) {
  currentRecordTab = n;
  document.querySelectorAll('.record-tab').forEach((b,i) => b.classList.toggle('active', i===n));
  window.showRecordModal();
}

function showRecordModal() {
  const isCharTab = currentRecordTab === 0;
  const total = isCharTab ? (player.totalCharDraws || 0) : (player.totalWeaponDraws || 0);
  const ur = isCharTab ? player.urCount : player.wUR;
  const ssrRate = total ? ((isCharTab ? player.ssrCount : player.wSSR) / total * 100).toFixed(2) : 0;
  const urRate = total ? (ur / total * 100).toFixed(2) : 0;

  let html = `
    <div class="space-y-6">
      <div class="flex justify-between text-xl"><span>${isCharTab ? '角色' : '武器'}总抽卡次数</span><span class="font-bold">${total}</span></div>
      <div class="grid grid-cols-2 gap-6">
        <div class="text-center"><div class="text-sm text-gray-400">R</div><div class="text-4xl font-bold text-blue-400">${isCharTab ? player.rCount : player.wR}</div></div>
        <div class="text-center"><div class="text-sm text-gray-400">SR</div><div class="text-4xl font-bold text-purple-400">${isCharTab ? player.srCount : player.wSR}</div></div>
        <div class="text-center"><div class="text-sm text-gray-400">SSR</div><div class="text-4xl font-bold text-yellow-400">${isCharTab ? player.ssrCount : player.wSSR}</div></div>
        <div class="text-center"><div class="text-sm text-gray-400">UR</div><div class="text-4xl font-bold text-orange-400">${ur}</div></div>
      </div>
      <div class="pt-4 border-t border-gray-700">
        <div class="flex justify-between"><span>SSR获得率</span><span class="font-bold">${ssrRate}%</span></div>
        <div class="flex justify-between"><span>UR获得率</span><span class="font-bold">${urRate}%</span></div>
        <div class="flex justify-between mt-3"><span>UR大保底进度</span><span class="font-bold text-amber-400">${isCharTab ? (player.charUrPity || 0) : (player.weaponUrPity || 0)}/80</span></div>
      </div>
    </div>`;

  const luckRate = parseFloat(urRate);
  let luckText = "", luckClass = "";
  if (luckRate <= 1) { luckText = "大非酋"; luckClass = "bg-gradient-to-r from-red-900 to-red-700 text-white"; }
  else if (luckRate <= 2) { luckText = "非酋"; luckClass = "bg-gradient-to-r from-red-700 to-red-500 text-white"; }
  else if (luckRate <= 3) { luckText = "正常玩家"; luckClass = "bg-gray-700 text-white"; }
  else if (luckRate <= 4) { luckText = "小欧皇"; luckClass = "bg-gradient-to-r from-yellow-300 to-yellow-500 text-black"; }
  else if (luckRate <= 5) { luckText = "欧皇"; luckClass = "bg-gradient-to-r from-yellow-400 to-amber-500 text-black"; }
  else { luckText = "欧气满满"; luckClass = "bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 text-white animate-pulse"; }

  html += `<div id="luckBox" class="mt-6 p-6 rounded-3xl text-center text-2xl font-bold transition-all"><span class="${luckClass} px-8 py-4 rounded-3xl inline-block">${luckText}（UR概率 ${luckRate}%）</span></div>`;

  document.getElementById("recordContent").innerHTML = html;
  document.getElementById("recordModal").classList.remove("hidden");
}

function hideRecordModal() {
  document.getElementById("recordModal").classList.add("hidden");
}

function exportSave() {
  const dataStr = JSON.stringify(player, null, 2);
  const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
  const link = document.createElement("a");
  link.setAttribute("href", dataUri);
  link.setAttribute("download", "gacha-save.json");
  link.click();
  alert("✅ 存档已导出！");
}

function importSave(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    try {
      player = JSON.parse(ev.target.result);
      document.getElementById("yaoXing").textContent = player.yaoXing || 1000;
      document.getElementById("gold").textContent = player.gold || 0;
      document.getElementById("reinforceStone").textContent = player.reinforceStone || 0;
      window.saveGame();
      alert("✅ 存档导入成功！");
      window.hideRecordModal();
      window.renderInventory();
    } catch(err) { alert("❌ 文件格式错误"); }
  };
  reader.readAsText(file);
  e.target.value = "";
}

function openConsolePrompt() {
  const code = prompt("请输入作者命令开启控制台：");
  if (code === "114514") {
    document.getElementById("consoleModal").classList.remove("hidden");
    document.getElementById("consoleLog").innerHTML = `
      控制台已开启<br>
      <span class="text-yellow-400">可用命令示例：</span><br>
      give 998 500 → 获得500耀星⭐<br>
      give 997 10000 → 获得10000金币<br>
      give 999 50 → 获得50强化石<br>
      give 201 10 → 获得10个红史莱姆粘液<br>
      set shoplevel 3 → 设置商店等级为3（最高5）<br>
      give allmaterials 20 → 获得全部材料各20个<br>
      give allcharacters 50 3 → 获得全部角色（等级50，星级3）<br>
      give allweapons 30 2 → 获得全部武器（等级30，星级2）<br>
      <span class="text-emerald-400">经营材料ID：201~220</span>
    `;
  } else {
    alert("命令错误！");
  }
}

function hideConsole() {
  document.getElementById("consoleModal").classList.add("hidden");
}

function executeConsoleCommand() {
  const input = document.getElementById("consoleInput").value.trim();
  const log = document.getElementById("consoleLog");
  log.innerHTML += `<span class="text-green-400">&gt; ${input}</span><br>`;

  const parts = input.split(" ");
  const cmd = parts[0].toLowerCase();

  if (cmd === "set" && parts[1] === "shoplevel") {
    let level = parseInt(parts[2]);
    if (isNaN(level) || level < 1) level = 1;
    if (level > 5) level = 5;
    player.shopLevel = level;
    log.innerHTML += `✅ 商店等级已设置为 Lv.${level}<br>`;
    window.saveGame();
    if (document.getElementById("panel4") && !document.getElementById("panel4").classList.contains("hidden")) window.renderShopInfo();
  } 

  else if (cmd === "give" && parts[1] === "allmaterials") {
    let amount = parseInt(parts[2]) || 20;
    window.materialsPool.forEach(mat => {
      player.materials[mat.id] = (player.materials[mat.id] || 0) + amount;
    });
    log.innerHTML += `✅ 已获得全部材料各 ${amount} 个<br>`;
    window.saveGame();
    window.renderInventory();
    if (document.getElementById("panel4") && !document.getElementById("panel4").classList.contains("hidden")) window.renderShopInfo();
  } 

  else if (cmd === "give" && parts[1] === "allcharacters") {
    const level = parseInt(parts[2]) || 1;
    const stars = parseInt(parts[3]) || 0;
    const maxId = window.characterPool.length;   // 自动支持所有角色（包括阿特亚和希罗·玛利亚）
    for (let i = 1; i <= maxId; i++) {
      player.owned.push({
        id: Date.now() + i,
        charId: i,
        level: Math.min(level, 100),
        stars: Math.min(stars, 5),
        equippedWeapon: null
      });
    }
    log.innerHTML += `✅ 已获得全部 ${maxId} 个角色（等级${level}，星级${stars}）<br>`;
    window.saveGame();
    window.renderInventory();
  } 

  else if (cmd === "give" && parts[1] === "allweapons") {
    const level = parseInt(parts[2]) || 1;
    const stars = parseInt(parts[3]) || 0;
    const maxId = window.weaponPool.length;
    for (let i = 1; i <= maxId; i++) {
      player.weapons.push({
        id: Date.now() + i,
        weaponId: i,
        level: Math.min(level, 100),
        stars: Math.min(stars, 5)
      });
    }
    log.innerHTML += `✅ 已获得全部 ${maxId} 个武器（等级${level}，星级${stars}）<br>`;
    window.saveGame();
    window.renderInventory();
  } 

  else if (cmd === "give") {
    const id = parseInt(parts[1]);
    let amount = parseInt(parts[2]) || 1;

    if (id === 998) {
      player.yaoXing += amount;
      document.getElementById("yaoXing").textContent = player.yaoXing;
      log.innerHTML += `✅ 已获得 ${amount} 耀星⭐<br>`;
    } else if (id === 997) {
      player.gold += amount;
      document.getElementById("gold").textContent = player.gold;
      log.innerHTML += `✅ 已获得 ${amount} 金币<br>`;
    } else if (id === 999) {
      player.reinforceStone += amount;
      document.getElementById("reinforceStone").textContent = player.reinforceStone;
      log.innerHTML += `✅ 已获得 ${amount} 个强化石<br>`;
    } else if (id >= 1 && id <= window.characterPool.length) {
      const level = parseInt(parts[2]) || 1;
      const stars = parseInt(parts[3]) || 0;
      player.owned.push({ 
        id: Date.now(), 
        charId: id, 
        level: Math.min(level, 100), 
        stars: Math.min(stars, 5), 
        equippedWeapon: null 
      });
      log.innerHTML += `✅ 已获得角色 ${window.getCharacterData(id).name} Lv.${level} ★${stars}<br>`;
    } else if (id >= 100 && id <= 100 + window.weaponPool.length) {
      const weaponRealId = id - 99;
      const level = parseInt(parts[2]) || 1;
      const stars = parseInt(parts[3]) || 0;
      player.weapons.push({ 
        id: Date.now(), 
        weaponId: weaponRealId, 
        level: Math.min(level, 100), 
        stars: Math.min(stars, 5) 
      });
      log.innerHTML += `✅ 已获得武器 ${window.getWeaponData(weaponRealId).name} Lv.${level} ★${stars}<br>`;
    } else if (id >= 201 && id <= 220) {
      const mat = window.materialsPool.find(m => m.id === id - 200);
      if (mat) {
        player.materials[id - 200] = (player.materials[id - 200] || 0) + amount;
        log.innerHTML += `✅ 已获得 ${amount} 个 ${mat.name}<br>`;
      }
    } else if (id >= 1001 && id <= 1016) {
      const charId = id - 1000;
      const charData = window.getCharacterData(charId);
      if (charData) {
        player.sourcePowers = player.sourcePowers || {};
        player.sourcePowers[charId] = (player.sourcePowers[charId] || 0) + amount;
        log.innerHTML += `✅ 已获得 ${amount} 个 ${charData.name}源力<br>`;
      }
    } else {
      log.innerHTML += `❌ 未知物品ID<br>`;
    }
    window.saveGame();
    window.renderInventory();
    if (document.getElementById("panel4") && !document.getElementById("panel4").classList.contains("hidden")) window.renderShopInfo();
  } else {
    log.innerHTML += `未知命令<br>`;
  }

  document.getElementById("consoleInput").value = "";
  log.scrollTop = log.scrollHeight;
}


// 经营模块已完全删除（用户要求）

window.hideDrawModal = hideDrawModal;
window.setDrawPool = setDrawPool;
window.setRecordTab = setRecordTab;
window.showRecordModal = showRecordModal;
window.hideRecordModal = hideRecordModal;
window.exportSave = exportSave;
window.importSave = importSave;
window.openConsolePrompt = openConsolePrompt;
window.hideConsole = hideConsole;
window.executeConsoleCommand = executeConsoleCommand;
window.resetGame = resetGame;
window.showCharacterLore = showCharacterLore;
window.closeCharacterLore = window.closeCharacterLore;
window.showDrawAnimation = showDrawAnimation;

// 赌博/扫雷存根（防止null报错）
window.switchGamblingTab = switchGamblingTab;
window.selectCurrency = selectCurrency;
window.startMinesweeper = startMinesweeper;
