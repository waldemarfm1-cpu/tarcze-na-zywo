// ==UserScript==
// @name         Tablet ChLD
// @namespace    chojnickaligadarta
// @version      1.2
// @description  Tablet przy tarczy sam włącza kolejne mecze (Chojnicka Liga Darta)
// @match        https://n01darts.com/n01/tournament/*
// @updateURL    https://waldemarfm1-cpu.github.io/tarcze-na-zywo/tablet/tablet.user.js
// @downloadURL  https://waldemarfm1-cpu.github.io/tarcze-na-zywo/tablet/tablet.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  if (window.top !== window || window.__chld) return; window.__chld = 1;
  var API = 'https://script.google.com/macros/s/AKfycbw6Wa0B38h-QZ8gTgdXaH1za3LgxPOH37GXkVctbYs6j3Kj3cwffu3zFuBZCA5KzeE/exec';
  var KOD = '2580', PO_MECZU = 30, PRZED = 8, PYTAJ = 8;
  var LS = { get: function (k) { try { return localStorage.getItem('chld_' + k) || ''; } catch (e) { return ''; } }, set: function (k, v) { try { v ? localStorage.setItem('chld_' + k, v) : localStorage.removeItem('chld_' + k); } catch (e) { } } };
  var arg = new URLSearchParams(location.search), h = arg.get('tarcza'); if (h !== null && /^[0-8]$/.test(h)) { LS.set('tarcza', h === '0' ? '' : h); LS.set('stop', ''); }
  var NR = +LS.get('tarcza'), live = /n01_live\.php$/.test(location.pathname), lista = /comp\.php$/.test(location.pathname); if (!NR || (!live && !lista)) return;

  var st = document.createElement('style'); st.textContent =
    '#chld{position:fixed;inset:0;z-index:2147483000;background:#0d0f0e;color:#fff;font-family:Arial,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4vmin;box-sizing:border-box}' +
    '#chld .t{font-size:6vmin;font-weight:bold;background:#b3131c;border-radius:2vmin;padding:1.5vmin 5vmin;margin-bottom:5vmin;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '#chld .n{font-size:8vmin;font-weight:bold;line-height:1.25}#chld .m{font-size:4.5vmin;color:#cfd4d1;margin-top:3vmin;line-height:1.4}' +
    '#chldp{position:fixed;left:3vw;right:3vw;top:22vh;z-index:2147483000;background:#0d0f0e;color:#fff;font-family:Arial,sans-serif;border-radius:2vmin;padding:2.5vmin;text-align:center;font-size:4.5vmin;box-shadow:0 1vmin 5vmin rgba(0,0,0,.6);box-sizing:border-box}' +
    '#chldp b{display:block;margin-bottom:2vmin}#chldp div{display:flex;gap:2vmin}#chldp button,#chldk button{flex:1;font:bold 5vmin Arial,sans-serif;padding:3vmin 1vmin;border:0;border-radius:1.5vmin;background:#b3131c;color:#fff}' +
    '#chld .x{font:bold 5vmin Arial,sans-serif;margin-top:5vmin;padding:3vmin 5vmin;border:0;border-radius:1.5vmin;background:#b3131c;color:#fff}' +
    '#chldk{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.92);color:#fff;font:5vmin Arial,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center}#chldk .k{display:grid;grid-template-columns:repeat(3,20vmin);gap:2vmin;margin-top:3vmin}#chldk .k button{background:#33403a}' +
    'body.chldgra #menu_new{visibility:hidden}#chldr{position:fixed;right:0;top:0;width:12vmin;height:12vmin;z-index:2147482999;touch-action:none}';
  document.head.appendChild(st);
  function el(t, a, tekst) { var x = document.createElement(t); if (a) x.className = a; if (tekst != null) x.textContent = tekst; return x; }
  function usun(id) { var x = document.getElementById(id); if (x) x.remove(); }

  // wyjście awaryjne: przytrzymać 3 sekundy, potem kod; wraca zwykła Nakka, a „Włącz” przywraca automat
  function przytrzymaj(x, f) { var z = 0; x.addEventListener('pointerdown', function () { clearTimeout(z); z = setTimeout(f, 3000); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { x.addEventListener(e, function () { clearTimeout(z); }); }); x.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }
  function kod() {
    if (document.getElementById('chldk')) return; var w = el('div'), p = el('div', '', 'Podaj kod'), k = el('div', 'k'), s = ''; w.id = 'chldk'; w.append(p, k);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Wróć', '0'].forEach(function (c) { var b = el('button', '', c); b.onclick = function () { if (c === 'Wróć') return w.remove(); s += c; p.textContent = s.replace(/./g, '●'); if (s.length < KOD.length) return; if (s === KOD) { LS.set('stop', '1'); location.reload(); } else { s = ''; p.textContent = 'Zły kod'; } }; k.append(b); });
    document.body.append(w);
  }
  if (LS.get('stop')) { var w = el('button', '', 'Włącz automat, tarcza ' + NR); w.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:12vh;z-index:2147483000;font:bold 16px Arial;padding:14px 22px;border:0;border-radius:10px;background:#b3131c;color:#fff'; w.onclick = function () { LS.set('stop', ''); location.reload(); }; document.body.append(w); return; }
  function czuwaj() { try { navigator.wakeLock && document.visibilityState === 'visible' && navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } czuwaj(); document.addEventListener('visibilitychange', czuwaj);

  /* ---- w trakcie meczu ---- */
  if (live) {
    var r = el('div'); r.id = 'chldr'; przytrzymaj(r, kod); document.body.append(r); var konczy = 0, wybrane = false, wychodzi = false;
    setInterval(function () {
      var d = window.n01_data && window.n01_data.setData; if (wychodzi || !d || !d.statsData || !d.legData) return; document.body.classList.toggle('chldgra', !d.endMatch);
      if (d.endMatch) {
        usun('chldk'); if (!konczy) konczy = Date.now() + PO_MECZU * 1000; var s = Math.ceil((konczy - Date.now()) / 1000);
        if (s <= 0) { wychodzi = true; setTimeout(function () { location.reload(); }, 25000); window.netExitUser(); return; }
        var k = document.getElementById('chldp'); if (!k) { k = el('div'); k.id = 'chldp'; k.style.top = '2vh'; document.body.append(k); } k.textContent = 'Koniec meczu. Następny za ' + s + ' s. Zły wynik? Popraw go teraz.'; return;
      }
      if (konczy) { konczy = 0; usun('chldp'); }
      var L = window.currentLegData && window.currentLegData(), zero = L && !d.currentLeg && !d.currentSet && d.statsData.every(function (x) { return !+x.winLegs && !+x.winSets; }) && L.playerData.every(function (p) { return p.length < 2; });
      if (!zero || wybrane) return usun('chldp'); if (document.getElementById('chldp')) return;
      var b = el('div'), g = el('div'); b.id = 'chldp'; b.append(el('b', '', 'Tarcza ' + NR + '. Kto zaczyna?'), g); [0, 1].forEach(function (i) { var x = el('button', '', d.statsData[i].name); x.onclick = function () { wybrane = true; usun('chldp'); window.changeFirst(i); }; g.append(x); }); document.body.append(b);
    }, 500); return;
  }

  /* ---- lista meczów: zasłonięta, tablet pyta pomocnika o mecz dla swojej tarczy ---- */
  var td = arg.get('id') || '', dol = function () { var q = window.n01_data && window.n01_data.tournamentOptions; return !!(q && q.tpid && q.tdid === td); };
  // Nakka wczytuje dane chwilę po otwarciu strony: czekamy na nie i nigdy nie odświeżamy w kółko
  var czekaOd = Date.now(), pas = null, czek = setInterval(function () {
    if (dol()) { clearInterval(czek); if (pas) pas.remove(); automat(); return; }
    if (!pas && Date.now() - czekaOd > 3000) { pas = el('div', '', 'Tarcza ' + NR + '. Kliknij „Dołącz” u góry po prawej i wpisz hasło turnieju.'); pas.id = 'chldp'; pas.style.cssText = 'top:auto;bottom:3vh'; document.body.append(pas); }
  }, 300);
  function automat() {
  var o = el('div'), gora = el('div', 't', 'Tarcza ' + NR), n = el('div', 'n', 'Łączę się…'), m = el('div', 'm'); o.id = 'chld'; o.append(gora, n, m); document.body.append(o); przytrzymaj(gora, kod);
  function pokaz(a, b) { n.textContent = a; m.textContent = b || ''; }
  function pole(x) { return [].filter.call(document.querySelectorAll('.match_button[tpid]'), function (e) { var t = e.getAttribute('ttype'), p = e.getAttribute('tpid'), v = e.getAttribute('vstpid') || e.getAttribute('vsTpid'); return t === x.t && (+e.getAttribute('round') || 0) === (x.t === 'rr' ? +e.getAttribute('round') || 0 : x.r) && ((p === x.a && v === x.b) || (p === x.b && v === x.a)); }); }
  function wejdz(x) { // klika mecz tak jak gracz
    var P = pole(x), e = P.filter(function (q) { return q.classList.contains('in_the_game_join'); })[0] || P.filter(function (q) { return !q.classList.contains('in_the_game'); })[0]; if (!e) return P.length ? 'inny' : 'brak';
    e.click(); var ile = 0, z = setInterval(function () { var l = document.getElementById('menu_live'); if (l && l.offsetParent) { clearInterval(z); l.click(); } else if (++ile > 20) { clearInterval(z); location.reload(); } }, 250); return 'ok';
  }
  var start = Date.now(), cel = '', od = 0, wchodzi = false, ost = null, zleOd = 0;
  window.alert = function (t) { wchodzi = true; pokaz('Nakka nie wpuściła do meczu', String(t)); var b = el('button', 'x', 'Wpisz hasło jeszcze raz'); b.onclick = function () { clearTimeout(z); o.remove(); var j = document.getElementById('button_join'); if (j) j.click(); setInterval(function () { if (!dol()) location.reload(); }, 1000); }; o.append(b); var z = setTimeout(function () { location.reload(); }, 30000); };
  function pytaj() {
    if (wchodzi) return; fetch(API + '?s=' + NR + '&td=' + encodeURIComponent(td)).then(function (x) { return x.json(); }).then(function (x) { ost = x; zleOd = 0; }).catch(function () { if (!zleOd) zleOd = Date.now(); });
  }
  pytaj(); setInterval(pytaj, PYTAJ * 1000);
  setInterval(function () {
    if (wchodzi) return; if (Date.now() - start > 300000 && !cel) return location.reload();
    if (zleOd && Date.now() - zleOd > 15000) return pokaz('Brak internetu', 'Sam spróbuję ponownie.');
    if (!ost) return; if (!ost.ok) return pokaz('Czekamy na turniej', ost.blad || ''); if (ost.p) { cel = ''; return pokaz('Przerwa', 'Organizator wstrzymał mecze na tej tarczy.'); }
    var x = ost.g || ost.n; if (!x) { cel = ''; return pokaz('Czekamy na następny mecz', 'Gracze kończą na innej tarczy. Włączy się sam.'); }
    var id = x.t + x.r + x.a + x.b, opis = x.e + (x.s ? '. Sędziuje: ' + x.s : ''); if (cel !== id) { cel = id; od = Date.now(); }
    var ile = Math.ceil(((ost.g ? 1 : PRZED) * 1000 - (Date.now() - od)) / 1000); pokaz(x.na + ' – ' + x.nb, opis + (ile > 0 && !ost.g ? '. Start za ' + ile + ' s' : '')); if (ile > 0) return;
    if (!document.querySelector('.match_button[tpid]')) { if (Date.now() - od > 20000) location.reload(); return; }
    var w = wejdz(x); if (w === 'ok') { wchodzi = true; setTimeout(function () { location.reload(); }, 25000); return; }
    if (Date.now() - od > 40000) { if (w === 'inny') pokaz('Ten mecz jest na innym tablecie', x.na + ' – ' + x.nb); if (Date.now() - start > 60000) location.reload(); }
  }, 500);
  }
})();
