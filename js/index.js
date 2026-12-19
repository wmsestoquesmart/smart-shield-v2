// parte do destaque
aoCarregar(() => {
  const grid = document.querySelector(".featured-grid");
  if (!grid) return;
  const destaques = produtos.filter((produto) => produto.destaque);

  // a parte para os produtos aparecerem no destaque
  // cada destaque é um link de verdade (funciona com teclado e "abrir em nova aba")
  grid.innerHTML = destaques
    .map(
      (produto) => `
        <a class="featured-card" href="./individual.html?id=${encodeURIComponent(produto.id)}">
            <span class="badge ${esc(produto.badgeClass)}">${esc(produto.badge)}</span>
            <img src="${esc(produto.imagem)}" alt="" loading="lazy">
            <h3>${esc(produto.nome)}</h3>
            <div class="description-wrapper">
                <p>${esc(produto.descricao)}</p>
            </div>
            <span class="featured-link">Ver produto <span aria-hidden="true">→</span></span>
        </a>
    `,
    )
    .join("");
});

// parte da distribuição das categorias
const distribuicao = document.querySelector("#distribuicao");
if (distribuicao) {
  distribuicao.addEventListener("click", () => {
    window.open("./parceiros.html");
  });
}

document.querySelectorAll(".categoria-card").forEach((card) => {
  card.addEventListener("click", () => {
    const filtro = card.dataset.filter;
    window.location.href = `./catalogo.html?categoria=${filtro}`;
  });
});
