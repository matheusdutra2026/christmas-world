import { tale, collection, secret, bonus } from "./secrets.js";
import { download, cardEditor } from "./cards.js";
import { icon } from "./icons.js";
import { themes, images, gifts, names, postcards } from "./data.js";
import { paint, initial, swatch } from "./tree.js";
import { radio } from "./radio.js";
const $ = (id) => document.getElementById(id),
  modal = document.querySelector("dialog"),
  panel = $("panel");
const s = {
  lamps: [true, true, true, true],
  tree: initial(),
  found: [],
  days: {},
  theme: 0,
  fx: 0,
  volume: 0.4,
  track: 0,
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  model: 0,
  name: "",
  message: "Que seu Natal seja cheio de paz e alegria.",
  snow: true,
  lights: true,
};
try {
  Object.assign(s, JSON.parse(localStorage.getItem("cw2")));
} catch {}
let timer;
function notice(msg) {
  const n = $("notice");
  (modal.open ? modal : document.body).append(n);
  n.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => (n.textContent = ""), 3200);
}
function save() {
  try {
    localStorage.setItem("cw2", JSON.stringify(s));
  } catch {
    notice("Armazenamento indisponível. Alterações só nesta sessão.");
  }
}
function fx() {
  if (!s.fx) return;
  try {
    const a = new AudioContext(),
      o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = 880;
    g.gain.value = s.fx * 0.12;
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.6);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.62);
    o.onended = () => a.close();
  } catch {
    notice("Efeitos indisponíveis");
  }
}
function show(title, html, wide = false) {
  $("heading").textContent = title;
  panel.innerHTML = html;
  modal.className = wide ? "wide" : "";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("close").focus({ preventScroll: true });
}
$("close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      modal.close();
  }
};
function village() {
  modal.close();
  $("map").hidden = false;
  $("treeEntry").hidden = true;
  $("welcome").hidden = $("enter").hidden = true;
  drawMap();
  document.querySelector(".place").focus({ preventScroll: true });
}
$("home").onclick = () => {
  $("map").hidden = true;
  $("treeEntry").hidden = false;
  $("welcome").hidden = $("enter").hidden = false;
  history.replaceState(null, "", location.pathname);
};
function drawMap() {
  $("count").textContent = s.found.length + "/5";
  $("progress").textContent =
    s.found.length === 5
      ? "Todos os presentes encontrados!"
      : s.found.length + " de 5 presentes · Ver pistas";
  $("gifts").innerHTML = gifts
    .map(([x, y], i) =>
      s.found.includes(i)
        ? ""
        : `<button class="gift" data-index="${i}" aria-label="Presente ${i + 1}" style="left:${x}%;top:${y}%">${icon("gift")}</button>`,
    )
    .join("");
  for (const b of $("gifts").children)
    b.onclick = () => {
      const i = +b.dataset.index;
      s.found.push(i);
      save();
      drawMap();
      fx();
      reward(i + 5);
    };
}
function reward(id) {
  show(
    "Novo enfeite",
    `<div class="reward"></div><h3>${names[id]}</h3><p>${tale(id)}</p><button class="primary" id="use">Usar na árvore</button> <button data-go="village">Voltar à vila</button>`,
  );
  panel.querySelector(".reward").append(swatch(id));
  $("use").onclick = () => studio(id);
}
const unlocked = () => [
  0,
  1,
  2,
  3,
  4,
  ...(s.lantern ? [bonus] : []),
  ...s.found.map((i) => i + 5),
  ...new Set(
    Object.values(s.days)
      .filter((d) => d.kind === "ornament")
      .map((d) => 10 + d.value),
  ),
];
let past = [],
  future = [];
function studio(tool = 0) {
  show(
    "Oficina da árvore",
    `<div class="split"><div><div id="stage"><canvas id="tree" width="1080" height="1200" tabindex="0" aria-label="Árvore. Use setas para posicionar, Enter para aplicar, Tab para acessar os controles."></canvas></div>
 <div class="row tools"><button id="undo">Desfazer</button><button id="redo">Refazer</button><button id="remove">Remover</button></div></div>
 <div><div id="palette" class="row"></div><p id="hint" aria-live="polite"></p>
 <div id="selects"></div><div class="row"><button id="reset">Restaurar</button><button id="export">Baixar árvore</button></div>
 <button class="primary block" id="light"></button><div class="row"><button data-go="village">Caçar presentes</button><button id="make">Criar cartão</button></div></div></div>`,
    true,
  );
  const cv = $("tree"),
    choices = {
      type: ["Árvore", "Abeto", "Nevada", "Pinheiro"],
      lights: ["Pisca-pisca", "Dourado", "Colorido", "Desligado"],
      ribbon: ["Guirlanda", "Sem fita", "Vermelha", "Dourada"],
      star: ["Estrela", "Ouro", "Prata", "Cobre"],
    };
  let curtain;
  let selected = -1,
    cursor = null,
    drag;
  const coords = (e) => {
    const b = cv.getBoundingClientRect();
    return [
      ((e.clientX - b.left) * 360) / b.width,
      ((e.clientY - b.top) * 400) / b.height,
    ];
  };
  const hit = ([x, y]) =>
    s.tree.items.findLastIndex(([, a, b]) => Math.hypot(a - x, b - y) < 18);
  function draw() {
    curtain?.remove();
    modal.classList.toggle("lit", s.tree.lit);
    $("make").textContent = s.tree.lit
      ? "Salvar cena como cartão"
      : "Criar cartão";
    paint(cv, s.tree, selected, cursor);
    cv.classList.toggle("glowing", s.tree.lit && s.tree.lights !== 2);
    $("undo").disabled = !past.length;
    $("redo").disabled = !future.length;
    $("remove").disabled = selected < 0;
    $("light").textContent = s.tree.lit
      ? "Apagar luzes"
      : "Acender minha árvore";
    $("hint").textContent =
      selected < 0
        ? names[tool] + " · Toque na árvore ou arraste o enfeite."
        : "Toque em outro ponto para mover ou use Remover.";
    for (const k in choices) $(k).selectedIndex = s.tree[k];
    for (const b of $("palette").children)
      b.setAttribute("aria-pressed", selected < 0 && tool === +b.value);
  }
  function edit(fn) {
    past.push(structuredClone(s.tree));
    if (past.length > 60) past.shift();
    future = [];
    fn(s.tree);
    selected = -1;
    save();
    draw();
  }
  function apply([x, y], move = selected) {
    if (y < 62 || y > 351 || Math.abs(x - 180) > y * 0.43 + 6) {
      notice("Escolha um ponto nos galhos.");
      return;
    }
    edit((t) => {
      if (move >= 0) t.items[move] = [t.items[move][0], x, y];
      else t.items.push([tool, x, y]);
    });
    fx();
  }
  for (const [k, [label, ...opts]] of Object.entries(choices)) {
    $("selects").insertAdjacentHTML(
      "beforeend",
      `<label>${label}<select id="${k}">${opts.map((o) => "<option>" + o + "</option>").join("")}</select></label>`,
    );
    $(k).onchange = (e) =>
      edit((t) => {
        t[k] = e.target.selectedIndex;
        if (k === "lights") t.lit = t.lights !== 2;
      });
  }
  for (const id of unlocked()) {
    const b = document.createElement("button");
    b.value = id;
    b.ariaLabel = names[id];
    b.append(swatch(id));
    $("palette").append(b);
    b.onclick = () => {
      tool = id;
      selected = -1;
      draw();
    };
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      tool = id;
      selected = -1;
      draw();
    };
    let ghost;
    b.onpointermove = (e) => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      if (!ghost) {
        ghost = swatch(id);
        ghost.className = "ghost";
        modal.append(ghost);
      }
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
    };
    b.onlostpointercapture = () => {
      ghost?.remove();
      ghost = null;
    };
    b.onpointerup = (e) => {
      const p = coords(e);
      if (p[0] > 0 && p[0] < 360 && p[1] > 0 && p[1] < 400) apply(p);
    };
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    cursor = null;
    const p = coords(e);
    drag = { p, i: hit(p) };
  };
  cv.onpointermove = (e) => {
    if (!drag || drag.i < 0) return;
    const t = structuredClone(s.tree);
    t.items[drag.i] = [t.items[drag.i][0], ...coords(e)];
    paint(cv, t, drag.i);
  };
  cv.onpointercancel = () => {
    drag = null;
    draw();
  };
  cv.onpointerup = (e) => {
    if (!drag) return;
    const p = coords(e),
      {
        i,
        p: [x, y],
      } = drag;
    drag = null;
    draw();
    if (i >= 0 && Math.hypot(x - p[0], y - p[1]) < 6) {
      selected = selected === i ? -1 : i;
      draw();
    } else apply(p, i >= 0 ? i : selected);
  };
  cv.onkeydown = (e) => {
    const dir = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    if (e.key in dir) {
      e.preventDefault();
      cursor = (cursor || [180, 180]).map((v, i) =>
        Math.max(10, Math.min(i ? 380 : 350, v + dir[e.key][i])),
      );
      draw();
    }
    if (e.key === "Enter") {
      cursor ||= [180, 180];
      const i = hit(cursor);
      if (selected < 0 && i >= 0) {
        selected = i;
        draw();
      } else apply(cursor);
    }
    if (e.key === "Delete" && selected >= 0) $("remove").click();
  };
  $("remove").onclick = () => edit((t) => t.items.splice(selected, 1));
  $("reset").onclick = () => edit((t) => Object.assign(t, initial()));
  function travel(a, b) {
    if (!a.length) return;
    b.push(s.tree);
    s.tree = a.pop();
    selected = -1;
    save();
    draw();
  }
  $("undo").onclick = () => travel(past, future);
  $("redo").onclick = () => travel(future, past);
  $("light").onclick = () => {
    edit((t) => {
      t.lit = !t.lit;
      if (t.lit && t.lights === 2) t.lights = 0;
    });
    if (s.tree.lit) {
      fx();
      modal.scrollTop = 0;
      if (!s.reduce) {
        // Reveal the lit canvas from the bottom. Exports always use the finished frame.
        curtain = document.createElement("canvas");
        curtain.width = cv.width;
        curtain.height = cv.height;
        paint(curtain, { ...s.tree, lit: false });
        curtain.setAttribute("aria-hidden", "true");
        $("stage").append(curtain);
        const layer = curtain;
        layer.animate(
          [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }],
          { duration: 1850, fill: "forwards", easing: "ease-in-out" },
        ).onfinish = () => layer.remove();
        $("stage").animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.045)", offset: 0.83 },
            { transform: "scale(1.025)" },
          ],
          { duration: 2200, fill: "none" },
        );
      }
    }
  };
  $("export").onclick = () => {
    paint(cv, s.tree);
    download(cv, "arvore");
    draw();
  };
  $("make").onclick = () => {
    s.model = 0;
    cards();
  };
  draw();
}
const cards = cardEditor(s, save, show, notice, studio);
let info,
  end,
  refresh,
  generation = 0;
async function api(path) {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    window.ChristmasAndroid ? 30000 : 6500,
  );
  try {
    const r = await fetch("/api/" + path, { signal: controller.signal });
    if (!r.ok) throw Error();
    return await r.json();
  } finally {
    clearTimeout(timeout);
  }
}
async function sync() {
  const request = ++generation;
  const previous = info?.date;
  clearTimeout(refresh);
  try {
    const data = await api("natal");
    if (request !== generation) return;
    if (!data.date) throw Error();
    info = data;
    end = Date.now() + info.seconds * 1000;
    tick();
    refresh = setTimeout(sync, Math.min(60000, info.refresh * 1000 + 150));
  } catch {
    if (request !== generation) return;
    info = null;
    $("clock").innerHTML = '<button id="retry">Reconectar contagem</button>';
    $("retry").onclick = sync;
    refresh = setTimeout(sync, 15000);
  }
  if (
    modal.open &&
    $("days") &&
    (previous !== info?.date || $("loadingCalendar"))
  )
    calendar();
}
function tick() {
  if (!info) return;
  let n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  $("clock").innerHTML = n
    ? [
        Math.floor(n / 86400),
        Math.floor(n / 3600) % 24,
        Math.floor(n / 60) % 60,
        n % 60,
      ]
        .map(
          (v, i) =>
            "<span>" +
            String(v).padStart(2, "0") +
            "<small>" +
            ["Dias", "Horas", "Min", "Seg"][i] +
            "</small></span>",
        )
        .join("<b>:</b>")
    : "Feliz Natal!";
}
sync();
setInterval(tick, 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sync();
});
function calendar() {
  show("Calendário do Advento", '<div id="days"></div>');
  if (!info) {
    if (info === undefined) {
      $("days").innerHTML =
        '<p id="loadingCalendar">Consultando o calendário…</p>';
      return;
    }
    $("days").innerHTML =
      '<p>Calendário indisponível.</p><button id="retryCal">Tentar novamente</button>';
    $("retryCal").onclick = sync;
    return;
  }
  const year = info.date.slice(0, 4);
  panel.insertAdjacentHTML(
    "afterbegin",
    "<small>Mensagem do dia · " +
      info.date.split("-").reverse().join("/") +
      " · São Paulo</small><p>" +
      info.message +
      "</p>",
  );
  for (let d = 1; d <= 24; d++) {
    const b = document.createElement("button"),
      key = year + "-" + d,
      open = s.days[key];
    b.disabled = d > info.day;
    b.textContent = d + (open && !b.disabled ? " ✓" : "");
    b.className = open && !b.disabled ? "visited" : "";
    b.ariaLabel =
      "Dia " +
      d +
      (b.disabled ? ", bloqueado" : open ? ", aberto" : ", disponível");
    b.onclick = async () => {
      try {
        if ($("days").ariaBusy === "true") return;
        const grid = $("days");
        grid.ariaBusy = "true";
        const data = await api("advento/" + d).finally(
          () => (grid.ariaBusy = "false"),
        );
        if (data.year !== year || !b.isConnected || !modal.open) return sync();
        s.days[key] = data;
        save();
        fx();
        if (!modal.open || !b.isConnected) return;
        if (data.kind === "ornament") return reward(data.value + 10);
        if (data.kind === "story")
          show(
            "História do dia " + d,
            "<p>" +
              data.value +
              '</p><button data-go="calendar">Voltar ao Advento</button>',
          );
        else {
          show(
            "Novo cartão",
            "<p>O modelo " +
              postcards[data.value] +
              ' entrou na sua galeria.</p><button id="redeem">Criar cartão</button>',
          );
          $("redeem").onclick = () => {
            s.model = 4 + data.value;
            cards();
          };
        }
      } catch {
        notice("Não foi possível abrir esse dia. Tente novamente.");
        sync();
      }
    };
    $("days").append(b);
  }
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>Dourado · disponível &nbsp; ✓ aberto &nbsp; Cinza · bloqueado</p><small>Uma surpresa por dia, de 1 a 24 de dezembro.</small>",
  );
}
function album() {
  show(
    "Álbum da vila",
    "<h3>Presentes · " +
      s.found.length +
      " de 5</h3>" +
      gifts
        .map(
          (g, i) =>
            "<details><summary>" +
            (s.found.includes(i)
              ? names[i + 5] + " ✓"
              : "Presente " + (i + 1) + " · Ver pista") +
            "</summary>" +
            g[2] +
            "</details>",
        )
        .join("") +
      '<h3>Enfeites com história</h3><div id="relics"></div><h3>Advento</h3><p id="collection"></p><div class="row"><button data-go="village">Explorar a vila</button><button data-go="studio">Minha árvore</button><button id="restart">Reiniciar caça</button></div>',
  );
  collection(unlocked(), studio);
  $("collection").textContent =
    Object.entries(s.days)
      .map(([k, d]) =>
        d.kind === "ornament"
          ? names[10 + d.value]
          : d.kind === "story"
            ? "História " + k.split("-")[1]
            : "Cartão " + postcards[d.value],
      )
      .join(" · ") ||
    "Abra datas em dezembro para colecionar histórias, cartões e enfeites.";
  for (const [key, entry] of Object.entries(s.days)) {
    if (entry.kind !== "story") continue;
    const detail = document.createElement("details"),
      summary = document.createElement("summary");
    summary.textContent =
      "Reler história de " +
      key.split("-")[1] +
      " de dezembro de " +
      key.split("-")[0];
    detail.append(summary, document.createTextNode(entry.value));
    $("collection").append(detail);
  }
  $("restart").onclick = () => {
    if (
      confirm("Reiniciar a caça? Os enfeites já colocados ficam na árvore.")
    ) {
      s.found = [];
      save();
      drawMap();
      album();
    }
  };
}
function scene() {
  $("scene").src = images[s.theme];
  $("theme").querySelector("span").textContent = themes[s.theme];
  $("snow").hidden = !s.snow;
  document.body.classList.toggle("still", s.reduce);
  $("scene").classList.toggle("dim", !s.lights);
  const img = $("scene"),
    canvas = $("windows");
  canvas.hidden = true;
  if (!s.lights || s.lamps.every(Boolean)) return;
  img
    .decode()
    .then(() => {
      if (!s.lights || s.lamps.every(Boolean)) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const c = canvas.getContext("2d");
      c.drawImage(img, 0, 0);
      const pixels = c.getImageData(0, 0, canvas.width, canvas.height),
        p = pixels.data;
      for (
        let y = Math.floor(canvas.height * 0.45);
        y < canvas.height * 0.79;
        y++
      ) {
        for (let x = 0; x < canvas.width; x++) {
          const u = x / canvas.width,
            zone =
              u < 0.21 ? 0 : u < 0.37 ? 1 : u < 0.63 ? -1 : u < 0.76 ? 2 : 3;
          if (zone < 0 || s.lamps[zone]) continue;
          const k = (y * canvas.width + x) * 4;
          if (p[k] > 150 && p[k] > p[k + 2] * 1.15 && p[k + 1] > 62) {
            p[k] *= 0.23;
            p[k + 1] *= 0.35;
            p[k + 2] = 60 + p[k + 2] * 0.2;
          }
        }
      }
      c.putImageData(pixels, 0, 0);
      canvas.hidden = false;
    })
    .catch(() => notice("Não foi possível ajustar as janelas."));
}
function settings() {
  show(
    "Ajustes da vila",
    ["Neve", "Luzes da vila", "Reduzir animações"]
      .map(
        (label, i) =>
          '<label class="check"><input type="checkbox" id="pref' +
          i +
          '">' +
          label +
          "</label>",
      )
      .join("") +
      '<label>Efeitos da vila<input type="range" id="effects" min="0" max="1" step=".05" value="' +
      s.fx +
      '"></label><button id="santa">Chamar Papai Noel</button>',
  );
  ["snow", "lights", "reduce"].forEach((k, i) => {
    const el = $("pref" + i);
    el.checked = s[k];
    el.onchange = () => {
      s[k] = el.checked;
      save();
      scene();
    };
  });
  $("effects").parentElement.insertAdjacentHTML(
    "beforebegin",
    '<details><summary>Janelas da vila</summary><div id="lamps"></div></details>',
  );
  ["Oeste", "Centro-oeste", "Centro-leste", "Leste"].forEach((label, i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-pressed", s.lamps[i]);
    b.onclick = () => {
      s.lamps[i] = !s.lamps[i];
      b.setAttribute("aria-pressed", s.lamps[i]);
      save();
      scene();
      fx();
    };
    $("lamps").append(b);
  });
  $("effects").onchange = (e) => {
    s.fx = +e.target.value;
    save();
    fx();
  };
  $("santa").onclick = () => {
    modal.close();
    fx();
    const el = document.createElement("div");
    el.id = "sled";
    el.innerHTML =
      '<svg viewBox="0 0 130 60" fill="#fcda91"><path d="M5 22Q15 15 26 26L49 27L57 18Q59 42 44 43H19Z M12 46H58L66 40Q63 50 56 50H12ZM20 24A10 10 0 1 1 37 22L44 29H21M25 11L9 12L26 3Z"/><path fill="none" stroke="#fcda91" stroke-width="3" d="M54 25Q74 35 89 24L101 21L108 9L118 12M109 10L101 2M109 10L114 1M90 24L76 38M100 22L114 31M85 22L102 20"/></svg>';
    document.querySelector("main").append(el);
    if (!s.reduce) el.animate([{ left: "-150px" }, { left: "105%" }], 6000);
    setTimeout(() => el.remove(), 6000);
  };
}
function choose() {
  show(
    "Cenários",
    themes
      .map(
        (t, i) =>
          '<button class="land" style="background-image:linear-gradient(90deg,#071735dd,transparent),url(' +
          images[i] +
          ')" aria-pressed="' +
          (i === s.theme) +
          '">' +
          t +
          "</button>",
      )
      .join(""),
  );
  panel.querySelectorAll("button").forEach(
    (b, i) =>
      (b.onclick = () => {
        s.theme = i;
        save();
        scene();
        modal.close();
      }),
  );
}
const routes = {
  secret: () => secret(s, save, show, studio, fx),
  village,
  studio,
  calendar,
  cards,
  album,
  radio: radio(s, save, show, notice),
  themes: choose,
  settings,
  menu: () =>
    show(
      "Explorar",
      document.querySelector("nav").innerHTML +
        '<button data-go="radio">Rádio</button>',
    ),
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) routes[b.dataset.go]();
});
$("snow").innerHTML = Array.from(
  { length: 58 },
  () =>
    '<i style="left:' +
    Math.random() * 100 +
    "%;animation-duration:" +
    (8 + Math.random() * 16) +
    "s;animation-delay:-" +
    Math.random() * 25 +
    's"></i>',
).join("");
drawMap();
scene();
if (location.hash === "#vila") village();
