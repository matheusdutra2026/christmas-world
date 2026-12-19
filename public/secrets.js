import { names } from "./data.js";
import { swatch } from "./tree.js";

export const tales = [
  "O primeiro floco da estação caiu na luva de Joana, que entregava a correspondência. Ela o guardou entre duas cartas e, pela primeira vez, a neve chegou ao outro lado do mar.",
  "Quando a lua sumiu numa noite sem estrelas, o barqueiro acendeu esta meia-lua na proa. Toda a vila encontrou o caminho de casa.",
  "O vidraceiro recolheu um pedacinho de gelo da ponte. Agora o cristal guarda o azul do rio mesmo em pleno verão.",
  "Uma estrela ficou presa na chaminé da padaria. Desde então, o primeiro pão de dezembro sai do forno com uma pontinha dourada.",
  "No vaso vazio da estação nasceu uma flor de inverno. Cada pétala guarda o nome de alguém que voltou para casa.",
  "O menor sino da torre não alcançava a praça. Pendurado no pinheiro, toca toda vez que chega uma carta.",
  "O ourives lapidou uma gota de luar e ofereceu o diamante à vila. À noite, ele aponta para o norte.",
  "A menina do farol desenhou um sol para o dia mais curto do ano. O desenho aqueceu tanto a janela que a neve derreteu.",
  "O cometa prometeu voltar em cem anos. Enquanto isso, deixou uma faísca para cada Natal.",
  "Era a última fita da loja. A costureira fez um laço tão bonito que ninguém quis desatá-lo.",
  "Este ramo veio do primeiro pinheiro da praça. Sob a neve, ainda tem cheiro de floresta.",
  "Uma gota congelou no bico do regador. A jardineira pendurou a pequena lente para ver a vila de cabeça para baixo.",
  "No lago, um floco tomou emprestada a cor da água. O azul nunca mais saiu.",
  "O relojoeiro escondeu uma lanterna no último comando da oficina. Ela ilumina o caminho de quem ainda está chegando.",
];
export const bonus = 18;
export const tale = (id) => tales[id - 5];

export function collection(ids, studio) {
  const root = document.getElementById("relics");
  for (let id = 5; id <= bonus; id++) {
    const known = ids.includes(id);
    const item = document.createElement("details");
    const line = document.createElement("summary");
    if (known) line.append(swatch(id));
    line.append(
      known
        ? names[id]
        : id === bonus
          ? "O segredo do relojoeiro"
          : "Porta " + (1 + 3 * (id - 10)),
    );
    if (!known && id < 10) continue;
    item.append(line);
    const p = document.createElement("p");
    p.textContent = known
      ? tale(id)
      : id === bonus
        ? "Na praça, siga o sinal >_ e peça ajuda."
        : "Procure este enfeite no calendário em " +
          (1 + 3 * (id - 10)) +
          " de dezembro.";
    item.append(p);
    if (known) {
      const button = document.createElement("button");
      button.textContent = "Usar na árvore";
      button.onclick = () => studio(id);
      item.append(button);
    }
    root.append(item);
  }
}
const art = {
  ajuda:
    "Oficina de brinquedos · setor 24\n\narvore  desenha o pinheiro\nneve    abre a janela\ntreno   chama o trenó\n\nO trenó traz uma palavra secreta.",
  arvore: [
    "       *",
    "      /o\\",
    "     /_+_\\",
    "    /o * o\\",
    "   /__+____\\",
    "  /o * o * o\\",
    " /___________\\",
    "      | |",
  ].join("\n"),
  neve: "  .    *     .    *\n     \\ | /      .\n  * -- + --  *\n     / | \\     .\n  .       *      *",
  treno:
    "  *         .      *\n   __[]__     /|/|\n  |_____/----( oo )\n _/____/_)    / /\n\nNa etiqueta há uma palavra…\nLANTERNA",
  lanterna:
    "     ___\n    /___\\\n    | * |\n    |___|\n\nLanterna do relojoeiro\nEnfeite guardado no álbum.",
};
export function secret(s, save, show, studio, fx) {
  show(
    "Oficina Secreta",
    `<form id="console"><small>Terminal do relojoeiro</small><pre id="screen" role="status"></pre><label>Comando<input id="cmd" maxlength="32" autocomplete="off" placeholder="ajuda" autocapitalize="none"></label><button>Executar</button></form><div class="row" id="shortcuts"></div><button id="equip" hidden>Usar na árvore</button>`,
  );
  const $ = (id) => document.getElementById(id);
  function run(raw) {
    const cmd = raw
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    $("screen").textContent = Object.hasOwn(art, cmd)
      ? art[cmd]
      : "Comando desconhecido. Digite ajuda.";
    if (cmd === "lanterna" && !s.lantern) {
      s.lantern = true;
      save();
      fx();
    }
    $("equip").hidden = !s.lantern;
    $("cmd").value = "";
  }
  $("console").onsubmit = (e) => {
    e.preventDefault();
    run($("cmd").value);
  };
  $("equip").onclick = () => studio(bonus);
  for (const key of ["ajuda", "arvore", "neve", "treno"]) {
    const b = document.createElement("button");
    b.textContent = key;
    b.onclick = () => run(key);
    $("shortcuts").append(b);
  }
  run("ajuda");
}
