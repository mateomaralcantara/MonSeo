// scrape-groups.js
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  // Carga cookies
  const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
  await page.setCookie(...cookies);

  await page.goto('https://www.facebook.com/groups/feed');

  console.log('🔍 Esperando que carguen los grupos...');
  await page.waitForSelector('a[href*="/groups/"]', { timeout: 10000 });

  const groupLinks = await page.$$eval('a[href*="/groups/"]', anchors =>
    anchors
      .map(a => a.href)
      .filter((href, i, arr) => href.includes('/groups/') && arr.indexOf(href) === i)
  );

  console.log('📋 Grupos encontrados:', groupLinks);
  fs.mkdirSync('./data', { recursive: true });
  fs.writeFileSync('./data/groups.json', JSON.stringify(groupLinks, null, 2));

  await browser.close();
})();
