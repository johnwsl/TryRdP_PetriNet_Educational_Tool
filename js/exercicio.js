/* Desenha o enunciado guardado no JSON e abre o editor correspondente. */
(function () {
    if (window.TRYRDP_REDIRECIONANDO) {
        return;
    }
    var cfg = window.TRYRDP_EXERCICIO_CFG;
    var slot = document.getElementById("layoutSidenav_content");
    if (!cfg || !slot) {
        return;
    }
    var rodape = slot.querySelector("footer");
    slot.insertAdjacentHTML("afterbegin", cfg.conteudo);
    if (rodape) {
        slot.appendChild(rodape);
    }
    var fn = window[cfg.chamada];
    var area = document.getElementById("bodygraph");
    if (typeof fn === "function" && area) {
        fn.apply(window, [area].concat(cfg.argumentos));
    }
})();
