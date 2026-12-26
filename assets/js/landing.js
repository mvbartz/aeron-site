/* AERON: pagina de Landing Pages. Uma pagina real de cliente, capturada em dez larguras, fica presa
   na tela e mostra cada motivo: carrega num piscar, um botao so, vira celular, abre a conversa pronta. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, mix = U.mix, ss = U.ss, lin = U.lin, lim = U.lim, calmo = A.rm;
  var LARG = [1440, 1240, 1080, 940, 820, 720, 600, 500, 430, 390]; /* larguras capturadas */
  var BOTAO = { 1440: [108, 616], 1240: [108, 613], 1080: [108, 602], 940: [56, 574], 820: [56, 563], 720: [56, 556], 600: [40, 528], 500: [40, 520], 430: [40, 527], 390: [40, 527] }; /* onde fica o "Fale conosco" em cada uma */
  var FALA = .92, cena = $("#cena"), jan = $("#janela"), ims = LARG.map(function (l) { return $('[data-l="' + l + '"]', jan); }), foco = $("#foco"), branco = $("#branco"), papo = $("#papo"), alca = $("#alca"), tela = $("#tela");
  var itens = $$("#motivos li"), zap = $("#zap"), txt = $(".lp__capa .inicio__txt"), N = itens.length, est = 0, pesos = [0, 0, 0, 0], nasce = calmo ? 1 : 0, k = 1, L = 1440, solta = 0, mao = 0, arr = null, vivo = -1, tPisca = 0;
  $("#lpMotivos").style.setProperty("--telas", N * FALA + 1);

  /* a primeira imagem ja vem no HTML; as outras chegam depois, sem disputar com a abertura */
  function traz() { ims.forEach(function (im) { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute("data-src"); } }); }
  if (calmo) window.addEventListener("load", traz); else traz();
  ims[0].decode ? ims[0].decode().then(pronto, pronto) : pronto();
  function pronto() { A.pronto = 1; A.nitida = 1; A.sujo = 2; }

  /* ---------- onde a janela fica em cada momento ---------- */
  function base() {
    var W = G.w, H = G.ih, m = G.marg, r = {};
    if (G.pt) {
      var util = H - G.painel - G.topo;
      r.A = { L: 1440, k: Math.min((W - 2 * m) / 1440, H * .36 / 900), cx: W / 2, cy: G.capa + (G.vh - G.capa) * .5 };
      r.B = { L: 820, k: Math.min((W - 2 * m) / 820, (util - 30) / 900), cx: W / 2, cy: G.topo + util * .5 };
      r.C = { L: 390, k: Math.min((util - 26) / 844, (W - 2 * m) / 390), cx: W / 2, cy: r.B.cy };
    } else {
      r.A = { L: 1440, k: Math.min(W * .475 / 1440, H * .76 / 900), cx: W * .725, cy: H * .535 };
      r.B = { L: 1440, k: Math.min(W * .5 / 1440, H * .78 / 900), cx: W * .715, cy: H * .52 };
      r.C = { L: 390, k: Math.min(H * .8 / 844, 1.06), cx: W * .715, cy: H * .505 };
    }
    return r;
  }
  function onde(u) { return u < 1 ? { i: 0, p: 0 } : { i: Math.min(N - 1, Math.floor((u - 1) / FALA)), p: lin(0, 1, (u - 1) / FALA % 1) }; }
  function log(a, b, p) { return Math.exp(mix(Math.log(a), Math.log(b), p)); }

  function pinta(yy, t, dt) {
    if (yy > G.cena.y + G.cena.h) return;
    var u = (yy - G.cena.y) / G.vh, r = base(), a = r.A, b = r.B, c = r.C, o = onde(u), s = ss(.08, .96, u), e, x, y, w, h, i, q, f, alt;
    nasce = calmo ? 1 : Math.min(1, nasce + (dt || 1) / 1.9);
    /* do computador ao celular: no terceiro motivo, acompanhando a rolagem */
    e = u < 1 + 2 * FALA ? 0 : calmo ? 1 : U.io(lin(1 + 2.08 * FALA, 1 + 2.82 * FALA, u));
    L = log(log(390, a.L, U.io(nasce)), b.L, s); L = log(L, c.L, e); k = mix(mix(a.k, b.k, s), c.k, e); x = mix(mix(a.cx, b.cx, s), c.cx, e); y = mix(mix(a.cy, b.cy, s), c.cy, e);
    /* a mao manda enquanto arrasta; depois volta ao compasso da rolagem */
    if (arr === null) { if (Math.abs(yy - mao) > G.ih * .1) solta = 0; vivo = dt ? mix(vivo, solta ? 1 : 0, 1 - Math.exp(-dt * 7)) : (solta ? 1 : 0); } else vivo = 1;
    if (vivo > .002) { L = log(L, solta || pinta.ult, vivo); k = mix(k, G.pt ? mix(b.k, c.k, lin(820, 390, L)) : mix(b.k, c.k, Math.pow(lin(1440, 390, L), 1.4)), vivo); }
    if (solta) pinta.ult = solta;
    alt = mix(900, 844, lin(1440, 620, L)); w = L * k; h = alt * k;
    jan.style.width = w.toFixed(1) + "px"; jan.style.height = h.toFixed(1) + "px"; jan.style.transform = "translate3d(" + (x - w / 2).toFixed(1) + "px," + (y - h / 2).toFixed(1) + "px,0)";
    for (i = 0; i < LARG.length - 1 && LARG[i] > L + .5; i++); while (i > 0 && !ims[i].naturalWidth) i--; /* se ainda nao chegou, usa a mais proxima */
    ims.forEach(function (im, n) { var on = n === i; if (im._on !== on) { im._on = on; im.style.visibility = on ? "visible" : "hidden"; } });
    /* alca e nome da tela */
    alca.style.transform = "translate3d(" + (x + w / 2).toFixed(1) + "px," + y.toFixed(1) + "px,0)"; alca.setAttribute("aria-valuenow", Math.round(L));
    q = L > 1000 ? "Computador" : L > 560 ? "Tablet" : "Celular"; if (tela.textContent !== q) { tela.textContent = q; alca.setAttribute("aria-valuetext", q); }
    tela.style.transform = "translate3d(" + (x - w / 2).toFixed(1) + "px," + (y + h / 2).toFixed(1) + "px,0)"; tela.style.fontStretch = mix(76, 122, lin(390, 1440, L)).toFixed(1) + "%";

    est = u < .8 ? -1 : o.i; for (i = 0; i < N; i++) pesos[i] = calmo || !dt ? +(i === est) : mix(pesos[i], +(i === est), 1 - Math.exp(-dt * 6));
    /* 1. carrega num piscar: a folha em branco some de cima para baixo */
    if (est === 0 && !calmo && dt) { tPisca += dt; f = tPisca % 3.6; } else { tPisca = 1; f = 1; }
    branco.style.visibility = f < .62 ? "visible" : "hidden"; if (f < .62) { branco.style.clipPath = "inset(" + (100 * U.sai(lin(.26, .6, f))).toFixed(1) + "% 0 0 0)"; branco.firstElementChild.style.transform = "scaleX(" + lin(0, .24, f).toFixed(3) + ")"; }
    /* 2. um botao so: todo o resto apaga */
    f = Math.max(pesos[1], est === 3 ? .0 : 0); foco.style.visibility = f > .01 ? "visible" : "hidden";
    if (f > .01) {
      for (i = 0; i < LARG.length - 1 && LARG[i] > L + .5; i++); q = BOTAO[LARG[i]]; var z = L / LARG[i] * k, g = 9 * Math.max(z, .6);
      foco.style.left = mix(-60, q[0] * z - g, f).toFixed(1) + "px"; foco.style.top = mix(-60, q[1] * z - g, f).toFixed(1) + "px"; foco.style.width = mix(w + 120, 214 * z + 2 * g, f).toFixed(1) + "px"; foco.style.height = mix(h + 120, 53 * z + 2 * g, f).toFixed(1) + "px";
    }
    /* 4. a conversa abre com a mensagem pronta */
    f = est === 3 ? (calmo || !dt ? 1 : ss(.1, .34, o.p)) : 0; papo._f = calmo || !dt ? f : mix(papo._f || 0, f, 1 - Math.exp(-dt * 9)); papo.style.transform = "translate3d(0," + (101 * (1 - papo._f)).toFixed(2) + "%,0)"; papo.style.visibility = papo._f > .004 ? "visible" : "hidden";
  }

  /* ---------- arrastar a borda ---------- */
  function largura(px) { var r = base(), dif = Math.abs(px - (G.pt ? r.B.cx : G.w * .72)) * 2, i, l; for (i = 0, l = 390; l <= 1440; l += 10) if (l * (G.pt ? mix(r.B.k, r.C.k, lin(820, 390, l)) : mix(r.B.k, r.C.k, Math.pow(lin(1440, 390, l), 1.4))) >= dif) break; return lim(l, 390, 1440); }
  alca.addEventListener("pointerdown", function (e) { if (e.button) return; arr = e.pointerId; solta = L; mao = window.scrollY; alca.setPointerCapture(arr); alca.classList.add("pega-on"); e.preventDefault(); });
  alca.addEventListener("pointermove", function (e) { if (arr === e.pointerId) { solta = largura(e.clientX); mao = window.scrollY; A.sujo = 2; } });
  ["pointerup", "pointercancel"].forEach(function (n) { alca.addEventListener(n, function () { arr = null; alca.classList.remove("pega-on"); }); });
  alca.addEventListener("keydown", function (e) { var d = { ArrowLeft: -70, ArrowDown: -70, ArrowRight: 70, ArrowUp: 70, Home: -2000, End: 2000 }[e.key]; if (!d) return; e.preventDefault(); solta = lim((solta || L) + d, 390, 1440); mao = window.scrollY; A.sujo = 3; });

  /* ---------- textos ---------- */
  var atual = -1;
  function acompanha(yy) {
    var u = (yy - G.cena.y) / G.vh, i = onde(u).i;
    if (i !== atual) { atual = i; itens.forEach(function (l, n) { l.classList.toggle("on", n === i); $("button", l).setAttribute("aria-current", n === i ? "true" : "false"); }); }
    if (zap) zap.classList.toggle("sobe", G.pt && u > .6 && yy < G.cena.y + G.cena.h - G.ih);
    /* dez itens de menu, e no fim sobra um */
    if (dez.length) { var b = $("#dez").getBoundingClientRect(), p = calmo ? 1 : lin(G.ih * .82, G.ih * .37 - b.height * .25, b.top); dez.forEach(function (s, n) { s.classList.toggle("fora", n < dez.length - 1 && p > (n + .6) / dez.length); }); dez[dez.length - 1].classList.toggle("fica", p >= .93); }
  }
  var dez = $$("#dez span");
  itens.forEach(function (l, i) { $("button", l).addEventListener("click", function () { A.vai(G.cena.y + (1 + FALA * (i + (i === 2 ? .9 : .5))) * G.vh); }); });
  function mede() {
    G.cena = U.pos(cena); G.marg = parseFloat(getComputedStyle(cena).getPropertyValue("--mpx")) || $(".lp__capa").offsetLeft; var c = getComputedStyle($(".lp__capa")); G.marg = parseFloat(c.paddingLeft) || 20;
    G.topo = $("#topo").offsetHeight || 64; G.painel = $(".lp__painel>div").offsetHeight; G.capa = txt.offsetTop + txt.offsetHeight; if (zap) zap.style.setProperty("--sobe", G.painel + "px");
  }
  A.cena({ mede: mede, acompanha: acompanha, pinta: pinta });

  /* galeria: igual ao painel. So refaz se a lista mudou */
  A.trabalhos("landing").then(function (l) {
    var ul = $("#galeria"), ja = $$("li", ul).map(function (i) { return i.dataset.id; }).join(); if (!l.length || ja === l.map(function (i) { return i.id; }).join()) return;
    ul.textContent = ""; l.forEach(function (i) {
      var li = document.createElement("li"), a = document.createElement("a"), im = new Image(), b = document.createElement("b"); li.dataset.id = i.id; a.href = i.link; a.target = "_blank"; a.rel = "noopener"; im.alt = ""; im.loading = "lazy"; im.width = 1000; im.height = 750; im.onerror = function () { im.remove(); };
      im.src = i.image || "images/portfolio/" + i.id + ".webp"; b.textContent = i.title; a.appendChild(im); a.appendChild(b); li.appendChild(a); ul.appendChild(li);
    });
    A.mede();
  }).catch(function () { });
})();
