/* AERON: pagina Sobre. A mesma sala em desenho a traco e em foto 360.
   No topo, uma lente mostra a foto. Em "Como funciona", a captura varre os 360 graus e o traco vira sala. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, mix = U.mix, ss = U.ss, lin = U.lin, lim = U.lim, calmo = A.rm, RAD = Math.PI / 180;
  var P = A.mundo({ duas: true }), capa = $("[data-capa]"), txt = $(".inicio__txt"), monta = $(".monta"), passos = $$(".monta li"), alvos = $$(".monta__alvo"), etapa = -1;
  var MARCAS = [[46.5, -7, 11, 9.5], [82, -13.5, 12.5, 6.6], [73, -30, 13, 8.5]], LUZTETO = [77.5, 18.5, 8, 5]; /* tv, sofa, mesa de centro (luz do teto no celular): direcao, altura e meia abertura em graus */
  var LUZ = [.95, .4, .13], le = { x: 0, y: 0, r: 0, ax: 0, ay: 0, usou: false };

  if (P) {
    var hd = !A.leve && P.maxTex >= 6144;
    P.load(0, A.IMG + "pano/traco-4k.webp").then(function () { A.sujo = 2; return P.load(1, A.IMG + "pano/jantar-2k.webp"); })
      .then(function () { A.pronto = 1; A.sujo = 2; return P.fetch(A.IMG + "pano/jantar-" + (hd ? "6k" : "4k") + ".webp"); })
      .then(function (im) { return P.suave(1, im); }).then(function () { A.nitida = 1; A.sujo = 2; if (hd) return P.fetch(A.IMG + "pano/traco-6k.webp").then(function (im) { return P.suave(0, im); }); })
      .catch(function () { if (!P.tex[0]) A.semGL(); });
    capa.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.pressure) mira(e); });
    capa.addEventListener("pointerdown", mira);
  }
  function mira(e) { le.ax = e.clientX; le.ay = e.clientY + window.scrollY; le.usou = true; A.sujo = 2; }

  /* a lente nunca passa por cima do texto: escorrega para o lado mais perto */
  function livre(x, y, r) {
    var d = G.txtX + r + 14 - x, c = y - (G.txtY - r - 14);
    if (d > 0 && c > 0) { if (d < c && G.txtX + 2 * r < P.cw + r * .6) x += d; else y -= c; }
    return [x, y];
  }
  function topo(yy, t, dt) {
    var W = P.cw, H = P.ch, u = yy / G.vh, r0 = G.pt ? W * .33 : Math.min(H * .285, W * .17), x, y, k;
    if (!le.usou) { k = calmo ? 0 : t * .34; x = W * (G.pt ? .54 : .7) + Math.sin(k) * W * (G.pt ? .13 : .13); y = H * (G.pt ? .36 : .46) + Math.sin(k * 1.7) * H * .07; } else { x = le.ax; y = le.ay; }
    k = livre(x, y, r0); if (!le.x) { le.x = k[0]; le.y = k[1]; }
    var q = calmo || !dt ? 1 : 1 - Math.exp(-dt * 7); le.x = mix(le.x, k[0], q); le.y = mix(le.y, k[1], q);
    if (P.tex[1]) le.r = calmo || !dt ? 1 : Math.min(1, le.r + dt / 1.5);
    P.draw({ yaw: (G.pt ? 68 : 58) + (calmo ? 0 : Math.sin(t * .09) * 3) + A.rato.x * 3 + u * 10, pitch: -4 - A.rato.y * 1.6 - u * 7, d: .22, s: G.pt ? H / 2 / U.raio(42, .22) : W / 2 / U.raio(50, .22), cx: W * .5, cy: H * (G.pt ? .4 : .5) - yy * .32,
      ord: [0, 1], modo: 3, mix: 1, foco: [le.x, le.y - yy, r0 * U.sai(le.r) + .01, 3.2], luz: LUZ, sky: 1, out: 0 });
  }
  function processo(yy) {
    var W = P.cw, H = P.ch, p = lin(G.mo.y, G.mo.y + G.mo.h - G.ih, yy) * 4, vu = lin(1.96, 3.08, p), i = Math.min(3, Math.floor(p)), cam, borda = 9 + 360 * vu, v;
    cam = p < 2 ? mix(-52, G.pt ? 65 : 59, ss(.45, 1.35, p)) : mix(G.pt ? 65 : 59, 319, vu < .5 ? 2 * vu * vu * .5 + vu * .5 : 1 - (2 * (1 - vu) * (1 - vu) * .5 + (1 - vu) * .5)); if (vu >= 1) cam -= ss(3.08, 4, p) * 9;
    if (calmo) { cam = 59; vu = i < 2 ? 0 : i === 2 ? .16 : 1; borda = 9 + 360 * vu; }
    v = { yaw: cam, pitch: -5, d: mix(.22, .5, ss(3.05, 4, p)), s: 0, cx: G.pt ? W * .5 : W * .66, cy: G.pt ? H * .33 : H * .5, ord: [0, 1], modo: 2, mix: vu, foco: [9 * RAD, 150], borda: .004, luz: LUZ, sky: 1, out: 0 };
    v.s = (G.pt ? H / 2 / U.raio(46, v.d) : W / 2 / U.raio(47, v.d)); P.draw(v); if (borda > 1e4) return;
    /* o que merece destaque: a mira trava em cada peca durante o planejamento */
    var m = window.Pano.matriz(v), some = 1 - ss(1.86, 2.02, p);
    alvos.forEach(function (el, n) {
      var a = G.pt && n === 2 ? LUZTETO : MARCAS[n], k = calmo ? +(i === 1) : ss(.98 + n * .22, 1.2 + n * .22, p) * some, c, q;
      if (k <= 0) { el.style.opacity = 0; return; }
      c = Math.cos(a[1] * RAD); q = window.Pano.ponto(v, m, Math.sin(a[0] * RAD) * c, Math.sin(a[1] * RAD), -Math.cos(a[0] * RAD) * c); if (!q) { el.style.opacity = 0; return; }
      var ab = mix(1.9, 1, U.sai(k)), lw = a[2] * RAD * v.s * 2 * ab, lh = a[3] * RAD * v.s * 2 * ab;
      el.style.opacity = Math.min(1, k * 1.6); el.style.width = lw.toFixed(1) + "px"; el.style.height = lh.toFixed(1) + "px"; el.style.transform = "translate3d(" + (q[0] - lw / 2).toFixed(1) + "px," + (q[1] - lh / 2).toFixed(1) + "px,0)";
    });
  }
  passos.forEach(function (li, i) { $("button", li).addEventListener("click", function () { A.vai(G.mo.y + (G.mo.h - G.ih) * [.02, .4, .62, .93][i]); }); });
  A.cena({
    mede: function () { G.mo = U.pos(monta); var b = txt.getBoundingClientRect(), h = $("h1", txt).getBoundingClientRect(); G.txtX = Math.max(h.right, b.left + Math.min(b.width, $("p", txt).offsetWidth)); G.txtY = b.top + window.scrollY; },
    acompanha: function (yy) {
      var p = lin(G.mo.y, G.mo.y + G.mo.h - G.ih, yy) * 4, i = p < 1 ? 0 : p < 1.96 ? 1 : p < 3.08 ? 2 : 3;
      if (i !== etapa) { etapa = i; passos.forEach(function (l, n) { l.classList.toggle("on", n === i); }); }
      monta.style.setProperty("--p", (p / 4).toFixed(4));
    },
    pinta: function (yy, t, dt) {
      if (!P || !P.tex[0]) return;
      if (yy < G.vh) topo(yy, t, dt); else if (yy > G.mo.y - G.ih && yy < G.mo.y + G.mo.h) processo(yy);
    }
  });
})();
