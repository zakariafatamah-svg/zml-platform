/* ZML welcome gate — warm single-visit greeting with the doctor's own voice. */
(function () {
  var AUDIO = '/assets/audio/welcome.mp3';
  var KEY = 'zmlWelcomeSeen';
  var seen = false;
  try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}

  var audio = document.createElement('audio');
  audio.src = AUDIO;
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  audio.style.display = 'none';
  document.body.appendChild(audio);

  var started = false;
  function unlock() {
    var w = document.querySelector('.zmlw');
    if (w) w.classList.add('playing');
  }
  function play() {
    if (started) return;
    var p;
    try { p = audio.play(); } catch (e) { return; }
    if (p && p.then) {
      p.then(function () { started = true; unlock(); }).catch(function () {});
    }
  }
  play();
  window.addEventListener('load', play);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) play(); });
  ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown', 'scroll'].forEach(function (ev) {
    document.addEventListener(ev, play, { capture: true, passive: true });
  });

  if (seen) return;

  function build() {
    var wrap = document.createElement('div');
    wrap.className = 'zmlw';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'ترحيب');
    wrap.innerHTML =
      '<div class="zmlw-card">' +
        '<img class="zmlw-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true">' +
        '<div class="zmlw-eyebrow">Zakaria Medical Library</div>' +
        '<h2 class="zmlw-title">أهلاً وسهلاً بك</h2>' +
        '<p class="zmlw-sub">في منصّة زكريا التعليمية</p>' +
        '<p class="zmlw-lead">أنت الآن على بُعد خطوة من اختبارك.<br>اهدأ، وخذ نفساً عميقاً، وتوكّل على الله، ثم ابدأ بثقة.</p>' +
        '<p class="zmlw-lead" style="color:#e6cd97;margin-top:.6rem">نتمنّى لك التوفيق والنجاح.</p>' +
        '<p class="zmlw-hint">يبدأ الترحيب الصوتي بصوت الدكتور تلقائياً — وإن لم تسمعه فالمس الشاشة.</p>' +
        '<div class="zmlw-actions">' +
          '<button type="button" class="zmlw-btn zmlw-go">لنبدأ</button>' +
          '<button type="button" class="zmlw-btn zmlw-listen">' +
            '<span class="zmlw-wave"><i></i><i></i><i></i><i></i><i></i></span>' +
            '<span>استمع للترحيب</span>' +
          '</button>' +
        '</div>' +
        '<div class="zmlw-tag">MY JOURNEY TO MEDICINE STARTS HERE.</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var listen = wrap.querySelector('.zmlw-listen');
    listen.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (audio.paused) { audio.currentTime = 0; play(); unlock(); }
      else { audio.pause(); wrap.classList.remove('playing'); }
    });
    audio.addEventListener('ended', function () { wrap.classList.remove('playing'); });
    wrap.querySelector('.zmlw-go').addEventListener('click', function () { close(true); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(false); });

    function close(mark) {
      if (mark) { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }
      wrap.classList.add('zmlw-out');
      setTimeout(function () { wrap.remove(); }, 260);
      try { audio.pause(); } catch (e) {}
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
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
