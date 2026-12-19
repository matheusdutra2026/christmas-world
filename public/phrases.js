const phrases = {
  Família: [
    "O melhor lugar da casa é a mesa quando estamos todos juntos. Que a gente continue fazendo caber mais uma cadeira.",
    "Hoje eu queria guardar numa caixa o barulho da nossa cozinha cheia. É o meu som favorito de Natal.",
    "Daqui a muitos anos, quero lembrar das nossas histórias repetidas e das risadas que sempre vêm na mesma parte.",
  ],
  Amigos: [
    "Se eu pudesse embrulhar uma coisa para você, seria uma tarde inteira para colocar a conversa em dia.",
    "Minha parte favorita deste ano foi ter você por perto. Que venham mais encontros sem hora para acabar.",
    "Obrigado por transformar dias comuns em histórias que ainda me fazem rir. Feliz Natal!",
  ],
  Divertido: [
    "Que o seu Natal tenha sobremesa em dobro e nenhuma reunião que poderia ter sido uma mensagem.",
    "Fiz uma lista de presentes, mas o gato deitou em cima. Por enquanto, aceite este abraço.",
    "Meu presente é lavar a louça. Esta mensagem perde a validade assim que servirem o pavê.",
  ],
  Clássico: [
    "Que a luz do Natal traga paz ao seu lar e esperança para cada dia do novo ano.",
    "Com carinho, desejo a você um Natal tranquilo, cheio de saúde e bons encontros.",
    "Que a alegria desta noite acompanhe seus passos por todo o ano que começa.",
  ],
};
export function writing(message) {
  const tools = document.createElement("div");
  tools.id = "writing";
  tools.innerHTML = `<label>Estilo da frase<select id="styleChoice">${Object.keys(
    phrases,
  )
    .map((k) => "<option>" + k + "</option>")
    .join(
      "",
    )}</select></label><div class="row"><button id="generate">Gerar frase</button><button id="own">Escrever minha própria</button></div>`;
  message.parentElement.before(tools);
  const generate = tools.querySelector("#generate");
  const greeting = "Que seu Natal seja cheio de paz e alegria.";
  let last = message.value === greeting ? greeting : "";
  generate.onclick = () => {
    const list = phrases[tools.querySelector("select").value];
    const next = list[(list.indexOf(last) + 1) % list.length];
    if (
      message.value.trim() &&
      message.value !== last &&
      !confirm("Substituir sua mensagem pela sugestão?")
    )
      return;
    message.value = last = next;
    message.dispatchEvent(new Event("input"));
    generate.textContent = "Gerar outra frase";
  };
  tools.querySelector("#own").onclick = () => {
    if (
      message.value.trim() &&
      !confirm("Limpar a mensagem atual para começar outra?")
    ) {
      message.focus();
      return;
    }
    last = message.value = "";
    message.dispatchEvent(new Event("input"));
    message.focus();
  };
}
