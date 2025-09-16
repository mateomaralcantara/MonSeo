import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');

// 👉 Usa un grupo válido aquí (debes estar unido desde la cuenta con la que hiciste login)
const groupUrls = [
  'https://www.facebook.com/groups/programacionavanzada', // ejemplo, cambia este
];

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  // Cargar cookies
  const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
  await page.setCookie(...cookies);

  for (const url of groupUrls) {
    console.log('📂 Visitando grupo:', url);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 120000 });

    try {
      await page.waitForSelector('[role="feed"]', { timeout: 15000 });

      const posts = await page.$$eval('[role="feed"] [data-ad-preview="message"]', nodes =>
        nodes.map(node => node.innerText).filter(Boolean)
      );

      const filename = `./data/posts-${Date.now()}.json`;
      fs.writeFileSync(filename, JSON.stringify(posts, null, 2));
      console.log(`✅ ${posts.length} publicaciones guardadas en: ${filename}`);
    } catch (err) {
      console.warn(`❌ No se pudo scrapear el grupo ${url}: ${err.message}`);
    }
  }

  await browser.close();
})();
