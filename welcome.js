/* ZML welcome gate — the fog sits on the "start" button only.
   Touch the fog: it clears and the doctor's voice starts at once.
   The button unlocks only when the greeting has finished. */
(function () {
  var AUDIO = '/assets/audio/welcome.mp3?v=3';
  var KEY = 'zmlWelcomeSeen';
  var seen = false;
  try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}
  if (seen) return;

  var audio = document.createElement('audio');
  audio.src = AUDIO;
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  audio.style.display = 'none';
  document.body.appendChild(audio);

  function build() {
    var wrap = document.createElement('div');
    wrap.className = 'zmlw';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'ترحيب');
    wrap.innerHTML =
      '<div class="zmlw-card">' +
        '<img class="zmlw-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true">' +
        '<div class="zmlw-eyebrow">Zakaria Medical Library</div>' +
        '<h2 class="zmlw-title">أهلاً وسهلاً بك</h2>' +
        '<p class="zmlw-sub">في منصّة زكريا التعليمية</p>' +
        '<p class="zmlw-lead">أنت الآن على بُعد خطوة من اختبارك.<br>اهدأ، وخذ نفساً عميقاً، وتوكّل على الله.</p>' +
        '<p class="zmlw-lead" style="color:#e6cd97;margin-top:.6rem">نتمنّى لك التوفيق والنجاح.</p>' +
        '<div class="zmlw-actions">' +
          '<div class="zmlw-lock">' +
            '<button type="button" class="zmlw-btn zmlw-go" disabled>يُفتح بعد الترحيب…</button>' +
            '<div class="zmlw-fog" role="button" tabindex="0" aria-label="المس لإزالة الضباب وبدء الترحيب">' +
              '<span class="zmlw-fog-mark">ZML</span>' +
              '<span class="zmlw-fog-text">المس هنا</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="zmlw-btn zmlw-listen">' +
            '<span class="zmlw-wave"><i></i><i></i><i></i><i></i><i></i></span>' +
            '<span>استمع للترحيب</span>' +
          '</button>' +
        '</div>' +
        '<div class="zmlw-mini"><span class="zmlw-mini-mark">ZML</span></div>' +
        '<div class="zmlw-tag">MY JOURNEY TO MEDICINE STARTS HERE.</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var goBtn = wrap.querySelector('.zmlw-go');
    var fog = wrap.querySelector('.zmlw-fog');
    var listen = wrap.querySelector('.zmlw-listen');
    var unlocked = false, settled = false;

    function enableStart() {
      if (settled) return;
      settled = true;
      goBtn.disabled = false;
      goBtn.textContent = 'لنبدأ';
      listen.classList.add('done');
      wrap.classList.add('ready');
    }
    audio.addEventListener('ended', enableStart);
    audio.addEventListener('error', function () { setTimeout(enableStart, 1000); });

    function start() {
      if (unlocked) return;
      unlocked = true;
      fog.classList.add('zmlw-fog-out');
      try { audio.currentTime = 0; } catch (e) {}
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
      wrap.classList.add('playing');
      setTimeout(function () { if (fog.parentNode) fog.parentNode.removeChild(fog); }, 620);
    }
    fog.addEventListener('pointerdown', start, { passive: true });
    fog.addEventListener('touchstart', start, { passive: true });
    fog.addEventListener('click', start);
    fog.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') start(); });

    listen.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (audio.paused) { try { audio.currentTime = 0; } catch (e) {} audio.play().catch(function () {}); wrap.classList.add('playing'); }
      else { audio.pause(); wrap.classList.remove('playing'); }
    });
    audio.addEventListener('pause', function () { wrap.classList.remove('playing'); });
    audio.addEventListener('play', function () { wrap.classList.add('playing'); });

    goBtn.addEventListener('click', function () {
      if (goBtn.disabled) return;
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      wrap.classList.add('zmlw-out');
      setTimeout(function () { wrap.remove(); }, 260);
      try { audio.pause(); } catch (e) {}
    });

    setTimeout(function () { if (!settled) enableStart(); }, 75000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();

/* ZML — competition status: closing time */
(function () {
  if (!document.getElementById('statusPanel')) return;
  function fmt(d) {
    try {
      return new Intl.DateTimeFormat('ar', {
        weekday: 'long', day: 'numeric', month: 'long',
        hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Aden'
      }).format(d);
    } catch (e) { return d.toLocaleString('ar'); }
  }
  function add() {
    var panel = document.getElementById('statusPanel');
    if (!panel || panel.querySelector('[data-zml-closes]')) return;
    fetch('/api/public/settings').then(function (r) { return r.json(); }).then(function (j) {
      var s = (j && j.settings) || {};
      if (!s.examClosesAt) return;
      var d = new Date(s.examClosesAt);
      if (isNaN(d.getTime())) return;
      var li = document.createElement('li');
      li.setAttribute('data-zml-closes', '1');
      li.innerHTML = '<span class="k">يُغلق الاختبار</span><span class="v"></span>';
      li.querySelector('.v').textContent = fmt(d);
      panel.appendChild(li);
    }).catch(function () {});
  }
  var n = 0;
  var t = setInterval(function () { add(); if (++n > 24) clearInterval(t); }, 500);
  add();
})();
