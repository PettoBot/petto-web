import { g as getEnv } from './env_WnBvzCjc.mjs';

const FORM_BRAND_THEMES = {
  peach: { label: "Peach", accent: "#f0a88f" },
  blurple: { label: "Blurple", accent: "#5865f2" },
  mint: { label: "Mint", accent: "#6ee7b7" },
  sky: { label: "Sky", accent: "#38bdf8" },
  amber: { label: "Amber", accent: "#fbbf24" },
  rose: { label: "Rose", accent: "#fb7185" }
};
const DEFAULT_FORM_BRAND = {
  name: "",
  tagline: "",
  banner_url: "",
  icon_url: "",
  theme: "peach",
  accent: "",
  background: "default",
  embed_title: "",
  embed_description: "",
  embed_image: "",
  embed_color: "",
  embed_thumbnail: false
};
function normalizeBrandImageUrl(raw) {
  const clean = String(raw ?? "").trim().slice(0, 500);
  if (!clean) return "";
  const imgur = /^https?:\/\/(?:www\.|m\.)?imgur\.com\/([a-zA-Z0-9]{5,12})\/?$/i.exec(clean);
  if (imgur) return `https://i.imgur.com/${imgur[1]}.png`;
  return /^https?:\/\/\S+$/i.test(clean) ? clean : "";
}
function cleanHex(raw) {
  const s = String(raw ?? "").trim();
  return /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : "";
}
function hexToInt(hex) {
  return /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : null;
}
function normalizeFormBrand(raw) {
  const b = raw && typeof raw === "object" ? raw : {};
  const theme = FORM_BRAND_THEMES[String(b.theme ?? "")] ? String(b.theme) : "peach";
  const bg = ["default", "solid", "gradient", "aurora", "waves"].includes(String(b.background ?? "")) ? String(b.background) : "default";
  return {
    name: String(b.name ?? "").trim().slice(0, 60),
    tagline: String(b.tagline ?? "").trim().slice(0, 120),
    banner_url: normalizeBrandImageUrl(b.banner_url),
    icon_url: normalizeBrandImageUrl(b.icon_url),
    theme,
    accent: cleanHex(b.accent),
    background: bg,
    embed_title: String(b.embed_title ?? "").trim().slice(0, 90),
    embed_description: String(b.embed_description ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 240),
    embed_image: normalizeBrandImageUrl(b.embed_image),
    embed_color: cleanHex(b.embed_color),
    embed_thumbnail: Boolean(b.embed_thumbnail)
  };
}
const brandCache = /* @__PURE__ */ new Map();
const BRAND_TTL_MS = 6e4;
async function loadFormBrand(context, guildId) {
  if (!/^\d{15,25}$/.test(guildId)) return { ...DEFAULT_FORM_BRAND };
  const cached = brandCache.get(guildId);
  if (cached && Date.now() - cached.at < BRAND_TTL_MS) return cached.value;
  const apiUrl = getEnv(context, "PETTO_BOT_API_URL");
  const apiKey = getEnv(context, "PETTO_BOT_API_SECRET");
  if (!apiUrl || !apiKey) return { ...DEFAULT_FORM_BRAND };
  try {
    const key = `forms_brand:${guildId}`;
    const res = await fetch(`${apiUrl}/rest/v1/global_stats?key=eq.${encodeURIComponent(key)}&select=value`, {
      headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(3e3)
    });
    if (!res.ok) return { ...DEFAULT_FORM_BRAND };
    const rows = await res.json().catch(() => []);
    const parsed = rows[0]?.value ? JSON.parse(String(rows[0].value)) : null;
    const normalized = normalizeFormBrand(parsed);
    brandCache.set(guildId, { at: Date.now(), value: normalized });
    return normalized;
  } catch {
    return { ...DEFAULT_FORM_BRAND };
  }
}
async function saveFormBrand(context, guildId, brand) {
  const apiUrl = getEnv(context, "PETTO_BOT_API_URL");
  const apiKey = getEnv(context, "PETTO_BOT_API_SECRET");
  if (!apiUrl || !apiKey || !/^\d{15,25}$/.test(guildId)) return false;
  const clean = normalizeFormBrand(brand);
  const key = `forms_brand:${guildId}`;
  try {
    const res = await fetch(`${apiUrl}/rest/v1/global_stats?on_conflict=key`, {
      method: "POST",
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify({ key, value: JSON.stringify(clean) })
    });
    if (res.ok) brandCache.set(guildId, { at: Date.now(), value: clean });
    return res.ok;
  } catch {
    return false;
  }
}

export { DEFAULT_FORM_BRAND as D, FORM_BRAND_THEMES as F, hexToInt as h, loadFormBrand as l, normalizeFormBrand as n, saveFormBrand as s };
