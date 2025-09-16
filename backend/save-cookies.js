import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');

(async () => {
  const browser = await puppeteer.launch({ headless: false }); // Modo visible
  const page = await browser.newPage();
  await page.goto('https://www.facebook.com/login', { waitUntil: 'networkidle2' });

  console.log('🔐 Inicia sesión manualmente en Facebook (tienes 2 minutos)...');
  await new Promise(resolve => setTimeout(resolve, 120000)); // 2 minutos

  const cookies = await page.cookies();
  fs.mkdirSync('./data', { recursive: true });
  fs.writeFileSync(cookiesPath, JSON.stringify(cookies, null, 2));
  console.log('✅ Cookies guardadas en:', cookiesPath);

  await browser.close();
})();
