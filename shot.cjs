const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:8931/", { waitUntil: "networkidle" });
  // progressively scroll to trigger native lazy-loading of below-fold images
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => {
        y += 700;
        window.scrollTo(0, y);
        if (y < document.body.scrollHeight) setTimeout(step, 70);
        else resolve();
      };
      step();
    });
  });
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, 0));
  // force all reveals visible for the screenshot
  await page.evaluate(() => {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
    document.querySelectorAll(".big-reveal .w").forEach(el => { el.style.opacity = 1; el.style.transform = "none"; });
    document.querySelectorAll("details").forEach(d => d.open = false);
    document.querySelector(".faq-list details").open = true;
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "shot-full.png", fullPage: true });
  await page.screenshot({ path: "shot-hero.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "shot-mobile.png" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  console.log("done", errors);
  await browser.close();
})();
