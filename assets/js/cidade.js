/* AERON: paginas de cidade. O nome fica escrito no ceu da foto real, encoberto pela linha do horizonte;
   a rolagem afasta a camera ate a cidade virar um planeta com o nome em volta.
   Em Lajeado a foto e parada: o nome nasce atras da serra. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, mix = U.mix, ss = U.ss, lin = U.lin, calmo = A.rm;
  var hero = $("[data-capa]"), caixa = $(".cid__caixa"), op = JSON.parse(hero.dataset.cidade || "{}"), nome = $("#nomeCid"), nasce = calmo ? 1 : 0, P = null;

  if (op.pano) {
    P = A.mundo({ letreiro: true });
    var arq = function () { return matchMedia("(max-width:600px),(orientation:portrait)").matches ? "c" : "l"; };
    if (P) P.load(0, A.IMG + "pano/" + op.pano + "-2k.webp").then(function () { A.sujo = 2; return Promise.all([P.fetch(A.IMG + "cidades/nome-" + op.nome + "-" + arq() + ".webp"), fetch(A.IMG + "cidades/ceu-" + op.nome + ".json").then(function (r) { return r.json(); })]); })
      .then(function (l) { /* linha do horizonte, direcao por direcao */
        var b = atob(l[1].b), n = b.length / 2, f = new Float32Array(n), i; for (i = 0; i < n; i++) f[i] = ((b.charCodeAt(2 * i) + 256 * b.charCodeAt(2 * i + 1)) / 65535 * 180 - 90) * Math.PI / 180;
        P.nome(l[0], f); A.pronto = 1; A.sujo = 2;
        return P.fetch(A.IMG + "pano/" + op.pano + (!A.leve && P.maxTex >= 6144 && op.max === "6k" ? "-6k.webp" : "-4k.webp"));
      }).then(function (im) { return P.suave(0, im); }).then(function () { A.nitida = 1; A.sujo = 2; }).catch(function () { if (!P.tex[0]) A.semGL(); });
  } else { A.pronto = A.nitida = 1; }

  var giro = P ? A.girar($(".cid__pega"), { escala: function () { return P && P.v ? P.v.s : 900; }, min: -14, max: 16 }) : null;

  function camera(yy, t, dt) {
    var W = P.cw, H = P.ch, u = yy / G.vh, p = lin(.03, G.forma, u), n, corte = 0, alto, r, a, b, sol = 1 - ss(.02, .3, p), bal = calmo ? 0 : Math.sin(t * .11);
    if (P.temNome) nasce = calmo ? 1 : Math.min(1, nasce + (dt || 2) / 2); n = U.sai(nasce);
    if (calmo) { corte = 1 - Math.abs(lin(.4, .8, u) * 2 - 1); p = u > .6 ? 1 : 0; sol = 1 - p; }
    alto = G.pt ? Math.min(H * .47, G.caixaY * .74) : H * .575; r = G.pt ? Math.min(W * .42, H * .23) : Math.min(H * .335, W * .175);
    a = { yaw: op.yaw + bal * 1.8 + (giro.x + A.rato.x * 2.2) * sol, pitch: (giro.y + A.rato.y * -.8) * sol, s: G.pt ? (H / 2) / U.raio(44, .22) : (W / 2) / U.raio(46, .22) };
    b = { yaw: op.yaw + 9 * bal, s: r / 2, cx: G.pt ? W * .5 : W * mix(.755, .74, lin(1.35, 2, W / H)), cy: G.pt ? H * .5 : H * .535 };
    var larg = G.pt ? op.largC * Math.min(1, W * .455 / (a.s * .3945)) : op.larg; /* em tela estreita o nome encolhe para caber */
    return { yaw: mix(a.yaw, b.yaw, ss(.1, 1, p)), pitch: mix(a.pitch, -90, ss(0, .84, p)), d: mix(.22, 1, ss(0, .65, p)), s: Math.exp(mix(Math.log(a.s * mix(1.16, 1, n)), Math.log(b.s), ss(.14, 1, p))), cx: mix(W / 2, b.cx, ss(.38, 1, p)), cy: mix(alto, b.cy, ss(.38, 1, p)),
      fade: [mix(-.03, .06, ss(.2, .8, p)), mix(.05, .62, ss(.2, .8, p))], fadeAmt: mix(op.tom || .14, 1, ss(.34, .92, p)), sky: 1, out: Math.max(corte, 1 - lin(0, .25, P.temNome ? 1 : .25)),
      letra: { yaw: op.yaw, larg: larg, y: mix(-larg * (P.prop || .1) * 1.05, (G.pt ? op.altoC : op.alto) || 0, n), cor: [1, 1, 1], a: 1 } };
  }
  function pinta(yy, t, dt) {
    if (P) { if (!P.tex[0] || yy > G.para) return; P.draw(P.v = camera(yy, t, dt)); return; }
    if (!nome || yy > G.vh) return; nasce = calmo ? 1 : Math.min(1, nasce + (dt || 2) / 2);
    nome.style.transform = "translate(0," + (330 * (1 - U.sai(nasce)) + (calmo ? 0 : 210 * yy / G.vh)).toFixed(1) + "px)";
  }
  /* foto parada: a linha do horizonte (y 858 na foto) fica sempre logo acima do painel, em qualquer tela */
  function enquadra() {
    var svg = $(".ceu-parado"); svg.style.height = G.pt ? G.caixaY + 50 + "px" : ""; var W = svg.clientWidth, H = svg.clientHeight, a = W / H, alvo = U.lim((G.caixaY - (G.pt ? 64 : H * .045)) / H, .34, .66);
    var h = Math.min(2060 / a, 542 / (1 - alvo), 858 / alvo), w = h * a, y0 = 858 - alvo * h, fs = parseFloat(getComputedStyle(nome).fontSize), larg = nome.getComputedTextLength();
    svg.setAttribute("viewBox", [(2060 - w) / 2, y0, w, h].map(function (n) { return n.toFixed(1); }).join(" "));
    if (larg > 10) { fs = Math.min(fs * w * (G.pt ? .88 : .76) / larg, (858 - y0 - 100 * w / W) / .95); nome.style.fontSize = fs.toFixed(1) + "px"; nome.setAttribute("y", (866 - .16 * fs).toFixed(1)); } /* a perna do j aparece, so a ponta some atras da serra */
  }
  A.cena({
    mede: function () { /* o planeta fica pronto um pouco antes de o texto chegar */
      var f = U.pos($("#conteudo")), t = U.pos($(".fizemos__txt")); G.caixaY = caixa.offsetTop; G.para = G.pt ? f.y : f.y + f.h;
      if (!P && nome) enquadra();
      G.forma = Math.max(.6, ((G.pt ? f.y - G.vh * 1.04 : t.y - G.vh * .86)) / G.vh);
    }, pinta: pinta
  });
})();
