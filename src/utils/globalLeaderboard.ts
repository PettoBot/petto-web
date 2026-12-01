import { getEnv } from './env';

export type GlobalBoard = 'richest' | 'xp';
export interface GlobalBoardEntry { rank: number; userId: string; name: string | null; username?: string | null; avatar: string | null; xp?: number; level?: number; balance?: number }
export interface GlobalBoardData {
  ok: true;
  board: GlobalBoard;
  page: number;
  pageSize: number;
  rows: GlobalBoardEntry[];
  topThree: GlobalBoardEntry[];
  total: number;
  totalValue: number;
  topThreeValue: number;
  cutoff: number;
  topTenCutoff?: number;
  levelRange?: { min: number; max: number };
  viewer: { visible: boolean; rank: number | null; value: number; level?: number; nextLevel?: number; xpToNextLevel?: number; levelXpCurrent?: number; levelXpNeeded?: number };
}

function apiConfig(context: any) {
  const url = getEnv(context, 'PETTO_BOT_API_URL')?.replace(/\/+$/, '');
  const key = getEnv(context, 'PETTO_BOT_API_SECRET');
  return url && key ? { url, headers: { 'X-Petto-Dashboard-Key': key, Accept: 'application/json', 'Content-Type': 'application/json' } } : null;
}

export async function getGlobalLeaderboard(context: any, userId: string, board: GlobalBoard, page = 1): Promise<GlobalBoardData | null> {
  const api = apiConfig(context);
  if (!api) return null;
  try {
    const response = await fetch(`${api.url}/api/public/global-leaderboard`, {
      method: 'POST',
      headers: api.headers,
      body: JSON.stringify({ userId, board, page }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.ok && Array.isArray(result.rows) ? result as GlobalBoardData : null;
  } catch {
    return null;
  }
}

export async function readGlobalLeaderboardVisibility(context: any, userId: string): Promise<boolean | null> {
  const api = apiConfig(context);
  if (!api) return null;
  try {
    const response = await fetch(`${api.url}/api/dashboard/global-leaderboard/privacy`, {
      method: 'POST',
      headers: api.headers,
      body: JSON.stringify({ userId }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.ok && typeof result.visible === 'boolean' ? result.visible : null;
  } catch {
    return null;
  }
}

export async function saveGlobalLeaderboardVisibility(context: any, userId: string, visible: boolean): Promise<boolean> {
  const api = apiConfig(context);
  if (!api) return false;
  try {
    const response = await fetch(`${api.url}/api/dashboard/global-leaderboard/privacy`, {
      method: 'POST',
      headers: api.headers,
      body: JSON.stringify({ userId, visible }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result?.ok === true && result.visible === visible;
  } catch {
    return false;
  }
}
