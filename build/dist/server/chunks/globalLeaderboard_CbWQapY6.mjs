import { g as getEnv } from './env_WnBvzCjc.mjs';

function apiConfig(context) {
  const url = getEnv(context, "PETTO_BOT_API_URL")?.replace(/\/+$/, "");
  const key = getEnv(context, "PETTO_BOT_API_SECRET");
  return url && key ? { url, headers: { "X-Petto-Dashboard-Key": key, Accept: "application/json", "Content-Type": "application/json" } } : null;
}
async function getGlobalLeaderboard(context, userId, board, page = 1) {
  const api = apiConfig(context);
  if (!api) return null;
  try {
    const response = await fetch(`${api.url}/api/public/global-leaderboard`, {
      method: "POST",
      headers: api.headers,
      body: JSON.stringify({ userId, board, page }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.ok && Array.isArray(result.rows) ? result : null;
  } catch {
    return null;
  }
}
async function readGlobalLeaderboardVisibility(context, userId) {
  const api = apiConfig(context);
  if (!api) return null;
  try {
    const response = await fetch(`${api.url}/api/dashboard/global-leaderboard/privacy`, {
      method: "POST",
      headers: api.headers,
      body: JSON.stringify({ userId }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.ok && typeof result.visible === "boolean" ? result.visible : null;
  } catch {
    return null;
  }
}
async function saveGlobalLeaderboardVisibility(context, userId, visible) {
  const api = apiConfig(context);
  if (!api) return false;
  try {
    const response = await fetch(`${api.url}/api/dashboard/global-leaderboard/privacy`, {
      method: "POST",
      headers: api.headers,
      body: JSON.stringify({ userId, visible }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result?.ok === true && result.visible === visible;
  } catch {
    return false;
  }
}

export { getGlobalLeaderboard as g, readGlobalLeaderboardVisibility as r, saveGlobalLeaderboardVisibility as s };
