import { g as getDashboardSession } from '../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getEnv } from '../../chunks/env_WnBvzCjc.mjs';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const HEX = /^#[0-9a-f]{6}$/i;
const SNOWFLAKE = /^\d{15,25}$/;
const MAX_FOLDERS = 24;
const MAX_GUILDS = 120;
const REDIS_PREFIX = "petto:web:rail-folders:";
const memoryStore = /* @__PURE__ */ new Map();
const redisMod = import('../../chunks/redisClient_LTb0mKe8.mjs').catch(() => null) ;
function sanitizeFolders(raw) {
  if (!Array.isArray(raw)) return [];
  const seenIds = /* @__PURE__ */ new Set();
  const claimedGuilds = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of raw) {
    if (out.length >= MAX_FOLDERS) break;
    if (!item || typeof item !== "object") continue;
    const obj = item;
    const id = typeof obj.id === "string" ? obj.id.trim().slice(0, 40) : "";
    const name = typeof obj.name === "string" ? obj.name.trim().slice(0, 32) : "";
    if (!id || !name || seenIds.has(id)) continue;
    seenIds.add(id);
    const color = typeof obj.color === "string" && HEX.test(obj.color.trim()) ? obj.color.trim().toLowerCase() : "#5865f2";
    const guildIds = [];
    if (Array.isArray(obj.guildIds)) {
      for (const gid of obj.guildIds) {
        if (guildIds.length >= MAX_GUILDS) break;
        const s = String(gid ?? "").trim();
        if (SNOWFLAKE.test(s) && !claimedGuilds.has(s)) {
          claimedGuilds.add(s);
          guildIds.push(s);
        }
      }
    }
    out.push({ id, name, color, guildIds });
  }
  return out;
}
async function readFromDb(astro, userId) {
  const url = getEnv(astro, "PETTO_BOT_API_URL");
  const key = getEnv(astro, "PETTO_BOT_API_SECRET");
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/global_stats?id=eq.${encodeURIComponent(`rail_folders:${userId}`)}&select=data&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, "X-Petto-Dashboard-Key": key, Accept: "application/json" },
      signal: AbortSignal.timeout(4e3)
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) return null;
    return sanitizeFolders(rows[0]?.data?.folders);
  } catch {
    return null;
  }
}
async function writeToDb(astro, userId, folders) {
  const url = getEnv(astro, "PETTO_BOT_API_URL");
  const key = getEnv(astro, "PETTO_BOT_API_SECRET");
  if (!url || !key) return false;
  try {
    const res = await fetch(`${url}/rest/v1/global_stats?on_conflict=id`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "X-Petto-Dashboard-Key": key,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify({ id: `rail_folders:${userId}`, data: { folders } }),
      signal: AbortSignal.timeout(4e3)
    });
    return res.ok;
  } catch {
    return false;
  }
}
async function loadFolders(astro, userId) {
  if (memoryStore.has(userId)) {
    return { folders: memoryStore.get(userId), hasSaved: true };
  }
  if (redisMod) {
    const mod = await redisMod;
    if (mod?.redisConfigured()) {
      const raw = await mod.redisRun((c) => c.get(REDIS_PREFIX + userId), null);
      if (raw) {
        try {
          const parsed = sanitizeFolders(JSON.parse(raw));
          memoryStore.set(userId, parsed);
          return { folders: parsed, hasSaved: true };
        } catch {
        }
      }
    }
  }
  const fromDb = await readFromDb(astro, userId);
  if (fromDb !== null) {
    memoryStore.set(userId, fromDb);
    return { folders: fromDb, hasSaved: true };
  }
  return { folders: [], hasSaved: false };
}
async function persistFolders(astro, userId, folders) {
  memoryStore.set(userId, folders);
  const tasks = [writeToDb(astro, userId, folders)];
  if (redisMod) {
    tasks.push(
      redisMod.then((mod) => {
        if (!mod?.redisConfigured()) return;
        return mod.redisRun((c) => c.set(REDIS_PREFIX + userId, JSON.stringify(folders)), null);
      })
    );
  }
  await Promise.allSettled(tasks);
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const GET = async (astro) => {
  const session = await getDashboardSession(astro);
  if (!session) return json({ error: "unauthorized" }, 401);
  const { folders, hasSaved } = await loadFolders(astro, session.userId);
  return json({ ok: true, folders, hasSaved });
};
const POST = async (astro) => {
  const session = await getDashboardSession(astro);
  if (!session) return json({ error: "unauthorized" }, 401);
  const origin = astro.request.headers.get("origin");
  if (origin && origin !== astro.url.origin) return json({ error: "forbidden" }, 403);
  const body = await astro.request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "bad_request" }, 400);
  const folders = sanitizeFolders(body.folders);
  await persistFolders(astro, session.userId, folders);
  return json({ ok: true, folders });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  POST,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
