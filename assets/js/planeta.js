/* AERON: a cidade em planeta para as paginas curtas (404 e links). data-planeta: posicao, tamanho e se ela se afasta. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, mix = U.mix, calmo = A.rm, P = A.mundo(), el = $("[data-planeta]"), op = JSON.parse(el.dataset.planeta), t0 = null;
  if (!P) return;
  P.load(0, A.IMG + "pano/cidade-2k.webp").then(function () { A.pronto = 1; A.sujo = 2; return P.fetch(A.IMG + "pano/cidade-4k.webp"); })
    .then(function (im) { return P.suave(0, im); }).then(function () { A.nitida = 1; A.sujo = 2; }).catch(function () { if (!P.tex[0]) A.semGL(); });
  /* o planeta fica centrado no espaco livre acima da logo ou do titulo */
  A.cena({ mede: function () { G.livre = op.acima && (G.pt || op.sempre) ? $(op.acima).getBoundingClientRect().top + window.scrollY - 10 : 0; }, pinta: function (yy, t, dt) {
    if (!P.tex[0]) return; if (t0 === null) t0 = t;
    var o = G.pt ? op.pe : op.lar, W = P.cw, H = P.ch, k = calmo || !dt ? 1 : U.sai(Math.min(1, (t - t0) / (op.longe ? 7 : 2.4))), ini = op.sempre ? 0 : 64, vao = G.livre - ini, r = (G.livre ? Math.min(W * o[2], vao * .37) : Math.min(W * o[2], H * o[3])) * mix(op.longe ? (G.pt ? 1.45 : 2) : 1.25, 1, k), v = calmo ? 0 : t;
    P.draw({ yaw: -58 + v * 1.5 + A.rato.x * 5, pitch: -90, d: 1, s: r / 2, cx: W * o[0] + Math.sin(v * .23) * W * .006 - A.rato.x * 8, cy: (G.livre ? ini + vao * .5 : H * o[1]) + Math.cos(v * .19) * H * .008 - A.rato.y * 6 - yy, fade: [.06, .62], fadeAmt: 1, sky: 1, out: calmo || !dt ? 0 : 1 - U.lin(0, .8, t - t0) });
  } });
})();
