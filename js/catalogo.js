document.addEventListener("DOMContentLoaded", () => {
  // parte que cria os cards
  const grid = document.querySelector(".products-grid");
  if (!grid) return;
  grid.innerHTML = produtos.map(criarCardProduto).join("");

  const breadcrumb = document.querySelector("#breadcrumb");
  if (breadcrumb) {
    breadcrumb.innerHTML = `
        <a href="./index.html">Início</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Catálogo</span>
    `;
  }

  const cards = [...grid.querySelectorAll(".product-card")];
  const botoes = [...document.querySelectorAll(".filtros .category")];
  const busca = document.querySelector("#search-products");
  const resultado = document.querySelector("#resultado");
  const semResultado = document.querySelector("#sem-resultado");
  const limpar = document.querySelector("#limpar-filtros");

  const NOMES = {
    peliculas: "Películas",
    maquinas: "Máquinas",
    acessorios: "Acessórios",
  };

  // tira acento e deixa minúsculo: "pelicula" acha "Película"
  const normalizar = (texto) =>
    (texto || "")
      .toString()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();

  // texto pesquisável de cada produto (nome, descrição e selo)
  const textoDoProduto = new Map(
    produtos.map((p) => [
      String(p.id),
      normalizar(`${p.nome} ${p.descricao} ${p.badge}`),
    ]),
  );

  // quantidade de produtos em cada botão
  const contagem = { all: produtos.length };
  produtos.forEach((p) => {
    contagem[p.categoria] = (contagem[p.categoria] || 0) + 1;
  });
  document.querySelectorAll("[data-count]").forEach((el) => {
    el.textContent = contagem[el.dataset.count] || 0;
  });

  // estado inicial vem da URL (?categoria=peliculas&busca=...)
  const params = new URLSearchParams(window.location.search);
  const estado = {
    categoria: params.get("categoria") || "all",
    termo: params.get("busca") || "",
  };
  if (!(estado.categoria in contagem)) estado.categoria = "all";
  if (busca) busca.value = estado.termo;

  function atualizarUrl() {
    const url = new URL(window.location.href);
    if (estado.categoria === "all") url.searchParams.delete("categoria");
    else url.searchParams.set("categoria", estado.categoria);
    if (estado.termo) url.searchParams.set("busca", estado.termo);
    else url.searchParams.delete("busca");
    history.replaceState(null, "", url);
  }

  // categoria e pesquisa agora funcionam juntas
  function filtrar() {
    const termo = normalizar(estado.termo);
    let visiveis = 0;

    cards.forEach((card) => {
      const naCategoria =
        estado.categoria === "all" || card.dataset.category === estado.categoria;
      const naBusca =
        !termo || (textoDoProduto.get(card.dataset.id) || "").includes(termo);
      const mostrar = naCategoria && naBusca;
      card.style.display = mostrar ? "" : "none";
      if (mostrar) visiveis++;
    });

    botoes.forEach((btn) => {
      const ativo = btn.dataset.filter === estado.categoria;
      btn.classList.toggle("active", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    let texto = `${visiveis} ${visiveis === 1 ? "produto" : "produtos"}`;
    if (estado.categoria !== "all") texto += ` em ${NOMES[estado.categoria]}`;
    if (estado.termo) texto += ` para "${estado.termo}"`;
    if (resultado) resultado.textContent = texto;

    if (semResultado) semResultado.hidden = visiveis > 0;
    atualizarUrl();
  }

  botoes.forEach((btn) =>
    btn.addEventListener("click", () => {
      estado.categoria = btn.dataset.filter;
      filtrar();
    }),
  );

  if (busca) {
    busca.addEventListener("input", () => {
      estado.termo = busca.value;
      filtrar();
    });
  }

  if (limpar) {
    limpar.addEventListener("click", () => {
      estado.categoria = "all";
      estado.termo = "";
      if (busca) {
        busca.value = "";
        busca.focus();
      }
      filtrar();
    });
  }

  // card inteiro clicável (o botão "Ver Produto" continua acessível pelo teclado)
  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      window.location.href = `./individual.html?id=${card.dataset.id}`;
    });
  });

  filtrar();

  // vindo do menu com uma categoria, desce direto até os produtos
  if (params.get("categoria")) {
    document.querySelector("#produtos").scrollIntoView({ block: "start" });
  }
});
