import type { ProductRecord } from './seed.js';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'into', 'are',
  'was', 'were', 'has', 'have', 'had', 'not', 'but', 'all', 'any', 'can',
  'per', 'off', 'out', 'use', 'used', 'using', 'while', 'when', 'more', 'most',
  'than', 'then', 'only', 'both', 'each', 'also', 'very', 'just', 'over', 'one',
  'two', 'without', 'keeps', 'built', 'made', 'grade', 'series', '7', 'primee',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function buildDocumentTokens(product: ProductRecord): string[] {
  const parts = [
    product.name,
    product.name, // higher weight for title terms
    product.category,
    product.brand,
    product.tagline,
    product.description,
    ...(product.highlights ?? []),
    ...product.devices,
    ...product.specs.map((s) => `${s.label} ${s.value}`),
  ];
  return tokenize(parts.join(' '));
}

export interface NlpRecommendation {
  product: ProductRecord;
  score: number;
  matchPct: number;
  matchedTerms: string[];
}

/**
 * Computes TF-IDF cosine similarity across all catalog products stored in SQLite
 * and returns the top N most semantically related recommendations.
 */
export function recommendProductsNlp(
  target: ProductRecord,
  catalog: ProductRecord[],
  limit = 4
): NlpRecommendation[] {
  const docs = new Map<string, string[]>();
  const df = new Map<string, number>();

  for (const item of catalog) {
    const tokens = buildDocumentTokens(item);
    docs.set(item.id, tokens);
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const totalDocs = Math.max(1, catalog.length);

  function toTfIdfVector(tokens: string[]): Map<string, number> {
    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    const vec = new Map<string, number>();
    const len = Math.max(1, tokens.length);
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((totalDocs + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      vec.set(term, (count / len) * idf);
    }
    return vec;
  }

  function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): {
    sim: number;
    shared: { term: string; weight: number }[];
  } {
    let dot = 0;
    let magA = 0;
    let magB = 0;
    const shared: { term: string; weight: number }[] = [];

    for (const [term, wA] of a.entries()) {
      magA += wA * wA;
      const wB = b.get(term);
      if (wB) {
        const contrib = wA * wB;
        dot += contrib;
        shared.push({ term, weight: contrib });
      }
    }
    for (const wB of b.values()) {
      magB += wB * wB;
    }

    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return {
      sim: denom > 0 ? dot / denom : 0,
      shared: shared.sort((x, y) => y.weight - x.weight),
    };
  }

  const targetVec = toTfIdfVector(docs.get(target.id) ?? buildDocumentTokens(target));
  const results: NlpRecommendation[] = [];

  for (const candidate of catalog) {
    if (candidate.id === target.id) continue;
    const candVec = toTfIdfVector(docs.get(candidate.id) ?? []);
    const { sim, shared } = cosineSimilarity(targetVec, candVec);

    // Light boost for shared device ecosystem (complementary accessories)
    const sharedDevices = candidate.devices.filter((d) => target.devices.includes(d)).length;
    const deviceBoost = Math.min(0.18, sharedDevices * 0.06);
    const combined = Math.min(0.99, sim + deviceBoost);
    const matchPct = Math.max(35, Math.min(98, Math.round(combined * 100)));

    results.push({
      product: candidate,
      score: combined,
      matchPct,
      matchedTerms: shared.slice(0, 3).map((s) => s.term),
    });
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
