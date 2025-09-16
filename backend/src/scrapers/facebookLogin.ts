import puppeteer from 'puppeteer';
import fs from 'fs';
import * as path from 'path';


// 📁 Ruta absoluta al archivo de cookies en la carpeta raíz del proyecto
const cookiesPath = path.resolve(__dirname, '../../../data/cookies.json');

export async function facebookLogin() {
  const browser = await puppeteer.launch({
    headless: false,             // Mostrar navegador (para login manual)
    defaultViewport: null,       // Usar tamaño completo
    args: ['--start-maximized'], // Abrir ventana maximizada
  });

  const page = await browser.newPage();

  // ✅ Si hay cookies guardadas, las cargamos
  if (fs.existsSync(cookiesPath)) {
    const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
    await page.setCookie(...cookies);
    await page.goto('https://www.facebook.com');
    
    // ⏳ Espera breve para cargar sesión sin error de tipo
    await new Promise(resolve => setTimeout(resolve, 3000));
  } else {
    // 🔐 Login manual necesario
    await page.goto('https://www.facebook.com');
    console.log('🔑 Inicia sesión manualmente y presiona Enter para guardar las cookies...');
    await new Promise(resolve => process.stdin.once('data', resolve));

    const cookies = await page.cookies();
    fs.mkdirSync(path.dirname(cookiesPath), { recursive: true }); // Crear carpeta si no existe
    fs.writeFileSync(cookiesPath, JSON.stringify(cookies, null, 2));
    console.log('✅ Cookies guardadas correctamente.');
  }

  return page;
}
