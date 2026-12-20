/* ==========================================================================
   Paróquia São José — Avaré/SP
   JavaScript do site (menu mobile, animações, galeria, filtro de avisos)
   ========================================================================== */

(function () {
  "use strict";

  /* --- Galeria da Comunidade: montagem automática ------------------------ */
  function gerarLegendaAutomatica(caminho) {
    var nomeArquivo = caminho.split("/").pop().replace(/\.[a-zA-Z0-9]+$/, "");
    var texto = nomeArquivo.replace(/[-_]+/g, " ").trim();
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function montarGaleriaComunidade() {
    var container = document.querySelector("[data-galeria-comunidade]");
    if (!container) return;

    var vazio = document.querySelector("[data-galeria-comunidade-vazio]");
    var lista = Array.isArray(window.GALERIA_COMUNIDADE) ? window.GALERIA_COMUNIDADE : [];

    if (!lista.length) {
      if (vazio) vazio.hidden = false;
      return;
    }

    var fragmento = document.createDocumentFragment();

    lista.forEach(function (item, indice) {
      var src = typeof item === "string" ? item : item && item.src;
      if (!src) return;

      var legenda =
        (item && typeof item === "object" && item.legenda) || gerarLegendaAutomatica(src);

      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "galeria-mosaico__item revelar";
      botao.setAttribute("data-galeria-item", "");
      botao.setAttribute("data-legenda", legenda);
      botao.setAttribute("aria-label", "Ampliar imagem: " + legenda);
      botao.style.transitionDelay = (indice % 4) * 90 + "ms";

      var img = document.createElement("img");
      img.src = "../assets/imagens/galeria/" + src;
      img.alt = legenda;
      img.loading = "lazy";
      img.decoding = "async";
      if (item && typeof item === "object" && item.largura) img.width = item.largura;
      if (item && typeof item === "object" && item.altura) img.height = item.altura;

      var span = document.createElement("span");
      span.className = "galeria-mosaico__legenda";
      span.textContent = legenda;

      botao.appendChild(img);
      botao.appendChild(span);
      fragmento.appendChild(botao);
    });

    container.appendChild(fragmento);
  }

  /* --- Menu mobile ------------------------------------------------------ */
  function iniciarMenu() {
    var botao = document.querySelector("[data-menu-botao]");
    var menu = document.querySelector("[data-menu]");
    if (!botao || !menu) return;

    function alternar(abrir) {
      var aberto = typeof abrir === "boolean" ? abrir : menu.dataset.aberto !== "true";
      menu.dataset.aberto = String(aberto);
      botao.setAttribute("aria-expanded", String(aberto));
    }

    botao.addEventListener("click", function () {
      alternar();
    });

    menu.addEventListener("click", function (evento) {
      if (evento.target.closest("a")) alternar(false);
    });

    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && menu.dataset.aberto === "true") {
        alternar(false);
        botao.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) alternar(false);
    });
  }

  /* --- Animações de entrada -------------------------------------------- */
  function iniciarAnimacoes() {
    var alvos = document.querySelectorAll(".revelar");
    if (!alvos.length) return;

    var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzir || !("IntersectionObserver" in window)) {
      alvos.forEach(function (alvo) {
        alvo.classList.add("visivel");
      });
      return;
    }

    var observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    alvos.forEach(function (alvo, indice) {
      alvo.style.transitionDelay = (indice % 4) * 90 + "ms";
      observador.observe(alvo);
    });
  }

  /* --- Galeria com modal ----------------------------------------------- */
  function iniciarGaleria() {
    var itens = document.querySelectorAll("[data-galeria-item]");
    var modal = document.querySelector("[data-modal]");
    if (!itens.length || !modal) return;

    var imagem = modal.querySelector("[data-modal-imagem]");
    var legenda = modal.querySelector("[data-modal-legenda]");
    var fechar = modal.querySelector("[data-modal-fechar]");
    var ultimoFoco = null;

    function abrir(botao) {
      var img = botao.querySelector("img");
      if (!img) return;
      ultimoFoco = botao;
      imagem.src = img.getAttribute("src");
      imagem.alt = img.getAttribute("alt") || "";
      legenda.textContent = botao.dataset.legenda || img.getAttribute("alt") || "";
      modal.dataset.aberto = "true";
      document.body.style.overflow = "hidden";
      fechar.focus();
    }

    function fecharModal() {
      modal.dataset.aberto = "false";
      document.body.style.overflow = "";
      if (ultimoFoco) ultimoFoco.focus();
    }

    itens.forEach(function (item) {
      item.addEventListener("click", function () {
        abrir(item);
      });
    });

    fechar.addEventListener("click", fecharModal);

    modal.addEventListener("click", function (evento) {
      if (evento.target === modal) fecharModal();
    });

    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && modal.dataset.aberto === "true") fecharModal();
    });
  }

  /* --- Filtro de avisos ------------------------------------------------ */
  function iniciarFiltroAvisos() {
    var filtros = document.querySelectorAll("[data-filtro]");
    var avisos = document.querySelectorAll("[data-categoria]");
    var vazio = document.querySelector("[data-avisos-vazio]");
    if (!filtros.length || !avisos.length) return;

    filtros.forEach(function (filtro) {
      filtro.addEventListener("click", function () {
        var valor = filtro.dataset.filtro;
        var visiveis = 0;

        filtros.forEach(function (outro) {
          outro.setAttribute("aria-pressed", String(outro === filtro));
        });

        avisos.forEach(function (aviso) {
          var mostrar = valor === "todos" || aviso.dataset.categoria === valor;
          aviso.hidden = !mostrar;
          if (mostrar) visiveis++;
        });

        if (vazio) vazio.hidden = visiveis > 0;
      });
    });
  }

  /* --- Inicialização --------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    iniciarMenu();
    montarGaleriaComunidade();
    iniciarAnimacoes();
    iniciarGaleria();
    iniciarFiltroAvisos();
  });
})();
