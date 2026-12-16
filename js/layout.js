/* Monta o quadro da página (menu, pontuação e rodapé) a partir de js/menu.js. */
(function () {
    var raiz = window.TRYRDP_ROOT || "";

    function caminho(relativo) {
        return raiz + relativo;
    }

    function atualizarBarra() {
        var ponto = document.getElementById("ponto");
        var progresso = document.getElementById("progresso");
        var barra = document.getElementById("barra");
        if (!ponto || !progresso || !barra) {
            return;
        }
        ponto.textContent = "Total de pontos: " + TryRdPProgresso.pontos();
        progresso.textContent = "Progresso Global: " + TryRdPProgresso.progresso() + "%";
        barra.style.width = TryRdPProgresso.progresso() + "%";
    }

    function criarLink(href, titulo, extra) {
        var link = document.createElement("a");
        link.className = "nav-link";
        link.href = caminho(href);
        if (extra) {
            link.insertAdjacentHTML("afterbegin", extra);
        }
        link.appendChild(document.createTextNode(titulo));
        return link;
    }

    function montarMenu(acesso) {
        var nav = document.createElement("div");
        nav.className = "nav";

        var placar = document.createElement("div");
        placar.className = "sb-sidenav-footer";
        placar.style.background = "#212529";
        placar.innerHTML =
            '<div id="ponto" style="color:white;font-size:12px;font-weight:900;"></div>' +
            '<div id="progresso" style="color:white;font-size:12px;font-weight:900;"></div>' +
            '<div class="progress"><div id="barra" class="progress-bar bg-info" style="width:0%"></div></div>';
        var resetarBtn = document.createElement("button");
        resetarBtn.type = "button";
        resetarBtn.className = "btn btn-outline-secondary btn-sm mt-2";
        resetarBtn.style.cssText = "color:white;font-size:x-small;white-space:normal;";
        resetarBtn.textContent = "Resetar Pontos e Voltar ao Início";
        resetarBtn.addEventListener("click", function () {
            window.resetar();
        });
        placar.appendChild(resetarBtn);
        nav.appendChild(placar);

        nav.appendChild(criarLink("apres.html", "O que é o TryRdP?", '<div class="sb-nav-link-icon"><i class="fas fa-chalkboard-teacher"></i></div>'));

        var tituloConteudo = document.createElement("div");
        tituloConteudo.className = "sb-sidenav-menu-heading";
        tituloConteudo.textContent = "Conteúdo";
        nav.appendChild(tituloConteudo);

        var arquivo = TryRdPProgresso.nomePagina();
        var cap = TryRdPProgresso.capituloAtual();
        var bloqueios = { modelbasico: !acesso.cap2, modelavan: !acesso.cap3 };

        TRYRDP_MENU.forEach(function (secao, indice) {
            var aberto = cap === indice + 1 && !bloqueios[secao.id];
            var botao = document.createElement("a");
            botao.className = "nav-link" + (aberto ? "" : " collapsed");
            botao.href = "#";
            botao.setAttribute("aria-expanded", aberto ? "true" : "false");
            botao.innerHTML =
                '<div class="sb-nav-link-icon"><i class="material-icons">' + secao.icone + "</i></div>" +
                secao.titulo +
                '<div class="sb-sidenav-collapse-arrow"><i class="fas fa-angle-down"></i></div>';
            if (localStorage.getItem("cap" + (indice + 1)) != null) {
                botao.style.color = "white";
            }

            var painel = document.createElement("div");
            painel.className = "menu-secao" + (aberto ? " show" : "");
            painel.id = secao.id;

            var lista = document.createElement("nav");
            lista.className = "sb-sidenav-menu-nested nav";
            secao.itens.forEach(function (item) {
                var link = criarLink(item.href, item.titulo);
                var visitadas = TryRdPProgresso.lerLista("heuristica");
                if (visitadas.indexOf(item.href.split("/").pop()) !== -1) {
                    link.style.color = "white";
                }
                if (item.href.split("/").pop() === arquivo) {
                    link.style.color = "#89c0f0";
                }
                lista.appendChild(link);
            });
            painel.appendChild(lista);

            botao.addEventListener("click", function (event) {
                event.preventDefault();
                if (bloqueios[secao.id]) {
                    var minimo = indice === 1 ? TryRdPProgresso.MINIMO_CAP2 : TryRdPProgresso.MINIMO_CAP3;
                    vex.dialog.alert({
                        message: "Este tópico ainda está bloqueado. Termine o tópico anterior, com pelo menos " + minimo + " pontos e todos os exercícios finais.",
                        className: "vex-theme-default"
                    });
                    return;
                }
                var vaiAbrir = !painel.classList.contains("show");
                document.querySelectorAll(".menu-secao.show").forEach(function (outro) {
                    outro.classList.remove("show");
                });
                document.querySelectorAll("#sidenavAccordion > .sb-sidenav-menu > .nav > a.nav-link").forEach(function (outro) {
                    if (outro !== botao && outro.querySelector(".sb-sidenav-collapse-arrow")) {
                        outro.classList.add("collapsed");
                        outro.setAttribute("aria-expanded", "false");
                    }
                });
                painel.classList.toggle("show", vaiAbrir);
                botao.classList.toggle("collapsed", !vaiAbrir);
                botao.setAttribute("aria-expanded", vaiAbrir ? "true" : "false");
            });

            nav.appendChild(botao);
            nav.appendChild(painel);
        });

        if (acesso.certificado) {
            var certificado = criarLink(
                "cap3/certiavalia.html",
                "CERTIFICADO",
                '<i class="material-icons">military_tech</i>&nbsp;&nbsp;&nbsp;'
            );
            nav.appendChild(certificado);
        }

        return nav;
    }

    function montarMoldura(acesso) {
        var app = document.getElementById("app");
        if (!app) {
            return;
        }
        app.innerHTML =
            '<nav class="sb-topnav navbar navbar-expand navbar-dark bg-dark" style="height:95px">' +
            '<div><img src="' + caminho("logo.png") + '" class="img-rounded" width="180" height="130" alt="TryRdP"></div>' +
            '<button class="btn btn-link btn-sm order-1 order-lg-0" id="sidebarToggle" type="button"><i class="fas fa-bars fa-2x"></i></button>' +
            '<div class="d-none d-md-inline-block form-inline ml-auto mr-0 mr-md-3 my-2 my-md-0"><h2 style="color:white;">TryRdP</h2></div>' +
            "</nav>" +
            '<div id="layoutSidenav"><div id="layoutSidenav_nav">' +
            '<nav class="sb-sidenav accordion sb-sidenav-dark" id="sidenavAccordion"><div class="sb-sidenav-menu"></div></nav>' +
            "</div>" +
            '<div id="layoutSidenav_content"><footer class="py-4 bg-light mt-auto"><div class="container-fluid">' +
            '<div class="d-flex align-items-center justify-content-between small">' +
            '<div class="text-muted">Copyright &copy; TryRdP 2020</div>' +
            '<div><a href="http://www.ufrpe.br/" target="_blank" rel="noopener">Universidade Federal Rural de Pernambuco</a></div>' +
            "</div></div></footer></div></div>";

        document.querySelector(".sb-sidenav-menu").appendChild(montarMenu(acesso));
        atualizarBarra();

        var conteudo = document.getElementById("page-content");
        if (conteudo) {
            conteudo.hidden = false;
            document.getElementById("layoutSidenav_content").insertBefore(
                conteudo,
                document.querySelector("#layoutSidenav_content footer")
            );
            ligarVisaoGeral(conteudo);
        }
    }

    function ligarVisaoGeral(conteudo) {
        var porTitulo = {};
        var porCodigo = {};
        TRYRDP_MENU.forEach(function (secao) {
            secao.itens.forEach(function (item) {
                porTitulo[normalizar(item.titulo)] = item.href;
                var codigo = item.titulo.match(/^(\d+\.\d+|exercício de fixação \d+|exercício final \d+)/i);
                if (codigo && !porCodigo[normalizar(codigo[1])]) {
                    porCodigo[normalizar(codigo[1])] = item.href;
                }
            });
        });
        conteudo.querySelectorAll("li").forEach(function (item) {
            if (item.querySelector("a, ul, li")) {
                return;
            }
            var texto = item.textContent.replace(/\s+/g, " ").trim();
            var href = porTitulo[normalizar(texto)];
            if (!href) {
                var codigo = texto.match(/^(\d+\.\d+|exercício de fixação \d+|exercício final \d+)/i);
                if (codigo) {
                    href = porCodigo[normalizar(codigo[1])];
                }
            }
            if (!href) {
                return;
            }
            var link = document.createElement("a");
            link.href = caminho(href);
            link.textContent = texto;
            item.textContent = "";
            item.appendChild(link);
        });
    }

    function normalizar(texto) {
        return texto.replace(/\s+/g, " ").trim().toLowerCase();
    }

    window.atualizarBarraTryRdP = atualizarBarra;

    function abrirResposta(url) {
        window.open(url, "popUpWindow", "height=500,width=500,left=100,top=100,resizable=yes,scrollbars=yes,toolbar=yes,menubar=no,location=no,directories=no,status=yes");
    }

    window.confirm = function (url, ex) {
        if (TryRdPProgresso.respostaJaVista(ex)) {
            abrirResposta(url);
            return;
        }
        vex.dialog.confirm({
            message: "Deseja ver a resposta? Você não receberá pontuação nesta questão.",
            className: "vex-theme-default",
            callback: function (value) {
                if (value) {
                    TryRdPProgresso.registrarRespostaVista(ex);
                    atualizarBarra();
                    abrirResposta(url);
                }
            }
        });
    };

    window.resetar = function () {
        vex.dialog.confirm({
            message: "Deseja resetar seus pontos e voltar ao início?",
            className: "vex-theme-default",
            callback: function (value) {
                if (!value) {
                    return;
                }
                TryRdPProgresso.resetar();
                window.onbeforeunload = null;
                atualizarBarra();
                window.location.href = caminho("apres.html");
            }
        });
    };

    window.restaurar = function () {
        vex.dialog.confirm({
            message: "Deseja restaurar os pontos de questões em que foram vistas as respostas?",
            className: "vex-theme-default",
            callback: function (value) {
                if (!value) {
                    return;
                }
                TryRdPProgresso.restaurar();
                var cap = TryRdPProgresso.capituloAtual();
                var destino = "apres.html";
                if (cap === 1) destino = "cap1/introducaoasredesdepetri.html";
                if (cap === 2) destino = "cap2/modelbasica.html";
                if (cap === 3) destino = "cap3/modelav.html";
                window.open(caminho(destino), "_self");
            }
        });
    };

    window.acerto = function (url, ex, pontos) {
        var mensagem = TryRdPProgresso.conceder(ex, pontos);
        atualizarBarra();
        vex.dialog.alert({
            message: mensagem,
            className: "vex-theme-default"
        });
        setTimeout(function () { window.open(url, "_self"); }, 3500);
    };

    if (!TryRdPProgresso.disponivel()) {
        window.alert("Browser desatualizado. Browser não suporta a aplicação!");
        return;
    }
    TryRdPProgresso.init();
    var acesso = TryRdPProgresso.avaliarAcesso();
    if (acesso.redirect) {
        window.TRYRDP_REDIRECIONANDO = true;
        window.location.replace(caminho(acesso.redirect));
        return;
    }
    montarMoldura(acesso);

    document.addEventListener("click", function (event) {
        var node = event.target;
        if (node && node.nodeType === 3) {
            node = node.parentElement;
        }
        var alvo = node && node.closest ? node.closest("a[href]") : null;
        if (!alvo) {
            return;
        }
        var href = alvo.getAttribute("href");
        if (!href || href === "#" || href.indexOf("javascript:") === 0 || alvo.target === "_blank") {
            return;
        }
        window.onbeforeunload = null;
    }, true);
})();
