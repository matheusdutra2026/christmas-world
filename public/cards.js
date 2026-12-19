import { writing } from "./phrases.js";
import { paint } from "./tree.js";
import { images, themes, postcards } from "./data.js";
const $ = (id) => document.getElementById(id);
export function download(cv, name) {
  if (window.ChristmasAndroid) {
    window.ChristmasAndroid.exportPng(name, cv.toDataURL(), false);
    return;
  }
  const a = document.createElement("a");
  a.href = cv.toDataURL();
  a.download = name + ".png";
  a.click();
}
export function cardEditor(s, save, show, notice, studio) {
  return function cards() {
    show(
      "Casa dos cartões",
      `<div class="split"><div class="preview"><small>Prévia do cartão</small><canvas id="card" width="1080" height="1350" aria-label="Prévia do cartão"></canvas></div><div><div class="row" id="models"></div>
 <label>Destinatário<input maxlength="60" id="name" placeholder="Nome"></label><label>Mensagem<textarea id="message" maxlength="500" rows="4"></textarea></label><button id="seeCard">Ver prévia</button><button class="primary block" id="png">Baixar PNG</button><button id="share" hidden>Compartilhar</button> <button data-go="studio">Editar árvore</button></div></div>`,
      true,
    );
    const cv = $("card"),
      c = cv.getContext("2d"),
      tree = document.createElement("canvas");
    tree.width = 1080;
    tree.height = 1200;
    paint(tree, s.tree);
    let version = 0;
    let bitmap;
    const models = ["Minha árvore", ...themes, ...postcards],
      available = [
        0,
        1,
        2,
        3,
        ...new Set(
          Object.values(s.days)
            .filter((d) => d.kind === "card")
            .map((d) => d.value + 4),
        ),
      ];
    for (const i of available) {
      const b = document.createElement("button");
      b.value = i;
      b.textContent = models[i];
      b.style.backgroundImage =
        "linear-gradient(#06163238,#061632d9),url(" +
        (i ? images[(i - 1) % 3] : tree.toDataURL()) +
        ")";
      $("models").append(b);
      b.onclick = () => {
        s.model = i;
        render();
      };
    }
    async function render() {
      save();
      const v = ++version,
        i = s.model;
      $("png").disabled = true;
      $("share").disabled = true;
      for (const b of $("models").children)
        b.setAttribute("aria-pressed", +b.value === i);
      const img = i ? new Image() : tree;
      if (i) {
        img.src = images[(i - 1) % 3];
        try {
          await img.decode();
        } catch {
          notice("Ilustração indisponível");
          return;
        }
      }
      if (version !== v || !cv.isConnected) return;
      const bg = [
        "#fff1cf",
        "#fdf3df",
        "#e1f6f5",
        "#fae6dd",
        "#122b4c",
        "#1b4339",
        "#722338",
        "#224766",
        "#412858",
        "#104044",
        "#432639",
        "#811b26",
      ][i];
      c.fillStyle = bg;
      c.fillRect(0, 0, 1080, 1350);
      let breaks = 0;
      const text = s.message
        .trim()
        .replace(/\n{3,}/g, "\n\n")
        .replace(/\n/g, () => (++breaks < 12 ? "\n" : " "));
      const h = text.length > 190 || text.split("\n").length > 4 ? 660 : 840;
      const scale = Math.max(1080 / img.width, h / img.height);
      c.save();
      c.beginPath();
      c.rect(0, 0, 1080, h);
      c.clip();
      if (!i) {
        if (bitmap?.height !== h) {
          bitmap = document.createElement("canvas");
          bitmap.width = 1080;
          bitmap.height = h;
          paint(bitmap, s.tree);
        }
        c.drawImage(bitmap, 0, 0);
      } else
        c.drawImage(
          img,
          (1080 - img.width * scale) / 2,
          (h - img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        );
      c.restore();
      c.strokeStyle = "#dbb76b";
      c.lineWidth = 4;
      c.strokeRect(24, 24, 1032, 1302);
      c.fillStyle = i > 3 ? "#fff1cc" : "#5b2230";
      c.textAlign = "center";
      c.font = "italic 82px Georgia";
      c.fillText(
        "Feliz Natal" + (s.name.trim() ? ", " + s.name.trim() : "") + "!",
        540,
        h + 112,
        940,
      );
      let size = 52,
        lines;
      do {
        c.font = size + "px Georgia";
        lines = [""];
        for (const word of text
          .replace(/[^\S\n]+/g, " ")
          .trim()
          .split(/(\s+)/)) {
          if (c.measureText(lines.at(-1) + word).width > 890 && lines.at(-1))
            lines.push("");
          for (const ch of word) {
            if (ch === "\n" || c.measureText(lines.at(-1) + ch).width > 900)
              lines.push("");
            if (ch !== "\n") lines[lines.length - 1] += ch;
          }
        }
        if (lines.length * size * 1.28 < 1280 - h - 145) break;
        size -= 1;
      } while (size > 6);
      $("png").disabled = false;
      $("share").disabled = false;
      lines.forEach((line, j) =>
        c.fillText(line.trim(), 540, h + 155 + (j + 0.7) * size * 1.28, 920),
      );
    }
    for (const key of ["name", "message"]) {
      $(key).value = s[key];
      $(key).oninput = (e) => {
        s[key] = e.target.value;
        render();
      };
    }
    writing($("message"));
    $("seeCard").onclick = () => {
      cv.tabIndex = -1;
      cv.focus({ preventScroll: true });
      cv.scrollIntoView({ block: "center" });
    };
    $("png").onclick = () => download(cv, "cartao");
    if (window.ChristmasAndroid) {
      $("share").hidden = false;
      $("share").onclick = () =>
        window.ChristmasAndroid.exportPng("cartao", cv.toDataURL(), true);
    } else if (navigator.share) {
      $("share").hidden = false;
      $("share").onclick = () =>
        cv.toBlob(async (blob) => {
          try {
            const files = [
              new File([blob], "cartao.png", { type: "image/png" }),
            ];
            await navigator.share(
              navigator.canShare?.({ files })
                ? { files }
                : { text: "Feliz Natal, " + s.name + "! " + s.message },
            );
          } catch (e) {
            if (e.name !== "AbortError")
              notice("Use Baixar PNG para compartilhar.");
          }
        });
    }
    render();
  };
}
