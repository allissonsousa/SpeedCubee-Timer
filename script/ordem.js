//Esse código gera uma sequencia aleatoria de 16 movimentos. Cada letra pode vir com o número 2 (giro duplo)
//ou com uma aspas simples (movimento antiorario).
//Uma letra nunca repete em sequencia, e movimentos do mesmo eixo (ex: R L R) tambem não,
//pois o terceiro poderia anular o primeiro.

const TOTAL_MOVIMENTOS = 16;
const EIXOS = { R: "x", L: "x", U: "y", D: "y", F: "z", B: "z" };
const MODIFICADORES = ["", "'", "2"];

function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function gerarSequencia() {
  const letras = [];
  while (letras.length < TOTAL_MOVIMENTOS) {
    const letra = sortear(Object.keys(EIXOS));
    const ultima = letras[letras.length - 1];
    const penultima = letras[letras.length - 2];
    const tresNoMesmoEixo =
      EIXOS[letra] === EIXOS[ultima] && EIXOS[letra] === EIXOS[penultima];
    if (letra !== ultima && !tresNoMesmoEixo) letras.push(letra);
  }
  return letras.map((letra) => letra + sortear(MODIFICADORES));
}

function ordem() {
  document.getElementById("random").textContent = gerarSequencia().join(" ");
}
