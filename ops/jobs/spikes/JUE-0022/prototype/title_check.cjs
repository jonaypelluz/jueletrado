// Prototype check (JUE-0022): title/description in served HTML vs after hydration. Usage: node title_check.cjs <url>
const puppeteer = require('puppeteer-core');

(async () => {
    const url = process.argv[2];
    const raw = await (await fetch(url)).text();
    const browser = await puppeteer.launch({
        executablePath: '/usr/bin/chromium',
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--headless=new'],
    });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));
    const after = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content,
        lang: document.documentElement.lang,
    }));
    console.log(JSON.stringify({
        url,
        servedTitle: (raw.match(/<title>([^<]*)<\/title>/) || [])[1],
        servedLang: (raw.match(/<html lang="([^"]+)"/) || [])[1],
        afterHydration: after,
    }, null, 1));
    await browser.close();
})();
