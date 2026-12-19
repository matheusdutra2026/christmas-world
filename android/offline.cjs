// The browser receives only files extracted by check_apk.py. No server or Android runtime.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const dir = process.argv[2];
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({
      offline: true,
      hasTouch: true,
      isMobile: true,
      viewport: { width: 360, height: 760 },
    });
    const origin = "https://appassets.androidplatform.net";
    const errors = [];
    await context.route("**/*", async (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== origin) {
        errors.push(u.origin);
        return r.abort();
      }
      const name =
        u.pathname === "/api/natal" ? "natal.json" : u.pathname.slice(1);
      if (!/^[a-z]+\.(html|js|css|webp|json)$/.test(name)) {
        errors.push(name);
        return r.abort();
      }
      return r.fulfill({ path: path.join(dir, name) });
    });
    const files = [];
    await context.exposeFunction("capturePng", (name, data, share) =>
      files.push([name, Buffer.from(data.split(",")[1], "base64"), share]),
    );
    await context.addInitScript(() => {
      window.ChristmasAndroid = { exportPng: window.capturePng };
    });
    async function open() {
      const p = await context.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(5500);
      await p.goto(origin + "/index.html");
      await p.waitForFunction(
        () =>
          !navigator.onLine &&
          (document.querySelector("#clock span") ||
            document.querySelector("#clock").textContent === "Feliz Natal!"),
      );
      return p;
    }
    let p = await open();
    assert.equal(await p.evaluate(() => localStorage.length), 0);
    await p.tap("#enter");
    await p.tap(".gift");
    await p.tap("#use");
    const box = await p.locator("#tree").boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.27);
    await p.tap("#light");
    await p.tap("#make");
    await p.tap("#generate");
    assert((await p.inputValue("#message")).includes("mesa"));
    await p.fill("#message", "Uma luz para você");
    await p.tap("#seeCard");
    assert(
      await p
        .locator("#card")
        .evaluate((c) => c.getBoundingClientRect().bottom <= innerHeight),
    );
    await p.tap("#png");
    await p.tap("#share");
    await p.waitForTimeout(180);
    assert.equal(files.length, 2);
    assert.deepEqual(
      files.map((f) => f[2]),
      [false, true],
    );
    assert.equal(files[0][1].toString("ascii", 1, 4), "PNG");
    assert.equal(files[0][1].readUInt32BE(16), 1080);
    assert.equal(files[0][1].readUInt32BE(20), 1350);
    assert(files[0][1].equals(files[1][1]));
    await p.close();
    p = await open();
    const s = await p.evaluate(() => JSON.parse(localStorage.cw2));
    assert.equal(s.tree.items.at(-1)[0], 5);
    assert.deepEqual(s.found, [0]);
    assert(s.tree.lit);
    assert.equal(s.message, "Uma luz para você");
    assert.equal(s.model, 0);
    await p.tap("#enter");
    await p.tap("#clue");
    await p.tap("#shortcuts button:last-child");
    assert((await p.textContent("#screen")).includes("LANTERNA"));
    await p.tap("#close");
    await p.tap(".place[data-go=radio]");
    await p.tap("#links summary");
    assert((await p.textContent("#mediaStatus")).includes("Sem conexão"));
    await p.tap("#play");
    await p.waitForSelector("#play[aria-label=Pausar]");
    assert.deepEqual(errors, []);
    console.log(
      "Chrome offline, perfil vazio, PNG idêntico nas duas chamadas simuladas e persistência OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
