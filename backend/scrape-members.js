// scrape-members.js
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.resolve('./data/cookies.json');

// 👉 Cambia esta URL por el grupo real al que estás unido
const groupUrl = 'https://www.facebook.com/groups/programacionavanzada/members';
const outputFile = './data/perfiles-miembros.json';

(async () => {
  const browser = await puppeteer.launch({ headless: false, defaultViewport: null });
  const page = await browser.newPage();

  // Cargar cookies de sesión
  const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
  await page.setCookie(...cookies);

  console.log('🧭 Entrando al grupo...');
  await page.goto(groupUrl, { waitUntil: 'networkidle2' });

  console.log('🔃 Scrolleando para cargar miembros...');
  for (let i = 0; i < 15; i++) {
    await page.evaluate(() => window.scrollBy(0, window.innerHeight));
    await new Promise(res => setTimeout(res, 1500));
  }

  console.log('📋 Buscando perfiles visibles...');

  const perfiles = await page.$$eval('a', anchors =>
    anchors
      .map(a => ({
        nombre: a.innerText.trim(),
        perfil: a.href
      }))
      .filter(m =>
        m.nombre &&
        m.perfil.includes('facebook.com') &&
        !m.perfil.includes('/groups/') &&
        !m.perfil.includes('/pages/') &&
        !m.perfil.includes('/events/') &&
        !m.perfil.includes('/watch/') &&
        !m.perfil.includes('/marketplace/') &&
        !m.perfil.includes('?ref=') &&
        !m.perfil.includes('/stories/') &&
        m.perfil.length < 100
      )
  );

  fs.mkdirSync('./data', { recursive: true });
  fs.writeFileSync(outputFile, JSON.stringify(perfiles, null, 2));

  console.log(`✅ ${perfiles.length} perfiles guardados en ${outputFile}`);
  console.log('🔚 Proceso terminado.');

  await browser.close();
})();
