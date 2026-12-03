// Petto Motor GP1 — Geometry Petto (Web counterpart for Geometry Dash engine in Rust WASM).

export const ENGINE_ID = 'GP1' as const;
export const ENGINE_NAME = 'Geometry Petto' as const;
export const ENGINE_VERSION = 1 as const;
export const ENGINE_RUNTIME = 'rust-wasm' as const;

const DIFF_URL_KEY: Record<string, string> = {
  Auto: 'auto', Easy: 'easy', Normal: 'normal', Hard: 'hard', Harder: 'harder', Insane: 'insane',
  'Easy Demon': 'easyDemon', 'Medium Demon': 'mediumDemon', 'Hard Demon': 'hardDemon',
  'Insane Demon': 'insaneDemon', 'Extreme Demon': 'extremeDemon', NA: 'na',
};

export function buildDiffIconUrl(level: {
  mythic?: boolean;
  legendary?: boolean;
  epic?: boolean;
  featured?: boolean;
  difficulty?: string;
  coins?: number;
  verifiedCoins?: boolean;
  stars?: number;
}): string {
  const typeStr = level.mythic ? 'mythic' : level.legendary ? 'legendary' : level.epic ? 'epic' : level.featured ? 'feature' : 'none';
  const diffKey = DIFF_URL_KEY[level.difficulty ?? ''] || 'na';
  const coins = Number(level.coins ?? 0);
  const coinStr = coins > 0 ? `${coins}${level.verifiedCoins ? 'v' : 'u'}` : 'none';
  const stars = Number(level.stars ?? 0);
  const ratingStr = stars > 0 ? `${stars}s` : 'none';
  return `https://autonick.github.io/diff-faces/levels/${typeStr}/${diffKey}/${coinStr}/${ratingStr}.png`;
}
