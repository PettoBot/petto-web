/** Fetches the saved image card names of a guild from `image_cards` for template pickers. */
export async function fetchCardNames(apiUrl: string, apiHeaders: Record<string, string>, guildId: string): Promise<string[]> {
  try {
    const res = await fetch(`${apiUrl}/rest/v1/image_cards?guild_id=eq.${encodeURIComponent(guildId)}&select=name&order=name.asc`, {
      headers: apiHeaders,
    });
    if (!res.ok) return [];
    const rows = await res.json();
    return Array.isArray(rows) ? rows.map((r: any) => String(r?.name ?? '')).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/** Normalizes a template or `card:<name>` value without stripping the `card:` prefix. */
export function normalizeTemplateOrCard(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (/^card:/i.test(s)) {
    const name = s.slice(5).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    return name ? `card:${name}` : '';
  }
  return s.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
}
