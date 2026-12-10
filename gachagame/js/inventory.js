// js/inventory.js - 仓库渲染 + 养成系统
function sortOwned(list, isChar) {
  const copy = [...list];
  copy.sort((a, b) => {
    const dataA = isChar ? window.getCharacterData(a.charId) : window.getWeaponData(a.weaponId);
    const dataB = isChar ? window.getCharacterData(b.charId) : window.getWeaponData(b.weaponId);
    const rDiff = window.rarityOrder[dataB.rarity] - window.rarityOrder[dataA.rarity];
    if (rDiff !== 0) return rDiff;
    if (dataA.name !== dataB.name) return dataA.name.localeCompare(dataB.name);
    if (a.stars !== b.stars) return b.stars - a.stars;
    return b.level - a.level;
  });
  return copy;
}

function renderInventory() {
  const container = document.getElementById("inventory");
  container.innerHTML = "";
  selected = [];
  const isChar = currentInventoryTab === 0;
  const list = isChar ? player.owned : player.weapons;
  const sorted = sortOwned(list, isChar);

  sorted.forEach((item) => {
    const data = isChar ? window.getCharacterData(item.charId) : window.getWeaponData(item.weaponId);
    if (!data) return;

    const div = document.createElement("div");
    div.className = `relative bg-gray-800 rounded-3xl p-3 sm:p-4 cursor-pointer border-4 ${window.getRarityColor(data.rarity)} inventory-card card-hover`;

    let html = '';
    if (isChar) {
      let equippedName = "无";
      let equippedItem = null;
      if (item.equippedWeapon) {
        equippedItem = player.weapons.find(w => w.id === item.equippedWeapon);
        if (equippedItem) equippedName = window.getWeaponData(equippedItem.weaponId)?.name || "无";
      }
      const stats = window.calculateStats(item, data, equippedItem);
      html = `
        <img src="${data.image}" class="character-img w-full rounded-2xl mb-3">
        <div class="text-center">
          <div class="rarity-${data.rarity.toLowerCase()} text-xs inline-block px-4 py-1 rounded-full text-white font-bold mb-2">${data.rarity}</div>
          <div class="text-base sm:text-xl font-bold mb-1">${data.name}</div>
          <div class="text-xs text-gray-400">${data.category}</div>
          <div class="flex justify-center items-center gap-1 mt-2 mb-3">
            <span class="text-lg font-bold">Lv.${item.level}</span>
            <span class="star-${Math.min(item.stars + 1, 5)} text-2xl">★</span><span class="text-sm text-gray-400">(${item.stars}/5)</span>
          </div>
          <div class="text-xs text-emerald-400">装备：${equippedName}</div>
          <div class="flex justify-between text-sm mt-4">
            <div>❤️ ${stats.hp}</div><div>⚔️ ${stats.atk}</div><div>🛡️ ${stats.def}</div>
          </div>
          <div class="flex justify-between text-[10px] mt-1 text-purple-400">
            <div>⚡ ${stats.spd}</div>
            <div>${stats.attribute}</div>
            <div>穿 ${stats.penFixed}</div>
          </div>
        </div>
      `;
    } else {
      let equippedBy = "";
      for (let char of player.owned) {
        if (char.equippedWeapon === item.id) {
          const charData = window.getCharacterData(char.charId);
          equippedBy = `<div class="absolute top-4 right-4 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-xl">已被${charData.name}装备</div>`;
          break;
        }
      }
      const wStats = window.calculateWeaponStats(item, data);
      html = `
        ${equippedBy}
        <img src="${data.image}" class="character-img w-full rounded-2xl mb-3">
        <div class="text-center">
          <div class="rarity-${data.rarity.toLowerCase()} text-xs inline-block px-4 py-1 rounded-full text-white font-bold mb-2">${data.rarity}</div>
          <div class="text-base sm:text-xl font-bold mb-1">${data.name}</div>
          <div class="text-xs text-gray-400">${data.type}</div>
          <div class="flex justify-center items-center gap-1 mt-2 mb-3">
            <span class="text-lg font-bold">Lv.${item.level}</span>
            <span class="star-${Math.min(item.stars + 1, 5)} text-2xl">★</span><span class="text-sm text-gray-400">(${item.stars}/5)</span>
          </div>
          <div class="flex justify-between text-xs mt-2">
            <div>❤️ +${wStats.hp}</div>
            <div>⚔️ +${wStats.atk}</div>
            <div>🛡️ +${wStats.def}</div>
          </div>
          <div class="flex justify-between text-xs mt-1">
            <div>暴击 +${(wStats.critRate*100).toFixed(0)}%</div>
            <div>暴伤 +${(wStats.critDamage*100).toFixed(0)}%</div>
          </div>
        </div>
      `;
    }

    if (decomposeMode) html = `<input type="checkbox" class="absolute top-4 right-4 w-6 h-6 accent-red-500 z-10" data-index="${list.findIndex(o => o.id === item.id)}" onchange="window.toggleSelect(this)">` + html;
    div.innerHTML = html;

    if (!decomposeMode) {
      if (isChar) div.onclick = () => window.showCharacterDetailById(item.id);
      else div.onclick = () => window.showWeaponDetailById(item.id);
    }
    container.appendChild(div);
  });

  if (list.length === 0) {
    container.innerHTML = `<p class="text-center text-gray-500 py-12 col-span-full">${isChar ? '还没有角色，快去抽卡吧！' : '还没有武器，快去抽卡吧！'}</p>`;
  }
}

function showCharacterDetailById(itemId) {
  const index = player.owned.findIndex(o => o.id === itemId);
  if (index === -1) return;
  currentModalIndex = index;
  currentModalType = "char";
  window.showCharacterDetail(index);
}

function showWeaponDetailById(itemId) {
  const index = player.weapons.findIndex(o => o.id === itemId);
  if (index === -1) return;
  currentModalIndex = index;
  currentModalType = "weapon";
  window.showWeaponDetail(index);
}

function showCharacterDetail(index) {
  currentModalIndex = index;
  currentModalType = "char";
  const item = player.owned[index];
  const char = window.getCharacterData(item.charId);
  let equippedItem = null;
  if (item.equippedWeapon) equippedItem = player.weapons.find(w => w.id === item.equippedWeapon);
  const equippedName = equippedItem ? window.getWeaponData(equippedItem.weaponId).name : "无武器";
  const stats = window.calculateStats(item, char, equippedItem);
  const starHTML = Array.from({ length: 5 }, (_, i) =>
    `<span class="${i < item.stars ? `star-${Math.min(i + 1, 5)}` : "text-gray-500"}">★</span>`
  ).join("");

  const modal = document.getElementById("characterDetailModal");
  const content = document.getElementById("characterDetailContent");
  if (!item || !char || !modal || !content) return;

  modal.classList.remove("hidden");
  content.innerHTML = `
    <div class="detail-layout">
      <section class="detail-visual">
        <div class="detail-image-wrap rarity-${char.rarity.toLowerCase()}">
          <img src="${char.image}" alt="${char.name}" class="detail-character-image">
        </div>
        <div class="detail-identity">
          <span class="detail-rarity rarity-${char.rarity.toLowerCase()}">${char.rarity}</span>
          <h2>${char.name}</h2>
          <p>${char.category} · ${stats.attribute}</p>
        </div>
        <section class="detail-equipment">
          <h3>装备武器</h3>
          <p class="equipped-name">${equippedName}</p>
          <select id="equipSelect" aria-label="选择要装备的武器">
            <option value="">无武器</option>
            ${player.weapons.map(w => {
              const wp = window.getWeaponData(w.weaponId);
              const canEquip = (wp.rarity === "R" || wp.rarity === "SR") || (wp.owner === item.charId);
              const isEquipped = player.owned.some(c => c.equippedWeapon === w.id);
              return canEquip && !isEquipped ? `<option value="${w.id}">${wp.name} (${wp.rarity})</option>` : '';
            }).join('')}
          </select>
          <button onclick="window.equipWeapon()" class="detail-action secondary">更换/装备武器</button>
        </section>
        <button onclick="window.showCharacterLore(${index})" class="detail-action lore-action">详细描述</button>
      </section>
      <section class="detail-data">
        <div class="detail-title-row"><div><p>角色详情</p><h2>${char.name}</h2></div><span class="detail-level">Lv.${item.level}</span></div>
        <div class="detail-stars" aria-label="${item.stars} 星">${starHTML}<small>${item.stars}/5</small></div>
        <div class="detail-stat-grid">
          <div><small>生命值</small><strong>${stats.hp}</strong></div>
          <div><small>攻击力</small><strong>${stats.atk}</strong></div>
          <div><small>防御力</small><strong>${stats.def}</strong></div>
          <div><small>速度</small><strong>${stats.spd}</strong></div>
          <div><small>暴击率</small><strong>${(stats.critRate*100).toFixed(0)}%</strong></div>
          <div><small>暴击伤害</small><strong>${(stats.critDamage*100).toFixed(0)}%</strong></div>
          <div><small>穿透值</small><strong>${stats.penFixed}</strong></div>
          <div><small>穿透率</small><strong>${(stats.penRate*100).toFixed(0)}%</strong></div>
          <div><small>护盾强度</small><strong>${stats.shieldStr.toFixed(1)}</strong></div>
          <div><small>治疗加成</small><strong>${(stats.healBonus*100).toFixed(0)}%</strong></div>
          <div><small>受治疗加成</small><strong>${(stats.recvHealBonus*100).toFixed(0)}%</strong></div>
        </div>
        <div class="detail-actions">
          <button onclick="window.levelUp()" class="detail-action" ${item.level >= 100 ? "disabled" : ""}>${item.level >= 100 ? "已满级" : `升级到 Lv.${item.level + 1} · ${item.level * 30} 金币`}</button>
          <button onclick="window.starUp()" class="detail-action secondary" ${item.stars >= 5 ? "disabled" : ""}>升星到 ★${Math.min(item.stars + 1, 5)}</button>
        </div>
      </section>
    </div>
  `;

  modal.querySelector(".detail-dialog")?.scrollTo(0, 0);
}

function escapeLoreHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 把设定文本按行渲染：小标题、台词、备注各自有独立样式，长段落自动分段
function renderLoreText(text) {
  const lines = String(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return lines.map(line => {
    const safe = escapeLoreHtml(line);
    if (/^(所属势力|身份|关键词|核心机制|被动技能|普攻|战技|终结技|天赋|额外能力|星魂|命途)[：:]/.test(line)) {
      return `<p class="lore-heading">${safe}</p>`;
    }
    if (/^["“「『]/.test(line)) return `<p class="lore-quote">${safe}</p>`;
    if (/^[【\[]/.test(line)) return `<p class="lore-note">${safe}</p>`;
    return `<p class="lore-line">${safe}</p>`;
  }).join("");
}

function showCharacterLore(indexOrId) {
  const char = typeof indexOrId === "number" && player.owned[indexOrId]
    ? window.getCharacterData(player.owned[indexOrId].charId)
    : window.getCharacterData(indexOrId);
  if (!char) return;

  const loreSource = char.lore || char.description;
  const loreHTML = loreSource
    ? renderLoreText(loreSource)
    : `<p class="lore-line">这位冒险者有着神秘的过去，目前暂无详细记载……</p>`;
  const skillsHTML = char.skills
    ? renderLoreText(char.skills)
    : `<p class="lore-line">该角色的技能设定仍在补完中。</p>`;

  const modalHTML = `
    <div class="lore-backdrop">
      <div class="lore-dialog" role="dialog" aria-modal="true" aria-label="${escapeLoreHtml(char.name)} 详细描述">
        <div class="lore-head">
          <div>
            <span class="lore-rarity rarity-${char.rarity.toLowerCase()}">${char.rarity}</span>
            <h3>${escapeLoreHtml(char.name)}</h3>
            <p class="lore-sub">${escapeLoreHtml(char.category || "")}</p>
          </div>
          <button onclick="window.closeCharacterLore()" class="lore-close" aria-label="关闭">×</button>
        </div>

        <section class="lore-section">
          <h4>人物背景</h4>
          <div class="lore-body">${loreHTML}</div>
        </section>

        <section class="lore-section">
          <h4>技能设定</h4>
          <div class="lore-body">${skillsHTML}</div>
        </section>

        <div class="lore-foot">
          <button onclick="window.closeCharacterLore()" class="lore-close-btn">关闭</button>
        </div>
      </div>
    </div>`;

  window.closeCharacterLore();
  const div = document.createElement("div");
  div.id = "characterLoreModal";
  div.innerHTML = modalHTML;
  document.body.appendChild(div);
}

window.showCharacterLoreById = function(charId) {
  showCharacterLore(charId);
};

window.closeCharacterLore = function() {
  const modal = document.getElementById("characterLoreModal");
  if (modal) modal.remove();
};

function showWeaponDetail(index) {
  currentModalIndex = index;
  currentModalType = "weapon";
  const item = player.weapons[index];
  const weapon = window.getWeaponData(item.weaponId);
  const wStats = window.calculateWeaponStats(item, weapon);

  const modal = document.getElementById("weaponDetailModal");
  const content = document.getElementById("weaponDetailContent");
  if (!item || !weapon || !modal || !content) return;

  modal.classList.remove("hidden");
  content.innerHTML = `
    <div class="detail-layout weapon-layout">
      <section class="detail-visual">
        <div class="detail-image-wrap rarity-${weapon.rarity.toLowerCase()}">
          <img src="${weapon.image}" alt="${weapon.name}" class="detail-weapon-image">
        </div>
        <div class="detail-identity">
          <span class="detail-rarity rarity-${weapon.rarity.toLowerCase()}">${weapon.rarity}</span>
          <h2>${weapon.name}</h2>
          <p>${weapon.type}${weapon.owner ? ` · 专属武器` : " · 通用武器"}</p>
        </div>
      </section>
      <section class="detail-data">
        <div class="detail-title-row"><div><p>武器详情</p><h2>${weapon.name}</h2></div><span class="detail-level">Lv.${item.level}</span></div>
        <div class="detail-stars" aria-label="${item.stars} 星">${Array.from({ length: 5 }, (_, i) => `<span class="${i < item.stars ? `star-${Math.min(i + 1, 5)}` : "text-gray-500"}">★</span>`).join("")}<small>${item.stars}/5</small></div>
        <div class="detail-stat-grid">
          <div><small>攻击</small><strong>+${wStats.atk}</strong></div>
          <div><small>生命值</small><strong>+${wStats.hp}</strong></div>
          <div><small>防御</small><strong>+${wStats.def}</strong></div>
          <div><small>暴击率</small><strong>+${(wStats.critRate * 100).toFixed(0)}%</strong></div>
          <div><small>暴击伤害</small><strong>+${(wStats.critDamage * 100).toFixed(0)}%</strong></div>
        </div>
        <div class="detail-actions">
          <button onclick="window.levelUp()" class="detail-action" ${item.level >= 100 ? "disabled" : ""}>${item.level >= 100 ? "已满级" : `升级到 Lv.${item.level + 1} · ${item.level * 30} 金币`}</button>
          <button onclick="window.starUp()" class="detail-action secondary" ${item.stars >= 5 ? "disabled" : ""}>升星到 ★${Math.min(item.stars + 1, 5)}</button>
        </div>
      </section>
    </div>
  `;
  modal.querySelector(".detail-dialog")?.scrollTo(0, 0);
}

function equipWeapon() {
  if (currentModalIndex === null || currentModalType !== "char") return;
  const select = document.getElementById("equipSelect");
  const weaponUniqueId = parseInt(select.value);
  if (weaponUniqueId) {
    const alreadyEquipped = player.owned.some(c => c.equippedWeapon === weaponUniqueId);
    if (alreadyEquipped) return alert("该武器已被其他角色装备！");
  }
  player.owned[currentModalIndex].equippedWeapon = weaponUniqueId || null;
  window.saveGame();
  window.hideModal();
  window.renderInventory();
}

function levelUp() {
  if (currentModalIndex === null) return;
  let item;
  if (currentModalType === "char") item = player.owned[currentModalIndex];
  else item = player.weapons[currentModalIndex];
  if (item.level >= 100) return alert("已满级！");
  const cost = item.level * 30;
  if (player.gold < cost) return alert("金币不够！");
  player.gold -= cost;
  item.level++;
  document.getElementById("gold").textContent = player.gold;
  window.saveGame();
  if (currentModalType === "char") window.showCharacterDetail(currentModalIndex);
  else window.showWeaponDetail(currentModalIndex);
}

function starUp() {
  if (currentModalIndex === null || currentModalType !== "char") return alert("仅角色可升星！");
  const item = player.owned[currentModalIndex];
  if (item.stars >= 5) return alert("已经满星！");
  showStarUpgradeModal(currentModalIndex);
}

function showStarUpgradeModal(ownedIndex) {
  const item = player.owned[ownedIndex];
  const charData = window.getCharacterData(item.charId);
  if (!charData) return;
  const sourceCount = (player.sourcePowers && player.sourcePowers[item.charId]) || 0;

  const modal = document.createElement("div");
  modal.className = "fixed inset-0 bg-black/90 flex items-center justify-center z-[100000] p-4";
  modal.innerHTML = `
    <div class="bg-zinc-900 rounded-3xl max-w-2xl w-full border-4 border-purple-500 p-8">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-3xl font-bold text-purple-400">✨ ${charData.name} 命座升星</h3>
        <button onclick="this.closest('.fixed').remove()" class="text-4xl text-gray-400 hover:text-white">×</button>
      </div>
      
      <div class="flex gap-8">
        <!-- 左侧五星 -->
        <div class="flex flex-col items-center gap-4 w-24">
          ${[1,2,3,4,5].map(star => {
            const isLit = star <= item.stars;
            const starClass = isLit ? 'text-yellow-400 drop-shadow-[0_0_8px_#facc15]' : 'text-gray-600';
            return `<div class="text-6xl ${starClass} transition-all">★</div>`;
          }).join('')}
        </div>
        
        <!-- 右侧效果描述 (暂时留空) -->
        <div class="flex-1">
          <div class="text-xl font-bold text-purple-300 mb-4">当前星级：${item.stars} / 5</div>
          <div class="space-y-3 text-sm">
            ${[1,2,3,4,5].map(star => {
              let desc = "效果待定";
              if (star === 2) desc = "暴击率 +5%";
              else if (star === 3) desc = "暴击率 +5%，暴击伤害 +10%";
              else if (star === 4) desc = "暴击率 +5%，暴击伤害 +10%，穿透率 +8%";
              else if (star === 5) desc = "暴击率 +10%，暴击伤害 +10%，穿透率 +8%，增伤 +10%";
              const isLit = star <= item.stars;
              return `<div class="flex items-start gap-3 p-3 rounded-2xl ${isLit ? 'bg-purple-900/50 border border-purple-500' : 'bg-zinc-800'}">
                <div class="text-2xl ${isLit ? 'text-yellow-400' : 'text-gray-500'}">★</div>
                <div><div class="font-bold text-purple-200">第${star}星</div><div class="text-gray-400">${desc}</div></div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
      
      <div class="mt-8 flex items-center justify-between border-t border-zinc-700 pt-6">
        <div class="text-lg">
          可用角色源力：<span class="font-bold text-emerald-400">${sourceCount}</span> / 1
        </div>
        <div class="flex gap-4">
          <button onclick="this.closest('.fixed').remove()" class="px-8 py-3 bg-zinc-700 hover:bg-zinc-600 rounded-2xl">取消</button>
          <button id="upgradeBtn" onclick="performStarUpgrade(${ownedIndex}, this)" 
                  class="px-10 py-3 ${sourceCount >= 1 && item.stars < 5 ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-600 cursor-not-allowed'} rounded-2xl text-lg font-bold flex items-center gap-2"
                  ${sourceCount < 1 || item.stars >= 5 ? 'disabled' : ''}>
            <i class="fas fa-star"></i> 升星至 ★${item.stars + 1}
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function performStarUpgrade(ownedIndex, btn) {
  const item = player.owned[ownedIndex];
  const sourceCount = (player.sourcePowers && player.sourcePowers[item.charId]) || 0;
  if (sourceCount < 1 || item.stars >= 5) return;

  player.sourcePowers[item.charId]--;
  item.stars++;

  window.saveGame();

  // 特效
  const burst = document.createElement("div");
  burst.className = "fixed inset-0 flex items-center justify-center pointer-events-none z-[99999]";
  burst.innerHTML = `<div class="text-8xl flex gap-4 star-burst">✨★★★✨</div>`;
  document.body.appendChild(burst);

  setTimeout(() => {
    burst.remove();
    // 关闭当前模态，重新打开详情或升级界面
    document.querySelectorAll('.fixed.inset-0').forEach(m => m.remove());
    window.showCharacterDetail(ownedIndex);
  }, 800);
}

function hideModal() {
  const modalId = currentModalType === "char" ? "characterDetailModal" : "weaponDetailModal";
  document.getElementById(modalId)?.classList.add("hidden");
  currentModalIndex = null;
  currentModalType = "char";
  window.renderInventory();
}

function toggleDecomposeMode() {
  decomposeMode = !decomposeMode;
  const btn = document.getElementById("decomposeBtn");
  btn.innerHTML = decomposeMode ? `<i class="fas fa-times"></i> 退出分解` : `<i class="fas fa-recycle"></i> 分解`;
  document.getElementById("decomposeBar").classList.toggle("hidden", !decomposeMode);
  window.renderInventory();
}

function toggleSelect(checkbox) {
  const index = parseInt(checkbox.dataset.index);
  if (checkbox.checked) selected.push(index);
  else selected = selected.filter(i => i !== index);
  window.updateDecomposeBar();
}

function updateDecomposeBar() {
  const count = selected.length;
  let value = 0;
  const isChar = currentInventoryTab === 0;
  const list = isChar ? player.owned : player.weapons;
  selected.forEach(i => {
    const item = list[i];
    const data = isChar ? window.getCharacterData(item.charId) : window.getWeaponData(item.weaponId);
    value += window.decomposeValue[data.rarity];
  });
  document.getElementById("selectedCount").textContent = `已选 ${count} 个`;
  document.getElementById("decomposeValue").textContent = `预计获得 ${value} 耀星`;
}

function selectAll() {
  selected = [];
  const checkboxes = document.querySelectorAll('#inventory input[type="checkbox"]');
  const maxSelect = Math.min(checkboxes.length, 500);
  for (let i = 0; i < maxSelect; i++) {
    checkboxes[i].checked = true;
    selected.push(parseInt(checkboxes[i].dataset.index));
  }
  window.updateDecomposeBar();
}

function decomposeSelected() {
  if (selected.length === 0) return;
  if (selected.length > 500) return alert("一次最多分解500个！");
  const decomposeType = document.getElementById("decomposeType").value;
  const isChar = currentInventoryTab === 0;
  const list = isChar ? player.owned : player.weapons;
  let total = 0;
  const toRemove = [];

  selected.sort((a, b) => b - a).forEach(i => {
    const item = list[i];
    const data = isChar ? window.getCharacterData(item.charId) : window.getWeaponData(item.weaponId);
    let canDecompose = true;
    if (decomposeType === "r" && data.rarity !== "R") canDecompose = false;
    if (decomposeType === "sr" && (data.rarity !== "R" && data.rarity !== "SR")) canDecompose = false;
    if (canDecompose) {
      total += window.decomposeValue[data.rarity];
      toRemove.push(i);
    }
  });

  toRemove.forEach(i => list.splice(i, 1));
  player.yaoXing += total;
  document.getElementById("yaoXing").textContent = player.yaoXing;
  window.saveGame();
  alert(`✅ 已分解 ${toRemove.length} 个，获得 ${total} 耀星！`);
  selected = [];
  decomposeMode = false;
  document.getElementById("decomposeBar").classList.add("hidden");
  window.renderInventory();
}

function setInventoryTab(n) {
  currentInventoryTab = n;
  document.querySelectorAll('.inv-tab').forEach((b,i) => b.classList.toggle('active', i===n));
  window.renderInventory();
}

// 暴露
window.renderInventory = renderInventory;
window.sortOwned = sortOwned;
window.showCharacterDetail = showCharacterDetail;
window.showWeaponDetail = showWeaponDetail;
window.showCharacterDetailById = showCharacterDetailById;
window.showCharacterLore = showCharacterLore;
window.closeCharacterLore = window.closeCharacterLore;
window.showWeaponDetailById = showWeaponDetailById;
window.equipWeapon = equipWeapon;
window.levelUp = levelUp;
window.starUp = starUp;
window.showStarUpgradeModal = showStarUpgradeModal;
window.performStarUpgrade = performStarUpgrade;
window.hideModal = hideModal;
window.toggleDecomposeMode = toggleDecomposeMode;
window.toggleSelect = toggleSelect;
window.updateDecomposeBar = updateDecomposeBar;
window.selectAll = selectAll;
window.decomposeSelected = decomposeSelected;
window.setInventoryTab = setInventoryTab;
