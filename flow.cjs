const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const fs = require("node:fs");
const url = process.env.BASE_URL || "http://127.0.0.1:8000";
async function flow(browser, width, height) {
  const mobile = width < 700;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (sel) => (mobile ? page.tap(sel) : page.click(sel));
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("cw2")));
  const fit = async () =>
    assert(
      await page.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll("dialog[open]"),
        ].every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
    );
  const png = async (sel, w, h) => {
    const download = page.waitForEvent("download");
    await click(sel);
    const file = await (await download).path();
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.toString("ascii", 1, 4), "PNG");
    assert.equal(bytes.readUInt32BE(16), w);
    assert.equal(bytes.readUInt32BE(20), h);
    assert(bytes.length > 20000);
    if (process.env.SNAP)
      fs.copyFileSync(file, process.env.SNAP + width + sel + ".png");
  };
  await page.goto(url);
  await page.waitForFunction(
    () =>
      document.getElementById("clock").textContent.includes("Feliz Natal") ||
      document.querySelector("#clock span"),
  );
  await fit();
  await page.keyboard.press("Tab");
  assert(
    await page.locator("#home").evaluate((el) => el.matches(":focus-visible")),
  );
  await click("#treeEntry");
  await page.selectOption("#type", { index: 1 });
  await page.selectOption("#star", { index: 2 });
  await page.selectOption("#ribbon", { index: 2 });
  await page.selectOption("#lights", { index: 1 });
  assert.deepEqual(
    await page.evaluate(() => {
      const { type, star, ribbon, lights, lit } = JSON.parse(
        localStorage.cw2,
      ).tree;
      return [type, star, ribbon, lights, lit];
    }),
    [1, 2, 2, 1, true],
  );
  const litPNG = await page.locator("#tree").evaluate((c) => c.toDataURL());
  await click("#light");
  assert.equal((await state()).tree.lit, false);
  assert.notEqual(
    litPNG,
    await page.locator("#tree").evaluate((c) => c.toDataURL()),
  );
  await click("#reset");
  await click("#close");
  await click("#enter");
  await click(".place");
  await fit();
  const place = async (x, y) => {
    const b = await page.locator("#tree").boundingBox();
    const input = mobile ? page.touchscreen : page.mouse;
    await (mobile
      ? input.tap(b.x + (b.width * x) / 360, b.y + (b.height * y) / 400)
      : input.click(b.x + (b.width * x) / 360, b.y + (b.height * y) / 400));
  };
  await click('#palette [value="2"]');
  await place(175, 105);
  assert.equal((await state()).tree.items.at(-1)[0], 2);
  await place(175, 105);
  await place(139, 200);
  assert(Math.abs((await state()).tree.items.at(-1)[1] - 139) < 3);
  await click("#undo");
  await click("#redo");
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    const box = await page.locator("#tree").boundingBox();
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [
                {
                  x: box.x + (x * box.width) / 360,
                  y: box.y + (y * box.height) / 400,
                },
              ],
      });
    await touch("touchStart", 139, 200);
    await touch("touchMove", 160, 235);
    await page.waitForTimeout(200);
    await touch("touchEnd");
    await page.waitForTimeout(450);
    await cdp.detach();
    assert(Math.abs((await state()).tree.items.at(-1)[1] - 160) < 3);
  }

  await page.keyboard.press("Escape");
  await click(".gift");
  await click("#use");
  await place(240, 240);
  assert.equal((await state()).tree.items.at(-1)[0], 5);
  await click("#light");
  await png("#export", 1080, 1200);
  await click("#make");
  await fit();
  await page.fill("#name", "Matheus");
  await page.fill("#message", "Um Natal cheio de luz!");
  await png("#png", 1080, 1350);
  await page.reload();
  await click("#enter");
  assert.equal(await page.locator(".gift").count(), 4);
  assert.equal((await state()).tree.items.length, 8);
  assert.equal((await state()).name, "Matheus");
  await click('[data-go="cards"].place');
  assert.equal(await page.inputValue("#message"), "Um Natal cheio de luz!");
  await click("#close");
  await click('[data-go="radio"].place');
  await fit();
  await click("#play");
  await page.waitForSelector('#play[aria-label="Pausar"]');
  await page.waitForTimeout(450);
  assert(+(await page.inputValue("#seek")) > 0);
  await click("#play");
  await click("#next");
  assert.equal(await page.textContent("#title"), "Silent Night");
  await click("#prev");
  await click("#shuffle");
  await click("#next");
  assert.notEqual(await page.textContent("#title"), "Jingle Bells");
  await page.focus("#volume");
  await page.keyboard.press("ArrowLeft");
  assert.equal((await state()).volume, 0.39);
  await page.focus("#seek");
  await page.keyboard.press("ArrowRight");
  await click("#play");
  await click("#close");
  await click(".place");
  assert.equal(await page.getAttribute("#toggle", "aria-label"), "Pausar");
  await page.keyboard.press("Escape");
  await click('[data-go="radio"].place');
  await click("#stop");
  assert.equal(+(await page.inputValue("#seek")), 0);
  await click("#close");
  await click('[data-go="calendar"].place');
  await fit();
  assert.equal(await page.locator("#days button").count(), 24);
  const canVisitThree = await page
    .locator("#days button:nth-child(3)")
    .isEnabled();
  if (await page.locator("#days button").first().isEnabled()) {
    await click("#days button");
    await click("#use");
    assert(await page.locator('#palette [value="10"]').count());
  }
  await page.keyboard.press("Escape");
  if (canVisitThree) {
    await click('[data-go="calendar"].place');
    await click("#days button:nth-child(2)");
    await page.waitForSelector("#heading:text-is('História do dia 2')");
    const story = await page.textContent("#panel p");
    await click("#close");
    await click("#progress");
    await click("#collection summary");
    assert((await page.textContent("#collection")).includes(story));
    await click("#close");
    await click('[data-go="calendar"].place');
    assert.equal(await page.locator("#days button.visited").count(), 2);
    await click("#days button:nth-child(3)");
    await click("#redeem");
    await page.waitForSelector("#png:enabled");
    assert.equal((await state()).model, 4);
    await click("#close");
  }
  await click("#theme");
  await click(".land:nth-child(2)");
  await page.reload();
  assert.equal(await page.getAttribute("#scene", "src"), "aurora.webp");
  await click("#enter");
  for (const i of [1, 2, 3, 4]) {
    await click('.gift[data-index="' + i + '"]');
    await click("#close");
  }
  assert.equal((await state()).found.length, 5);
  page.once("dialog", (d) => d.accept());
  await click("#progress");
  await click("#restart");
  assert.equal((await state()).found.length, 0);
  await click("#close");
  await click('[data-go="settings"]');
  await click("#pref2");
  await click("summary");
  await click("#lamps button");
  await page.waitForSelector("#windows:visible");
  await click("#close");
  await page.route("**/api/natal", (r) => r.abort());
  await page.addInitScript(() => {
    window.AudioContext = class {
      constructor() {
        throw Error("offline");
      }
    };
  });
  await page.reload();
  await page.waitForSelector("#retry");
  await click("#toggle");
  await page.waitForSelector("#notice:not(:empty)");
  await click("#enter");
  await click(".place");
  await fit();
  await page.focus("#tree");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  assert.equal((await state()).tree.items.at(-1)[1], 170);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Delete");
  assert.equal((await state()).tree.items.length, 8);
  await click("#reset");
  assert.equal((await state()).tree.items.length, 6);
  await click("#undo");
  assert.equal((await state()).tree.items.length, 8);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, "OK");
}
async function mobileBridge(browser) {
  const p = await browser.newPage({
    viewport: { width: 360, height: 760 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(5000);
  await p.addInitScript(() => {
    window.calls = [];
    window.ChristmasAndroid = {
      exportPng(name, data, share) {
        window.calls.push([name, data.substring(0, 22), share]);
      },
    };
  });
  await p.goto(url);
  await p.tap("#treeEntry");
  await p.tap("#export");
  await p.tap("#make");
  await p.fill("#message", "Feliz Natal!\nDa família");
  await p.tap("#png");
  await p.tap("#share");
  assert.deepEqual(
    await p.evaluate(() => window.calls),
    ["arvore", "cartao", "cartao"].map((n, i) => [
      n,
      "data:image/png;base64,",
      i === 2,
    ]),
  );
  await p.close();
  console.log("Ponte de PNG simulada OK");
}
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    await mobileBridge(b);
    for (const size of [
      [360, 760],
      [390, 844],
      [1366, 768],
    ])
      await flow(b, ...size);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
