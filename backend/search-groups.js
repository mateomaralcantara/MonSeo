// search-groups.js
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');
const palabraClave = 'Ocoa'; // Cambia por lo que quieras buscar
const salidaArchivo = `./data/grupos-${palabraClave.toLowerCase()}.json`;

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  if (fs.existsSync(cookiesPath)) {
    const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
    await page.setCookie(...cookies);
  }

  const urlBusqueda = `https://www.facebook.com/search/groups/?q=${encodeURIComponent(palabraClave)}`;
  await page.goto(urlBusqueda, { waitUntil: 'networkidle2' });

  console.log(`🔍 Buscando grupos relacionados con: ${palabraClave}`);

  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.scrollBy(0, window.innerHeight));
    await new Promise(res => setTimeout(res, 2000));
  }

  const grupos = await page.$$eval('a[href*="/groups/"]', anchors => {
    return anchors
      .map(a => ({
        nombre: a.innerText.trim(),
        url: a.href
      }))
      .filter(g => g.nombre && g.url.includes('/groups/'));
  });

  const unicos = Array.from(new Map(grupos.map(g => [g.url, g])).values());

  fs.mkdirSync('./data', { recursive: true });
  fs.writeFileSync(salidaArchivo, JSON.stringify(unicos, null, 2));

  console.log(`✅ Se guardaron ${unicos.length} grupos en: ${salidaArchivo}`);

  await browser.close();
})();
