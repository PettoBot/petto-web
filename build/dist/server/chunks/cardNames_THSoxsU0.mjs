async function fetchCardNames(apiUrl, apiHeaders, guildId) {
  try {
    const res = await fetch(`${apiUrl}/rest/v1/image_cards?guild_id=eq.${encodeURIComponent(guildId)}&select=name&order=name.asc`, {
      headers: apiHeaders
    });
    if (!res.ok) return [];
    const rows = await res.json();
    return Array.isArray(rows) ? rows.map((r) => String(r?.name ?? "")).filter(Boolean) : [];
  } catch {
    return [];
  }
}
function normalizeTemplateOrCard(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  if (/^card:/i.test(s)) {
    const name = s.slice(5).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    return name ? `card:${name}` : "";
  }
  return s.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
}

export { fetchCardNames as f, normalizeTemplateOrCard as n };
