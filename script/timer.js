// Todos os tempos são guardados em milissegundos; só viram texto na hora de exibir.
const tempos = [];
let cronometro = null; // id do setInterval enquanto o tempo está rodando
let tempoInicial = 0;
let recordeAtual = null;

//---- Formatação

// Separa os centésimos porque eles aparecem menores na tela
function partesDoTempo(ms) {
  const minutos = Math.floor(ms / 60000);
  const segundos = Math.floor((ms % 60000) / 1000);
  const centesimos = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  const inteiro =
    minutos > 0
      ? `${minutos}:${String(segundos).padStart(2, "0")}.`
      : `${segundos}.`;
  return { inteiro, centesimos };
}

function formatarTempo(ms) {
  const { inteiro, centesimos } = partesDoTempo(ms);
  return `${inteiro}${centesimos}${ms < 60000 ? " s" : ""}`;
}

function mostrarTempo(ms) {
  const { inteiro, centesimos } = partesDoTempo(ms);
  document.getElementById("tempo").textContent = inteiro;
  document.getElementById("milisec").textContent = centesimos;
}

//---- Cronometro

function iniciar() {
  if (cronometro) return;
  tempoInicial = performance.now();
  cronometro = setInterval(
    () => mostrarTempo(performance.now() - tempoInicial),
    10
  );
  mostrarTempo(0);
  // esconde a ordem de embaralhamento e a dica enquanto o tempo roda
  document.getElementById("random").textContent = "";
  document.getElementById("dica").classList.add("escondido");
}

function parar() {
  if (!cronometro) return;
  // arredonda para centésimos, igual ao que aparece na tela
  const tempoFinal = Math.floor((performance.now() - tempoInicial) / 10) * 10;
  clearInterval(cronometro);
  cronometro = null;

  mostrarTempo(tempoFinal);
  document.getElementById("dica").classList.remove("escondido");
  registrarTempo(tempoFinal);
  ordem();
}

//---- Salvamento no navegador (localStorage)
// Só a lista de tempos é salva; média e recordes são recalculados a partir dela.

const CHAVE_TEMPOS = "speedcubee-tempos";

function salvarTempos() {
  try {
    localStorage.setItem(CHAVE_TEMPOS, JSON.stringify(tempos));
  } catch {
    avisar("Não foi possível salvar seu tempo neste navegador.");
  }
}

function carregarTempos() {
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE_TEMPOS));
    if (!Array.isArray(salvos)) return;
    salvos.filter((ms) => Number.isFinite(ms) && ms >= 0).forEach(adicionarTempo);
  } catch {
    // sem acesso ao localStorage ou dado corrompido: começa com a lista vazia
  }
}

//---- Tempos, média e recordes

// Registra uma solve nova: atualiza a tela, avisa se for recorde e salva
function registrarTempo(ms) {
  const primeiro = tempos.length === 0;
  const bateuRecorde = adicionarTempo(ms);
  if (primeiro) {
    avisar("Parabéns por iniciar seu treino, continue com essa determinação!");
  } else if (bateuRecorde) {
    avisar(sortear(MENSAGENS_RECORDE));
  }
  salvarTempos();
}

// Coloca o tempo na lista, na média e nos recordes. Retorna true se for recorde
function adicionarTempo(ms) {
  tempos.push(ms);

  document.getElementById("tempos").prepend(criarItemTempo(ms)); // mais recente primeiro
  document.getElementById("limpar").hidden = false;

  const media = tempos.reduce((soma, tempo) => soma + tempo, 0) / tempos.length;
  document.getElementById("media").textContent = formatarTempo(media);

  return verificarRecorde(ms);
}

function verificarRecorde(ms) {
  if (recordeAtual !== null && ms >= recordeAtual) return false;

  if (recordeAtual !== null) {
    document.getElementById("recordeantigo").textContent =
      formatarTempo(recordeAtual);
  }
  recordeAtual = ms;
  document.getElementById("recordeatual").textContent = formatarTempo(ms);
  return true;
}

//---- Apagar tempos

// Pede um segundo clique antes de apagar, para não perder um tempo sem querer
function confirmarNoSegundoClique(botao, textoConfirmar, acao) {
  const textoOriginal = botao.textContent;
  let temporizador = null;

  function cancelar() {
    clearTimeout(temporizador);
    botao.textContent = textoOriginal;
    botao.classList.remove("confirmando");
  }

  botao.addEventListener("click", () => {
    if (botao.classList.contains("confirmando")) {
      cancelar();
      acao();
      return;
    }
    botao.textContent = textoConfirmar;
    botao.classList.add("confirmando");
    temporizador = setTimeout(cancelar, 3000);
  });
}

function criarItemTempo(ms) {
  const item = document.createElement("div");
  item.classList.add("dados");

  const texto = document.createElement("span");
  texto.textContent = formatarTempo(ms);

  const botao = document.createElement("button");
  botao.type = "button";
  botao.classList.add("apagar");
  botao.textContent = "×";
  botao.title = `Apagar ${formatarTempo(ms)}`;
  confirmarNoSegundoClique(botao, "Apagar?", () => apagarTempo(item));

  item.append(texto, botao);
  return item;
}

function apagarTempo(item) {
  // a tela mostra do mais recente para o mais antigo, o contrário do array
  const posicao = [...item.parentElement.children].indexOf(item);
  tempos.splice(tempos.length - 1 - posicao, 1);
  recalcularTudo();
  salvarTempos();
}

function limparTempos() {
  tempos.length = 0;
  recalcularTudo();
  salvarTempos();
}

// Refaz lista, média e recordes, já que o tempo apagado podia ser o recorde
function recalcularTudo() {
  const restantes = tempos.splice(0);
  recordeAtual = null;
  document.getElementById("tempos").replaceChildren();
  document.getElementById("limpar").hidden = true;
  ["media", "recordeatual", "recordeantigo"].forEach((id) => {
    document.getElementById(id).textContent = "--";
  });
  restantes.forEach(adicionarTempo);
}

//---- Avisos

const MENSAGENS_RECORDE = [
  "Parabéns, você bateu seu recorde antigo, continue assim 😉🤙",
  "Você atingiu um novo recorde, parabéns velocista 😁🤝",
  "Parece que as coisas estão ficando quentes por aqui 🥵, parabéns pelo seu novo recorde! 😉",
  "Isso que eu chamo de mãos mágicas, você atingiu um novo melhor tempo 😉🤙",
  "Seu esforço está sendo compensado, você atingiu um novo marco e diminuiu seu recorde!! 😎",
];

let temporizadorAviso = null;

// Mostra a mensagem na própria página, sem travar o cronometro como o alert fazia
function avisar(mensagem) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = mensagem;
  aviso.classList.add("visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visivel"), 4000);
}

//---- Controles
// O tempo para no instante em que a tecla/tela é pressionada e só inicia ao soltar.

let ignorarSoltar = false; // o soltar que vem logo depois de parar não pode reiniciar
let ignorarClique = false;

document.addEventListener("keydown", (event) => {
  if (event.key !== " ") return;
  if (cronometro) {
    event.preventDefault();
    ignorarSoltar = true;
    parar();
  } else if (!event.target.closest("button, a")) {
    event.preventDefault(); // evita a rolagem da página
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key !== " ") return;
  if (ignorarSoltar) {
    event.preventDefault();
    ignorarSoltar = false;
    return;
  }
  // com um botão em foco, o espaço aciona o botão e não o cronometro
  if (artigoAberto() || menuAberto() || event.target.closest("button, a")) return;
  iniciar();
});

const areaCronometro = document.getElementById("cronometro");

areaCronometro.addEventListener("pointerdown", () => {
  ignorarClique = cronometro !== null;
  parar();
});

areaCronometro.addEventListener("click", () => {
  if (ignorarClique) {
    ignorarClique = false;
  } else if (menuAberto()) {
    alternaMenu(false); // tocar fora do menu só fecha ele
  } else {
    iniciar();
  }
});

confirmarNoSegundoClique(
  document.getElementById("limpar"),
  "Apagar todos os tempos?",
  limparTempos
);

carregarTempos();
mostrarTempo(0);
ordem();
