/* ZML welcome veil — fog gate: touch to clear, the doctor's voice starts instantly,
   and the entry button unlocks only after the greeting finishes. */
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

  function once(fn) { var done = false; return function () { if (!done) { done = true; fn(); } }; }

  if (seen) {
    var p0 = audio.play();
    if (p0 && p0.catch) p0.catch(function () {});
    return;
  }

  function build() {
    var veil = document.createElement('div');
    veil.className = 'zmlv';
    veil.innerHTML =
      '<div class="zmlv-inner">' +
        '<img class="zmlv-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true">' +
        '<div class="zmlv-pulse">المس الشاشة للبدء</div>' +
        '<div class="zmlv-hint">سيبدأ ترحيب الدكتور زكريا بصوته فور اللمس</div>' +
      '</div>' +
      '<div class="zmlv-logo">' +
        '<span class="zmlv-mark">ZML</span>' +
        '<span class="zmlv-name">ZAKARIA MEDICAL LIBRARY</span>' +
      '</div>';
    document.body.appendChild(veil);
    document.documentElement.classList.add('zml-locked');

    var card = null, goBtn = null, listenBtn = null;
    var settled = false;

    function enableStart() {
      if (settled) return;
      settled = true;
      if (goBtn) { goBtn.disabled = false; goBtn.textContent = 'لنبدأ'; }
      if (listenBtn) listenBtn.classList.add('done');
    }

    audio.addEventListener('ended', enableStart);
    audio.addEventListener('error', function () { setTimeout(enableStart, 1200); });

    function openCard() {
      if (card) return;
      card = document.createElement('div');
      card.className = 'zmlw';
      card.innerHTML =
        '<div class="zmlw-card">' +
          '<img class="zmlw-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true">' +
          '<div class="zmlw-eyebrow">Zakaria Medical Library</div>' +
          '<h2 class="zmlw-title">أهلاً وسهلاً بك</h2>' +
          '<p class="zmlw-sub">في منصّة زكريا التعليمية</p>' +
          '<p class="zmlw-lead">أنت الآن على بُعد خطوة من اختبارك.<br>اهدأ وخذ نفساً عميقاً وتوكّل على الله.</p>' +
          '<p class="zmlw-lead" style="color:#e6cd97;margin-top:.6rem">نتمنّى لك التوفيق والنجاح.</p>' +
          '<div class="zmlw-actions">' +
            '<button type="button" class="zmlw-btn zmlw-go" disabled>يُفتح بعد الترحيب…</button>' +
            '<button type="button" class="zmlw-btn zmlw-listen">' +
              '<span class="zmlw-wave"><i></i><i></i><i></i><i></i><i></i></span><span>أعد الترحيب</span>' +
            '</button>' +
          '</div>' +
          '<div class="zmlw-tag">MY JOURNEY TO MEDICINE STARTS HERE.</div>' +
        '</div>';
      document.body.appendChild(card);
      goBtn = card.querySelector('.zmlw-go');
      listenBtn = card.querySelector('.zmlw-listen');

      goBtn.addEventListener('click', function () {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
        card.classList.add('zmlw-out');
        setTimeout(function () { card.remove(); }, 240);
      });
      listenBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (audio.paused) { audio.currentTime = 0; audio.play().catch(function () {}); card.classList.add('playing'); }
        else { audio.pause(); card.classList.remove('playing'); }
      });
      audio.addEventListener('play', function () { card.classList.add('playing'); });
      audio.addEventListener('pause', function () { card.classList.remove('playing'); });
    }

    var unlocked = once(function () {
      veil.classList.add('zmlv-out');
      document.documentElement.classList.remove('zml-locked');
      try { audio.currentTime = 0; } catch (e) {}
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function () { /* keep silent; the listen button covers it */ });
      openCard();
      setTimeout(function () { veil.remove(); }, 700);
    });

    veil.addEventListener('pointerdown', unlocked, { passive: true });
    veil.addEventListener('touchstart', unlocked, { passive: true });
    veil.addEventListener('click', unlocked);
    document.addEventListener('keydown', function (e) {
      if (!settled) unlocked();
    }, { once: true });

    // safety: never trap a student if audio cannot load at all
    setTimeout(function () {
      if (!settled && card) enableStart();
    }, 60000);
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
