/* AERON: pagina do Perfil no Google. O mapa e uma foto aerea real de Venancio Aires;
   as linhas seguem as ruas de verdade (tracadas sobre a foto) ate o ponto "Seu negocio".
   Unidade do chao: altura da camera. x para a direita da foto, z para a frente. */
(function () {
  "use strict";
  var ROTAS = [[-0.45,16,-0.56,11,-0.648,7,-0.678,5.53,-0.722,4.05,-0.752,2.87,-0.796,1.857],[-1.15,-9,-1.12,-5.8,-1.105,-4.05,-1.075,-3.14,-1.017,-1.99,-0.973,-1.3,-0.921,-0.368,-0.884,0.324,-0.869,0.958,-0.796,1.857],[-9,3.3,-5.53,2.417,-4.05,2.078,-2.874,1.93,-0.796,1.857],[6.5,2.25,4.05,1.99,2.122,1.87,0.737,1.842,-0.796,1.857],[-14,0.78,-7,0.531,-4.05,0.442,-2.6,0.383,-0.884,0.324,-0.869,0.958,-0.796,1.857],[14,-0.1,7,0.103,4.05,0.191,1.99,0.243,0.678,0.285,0.368,0.295,-0.884,0.324,-0.869,0.958,-0.796,1.857],[2.3,6.5,2.21,4.79,2.159,3.9,2.137,2.87,2.122,1.87,0.737,1.842,-0.796,1.857],[0.825,3.76,0.774,2.87,0.737,1.842,-0.796,1.857],[14,-0.1,7,0.103,4.05,0.191,1.99,0.243,0.678,0.285,0.7,1.03,0.737,1.842,-0.796,1.857],[-6.5,-1.33,-3.9,-1.312,-2.785,-1.29,-0.973,-1.3,-0.921,-0.368,-0.884,0.324,-0.869,0.958,-0.796,1.857],[-2.984,-3.154,-2.874,-2.28,-2.785,-1.29,-2.711,-0.368,-2.6,0.383,-0.884,0.324,-0.869,0.958,-0.796,1.857],[1.03,-3.23,-1.075,-3.14,-1.017,-1.99,-0.973,-1.3,-0.921,-0.368,-0.884,0.324,-0.869,0.958,-0.796,1.857],[2.468,-4.5,2.505,-3.316,2.43,-1.84,2.343,-0.81,2.27,0.235,1.99,0.243,0.678,0.285,0.368,0.295,-0.884,0.324,-0.869,0.958,-0.796,1.857]];
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, mix = U.mix, ss = U.ss, lin = U.lin, calmo = A.rm, PI = Math.PI;
  var PX = -.796, PZ = 1.857; /* um cruzamento, nenhum endereco de cliente */
  var OUTROS = [[.737, 1.842], [2.122, 1.87], [-.722, 4.05], [.774, 2.87], [-.884, .324], [2.21, 4.79], [-2.35, 1.9], [-.35, 1.85]];
  var ENTRA = 1.2, FALA = .82, sec = $("#mapa"), P = A.mundo(), cv = $("#linhas"), x = cv.getContext("2d"), pino = $("#pino"), estrelas = $$("#pino i"), falas = $$("#falas > *");
  var nasce = 0, d = 1, w = 0, h = 0, peso = [0, 0, 0, 0], limpo = true, atual = -2, zap = $("#zap"), linhas = $$("#lista li");
  sec.style.setProperty("--telas", ENTRA + falas.length * FALA);

  /* cada rota vira pontos iguais no chao, com a distancia percorrida em cada um */
  var R = ROTAS.map(function (r) {
    var p = [], i, n, k, L = 0, a, b, c, e, l;
    for (i = 0; i < r.length - 2; i += 2) {
      a = r[i]; b = r[i + 1]; c = r[i + 2]; e = r[i + 3]; l = Math.hypot(c - a, e - b); n = Math.max(1, Math.ceil(l / .22));
      for (k = 0; k < n; k++) p.push([a + (c - a) * k / n, b + (e - b) * k / n, L + l * k / n]);
      L += l;
    }
    p.push([PX, PZ, L]); return { p: p, L: L };
  });
  function em(r, s) {
    var p = r.p, a = 0, b = p.length - 1, m;
    while (b - a > 1) { m = a + b >> 1; if (p[m][2] > s) b = m; else a = m; }
    m = (s - p[a][2]) / Math.max(1e-6, p[b][2] - p[a][2]); return [mix(p[a][0], p[b][0], m), mix(p[a][1], p[b][1], m)];
  }

  if (P) {
    P.load(0, A.IMG + "pano/venancio-2k.webp").then(function () { A.pronto = 1; A.sujo = 2; return P.fetch(A.IMG + "pano/venancio-4k.webp"); })
      .then(function (im) { return P.suave(0, im); }).then(function () { A.nitida = 1; A.sujo = 2; }).catch(function () { if (!P.tex[0]) A.semGL(); });
  }
  var giro = A.girar($("#mapa .pega"), { escala: function () { return P && P.v ? P.v.s : 900; }, min: -14, max: 12 });

  /* ---------- camera: do mapa inclinado ate o horizonte ---------- */
  function escala(graus) { return (P.cw / 2) / U.raio(graus / 2, .22); }
  function camera(yy, t, dt) {
    var W = P.cw, H = P.ch, u = yy / G.vh, p = ss(.02, 1.04, u), corte = 0, n, q = lin(ENTRA, ENTRA + falas.length * FALA, u), bal = calmo ? 0 : Math.sin(t * .13), a, b;
    nasce = calmo ? 1 : Math.min(1, nasce + (dt || 1) / 1.7); n = U.sai(nasce);
    if (calmo) { corte = 1 - Math.abs(lin(.4, .8, u) * 2 - 1); p = u > .6 ? 1 : 0; }
    a = G.pt ? { yaw: -22, pitch: -40, s: escala(mix(54, 70, lin(1.9, 1.2, H / W))), cx: .5, cy: .79 } : { yaw: -27, pitch: -35, s: escala(mix(86, 80, lin(1.35, 2, W / H))), cx: .745, cy: .58 };
    b = G.pt ? { yaw: -22, pitch: -24, s: (H / 2) / U.raio(40, .22), cx: .52, cy: .3 } : { yaw: mix(-19, -5, q), pitch: mix(-19, -15, q), s: escala(88), cx: .6, cy: .47 };
    return {
      yaw: mix(a.yaw, b.yaw, p) + bal * 1.6 + giro.x * ss(.8, 1, p) + A.rato.x * 1.8 - 9 * (1 - n), pitch: mix(a.pitch, b.pitch, p) + giro.y * ss(.8, 1, p) - 16 * (1 - n) - (calmo ? 0 : A.rato.y * .8),
      d: .22, s: Math.exp(mix(Math.log(a.s * mix(1.35, 1, n)), Math.log(b.s), p)), cx: W * mix(a.cx, b.cx, p), cy: H * mix(a.cy, b.cy, p), sky: 1, out: Math.max(corte, 1 - lin(0, .3, nasce))
    };
  }
  function mede() {
    G.map = U.pos(sec); d = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    if (zap) zap.style.setProperty("--sobe", $(".mapa__caixa").offsetHeight + "px");
  }

  function bola(px, py, r, cor, borda) {
    if (borda) { x.fillStyle = "#0A1A3C"; x.beginPath(); x.arc(px, py, r + borda, 0, 7); x.fill(); }
    x.fillStyle = cor; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  function pinta(yy, t, dt) {
    if (!P || !P.tex[0]) return;
    if (yy > G.map.y + G.map.h) { if (!limpo) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); pino.style.visibility = "hidden"; limpo = true; } return; }
    limpo = false;
    var v = P.v = camera(yy, t, dt), m = window.Pano.matriz(v), ponto = window.Pano.ponto, u = yy / G.vh, corre = calmo ? 1 : U.io(lin(.2, 1, nasce)), i, j, k, a, b, q, f;
    P.draw(v);
    f = u < ENTRA - .2 ? -1 : Math.min(falas.length - 1, Math.max(0, Math.floor((u - ENTRA) / FALA)));
    for (i = 0; i < 4; i++) peso[i] = calmo || !dt ? +(i === f) : mix(peso[i], +(i === f), 1 - Math.exp(-dt * 5));
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = "round"; x.globalAlpha = 1 - v.out;

    /* ruas ate o negocio */
    var tela = R.map(function (r) {
      var o = [], fim = r.L * corre, p;
      for (j = 0; j < r.p.length && r.p[j][2] <= fim; j++) { p = r.p[j]; q = ponto(v, m, p[0], -1, -p[1]); o.push(q && q[0] > -900 && q[0] < w + 900 && q[1] > -900 && q[1] < h + 900 ? q : null); }
      if (corre < 1) { b = em(r, fim); o.push(ponto(v, m, b[0], -1, -b[1])); }
      return o;
    });
    [["#0A1A3C", 5], ["#F26522", 0]].forEach(function (c) {
      x.strokeStyle = c[0];
      tela.forEach(function (o) {
        for (j = 1; j < o.length; j++) {
          a = o[j - 1]; b = o[j]; if (!a || !b) continue; k = a[2] + b[2];
          x.lineWidth = U.lim(k * .0052, 1.6, 9) + c[1] * U.lim(k / 1500, .35, 1); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
        }
      });
    });

    /* "perto de mim": circulos deitados no chao */
    if (peso[0] > .02) for (i = 0; i < 3; i++) {
      k = calmo ? (i + 1) / 3 : (t * .22 + i / 3) % 1; x.globalAlpha = peso[0] * Math.sin(PI * Math.min(1, k * 1.15)) * .95; x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath();
      for (j = 0; j <= 48; j++) { a = j / 48 * 2 * PI; q = ponto(v, m, PX + Math.cos(a) * k * 1.5, -1, -(PZ + Math.sin(a) * k * 1.5)); if (q) x[j ? "lineTo" : "moveTo"](q[0], q[1]); }
      x.stroke();
    }
    /* quem esta a caminho; no terceiro motivo chega mais gente */
    x.globalAlpha = (1 - v.out) * ss(.7, 1, corre);
    R.forEach(function (r, n) {
      for (j = 0; j < 7; j++) {
        var vis = j < 3 ? 1 : peso[2]; if (vis < .02) continue;
        k = ((calmo ? 0 : t * (.34 + .16 * peso[2]) / Math.max(2.5, r.L * .8)) + j / 7 * 3 + n * .37) % 1; a = em(r, k * r.L); q = ponto(v, m, a[0], -1, -a[1]);
        if (!q || q[0] < -20 || q[0] > w + 20) continue;
        b = U.lim(q[2] * .0085, 2.2, 7.5) * vis * Math.min(1, (1 - k) * 8, k * 12); if (b > .3) bola(q[0], q[1], b, "#fff", 2 * vis);
      }
    });
    /* os outros, menores e sem cor */
    if (peso[3] > .02) OUTROS.forEach(function (o, n) {
      q = ponto(v, m, o[0], -1, -o[1]); if (!q) return; k = U.lim(peso[3] * 1.8 - n * .13, 0, 1); x.globalAlpha = k; b = U.lim(q[2] * .025, 7, 15);
      x.strokeStyle = "#0A1A3C"; x.lineWidth = 3; x.beginPath(); x.moveTo(q[0], q[1] - 26 * k + b); x.lineTo(q[0], q[1]); x.stroke(); bola(q[0], q[1] - 26 * k, b, "#B4C5DC", 3);
    });
    /* seu negocio */
    q = ponto(v, m, PX, -1, -PZ); x.globalAlpha = 1 - v.out;
    if (q) {
      k = ss(.82, 1, corre); if (k > .01) bola(q[0], q[1], 11 * k + 1, "#F26522", 3);
      pino.style.visibility = k > .02 ? "visible" : "hidden"; pino.style.opacity = k * (1 - v.out);
      pino.style.transform = "translate3d(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px,0) scale(" + (mix(.6, 1, k) * (1 + .16 * peso[3])).toFixed(3) + ")";
      estrelas.forEach(function (e, n) { e.style.transform = "scale(" + U.lim(peso[1] * 2 - n * .2, 0, 1).toFixed(3) + ")"; }); pino.classList.toggle("com", peso[1] > .06);
    } else pino.style.visibility = "hidden";
    x.globalAlpha = 1;
  }

  /* ---------- textos ---------- */
  function acompanha(yy) {
    var u = yy / G.vh, f = Math.min(falas.length - 1, Math.max(0, Math.floor((u - ENTRA) / FALA)));
    if (f !== atual) { atual = f; falas.forEach(function (e, i) { e.classList.toggle("on", i === f); }); }
    if (zap) zap.classList.toggle("sobe", u > .6 && yy < G.map.y + G.map.h - G.ih);
    linhas.forEach(function (l) { l.classList.toggle("on", calmo || l.getBoundingClientRect().top < G.ih * .66); });
  }
  A.cena({ mede: mede, acompanha: acompanha, pinta: pinta });

  /* nomes vindos do painel, para a pagina acompanhar o portfolio */
  A.trabalhos("google").then(function (l) {
    var ul = $("#nomes"); if (!ul || !l.length) return; ul.textContent = "";
    l.forEach(function (i, n) { var li = document.createElement("li"), a = document.createElement("a"); a.href = i.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = i.title; li.appendChild(a); li.appendChild(document.createTextNode(n < l.length - 1 ? ", " : ".")); ul.appendChild(li); });
  }).catch(function () { });
})();
