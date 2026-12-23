/*!
 * 꿀툴저장소 My · 내 저장함 공통 헤더 스크립트 (nav-my.js) — 2026-12-23
 * - 전 페이지 헤더 우측(.nav-right)에 `My · 내 저장함` 알약(북마크 아이콘 + 찜 개수 뱃지)을 주입한다.
 * - 찜 개수는 기존 북마크 키 `bmk:{id}` 를 그대로 세며, 북마크를 누른 직후 실시간으로 갱신한다.
 * - 툴 상세(tools/*.html) 방문과 툴 링크 클릭을 `my:recent`(최신순 최대 8개)에 기록한다.
 * - 로그인·서버 없음: 모든 값은 방문자 브라우저의 localStorage 에만 저장된다.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var src = script ? (script.getAttribute('src') || '') : '';
  var PREFIX = src.indexOf('../') === 0 ? '../' : '';
  var RECENT_KEY = 'my:recent', RECENT_MAX = 8;
  var docEl = document.documentElement;
  var hub = docEl.getAttribute('data-hub-lang');

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- CSS ---------- */
  var CSS = [
    '.nav-my{display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 10px 0 11px;border-radius:999px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.08);color:#fff;font-size:12.5px;font-weight:700;letter-spacing:-.015em;white-space:nowrap;flex:none;text-decoration:none;transition:background .15s ease,border-color .15s ease,color .15s ease;}',
    '.nav-my:hover{border-color:var(--lime,#D4FF3F);color:var(--lime,#D4FF3F);}',
    '.nav-my svg{width:14px;height:14px;flex:none;}',
    '.nav-my .nm-short{display:none;}',
    '.nav-my .my-cnt{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 5px;border-radius:999px;background:var(--lime,#D4FF3F);color:var(--ink,#0B0E17);font-size:10.5px;font-weight:800;line-height:1;letter-spacing:0;}',
    '.nav-my.is-on{background:var(--lime,#D4FF3F);border-color:var(--lime,#D4FF3F);color:var(--ink,#0B0E17);box-shadow:0 8px 18px -10px rgba(212,255,63,.55);}',
    '.nav-my.is-on svg{fill:currentColor;}',
    '.nav-my.is-on .my-cnt{background:var(--ink,#0B0E17);color:var(--lime,#D4FF3F);}',
    '@media (min-width:900px){.nav-my{height:40px;padding:0 11px 0 12px;}}',
    /* 데스크톱 한 줄 유지: 홈(index)은 검색창·메뉴 간격을 조금 줄이고, EN/JA 홈은 검색창을 숨겨 한 줄에 맞춘다 */
    '@media (min-width:1280px){',
    '  html[lang="ko"] .nav-links{gap:18px!important;}',
    '  html[lang="ko"] .nav-search{width:150px!important;}',
    '  html[lang="ko"] .nav-cta{padding:0 12px!important;}',
    '  html[lang="en"] .nav-search,html[lang="ja"] .nav-search{display:none!important;}',
    '  html[lang="en"] .nav-cta,html[lang="ja"] .nav-cta{padding:0 12px!important;}',
    '}',
    '@media (min-width:900px) and (max-width:1279px){html[lang="ko"] .nav-cta{font-size:11.5px;padding:6px 10px;min-height:34px;}}',
    '@media (max-width:480px){',
    '  .nav-my{min-height:34px;height:auto;padding:3px 5px;font-size:10.5px;line-height:1.2;gap:3px;}',
    '  .nav-my .nm-full{display:none;}',
    '  .nav-my .nm-short{display:inline;}',
    '  .nav-my svg{width:12px;height:12px;}',
    '  .nav-my .my-cnt{min-width:16px;height:16px;font-size:9.5px;padding:0 4px;}',
    '  .nav-right{gap:3px!important;}',
    '  .nav-cta{display:none!important;}',
    '  .logo-name{font-size:18px!important;}',
    '  .nav-back{padding:5px 5px!important;font-size:10px!important;}',
    '  .lang-switch{height:34px!important;padding:2px!important;}',
    '  .lang-switch a{padding:0 3px!important;font-size:9px!important;}',
    '}',
    '@media (max-width:374px){',
    '  .nav-my{font-size:10.5px;padding:3px 5px;}',
    '  .nav-back{font-size:10.5px!important;}',
    '}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('kkMyNavCss')) return;
    var st = document.createElement('style');
    st.id = 'kkMyNavCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- 찜 개수 ---------- */
  function countSaved() {
    var n = 0;
    try {
      var ls = window.localStorage;
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (k && k.indexOf('bmk:') === 0 && ls.getItem(k) === '1') n++;
      }
    } catch (e) {}
    return n;
  }

  var pill = null;
  function update() {
    if (!pill) pill = document.querySelector('.nav-my');
    if (!pill) return;
    var el = pill.querySelector('[data-mycount]');
    if (el) el.textContent = String(countSaved());
  }

  function build() {
    if (document.querySelector('.nav-my')) { pill = document.querySelector('.nav-my'); update(); return; }
    var host = document.querySelector('.nav-right') || document.querySelector('.nav');
    if (!host) return;
    var a = document.createElement('a');
    a.className = 'nav-my';
    a.id = 'navMy';
    var href = PREFIX + 'my.html';
    if (hub) href += '?lang=' + hub;
    a.setAttribute('href', href);
    a.setAttribute('aria-label', 'My · 내 저장함');
    if (/\/my\.html$/i.test(location.pathname || '')) {
      a.classList.add('is-on');
      a.setAttribute('aria-current', 'page');
    }
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4.2L5.5 20V5a1 1 0 0 1 1-1Z"/></svg>' +
      '<span class="nm-full">My · 내 저장함</span><span class="nm-short">My</span><span class="my-cnt" data-mycount>0</span>';
    var sw = host.querySelector('.lang-switch');
    if (sw) host.insertBefore(a, sw); else host.appendChild(a);
    pill = a;
    update();
  }

  /* ---------- 최근 본 툴 (my:recent) ---------- */
  function readRecent() {
    try {
      var a = JSON.parse(lsGet(RECENT_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function pushRecent(id) {
    if (!id) return;
    var a = readRecent().filter(function (x) { return x && x.id !== id; });
    a.unshift({ id: id, ts: Date.now() });
    if (a.length > RECENT_MAX) a.length = RECENT_MAX;
    lsSet(RECENT_KEY, JSON.stringify(a));
  }
  function toolIdFromHref(href) {
    if (!href) return '';
    var m = String(href).match(/tools\/([a-z0-9_-]+)\.html/i);
    return m ? m[1].toLowerCase() : '';
  }

  /* 툴 상세 페이지 방문 기록 */
  (function recordVisit() {
    var m = (location.pathname || '').match(/\/tools\/([a-z0-9_-]+)\.html/i);
    if (m) pushRecent(m[1].toLowerCase());
  })();

  /* 툴 카드·로고 타일·관련 툴 링크 클릭 기록 + 북마크 클릭 직후 뱃지 갱신 */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-bmk]')) setTimeout(update, 0);
    var a = t.closest('a[href]');
    if (a) {
      var id = toolIdFromHref(a.getAttribute('href'));
      if (id) pushRecent(id);
    }
  }, false);

  window.addEventListener('storage', function (ev) {
    if (!ev || !ev.key) return;
    if (ev.key.indexOf('bmk:') === 0) update();
  });

  injectCss();
  build();

  window.KKMy = { update: update, count: countSaved, recent: readRecent, pushRecent: pushRecent };
})();
