// Only canonical IDs leave this parser. Never embed a user-supplied URL verbatim.
export function parseMedia(input) {
  let u;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port)
    return null;
  const path = u.pathname.replace(/\/$/, "");
  if (u.hostname === "open.spotify.com") {
    const m = path.match(
      /^\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(track|playlist)\/([A-Za-z0-9]{22})$/,
    );
    if (!m) return null;
    const item = m[1] + "/" + m[2];
    return {
      brand: "Spotify",
      href: "https://open.spotify.com/" + item,
      src: "https://open.spotify.com/embed/" + item,
    };
  }
  const short = u.hostname === "youtu.be";
  if (
    !short &&
    ![
      "youtube.com",
      "www.youtube.com",
      "music.youtube.com",
      "m.youtube.com",
    ].includes(u.hostname)
  )
    return null;
  const list = u.searchParams.get("list");
  if (!short && path === "/playlist" && /^[\w-]{10,100}$/.test(list || ""))
    return {
      brand: "YouTube",
      href: "https://www.youtube.com/playlist?list=" + list,
      src: "https://www.youtube.com/embed?listType=playlist&list=" + list,
    };
  const id = short
    ? path.slice(1)
    : path === "/watch"
      ? u.searchParams.get("v")
      : path.match(/^\/(?:shorts|embed|live)\/([\w-]+)$/)?.[1];
  if (!/^[\w-]{11}$/.test(id || "")) return null;
  return {
    brand: "YouTube",
    href: "https://www.youtube.com/watch?v=" + id,
    src: "https://www.youtube.com/embed/" + id + "?playsinline=1",
  };
}
export function mediaControls(root, pause) {
  root.innerHTML =
    '<details id="links"><summary>Colar link</summary><form id="linkForm"><label>Faixa ou playlist do YouTube ou Spotify<input type="url" required autocomplete="off" maxlength="2048" placeholder="https://…" id="address"></label><button>Carregar player</button></form><p role="status" id="mediaStatus"></p><div id="embed"></div><button id="external" hidden></button></details>';
  const find = (id) => root.querySelector("#" + id);
  const box = find("embed"),
    status = find("mediaStatus"),
    outside = find("external"),
    details = find("links");
  const bridge = window.ChristmasAndroid,
    modal = root.closest("dialog");
  const connected = () => navigator.onLine && (bridge?.online?.() ?? true);
  const offline =
    "Sem conexão. Os links precisam de internet. A rádio local continua disponível.";
  const hint =
    "A reprodução depende do serviço, da região e da conta. Se não tocar, abra no aplicativo.";
  function clear() {
    box.replaceChildren();
    outside.hidden = true;
  }
  function update() {
    if (!connected()) {
      clear();
      status.textContent = offline;
    } else if (!box.childElementCount)
      status.textContent = "Cole um link HTTPS para carregar o player oficial.";
  }
  const events = new AbortController();
  for (const name of ["online", "offline"])
    window.addEventListener(name, update, { signal: events.signal });
  modal.addEventListener(
    "close",
    () => {
      events.abort();
      clear();
    },
    { once: true },
  );
  details.ontoggle = () => {
    if (!details.open) clear();
    update();
  };
  find("address").oninput = () => {
    clear();
    update();
  };
  find("linkForm").onsubmit = (e) => {
    e.preventDefault();
    clear();
    const item = parseMedia(find("address").value);
    if (!item) {
      status.textContent =
        "Link inválido. Use um vídeo ou playlist do YouTube ou um link de faixa ou playlist de open.spotify.com.";
      return;
    }
    if (!connected()) {
      update();
      return;
    }
    status.textContent = hint;
    outside.hidden = false;
    outside.textContent = "Abrir no " + item.brand;
    outside.onclick = () => {
      if (!connected()) {
        update();
        return;
      }
      if (bridge) bridge.openMedia(item.href, true);
      else window.open(item.href, "_blank", "noopener,noreferrer");
    };
    pause();
    if (bridge) {
      bridge.openMedia(item.href, false);
      return;
    }
    const frame = document.createElement("iframe");
    frame.src = item.src;
    frame.title = "Player do " + item.brand;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.height = item.brand === "Spotify" ? 352 : 235;
    frame.onerror = () =>
      (status.textContent = "Player indisponível. Use o botão abaixo.");
    box.append(frame);
    frame.scrollIntoView({ block: "nearest" });
  };
  update();
  return () => {
    clear();
    details.open = false;
  };
}
