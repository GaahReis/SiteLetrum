// Fills src/index.html with site.config.json and writes dist/.
// Usage: node build.mjs [config file] [output folder]
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

const escapeHtml = (value) =>
  value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const isStoreUrl = (value) =>
  /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[\w.]+/.test(value);

const isAppStoreUrl = (value) =>
  /^https:\/\/apps\.apple\.com\/(?:[\w-]+\/)*id\d+/.test(value);

const STORE_ICONS = { 'Google Play': 'i-google-play', 'App Store': 'i-app-store' };
const IN_STORE = { 'Google Play': 'no', 'App Store': 'na' };

// The links come from site.config.json. Before them, each store has a button that answers "em breve".
const storeLink = (name, url) =>
  `<a class="store" href="${escapeHtml(url)}"><svg class="icon" aria-hidden="true"><use href="#${STORE_ICONS[name]}"/></svg><span><small>Baixar ${IN_STORE[name]}</small> ${name}</span></a>`;

// The same features the page shows, for search and answer engines.
const FEATURES = [
  'Biblioteca com status de leitura e releituras',
  'Cronômetro com Tempo, Pomodoro, Páginas, Livre e Despertador',
  'Meta do dia e meta anual',
  'Anotações e citações',
  'Avaliação com estrelas, resenha e reações',
  'Ler junto, com comentários por capítulo e sem spoiler',
  'Conquistas de leitura',
];

const soonButton = (name) =>
  `<button class="store" type="button" data-soon="${name}"><svg class="icon" aria-hidden="true"><use href="#${STORE_ICONS[name]}"/></svg><span><small>Em breve ${IN_STORE[name]}</small> ${name}</span></button>`;

// Search engines read the app and the questions from here. No price, rating or download count.
const structuredData = (html, { siteUrl, shareImage, storeUrl, appStoreUrl, instagramUrl }) => {
  const plain = (value) => value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1];
  const site = { '@type': 'WebSite', name: 'Letrum', description, inLanguage: 'pt-BR', url: siteUrl };
  const app = {
    '@type': 'MobileApplication',
    name: 'Letrum',
    description,
    applicationCategory: 'LifestyleApplication',
    featureList: FEATURES,
    operatingSystem: 'Android, iOS',
    inLanguage: 'pt-BR',
    ...(siteUrl && { url: siteUrl }),
    ...(shareImage && { image: shareImage }),
    ...(instagramUrl && { sameAs: [instagramUrl] }),
    ...((storeUrl || appStoreUrl) && { installUrl: storeUrl || appStoreUrl }),
  };
  const questions = [...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(
    ([, name, text]) => ({ '@type': 'Question', name: plain(name), acceptedAnswer: { '@type': 'Answer', text: plain(text) } }),
  );
  const graph = [...(siteUrl ? [site] : []), app, ...(questions.length ? [{ '@type': 'FAQPage', mainEntity: questions }] : [])];
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
};

export function render(template, config) {
  const { storeUrl = '', appStoreUrl = '', siteUrl = '', shareImage = '', supportUrl = '', contactEmail = '' } = config;
  if (storeUrl && !isStoreUrl(storeUrl)) {
    throw new Error('storeUrl precisa ser a ficha pública do Google Play.');
  }
  if (appStoreUrl && !isAppStoreUrl(appStoreUrl)) {
    throw new Error('appStoreUrl precisa ser a ficha pública da App Store.');
  }
  for (const key of ['betaUrl', 'instagramUrl', 'amazonUrl', 'telegramUrl', 'privacyUrl', 'termsUrl', 'siteUrl', 'shareImage']) {
    if (config[key] && !config[key].startsWith('https://')) {
      throw new Error(`${key} precisa começar com https://`);
    }
  }
  // Without the tag the visit is not counted, and the page would still say it is an affiliate link.
  if (config.amazonUrl && !new URL(config.amazonUrl).searchParams.get('tag')) {
    throw new Error('amazonUrl precisa ter o código de afiliado (tag=).');
  }
  if (supportUrl && !/^(https:\/\/|mailto:)/.test(supportUrl)) {
    throw new Error('supportUrl precisa começar com https:// ou mailto:');
  }
  if (contactEmail && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(contactEmail)) {
    throw new Error('contactEmail precisa ser um endereço de e-mail.');
  }
  if (config.indexable && !siteUrl) {
    throw new Error('Para indexar, preencha o endereço do site.');
  }
  if (config.indexable && (storeUrl || appStoreUrl) && !(config.privacyUrl && config.termsUrl)) {
    throw new Error('Para indexar com link de loja, preencha as páginas legais.');
  }

  const values = {
    ...config,
    supportLabel: supportUrl.startsWith('mailto:') ? 'Enviar e-mail ao suporte' : 'Ajuda',
  };
  const flags = {
    store: Boolean(storeUrl || appStoreUrl || config.betaUrl),
    nostore: !(storeUrl || appStoreUrl || config.betaUrl),
    support: Boolean(supportUrl),
    contact: Boolean(contactEmail),
    instagram: Boolean(config.instagramUrl),
    amazon: Boolean(config.amazonUrl),
    telegram: Boolean(config.telegramUrl),
    offers: Boolean(config.amazonUrl || config.telegramUrl),
    privacy: Boolean(config.privacyUrl),
    terms: Boolean(config.termsUrl),
    site: Boolean(siteUrl),
    share: Boolean(siteUrl && shareImage),
    noindex: !config.indexable,
    index: Boolean(config.indexable),
    verified: Boolean(config.googleVerification),
  };

  const links = [
    config.betaUrl && `<a class="button" href="${escapeHtml(config.betaUrl)}" data-beta>Participar do beta</a>`,
    storeUrl && storeLink('Google Play', storeUrl),
    appStoreUrl && storeLink('App Store', appStoreUrl),
  ].filter(Boolean);
  const soon = [soonButton('Google Play'), soonButton('App Store'), '<p class="soon" role="status"></p>'];
  const stores = `<div class="stores">${(links.length ? links : soon).join('')}</div>`;

  // A condition can hold another one.
  const choose = (text) => text.replace(/[ \t]*<!-- if:(\w+) -->\n([\s\S]*?)[ \t]*<!-- endif:\1 -->\n/g, (_, flag, body) => {
    if (!(flag in flags)) throw new Error(`Condição desconhecida: ${flag}`);
    return flags[flag] ? choose(body) : '';
  });
  const html = choose(template.replaceAll('<!-- stores -->', stores))
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (!values[key]) throw new Error(`Valor ausente na configuração: ${key}`);
      return escapeHtml(values[key]);
    });
  return html.replace('<!-- structured-data -->', () => structuredData(html, config));
}

// The address of each style, script and image carries a version, so that a new release never mixes with files the browser kept.
async function versionOf(src) {
  const hash = createHash('sha256');
  for (const folder of ['css', 'images', 'js']) {
    for (const name of (await readdir(resolve(src, folder))).sort()) hash.update(name).update(await readFile(resolve(src, folder, name)));
  }
  return hash.digest('hex').slice(0, 10);
}

export async function build(configFile = resolve(root, 'site.config.json'), out = resolve(root, 'dist')) {
  const src = resolve(root, 'src');
  const config = JSON.parse(await readFile(configFile, 'utf8'));
  const version = await versionOf(src);
  // The contact page exists only with an address to receive the messages.
  const pages = ['index.html', ...(config.contactEmail ? ['contato.html'] : [])];
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(src, out, { recursive: true, filter: (path) => !path.endsWith('.html') });
  for (const name of pages) {
    const html = render(await readFile(resolve(src, name), 'utf8'), config);
    await writeFile(resolve(out, name), html.replace(/((?:src|href)="(?:css|images|js)\/[^"?#]+)"/g, `$1?v=${version}"`));
  }
  // While the page has noindex, robots must still let crawlers in to read it. The sitemap waits for the indexing.
  const sitemap = config.indexable ? new URL('sitemap.xml', config.siteUrl).href : '';
  await writeFile(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\n${sitemap && `Sitemap: ${sitemap}\n`}`);
  if (sitemap) {
    await writeFile(
      resolve(out, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((name) => `<url><loc>${escapeHtml(config.siteUrl + (name === 'index.html' ? '' : name))}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('')}</urlset>\n`,
    );
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [config, out] = process.argv.slice(2);
  console.log(`Página gerada em ${await build(config && resolve(config), out && resolve(out))}`);
}
