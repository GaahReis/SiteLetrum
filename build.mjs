// Fills src/index.html with site.config.json and writes dist/.
// Usage: node build.mjs [config file] [output folder]
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

const escapeHtml = (value) =>
  value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const isStoreUrl = (value) =>
  /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[\w.]+/.test(value);

const isAppStoreUrl = (value) =>
  /^https:\/\/apps\.apple\.com\/(?:[\w-]+\/)*id\d+/.test(value);

// A store without a public link shows a disabled button.
const storeButton = (name, url) => {
  const label = (text) =>
    `<svg class="icon" aria-hidden="true"><use href="#i-download"/></svg><span><small>${text}</small> ${name}</span>`;
  return url
    ? `<a class="store" href="${escapeHtml(url)}">${label('Baixar na')}</a>`
    : `<button class="store" type="button" disabled>${label('Em breve na')}</button>`;
};

export function render(template, config) {
  const { storeUrl = '', appStoreUrl = '', siteUrl = '', shareImage = '', supportUrl = '' } = config;
  if (storeUrl && !isStoreUrl(storeUrl)) {
    throw new Error('storeUrl precisa ser a ficha pública da Google Play.');
  }
  if (appStoreUrl && !isAppStoreUrl(appStoreUrl)) {
    throw new Error('appStoreUrl precisa ser a ficha pública da App Store.');
  }
  for (const key of ['privacyUrl', 'termsUrl', 'siteUrl', 'shareImage']) {
    if (config[key] && !config[key].startsWith('https://')) {
      throw new Error(`${key} precisa começar com https://`);
    }
  }
  if (supportUrl && !/^(https:\/\/|mailto:)/.test(supportUrl)) {
    throw new Error('supportUrl precisa começar com https:// ou mailto:');
  }
  if (config.indexable && !((storeUrl || appStoreUrl) && siteUrl && config.privacyUrl && config.termsUrl)) {
    throw new Error('Para indexar, preencha a loja, o endereço do site e as páginas legais.');
  }

  const values = {
    ...config,
    supportLabel: supportUrl.startsWith('mailto:') ? 'Enviar e-mail ao suporte' : 'Ajuda',
  };
  const flags = {
    store: Boolean(storeUrl || appStoreUrl),
    support: Boolean(supportUrl),
    privacy: Boolean(config.privacyUrl),
    terms: Boolean(config.termsUrl),
    site: Boolean(siteUrl),
    share: Boolean(siteUrl && shareImage),
    noindex: !config.indexable,
  };

  const stores = `<div class="stores">${storeButton('Google Play', storeUrl)}${storeButton('App Store', appStoreUrl)}</div>`;

  return template
    .replaceAll('<!-- stores -->', stores)
    .replace(/[ \t]*<!-- if:(\w+) -->\n([\s\S]*?)[ \t]*<!-- endif:\1 -->\n/g, (_, flag, body) => {
      if (!(flag in flags)) throw new Error(`Condição desconhecida: ${flag}`);
      return flags[flag] ? body : '';
    })
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (!values[key]) throw new Error(`Valor ausente na configuração: ${key}`);
      return escapeHtml(values[key]);
    });
}

export async function build(configFile = resolve(root, 'site.config.json'), out = resolve(root, 'dist')) {
  const src = resolve(root, 'src');
  const config = JSON.parse(await readFile(configFile, 'utf8'));
  const html = render(await readFile(resolve(src, 'index.html'), 'utf8'), config);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(src, out, { recursive: true, filter: (path) => basename(path) !== 'index.html' });
  await writeFile(resolve(out, 'index.html'), html);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [config, out] = process.argv.slice(2);
  console.log(`Página gerada em ${await build(config && resolve(config), out && resolve(out))}`);
}
