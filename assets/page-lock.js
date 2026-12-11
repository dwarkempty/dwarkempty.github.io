/*
 * 页面访问锁
 * ---------------------------------------------------------------
 * 用法：在需要加锁的页面 <head> 里、所有样式之前引入本脚本
 *   <script src="../assets/page-lock.js"></script>
 *
 * 密码只以 SHA-256 摘要形式存在（下方 GATE_HASH），源码中不出现明文。
 * 校验在前端完成，属于「门」而不是「保险箱」——能挡住随手翻页面的人，
 * 挡不住直接请求文件内容（静态站点的固有限制）。
 *
 * 解锁状态记在 sessionStorage：同一标签页刷新不用重输，关掉浏览器就重新上锁。
 */
(function () {
  'use strict';

  // 站点加锁页面
  var GATE_HASH = 'b37c5beba77d6a640487a8dae4e3ebc6595864af2ccd2e55c494c604606c39e5';
  var STORAGE_KEY = 'dwk:gate';
  var MAX_TRIES = 5;          // 连错几次开始冷却
  var COOLDOWN_MS = 30000;    // 冷却时长

  var unlockKey = null;

  function isUnlocked() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === GATE_HASH;
    } catch (e) {
      return false;
    }
  }

  function markUnlocked() {
    try { sessionStorage.setItem(STORAGE_KEY, GATE_HASH); } catch (e) { /* 隐私模式忽略 */ }
  }

  async function sha256(text) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      var buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }
    // 极少数环境（file:// 打开）会没有 SubtleCrypto，直接拒绝放行
    return '';
  }

  // 已解锁：什么都不做，页面照常渲染
  if (isUnlocked()) return;

  // 未解锁：立刻藏住正文，避免内容闪一下
  document.documentElement.classList.add('dwk-gate-locked');

  var style = document.createElement('style');
  style.id = 'dwk-gate-style';
  style.textContent = [
    'html.dwk-gate-locked body { visibility: hidden !important; }',
    'html.dwk-gate-locked { background: #0d0f14; }',
    '.dwk-gate {',
    '  position: fixed; inset: 0; z-index: 2147483000;',
    '  display: flex; align-items: center; justify-content: center;',
    '  padding: 24px; visibility: visible;',
    '  font-family: "Segoe UI", "Microsoft YaHei", system-ui, sans-serif;',
    '  background: radial-gradient(120% 120% at 50% 0%, #1b2230 0%, #0b0d12 58%, #07080c 100%);',
    '  color: #eef2f8;',
    '}',
    '.dwk-gate::after {',
    '  position: absolute; inset: 0; content: ""; pointer-events: none;',
    '  background-image: radial-gradient(rgb(255 255 255 / 8%) 1px, transparent 1px);',
    '  background-size: 26px 26px; opacity: .5;',
    '}',
    '.dwk-gate-card {',
    '  position: relative; z-index: 1; width: min(360px, 100%);',
    '  padding: 30px 26px 24px; border: 1px solid rgb(255 255 255 / 12%);',
    '  border-radius: 16px; background: rgb(18 22 30 / 82%);',
    '  box-shadow: 0 24px 60px rgb(0 0 0 / 45%);',
    '  backdrop-filter: blur(14px); text-align: center;',
    '}',
    '.dwk-gate-mark {',
    '  width: 46px; height: 46px; margin: 0 auto 14px; border-radius: 50%;',
    '  display: grid; place-items: center;',
    '  border: 1px solid rgb(255 255 255 / 18%);',
    '  background: radial-gradient(circle at 34% 30%, rgb(255 255 255 / 22%), rgb(255 255 255 / 4%));',
    '}',
    '.dwk-gate-mark svg { width: 21px; height: 21px; color: #cbd8ea; }',
    '.dwk-gate h2 { margin: 0 0 6px; font-size: 17px; font-weight: 600; letter-spacing: .02em; }',
    '.dwk-gate p { margin: 0 0 18px; color: #93a1b5; font-size: 13px; line-height: 1.7; }',
    '.dwk-gate input {',
    '  width: 100%; padding: 11px 13px; border-radius: 10px;',
    '  border: 1px solid rgb(255 255 255 / 16%); background: rgb(0 0 0 / 32%);',
    '  color: #f2f6fb; font-size: 15px; letter-spacing: .18em;',
    '  outline: none; transition: border-color .18s ease, box-shadow .18s ease;',
    '}',
    '.dwk-gate input:focus { border-color: #7fb4d8; box-shadow: 0 0 0 3px rgb(127 180 216 / 18%); }',
    '.dwk-gate button {',
    '  width: 100%; margin-top: 10px; padding: 11px 14px; border: 0; border-radius: 10px;',
    '  background: linear-gradient(180deg, #cfe3f3, #a7c4dd); color: #0d1520;',
    '  font-size: 14px; font-weight: 700; letter-spacing: .04em; cursor: pointer;',
    '  transition: filter .18s ease, transform .18s ease;',
    '}',
    '.dwk-gate button:hover { filter: brightness(1.05); transform: translateY(-1px); }',
    '.dwk-gate button:disabled { opacity: .55; cursor: not-allowed; transform: none; }',
    '.dwk-gate-msg { min-height: 20px; margin: 12px 0 0; color: #ff9c9c; font-size: 12.5px; }',
    '.dwk-gate-note { margin: 14px 0 0; color: #63718a; font-size: 11.5px; letter-spacing: .04em; }',
    '.dwk-gate-card.is-shaking { animation: dwkGateShake .4s ease; }',
    '@keyframes dwkGateShake {',
    '  0%, 100% { transform: translateX(0); }',
    '  20% { transform: translateX(-7px); } 40% { transform: translateX(6px); }',
    '  60% { transform: translateX(-4px); } 80% { transform: translateX(3px); }',
    '}',
    '@media (prefers-reduced-motion: reduce) { .dwk-gate-card.is-shaking { animation: none; } }'
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);

  function buildGate() {
    var gate = document.createElement('div');
    gate.className = 'dwk-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'dwkGateTitle');
    gate.innerHTML = [
      '<div class="dwk-gate-card">',
      '  <div class="dwk-gate-mark" aria-hidden="true">',
      '    <svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="10.5" width="15" height="10" rx="2.4" stroke="currentColor" stroke-width="1.6"/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="15.4" r="1.3" fill="currentColor"/></svg>',
      '  </div>',
      '  <h2 id="dwkGateTitle">这是主人的私人区域</h2>',
      '  <p>输入访问密码后继续</p>',
      '  <input type="password" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="访问密码" maxlength="32">',
      '  <button type="button">进入</button>',
      '  <p class="dwk-gate-msg" role="status" aria-live="polite"></p>',
      '</div>'
    ].join('\n');
    return gate;
  }

  function mount() {
    var gate = buildGate();
    document.body.appendChild(gate);

    var card = gate.querySelector('.dwk-gate-card');
    var input = gate.querySelector('input');
    var button = gate.querySelector('button');
    var msg = gate.querySelector('.dwk-gate-msg');
    var tries = 0;
    var lockedUntil = 0;

    setTimeout(function () { input.focus(); }, 60);

    async function submit() {
      var now = Date.now();
      if (now < lockedUntil) {
        msg.textContent = '尝试过于频繁，请稍后再试';
        return;
      }
      var value = input.value.trim();
      if (!value) return;

      button.disabled = true;
      msg.textContent = '';
      var digest = await sha256(value);
      button.disabled = false;

      if (digest && digest === GATE_HASH) {
        markUnlocked();
        document.documentElement.classList.remove('dwk-gate-locked');
        gate.remove();
        var st = document.getElementById('dwk-gate-style');
        if (st) st.remove();
        return;
      }

      tries += 1;
      input.value = '';
      input.focus();
      card.classList.remove('is-shaking');
      void card.offsetWidth;
      card.classList.add('is-shaking');

      if (tries >= MAX_TRIES) {
        tries = 0;
        lockedUntil = Date.now() + COOLDOWN_MS;
        msg.textContent = '错误次数过多，请 30 秒后再试';
        var left = Math.ceil(COOLDOWN_MS / 1000);
        button.disabled = true;
        var timer = setInterval(function () {
          left -= 1;
          if (left <= 0) {
            clearInterval(timer);
            button.disabled = false;
            msg.textContent = '';
            input.focus();
          } else {
            msg.textContent = '错误次数过多，请 ' + left + ' 秒后再试';
          }
        }, 1000);
      } else {
        msg.textContent = '密码不正确';
      }
    }

    button.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') submit();
    });
  }

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount);
  }
})();
