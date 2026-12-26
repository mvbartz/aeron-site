/* AERON: paginas de leitura (artigos, termos, privacidade). O sumario mostra em que parte a pessoa esta. */
(function () {
  "use strict";
  var A = window.AERON, U = A.U, G = A.G, $ = U.$, $$ = U.$$, d = $(".art__sumario details"), as = $$(".art__sumario a"), h = as.map(function (a) { return $(a.getAttribute("href")); }), at = -1;
  function abre() { if (d) d.open = !matchMedia("(max-width:900px)").matches; }
  abre(); matchMedia("(max-width:900px)").addEventListener("change", abre);
  as.forEach(function (a) { a.addEventListener("click", function () { if (matchMedia("(max-width:900px)").matches) d.open = false; }); });
  A.cena({
    acompanha: function () {
      var i = 0; h.forEach(function (e, n) { if (e.getBoundingClientRect().top < G.ih * .34) i = n; });
      if (i !== at) { if (as[at]) as[at].removeAttribute("aria-current"); at = i; if (as[i]) as[i].setAttribute("aria-current", "true"); }
    }
  });
})();
