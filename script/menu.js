// Controla o menu e os artigos (tempos, média e recordes).
// O menu nunca fica aberto junto com um artigo, e só um artigo aparece por vez.

function menuAberto() {
  return document.getElementById("menuItens").classList.contains("menuaparece");
}

function artigoAberto() {
  return document.querySelector(".artigoaparece") !== null;
}

// Muda a classe do submenu, trazendo a animação de aparecer ou de sumir
function alternaMenu(abrir) {
  const submenu = document.getElementById("menuItens");
  const botao = document.getElementById("menu");
  submenu.classList.toggle("menuaparece", abrir);
  submenu.classList.toggle("menusome", !abrir);
  botao.setAttribute("aria-expanded", String(abrir));
  // tira o foco do botão, senão o espaço reabriria o menu em vez de iniciar o tempo
  if (!abrir) document.activeElement.blur();
}

function abreFecha() {
  alternaMenu(!menuAberto());
}

function abreArtigo(id) {
  fechaArtigo();
  alternaMenu(false);
  const artigo = document.getElementById(id);
  artigo.classList.add("artigoaparece");
  artigo.classList.remove("artigosome");
  document.getElementById("cronometro").classList.add("escondido");
}

// Fecha o artigo que está aberto e mostra o cronometro novamente
function fechaArtigo() {
  document.querySelectorAll(".artigoaparece").forEach((artigo) => {
    artigo.classList.add("artigosome");
    artigo.classList.remove("artigoaparece");
  });
  document.getElementById("cronometro").classList.remove("escondido");
  document.activeElement.blur();
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (menuAberto()) alternaMenu(false);
  else if (artigoAberto()) fechaArtigo();
});
