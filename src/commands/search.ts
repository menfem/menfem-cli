// ABOUTME: `menfem search` — knowledge base + published articles in one query
// ABOUTME: KB results carry topic + canonical URL; article results carry slug + publish date

import { BASE_URL, callTool } from '../api.js';

interface KbResult {
  title: string;
  kind: string;
  topicName?: string;
  url: string;
}

interface KbResponse {
  count: number;
  results: KbResult[];
}

interface Article {
  title: string;
  slug: string;
  publishedAt?: string | null;
  excerpt?: string | null;
}

interface ArticlesResponse {
  count: number;
  articles: Article[];
}

export async function search(query: string, opts: { json: boolean }): Promise<string> {
  const [kb, articles] = await Promise.all([
    callTool<KbResponse>('searchKb', { query }),
    callTool<ArticlesResponse>('findArticles', { query }),
  ]);

  if (opts.json) return JSON.stringify({ query, kb, articles }, null, 2);

  const sections: string[] = [];
  if (kb.count > 0) {
    sections.push(
      `Knowledge base (${kb.count}):\n` +
        kb.results
          .map((r) => `  - ${r.title} [${r.kind}${r.topicName ? ` · ${r.topicName}` : ''}]\n    ${r.url}`)
          .join('\n')
    );
  }
  if (articles.count > 0) {
    sections.push(
      `Articles (${articles.count}):\n` +
        articles.articles
          .map((a) => `  - ${a.title}${a.publishedAt ? ` (${a.publishedAt.slice(0, 10)})` : ''}\n    ${BASE_URL}/articles/${a.slug}`)
          .join('\n')
    );
  }
  if (sections.length === 0) {
    return `Nothing found for "${query}". The knowledge base atlas: ${BASE_URL}/kb`;
  }
  return sections.join('\n\n');
}
