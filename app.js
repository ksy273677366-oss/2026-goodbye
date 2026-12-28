/* ═══════════════════════════════════════════════════════════════
   2026 YEAR-END LETTER — app.js
   · 봉투(프로그램 슬리브) → 두구두구 → 편지 카드 (랜덤)
   · 카드 = 영화 명대사 · 스틸컷 · 감독/소개 · 서명 크레딧
   · OST BGM — YouTube IFrame Player API (숨값 플레이어, 볼륨 낮게 루프)
   · 카드 저장 — html2canvas로 연하장 카드 전체를 JPG로 저장
   · 2026 Special Thanks — 실시간 롤링 엔딩 크레딧 + 이름 올리기
   · 크레딧 저장: 기본은 localStorage, SHEET_ENDPOINT를 채우면
     Google Apps Script(구글 시트)와 모든 기기에서 공유됩니다.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 설정 ─────────────────────────────────────────────────── */
  // 구글 시트와 실시간 공유를 켜려면 GOOGLE_SHEET_SETUP.md를 보고
  // 배포된 Apps Script 웹 앱 주소(…/exec)를 아래 따옴표 안에 붙여넣으세요.
  const SHEET_ENDPOINT = '';
  const SHARED = /^https:\/\/script\.google\.com\//.test(SHEET_ENDPOINT.trim());

  const LS_CREDITS = 'ye2026.credits.v1';
  const LS_SOUND = 'ye2026.sound.v1';

  const QUOTES = Array.isArray(window.YEAR_END_QUOTES) ? window.YEAR_END_QUOTES : [];
  const TOTAL = QUOTES.length;

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const pad2 = function (n) { return String(n).padStart(2, '0'); };
  const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function genId() {
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ── URL 파라미터 (?to=이름 & ?card=3) ───────────────────── */
  const params = new URLSearchParams(location.search);
  const toName = (params.get('to') || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const cardNum = parseInt(params.get('card') || '', 10);
  const presetCard = (Number.isInteger(cardNum) && cardNum >= 1 && cardNum <= TOTAL) ? cardNum - 1 : null;

  let currentIndex = -1;
  let opened = false;
  let busy = false;
  let adding = false;

  /* ── SOUND (Web Audio, 사용자 클릭 이후에만 재생) ──────────── */
  const Sound = (function () {
    let ctx = null, master = null, noise = null;
    let enabled = true;
    let ambient = null;
    try { enabled = localStorage.getItem(LS_SOUND) !== 'off'; } catch (_) {}

    function build() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.62;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 1.0);
        noise = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        return true;
      } catch (_) { ctx = null; return false; }
    }
    function unlock() {
      if (!build()) return;
      if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
    }
    function burst(t, dur, freq, q, gain) {
      const src = ctx.createBufferSource();
      src.buffer = noise; src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t, Math.random() * 0.4);
      src.stop(t + dur + 0.03);
    }
    // 필름 프로젝터 틱 + 낮은 드럼롤
    function drumroll(duration) {
      if (!enabled || !build()) return;
      if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
      const t0 = ctx.currentTime + 0.02;
      const step = 0.044;
      const n = Math.max(4, Math.floor(duration / step));
      for (let i = 0; i < n; i++) {
        const t = t0 + i * step;
        const p = i / n;
        if (i % 4 === 0) burst(t, 0.018, 3400, 1.4, 0.014 + 0.012 * p);
        const acc = (i % 2 === 0) ? 1 : 0.55;
        burst(t, 0.052, 240 + (i % 3) * 55, 0.85, (0.03 + 0.08 * p) * acc);
      }
      const osc = ctx.createOscillator(); osc.type = 'sine';
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(68, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.085, t0 + duration * 0.88);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + 0.09);
      osc.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + duration + 0.12);
    }
    // 부드러운 종소리 (A–C#–E–A 아르페지오)
    function chime(short) {
      if (!enabled || !build()) return;
      if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
      const t0 = ctx.currentTime + 0.03;
      const notes = short ? [659.25, 987.77] : [440, 554.37, 659.25, 880];
      notes.forEach(function (f, i) {
        const t = t0 + i * (short ? 0.055 : 0.08);
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2.004;
        const g = ctx.createGain();
        const g2 = ctx.createGain(); g2.gain.value = 0.16;
        const vol = (short ? 0.05 : 0.06) / (1 + i * 0.2);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (short ? 0.5 : 1.05));
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
        o.start(t); o2.start(t);
        o.stop(t + (short ? 0.55 : 1.12)); o2.stop(t + (short ? 0.55 : 1.12));
      });
    }
    // 유튜브 임베드가 불가능한 영화에만 조용한 합성음을 유지하는 폴백
    function stopAmbient() {
      if (!ambient) return;
      const a = ambient; ambient = null;
      try {
        if (ctx) {
          a.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
          a.oscs.forEach(function (o) { try { o.stop(ctx.currentTime + 0.8); } catch (_) {} });
        }
      } catch (_) {}
    }
    function setAmbient(on) {
      if (!on || !enabled) { stopAmbient(); return; }
      if (ambient) return;
      if (!build()) return;
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.setTargetAtTime(0.03, ctx.currentTime, 1.2);
        const oscs = [];
        [196, 294, 392].forEach(function (f, i) {
          const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
          const og = ctx.createGain(); og.gain.value = i === 0 ? 0.5 : (i === 1 ? 0.28 : 0.14);
          o.connect(og); og.connect(g); o.start(); oscs.push(o);
        });
        g.connect(master);
        ambient = { g: g, oscs: oscs };
      } catch (_) {}
    }
    return {
      isEnabled: function () { return enabled; },
      unlock: unlock,
      setEnabled: function (v) {
        enabled = !!v;
        try { localStorage.setItem(LS_SOUND, enabled ? 'on' : 'off'); } catch (_) {}
        if (enabled) unlock(); else stopAmbient();
      },
      drumroll: drumroll,
      chime: chime,
      setAmbient: setAmbient
    };
  })();

  /* ── TOPBAR OST TICKER ─────────────────────────────────────── */
  const OstTicker = (function () {
    const bar = $('#topbar');
    const wrap = $('#topbarTicker');
    const track = $('#topbarTickerTrack');
    const a = $('#topbarTickerA');
    const b = $('#topbarTickerB');
    let lastLabel = '';

    function setTrack(label) {
      if (!bar || !wrap || !a || !b) return;
      const text = String(label || '').replace(/\s+/g, ' ').trim();
      if (!text) {
        lastLabel = '';
        wrap.hidden = true;
        bar.classList.remove('is-playing-ost');
        return;
      }
      if (text === lastLabel && !wrap.hidden) return;
      lastLabel = text;
      a.textContent = text;
      b.textContent = text;
      if (track) {
        const dur = Math.max(14, Math.min(30, text.length * 0.42));
        track.style.animationDuration = dur.toFixed(1) + 's';
        track.style.animationName = 'none';
        void track.offsetWidth;
        track.style.animationName = '';
      }
      wrap.hidden = false;
      bar.classList.add('is-playing-ost');
    }

    function setMuted(muted) {
      if (!bar) return;
      bar.classList.toggle('is-muted', !!muted);
    }

    return { setTrack: setTrack, setMuted: setMuted };
  })();

  /* ── OST BGM (YouTube IFrame Player API) ───────────────────────── */
  const YtBgm = (function () {
    const VOL = 26; // 0–100, 배경처럼 낮게
    let player = null, ready = false, apiLoading = false, apiReady = false, apiFailed = false;
    let wantId = null, unlocked = false, enabled = true, shouldPlay = false;
    let fadeTimer = null;
    let loadedId = null;   // 플레이어에 지금 올라가 있는 영상
    let fadedId = null;    // 볼륨 페이드를 마친 영상 (버퍼링마다 볼륨이 0으로 돌아가지 않게)
    let retryCount = 0;
    const broken = Object.create(null);

    function loadApi() {
      if (apiReady || apiLoading || apiFailed) return;
      if (window.YT && window.YT.Player) { apiReady = true; return; }
      apiLoading = true;
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        apiReady = true; apiLoading = false;
        if (unlocked && enabled && wantId && !player) createPlayer();
        if (typeof prev === 'function') { try { prev(); } catch (_) {} }
      };
      try {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = function () { apiLoading = false; apiFailed = true; };
        document.head.appendChild(s);
      } catch (_) { apiLoading = false; apiFailed = true; }
    }

    function stopFade() {
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    }
    // 짧은 페이드인 — setVolume 호출을 5번으로 줄여 모바일에서 끊김을 막는다
    function fadeIn(id) {
      if (!player || !id || fadedId === id) return;
      stopFade();
      fadedId = id;
      const steps = [6, 12, 18, 23, VOL];
      let i = 0;
      try { player.setVolume(0); } catch (_) {}
      fadeTimer = setInterval(function () {
        try { player.setVolume(steps[i]); } catch (_) {}
        i++;
        if (i >= steps.length) stopFade();
      }, 160);
    }

    function startTrack(id) {
      if (!ready || !player || !id) return;
      try {
        const cur = player.getVideoData ? player.getVideoData().video_id : '';
        if (cur === id && loadedId === id) {
          // 같은 영상이면 다시 불러오지 않고, 멈춰 있을 때만 재생을 건다
          const st = player.getPlayerState ? player.getPlayerState() : 1;
          if (st === 2 || st === 5 || st === -1) player.playVideo();
          return;
        }
        loadedId = id;
        fadedId = null;
        retryCount = 0;
        stopFade();
        player.loadVideoById(id); // loadVideoById가 로드와 재생을 함께 한다 (별도 playVideo 호출 안 함)
      } catch (_) {}
    }

    function createPlayer() {
      const host = document.getElementById('ytPlayer');
      if (!host || !(window.YT && window.YT.Player)) return;
      try {
        const opts = {
          width: '320', height: '180',
          playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, rel: 0, playsinline: 1 },
          events: {
            onReady: function () {
              ready = true;
              try { player.setVolume(0); } catch (_) {}
              if (enabled && unlocked && wantId) {
                if (broken[wantId]) { Sound.setAmbient(true); return; }
                try {
                  const cur = player.getVideoData ? player.getVideoData().video_id : '';
                  if (cur === wantId) { loadedId = wantId; player.playVideo(); }
                  else startTrack(wantId);
                } catch (_) {}
              }
            },
            onStateChange: function (e) {
              if (!player || !e) return;
              const host = document.getElementById('ytHost');
              if (host) host.dataset.ytState = String(e.data);
              if (e.data === 1) {
                retryCount = 0;
                fadeIn(wantId);
                try {
                  const vd = player.getVideoData ? player.getVideoData() : null;
                  const vt = vd && vd.title ? String(vd.title).trim() : '';
                  const q = QUOTES[currentIndex];
                  if (q && q.ostTitle) {
                    OstTicker.setTrack(q.ostTitle);
                  } else if (vt && q && (!vd.video_id || vd.video_id === q.youtubeId)) {
                    const label = vt.indexOf(q.title) !== -1 ? vt : (vt + '  ·  ' + q.title);
                    OstTicker.setTrack(label);
                  }
                } catch (_) {}
              } else if (e.data === 0) { // ended → loop
                try { player.seekTo(0, true); player.playVideo(); } catch (_) {}
              } else if ((e.data === 5 || e.data === -1) && shouldPlay && enabled && unlocked && retryCount < 2) {
                // 큐 상태에 머무는 경우에만 짧게 한 번 더 재생을 건다 (반복 호출로 재시작 루프를 만들지 않도록)
                retryCount++;
                setTimeout(function () {
                  if (!shouldPlay || !enabled || !unlocked) return;
                  try { player.playVideo(); } catch (_) {}
                }, 300);
              }
            },
            onError: function (e) {
              shouldPlay = false;
              if (wantId) broken[wantId] = true;
              const host = document.getElementById('ytHost');
              if (host) host.dataset.ytState = 'error:' + (e && e.data != null ? e.data : '?');
              stopFade();
              try { if (player && player.stopVideo) player.stopVideo(); } catch (_) {}
              if (enabled) Sound.setAmbient(true);
            }
          }
        };
        if (wantId) opts.videoId = wantId;
        loadedId = wantId || null;
        host.dataset.ytVideo = wantId || '';
        player = new window.YT.Player(host, opts);
      } catch (_) { player = null; }
    }

    function pauseNow() {
      stopFade();
      try { if (player && player.pauseVideo) player.pauseVideo(); } catch (_) {}
    }

    function stop() {
      shouldPlay = false;
      fadedId = null;
      stopFade();
      Sound.setAmbient(false);
      pauseNow();
    }

    function playFor(id) {
      wantId = id || null;
      const host = document.getElementById('ytHost');
      if (host) host.dataset.ytVideo = wantId || '';
      if (!enabled || !unlocked) return;
      if (!wantId) { stop(); return; }
      if (broken[wantId]) { shouldPlay = false; Sound.setAmbient(true); return; }
      shouldPlay = true;
      retryCount = 0;
      Sound.setAmbient(false);
      loadApi();
      if (apiFailed) { Sound.setAmbient(true); return; }
      if (!apiReady || !(window.YT && window.YT.Player)) return; // API 로드 후 playFor/onReady가 이어 받음
      if (!player) { createPlayer(); return; }
      if (!ready) return;
      startTrack(wantId);
    }

    return {
      preload: loadApi,
      unlock: function (quote) {
        unlocked = true;
        loadApi();
        if (quote && quote.youtubeId) wantId = quote.youtubeId;
        if (!enabled || !wantId) return;
        if (apiReady && !player) createPlayer();
      },
      setEnabled: function (v) {
        enabled = !!v;
        if (enabled) { unlocked = true; if (wantId) playFor(wantId); }
        else stop();
      },
      playFor: playFor,
      pauseNow: pauseNow,
      currentId: function () { return wantId; }
    };
  })();

  /* ── OPENING BGM (로컬 <audio loop> — 광고 없음, 자동재생 막히면 첫 제스처에 시작) ── */
  const OpeningBgm = (function () {
    const el = document.getElementById('openingAudio');
    const VOL = 0.80;
    const EVENTS = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown', 'wheel', 'scroll', 'click'];
    let enabled = true;
    let finished = false; // 카드로 넘어간 뒤에는 다시 재생하지 않는다
    let armed = false;

    function tryPlay() {
      if (!el || finished || !enabled) return;
      try {
        if (el.volume !== VOL) el.volume = VOL;
        const p = el.play();
        if (p && p.then) {
          p.then(function () { if (!el.paused) disarm(); }).catch(function () {});
        } else if (!el.paused) {
          disarm();
        }
      } catch (_) {}
    }
    function onGesture() {
      if (finished || !enabled) return;
      tryPlay();
    }
    function arm() {
      if (armed) return;
      armed = true;
      EVENTS.forEach(function (ev) { window.addEventListener(ev, onGesture, { capture: true, passive: true }); });
    }
    function disarm() {
      if (!armed) return;
      armed = false;
      EVENTS.forEach(function (ev) { window.removeEventListener(ev, onGesture, true); });
    }
    function fadeOutAndStop() {
      finished = true;
      disarm();
      if (!el) return;
      const start = el.volume;
      const nowFn = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
      const t0 = nowFn();
      (function step() {
        const t = Math.min(1, (nowFn() - t0) / 500);
        try { el.volume = Math.max(0, start * (1 - t)); } catch (_) {}
        if (t < 1) { setTimeout(step, 40); }
        else { try { el.pause(); } catch (_) {} }
      })();
    }
    function stopNow() {
      finished = true;
      disarm();
      try { if (el) el.pause(); } catch (_) {}
    }
    function setEnabled(v) {
      enabled = !!v;
      if (!enabled) { try { if (el) el.pause(); } catch (_) {} }
      else if (!finished) tryPlay();
    }
    function init() {
      if (!el) return;
      enabled = Sound.isEnabled();
      try { el.volume = VOL; } catch (_) {}
      tryPlay(); // 자동재생 시도 — 막히면 아래 첫 제스처 리스너가 이어 받는다
      if (el.paused) arm();
    }
    function isPlaying() {
      return !!(el && !el.paused && !finished);
    }
    return { init: init, setEnabled: setEnabled, fadeOutAndStop: fadeOutAndStop, stopNow: stopNow, tryPlay: tryPlay, isPlaying: isPlaying, isFinished: function () { return finished; } };
  })();

  /* ── TOAST ────────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(mono, kr) {
    $('#toastMono').textContent = mono;
    $('#toastKr').textContent = kr;
    const t = $('#toast');
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  }

  function flash() {
    const el = $('#flash');
    el.classList.remove('is-on');
    void el.offsetWidth;
    el.classList.add('is-on');
    setTimeout(function () { el.classList.remove('is-on'); }, 560);
  }

  /* ── 개인화 (?to=) ────────────────────────────────────────── */
  function applyPersonalization() {
    if (!toName) return;
    const latin = !/[가-힣]/.test(toName);
    const sleeveTo = $('#sleeveTo');
    const dearName = $('#dearName');
    sleeveTo.textContent = toName;
    sleeveTo.classList.toggle('is-latin', latin);
    sleeveTo.classList.toggle('is-long', toName.length > 12);
    dearName.textContent = toName;
    dearName.classList.toggle('is-latin', latin);
    document.title = toName + '에게 — 2026 연말 연하장';
  }

  /* ── PIPS (SCENE 01–15 지시계) ────────────────────────────── */
  function buildPips() {
    const pips = $('#pips');
    pips.innerHTML = '';
    for (let i = 0; i < TOTAL; i++) {
      const s = document.createElement('span');
      s.className = 'pip';
      pips.appendChild(s);
    }
  }
  function paintPips(idx) {
    const nodes = $('#pips').children;
    for (let i = 0; i < nodes.length; i++) nodes[i].classList.toggle('is-active', i === idx);
  }

  /* ── 카드 렌더링 ──────────────────────────────────────────── */
  function renderCard(index) {
    const q = QUOTES[index];
    if (!q) return;
    currentIndex = index;

    $('#cardCounter').textContent = 'SCENE ' + pad2(index + 1) + ' / ' + TOTAL;
    $('#cardFootScene').textContent = 'SCENE ' + pad2(index + 1) + ' / ' + TOTAL;
    paintPips(index);

    const qKicker = $('#qKicker');
    if (qKicker) qKicker.textContent = 'THE LINE — ' + pad2(index + 1);

    // 인용문 (텍스트 노드로만 구성)
    const quoteEl = $('#quoteMain');
    const foreign = q.lang !== 'ko';
    quoteEl.className = 'quote ' + (foreign ? (q.lang === 'ja' ? 'q-ja' : 'q-en') : 'q-kr');
    quoteEl.setAttribute('lang', q.lang || 'ko');
    quoteEl.textContent = '';
    (q.quote || []).forEach(function (line, i) {
      if (i > 0) {
        const sp = document.createElement('span');
        sp.className = 'q-line2';
        sp.textContent = line;
        quoteEl.appendChild(sp);
      } else {
        quoteEl.appendChild(document.createTextNode(line));
      }
    });

    // 한국어 번역 (해외 영화만)
    const transWrap = $('#quoteTrans');
    const hasTrans = foreign && Array.isArray(q.kr) && q.kr.length;
    transWrap.hidden = !hasTrans;
    if (hasTrans) {
      const transEl = $('#quoteTransText');
      transEl.textContent = '';
      q.kr.forEach(function (line) {
        const sp = document.createElement('span');
        sp.className = 'q-trans-line';
        sp.textContent = line;
        transEl.appendChild(sp);
      });
    }

    // 출처
    $('#citeTitle').textContent = q.title;
    $('#citeSub').textContent = [q.titleEn ? q.titleEn.toUpperCase() : '', String(q.year)]
      .filter(Boolean).join(' · ');

    // 스틸컷
    const stillImg = $('#stillImg');
    if (stillImg) {
      const src = q.still || '';
      stillImg.alt = q.title + ' (스틸컷)';
      const same = stillImg.getAttribute('src') === src;
      if (!same) {
        stillImg.classList.remove('is-loaded');
        if (src) stillImg.setAttribute('src', src); else stillImg.removeAttribute('src');
      }
      if (src && same && stillImg.complete && stillImg.naturalWidth > 0) stillImg.classList.add('is-loaded');
    }
    const stillCredit = $('#stillCredit');
    if (stillCredit) stillCredit.textContent = 'STILL — © ' + (q.stillSource === 'TMDB' ? 'TMDB' : (q.stillSource === 'KMDb' ? 'KMDb' : 'FILMGRAB')) + ' / 각 영화사';

    // 영화 정보 (감독 · 소개)
    $('#filmDir').textContent = q.director || '';
    $('#filmInfoText').textContent = q.info || '';

    // 로더 메타
    const lm = $('#loaderMeta');
    if (lm) lm.textContent = 'REEL 26 · SCENE ' + pad2(index + 1) + ' / ' + TOTAL;

    // OST BGM — 카드가 바뀌면 해당 영화 OST로 교체 (SOUND OFF면 무음 유지)
    OstTicker.setTrack('Debussy — Arabesque No. 1 (Music Box) · Gregor Quendel');
    OstTicker.setMuted(!Sound.isEnabled());

    updateModalCurrent();
  }

  function pickIndex(exclude) {
    if (TOTAL < 2) return 0;
    let i;
    do { i = Math.floor(Math.random() * TOTAL); } while (i === exclude);
    return i;
  }

  function syncUrl() {
    if (!currentIndex && currentIndex !== 0) return;
    try {
      const u = new URL(location.href);
      u.searchParams.set('card', String(currentIndex + 1));
      if (toName) u.searchParams.set('to', toName); else u.searchParams.delete('to');
      history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString());
    } catch (_) {}
  }

  function buildShareUrl() {
    const u = new URL(location.href);
    u.searchParams.set('card', String((currentIndex >= 0 ? currentIndex : 0) + 1));
    if (toName) u.searchParams.set('to', toName); else u.searchParams.delete('to');
    u.hash = '';
    return u.toString();
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('copy failed');
  }

  async function copyShareLink() {
    const text = buildShareUrl();
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else fallbackCopy(text);
      toast('LINK COPIED', '이 카드의 링크를 복사했어요.');
    } catch (_) {
      try {
        fallbackCopy(text);
        toast('LINK COPIED', '이 카드의 링크를 복사했어요.');
      } catch (_e) {
        toast('COPY FAILED', '링크를 복사하지 못했어요. 주소창의 링크를 복사해 주세요.');
      }
    }
  }

  /* ── 열기: 두구두구 → 카드 펼침 ───────────────────────────── */
  function openLetter() {
    if (opened || busy) return;
    busy = true;

    const opening = $('#opening');
    const sleeve = $('#sleeve');
    const cdCode = $('#cdCode');
    const cdText = $('#cdText');
    const nextIdx = presetCard !== null ? presetCard : pickIndex(-1);

    Sound.unlock();
    if (Sound.isEnabled()) OpeningBgm.tryPlay();
    opening.classList.add('is-suspense');
    sleeve.classList.add('is-drumming');

    const steps = [
      { code: '00:01', text: '릴을 감는 중...' },
      { code: '00:02', text: '오늘의 장면을 고르는 중...' },
      { code: '00:03', text: '봉투를 여는 중...' }
    ];
    const STEP = 460;
    let step = 0;
    cdCode.textContent = steps[0].code;
    cdText.textContent = steps[0].text;
    const timer = setInterval(function () {
      step++;
      if (step < steps.length) {
        cdCode.textContent = steps[step].code;
        cdText.textContent = steps[step].text;
      }
    }, STEP);

    Sound.drumroll(1.4);

    setTimeout(function () {
      clearInterval(timer);
      opening.classList.remove('is-suspense');
      sleeve.classList.remove('is-drumming');
      sleeve.classList.add('is-opening');
      Sound.chime(false);
      flash();

      setTimeout(function () {
        renderCard(nextIdx);
        syncUrl();
        opened = true;

        opening.hidden = true;
        const stage = $('#letterStage');
        stage.hidden = false;
        window.scrollTo(0, 0);

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            stage.classList.add('is-entered');
            setTimeout(function () { stage.classList.remove('is-entered'); }, 1150);
            $('#redrawBtn').focus({ preventScroll: true });
            busy = false;
          });
        });
      }, 520);
    }, STEP * steps.length);
  }

  /* ── 다시 뽑기: 짧은 로더 → 새 카드 ───────────────────────── */
  const REDRAW_STEPS = [
    { code: '00:01', text: '릴을 다시 거는 중...' },
    { code: '00:02', text: '오늘의 장면을 고르는 중...' }
  ];

  function redrawTo(nextIdx) {
    if (!opened || busy || nextIdx === currentIndex || !QUOTES[nextIdx]) return;
    busy = true;

    const wrap = $('#cardWrap');
    const card = $('#letterCard');
    wrap.classList.add('is-loading');

    Sound.unlock();
    Sound.drumroll(1.0);

    $('#loaderCode').textContent = REDRAW_STEPS[0].code;
    $('#loaderText').textContent = REDRAW_STEPS[0].text;
    $('#loaderMeta').textContent = 'REEL 26 · SCENE -- / ' + TOTAL;
    const stepTimer = setTimeout(function () {
      $('#loaderCode').textContent = REDRAW_STEPS[1].code;
      $('#loaderText').textContent = REDRAW_STEPS[1].text;
    }, 480);

    setTimeout(function () {
      clearTimeout(stepTimer);
      renderCard(nextIdx);
      syncUrl();
      wrap.classList.remove('is-loading');

      card.classList.remove('is-revealed');
      void card.offsetWidth;
      card.classList.add('is-revealed');

      Sound.chime(true);
      busy = false;
    }, 980);
  }

  /* ── ALL SCENES MODAL ─────────────────────────────────────── */
  const modal = $('#quoteModal');
  let lastFocusEl = null;

  function buildModal() {
    const list = $('#modalList');
    list.innerHTML = '';
    QUOTES.forEach(function (q, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-row';
      btn.dataset.index = String(i);
      const previewQuote = q.quote.join(q.lang === 'en' ? ' ' : ' / ');
      const meta = [q.titleEn ? q.titleEn.toUpperCase() : '', String(q.year)].filter(Boolean).join(' · ');
      btn.innerHTML =
        '<span class="scene-no">' + pad2(i + 1) + '</span>' +
        '<span class="scene-main">' +
          '<span class="scene-title-row">' +
            '<span class="scene-title">' + esc(q.title) + '</span>' +
            '<span class="scene-meta">' + esc(meta) + '</span>' +
          '</span>' +
          '<span class="scene-quote' + (q.lang === 'en' ? '' : ' is-kr') + '">' + esc(previewQuote) + '</span>' +
        '</span>' +
        '<span class="scene-go" aria-hidden="true">→</span>';
      btn.addEventListener('click', function () {
        closeModal();
        if (i === currentIndex) return;
        redrawTo(i);
      });
      list.appendChild(btn);
    });
  }

  function updateModalCurrent() {
    const rows = document.querySelectorAll('#modalList .scene-row');
    rows.forEach(function (r) {
      r.classList.toggle('is-current', Number(r.dataset.index) === currentIndex);
    });
  }

  function openModal() {
    if (!opened) return;
    lastFocusEl = document.activeElement;
    updateModalCurrent();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusEl && lastFocusEl.focus) lastFocusEl.focus({ preventScroll: true });
  }

  function bindModal() {
    $('#modalClose').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab' && modal.classList.contains('is-open')) {
        const f = modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ═══════════════════════════════════════════════════════════
     END CREDITS — 저장 · 롤링 · 폼
     ═══════════════════════════════════════════════════════════ */
  const SEEDS = [
    { id: 'seed-1', name: '이 편지를 열어 준 당신', message: '2027년에도 잘 부탁해요', seed: true }
  ];

  let localCredits = loadLocal();
  let remoteCredits = [];
  let lastAddedId = null;
  const pendingTried = new Set();

  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_CREDITS) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(function (e) { return e && typeof e.name === 'string' && e.name.trim(); })
        .map(function (e) {
          return {
            id: String(e.id || genId()),
            name: String(e.name).slice(0, 24),
            message: String(e.message || '').slice(0, 60),
            ts: e.ts || new Date().toISOString()
          };
        });
    } catch (_) { return []; }
  }
  function saveLocal() {
    try { localStorage.setItem(LS_CREDITS, JSON.stringify(localCredits)); } catch (_) {}
  }

  function allCredits() {
    const remoteIds = new Set(remoteCredits.map(function (e) { return e.id; }));
    const remote = remoteCredits.slice().sort(function (a, b) {
      return String(a.ts).localeCompare(String(b.ts));
    });
    const pending = localCredits.filter(function (e) { return !remoteIds.has(e.id); });
    return SEEDS.concat(remote, pending);
  }

  function creditBlock(role, name) {
    return '<div class="credit-block">' +
      '<p class="credit-role">' + esc(role) + '</p>' +
      '<p class="credit-name">' + esc(name) + '</p>' +
    '</div>';
  }

  function groupHTML(entries) {
    const thanks = entries.map(function (e) {
      const cls = 'credit-entry' + (e.seed ? ' is-seed' : '') + (!e.seed && e.id === lastAddedId ? ' is-new' : '');
      return '<div class="' + cls + '" data-entry-id="' + esc(e.id) + '">' +
        '<span class="e-name"><span class="e-dot" aria-hidden="true"></span>' + esc(e.name) + '</span>' +
        (e.message ? '<p class="e-msg">' + esc(e.message) + '</p>' : '') +
      '</div>';
    }).join('');

    return [
      creditBlock('STARRING', '2026년의 우리'),
      '<div class="credit-block credit-block--thanks">' +
        '<p class="credit-role">SPECIAL THANKS TO</p>' +
        '<div class="credit-entries">' + thanks + '</div>' +
      '</div>',
      '<div class="credit-block credit-end">' +
        '<p class="credit-role">THE END</p>' +
        '<p class="see">See you in 2027.</p>' +
      '</div>'
    ].join('');
  }

  /* ── Roll engine (rAF, 끊김 없는 무한 루프 · hover/touch 일시정지) ── */
  const Roll = (function () {
    const panel = $('#rollPanel');
    const viewport = $('#rollViewport');
    const mover = $('#rollMover');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const SPEEDS = [0.65, 1, 1.5];
    const BASE_SPEED = 24; // px / sec at 1×

    let groupH = 0, offset = 0, multIdx = 0;
    let autoPaused = false, hoverPause = false, pressPause = false, visible = true;
    let spotlight = null, holdUntil = 0;
    let raf = null, lastTs = 0;

    function isStatic() { return reduce.matches; }
    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    function measure() {
      const first = mover.children[0];
      groupH = first ? first.getBoundingClientRect().height : 0;
    }
    function apply() {
      if (!groupH || isStatic()) return;
      let y = offset % groupH;
      if (y < 0) y += groupH;
      mover.style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.06, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!groupH || !visible || isStatic()) return;

      if (spotlight) {
        const p = Math.min(1, (ts - spotlight.start) / spotlight.dur);
        offset = spotlight.from + (spotlight.to - spotlight.from) * easeInOutCubic(p);
        apply();
        if (p >= 1) spotlight = null;
        return;
      }
      if (ts < holdUntil) return;
      if (autoPaused || hoverPause || pressPause) return;
      offset += BASE_SPEED * SPEEDS[multIdx] * dt;
      apply();
    }
    function start() {
      if (!raf) { lastTs = 0; raf = requestAnimationFrame(tick); }
    }

    function render(entries) {
      const html = groupHTML(entries);
      mover.innerHTML =
        '<div class="roll-group">' + html + '</div>' +
        '<div class="roll-group" aria-hidden="true">' + html + '</div>';
      panel.classList.toggle('is-static', isStatic());
      measure();
      if (groupH) offset = ((offset % groupH) + groupH) % groupH;
      apply();
    }

    function flashNode(node) {
      node.classList.remove('is-flash');
      void node.offsetWidth;
      node.classList.add('is-flash');
      setTimeout(function () { node.classList.remove('is-flash'); }, 1800);
    }

    function spotlightEntry(id) {
      if (!id) return;
      const group = mover.children[0];
      if (!group) return;
      const nodes = group.querySelectorAll('[data-entry-id]');
      let node = null;
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].dataset.entryId === id) { node = nodes[i]; break; }
      }
      if (!node) return;

      if (isStatic()) {
        flashNode(node);
        const top = node.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
        viewport.scrollTo({ top: Math.max(0, top - viewport.clientHeight * 0.45), behavior: 'smooth' });
        return;
      }

      if (!groupH) measure();
      if (!groupH) return;

      const nodeCenter = node.offsetTop + node.offsetHeight / 2;
      const target = nodeCenter - viewport.clientHeight * 0.46;
      const from = offset;
      let delta = ((target - from) % groupH + groupH) % groupH;
      if (delta > groupH / 2) delta -= groupH;

      spotlight = { from: from, to: from + delta, start: performance.now(), dur: 900 };
      holdUntil = performance.now() + 900 + 2800;
      flashNode(node);
    }

    function paintControls() {
      const pauseBtn = $('#pauseBtn');
      pauseBtn.textContent = autoPaused ? '이어 재생' : '일시정지';
      pauseBtn.setAttribute('aria-pressed', String(autoPaused));
      const sp = SPEEDS[multIdx];
      $('#speedBtn').textContent = 'SPEED ' + (sp === 0.65 ? '0.65' : sp.toFixed(1)) + '×';
    }

    function init() {
      viewport.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse') hoverPause = true;
      });
      viewport.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse') hoverPause = false;
      });
      viewport.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') pressPause = true;
      });
      const release = function () {
        if (pressPause) setTimeout(function () { pressPause = false; }, 320);
      };
      viewport.addEventListener('pointerup', release);
      viewport.addEventListener('pointercancel', release);
      viewport.addEventListener('pointerleave', release);
      viewport.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          autoPaused = !autoPaused;
          paintControls();
        }
      });
      $('#pauseBtn').addEventListener('click', function () {
        autoPaused = !autoPaused;
        paintControls();
      });
      $('#speedBtn').addEventListener('click', function () {
        multIdx = (multIdx + 1) % SPEEDS.length;
        paintControls();
      });
      if (reduce.addEventListener) {
        reduce.addEventListener('change', function () {
          panel.classList.toggle('is-static', isStatic());
          if (isStatic()) spotlight = null;
          apply();
        });
      }
      window.addEventListener('resize', function () { measure(); apply(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (ents) {
          visible = ents[0].isIntersecting;
        }, { threshold: 0.02 }).observe(panel);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { measure(); apply(); });
      }
      paintControls();
      start();
    }

    return {
      init: init,
      render: render,
      spotlightEntry: spotlightEntry,
      measure: measure,
      apply: apply
    };
  })();

  /* ── 폼 · 상태 · 공유 동기화 ──────────────────────────────── */
  function setFieldError(el, hintSel, msg) {
    el.classList.add('is-error');
    el.setAttribute('aria-invalid', 'true');
    const h = $(hintSel);
    h.textContent = msg;
    h.classList.add('is-on');
  }
  function clearFieldError(el, hintSel) {
    el.classList.remove('is-error');
    el.removeAttribute('aria-invalid');
    const h = $(hintSel);
    h.textContent = '';
    h.classList.remove('is-on');
  }

  function updateStatus(live, error) {
    const note = $('#statusNote'), mono = $('#statusMono'), kr = $('#statusKr');
    note.classList.toggle('is-live', !!live);
    if (live) {
      mono.textContent = 'LIVE — SYNCED WITH GOOGLE SHEET';
      kr.textContent = '모든 기기에서 함께 보여요. 15초마다 새로 불러와요.';
    } else if (error) {
      mono.textContent = 'OFFLINE — SAVED ON THIS DEVICE';
      kr.textContent = '공유 서버에 잠시 연결되지 않아요. 이름은 이 기기에 저장해 두고 다시 연결해 볼게요.';
    } else if (SHARED) {
      mono.textContent = 'CONNECTING — GOOGLE SHEET';
      kr.textContent = '공유 크레딧을 불러오는 중이에요.';
    } else {
      mono.textContent = 'LOCAL — SAVED ON THIS DEVICE';
      kr.textContent = '지금은 이 기기에만 저장돼요.';
    }
  }

  function updateResetVisibility() {
    const btn = $('#resetBtn');
    const show = !SHARED && localCredits.length > 0;
    btn.hidden = !show;
    if (!show) disarmReset();
  }

  let resetArmTimer = null;
  function disarmReset() {
    const b = $('#resetBtn');
    b.classList.remove('is-armed');
    b.textContent = '내가 올린 이름 지우기';
    clearTimeout(resetArmTimer);
  }
  function onResetClick() {
    const b = $('#resetBtn');
    if (!b.classList.contains('is-armed')) {
      b.classList.add('is-armed');
      b.textContent = '한 번 더 누르면 지워요';
      clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(disarmReset, 4000);
      return;
    }
    clearTimeout(resetArmTimer);
    localCredits = [];
    saveLocal();
    lastAddedId = null;
    disarmReset();
    refreshCredits();
    toast('CLEARED', '이 기기에 저장된 내 이름을 지웠어요.');
  }

  function refreshCredits(opts) {
    Roll.render(allCredits());
    updateResetVisibility();
    if (opts && opts.spotlightId) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { Roll.spotlightEntry(opts.spotlightId); });
      });
    }
  }

  async function sheetGet() {
    const res = await fetch(SHEET_ENDPOINT, { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data || !Array.isArray(data.entries)) throw new Error('bad payload');
    return data.entries
      .map(function (e) {
        return {
          id: String(e.id || ''),
          name: String(e.name || '').slice(0, 24),
          message: String(e.message || '').slice(0, 60),
          ts: e.ts ? String(e.ts) : ''
        };
      })
      .filter(function (e) { return e.id && e.name.trim(); });
  }
  async function sheetPost(entry) {
    const res = await fetch(SHEET_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ id: entry.id, name: entry.name, message: entry.message })
    });
    const data = await res.json().catch(function () { return null; });
    return !!(data && data.ok);
  }

  async function syncRemote() {
    if (!SHARED) return;
    try {
      remoteCredits = await sheetGet();
      const ids = new Set(remoteCredits.map(function (e) { return e.id; }));
      const before = localCredits.length;
      localCredits = localCredits.filter(function (e) { return !ids.has(e.id); });
      if (localCredits.length !== before) saveLocal();

      // 아직 서버에 없는 로컬 대기분은 이번 세션에 한 번씩 다시 전송
      localCredits.forEach(function (e) {
        if (pendingTried.has(e.id)) return;
        pendingTried.add(e.id);
        sheetPost(e).catch(function () {});
      });

      updateStatus(true, false);
      refreshCredits();
    } catch (_) {
      updateStatus(false, true);
    }
  }

  async function onAddCredit(ev) {
    ev.preventDefault();
    if (adding) return;

    const nameEl = $('#nameInput');
    const msgEl = $('#msgInput');
    const name = nameEl.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    const message = msgEl.value.replace(/\s+/g, ' ').trim().slice(0, 60);

    if (!name) {
      setFieldError(nameEl, '#nameHint', '이름 또는 닉네임을 입력해 주세요.');
      nameEl.focus();
      return;
    }
    clearFieldError(nameEl, '#nameHint');
    clearFieldError(msgEl, '#msgHint');

    const entry = { id: genId(), name: name, message: message, ts: new Date().toISOString() };
    localCredits.push(entry);
    saveLocal();
    lastAddedId = entry.id;

    refreshCredits({ spotlightId: entry.id });
    nameEl.value = '';
    msgEl.value = '';

    Sound.chime(true);
    toast('ADDED TO CREDITS', '‘' + name + '’ — 크레딧에 올랐어요.');

    if (SHARED) {
      adding = true;
      try {
        const ok = await sheetPost(entry);
        if (ok) setTimeout(syncRemote, 1200);
        else toast('SAVED LOCALLY', '지금은 이 기기에 저장됐어요. 잠시 후 다시 시도할게요.');
      } catch (_) {
        toast('SAVED LOCALLY', '공유 서버에 잠시 연결되지 않아 이 기기에 저장했어요.');
      } finally {
        adding = false;
      }
    }
  }

  /* ── TIMECODE (REEL 02 · 24 FPS) ──────────────────────────── */
  function initTimecode() {
    const el = $('#timecode');
    const t0 = performance.now();
    let last = 0;
    function loop(now) {
      requestAnimationFrame(loop);
      if (now - last < 80) return;
      last = now;
      if (document.hidden) return;
      const ms = now - t0;
      const total = Math.floor(ms / 1000);
      const h = pad2(Math.floor(total / 3600));
      const m = pad2(Math.floor((total % 3600) / 60));
      const s = pad2(total % 60);
      const f = pad2(Math.floor(((ms % 1000) / 1000) * 24));
      el.textContent = 'TC ' + h + ':' + m + ':' + s + ':' + f;
    }
    requestAnimationFrame(loop);
  }

  /* ── SCROLL REVEAL ────────────────────────────────────────── */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(function (el) { el.classList.add('is-inview'); });
      return;
    }
    const io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-inview');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ── BINDINGS ─────────────────────────────────────────────── */
  function bindOpening() {
    const trigger = function () { openLetter(); };
    $('#openBtn').addEventListener('click', trigger);
    const sleeve = $('#sleeve');
    sleeve.addEventListener('click', trigger);
    sleeve.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
    });
  }

  /* ── 카드 JPG 저장 (html2canvas, 로컬 vendor) ───────────────── */
  let jpgBusy = false;

  function saveCardJpg() {
    if (!opened || jpgBusy) return;
    if (typeof window.html2canvas !== 'function') {
      toast('SAVE UNAVAILABLE', '이미지 저장 기능을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    const btn = $('#saveJpgBtn');
    const label = btn ? btn.querySelector('span') : null;
    const orig = label ? label.textContent : '';
    const card = $('#letterCard');
    const img = $('#stillImg');
    jpgBusy = true;
    if (btn) btn.disabled = true;
    if (label) label.textContent = '카드를 저장하는 중…';

    const ready = (async function () {
      if (img && img.getAttribute('src')) {
        try { if (img.decode) await img.decode(); } catch (_) {}
        try { img.classList.add('is-loaded'); } catch (_) {}
      }
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch (_) {}
      }
    })();

    ready.then(function () {
      // 인스타 스토리 9:16 (1080×1920) 전용 단일 엽서형 연하장 (웹 카드 복제 X)
      const q = QUOTES[currentIndex];
      if (!q) throw new Error('no quote');

      const esc = escapeHtml;
      const isLatin = q.lang !== 'kr' && q.lang !== 'ja';
      const mainLines = Array.isArray(q.quote) ? q.quote.join('<br>') : esc(q.quote);
      const quoteClass = isLatin ? 'pc-quote is-en' : (q.lang === 'ja' ? 'pc-quote is-ja' : 'pc-quote is-kr');
      const mainQuoteHtml = Array.isArray(q.quote)
        ? q.quote.map(function (ln) { return esc(ln); }).join('<br>')
        : esc(q.quote);

      let krHtml = '';
      if (isLatin && q.kr) {
        const krLines = Array.isArray(q.kr) ? q.kr : [q.kr];
        krHtml = '<p class="pc-kr">' + krLines.map(function (ln) { return esc(ln); }).join('<br>') + '</p>';
      } else if (q.lang === 'ja' && q.kr) {
        const krLines = Array.isArray(q.kr) ? q.kr : [q.kr];
        krHtml = '<p class="pc-kr">' + krLines.map(function (ln) { return esc(ln); }).join('<br>') + '</p>';
      }

      const srcImg = $('#stillImg');
      const stillSrc = (srcImg && (srcImg.currentSrc || srcImg.getAttribute('src'))) || q.still || '';
      const titleKo = q.titleKo || q.title || '';
      const titleEn = q.titleEn || '';
      const year = q.year || '';
      const metaTitle = titleKo + (titleEn ? '  ·  ' + titleEn : '') + (year ? ' (' + year + ')' : '');

      const srcSealSvg = document.querySelector('#sleeve .seal .seal-icon');
      const sealMarkup = srcSealSvg ? srcSealSvg.outerHTML : '';

      const postcard = document.createElement('div');
      postcard.className = 'postcard-export';
      postcard.innerHTML =
        '<div class="pc-frame">' +
          '<div class="pc-corner pc-corner--tl"></div>' +
          '<div class="pc-corner pc-corner--tr"></div>' +
          '<div class="pc-corner pc-corner--bl"></div>' +
          '<div class="pc-corner pc-corner--br"></div>' +

          '<header class="pc-top">' +
            '<span class="pc-top-year">2026 — 2027</span>' +
            '<span class="pc-top-label">YEAR-END LETTER</span>' +
          '</header>' +

          '<div class="pc-title-block">' +
            '<div class="pc-title-eyebrow">A LITTLE NOTE FOR YOU</div>' +
            '<div class="pc-title">Happy New Year<span class="pc-dot">.</span></div>' +
          '</div>' +

          '<figure class="pc-still">' +
            '<div class="pc-still-box">' +
              '<img class="pc-still-img" src="' + esc(stillSrc) + '" crossorigin="anonymous" alt="">' +
            '</div>' +
            '<figcaption class="pc-still-cap">' + esc(metaTitle) + '</figcaption>' +
          '</figure>' +

          '<div class="pc-quote-block">' +
            '<blockquote class="' + quoteClass + '">' + mainQuoteHtml + '</blockquote>' +
            krHtml +
          '</div>' +

          '<div class="pc-divider"><span class="pc-div-line"></span><span class="pc-div-star">✦</span><span class="pc-div-line"></span></div>' +

          '<div class="pc-letter">' +
            '<p class="pc-letter-body">올 한 해 곁에 있어 줘서 정말 고마웠어요.<br>다가오는 2027년도 다정하고<br>무사한 날들만 가득하길 바랍니다.</p>' +
          '</div>' +

          '<footer class="pc-foot">' +
            '<div class="pc-sign">' +
              '<span class="pc-sign-when">한 해의 끝에서</span>' +
              '<span class="pc-sign-name">SEO-YOUNG</span>' +
            '</div>' +
            '<div class="pc-seal">' + sealMarkup + '</div>' +
          '</footer>' +
        '</div>';

      const host = document.createElement('div');
      host.className = 'capture-host';
      host.style.cssText = 'position:fixed;left:0;top:0;width:540px;height:960px;z-index:2147483647;pointer-events:none;clip-path:inset(100%);-webkit-clip-path:inset(100%);';
      host.appendChild(postcard);
      document.body.appendChild(host);

      const waitImg = postcard.querySelector('.pc-still-img');
      const readyImg = (waitImg && waitImg.getAttribute('src'))
        ? new Promise(function (resolve) {
            if (waitImg.complete && waitImg.naturalWidth > 0) { resolve(); return; }
            waitImg.addEventListener('load', resolve, { once: true });
            waitImg.addEventListener('error', resolve, { once: true });
            setTimeout(resolve, 2500);
          })
        : Promise.resolve();

      return readyImg.then(function () {
        const frame = postcard.querySelector('.pc-frame');
        if (frame && frame.scrollHeight > frame.clientHeight + 2) postcard.classList.add('is-tight-1');
        if (frame && frame.scrollHeight > frame.clientHeight + 2) postcard.classList.add('is-tight-2');
        return window.html2canvas(postcard, {
          backgroundColor: '#f4efe6',
          scale: 2,
          useCORS: true,
          allowTaint: false,
          logging: false
        });
      }).then(function (canvas) {
        if (host.parentNode) host.parentNode.removeChild(host);
        return canvas;
      }, function (err) {
        if (host.parentNode) host.parentNode.removeChild(host);
        throw err;
      });
    }).then(function (canvas) {
      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) {
          if (!blob) { reject(new Error('empty blob')); return; }
          try {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = '2026-year-end-letter_scene-' + pad2(currentIndex + 1) + '.jpg';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 5000);
            resolve(true);
          } catch (e) { reject(e); }
        }, 'image/jpeg', 0.92);
      });
    }).then(function () {
      toast('SAVED · JPG', '이 카드를 JPG 이미지로 저장했어요.');
    }).catch(function () {
      toast('SAVE FAILED', '카드 저장에 실패했어요. 한 번 더 눌러 주세요.');
    }).then(function () {
      jpgBusy = false;
      if (btn) btn.disabled = false;
      if (label) label.textContent = orig;
    });
  }

  function bindLetterActions() {
    $('#redrawBtn').addEventListener('click', function () {
      redrawTo(pickIndex(currentIndex));
    });
    $('#allQuotesBtn').addEventListener('click', openModal);
    $('#copyLinkBtn').addEventListener('click', copyShareLink);
    const saveBtn = $('#saveJpgBtn');
    if (saveBtn) saveBtn.addEventListener('click', saveCardJpg);
  }

  function bindSound() {
    const btn = $('#soundBtn');
    const label = $('#soundLabel');
    function paint() {
      const on = Sound.isEnabled();
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
      label.textContent = on ? 'SOUND · ON' : 'SOUND · OFF';
      OstTicker.setMuted(!on);
    }
    btn.addEventListener('click', function () {
      // 첫 화면에서 자동재생이 막혀 아직 안 울리고 있을 때는 끄지 않고 바로 재생 시작
      if (Sound.isEnabled() && !OpeningBgm.isFinished() && !OpeningBgm.isPlaying()) {
        Sound.unlock();
        OpeningBgm.setEnabled(true);
        paint();
        Sound.chime(true);
        return;
      }
      const next = !Sound.isEnabled();
      Sound.setEnabled(next);
      OpeningBgm.setEnabled(next);
      paint();
      if (next) Sound.chime(true);
    });
    paint();
  }

  /* ── 전체 편수 라벨 (quotes.js 기준 자동) ──────────────────── */
  function koreanNumber(n) {
    const one = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
    const ten = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
    if (n === 0) return '0';
    if (n < 10) return one[n];
    const t = Math.floor(n / 10), o = n % 10;
    if (t === 1) return '열' + one[o];
    return (ten[t] || String(t)) + one[o];
  }

  function applyTotalLabels() {
    const nn = pad2(TOTAL);
    const hs = $('#heroScenes'); if (hs) hs.textContent = 'SCENE 01–' + nn;
    const sn = $('#sleeveNo'); if (sn) sn.textContent = 'NO. 001 / 0' + nn;
    const om = $('#openMeta'); if (om) om.textContent = '2.39 : 1 · SCENE 01–' + nn + ' · 24 FPS';
    const mt = $('#modalTitle'); if (mt) mt.textContent = koreanNumber(TOTAL) + ' 편의 장면';
    const cc = $('#cardCounter'); if (cc) cc.textContent = 'SCENE 01 / ' + nn;
    const cf = $('#cardFootScene'); if (cf) cf.textContent = 'SCENE 01 / ' + nn;
  }

  function bindStill() {
    const img = $('#stillImg');
    if (!img) return;
    img.addEventListener('load', function () {
      img.classList.add('is-loaded');
    });
    img.addEventListener('error', function () {
      img.classList.remove('is-loaded');
    });
  }

  /* ── 은은한 눈송이·영사기 먼지 입자 (배경 캔버스) ───────────── */
  function initSnowDust() {
    const canvas = document.getElementById('snowDust');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, raf = 0, running = true;
    const particles = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(randomY) {
      const big = Math.random() < 0.3;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -12 - Math.random() * 50,
        r: big ? (1.8 + Math.random() * 1.1) : (1.0 + Math.random() * 0.9),
        vy: big ? (0.4 + Math.random() * 0.34) : (0.24 + Math.random() * 0.24),
        vx: (Math.random() - 0.5) * 0.18,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.007 + Math.random() * 0.011,
        alpha: big ? (0.42 + Math.random() * 0.22) : (0.26 + Math.random() * 0.24),
        twinkle: Math.random() * Math.PI * 2
      };
    }

    function seed() {
      particles.length = 0;
      const count = w < 640 ? 34 : 52;
      for (let i = 0; i < count; i++) particles.push(spawn(true));
    }

    function frame() {
      if (!running) { raf = 0; return; }
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.drift += p.driftSpeed;
        p.twinkle += 0.02;
        p.x += p.vx + Math.sin(p.drift) * 0.28;
        p.y += p.vy;
        if (p.y > h + 16 || p.x < -20 || p.x > w + 20) {
          particles[i] = spawn(false);
          continue;
        }
        const a = p.alpha * (0.78 + 0.22 * Math.sin(p.twinkle));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
        ctx.shadowColor = 'rgba(255,255,255,0.32)';
        ctx.shadowBlur = p.r > 2 ? 2.5 : 1.5;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    }

    resize();
    seed();
    raf = requestAnimationFrame(frame);

    window.addEventListener('resize', function () {
      resize();
      seed();
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !raf) raf = requestAnimationFrame(frame);
    });
  }

  /* ── INIT ─────────────────────────────────────────────────── */
  function init() {
    if (!TOTAL) {
      console.warn('YEAR_END_QUOTES 데이터가 없습니다.');
      return;
    }
    initSnowDust();
    applyPersonalization();
    applyTotalLabels();
    buildPips();
    buildModal();
    bindOpening();
    bindLetterActions();
    bindModal();
    bindSound();
    bindStill();
    OpeningBgm.init();

    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
