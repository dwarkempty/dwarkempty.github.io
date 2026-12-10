// js/exploration.js - 探索系统、赌博、21点、扫雷（资源已全部改为耀星/强化石）
let diamondCooldownEnd = 0;   // 改名但保持变量名清晰
let goldCooldownEnd = 0;
let potionCooldownEnd = 0;    // 改名但保持变量名清晰
let currentMinesweeperScore = 0;
let minesweeperBoard = [];
let mineRows = 0, mineCols = 0, mineCount = 0;
let minesweeperGameOver = false;
let minesweeperReward = 0;

// Gambling state is kept in memory; only currency balances are persisted.
let currentGamblingTab = 0;
let currentBetCurrency = 0; // 0=耀星 1=金币 2=强化石
let currentBetAmount = 100;
let slotBusy = false;
let coinBusy = false;
let coinFlipStreak = 0;
let slotSpinTimers = [];

// Blackjack round state.
let blackjackDeck = [];
let playerHand = [];
let dealerHand = [];
let blackjackBet = 0;
let blackjackBetCurrency = 0;
let blackjackRoundActive = false;
let blackjackRoundSettled = true;

function getYaoXing() {  // 原 getDiamonds
  if (Date.now() < diamondCooldownEnd) return;
  const amount = Math.floor(Math.random() * 201) + 300;
  player.yaoXing += amount;
  document.getElementById("yaoXing").textContent = player.yaoXing;
  window.saveGame();
  const btn = document.getElementById("yaoXingBtn");
  btn.classList.add("opacity-50", "cursor-not-allowed");
  diamondCooldownEnd = Date.now() + 10000;
  const cd = document.getElementById("yaoXingCooldown");
  let timeLeft = 10;
  const timer = setInterval(() => {
    timeLeft--;
    cd.textContent = `${timeLeft}秒后可再次获取`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      btn.classList.remove("opacity-50", "cursor-not-allowed");
      cd.textContent = "";
    }
  }, 1000);
}

function getGold() {
  if (Date.now() < goldCooldownEnd) return;
  const amount = Math.floor(Math.random() * 501) + 500;
  player.gold += amount;
  document.getElementById("gold").textContent = player.gold;
  window.saveGame();
  const btn = document.getElementById("goldBtn");
  btn.classList.add("opacity-50", "cursor-not-allowed");
  goldCooldownEnd = Date.now() + 10000;
  const cd = document.getElementById("goldCooldown");
  let timeLeft = 10;
  const timer = setInterval(() => {
    timeLeft--;
    cd.textContent = `${timeLeft}秒后可再次获取`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      btn.classList.remove("opacity-50", "cursor-not-allowed");
      cd.textContent = "";
    }
  }, 1000);
}

function getReinforceStone() {  // 原 getMagicPotion
  if (Date.now() < potionCooldownEnd) return;
  const amount = Math.floor(Math.random() * 6) + 5;
  player.reinforceStone += amount;
  document.getElementById("reinforceStone").textContent = player.reinforceStone;
  window.saveGame();
  const btn = document.getElementById("reinforceStoneBtn");
  btn.classList.add("opacity-50", "cursor-not-allowed");
  potionCooldownEnd = Date.now() + 10000;
  const cd = document.getElementById("reinforceStoneCooldown");
  let timeLeft = 10;
  const timer = setInterval(() => {
    timeLeft--;
    cd.textContent = `${timeLeft}秒后可再次获取`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      btn.classList.remove("opacity-50", "cursor-not-allowed");
      cd.textContent = "";
    }
  }, 1000);
}

// ==================== Gambling ====================
const BET_RULES = [
  { field: "yaoXing", label: "耀星", min: 100, max: 5000 },
  { field: "gold", label: "金币", min: 1000, max: 50000 },
  { field: "reinforceStone", label: "强化石", min: 5, max: 100 }
];
const SLOT_SYMBOLS = ["💎", "🃏", "🔥", "🌟", "⚡", "🧊", "7️⃣", "☠️"];

function updateCurrencyDisplay() {
  ["yaoXing", "gold", "reinforceStone"].forEach((field, index) => {
    const balance = document.getElementById(field);
    const betBalance = document.getElementById(`currencyBalance${index}`);
    if (balance) balance.textContent = player[field];
    if (betBalance) betBalance.textContent = player[field];
  });
}

function getBet() {
  const rule = BET_RULES[currentBetCurrency];
  const bet = Number(document.getElementById("betAmount").value);
  if (!Number.isSafeInteger(bet) || bet < rule.min || bet > rule.max) {
    return { error: `下注范围：${rule.min}–${rule.max} ${rule.label}` };
  }
  if (player[rule.field] < bet) return { error: `${rule.label}余额不足` };
  return { bet, ...rule };
}

function setBetBusy(busy) {
  const controls = document.querySelectorAll("#betAmount, .currency-btn, #spinSlotsBtn, #startBlackjackBtn, #hitBtn, #standBtn, .coin-actions button");
  controls.forEach(control => { control.disabled = busy; });
}

function updateGameResult(elementId, message, type = "neutral") {
  const result = document.getElementById(elementId);
  if (!result) return;
  result.textContent = message;
  result.dataset.state = type;
}

function openGambling() {
  document.getElementById("gamblingModal").classList.remove("hidden");
  updateCurrencyDisplay();
  selectCurrency(currentBetCurrency);
  window.switchGamblingTab(0);
}

function hideGambling() {
  if (slotBusy) {
    clearSlotTimers();
    updateGameResult("gamblingResult", "转轴已停止，下注结果已按当前结果结算。", "neutral");
  }
  if (coinBusy) {
    coinBusy = false;
    setBetBusy(false);
  }
  // 21 点中途关闭：按弃局处理，锁定本局并复位按钮，避免下次打开时整体卡死
  if (blackjackRoundActive && !blackjackRoundSettled) forfeitBlackjack();
  document.getElementById("gamblingModal").classList.add("hidden");
}

function forfeitBlackjack() {
  blackjackRoundSettled = true;
  blackjackRoundActive = false;
  const unit = BET_RULES[blackjackBetCurrency] ? BET_RULES[blackjackBetCurrency].label : "筹码";
  updateGameResult("blackjackResult", `本局已弃置，赌注 ${blackjackBet} ${unit} 不退还`, "lose");
  document.getElementById("hitBtn").disabled = true;
  document.getElementById("standBtn").disabled = true;
  document.getElementById("startBlackjackBtn").disabled = false;
  setBetBusy(false);
  window.saveGame();
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !document.getElementById("gamblingModal").classList.contains("hidden")) {
    hideGambling();
  }
});

function switchGamblingTab(n) {
  if (!Number.isInteger(n) || n < 0 || n > 2) return;
  currentGamblingTab = n;
  document.querySelectorAll(".gambling-tab").forEach((button, index) => {
    const active = index === n;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  if (n !== 0 && slotBusy) return;
  document.getElementById("slotPanel").classList.toggle("hidden", n !== 0);
  document.getElementById("blackjackPanel").classList.toggle("hidden", n !== 1);
  document.getElementById("coinFlipPanel").classList.toggle("hidden", n !== 2);
  updateCurrencyDisplay();
  setBetBusy(slotBusy || coinBusy || blackjackRoundActive);
}

function selectCurrency(n) {
  if (!Number.isInteger(n) || !BET_RULES[n] || slotBusy || coinBusy || blackjackRoundActive) return;
  currentBetCurrency = n;
  document.querySelectorAll(".currency-btn").forEach((button, index) => {
    const active = index === n;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const betInput = document.getElementById("betAmount");
  betInput.min = BET_RULES[n].min;
  betInput.max = BET_RULES[n].max;
  betInput.value = Math.max(BET_RULES[n].min, Math.min(Number(betInput.value) || BET_RULES[n].min, BET_RULES[n].max));
}

function debitBet(bet) {
  player[bet.field] -= bet.bet;
  updateCurrencyDisplay();
  window.saveGame();
}

function creditBet(bet, amount) {
  player[bet.field] += amount;
  updateCurrencyDisplay();
  window.saveGame();
}

function clearSlotTimers() {
  slotSpinTimers.forEach(timer => clearTimeout(timer));
  slotSpinTimers = [];
  if (!slotBusy) return;
  slotBusy = false;
  document.querySelectorAll(".slot-reel").forEach(reel => {
    reel.classList.remove("is-spinning");
    reel.textContent = reel.dataset.final || "✦";
  });
  const button = document.getElementById("spinSlotsBtn");
  if (button) button.textContent = "再转一次";
  setBetBusy(false);
}

function spinSlots() {
  if (slotBusy || blackjackRoundActive || coinBusy) return;
  const bet = getBet();
  if (bet.error) return updateGameResult("gamblingResult", bet.error, "error");

  slotBusy = true;
  setBetBusy(true);
  debitBet(bet);
  const results = Array.from({ length: 3 }, () => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
  const reels = results.map((_, index) => document.getElementById(`slotReel${index}`));
  const spinButton = document.getElementById("spinSlotsBtn");
  if (spinButton) spinButton.textContent = "转轴中…";
  reels.forEach((reel, index) => {
    reel.classList.remove("is-stopped", "is-win");
    reel.classList.add("is-spinning");
    reel.dataset.final = results[index];
    reel.textContent = "✦";
  });
  updateGameResult("gamblingResult", "转轴启动，逐个揭晓…", "pending");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  results.forEach((symbol, index) => {
    const timer = setTimeout(() => {
      const reel = reels[index];
      if (!reel?.isConnected) return;
      reel.classList.remove("is-spinning");
      reel.classList.add("is-stopped");
      reel.textContent = symbol;
      if (index !== results.length - 1) return;
      const multiplier = getSlotMultiplier(results);
      const payout = bet.bet * multiplier;
      if (payout > 0) creditBet(bet, payout);
      const outcome = multiplier === 0
        ? (results.every(item => item === "☠️") ? `骷髅三连！损失 ${bet.bet} ${bet.label}` : `未中奖，损失 ${bet.bet} ${bet.label}`)
        : `中奖 ×${multiplier}，返还 ${payout} ${bet.label}`;
      reels.forEach(item => item?.classList.toggle("is-win", multiplier > 0 && item.textContent === item.dataset.final));
      updateGameResult("gamblingResult", outcome, multiplier > 0 ? "win" : "lose");
      if (spinButton) spinButton.textContent = "再转一次";
      slotBusy = false;
      setBetBusy(false);
    }, reducedMotion ? 0 : 850 + index * 520);
    slotSpinTimers.push(timer);
  });
}

function getSlotMultiplier(results) {
  if (results.every(symbol => symbol === results[0])) {
    if (results[0] === "☠️") return 0;
    return results[0] === "7️⃣" ? 5 : 3;
  }
  return new Set(results).size < results.length ? 2 : 0;
}

// ==================== 21点 ====================
function createDeck() {
  const suits = ["♠", "♥", "♦", "♣"];
  const values = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
  const deck = suits.flatMap(suit => values.map(value => ({ suit, value })));
  for (let index = deck.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

function cardValue(card) {
  if (['J','Q','K'].includes(card.value)) return 10;
  if (card.value === 'A') return 11;
  return parseInt(card.value);
}

function handScore(hand) {
  let score = 0;
  let aces = 0;
  for (let card of hand) {
    let val = cardValue(card);
    if (val === 11) aces++;
    score += val;
  }
  while (score > 21 && aces > 0) {
    score -= 10;
    aces--;
  }
  return score;
}

function renderCard(card, isBack = false) {
  if (isBack) return '<div class="playing-card card-back" aria-label="暗牌">✦</div>';
  if (!card?.value) return '<div class="playing-card" aria-hidden="true">?</div>';
  const red = card.suit === "♥" || card.suit === "♦";
  return `<div class="playing-card ${red ? "is-red" : ""}" aria-label="${card.value}${card.suit}"><b>${card.value}</b><span>${card.suit}</span></div>`;
}

function revealDealerHand() {
  document.getElementById("dealerCards").innerHTML = dealerHand.map(card => renderCard(card)).join("");
  document.getElementById("dealerScore").textContent = `得分：${handScore(dealerHand)}`;
}

function startBlackjack() {
  if (blackjackRoundActive || slotBusy || coinBusy) return;
  const bet = getBet();
  if (bet.error) return updateGameResult("blackjackResult", bet.error, "error");
  blackjackBet = bet.bet;
  blackjackBetCurrency = currentBetCurrency;
  blackjackRoundSettled = false;
  blackjackRoundActive = true;
  debitBet(bet);
  blackjackDeck = createDeck();
  playerHand = [blackjackDeck.pop(), blackjackDeck.pop()];
  dealerHand = [blackjackDeck.pop(), blackjackDeck.pop()];
  document.getElementById("dealerCards").innerHTML = renderCard(dealerHand[0]) + renderCard(null, true);
  document.getElementById("playerCards").innerHTML = playerHand.map(card => renderCard(card)).join("");
  document.getElementById("playerScore").textContent = `得分：${handScore(playerHand)}`;
  document.getElementById("dealerScore").textContent = `明牌：${cardValue(dealerHand[0])}`;
  document.getElementById("blackjackBetInfo").textContent = `本局下注：${bet.bet} ${bet.label} · 庄家软17停牌`;
  updateGameResult("blackjackResult", "请选择要牌或停牌", "pending");
  setBetBusy(true);
  document.getElementById("hitBtn").disabled = false;
  document.getElementById("standBtn").disabled = false;
  document.getElementById("startBlackjackBtn").disabled = true;

  const playerNatural = handScore(playerHand) === 21;
  const dealerNatural = handScore(dealerHand) === 21;
  if (playerNatural || dealerNatural) {
    revealDealerHand();
    if (playerNatural && dealerNatural) endBlackjack("push");
    else if (playerNatural) endBlackjack("natural");
    else endBlackjack("lose");
  }
}

function hitBlackjack() {
  if (!blackjackRoundActive || blackjackRoundSettled) return;
  if (!blackjackDeck.length) blackjackDeck = createDeck();
  playerHand.push(blackjackDeck.pop());
  document.getElementById("playerCards").innerHTML = playerHand.map(card => renderCard(card)).join("");
  const score = handScore(playerHand);
  document.getElementById("playerScore").textContent = `得分：${score}`;
  if (score > 21) {
    revealDealerHand();
    endBlackjack("lose");
  } else if (score === 21) {
    standBlackjack();
  }
}

function standBlackjack() {
  if (!blackjackRoundActive || blackjackRoundSettled) return;
  while (handScore(dealerHand) < 17) {
    if (!blackjackDeck.length) blackjackDeck = createDeck();
    dealerHand.push(blackjackDeck.pop());
  }
  revealDealerHand();
  const playerScore = handScore(playerHand);
  const dealerScore = handScore(dealerHand);
  if (dealerScore > 21 || playerScore > dealerScore) endBlackjack("win");
  else if (playerScore === dealerScore) endBlackjack("push");
  else endBlackjack("lose");
}

function endBlackjack(outcome) {
  if (blackjackRoundSettled) return;
  blackjackRoundSettled = true;
  blackjackRoundActive = false;
  const unit = BET_RULES[blackjackBetCurrency].label;
  if (outcome === "push") {
    player[BET_RULES[blackjackBetCurrency].field] += blackjackBet;
    updateCurrencyDisplay();
    updateGameResult("blackjackResult", `平局，退还 ${blackjackBet} ${unit}`, "push");
  } else if (outcome === "win" || outcome === "natural") {
    const multiplier = outcome === "natural" ? 2.5 : 2;
    const payout = Math.floor(blackjackBet * multiplier);
    player[BET_RULES[blackjackBetCurrency].field] += payout;
    updateCurrencyDisplay();
    updateGameResult("blackjackResult", `${outcome === "natural" ? "Blackjack！" : "胜出！"}返还 ${payout} ${unit}（${multiplier}×）`, "win");
  } else {
    const busted = handScore(playerHand) > 21;
    const reason = busted ? "爆牌" : "点数落后";
    updateGameResult("blackjackResult", `${reason}，损失 ${blackjackBet} ${unit}`, "lose");
  }
  document.getElementById("hitBtn").disabled = true;
  document.getElementById("standBtn").disabled = true;
  document.getElementById("startBlackjackBtn").disabled = false;
  setBetBusy(false);
  window.saveGame();
}

// ==================== 扫雷 ====================
function openMinesweeper() {
  document.getElementById("minesweeperModal").classList.remove("hidden");
  window.startMinesweeper(8,8,10);
}

function hideMinesweeper() {
  document.getElementById("minesweeperModal").classList.add("hidden");
  currentMinesweeperScore = 0;
  minesweeperReward = 0;
  minesweeperGameOver = false;
}

// 奖励只按「当前正确标记的雷数」实时计算，取消标记会同步扣回，避免反复插旗刷奖励
function refreshMinesweeperReward() {
  let correct = 0;
  let flagged = 0;
  for (let r = 0; r < mineRows; r++) {
    for (let c = 0; c < mineCols; c++) {
      const cell = minesweeperBoard[r][c];
      if (!cell.flagged) continue;
      flagged++;
      if (cell.mine) correct++;
    }
  }
  minesweeperReward = 1000 + correct * 500;
  const scoreEl = document.getElementById("mineScore");
  if (scoreEl) scoreEl.textContent = `预计 ${minesweeperReward} 耀星 · 已标记 ${correct}/${mineCount} 雷`;
  const remainEl = document.getElementById("mineCount");
  if (remainEl) remainEl.textContent = Math.max(0, mineCount - flagged);
}

function startMinesweeper(rows = 8, cols = 8, mines = 10) {
  mineRows = rows; mineCols = cols; mineCount = mines;
  currentMinesweeperScore = 0;
  minesweeperReward = 1000;
  minesweeperGameOver = false;
  const scoreEl = document.getElementById("mineScore");
  if (scoreEl) scoreEl.textContent = `预计 1000 耀星 · 已标记 0/${mines} 雷`;
  minesweeperBoard = Array(rows).fill().map(() => Array(cols).fill().map(() => ({revealed: false, mine: false, flagged: false, adjacent: 0})));
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!minesweeperBoard[r][c].mine) { minesweeperBoard[r][c].mine = true; placed++; }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (minesweeperBoard[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && minesweeperBoard[nr][nc].mine) count++;
      }
      minesweeperBoard[r][c].adjacent = count;
    }
  }
  window.renderMinesweeperBoard();
}

function renderMinesweeperBoard() {
  const boardEl = document.getElementById("minesweeperBoard");
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = `repeat(${mineCols}, 42px)`;
  for (let r = 0; r < mineRows; r++) {
    for (let c = 0; c < mineCols; c++) {
      const cell = document.createElement("div");
      cell.className = `ms-cell ms-unrevealed border border-gray-400 hover:bg-gray-500 rounded cursor-pointer flex items-center justify-center text-xl font-bold explore-cell`;
      cell.dataset.r = r; cell.dataset.c = c;
      cell.addEventListener("click", window.handleMineClick);
      cell.addEventListener("contextmenu", (e) => { e.preventDefault(); window.handleMineFlag(r, c); });
      boardEl.appendChild(cell);
    }
  }
}

function handleMineClick(e) {
  if (minesweeperGameOver) return;
  const r = parseInt(e.target.dataset.r);
  const c = parseInt(e.target.dataset.c);
  const cellData = minesweeperBoard[r][c];
  if (cellData.revealed || cellData.flagged) return;
  if (cellData.mine) {
    minesweeperGameOver = true;
    alert("💥 踩雷了！游戏结束，奖励清零");
    window.hideMinesweeper();
    return;
  }
  window.floodFill(r, c);
  window.checkWin();
}

function floodFill(r, c) {
  if (r < 0 || r >= mineRows || c < 0 || c >= mineCols) return;
  const cellData = minesweeperBoard[r][c];
  if (cellData.revealed || cellData.flagged || cellData.mine) return;
  cellData.revealed = true;
  const cellEl = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  if (cellEl) {
    cellEl.classList.remove("ms-unrevealed");
    cellEl.classList.add("ms-revealed-safe");
    if (cellData.adjacent > 0) {
      cellEl.textContent = cellData.adjacent;
      cellEl.style.color = ["#1565c0","#2e7d32","#c62828","#6a1b9a","#bf360c","#00695c","#212121","#4e342e"][cellData.adjacent-1];
    }
  }
  if (cellData.adjacent === 0) {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      window.floodFill(r + dr, c + dc);
    }
  }
}

function handleMineFlag(r, c) {
  if (minesweeperGameOver) return;
  const cellData = minesweeperBoard[r][c];
  if (cellData.revealed) return;
  cellData.flagged = !cellData.flagged;
  const cellEl = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  if (cellEl) cellEl.textContent = cellData.flagged ? "🚩" : "";
  refreshMinesweeperReward();
}

function checkWin() {
  let safeCellsLeft = 0;
  let allMinesFlagged = true;
  for (let r = 0; r < mineRows; r++) {
    for (let c = 0; c < mineCols; c++) {
      const cell = minesweeperBoard[r][c];
      if (!cell.mine && !cell.revealed) safeCellsLeft++;
      if (cell.mine && !cell.flagged) allMinesFlagged = false;
    }
  }
  if (safeCellsLeft === 0 || allMinesFlagged) {  // 新增：标记完所有雷也胜利
    minesweeperGameOver = true;
    player.yaoXing += minesweeperReward;
    document.getElementById("yaoXing").textContent = player.yaoXing;
    window.saveGame();
    alert(`🎉 扫雷胜利！获得 ${minesweeperReward} 耀星`);
    window.hideMinesweeper();
  }
}

function stopMinesweeper() {
  if (minesweeperGameOver) return;
  let safeCellsLeft = 0;
  for (let r = 0; r < mineRows; r++) {
    for (let c = 0; c < mineCols; c++) {
      if (!minesweeperBoard[r][c].mine && !minesweeperBoard[r][c].revealed) safeCellsLeft++;
    }
  }
  if (safeCellsLeft === 0) {
    refreshMinesweeperReward();
    player.yaoXing += minesweeperReward;
    document.getElementById("yaoXing").textContent = player.yaoXing;
    window.saveGame();
    alert(`🎉 扫雷胜利！获得 ${minesweeperReward} 耀星`);
  } else {
    alert("中途退出，奖励清零");
  }
  window.hideMinesweeper();
}

// ====================== 动态生成探索按钮 ======================
function renderExplorationButtons() {
  const grid = document.getElementById("explorationGrid");
  grid.innerHTML = `
    <button onclick="getYaoXing()" id="yaoXingBtn" class="bg-emerald-600 hover:bg-emerald-700 p-8 rounded-3xl flex flex-col items-center gap-4 transition btn-hover">
      <i class="fas fa-gem text-6xl"></i>
      <div class="text-3xl font-bold">获取耀星</div>
      <div class="text-emerald-200">300~500耀星</div>
      <div id="yaoXingCooldown" class="text-xs text-emerald-300"></div>
    </button>
    <button onclick="getGold()" id="goldBtn" class="bg-yellow-600 hover:bg-yellow-700 p-8 rounded-3xl flex flex-col items-center gap-4 transition btn-hover">
      <i class="fas fa-coins text-6xl"></i>
      <div class="text-3xl font-bold">获取金币</div>
      <div class="text-yellow-200">500~1000金币</div>
      <div id="goldCooldown" class="text-xs text-yellow-300"></div>
    </button>
    <button onclick="getReinforceStone()" id="reinforceStoneBtn" class="bg-teal-600 hover:bg-teal-700 p-8 rounded-3xl flex flex-col items-center gap-4 transition btn-hover">
      <i class="fas fa-gem text-6xl"></i>
      <div class="text-3xl font-bold">获取强化石</div>
      <div class="text-teal-200">5~10强化石</div>
      <div id="reinforceStoneCooldown" class="text-xs text-teal-300"></div>
    </button>
    <button onclick="openGambling()" class="bg-purple-600 hover:bg-purple-700 p-8 rounded-3xl flex flex-col items-center gap-4 transition btn-hover">
      <i class="fas fa-dice text-6xl"></i>
      <div class="text-3xl font-bold">赌博</div>
      <div class="text-purple-200">老虎机 / 21点 / 硬币翻转</div>
    </button>
    <button onclick="openMinesweeper()" class="bg-red-600 hover:bg-red-700 p-8 rounded-3xl flex flex-col items-center gap-4 transition btn-hover">
      <i class="fas fa-bomb text-6xl"></i>
      <div class="text-3xl font-bold">扫雷</div>
      <div class="text-red-200">标记雷获胜后统一结算</div>
    </button>
  `;
}

// ====================== 暴露 ======================
window.getYaoXing = getYaoXing;
window.getGold = getGold;
window.getReinforceStone = getReinforceStone;
window.openGambling = openGambling;
window.hideGambling = hideGambling;
window.switchGamblingTab = switchGamblingTab;
window.selectCurrency = selectCurrency;
window.spinSlots = spinSlots;
window.startBlackjack = startBlackjack;
window.hitBlackjack = hitBlackjack;
window.standBlackjack = standBlackjack;
window.endBlackjack = endBlackjack;
window.openMinesweeper = openMinesweeper;
window.hideMinesweeper = hideMinesweeper;
window.startMinesweeper = startMinesweeper;
window.renderMinesweeperBoard = renderMinesweeperBoard;
window.handleMineClick = handleMineClick;
window.floodFill = floodFill;
window.handleMineFlag = handleMineFlag;
window.checkWin = checkWin;

// Coin flip uses the same bet limits and currency purse as the other games.
function coinFlip(side) {
  if (!['heads', 'tails'].includes(side) || coinBusy || slotBusy || blackjackRoundActive) return;
  const bet = getBet();
  if (bet.error) return updateGameResult("coinResult", bet.error, "error");
  coinBusy = true;
  setBetBusy(true);
  debitBet(bet);
  const result = Math.random() < 0.5 ? "heads" : "tails";
  const isWin = result === side;
  const display = document.getElementById("coinDisplay");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  display.classList.toggle("is-tails", result === "tails");
  display.classList.toggle("is-flipping", !reducedMotion);
  display.textContent = result === "heads" ? "正面" : "反面";

  const resolveFlip = () => {
    display.classList.remove("is-flipping");
    if (isWin) {
      coinFlipStreak = Math.min(7, coinFlipStreak + 1);
      const multiplier = Math.min(5, 2 + (coinFlipStreak - 1) * .5);
      const payout = Math.floor(bet.bet * multiplier);
      creditBet(bet, payout);
      updateGameResult("coinResult", `猜中！连胜 ${coinFlipStreak} 次，返还 ${payout} ${bet.label}（${multiplier}×）`, "win");
    } else {
      coinFlipStreak = 0;
      updateGameResult("coinResult", `结果是${result === "heads" ? "正面" : "反面"}，损失 ${bet.bet} ${bet.label}，连胜中断`, "lose");
    }
    document.getElementById("coinStreak").textContent = `连胜：${coinFlipStreak} · 最高返还 5 倍`;
    coinBusy = false;
    setBetBusy(false);
    window.saveGame();
  };
  if (reducedMotion) resolveFlip();
  else setTimeout(resolveFlip, 720);
}
window.coinFlip = coinFlip;
window.stopMinesweeper = stopMinesweeper;
window.renderExplorationButtons = renderExplorationButtons;
