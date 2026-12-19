const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const url = process.env.BASE_URL || "http://127.0.0.1:8021";
async function run(browser, width) {
  const p = await browser.newPage({
    viewport: { width, height: width === 360 ? 720 : 844 },
    isMobile: width < 700,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5000);
  const snapshot = async (name) => {
    assert(
      await p.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll("dialog[open]"),
        ].every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
      name,
    );
    if (process.env.SNAP)
      await p.screenshot({ path: process.env.SNAP + width + name + ".png" });
  };
  await p.goto(url);
  await p.tap("#enter");
  await snapshot("map");
  await p.tap("#clue");
  await snapshot("terminal");
  for (const cmd of ["árvore", "neve", "trenó", "teste", "lanterna"]) {
    await p.fill("#cmd", cmd);
    await p.press("#cmd", "Enter");
    const reply = await p.textContent("#screen");
    assert.equal(reply.includes("desconhecido"), cmd === "teste");
  }
  await p.tap("#equip");
  assert.equal(
    await p.getAttribute('#palette [value="18"]', "aria-pressed"),
    "true",
  );
  const b = await p.locator("#tree").boundingBox();
  await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.27);
  await p.tap("#light");
  await p.waitForSelector("#stage canvas+canvas");
  await p.waitForTimeout(2020);
  await snapshot("lit");
  await p.tap("#make");
  await snapshot("cards");
  await p.fill("#message", "Minha mensagem");
  p.once("dialog", (d) => d.dismiss());
  await p.tap("#generate");
  assert.equal(await p.inputValue("#message"), "Minha mensagem");
  p.once("dialog", (d) => d.accept());
  const list = new Set();
  for (const style of ["Família", "Amigos", "Divertido", "Clássico"]) {
    await p.selectOption("#styleChoice", style);
    for (let i = 0; i < 2; i++) {
      await p.tap("#generate");
      list.add(await p.inputValue("#message"));
    }
  }
  assert.equal(list.size, 8);
  p.once("dialog", (d) => d.accept());
  await p.tap("#own");
  assert.equal(await p.inputValue("#message"), "");
  await p.fill("#message", "Com carinho");
  await p.reload();
  const saved = await p.evaluate(() => JSON.parse(localStorage.cw2));
  assert(saved.lantern && saved.tree.lit && saved.tree.items.at(-1)[0] === 18);
  assert.equal(saved.message, "Com carinho");
  await p.tap("#enter");
  await p.tap("#progress");
  assert((await p.textContent("#relics")).includes("Lanterna do relojoeiro"));
  await p.tap("#close");
  await p.tap('[data-go="settings"]');
  await p.check("#pref2");
  await p.tap("#close");
  await p.tap(".place");
  await p.tap("#light");
  await p.tap("#light");
  assert.equal(await p.locator("#stage canvas+canvas").count(), 0);
  await p.tap("#close");
  await p.tap(".place[data-go=radio]");
  await p.tap("#links summary");
  for (const host of ["www.youtube.com", "open.spotify.com"])
    await p.route("https://" + host + "/**", (r) =>
      r.fulfill({ body: "test player", contentType: "text/html" }),
    );
  const submit = async (input) => {
    await p.fill("#address", input);
    await p.tap("#linkForm button");
  };
  await submit("https://youtube.com.example.org/watch?v=M7lc1UVf-VE");
  assert((await p.textContent("#mediaStatus")).includes("inválido"));
  await p.tap("#play");
  await p.waitForSelector('#play[aria-label="Pausar"]');
  if (!(await p.locator("#links").evaluate((n) => n.open)))
    await p.tap("#links summary");
  for (const [input, match] of [
    ["https://youtu.be/M7lc1UVf-VE", "youtube.com/embed/M7lc1UVf-VE"],
    [
      "https://www.youtube.com/playlist?list=PLC77007E23FF423C6",
      "listType=playlist",
    ],
    [
      "https://open.spotify.com/intl-pt/track/4uLU6hMCjMI75M1A2tKUQC",
      "spotify.com/embed/track/",
    ],
    [
      "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
      "spotify.com/embed/playlist/",
    ],
  ]) {
    await submit(input);
    assert((await p.getAttribute("#embed iframe", "src")).includes(match));
    assert(await p.isVisible("#external"));
    assert.equal(await p.getAttribute("#play", "aria-label"), "Reproduzir");
  }
  await p.context().setOffline(true);
  await p.waitForSelector("#embed iframe", { state: "detached" });
  await submit("https://youtu.be/M7lc1UVf-VE");
  assert((await p.textContent("#mediaStatus")).includes("Sem conexão"));
  await snapshot("radio");
  await p.tap("#play");
  await p.waitForSelector('#play[aria-label="Pausar"]');
  assert.deepEqual(errors, []);
  await p.close();
  console.log(
    width,
    "oficina, álbum, luzes, frases, links simulados e rádio offline OK",
  );
}
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const w of [360, 390, 1366]) await run(b, w);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
