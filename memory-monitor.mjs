import { readFile } from 'node:fs/promises';
import v8 from 'node:v8';

const MB = 1024 * 1024;
const mb = (value) => Math.round(value / MB);
const readNumber = async (path) => {
  try {
    const value = (await readFile(path, 'utf8')).trim();
    const number = Number(value);
    return value !== 'max' && Number.isSafeInteger(number) && number >= 0 ? number : null;
  } catch { return null; }
};

// cgroup includes native allocations and other processes in the container, unlike the Node heap.
const containerMemory = async () => {
  const [v2Used, v2Limit, v1Used, v1Limit] = await Promise.all([
    readNumber('/sys/fs/cgroup/memory.current'), readNumber('/sys/fs/cgroup/memory.max'),
    readNumber('/sys/fs/cgroup/memory/memory.usage_in_bytes'), readNumber('/sys/fs/cgroup/memory/memory.limit_in_bytes'),
  ]);
  return v2Used !== null ? [v2Used, v2Limit] : [v1Used, v1Limit];
};

export function startMemoryMonitor() {
  let active = 0;
  let peakActive = 0;
  let requests = 0;
  let peakRss = 0;
  let sampling = false;
  let lastWarning = 0;
  const routes = new Map();
  const track = (req, res) => {
    if (req.headers['user-agent'] === 'petto-warmup') return;
    active++;
    peakActive = Math.max(peakActive, active);
    requests++;
    // Count broad route families only, without logging IDs, tokens or query strings.
    const path = String(req.url ?? '/').split('?')[0].replace(/^\/(?:es|pt-br)(?=\/)/i, '');
    const key = /^\/dash\/guild(?:\/|$)/.test(path) ? '/dash/guild'
      : /^\/dash(?:\/|$)/.test(path) ? '/dash'
      : /^\/api(?:\/|$)/.test(path) ? '/api'
      : /^\/_astro(?:\/|$)/.test(path) ? '/_astro'
      : /^\/assets(?:\/|$)/.test(path) ? '/assets'
      : path === '/' ? '/' : '(other)';
    routes.set(key, (routes.get(key) ?? 0) + 1);
    let done = false;
    const finish = () => { if (!done) { done = true; active--; } };
    res.once('finish', finish);
    res.once('close', finish);
  };
  const sample = async (periodic = false) => {
    if (sampling) return;
    sampling = true;
    try {
      const mem = process.memoryUsage();
      peakRss = Math.max(peakRss, mem.rss);
      const [used, limit] = await containerMemory();
      const high = used !== null && limit > 0 && used / limit >= 0.85;
      if (!periodic && (!high || Date.now() - lastWarning < 60_000)) return;
      if (high) lastWarning = Date.now();
      const top = [...routes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([path, count]) => `${path}:${count}`).join(',') || '-';
      const container = used === null ? 'unavailable' : `${mb(used)}MB/${limit ? `${mb(limit)}MB` : 'unlimited'}`;
      const line = `[memory] rss=${mb(mem.rss)}MB peak_rss=${mb(peakRss)}MB heap=${mb(mem.heapUsed)}/${mb(mem.heapTotal)}MB heap_limit=${mb(v8.getHeapStatistics().heap_size_limit)}MB external=${mb(mem.external)}MB array_buffers=${mb(mem.arrayBuffers)}MB container=${container} active=${active} peak_active=${peakActive} requests=${requests} top=${top} uptime=${Math.round(process.uptime())}s`;
      (high ? console.warn : console.info)(line);
      if (periodic) { requests = 0; peakActive = active; peakRss = mem.rss; routes.clear(); }
    } finally { sampling = false; }
  };
  void sample(true);
  setInterval(() => { void sample(); }, 15_000).unref();
  setInterval(() => { void sample(true); }, 60_000).unref();
  return track;
}
