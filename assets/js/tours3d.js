/* AERON: tours 3D incorporados, exemplos de outros trabalhos (não são da AERON). Sem title=0 e brand=0 para manter o crédito do autor. A capa só vira o tour quando a pessoa clica,
   para a página não pesar e a rolagem não ficar presa dentro do 3D. */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".tours3d__capa"), function (b) {
    b.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://my.matterport.com/show/?m=" + b.dataset.m + "&play=1&qs=1";
      f.title = b.dataset.titulo;
      f.className = "tours3d__quadro";
      f.setAttribute("allow", "xr-spatial-tracking; gyroscope; accelerometer; fullscreen");
      f.allowFullscreen = true;
      b.parentNode.insertBefore(f, b);
      b.remove();
      f.focus();
    });
  });
})();
