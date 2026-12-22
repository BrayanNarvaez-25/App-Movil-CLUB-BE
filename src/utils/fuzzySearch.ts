function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function editDistance(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function matchesFuzzyQuery(haystack: string, query: string): boolean {
  const cleanQuery = normalizeText(query).trim();
  if (!cleanQuery) return true;
  const cleanHaystack = normalizeText(haystack);
  if (cleanHaystack.includes(cleanQuery)) return true;

  const queryTokens = cleanQuery.split(/\s+/).filter(Boolean);
  const words = cleanHaystack.split(/[^a-z0-9]+/).filter(Boolean);

  return queryTokens.every((token) => {
    if (cleanHaystack.includes(token)) return true;
    const maxDist = token.length <= 4 ? 1 : 2;
    return words.some((word) => {
      if (Math.abs(word.length - token.length) > maxDist) return false;
      return editDistance(word, token) <= maxDist;
    });
  });
}
