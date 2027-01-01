// Fills src/index.html with site.config.json and writes dist/.
// Usage: node build.mjs [config file] [output folder]
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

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
  'Leitura conjunta em dupla, com comentários por capítulo e sem spoiler',
  'Biblioteca com status de leitura e releituras',
  'Cronômetro com Tempo, Pomodoro, Páginas, Livre e Despertador',
  'Meta do dia e meta anual',
  'Diário com anotações e citações',
  'Avaliação com estrelas, resenha e reações',
  'Conquistas de leitura',
  'Importação da biblioteca do Goodreads',
  'Controle de livros emprestados',
];

const soonButton = (name) =>
  `<button class="store" type="button" data-soon="${name}"><svg class="icon" aria-hidden="true"><use href="#${STORE_ICONS[name]}"/></svg><span><small>Em breve ${IN_STORE[name]}</small> ${name}</span></button>`;

const plain = (value) => value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const questionsOf = (html) => {
  const questions = [...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(
    ([, name, text]) => ({ '@type': 'Question', name: plain(name), acceptedAnswer: { '@type': 'Answer', text: plain(text) } }),
  );
  return questions.length ? [{ '@type': 'FAQPage', mainEntity: questions }] : [];
};

// Search engines read who makes the app, the app and the questions from here. No rating or download count.
const homeData = (html, { siteUrl, shareImage, storeUrl, appStoreUrl, instagramUrl, contactEmail }) => {
  const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1];
  const publisher = siteUrl && { publisher: { '@id': `${siteUrl}#organizacao` } };
  const stores = [storeUrl, appStoreUrl].filter(Boolean);
  const organization = {
    '@type': 'Organization',
    '@id': `${siteUrl}#organizacao`,
    name: 'Letrum',
    url: siteUrl,
    logo: `${siteUrl}images/apple-touch-icon.png`,
    ...(contactEmail && { email: contactEmail }),
    ...(instagramUrl && { sameAs: [instagramUrl] }),
  };
  const site = { '@type': 'WebSite', '@id': `${siteUrl}#site`, name: 'Letrum', description, inLanguage: 'pt-BR', url: siteUrl, ...publisher };
  const app = {
    '@type': 'MobileApplication',
    ...(siteUrl && { '@id': `${siteUrl}#app` }),
    name: 'Letrum',
    description,
    disambiguatingDescription: 'App brasileiro de acompanhamento de leitura. Não é leitor de e-books.',
    applicationCategory: 'LifestyleApplication',
    featureList: FEATURES,
    operatingSystem: 'Android, iOS',
    inLanguage: 'pt-BR',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    ...(siteUrl && { url: siteUrl }),
    ...(shareImage && { image: shareImage }),
    ...(stores.length && { installUrl: stores[0], sameAs: stores }),
    ...publisher,
  };
  return [...(siteUrl ? [organization, site] : []), app, ...questionsOf(html)];
};

// The other pages point to the app and to the site described in the home page.
const pageData = (html, { siteUrl }, name, updated) => {
  if (!siteUrl) return questionsOf(html);
  const url = siteUrl + name;
  const heading = plain(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)[1]);
  return [
    {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: /<title>(.*?)<\/title>/.exec(html)[1],
      description: /<meta name="description" content="([^"]+)"/.exec(html)[1],
      inLanguage: 'pt-BR',
      ...(updated && { dateModified: updated }),
      isPartOf: { '@id': `${siteUrl}#site` },
      about: { '@id': `${siteUrl}#app` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: heading, item: url },
      ],
    },
    ...questionsOf(html),
  ];
};

const structuredData = (html, config, name, updated) => {
  const graph = name === 'index.html' ? homeData(html, config) : pageData(html, config, name, updated);
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
};

export function render(template, config, name = 'index.html', updated = '') {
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
  return html.replace('<!-- structured-data -->', () => structuredData(html, config, name, updated));
}

// The address of each style, script and image carries a version, so that a new release never mixes with files the browser kept.
async function versionOf(src) {
  const hash = createHash('sha256');
  for (const folder of ['css', 'images', 'js']) {
    for (const name of (await readdir(resolve(src, folder))).sort()) hash.update(name).update(await readFile(resolve(src, folder, name)));
  }
  return hash.digest('hex').slice(0, 10);
}

// The day of the last commit that changed the page. Without the history, the date is left out instead of guessed.
async function updatedOn(file) {
  const { stdout } = await promisify(execFile)('git', ['log', '-1', '--format=%cs', '--', file], { cwd: root }).catch(() => ({ stdout: '' }));
  return stdout.trim();
}

export async function build(configFile = resolve(root, 'site.config.json'), out = resolve(root, 'dist')) {
  const src = resolve(root, 'src');
  const config = JSON.parse(await readFile(configFile, 'utf8'));
  const version = await versionOf(src);
  // The contact page exists only with an address to receive the messages.
  const pages = ['index.html', 'ler-junto.html', ...(config.contactEmail ? ['contato.html'] : [])];
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(src, out, { recursive: true, filter: (path) => !/\.(html|txt)$/.test(path) });
  const updated = Object.fromEntries(await Promise.all(pages.map(async (name) => [name, await updatedOn(`src/${name}`)])));
  for (const name of pages) {
    const html = render(await readFile(resolve(src, name), 'utf8'), config, name, updated[name]);
    await writeFile(resolve(out, name), html.replace(/((?:src|href)="(?:css|images|js)\/[^"?#]+)"/g, `$1?v=${version}"`));
  }
  // While the page has noindex, robots must still let crawlers in to read it. The sitemap waits for the indexing.
  const sitemap = config.indexable ? new URL('sitemap.xml', config.siteUrl).href : '';
  await writeFile(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\n${sitemap && `Sitemap: ${sitemap}\n`}`);
  if (sitemap) {
    await writeFile(resolve(out, 'llms.txt'), render(await readFile(resolve(src, 'llms.txt'), 'utf8'), config));
    await writeFile(
      resolve(out, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((name) => `<url><loc>${escapeHtml(config.siteUrl + (name === 'index.html' ? '' : name))}</loc>${updated[name] && `<lastmod>${updated[name]}</lastmod>`}</url>`).join('')}</urlset>\n`,
    );
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [config, out] = process.argv.slice(2);
  console.log(`Página gerada em ${await build(config && resolve(config), out && resolve(out))}`);
}
