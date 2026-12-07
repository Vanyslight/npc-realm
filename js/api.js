const API_URL = "http://localhost:3001";

async function gerarAvatarDiceBear(nomeSeed, estilo = "adventurer") {
  const url = `https://api.dicebear.com/9.x/${estilo}/svg?seed=${encodeURIComponent(nomeSeed)}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Erro na DiceBear API");
    return response.url;
  } catch (erro) {
    console.error("Falha ao consultar DiceBear:", erro);
    return "/img/image.png";
  }
}
async function handleFormSubmit(e, tipo) {
  e.preventDefault();

  if (tipo === "Obra") {
    const regexData = /^\d{2}\/\d{2}\/\d{4}$/;
    const anoValor = document.getElementById("obraAno").value.trim();

    if (!regexData.test(anoValor)) {
      alert("Data inválida! Use o formato DD/MM/AAAA (ex: 13/11/2001).");
      document.getElementById("obraAno").focus();
      return;
    }

    const generosMarcados = Array.from(
      document.querySelectorAll('input[name="obraGeneros"]:checked'),
    ).map((cb) => cb.value);

    if (generosMarcados.length === 0) {
      alert("Selecione pelo menos um gênero para a obra!");
      return;
    }

    const titulo = document.getElementById("obraTitulo").value.trim();
    let capa = document.getElementById("obraCapa").value.trim();
    if (!capa) {
      capa = await gerarAvatarDiceBear(titulo, "shapes");
    }

    const novaObra = {
      titulo,
      ano: anoValor,
      generos: generosMarcados,
      capa,
      descricao: document.getElementById("obraDescricao").value.trim(),
    };

    try {
      const res = await fetch(`${API_URL}/obras`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novaObra),
      });
      if (!res.ok) throw new Error("Erro no POST");
      alert("Obra forjada com sucesso! Redirecionando para o tomo...");
      window.location.href = "forja.html";
    } catch (erro) {
      alert(
        "Erro ao salvar: verifique se o JSON Server está rodando na porta 3001.",
      );
    }
  } else {
    const nome = document.getElementById("charNome").value.trim();
    let retrato = document.getElementById("charRetrato").value.trim();
    if (!retrato) {
      retrato = await gerarAvatarDiceBear(nome, "adventurer");
    }

    const novoPersonagem = {
      nome,
      obra: document.getElementById("charObra").value.trim(),
      classe: document.getElementById("charClasse").value.trim(),
      retrato,
      historia: document.getElementById("charHistoria").value.trim(),
    };

    try {
      const res = await fetch(`${API_URL}/personagens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoPersonagem),
      });
      if (!res.ok) throw new Error("Erro no POST");
      alert("Personagem forjado com sucesso! Redirecionando...");
      window.location.href = "forja.html";
    } catch (erro) {
      alert(
        "Erro ao salvar: verifique se o JSON Server está rodando na porta 3001.",
      );
    }
  }
}

// ID 23: Carrega os dados do JSON Server na tela forja.html
async function carregarDadosForja() {
  const tituloHero = document.getElementById("obraTituloHero");
  const grid = document.getElementById("gridPersonagens");

  // Só executa se estiver na página forja.html
  if (!tituloHero && !grid) return;

  try {
    const [resObras, resChars] = await Promise.all([
      fetch(`${API_URL}/obras`),
      fetch(`${API_URL}/personagens`),
    ]);

    const obras = await resObras.json();
    const personagens = await resChars.json();

    if (obras.length > 0 && tituloHero) {
      const ultimaObra = obras[obras.length - 1];
      document.title = `${ultimaObra.titulo} - NPCRealm`;
      tituloHero.textContent = ultimaObra.titulo;
      document.getElementById("obraDescricaoHero").textContent =
        ultimaObra.descricao || "Uma nova crônica forjada nos tomos eternos.";

      const imgCapa = document.getElementById("obraCapaHero");
      imgCapa.src = ultimaObra.capa;
      imgCapa.classList.remove("d-none");

      const meta = document.getElementById("obraMetaHero");
      meta.textContent = `${ultimaObra.ano} • ${(ultimaObra.generos || []).join(", ")}`;
      meta.classList.remove("d-none");
    }

    if (grid) {
      personagens.forEach((char) => {
        const bioEscapada = (
          char.historia || "Sem história registrada."
        ).replace(/'/g, "\\'");
        const nomeEscapado = char.nome.replace(/'/g, "\\'");
        const classeEscapada = (char.classe || "Aventureiro").replace(
          /'/g,
          "\\'",
        );

        grid.innerHTML += `
          <div class="col">
            <div
              class="card bg-card-realm border text-light h-100 char-card"
              data-bs-target="#characterModal"
              data-bs-toggle="modal"
              onclick="setModalData(
                '${nomeEscapado}',
                'Forjado na Forja (${char.obra || "Sem Obra"})',
                '${classeEscapada}',
                '100 / 100',
                'Equipamento Inicial da Forja',
                'Força: 14 | Des: 14 | Const: 14',
                '${bioEscapada}',
                '${char.retrato}'
              )"
            >
              <img
                alt="${char.nome}"
                class="card-img-top"
                src="${char.retrato}"
                style="height: 260px; object-fit: cover; background: #1a1410;"
              />
              <div class="card-body d-flex justify-content-between align-items-end">
                <div>
                  <span class="badge bg-dark border border-secondary text-gold mb-1">
                    ${char.classe || "Aventureiro"}
                  </span>
                  <h4 class="card-title font-serif fw-bold m-0 text-light">
                    ${char.nome}
                  </h4>
                </div>
                <div class="text-end">
                  <small class="text-uppercase text-muted-realm d-block">HP</small>
                  <span class="badge bg-danger fs-6">100/100</span>
                </div>
              </div>
            </div>
          </div>`;
      });
    }
  } catch (erro) {
    console.warn("JSON Server offline na porta 3001:", erro);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.jQuery && $("#obraAno").length) {
    $("#obraAno").mask("00/00/0000");
  }
  carregarDadosForja();
});
