export const prerender = false;
import type { APIRoute } from 'astro';
import { getDashboardSession } from '../../utils/dashAuth';
import { saveGlobalLeaderboardVisibility } from '../../utils/globalLeaderboard';

export const POST: APIRoute = async (context) => {
  const session = await getDashboardSession(context);
  if (!session) return context.redirect('/dash', 303);
  const form = await context.request.formData();
  const raw = form.get('visible');
  if (raw !== 'true' && raw !== 'false') return context.redirect('/dash/privacy?globalXp=error', 303);
  const saved = await saveGlobalLeaderboardVisibility(context, session.userId, raw === 'true');
  return context.redirect(`/dash/privacy?globalXp=${saved ? 'saved' : 'error'}`, 303);
};
