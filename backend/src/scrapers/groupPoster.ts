import { facebookLogin } from './facebookLogin';

export async function postToGroup(groupUrl: string, message: string): Promise<void> {
  const page = await facebookLogin();

  console.log(`🔗 Abriendo grupo: ${groupUrl}`);
  await page.goto(groupUrl, { waitUntil: 'networkidle2' });

  // Esperar campo de texto del post
  await page.waitForSelector('[contenteditable="true"]', { timeout: 15000 });

  // Escribir mensaje
  await page.type('[contenteditable="true"]', message, { delay: 50 });

  // Presionar Enter para publicar (puede variar según UI)
  await page.keyboard.press('Enter');

  console.log(`✅ Publicación enviada en: ${groupUrl}`);
}
