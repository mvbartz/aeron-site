/* AERON: contato. Cada canal e uma linha fechada; a que esta em uso abre uma fresta para o por do sol de Santa Cruz.
   A cidade fica parada atras das linhas e o horizonte acompanha a fresta aberta. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, mix = U.mix, calmo = A.rm;
  var P = A.mundo(), lista = $(".canais"), li = $$(".canais li"), at = 0, cy = null, mouse = false;
  function abre(i) { if (i === at) return; at = i; li.forEach(function (l, n) { l.classList.toggle("on", n === i); }); A.sujo = 60; }
  li.forEach(function (l, i) {
    l.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { mouse = true; abre(i); } });
    l.addEventListener("focusin", function () { mouse = true; abre(i); });
  });
  if (P) P.load(0, A.IMG + "pano/cidade-2k.webp").then(function () { A.pronto = 1; A.sujo = 2; return P.fetch(A.IMG + "pano/cidade-" + (!A.leve && P.maxTex >= 6144 ? "6k" : "4k") + ".webp"); })
    .then(function (im) { return P.suave(0, im); }).then(function () { A.nitida = 1; A.sujo = 2; }).catch(function () { if (!P.tex[0]) A.semGL(); });
  A.cena({
    mede: function () { G.ca = U.pos(lista); },
    acompanha: function () { /* no toque, abre a linha que passa pelo meio da tela */
      if (mouse && !A.leve) return;
      if (!A.leve) return;
      var melhor = 0, d = 1e9; li.forEach(function (l, i) { var b = l.firstElementChild.getBoundingClientRect(), k = Math.abs(b.bottom - G.ih * .5); if (k < d) { d = k; melhor = i; } }); abre(melhor);
    },
    pinta: function (yy, t, dt) {
      if (!P || !P.tex[0] || yy > G.ca.y + G.ca.h || yy < G.ca.y - G.ih) return;
      var b = $(".fresta", li[at]).getBoundingClientRect(), alvo = b.top + Math.max(b.height, 40) * .66, W = P.cw, bal = calmo ? 0 : Math.sin(t * .07);
      cy = cy === null || calmo || !dt ? alvo : mix(cy, alvo, 1 - Math.exp(-dt * 9));
      P.draw({ yaw: (G.pt ? 14 : 2) + bal * 4 + A.rato.x * 9, pitch: 0, d: .22, s: G.pt ? W / 2 / U.raio(27, .22) : W / 2 / U.raio(44, .22), cx: W / 2, cy: cy, sky: 1, out: 0 });
    }
  });
})();
