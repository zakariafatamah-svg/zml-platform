/* ZML welcome gate — fog on the start button only.
   Touch the fog: the doctor's greeting plays in full, and entry stays locked until it ends. */
(function () {
  var AUDIO = '/assets/audio/welcome.mp3?v=4';
  var KEY = 'zmlWelcomeSeen';
  var seen = false;
  try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}
  if (seen) return;

  function build() {
    var wrap = document.createElement('div');
    wrap.className = 'zmlw zmlw-modal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="zmlw-card">' +
        '<img class="zmlw-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true">' +
        '<div class="zmlw-eyebrow">Zakaria Medical Library</div>' +
        '<h2 class="zmlw-title">أهلاً وسهلاً بك</h2>' +
        '<p class="zmlw-sub">في منصّة زكريا التعليمية</p>' +
        '<p class="zmlw-lead">أنت الآن على بُعد خطوة من اختبارك.<br>اهدأ، وخذ نفساً عميقاً، وتوكّل على الله.</p>' +
        '<p class="zmlw-lead" style="color:#e6cd97;margin-top:.6rem">نتمنّى لك التوفيق والنجاح.</p>' +
        '<p class="zmlw-status" aria-live="polite">المس الشاشة لسماع ترحيب الدكتور زكريا</p>' +
        '<div class="zmlw-actions">' +
          '<div class="zmlw-lock">' +
            '<button type="button" class="zmlw-btn zmlw-go" disabled>يُفتح بعد الترحيب…</button>' +
            '<div class="zmlw-fog" role="button" tabindex="0" aria-label="المس لبدء الترحيب الصوتي">' +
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
    document.documentElement.classList.add('zml-gate');

    var goBtn = wrap.querySelector('.zmlw-go');
    var fog = wrap.querySelector('.zmlw-fog');
    var listen = wrap.querySelector('.zmlw-listen');
    var status = wrap.querySelector('.zmlw-status');
    var done = false, playing = false, ctx = null, buf = null, srcNode = null, loading = false;

    function unlock() {
      if (done) return;
      done = true;
      goBtn.disabled = false;
      goBtn.textContent = 'لنبدأ';
      status.textContent = 'انتهى الترحيب — يمكنك الدخول الآن';
      wrap.classList.add('ready');
    }

    function setStatus(t) { if (status) status.textContent = t; }

    function getCtx() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    }

    function loadBuffer(c) {
      if (buf) return Promise.resolve(buf);
      if (loading) return null;
      loading = true;
      setStatus('جارٍ تحضير صوت الترحيب…');
      return fetch(AUDIO, { cache: 'force-cache' })
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return c.decodeAudioData(ab); })
        .then(function (b) { buf = b; loading = false; return b; })
        .catch(function () { loading = false; throw new Error('decode'); });
    }

    function startVoice() {
      if (playing || done) return;
      var c = getCtx();
      if (!c) { setStatus('متصفحك لا يدعم تشغيل الصوت هنا — اضغط «استمع للترحيب»'); return; }
      if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
      playing = true;
      wrap.classList.add('playing');
      setStatus('يُشغّل ترحيب الدكتور زكريا…');
      loadBuffer(c).then(function (b) {
        if (!b) return;
        srcNode = c.createBufferSource();
        srcNode.buffer = b;
        srcNode.connect(c.destination);
        srcNode.onended = function () { playing = false; wrap.classList.remove('playing'); unlock(); };
        srcNode.start(0);
      }).catch(function () {
        playing = false; wrap.classList.remove('playing');
        setStatus('تعذّر تشغيل الصوت — اضغط «استمع للترحيب» أو أعد المحاولة');
        // fall back to a plain audio element
        try {
          var a = new Audio(AUDIO);
          a.play().then(function () {
            setStatus('يُشغّل ترحيب الدكتور زكريا…');
            a.onended = function () { unlock(); };
          }).catch(function () { setStatus('الصوت محجوب من المتصفح — اضغط «استمع للترحيب»'); });
        } catch (e) {}
      });
    }

    function clearFog() {
      fog.classList.add('zmlw-fog-out');
      setTimeout(function () { if (fog.parentNode) fog.parentNode.removeChild(fog); }, 620);
    }

    function begin() {
      if (playing || done) return;
      clearFog();
      startVoice();
    }

    fog.addEventListener('pointerdown', begin, { passive: true });
    fog.addEventListener('touchstart', begin, { passive: true });
    fog.addEventListener('click', begin);
    fog.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') begin(); });

    listen.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (playing || done) return;
      clearFog();
      startVoice();
    });

    goBtn.addEventListener('click', function () {
      if (goBtn.disabled || !done) return;
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      if (srcNode) { try { srcNode.stop(); } catch (e) {} }
      document.documentElement.classList.remove('zml-gate');
      wrap.classList.add('zmlw-out');
      setTimeout(function () { wrap.remove(); }, 260);
    });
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
