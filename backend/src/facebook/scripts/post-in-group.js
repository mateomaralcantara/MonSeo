// post-in-group.js
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');
const groupUrl = 'https://www.facebook.com/groups/TU_GRUPO_AQUI'; // Cambia por el grupo

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
  await page.setCookie(...cookies);

  await page.goto(groupUrl, { waitUntil: 'networkidle2' });
  await page.waitForTimeout(4000);

  const mensaje = '🚀 ¡Publicación automatizada desde MonSeo! #IA';

  // Esperar y escribir publicación
  await page.waitForSelector('[role="textbox"]', { timeout: 10000 });
  await page.click('[role="textbox"]');
  await page.keyboard.type(mensaje);
  await page.waitForTimeout(1000);

  // Botón de publicar
  const buttons = await page.$x("//span[contains(text(), 'Publicar') or contains(text(), 'Post')]");
  if (buttons.length > 0) {
    await buttons[0].click();
    console.log('✅ Publicación enviada');
  } else {
    console.log('❌ No se encontró el botón de publicar');
  }

  await browser.close();
})();
