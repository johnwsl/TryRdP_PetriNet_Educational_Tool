/* Regras de pontuação e de avanço entre os tópicos do TryRdP. */
var TryRdPProgresso = (function () {
    var PROGRESSO_POR_QUESTAO = 2.5;
    var MINIMO_CAP2 = 4;
    var MINIMO_CAP3 = 16;
    var MINIMO_CERTIFICADO = 25;

    function disponivel() {
        return typeof Storage !== "undefined";
    }

    function init() {
        if (!disponivel()) {
            return false;
        }
        if (localStorage.getItem("heuristica") == null) {
            localStorage.setItem("heuristica", "[]");
        }
        if (localStorage.getItem("heuristicaresp") == null) {
            localStorage.setItem("heuristicaresp", "[]");
        }
        return true;
    }

    function lerLista(chave) {
        try {
            var valor = JSON.parse(localStorage.getItem(chave) || "[]");
            return Array.isArray(valor) ? valor : [];
        } catch (erro) {
            return [];
        }
    }

    function pontos() {
        var valor = Number(localStorage.getItem("pontos"));
        return isNaN(valor) ? 0 : valor;
    }

    function progresso() {
        var valor = localStorage.getItem("progress");
        return valor == null ? "0" : valor;
    }

    function nomePagina() {
        var caminho = window.location.pathname;
        return caminho.slice(caminho.lastIndexOf("/") + 1);
    }

    function capituloAtual() {
        var caminho = window.location.pathname;
        if (caminho.indexOf("/cap1/") !== -1 || caminho.indexOf("cap1/") === 0) return 1;
        if (caminho.indexOf("/cap2/") !== -1 || caminho.indexOf("cap2/") === 0) return 2;
        if (caminho.indexOf("/cap3/") !== -1 || caminho.indexOf("cap3/") === 0) return 3;
        return 0;
    }

    function marcarVisita(nome) {
        var heuristica = lerLista("heuristica");
        if (heuristica.indexOf(nome) === -1) {
            heuristica.push(nome);
            localStorage.setItem("heuristica", JSON.stringify(heuristica));
        }
    }

    function registrarPaginaAtual() {
        var cap = capituloAtual();
        if (cap && localStorage.getItem("cap" + cap) == null) {
            localStorage.setItem("cap" + cap, "0");
        }
        var nome = nomePagina();
        if (nome.indexOf("exerciciofi") === -1 && nome.indexOf("exfi") === -1) {
            marcarVisita(nome);
        }
    }

    function desfazerRespostasVistas() {
        var vistas = lerLista("heuristicaresp");
        for (var j = 0; j < vistas.length; j++) {
            for (var i = 0; i < localStorage.length; i++) {
                if (localStorage.key(i) === vistas[j]) {
                    localStorage.removeItem(localStorage.key(i));
                    localStorage.progress = (Number(localStorage.progress) - PROGRESSO_POR_QUESTAO).toString();
                }
            }
        }
        if (vistas.length > 0) {
            localStorage.removeItem("heuristicaresp");
        }
    }

    function liberouCap2() {
        return localStorage.getItem("finalcap1") != null && pontos() >= MINIMO_CAP2;
    }

    function liberouCap3() {
        return localStorage.getItem("finalcap21") != null &&
            localStorage.getItem("finalcap22") != null &&
            pontos() >= MINIMO_CAP3;
    }

    function liberouCertificado() {
        return localStorage.getItem("finalcap31") != null &&
            localStorage.getItem("finalcap32") != null &&
            pontos() >= MINIMO_CERTIFICADO;
    }

    /* Aplica bônus de progresso e decide se a página atual deve ser bloqueada. */
    function avaliarAcesso() {
        init();
        var cap = capituloAtual();
        var arquivo = nomePagina();
        var cap2 = liberouCap2();
        var cap3 = liberouCap3();
        var certificado = liberouCertificado();
        var redirect = null;

        if (cap2 && localStorage.getItem("somacap2") == null) {
            localStorage.setItem("somacap2", "20");
            localStorage.progress = "20";
        }
        if (cap3 && localStorage.getItem("somacap3") == null) {
            localStorage.setItem("somacap3", "60");
            localStorage.progress = "60";
        }
        if (certificado) {
            localStorage.progress = "100";
        }

        if (!cap2 && cap === 2) {
            desfazerRespostasVistas();
            redirect = "error2.html";
        }
        if (!cap3 && cap === 3) {
            desfazerRespostasVistas();
            redirect = arquivo === "certiavalia.html" && !certificado ? "error4.html" : "error3.html";
        }
        if (!certificado && arquivo === "certiavalia.html" && cap3) {
            redirect = "error4.html";
        }

        registrarPaginaAtual();
        return { cap2: cap2, cap3: cap3, certificado: certificado, redirect: redirect };
    }

    function respostaJaVista(ex) {
        return localStorage.getItem(ex) != null;
    }

    function registrarRespostaVista(ex) {
        init();
        if (respostaJaVista(ex)) {
            return;
        }
        if (localStorage.getItem("pontos") == null) {
            localStorage.setItem("pontos", "0");
            localStorage.setItem("progress", String(PROGRESSO_POR_QUESTAO));
        } else {
            localStorage.progress = (PROGRESSO_POR_QUESTAO + Number(localStorage.progress)).toString();
        }
        localStorage.setItem(ex, "0");
        var vistas = lerLista("heuristicaresp");
        if (vistas.indexOf(ex) === -1) {
            vistas.push(ex);
            localStorage.setItem("heuristicaresp", JSON.stringify(vistas));
        }
    }

    function conceder(ex, valor) {
        init();
        var mensagemSemPonto = "PARABÉNS! Problema modelado corretamente! Pontos recebidos: 0 (você viu a resposta ou já obteve pontos)";
        var mensagemComPonto = "PARABÉNS! Problema modelado corretamente! Pontos recebidos: " + valor + ".";
        if (respostaJaVista(ex)) {
            return mensagemSemPonto;
        }
        if (localStorage.getItem("pontos") == null) {
            localStorage.setItem("pontos", valor.toString());
            localStorage.setItem("progress", String(PROGRESSO_POR_QUESTAO));
        } else {
            localStorage.pontos = (Number(localStorage.pontos) + Number(valor)).toString();
            localStorage.progress = (PROGRESSO_POR_QUESTAO + Number(localStorage.progress)).toString();
        }
        localStorage.setItem(ex, valor.toString());
        marcarVisita(nomePagina());
        return mensagemComPonto;
    }

    function restaurar() {
        init();
        var vistas = lerLista("heuristicaresp");
        for (var j = 0; j < vistas.length; j++) {
            for (var i = 0; i < localStorage.length; i++) {
                if (localStorage.key(i) === vistas[j]) {
                    localStorage.removeItem(localStorage.key(i));
                    localStorage.progress = (Number(localStorage.progress) - PROGRESSO_POR_QUESTAO).toString();
                }
            }
        }
        if (vistas.length > 0) {
            localStorage.removeItem("heuristicaresp");
        }
    }

    function resetar() {
        localStorage.clear();
    }

    return {
        disponivel: disponivel,
        init: init,
        pontos: pontos,
        progresso: progresso,
        nomePagina: nomePagina,
        capituloAtual: capituloAtual,
        avaliarAcesso: avaliarAcesso,
        respostaJaVista: respostaJaVista,
        registrarRespostaVista: registrarRespostaVista,
        conceder: conceder,
        restaurar: restaurar,
        resetar: resetar,
        lerLista: lerLista,
        MINIMO_CAP2: MINIMO_CAP2,
        MINIMO_CAP3: MINIMO_CAP3,
        MINIMO_CERTIFICADO: MINIMO_CERTIFICADO
    };
})();
