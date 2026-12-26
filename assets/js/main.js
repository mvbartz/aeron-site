/* AERON Solutions: comportamento da home (prototipo). Sem biblioteca externa. */
(function () {
  "use strict";
  var D = document, R = D.documentElement, W = window, PI = Math.PI;
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function lim(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lin(a, b, x) { return lim((x - a) / (b - a), 0, 1); }
  function ss(a, b, x) { x = lin(a, b, x); return x * x * (3 - 2 * x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function io(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function sai(x) { return 1 - Math.pow(1 - x, 4); }
  function raio(g, d) { g *= PI / 180; return (d + 1) * Math.sin(g) / (d + Math.cos(g)); }

  var rm = R.classList.contains("rm"), IMG = "assets/img/pano/";
  var EMPE = matchMedia("(max-width:600px),(orientation:portrait)"); /* o mesmo corte do CSS */
  var LEVE = EMPE.matches || matchMedia("(pointer:coarse)").matches;
  var cv = $("#mundo"), P = null, G = {}, y = W.scrollY, tempo = 0, manual = false, ultimo = 0, sujo = 2;
  function soltaRolagem() { if ("scrollRestoration" in history) history.scrollRestoration = "auto"; }
  try { P = new W.Pano(cv); } catch (e) { R.classList.add("sem-gl"); R.classList.remove("abrindo"); }

  /* ---------- medidas ---------- */
  function pos(el) { var b = el.getBoundingClientRect(); return { y: b.top + W.scrollY, h: b.height }; }
  function mede() {
    G.vh = $(".inicio").offsetHeight; G.w = R.clientWidth; G.ih = W.innerHeight;
    G.sol = pos($("#solucoes")); G.vira = pos($("#tour")); G.goo = pos($("#google")); G.pag = pos($("#landing"));
    G.fol = pos($("#portfolio")); G.pro = pos($("#processo")); G.faq = pos($("#faq")); G.con = pos($("#contato")); G.zapFim = pos($("#contato .bt--wa")).y;
    G.max = R.scrollHeight - W.innerHeight; G.pt = EMPE.matches;
    G.tiras = $$("#tiras a").map(function (a) { var im = $("img", a); return { im: im, v: +a.dataset.v, sobra: Math.max(0, im.offsetHeight - a.offsetHeight) }; });
    if (P) P.resize(); sujo = 2;
  }

  /* ---------- arrastar para girar ---------- */
  var giro = { planeta: 0, vista: 0, sala: 0 }, incl = { vista: 0, sala: 0 }, vel = { m: null, x: 0, y: 0 }, pega = null, rato = { x: 0, a: 0 };
  function escala() { return P && P.v ? P.v.s : 900; }
  $$(".pega").forEach(function (el) {
    var m = el.dataset.pega;
    function ang(e) { return Math.atan2(e.clientX - P.v.cx, -(e.clientY - P.v.cy)) * 180 / PI; }
    el.addEventListener("pointerdown", function (e) {
      if (!P || !P.v || e.button) return;
      pega = { m: m, x: e.clientX, y: e.clientY, a: ang(e), id: e.pointerId }; vel.m = m; vel.x = vel.y = 0;
      el.setPointerCapture(e.pointerId); el.classList.add("girando");
    });
    el.addEventListener("pointermove", function (e) {
      if (!pega || pega.id !== e.pointerId) return;
      var dx, dy = 0, a;
      if (m === "planeta") { a = ang(e); dx = -(((a - pega.a) % 360 + 540) % 360 - 180); pega.a = a; }
      else { var q = 180 / PI / escala(); dx = -(e.clientX - pega.x) * q; dy = e.pointerType === "touch" ? 0 : (e.clientY - pega.y) * q; }
      pega.x = e.clientX; pega.y = e.clientY; giro[m] += dx; vel.x = mix(vel.x, dx, .5);
      if (m !== "planeta") { incl[m] = lim(incl[m] + dy, -58, 42); vel.y = mix(vel.y, dy, .5); }
      sujo = 2;
    });
    ["pointerup", "pointercancel"].forEach(function (n) { el.addEventListener(n, function () { pega = null; el.classList.remove("girando"); }); });
    el.addEventListener("keydown", function (e) {
      var k = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (!k || m === "planeta") return;
      e.preventDefault(); giro[m] += k[0]; incl[m] = lim(incl[m] + k[1], -58, 42); sujo = 2;
    });
  });
  if (matchMedia("(hover:hover)").matches) W.addEventListener("pointermove", function (e) { rato.a = e.clientX / G.w * 2 - 1; }, { passive: true });

  /* ---------- camera: posicao da pagina vira posicao no mundo ---------- */
  function repouso() {
    var w = P.cw, h = P.ch, r = G.pt ? Math.min(w * .5, h * .255) : Math.min(h * .43, w * .24);
    return { r: r, s: r / 2, cx: G.pt ? w * .5 : w * mix(.765, .725, lin(1.35, 2, w / h)), cy: G.pt ? h * (w < 340 ? .93 : .83) : h * .53 };
  }
  function balanco(t) { return rm ? 0 : 13 * Math.sin(t * .105) + rato.x * 3.2; }
  function vistaMundo(yy, t) {
    var w = P.cw, h = P.ch, vh = G.vh, a = repouso(), p = lin(0, 1.22 * vh, yy), u = ss(1.98 * vh, 3.0 * vh, yy), corte = 0;
    if (rm) { corte = 1 - Math.abs(lin(.45 * vh, .85 * vh, yy) * 2 - 1); p = yy > .65 * vh ? 1 : 0; }
    var d = mix(1, .22, ss(.35, 1, p)), s1 = G.pt ? (h / 2) / raio(43, .22) : (w / 2) / raio(50, .22), pf = G.pt ? 13 : 8;
    var y0 = balanco(t) + giro.planeta, y1 = (G.pt ? 9 : -3) + balanco(t) * .22 + giro.vista * (1 - u) + (rm ? 0 : 9 * Math.sin(t * .05) * u), k = ss(.05, .95, p);
    y0 = ((y0 + 180) % 360 + 360) % 360 - 180;
    return {
      yaw: mix(y0, y1, k), pitch: mix(mix(-90, pf + incl.vista * ss(.9, 1, p), ss(.16, 1, p)), G.pt ? 40 : 45, u), d: d, sky: ss(.5, 1, p),
      s: Math.exp(mix(Math.log(a.s), Math.log(s1), ss(0, .85, p))),
      cx: mix(a.cx, w / 2, ss(0, .62, p)), cy: mix(a.cy, h / 2, ss(0, .62, p)), fade: [.13, .78], fadeAmt: 1 - ss(.1, .6, p), out: corte
    };
  }
  function vistaFim(yy, t) {
    var w = P.cw, h = P.ch, k = lin(G.con.y - G.ih, G.max, yy), r = G.pt ? w * 1.5 : w * .62;
    /* o horizonte fica preso ao fim da secao e sobe enquanto ela entra */
    var topo = G.con.y + G.con.h - yy - h * (G.pt ? .24 : h < 480 ? .17 : .235) + (1 - sai(k)) * h * .3;
    return { yaw: (rm ? 0 : 7 * Math.sin(t * .08)) + (G.pt ? 6 : 8) + rato.x * 1.5, pitch: -90, d: 1, s: r / 2, cx: w * (G.pt ? .55 : h < 480 ? .86 : .7), cy: topo + r, fade: [.015, G.pt ? .2 : .3], fadeAmt: 1 };
  }
  function folhaEm(yy) {
    var q = (yy - G.vira.y) / (G.vira.h - G.ih), k = .44 * ss(.08, .42, q) + .56 * ss(.42, .74, q), c = ss(.34, .76, q);
    var h0 = G.pt ? 46 : 58, h1 = G.pt ? 64 : 97, m = Math.max(.002, Math.min(k, .44)), Rk = 1 / m;
    var larg = mix(G.pt ? .92 : .6, G.pt ? .98 : .74, ss(.08, .42, q)), z0 = Rk * (1 - Math.cos(PI * m)) + Rk * Math.sin(PI * m) / (larg * Math.tan(h0 * PI / 360));
    var fica = 1 - c, torce = Math.sin(PI * ss(.04, .56, q)), olha = ss(.66, .97, q);
    return {
      q: q, k: rm ? (q > .4 ? 1 : 0) : k, z: rm && q > .4 ? 1 : Math.exp(mix(Math.log(z0), 0, c)), hfov: mix(h0, h1, rm ? (q > .4 ? 1 : 0) : c),
      sobe: -2 * Math.max(0, (G.vira.y - yy) / G.ih) + (G.pt ? .3 : .17) * fica, lado: G.pt ? 0 : .17 * fica,
      iy: rm ? 0 : (-9 - 17 * torce + 2.5 * Math.sin(tempo * .5)) * fica, ip: rm ? 0 : (5 + 9 * torce + 1.6 * Math.sin(tempo * .37)) * fica,
      yaw: (giro.sala + balanco(tempo) * .25) * ss(.8, .95, q) + (G.pt ? -66 : -76) * olha, pitch: incl.sala * ss(.8, .95, q) - (G.pt ? 15 : 4) * olha
    };
  }

  /* ---------- abertura: a camera entra pelo O da logo ---------- */
  var ab = null, FIM = 3.95;
  function montaAbertura() {
    var s = $("#logo"), ps = $$("path", s), letras = ps[0].getAttribute("d").split(/(?=M)/), el = s.querySelector("ellipse");
    var g = ps.map(function (p) { return p.getAttribute("d"); });
    $("#abertura").innerHTML = '<svg><defs><clipPath id="abL"><rect x="-40" y="52" width="980" height="138"/></clipPath><clipPath id="abS"><rect id="abSr" x="955" y="40" width="0" height="170"/></clipPath></defs><g id="abG" fill="#00C2FF">' +
      '<g clip-path="url(#abL)">' + letras.map(function (d) { return '<path class="l" d="' + d + '"/>'; }).join("") + '</g>' +
      '<g id="abSol"><g clip-path="url(#abS)"><path d="' + g[1] + '"/></g></g>' +
      '<g clip-path="url(#cEll)"><ellipse id="abE" pathLength="1" cx="634.439" cy="113.743" rx="57.3437" ry="99.0798" transform="' + el.getAttribute("transform") + '" fill="none" stroke="#00C2FF" stroke-width="7.5" stroke-dasharray="1 1"/></g>' +
      '<g clip-path="url(#cOrb)"><path id="abO" pathLength="1" d="' + g[2] + '" fill="none" stroke="#FF4D00" stroke-width="7.84" stroke-dasharray="1 1"/></g>' +
      '<g id="abP">' + $("rect", s).outerHTML + '<path fill="#FF4D00" d="' + g[3] + '"/><path d="' + g[6] + '"/><path d="' + g[7] + '"/></g><g id="abN" fill="#FF4D00"><path d="' + g[4] + '"/><path d="' + g[5] + '"/></g></g></svg>';
    ab = { t: 0, g: $("#abG"), l: $$("#abertura .l"), e: $("#abE"), o: $("#abO"), p: $("#abP"), n: $("#abN"), s: $("#abSr"), sol: $("#abSol"), box: $("#abertura"), solta: false, rapido: false };
  }
  function quadroAbertura(t) {
    var w = G.w, h = G.ih, a = repouso(), k0 = G.pt ? w * .84 / 880 : Math.min(w * .58, 1300) / 1950, OX = 634.44, OY = 113.74, r0 = 40;
    var x0 = G.pt ? w / 2 + (OX - 437) * k0 : w / 2 + (OX - 975) * k0, y0 = h * (G.pt ? .44 : .5), i;
    for (i = 0; i < 4; i++) ab.l[i].setAttribute("transform", "translate(0 " + (1 - sai(lin(.1 + i * .09, .95 + i * .09, t))) * 142 + ")");
    ab.e.setAttribute("stroke-dashoffset", 1 - io(lin(.4, 1.3, t))); ab.o.setAttribute("stroke-dashoffset", 1 - io(lin(.55, 1.45, t)));
    ab.p.style.opacity = lin(1.28, 1.42, t); ab.n.style.opacity = lin(1.05, 1.3, t) * (1 - lin(2.0, 2.2, t));
    ab.s.setAttribute("width", 1010 * sai(lin(.72, 1.5, t)));
    ab.sol.setAttribute("transform", G.pt ? "translate(-418 212) scale(.455)" : "");
    var nasce = sai(lin(2.02, 2.5, t)), e = io(lin(2.3, 3.8, t)), r = Math.exp(mix(Math.log(r0 * k0), Math.log(a.r), e)), z = Math.pow(r / (r0 * k0), 1.5), K = k0 * z;
    var cx = mix(x0, a.cx, e), cy = mix(y0, a.cy, e);
    ab.g.setAttribute("transform", "translate(" + cx + " " + cy + ") scale(" + K + ") translate(" + -OX + " " + -OY + ")");
    var esp = Math.pow(z, -.34); ab.e.setAttribute("stroke-width", 7.5 * esp); ab.o.setAttribute("stroke-width", 7.84 * esp);
    ab.box.style.opacity = 1 - lin(.86, 1, e);
    if (P && P.tex[0]) {
      P.v = { yaw: balanco(tempo) - 150 * (1 - sai(lin(2.02, 3.95, t))), pitch: -90, d: 1, s: Math.max(.2, r * nasce) / 2, cx: cx, cy: cy, fade: [.13, .78], fadeAmt: 1, out: nasce > 0 ? 0 : 1 };
      P.draw(P.v);
    }
    if (t > 3.2 && !ab.solta) soltaTitulo();
  }
  function soltaTitulo() { if (ab) ab.solta = true; R.classList.remove("abrindo"); if (ab) ab.box.style.display = "block"; $("#titulo").classList.add("vi"); }
  function encerraAbertura() { if (ab) { ab.box.style.display = "none"; ab.box.innerHTML = ""; } ab = null; R.classList.remove("abrindo"); soltaRolagem(); subirTextura(); sujo = 2; }
  function pula() { if (ab) ab.rapido = true; }

  /* ---------- texturas: leve primeiro, nitida depois ---------- */
  var nitida = null, temLeve = false;
  function subirTextura() { if (nitida && !ab && P) { P.image(0, nitida); if (nitida.close) nitida.close(); nitida = null; sujo = 2; } }
  if (P) {
    P.load(0, IMG + "cidade-2k.webp").then(function () {
      temLeve = true; sujo = 2; W.AERON.pronto = 1;
      var px = Math.max(cv.width, cv.height), alvo = px > 1500 && !LEVE && P.maxTex >= 6144 ? "cidade-6k.webp" : "cidade-4k.webp";
      return P.fetch(IMG + alvo).then(function (im) { nitida = im; W.AERON.nitida = im.width; if (!ab) (W.requestIdleCallback || setTimeout)(subirTextura); });
    }).catch(function () { R.classList.add("sem-gl"); if (ab) encerraAbertura(); });
    new IntersectionObserver(function (es, o) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      o.disconnect(); P.load(1, IMG + (P.maxTex >= 6144 && !LEVE && Math.max(cv.width, cv.height) > 1500 ? "sala-6k.webp" : P.maxTex >= 4096 ? "sala-4k.webp" : "sala-2k.webp")).then(function () { sujo = 2; W.AERON.sala = 1; });
    }, { rootMargin: "250% 0px" }).observe($("#tour"));
  }

  /* ---------- pecas do DOM que acompanham a rolagem ---------- */
  var topo = $("#topo"), linha = $("#linha"), pouso = $("#pouso"), pousoH = $("h2", pouso), falas = $$("#falas > *"), zap = $("#zap"), dica = $(".inicio__dica"), yAntes = y, faloU = false;
  var fundos = [];
  function cores() {
    fundos = [[G.goo, "#google"], [G.pag, "#landing"], [G.fol, "#portfolio"], [G.pro, "#processo"], [G.faq, "#faq"]].map(function (f) {
      var s = $(f[1]); return { y: f[0].y, tom: s.dataset.tom, c: getComputedStyle(s).backgroundColor };
    });
  }
  function acompanha(yy) {
    var vh = G.vh, k = rm ? (yy > .8 * vh ? 1 : 0) : ss(.98 * vh, 1.24 * vh, yy);
    pouso.style.opacity = k; pouso.style.visibility = k > .01 ? "visible" : "hidden";
    pousoH.style.fontStretch = mix(75, G.pt ? 112 : 120, k) + "%";
    var q = (yy - G.vira.y) / (G.vira.h - G.ih), f = q < .16 ? 0 : q < .66 ? 1 : 2;
    falas.forEach(function (el, i) { el.classList.toggle("on", i === f); });
    if (dica) dica.classList.toggle("foi", yy > vh * .06);
    /* topo */
    var tom, cor = "", at = null;
    if (yy < G.goo.y - 40) { tom = yy < .86 * vh ? "claro" : "escuro"; }
    else if (yy > G.con.y - 40) { tom = "claro"; }
    else { fundos.forEach(function (s) { if (yy >= s.y - 40) at = s; }); tom = at.tom; cor = at.c; }
    topo.classList.toggle("escuro", tom === "escuro"); topo.classList.toggle("cheio", !!cor); topo.style.backgroundColor = cor;
    if (Math.abs(yy - yAntes) > 6) { topo.classList.toggle("some", yy > yAntes && yy > vh * .35 && !topo.classList.contains("aberto")); yAntes = yy; }
    linha.style.transform = "scaleX(" + lin(0, G.max, yy) + ")";
    var on = yy > vh * .7 && yy + G.ih < (G.zapFim || G.con.y); /* some quando o botao de WhatsApp do contato aparece */
    zap.classList.toggle("on", on);
    if (on && !faloU) { faloU = true; zap.classList.add("fala"); setTimeout(function () { zap.classList.remove("fala"); }, 2600); }
    /* tiras de paginas */
    if (yy > G.pag.y - G.ih && yy < G.pag.y + G.pag.h) {
      var p = G.pt ? lin(G.pag.y - G.ih * .2, G.pag.y + G.pag.h, yy) : lin(G.pag.y - G.ih * .6, G.pag.y + G.pag.h - G.ih, yy);
      G.tiras.forEach(function (t) { var a = t.v < 0 ? mix(0, .92, p) : mix(.84, .04, p); t.im.style.transform = "translate3d(0," + (-t.sobra * (rm ? 0 : a)).toFixed(1) + "px,0)"; });
    }
    passos(yy);
  }

  /* ---------- processo: a palavra da etapa se abre ---------- */
  var ps = $$("#passos li"), mao = -1, atual = 0;
  function marca(i) { if (i === atual) return; atual = i; ps.forEach(function (l, j) { l.classList.toggle("on", j === i); }); }
  function passos(yy) {
    if (yy < G.pro.y - G.ih || yy > G.pro.y + G.pro.h) return;
    if (G.pt) { var m = 0; ps.forEach(function (l, j) { if (l.getBoundingClientRect().top < G.ih * .56) m = j; }); marca(m); return; }
    marca(mao >= 0 ? mao : Math.min(3, Math.floor(lin(G.pro.y - G.ih * .62, G.pro.y + G.pro.h - G.ih * .72, yy) * 4)));
  }
  ps.forEach(function (l, i) {
    var b = $("button", l);
    l.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { mao = i; marca(i); } });
    b.addEventListener("focus", function () { mao = i; marca(i); }); b.addEventListener("click", function () { mao = i; marca(i); });
  });
  $("#passos").addEventListener("pointerleave", function () { mao = -1; });

  /* ---------- titulos: linha por linha, abrindo na largura ---------- */
  function quebra(el) {
    var txt = el.textContent.trim(), ls = [], top = null;
    el.textContent = "";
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
    var hs = $$("[data-abre]"), o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vi"); o.unobserve(e.target); } }); }, { rootMargin: "0px 0px -18% 0px" });
    hs.forEach(function (h) { quebra(h); o.observe(h); });
    if (ab) quebra($("#titulo"));
  }

  /* ---------- 1.113 pedidos de rota: cada ponto anda pelas ruas ate a oficina ---------- */
  (function () {
    var c = $("#pontos"), x = c.getContext("2d"), N = 1113, pts = [], w, h, cx, cy, r, d, t = -1, vivo = false, ang = -.42, G2 = 0, VEL = 300;
    function sorte(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
    function monta() {
      d = Math.min(W.devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = Math.round(w * d); c.height = Math.round(h * d);
      var pt = EMPE.matches; cx = pt ? w / 2 : w * .745; r = pt ? Math.min(w * .4, W.innerHeight * .25) : Math.min(h * .37, w * .2); cy = pt ? r + 60 : h * .5;
      G2 = r * .3; pts = [];
      for (var i = 0; i < N; i++) {
        var raioI = r * Math.sqrt((i + 6) / (N + 6)), th = i * 2.399963, l = th - ang, q = ((Math.round(l / (PI / 2)) % 4) + 4) % 4;
        var L = VEL * (.5 + 4.3 * Math.pow(i / N, .78)) + raioI, u = Math.max(raioI + G2 * .4, Math.ceil(sorte(i) * L / G2) * G2); if (u > L) u = L;
        pts.push({ r: raioI, x: Math.cos(th) * raioI, y: Math.sin(th) * raioI, q: q, L: L, u: u, s: sorte(i + 5000) < .5 ? -1 : 1, b: sorte(i + 900) });
      }
    }
    function desenha(tt) {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      var ca = Math.cos(ang), sa = Math.sin(ang), tam = lim(r / N * 7.1, 1.5, 3), i, p, a, b, k, e, px, py, S = [], T = [];
      for (i = 0; i < N; i++) {
        p = pts[i]; e = p.L - VEL * tt;
        if (e <= p.r) { S.push(p.x, p.y); continue; }
        if (e > p.u) { a = p.u; b = (e - p.u) * p.s; } else { a = e; b = 0; }
        px = p.q === 0 ? a : p.q === 2 ? -a : p.q === 1 ? -b : b; py = p.q === 1 ? a : p.q === 3 ? -a : p.q === 0 ? b : -b;
        k = 1 - lin(p.r, p.r + 110, e); k = k * k * (3 - 2 * k);
        T.push(mix(px * ca - py * sa, p.x, k), mix(px * sa + py * ca, p.y, k));
      }
      x.fillStyle = "rgba(120,212,248,.9)"; x.beginPath();
      for (i = 0; i < T.length; i += 2) { x.moveTo(cx + T[i] + tam * .8, cy + T[i + 1]); x.arc(cx + T[i], cy + T[i + 1], tam * .8, 0, 6.2832); }
      x.fill(); x.fillStyle = "#52C1F0"; x.beginPath();
      for (i = 0; i < S.length; i += 2) { x.moveTo(cx + S[i] + tam, cy + S[i + 1]); x.arc(cx + S[i], cy + S[i + 1], tam, 0, 6.2832); }
      x.fill();
      x.fillStyle = "#F26522"; x.beginPath(); x.arc(cx, cy, tam * 3.7, 0, 6.2832); x.fill();
    }
    var ant = 0;
    function anda(n) { if (!vivo) return; var dt = Math.min(.05, (n - ant) / 1000); ant = n; t += dt; desenha(t); if (t < 6.2) requestAnimationFrame(anda); else vivo = false; }
    W.AERON = W.AERON || {}; W.AERON.pontos = function (s) { vivo = false; t = s; desenha(s); };
    monta(); desenha(rm ? 9 : 0); if (rm) t = 9; else t = 0;
    new ResizeObserver(function () { if (c.clientWidth !== w || c.clientHeight !== h) { monta(); desenha(t); } }).observe(c);
    if (!rm) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting && !manual) { o.disconnect(); vivo = true; ant = performance.now(); requestAnimationFrame(anda); } }, { threshold: EMPE.matches ? .2 : .45 }).observe(c);
  })();

  /* ---------- portfolio: lista vem do portfolio.json do painel ---------- */
  new IntersectionObserver(function (es) { $("#mundos").classList.toggle("vivo", es[0].isIntersecting); }).observe($("#mundos"));
  fetch("portfolio.json").then(function (r) { return r.json(); }).then(function (j) {
    var it = j.items.filter(function (i) { return i.active !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $$("#listas ul").forEach(function (ul) {
      it.filter(function (i) { return i.category === ul.dataset.cat; }).forEach(function (i) {
        var li = D.createElement("li"), a = D.createElement("a"); a.href = i.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = i.title;
        if (ul.dataset.cat === "landing") a.dataset.foto = i.image || "images/portfolio/" + i.id + ".webp";
        li.appendChild(a); ul.appendChild(li);
      });
    });
    $$("#listas ul").forEach(function (ul) { /* no celular a lista comeca curta */
      if (ul.children.length < 11) return;
      var bt = D.createElement("button"); bt.type = "button"; bt.className = "mais"; bt.textContent = "Mostrar todos os " + ul.children.length;
      ul.classList.add("curta"); ul.after(bt);
      bt.addEventListener("click", function () { ul.classList.remove("curta"); bt.hidden = true; ul.children[8].firstChild.focus({ preventScroll: true }); mede(); cores(); });
    });
    var es = $("#espia"), im = $("img", es);
    if (matchMedia("(hover:hover)").matches) {
      $("#listas").addEventListener("pointermove", function (e) {
        var a = e.target.closest("a[data-foto]"); es.classList.toggle("on", !!a); if (!a) return;
        if (im.getAttribute("src") !== a.dataset.foto) im.src = a.dataset.foto;
        var l = es.offsetWidth, h = es.offsetHeight; es.style.transform = "translate(" + lim(e.clientX + 28, 0, G.w - l - 16) + "px," + lim(e.clientY - h * .6, 12, G.ih - h - 12) + "px)";
      });
      $("#listas").addEventListener("pointerleave", function () { es.classList.remove("on"); });
    }
    setTimeout(function () { mede(); cores(); chegaNo(); }, 60);
  }).catch(function () { $("#listas").remove(); });

  /* quem chega de outra pagina com #portfolio, por exemplo, para no lugar certo depois que a lista carrega */
  var tocou = false; ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (n) { W.addEventListener(n, function () { tocou = true; }, { passive: true }); });
  function chegaNo() { var el = location.hash.length > 1 && !tocou && D.getElementById(location.hash.slice(1)); if (el) { W.scrollTo(0, pos(el).y); y = W.scrollY; sujo = 2; } }

  /* ---------- menu, ancoras ---------- */
  var bm = $("#btMenu");
  function menu(v) { topo.classList.toggle("aberto", v); bm.setAttribute("aria-expanded", v); bm.textContent = v ? "Fechar" : "Menu"; R.style.overflow = v ? "hidden" : ""; }
  bm.addEventListener("click", function () { menu(!topo.classList.contains("aberto")); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (topo.classList.contains("aberto")) { menu(false); bm.focus(); } pula(); } });
  var viagem = 0;
  function vai(alvo) {
    var de = W.scrollY, ate = Math.min(pos(alvo).y, G.max), n = Math.abs(ate - de) / G.vh, id = ++viagem, t0 = performance.now(), dur = lim(n * 1050, 600, 3400);
    if (rm || n > 5) { W.scrollTo(0, ate); y = ate; sujo = 2; return; }
    (function f(a) { if (id !== viagem) return; var k = lin(0, dur, a - t0); W.scrollTo(0, mix(de, ate, k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  ["wheel", "touchstart", "pointerdown"].forEach(function (n) { W.addEventListener(n, function () { viagem++; if (n === "wheel") pula(); }, { passive: true }); });
  $$('a[href^="#"]').forEach(function (a) { a.addEventListener("click", function (e) { var el = $(a.getAttribute("href")); if (!el) return; e.preventDefault(); menu(false); vai(el); if (a.classList.contains("salto")) { el.tabIndex = -1; el.focus({ preventScroll: true }); } }); });
  $("#pular").addEventListener("click", pula);
  $("#ano").textContent = new Date().getFullYear();

  /* ---------- quadro a quadro ---------- */
  function pinta(yy, t) {
    if (!P || !P.tex[0]) return;
    if (yy < G.goo.y) {
      var f = yy > G.vira.y - G.ih ? folhaEm(yy) : null, dentro = f && f.k > .9 && P.tex[1];
      P.v = vistaMundo(yy, t); if (!dentro) P.draw(P.v);
      if (f) { P.folha(f); if (f.q > .5) P.v = { s: G.w / 2 / Math.tan(f.hfov * PI / 360), cx: 0, cy: 0 }; }
    } else if (yy > G.con.y - G.ih) { P.v = vistaFim(yy, t); P.draw(P.v); }
  }
  function quadro(n) {
    requestAnimationFrame(quadro);
    var dt = Math.min(.05, (n - ultimo) / 1000); ultimo = n; if (manual || D.hidden) return;
    tempo += dt; rato.x = mix(rato.x, rato.a, 1 - Math.exp(-dt * 2.2));
    if (ab) {
      if (ab.t < 1.98 || temLeve || ab.t > 9) ab.t += dt * (ab.rapido ? 5 : 1); else if ((ab.espera = (ab.espera || 0) + dt) > 5) { encerraAbertura(); return; }
      if (ab.t >= FIM) encerraAbertura(); else { quadroAbertura(ab.t); return; }
    }
    var alvo = W.scrollY, dif = alvo - y; y = rm || Math.abs(dif) < .4 || Math.abs(dif) > G.vh * 4 ? alvo : y + dif * (1 - Math.exp(-dt * 11));
    if (!pega && vel.m) { giro[vel.m] += vel.x; vel.x *= Math.exp(-dt * 3.4); if (vel.m !== "planeta") { incl[vel.m] = lim(incl[vel.m] + vel.y, -58, 42); vel.y *= Math.exp(-dt * 3.4); } if (Math.abs(vel.x) + Math.abs(vel.y) < .004) vel.m = null; }
    acompanha(y);
    if (!rm || Math.abs(dif) > .1 || sujo > 0 || vel.m || pega) { pinta(y, tempo); sujo--; }
  }
  /* ganchos para gravar quadro a quadro */
  W.AERON.fixa = function (yy, t) { manual = true; if (ab) encerraAbertura(); tempo = t || 0; y = yy; acompanha(yy); subirTextura(); pinta(yy, tempo); };
  W.AERON.abre = function (t) { manual = true; if (!ab) { montaAbertura(); R.classList.add("abrindo"); ab.box.style.display = ""; } ab.t = t; tempo = t; quadroAbertura(t); };
  W.AERON.G = G; W.AERON.P = P; W.AERON.solta = function () { manual = false; };

  if (P && R.classList.contains("abrindo")) montaAbertura(); else { R.classList.remove("abrindo"); soltaRolagem(); }
  mede(); cores();
  (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(function () { titulos(); mede(); cores(); });
  W.addEventListener("load", function () { mede(); cores(); });
  var larg = R.clientWidth; W.addEventListener("resize", function () { if (R.clientWidth === larg && matchMedia("(pointer:coarse)").matches) return; larg = R.clientWidth; mede(); cores(); });
  if (ab) quadroAbertura(0);
  requestAnimationFrame(quadro);
})();
