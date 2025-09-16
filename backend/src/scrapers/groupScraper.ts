import { facebookLogin } from './facebookLogin';

export async function searchGroups(keyword: string): Promise<string[]> {
  const page = await facebookLogin();

  // Ir a la búsqueda de grupos
  await page.goto(`https://www.facebook.com/search/groups/?q=${encodeURIComponent(keyword)}`, {
    waitUntil: 'networkidle2',
  });

  // Esperar que carguen resultados
  await page.waitForSelector('a[href*="/groups/"]', { timeout: 15000 });

  // Extraer URLs de grupos
  const groups = await page.$$eval('a[href*="/groups/"]', anchors =>
    anchors.map(a => a.href).filter(link => link.includes('/groups/'))
  );

  console.log(`🔍 Grupos encontrados: ${groups.length}`);
  return [...new Set(groups)];
}
