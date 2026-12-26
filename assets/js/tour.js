/* AERON: pagina do Tour Virtual. A capa e um ambiente visto como planeta; a rolagem entra nele
   e anda pelos comodos na direcao em que eles realmente ficam no apartamento. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, mix = U.mix, ss = U.ss, lin = U.lin, rm = A.rm, PI = Math.PI;
  /* chega: direcao de quem entra; olha: para onde a vista descansa; sai: direcao do proximo comodo (graus, norte comum) */
  var S = [
    { n: "estar", chega: -52, olha: -78, sai: -91, inc: -5, tempo: .8 },
    { n: "jantar", chega: -91, olha: -76, sai: -88, inc: -5, tempo: .56 },
    { n: "gourmet", chega: -84, olha: 40, sai: 31, inc: -5, tempo: .82 },
    { n: "sacada", chega: 31, olha: 8, sai: 8, inc: -5, tempo: .6 }
  ], ENTRA = 1.22, PASSO = .46, D22 = .22;
  var k = ENTRA; S.forEach(function (s, i) { s.a = k; s.b = k + s.tempo; k = s.b + (i < S.length - 1 ? PASSO : 0); });
  var TOTAL = k, passeio = $("#passeio"), pega = $("#passeio .pega"), P = A.mundo({ duas: true }), nasce = 0, sala = 0, sentido = 1, yAnt = 0;
  passeio.style.setProperty("--telas", TOTAL);

  /* ---------- fotos: as quatro leves ficam sempre; a nitida acompanha onde a pessoa esta ---------- */
  var alta = [{ i: -1 }, { i: -1 }], ocupado = false, res = "4k";
  function unid(i) { for (var j = 0; j < 2; j++) if (alta[j].i === i) return 4 + j; return P.tex[i] ? i : -1; }
  function pede() {
    if (ocupado || !P || !P.tex[0]) return;
    var quer = [sala, U.lim(sala + sentido, 0, 3)].filter(function (i) { return alta[0].i !== i && alta[1].i !== i; })[0]; if (quer == null) return;
    var j = Math.abs(alta[0].i - sala) > Math.abs(alta[1].i - sala) || alta[0].i < 0 ? 0 : 1; if (alta[j].i === sala) j = 1 - j;
    ocupado = true;
    P.fetch(A.IMG + "pano/" + S[quer].n + "-" + res + ".webp").then(function (im) { return P.suave(4 + j, im); }).then(function () { alta[j].i = quer; ocupado = false; A.sujo = 2; A.nitida = (A.nitida || 0) + 1; pede(); }, function () { ocupado = false; });
  }
  if (P) {
    res = !A.leve && P.maxTex >= 6144 && Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1) > 1500 ? "6k" : "4k";
    P.load(0, A.IMG + "pano/estar-2k.webp").then(function () {
      A.pronto = 1; A.sujo = 2; pede();
      [1, 2, 3].reduce(function (p, i) { return p.then(function () { return P.load(i, A.IMG + "pano/" + S[i].n + "-2k.webp"); }); }, Promise.resolve()).then(function () { A.salas = 1; A.sujo = 2; });
    }).catch(A.semGL);
  }

  /* ---------- camera ---------- */
  var giro = pega ? A.girar(pega, { escala: function () { return cam().s; } }) : { x: 0, y: 0 }, de = 0;
  function cam() { var w = P ? P.cw : G.w, h = P ? P.ch : G.ih; return { s: G.pt ? (h / 2) / U.raio(43, D22) : (w / 2) / U.raio(46, D22), cx: w / 2, cy: h * (G.pt ? .4 : .48) }; }
  function onde(u) {
    if (u < S[0].a) return { i: 0, p: 0, t: 0 };
    for (var i = 0; i < 4; i++) { if (u <= S[i].b) return { i: i, p: lin(S[i].a, S[i].b, u), t: 0 }; if (i < 3 && u < S[i + 1].a) return { i: i, p: 1, t: lin(S[i].b, S[i + 1].a, u) }; }
    return { i: 3, p: 1, t: 0 };
  }
  function em(i, p, solta) { /* onde a pessoa olha dentro do comodo i, com p de 0 (acabou de entrar) a 1 (vai sair) */
    var s = S[i], c = cam(), y = i === 0 ? mix(mix(s.chega, s.olha, ss(0, .5, p)), s.sai, ss(.72, 1, p)) : mix(mix(s.chega, s.olha, i === 2 ? ss(.05, .5, p) : ss(.06, .74, p)), s.sai, ss(.8, 1, p));
    c.yaw = y + giro.x * solta + (rm ? 0 : (A.rato.x * 2.4 + 1.6 * Math.sin(A.t * .21)) * solta); c.pitch = s.inc - (G.pt ? 2 : 0) + giro.y * solta; c.d = D22; return c;
  }
  function repouso() {
    var w = P.cw, h = P.ch, r = G.pt ? Math.min(w * .3, h * .165) : Math.min(h * .275, w * .148);
    return { s: r / 2, cx: G.pt ? w * .5 : w * mix(.77, .748, lin(1.35, 2, w / h)), cy: G.pt ? h * (h / w > 1.5 ? .765 : .74) : h * .52 };
  }
  function pinta(yy, t, dt) {
    if (!P || !P.tex[0] || yy > G.pas.y + G.pas.h) return;
    var u = yy / G.vh, o = onde(u), v, b, e, un = unid(o.i), q;
    if (u < ENTRA) { /* do planeta ate ficar de pe na sala */
      nasce = A.rm ? 1 : Math.min(1, nasce + (dt || 1) / 1.1); un = unid(0);
      var a = repouso(), f = em(0, 0, 1), p = lin(0, ENTRA, u), n = U.sai(nasce), corte = 0;
      if (rm) { corte = 1 - Math.abs(lin(.45, .85, u) * 2 - 1); p = u > .65 ? 1 : 0; n = 1; }
      var y0 = (rm ? 0 : 14 * Math.sin(t * .11) + A.rato.x * 5) - 90 * (1 - n) - 8;
      v = { yaw: mix(y0, f.yaw, ss(.05, .95, p)), pitch: mix(-90, f.pitch, ss(.16, 1, p)), d: mix(1, D22, ss(.35, 1, p)), s: Math.exp(mix(Math.log(a.s * (.82 + .18 * n)), Math.log(f.s), ss(0, .86, p))),
        cx: mix(a.cx, f.cx, ss(0, .62, p)), cy: mix(a.cy, f.cy, ss(0, .62, p)), fade: [.34, 1.02], fadeAmt: 1 - ss(.1, .62, p), out: Math.max(corte, 1 - lin(0, .45, nasce)), ord: [un, un] };
    } else if (o.t > 0) { /* andando: avanca na direcao do proximo comodo enquanto ele se abre em volta */
      e = rm ? (o.t > .5 ? 1 : 0) : o.t * o.t * (3 - 2 * o.t); q = unid(o.i + 1); v = em(o.i, 1, 1 - ss(0, .5, o.t)); b = em(o.i + 1, 0, ss(.5, 1, o.t));
      v.s *= 1 + 1.15 * e; b.s *= mix(.74, 1, U.sai(e)); v.ord = [un, q < 0 ? un : q]; v.b = b; v.mix = q < 0 ? 0 : rm ? e : ss(.06, .94, o.t); v.modo = 1; v.borda = .85;
      var th = S[o.i].sai * PI / 180, c = window.Pano.ponto(v, window.Pano.matriz(v), Math.sin(th), 0, -Math.cos(th)) || [v.cx, v.cy];
      v.foco = [c[0], c[1], Math.sqrt(Math.pow(Math.max(c[0], P.cw - c[0]), 2) + Math.pow(Math.max(c[1], P.ch - c[1]), 2)) * .92, 1];
      if (o.t > .5 && de !== o.i + 1 || o.t <= .5 && de !== o.i) { de = o.t > .5 ? o.i + 1 : o.i; giro.x = giro.y = giro.vx = giro.vy = 0; }
    } else { v = em(o.i, o.p, 1); v.ord = [un < 0 ? 0 : un, un < 0 ? 0 : un]; }
    P.draw(v);
  }

  /* ---------- painel e nomes dos comodos ---------- */
  var falas = $$("#falas > *"), bts = $$("#comodos button"), risco = $("#comodos i"), zap = $("#zap"), txt = $(".inicio__txt");
  function acompanha(yy) {
    var u = yy / G.vh, o = onde(u), i = o.t > .5 ? o.i + 1 : o.i, dentro = yy > G.vh * .5 && yy < G.pas.y + G.pas.h - G.ih * .5;
    if (yy !== yAnt) { sentido = yy > yAnt ? 1 : -1; yAnt = yy; }
    if (i !== sala || !acompanha.ja) { acompanha.ja = 1; sala = i; bts.forEach(function (b, j) { b.classList.toggle("on", j === i); b.setAttribute("aria-current", j === i ? "true" : "false"); }); falas.forEach(function (f, j) { f.classList.toggle("on", j === i); }); }
    if (dentro) pede();
    if (u < 1.2) { var some = rm ? 0 : ss(.16, .44, u); txt.style.opacity = 1 - some; txt.style.visibility = some > .99 ? "hidden" : ""; } /* o texto sai antes de a sala clara passar por tras */
    risco.style.transform = "scaleX(" + U.lim((o.i + (u < ENTRA ? 0 : o.p * .5 + o.t * .5)) / 3.5, .04, 1).toFixed(4) + ")";
    if (zap) zap.classList.toggle("sobe", dentro && yy < G.pas.y + G.pas.h - G.ih);
  }
  bts.forEach(function (b, i) { b.addEventListener("click", function () { A.vai((S[i].a + S[i].tempo * .42) * G.vh); }); });
  A.cena({ mede: function () { G.pas = U.pos(passeio); if (zap) zap.style.setProperty("--sobe", $(".passeio__caixa").offsetHeight + $("#comodos").offsetHeight + "px"); }, acompanha: acompanha, pinta: pinta });

  /* ---------- palco: o tour interativo abre aqui mesmo ---------- */
  $$("[data-abre-tour]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = document.createElement("iframe"); f.src = b.dataset.abreTour; f.title = b.dataset.titulo; f.allow = "fullscreen; gyroscope; accelerometer"; f.allowFullscreen = true;
      b.parentNode.insertBefore(f, b); b.remove(); f.focus();
    });
  });

  /* ---------- tours feitos: o nome sob o cursor traz o seu mundo ---------- */
  var li = $$("#tours li"), gl = $$("#globo img"), ativo = 0, z = 1;
  function traz(i) { if (i === ativo) return; gl[ativo].classList.add("sob"); li[ativo].classList.remove("on"); gl.forEach(function (g, j) { if (j !== ativo && j !== i) g.className = ""; }); ativo = i; li[i].classList.add("on"); gl[i].className = "on"; gl[i].style.zIndex = ++z; }
  li.forEach(function (l, i) { l.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") traz(i); }); $("a", l).addEventListener("focus", function () { traz(i); }); });
  if ($("#tours")) new IntersectionObserver(function (es) { $("#tours").parentNode.classList.toggle("vivo", es[0].isIntersecting); }).observe($("#tours"));
})();
