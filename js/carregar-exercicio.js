/* Carrega o JSON do exercício ainda durante a leitura da página e inclui o editor. */
(function () {
    var id = window.TRYRDP_EXERCICIO;
    var raiz = window.TRYRDP_ROOT || "";
    if (!id) {
        return;
    }
    var xhr = new XMLHttpRequest();
    xhr.open("GET", raiz + "dados/exercicios/" + id + ".json", false);
    xhr.send(null);
    if (xhr.status !== 200 && xhr.status !== 0) {
        return;
    }
    var cfg = JSON.parse(xhr.responseText);
    window.TRYRDP_EXERCICIO_CFG = cfg;
    document.write("<script>mxBasePath=" + JSON.stringify(raiz + "src") + ";<\/script>");
    document.write('<script src="' + raiz + 'src/js/mxClient.js"><\/script>');
    (cfg.scripts || []).forEach(function (src) {
        document.write('<script src="' + raiz + src + '"><\/script>');
    });
})();
