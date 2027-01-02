/* 站点特效：鼠标粒子拖尾 + 点击涟漪迸发
 * 设置保存在 localStorage('dwk:effects')，所有页面共用同一份开关。
 * 通过 <script src="assets/site-effects.js" defer></script> 引入即可，无需其他依赖。
 */
(function () {
  "use strict";

  var STORE_KEY = "dwk:effects";
  var DEFAULTS = { trail: true, click: true };
  var PALETTE = ["#f9a8d4", "#ffd7ea", "#b2d6ba", "#c4b5fd", "#fde68a"];

  function readSettings() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      var parsed = JSON.parse(raw);
      return {
        trail: typeof parsed.trail === "boolean" ? parsed.trail : DEFAULTS.trail,
        click: typeof parsed.click === "boolean" ? parsed.click : DEFAULTS.click
      };
    } catch (error) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function writeSettings(next) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch (error) {
      /* 隐私模式写不进去就只在本次会话生效 */
    }
  }

  var settings = readSettings();
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) settings = { trail: false, click: false };

  // ---------- canvas 层 ----------
  var canvas = document.createElement("canvas");
  canvas.className = "dwk-fx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext("2d");
  var particles = [];
  var rings = [];
  var rafId = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var styleInjected = false;

  function ensureStyle() {
    if (styleInjected) return;
    styleInjected = true;
    var style = document.createElement("style");
    style.id = "dwkFxStyles";
    style.textContent = PANEL_CSS;
    document.head.appendChild(style);
  }

  function ensureCanvas() {
    ensureStyle();
    if (!canvas.isConnected) {
      document.body.appendChild(canvas);
      sizeCanvas();
    }
  }

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnTrail(x, y) {
    var count = Math.random() < 0.45 ? 2 : 1;
    for (var i = 0; i < count; i++) {
      particles.push({
        x: x + rand(-4, 4),
        y: y + rand(-4, 4),
        vx: rand(-0.35, 0.35),
        vy: rand(-0.45, 0.15),
        size: rand(2.1, 4.4),
        life: 0,
        maxLife: rand(520, 900),
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        glow: rand(4, 9)
      });
    }
  }

  function spawnBurst(x, y) {
    var count = 14;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
      var speed = rand(0.9, 3.1);
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: rand(2, 4.2),
        life: 0,
        maxLife: rand(420, 700),
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        glow: rand(5, 10)
      });
    }
    rings.push({ x: x, y: y, life: 0, maxLife: 460, radius: 3, color: PALETTE[0] });
  }

  var lastTime = 0;

  function tick(now) {
    rafId = 0;
    var dt = lastTime ? Math.min(now - lastTime, 48) : 16;
    lastTime = now;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      var k = p.life / p.maxLife;
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      p.vy += 0.012 * (dt / 16);
      p.vx *= 0.995;
      var alpha = (1 - k) * 0.9;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = p.glow;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - k * 0.55), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (var j = rings.length - 1; j >= 0; j--) {
      var ring = rings[j];
      ring.life += dt;
      if (ring.life >= ring.maxLife) {
        rings.splice(j, 1);
        continue;
      }
      var rk = ring.life / ring.maxLife;
      ctx.save();
      ctx.globalAlpha = (1 - rk) * 0.55;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2 * (1 - rk) + 0.4;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius + rk * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (particles.length || rings.length) {
      schedule();
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      lastTime = 0;
    }
  }

  // ---------- 输入监听 ----------
  var lastX = null;
  var lastY = null;

  document.addEventListener(
    "pointermove",
    function (event) {
      if (!settings.trail || event.pointerType === "touch") return;
      var x = event.clientX;
      var y = event.clientY;
      if (lastX !== null) {
        var dx = x - lastX;
        var dy = y - lastY;
        if (dx * dx + dy * dy < 26) return;
      }
      lastX = x;
      lastY = y;
      ensureCanvas();
      spawnTrail(x, y);
      schedule();
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerdown",
    function (event) {
      if (!settings.click) return;
      ensureCanvas();
      spawnBurst(event.clientX, event.clientY);
      schedule();
    },
    { passive: true }
  );

  window.addEventListener("resize", function () {
    if (canvas.isConnected) sizeCanvas();
  });

  // ---------- 设置面板 ----------
  var PANEL_CSS = [
    ".dwk-fx-canvas{position:fixed;inset:0;display:block;width:100%;height:100%;pointer-events:none;z-index:8999}",
    ".dwk-fx-btn{position:fixed;left:18px;bottom:18px;z-index:9000;width:42px;height:42px;display:grid;place-items:center;",
    "border:1px solid rgba(255,255,255,.22);border-radius:50%;background:rgba(14,22,20,.62);color:#fff4e5;font-size:18px;",
    "line-height:1;cursor:pointer;backdrop-filter:blur(10px);box-shadow:0 10px 26px rgba(0,0,0,.35);opacity:.72;",
    "transition:opacity .2s ease,transform .2s ease,background-color .2s ease}",
    ".dwk-fx-btn:hover,.dwk-fx-btn:focus-visible{opacity:1;transform:translateY(-2px);background:rgba(30,42,38,.85);outline:none}",
    ".dwk-fx-panel{position:fixed;left:18px;bottom:70px;z-index:9001;width:266px;padding:16px 16px 14px;border:1px solid rgba(255,255,255,.16);",
    "border-radius:16px;background:rgba(17,26,24,.92);color:#fff;backdrop-filter:blur(16px);box-shadow:0 22px 60px rgba(0,0,0,.5);",
    "font:14px/1.5 'Segoe UI','Microsoft YaHei',sans-serif;transform-origin:left bottom;opacity:0;pointer-events:none;",
    "transform:translateY(8px) scale(.97);transition:opacity .18s ease,transform .18s ease}",
    ".dwk-fx-panel.is-open{opacity:1;pointer-events:auto;transform:none}",
    ".dwk-fx-panel h3{margin:0 0 2px;font-size:15px;letter-spacing:.4px}",
    ".dwk-fx-panel .dwk-fx-hint{margin:0 0 12px;color:#fff;opacity:.55;font-size:12px}",
    ".dwk-fx-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid rgba(255,255,255,.08)}",
    ".dwk-fx-row span{font-size:13px}",
    ".dwk-fx-switch{position:relative;flex:none;width:44px;height:24px;border:1px solid rgba(255,255,255,.24);border-radius:999px;",
    "background:rgba(255,255,255,.1);cursor:pointer;transition:background-color .18s ease,border-color .18s ease}",
    ".dwk-fx-switch::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#e9ecef;",
    "transition:transform .18s ease,background-color .18s ease}",
    ".dwk-fx-switch[aria-checked='true']{background:#f9a8d4;border-color:#f9a8d4}",
    ".dwk-fx-switch[aria-checked='true']::after{transform:translateX(20px);background:#241a2a}",
    ".dwk-fx-switch:focus-visible{outline:2px solid #ffe0b7;outline-offset:3px}",
    ".dwk-fx-foot{margin:12px 0 0;color:#fff;opacity:.45;font-size:11px}",
    "@media (max-width:420px){.dwk-fx-panel{width:calc(100vw - 36px)}}"
  ].join("");

  function injectPanel() {
    if (document.getElementById("dwkFxButton")) return;
    ensureStyle();

    var button = document.createElement("button");
    button.id = "dwkFxButton";
    button.className = "dwk-fx-btn";
    button.type = "button";
    button.title = "外观与特效设置";
    button.setAttribute("aria-label", "外观与特效设置");
    button.setAttribute("aria-expanded", "false");
    button.textContent = "✦";

    var panel = document.createElement("div");
    panel.id = "dwkFxPanel";
    panel.className = "dwk-fx-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "外观与特效设置");
    panel.innerHTML = [
      "<h3>外观与特效</h3>",
      "<p class='dwk-fx-hint'>设置会保存在本机，对所有页面生效</p>",
      "<div class='dwk-fx-row'><span>鼠标粒子拖尾</span>",
      "<button class='dwk-fx-switch' type='button' role='switch' data-key='trail' aria-label='鼠标粒子拖尾'></button></div>",
      "<div class='dwk-fx-row'><span>点击迸发特效</span>",
      "<button class='dwk-fx-switch' type='button' role='switch' data-key='click' aria-label='点击迸发特效'></button></div>",
      "<p class='dwk-fx-foot'>系统开启「减少动态效果」时，特效应会自动关闭。</p>"
    ].join("");

    document.body.appendChild(button);
    document.body.appendChild(panel);

    var switches = panel.querySelectorAll(".dwk-fx-switch");
    function syncSwitch() {
      switches.forEach(function (el) {
        el.setAttribute("aria-checked", String(!!settings[el.dataset.key]));
      });
    }
    syncSwitch();

    switches.forEach(function (el) {
      el.addEventListener("click", function () {
        settings[el.dataset.key] = !settings[el.dataset.key];
        writeSettings(settings);
        syncSwitch();
      });
    });

    function setOpen(open) {
      panel.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
    }

    button.addEventListener("click", function () {
      setOpen(!panel.classList.contains("is-open"));
    });

    window.dwkOpenSettings = function () {
      setOpen(true);
      button.focus();
    };

    document.addEventListener("click", function (event) {
      if (!panel.classList.contains("is-open")) return;
      if (panel.contains(event.target) || button.contains(event.target)) return;
      if (event.target.closest && event.target.closest(".footer-settings")) return;
      setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.classList.contains("is-open")) setOpen(false);
    });
  }

  function boot() {
    injectPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
