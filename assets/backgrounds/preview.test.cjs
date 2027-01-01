const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const root = require("path").resolve(__dirname, "../..");
  const srv = require("http").createServer((req, res) => {
    let path = req.url.split("?")[0];
    if (path.endsWith("/")) path += "index.html";
    if (
      !/^\/(assets\/backgrounds\/(index\.html|winter\.js|art\/[\w-]+\.png)|prototype\/output\/[\w-]+\.png)$/.test(
        path,
      )
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      path.endsWith(".png")
        ? "image/png"
        : path.endsWith("js")
          ? "text/javascript"
          : "text/html",
    );
    res.end(fs.readFileSync(root + path));
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  try {
    for (let online of [true, false]) {
      const p = await b.newPage({
          viewport: { width: 1380, height: 996 },
          reducedMotion: "reduce",
        }),
        errors = [];
      p.setDefaultTimeout(7400);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("requestfailed", (r) => errors.push(r.url().slice(0, 120)));
      await p.goto(
        online
          ? "http://127.0.0.1:" + srv.address().port + "/assets/backgrounds/#15"
          : require("node:url").pathToFileURL(
              root + "/review/Harbour-R15-R17.html",
            ).href,
      );
      await p.waitForFunction(() => current === 15);
      await p.click("#scale");
      await p.waitForFunction(() => show);
      const showRoom = async (n) => {
        await p.keyboard.press(({10:"0",11:"-",12:"=",13:"[",14:"]",15:";",16:",",17:"."})[n] || String(n));
        await p.waitForFunction((n) => current === n, n);
      };
      for (let n of online
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
        : [15, 16, 17]) {
        await showRoom(n);
        assert(
          await p.evaluate(
            () =>
              !moving &&
              document.querySelector("#screen canvas").width === 1672,
          ),
        );
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        );
        await p.keyboard.press("ArrowLeft");
        await p.keyboard.press("p");
        let diff = await p.evaluate(async () => {
          let ctx = document.querySelector("#screen canvas").getContext("2d"),
            read = () => ctx.getImageData(0, 0, 1672, 941).data;
          let a = read();
          await new Promise((r) => setTimeout(r, 440));
          let b = read();
          return a.reduce((n, v, i) => n + (b[i] !== v), 0);
        });
        assert(diff > 500);
        await p.keyboard.press("p");
        assert(await p.evaluate(() => !moving));
        console.log(online ? "hosted" : "offline", n, diff, "changed");
      }
      await p.setViewportSize({ width: 390, height: 750 });
      await p.locator("#pick").selectOption("16");
      await p.waitForFunction(() => current === 16);
      assert.equal(await p.locator("#pick option").count(), online ? 17 : 3);
      await p.click("#next");
      await p.waitForFunction(() => current === 17);
      await p.click("#next");
      await p.waitForFunction((n) => current === n, online ? 1 : 15);
      await p.click("#prev");
      await p.waitForFunction(() => current === 17);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (online) {
        await showRoom(3);
        await p.click("#closeup");
        await p.click("#print");
        assert(await p.evaluate(() => progress[3] === 84));
        await showRoom(7);
        assert(await p.locator("#actions").isHidden());
        await showRoom(4);
        assert.equal(await p.evaluate(() => progress[4]), 0);
      }
      assert.deepEqual(errors, []);
      console.log("room navigation, mobile, motion and Edwin OK");
      await p.close();
    }
  } finally {
    srv.close();
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
