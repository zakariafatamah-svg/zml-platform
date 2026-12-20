/* ZML welcome gate — a warm, single-visit greeting with an optional voice note. */
(function () {
  var AUDIO = '/assets/audio/welcome.mp3';
  var KEY = 'zmlWelcomeSeen';
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  function build() {
    var wrap = document.createElement('div');
    wrap.className = 'zmlw';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'ترحيب');
    wrap.innerHTML =
      '<div class="zmlw-card">' +
        '<img class="zmlw-mascot" src="/assets/img/mascot.png" alt="" aria-hidden="true" style="position:absolute;top:-78px;left:50%;transform:translateX(-50%);width:124px;height:124px;object-fit:contain;filter:drop-shadow(0 16px 26px rgba(0,0,0,.55));pointer-events:none;z-index:2">' +
        '<div class="zmlw-mark" style="display:none">ZML</div>' +
        '<div class="zmlw-eyebrow">Zakaria Medical Library</div>' +
        '<h2 class="zmlw-title">أهلاً وسهلاً بك</h2>' +
        '<p class="zmlw-sub">في منصّة زكريا التعليمية</p>' +
        '<p class="zmlw-lead">أنت الآن على بُعد خطوة من اختبارك.<br>اهدأ، وخذ نفساً عميقاً، وتوكّل على الله، ثم ابدأ بثقة.</p>' +
        '<p class="zmlw-lead" style="color:#e6cd97;margin-top:.6rem">نتمنّى لك التوفيق والنجاح.</p>' +
        '<div class="zmlw-actions">' +
          '<button type="button" class="zmlw-btn zmlw-go">لنبدأ</button>' +
          '<button type="button" class="zmlw-btn zmlw-listen" hidden>' +
            '<span class="zmlw-wave"><i></i><i></i><i></i><i></i><i></i></span>' +
            '<span>استمع للترحيب</span>' +
          '</button>' +
        '</div>' +
        '<div class="zmlw-tag">MY JOURNEY TO MEDICINE STARTS HERE.</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var audio = new Audio();
    audio.preload = 'auto';
    audio.src = AUDIO;
    var listen = wrap.querySelector('.zmlw-listen');

    fetch(AUDIO, { method: 'HEAD' }).then(function (r) {
      if (r.ok) { listen.hidden = false; }
      if (r.ok) {
        var startPlay = function () {
          try {
            var pr = audio.play();
            if (pr && pr.then) {
              pr.then(function () { wrap.classList.add('playing'); }).catch(function () { armGesture(); });
            }
          } catch (e) { armGesture(); }
        };
        var armed = false;
        var armGesture = function () {
          if (armed) return; armed = true;
          var kick = function () {
            audio.play().then(function () { wrap.classList.add('playing'); }).catch(function () {});
            ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function (ev) {
              document.removeEventListener(ev, kick, true);
            });
          };
          ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function (ev) {
            document.addEventListener(ev, kick, { capture: true, passive: true });
          });
        };
        startPlay();
      }
    }).catch(function () {});

    listen.addEventListener('click', function () {
      if (audio.paused) {
        audio.play().then(function () { wrap.classList.add('playing'); }).catch(function () {});
      } else {
        audio.pause();
        wrap.classList.remove('playing');
      }
    });
    audio.addEventListener('ended', function () { wrap.classList.remove('playing'); });

    function close() {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      audio.pause();
      wrap.classList.add('out');
      setTimeout(function () { wrap.remove(); }, 450);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }

    wrap.querySelector('.zmlw-go').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    wrap.querySelector('.zmlw-go').focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else { build(); }
})();
