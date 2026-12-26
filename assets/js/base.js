/* AERON Solutions: comportamento comum das paginas internas. Sem biblioteca externa.
   Cada cena (tour.js, google.js...) se registra com AERON.cena({mede, acompanha, pinta}). */
(function () {
  "use strict";
  var D = document, R = D.documentElement, W = window, PI = Math.PI, A = W.AERON = { t: 0, sujo: 2 }, U = A.U = {};
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function lim(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lin(a, b, x) { return lim((x - a) / (b - a), 0, 1); }
  function ss(a, b, x) { x = lin(a, b, x); return x * x * (3 - 2 * x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function sai(x) { return 1 - Math.pow(1 - x, 4); }
  U.$ = $; U.$$ = $$; U.lim = lim; U.lin = lin; U.ss = ss; U.mix = mix; U.sai = sai;
  U.io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  U.raio = function (g, d) { g *= PI / 180; return (d + 1) * Math.sin(g) / (d + Math.cos(g)); };
  U.pos = function (el) { var b = el.getBoundingClientRect(); return { y: b.top + W.scrollY, h: b.height }; };

  var rm = A.rm = R.classList.contains("rm"), EMPE = A.empe = matchMedia("(max-width:600px),(orientation:portrait)");
  A.leve = EMPE.matches || matchMedia("(pointer:coarse)").matches; A.IMG = "assets/img/";
  var G = A.G = {}, cenas = [], giros = [], y = W.scrollY, ultimo = 0, manual = false, larg = R.clientWidth;
  var rato = A.rato = { x: 0, y: 0, a: 0, b: 0 };
  A.cena = function (c) { cenas.push(c); return c; };

  /* ---------- palco 360 no fundo da pagina ---------- */
  A.mundo = function (opt) {
    var cv = $("#mundo"); if (!cv) return null;
    try { return A.P = new W.Pano(cv, opt || {}); } catch (e) { R.classList.add("sem-gl"); return null; }
  };
  A.semGL = function () { R.classList.add("sem-gl"); A.P = null; mede(); };

  /* ---------- arrastar para girar, com inercia. g.x e g.y em graus ---------- */
  A.girar = function (el, o) {
    var g = { x: 0, y: 0, vx: 0, vy: 0, id: null, el: el, usou: false, min: o.min || -58, max: o.max || 42 }, px, py;
    function esc() { return 180 / PI / Math.max(60, o.escala()); }
    el.addEventListener("pointerdown", function (e) { if (e.button || !A.P) return; g.id = e.pointerId; px = e.clientX; py = e.clientY; g.vx = g.vy = 0; el.setPointerCapture(e.pointerId); el.classList.add("girando"); });
    el.addEventListener("pointermove", function (e) {
      if (g.id !== e.pointerId) return;
      var q = esc(), dx = -(e.clientX - px) * q, dy = e.pointerType === "touch" ? 0 : (e.clientY - py) * q; px = e.clientX; py = e.clientY;
      g.x += dx; g.y = lim(g.y + dy, g.min, g.max); g.vx = mix(g.vx, dx, .5); g.vy = mix(g.vy, dy, .5); g.usou = true; A.sujo = 2;
    });
    ["pointerup", "pointercancel"].forEach(function (n) { el.addEventListener(n, function () { g.id = null; el.classList.remove("girando"); }); });
    el.addEventListener("keydown", function (e) {
      var k = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (!k) return;
      e.preventDefault(); g.x += k[0]; g.y = lim(g.y + k[1], g.min, g.max); g.usou = true; A.sujo = 2;
    });
    giros.push(g); return g;
  };
  if (matchMedia("(hover:hover)").matches) W.addEventListener("pointermove", function (e) { rato.a = e.clientX / G.w * 2 - 1; rato.b = e.clientY / G.ih * 2 - 1; }, { passive: true });

  /* ---------- medidas ---------- */
  var secs = [], topo = $("#topo"), linha = $("#linha"), zap = $("#zap"), fim = $(".fim"), terra = $(".fim__terra"), dica = $(".inicio__dica"), yAntes = y, falou = false;
  function mede() {
    var c = $("[data-capa]"); G.w = R.clientWidth; G.ih = W.innerHeight; G.vh = c ? c.offsetHeight : G.ih; G.pt = EMPE.matches; G.max = R.scrollHeight - G.ih;
    secs = $$("[data-tom]").map(function (s) { var p = U.pos(s), b = getComputedStyle(s).backgroundColor; p.tom = s.dataset.tom; p.cor = s.dataset.cor || (/, 0\)$|transparent/.test(b) ? "" : b); return p; });
    G.fim = fim ? U.pos(fim) : { y: G.max + G.ih, h: 0 };
    var pe = $(".rodape"); G.pe = pe ? U.pos(pe).y : 1e9; G.was = $$('a.bt[href*="wa.me"]').map(U.pos);
    if (A.P) A.P.resize();
    corre.forEach(function (c) { var b = c.el.parentNode; c.y = U.pos(b).y; c.h = b.offsetHeight; c.s = Math.max(0, c.el.offsetWidth - b.offsetWidth); });
    cenas.forEach(function (c) { if (c.mede) c.mede(); }); A.sujo = 2;
  }
  A.mede = mede;
  var corre = $$("[data-corre]").map(function (el) { return { el: el, v: +el.dataset.corre }; }); /* faixas que deslizam com a rolagem */

  corre.forEach(function (c) { /* quem navega pelo teclado sempre ve o item em foco */
    c.el.addEventListener("focusin", function (e) { var b = e.target.getBoundingClientRect(); if (b.left < 0 || b.right > G.w) c.f = (c.f || 0) + G.w / 2 - (b.left + b.right) / 2; });
    c.el.addEventListener("focusout", function () { c.f = 0; });
  });

  /* ---------- pecas que acompanham a rolagem ---------- */
  function acompanha(yy) {
    var at = secs[0]; secs.forEach(function (s) { if (yy >= s.y - 40) at = s; });
    if (at && topo) {
      topo.classList.toggle("escuro", at.tom === "escuro"); topo.classList.toggle("cheio", !!at.cor); topo.style.backgroundColor = at.cor;
      if (Math.abs(yy - yAntes) > 6) { topo.classList.toggle("some", yy > yAntes && yy > G.ih * .35 && !topo.classList.contains("aberto")); yAntes = yy; }
      linha.style.transform = "scaleX(" + lin(0, G.max, yy) + ")";
    }
    if (dica) dica.classList.toggle("foi", yy > G.ih * .06);
    corre.forEach(function (c) { if (yy < c.y - G.ih || yy > c.y + c.h) return; var k = rm ? 0 : lin(c.y - G.ih, c.y + c.h, yy) - .5; c.el.style.transform = "translate3d(" + (-c.v * k * c.s + (c.f || 0)).toFixed(1) + "px,0,0)"; });
    if (terra && yy > G.fim.y - G.ih) terra.style.transform = "translate3d(0," + ((1 - sai(lin(G.fim.y - G.ih, G.max, yy))) * (rm ? 0 : G.ih * .3)).toFixed(1) + "px,0)";
    cenas.forEach(function (c) { if (c.acompanha) c.acompanha(yy); });
    if (zap) { /* depois das cenas: no celular ele so se apresenta quando nao cobre nada */
      var on = yy > G.ih * .7 && yy < G.fim.y - G.ih * .2 && yy + G.ih < G.pe + 20 && !G.was.some(function (b) { return b.y < yy + G.ih - 8 && b.y + b.h > yy; }); zap.classList.toggle("on", on);
      if (on && !falou && !(G.pt && zap.classList.contains("sobe"))) { falou = true; zap.classList.add("fala"); setTimeout(function () { zap.classList.remove("fala"); }, 2600); }
    }
  }

  /* ---------- titulos: linha por linha, abrindo na largura ---------- */
  function quebra(el) {
    var txt = el.textContent.trim(), ls = [], top = null; el.textContent = "";
    var ws = txt.split(/\s+/).map(function (w) { var s = D.createElement("span"); s.textContent = w; el.appendChild(s); el.appendChild(D.createTextNode(" ")); return s; });
    ws.forEach(function (s) { var o = s.offsetTop; if (top === null || Math.abs(o - top) > 4) { ls.push([]); top = o; } ls[ls.length - 1].push(s.textContent); });
    el.textContent = "";
    ls.forEach(function (l, i) { var s = D.createElement("span"); s.className = "ln"; s.style.setProperty("--i", i); s.textContent = l.join(" ") + " "; el.appendChild(s); });
    el.classList.add("ab"); el._txt = txt;
    el.addEventListener("transitionend", function f(e) { /* volta a ser texto comum: quebra certo se a janela mudar */
      if (e.propertyName !== "font-stretch" || e.target !== el.lastChild) return;
      el.removeEventListener("transitionend", f); el.classList.remove("ab", "vi"); el.textContent = el._txt;
    });
  }
  function titulos() {
    if (rm) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vi"); o.unobserve(e.target); } }); }, { rootMargin: "0px 0px -14% 0px" });
    $$("[data-abre]").forEach(function (h) { quebra(h); o.observe(h); });
  }
  /* pecas que so ganham a classe "vi" quando aparecem (linhas, numeros, listas) */
  function chega() {
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vi"); o.unobserve(e.target); } }); }, { rootMargin: "0px 0px -16% 0px" });
    $$("[data-chega]").forEach(function (h) { o.observe(h); });
  }

  /* ---------- as quatro etapas: abrem na largura conforme a rolagem, ou no toque ---------- */
  $$(".passos").forEach(function (ol) {
    var li = $$("li", ol), dona = false, at = 0;
    function abre(i) { if (i === at) return; at = i; li.forEach(function (l, n) { l.classList.toggle("on", n === i); }); }
    li.forEach(function (l, i) {
      l.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { dona = true; abre(i); } });
      ["click", "focus"].forEach(function (n) { $("button", l).addEventListener(n, function () { dona = true; abre(i); }); });
    });
    ol.addEventListener("pointerleave", function () { dona = false; });
    cenas.push({ acompanha: function () { if (dona) return; var b = ol.getBoundingClientRect(); if (b.bottom < 0 || b.top > G.ih) return; abre(lim(Math.floor(lin(G.ih * .74, G.ih * .12, b.top) * 4), 0, 3)); } });
  });

  /* ---------- menu e ancoras ---------- */
  var bm = $("#btMenu"), viagem = 0;
  function menu(v) { if (!topo) return; topo.classList.toggle("aberto", v); bm.setAttribute("aria-expanded", v); bm.textContent = v ? "Fechar" : "Menu"; R.style.overflow = v ? "hidden" : ""; }
  if (bm) bm.addEventListener("click", function () { menu(!topo.classList.contains("aberto")); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && topo && topo.classList.contains("aberto")) { menu(false); bm.focus(); } });
  A.vai = function (ate) {
    ate = Math.min(ate, G.max); var de = W.scrollY, n = Math.abs(ate - de) / G.ih, id = ++viagem, t0 = performance.now(), dur = lim(n * 1050, 600, 3600);
    if (rm || n > 6) { W.scrollTo(0, ate); y = ate; A.sujo = 2; return; }
    (function f(a) { if (id !== viagem) return; var k = lin(0, dur, a - t0); W.scrollTo(0, mix(de, ate, k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) requestAnimationFrame(f); })(t0);
  };
  ["wheel", "touchstart", "pointerdown"].forEach(function (n) { W.addEventListener(n, function () { viagem++; }, { passive: true }); });
  $$('a[href^="#"]').forEach(function (a) { a.addEventListener("click", function (e) { var el = $(a.getAttribute("href")); if (!el) return; e.preventDefault(); menu(false); A.vai(U.pos(el).y); if (a.classList.contains("salto")) { el.tabIndex = -1; el.focus({ preventScroll: true }); } }); });
  var ano = $("#ano"); if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- lista de trabalhos: a mesma do painel ---------- */
  var lista = null;
  A.trabalhos = function (cat) {
    lista = lista || fetch("portfolio.json").then(function (r) { if (!r.ok) throw 0; return r.json(); });
    return lista.then(function (j) { return j.items.filter(function (i) { return i.active !== false && i.category === cat; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); });
  };

  /* ---------- quadro a quadro ---------- */
  function pinta(yy, dt) { cenas.forEach(function (c) { if (c.pinta) c.pinta(yy, A.t, dt || 0); }); }
  function quadro(n) {
    requestAnimationFrame(quadro);
    var dt = Math.min(.05, (n - ultimo) / 1000), vivo = false; ultimo = n; if (manual || D.hidden) return;
    A.t += dt; rato.x = mix(rato.x, rato.a, 1 - Math.exp(-dt * 2.2)); rato.y = mix(rato.y, rato.b, 1 - Math.exp(-dt * 2.2));
    var alvo = W.scrollY, dif = alvo - y; y = rm || Math.abs(dif) < .4 || Math.abs(dif) > G.ih * 4 ? alvo : y + dif * (1 - Math.exp(-dt * 11));
    giros.forEach(function (g) { if (g.id === null && (g.vx || g.vy)) { g.x += g.vx; g.y = lim(g.y + g.vy, g.min, g.max); g.vx *= Math.exp(-dt * 3.4); g.vy *= Math.exp(-dt * 3.4); if (Math.abs(g.vx) + Math.abs(g.vy) < .004) g.vx = g.vy = 0; } vivo = vivo || g.id !== null || g.vx; });
    acompanha(y);
    if (!rm || vivo || Math.abs(dif) > .1 || A.sujo > 0) { pinta(y, dt); A.sujo--; }
  }
  /* ganchos para conferir quadro a quadro */
  A.fixa = function (yy, t) { manual = true; A.t = t || 0; y = yy; acompanha(yy); pinta(yy, 0); }; A.solta = function () { manual = false; };

  D.addEventListener("DOMContentLoaded", function () {
    mede(); chega();
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(function () { titulos(); mede(); });
    W.addEventListener("load", mede);
    W.addEventListener("resize", function () { if (R.clientWidth === larg && matchMedia("(pointer:coarse)").matches) return; larg = R.clientWidth; mede(); });
    if (W.ResizeObserver) { var h0 = 0; new ResizeObserver(function () { var h = R.scrollHeight; if (Math.abs(h - h0) > 2) { h0 = h; mede(); } }).observe(D.body); }
    requestAnimationFrame(quadro);
  });
})();
