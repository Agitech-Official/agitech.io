// llms.txt (spec https://llmstxt.org) generated at build time: the introduction and the main
// pages are hand-written below, the article lists come from the blog collection, so articles
// published weekly by agitech-content-watch appear on the next deploy.
// Root file = French first (default language), EN/NL listed in their own sections.
// URL scheme mirrors src/pages/[...slug].astro, en/[...slug].astro, nl/[...slug].astro:
// FR /{slug}/, EN /en/{slug}/, NL /nl/{slug sans suffixe -nl}/.
import type { APIRoute } from 'astro';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

const SITE = 'https://agitech.io';

const INTRO = `# Agitech

> Partenaire Odoo Silver basé en Belgique (bureaux à Bruxelles, Bouillon et Anvers). Agitech implémente, migre, soutient et héberge Odoo pour les entreprises belges.

Services : implémentation Odoo, migration de données, support Odoo, hosting et monitoring, développement sur mesure au forfait assisté par IA, Odoo connecté à Claude ou ChatGPT (MCP). Le site est disponible en français, anglais et néerlandais.
`;

const PAGES: [string, string, string][] = [
  ['Accueil (FR)', '/', "Présentation d'Agitech et de ses services"],
  ['Home (EN)', '/en/', 'English version of the home page'],
  ['Home (NL)', '/nl/', 'Nederlandse versie van de startpagina'],
  ['Implémentation Odoo', '/odoo-erp/', "Mise en place d'Odoo, de l'analyse à la mise en production"],
  ['Migration de données', '/migration/', "Reprise de données et migration vers Odoo"],
  ['Support Odoo', '/support/', 'Support et assistance sur Odoo'],
  ['Hosting & Monitoring', '/hosting-monitoring/', 'Hébergement et supervision des instances Odoo'],
  ['Développement au forfait assisté par IA', '/developpement-odoo-forfait/', 'Développements Odoo sur mesure à prix fixe'],
  ['Réalisations clients', '/business-cases/', 'Cas clients Odoo'],
  ['Contact', '/contact-us/', 'Prendre contact avec Agitech'],
];

const SECTIONS: [string, string, string, string, string][] = [
  ['fr', 'Articles (français)', '', '/blog/', 'Tous les articles'],
  ['en', 'Articles (English)', '/en', '/en/blog/', 'All articles'],
  ['nl', 'Artikelen (Nederlands)', '/nl', '/nl/blog/', 'Alle artikelen'],
];

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const link = (name: string, path: string, note?: string) =>
  `- [${oneLine(name)}](${SITE}${path})${note ? `: ${oneLine(note)}` : ''}`;

export const GET: APIRoute = async () => {
  const reader = createReader(process.cwd(), keystaticConfig);
  const posts = (
    await Promise.all(
      (await reader.collections.blog.list()).map(async (slug) => ({ slug, entry: await reader.collections.blog.read(slug) })),
    )
  )
    .filter((p) => p.entry)
    .sort((a, b) => (b.entry!.publishedAt ?? '').localeCompare(a.entry!.publishedAt ?? ''));

  const out = [INTRO, '## Pages principales', '', ...PAGES.map(([n, p, d]) => link(n, p, d)), ''];

  for (const [lang, heading, prefix, listPath, listNote] of SECTIONS) {
    out.push(`## ${heading}`, '', link(listNote, listPath));
    for (const { slug, entry } of posts.filter((p) => p.entry!.lang === lang)) {
      const urlSlug = lang === 'nl' ? slug.replace(/-nl$/, '') : slug;
      out.push(link(entry!.title, `${prefix}/${urlSlug}/`, entry!.excerpt));
    }
    out.push('');
  }

  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
