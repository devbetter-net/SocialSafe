import type { CategoryId, PlatformId, PriorityLevel, SecurityGuide } from '../types/security';

/**
 * Strips Vietnamese diacritics and normalizes text for accent-insensitive search.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SearchFilterOptions {
  query: string;
  platformId: PlatformId | 'all';
  categoryId: CategoryId | 'all';
  priority: PriorityLevel | 'all';
  synonymGroups: string[][];
}

export interface ScoredGuide {
  guide: SecurityGuide;
  score: number;
  matchedTerms: string[];
}

export function searchAndFilterGuides(
  guides: SecurityGuide[],
  options: SearchFilterOptions
): ScoredGuide[] {
  const { query, platformId, categoryId, priority, synonymGroups } = options;

  const filteredByFacets = guides.filter((guide) => {
    if (platformId !== 'all' && guide.platformId !== platformId) return false;
    if (categoryId !== 'all' && guide.categoryId !== categoryId) return false;
    if (priority !== 'all' && guide.priority !== priority) return false;
    return true;
  });

  const normalizedQuery = normalizeVietnamese(query);
  if (!normalizedQuery) {
    return filteredByFacets.map((guide) => ({
      guide,
      score: guide.priority === 'essential' ? 3 : guide.priority === 'recommended' ? 2 : 1,
      matchedTerms: [],
    }));
  }

  const queryTokens = normalizedQuery.split(' ').filter((token) => token.length > 0);

  // Expand everyday Vietnamese synonyms (e.g., "hack nick" -> "chiem doat", "otp" -> "2fa")
  const expandedTerms = new Set<string>([normalizedQuery, ...queryTokens]);
  for (const group of synonymGroups) {
    const normalizedGroup = group.map((term) => normalizeVietnamese(term));
    const hasOverlap = normalizedGroup.some(
      (term) => normalizedQuery.includes(term) || queryTokens.some((t) => term.includes(t) && t.length >= 2)
    );
    if (hasOverlap) {
      for (const synonym of normalizedGroup) {
        expandedTerms.add(synonym);
      }
    }
  }

  const results: ScoredGuide[] = [];

  for (const guide of filteredByFacets) {
    const titleNorm = normalizeVietnamese(guide.title);
    const summaryNorm = normalizeVietnamese(guide.quickSummary);
    const whyNorm = normalizeVietnamese(guide.whyItMatters);
    const exampleNorm = normalizeVietnamese(guide.realWorldExample);
    const keywordsNorm = guide.keywords.map((k) => normalizeVietnamese(k));
    const stepsNorm = normalizeVietnamese(guide.steps.join(' '));
    const platformNorm = normalizeVietnamese(guide.platformId);

    let score = 0;
    const matchedTerms: string[] = [];

    // Direct phrase match
    if (titleNorm.includes(normalizedQuery)) {
      score += 40;
      matchedTerms.push(query.trim());
    }
    if (keywordsNorm.some((k) => k.includes(normalizedQuery))) {
      score += 32;
    }
    if (summaryNorm.includes(normalizedQuery)) {
      score += 20;
    }

    // Token and synonym match
    for (const term of expandedTerms) {
      if (term.length < 2) continue;
      let termScore = 0;
      if (titleNorm.includes(term)) termScore += 14;
      if (keywordsNorm.some((k) => k.includes(term))) termScore += 12;
      if (platformNorm === term) termScore += 10;
      if (summaryNorm.includes(term)) termScore += 8;
      if (whyNorm.includes(term) || exampleNorm.includes(term)) termScore += 5;
      if (stepsNorm.includes(term)) termScore += 4;

      if (termScore > 0) {
        score += termScore;
        if (!matchedTerms.includes(term)) {
          matchedTerms.push(term);
        }
      }
    }

    if (score > 0) {
      results.push({ guide, score, matchedTerms });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export const QUICK_SEARCH_SUGGESTIONS = [
  'Bật xác thực 2 lớp',
  'Nghi bị hack nick',
  'Link lừa đảo',
  'Ẩn số điện thoại',
  'Chặn tin nhắn lạ',
  'Bị gắn thẻ quảng cáo',
];
