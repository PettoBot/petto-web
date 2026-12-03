// The data and the saves of the onboarding pages (Welcome: messages, DM and ping; Security: verification; Roles: join roles; Community: bump). Four thin pages share it
// (pages/dash/guild/[id]/welcome.astro, onboarding.astro, join-roles.astro, bump.astro): each asks the component for the part it shows, and any of them saves any of the
// forms (they all post to their own address). Written in TypeScript.
// The types are loose on purpose: `Astro` is the context of the page.
import { getGuildSession } from './dashAuth';
import { getEnv } from './env';
import { getGuildInfo, getGuildList } from './discord';
import { fetchCardNames } from './cardNames';
import { runBatched } from './concurrency';
import { postableChannel } from './channelPost';
import { checksFromForm, normalizeChecks } from './verifyChecks';
import { callPettoVerification } from './pettoBotApi';
import { getDashLang, makeT } from '../i18n/dash';

export async function runOnboardingPage(Astro: any, id: string): Promise<{ redirect: string } | { props: Record<string, unknown> }> {
  const dt = makeT(getDashLang(Astro));
  const botToken = getEnv(Astro, 'DISCORD_TOKEN');
  const apiUrl = getEnv(Astro, 'PETTO_BOT_API_URL');
  const apiKey = getEnv(Astro, 'PETTO_BOT_API_SECRET');

  const auth = await getGuildSession(Astro, id);
  if ('redirect' in auth) return { redirect: auth.redirect };
  const { session } = auth;

  if (!botToken || !apiUrl || !apiKey) return { redirect: '/dash/manage?error=server_not_configured' };

  const apiHeaders = {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  let saved = false;
  // What went wrong while saving (the page says it, and the log has the detail): a save the bot refused, or a panel it could not post.
  let problem: string | null = null;

  // The design columns exist once the bot that added them runs. They are sent when the page knew about them
  // (design_ready) or a design was chosen, so saving the rest never breaks before that.
  function designFields(form: FormData, keys: string[]) {
    const out: Record<string, string | null> = {};
    for (const key of keys) {
      const value = String(form.get(`${key}_embed_template`) ?? '').trim().slice(0, 40) || null;
      if (form.get('design_ready') || value) out[`${key}_embed_template`] = value;
    }
    return out;
  }

  if (Astro.request.method === 'POST') {
    const form = await Astro.request.formData();
    const action = String(form.get('action') ?? '');

    if (action === 'events') {
      await fetch(`${apiUrl}/rest/v1/member_events_config?on_conflict=guild_id`, {
        method: 'POST',
        headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          guild_id: id,
          welcome_channel_id: String(form.get('welcome_channel_id') ?? '').trim() || null,
          welcome_message: String(form.get('welcome_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
          welcome_embed_template: String(form.get('welcome_embed_template') ?? '').trim() || null,
          leave_channel_id: String(form.get('leave_channel_id') ?? '').trim() || null,
          leave_message: String(form.get('leave_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
          leave_embed_template: String(form.get('leave_embed_template') ?? '').trim() || null,
          boost_channel_id: String(form.get('boost_channel_id') ?? '').trim() || null,
          boost_message: String(form.get('boost_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
          boost_embed_template: String(form.get('boost_embed_template') ?? '').trim() || null,
          boost_level_message: String(form.get('boost_level_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
          boost_level_embed_template: String(form.get('boost_level_embed_template') ?? '').trim() || null,
          // The second welcome and the way the welcome waits are only sent when the bot's tables have them (an older bot would refuse the whole save).
          ...(form.get('wait_ready') ? {
            welcome_wait: ['off', 'rules', 'rules_onboarding'].includes(String(form.get('welcome_wait'))) ? String(form.get('welcome_wait')) : 'off',
            welcome_second_enabled: form.get('welcome_second_enabled') === 'on',
            welcome_second_channel_id: String(form.get('welcome_second_channel_id') ?? '').trim() || null,
            welcome_second_message: String(form.get('welcome_second_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
            welcome_second_embed_template: String(form.get('welcome_second_embed_template') ?? '').trim() || null,
          } : {}),
          updated_at: new Date().toISOString(),
        }),
      });
      // More messages for the welcome, the goodbye and the boost (the first of each is the one above). Only when the bot's tables have them.
      if (form.get('variants_ready')) {
        for (const kind of ['welcome', 'leave', 'boost'] as const) {
          const messages = form.getAll(`variant_${kind}_message`).map((value) => String(value).replace(/\r\n/g, '\n').trim().slice(0, 300));
          const templates = form.getAll(`variant_${kind}_embed`).map((value) => String(value).trim().slice(0, 100));
          const rows = messages.map((message, index) => ({ message: message || null, embed_template: templates[index] || null }))
            .filter((row) => row.message || row.embed_template)
            .slice(0, 24)
            .map((row, index) => ({ guild_id: id, kind, position: index + 1, ...row }));
          await fetch(`${apiUrl}/rest/v1/member_event_variants?guild_id=eq.${id}&kind=eq.${kind}`, { method: 'DELETE', headers: apiHeaders });
          if (rows.length) await fetch(`${apiUrl}/rest/v1/member_event_variants`, { method: 'POST', headers: { ...apiHeaders, Prefer: 'return=minimal' }, body: JSON.stringify(rows) });
        }
      }
      saved = true;
    } else if (action === 'verification') {
      const saveResponse = await fetch(`${apiUrl}/rest/v1/verification_config?on_conflict=guild_id`, {
        method: 'POST',
        headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          guild_id: id,
          enabled: form.get('enabled') === 'on',
          unverified_role_id: String(form.get('unverified_role_id') ?? '').trim() || null,
          verified_role_id: String(form.get('verified_role_id') ?? '').trim() || null,
          ...designFields(form, ['prompt', 'verified']),
          // The check is only sent when the bot's tables have it (an older bot would refuse the whole save).
          // The panel channel is only sent when the bot's tables have it. A new channel (or "post it again") makes the bot post the panel within minutes.
          ...(form.get('panel_ready') ? { panel_channel_id: String(form.get('panel_channel_id') ?? '').trim() || null, ...(form.get('panel_repost') === 'on' ? { panel_message_id: null } : {}) } : {}),
          // The picture of the panel is only sent when the bot's tables have it; it has to be an https link (or empty for none).
          ...(form.get('panel_image_ready') ? { panel_image_url: /^https:\/\/\S+$/i.test(String(form.get('panel_image_url') ?? '').trim()) ? String(form.get('panel_image_url')).trim().slice(0, 500) : null } : {}),
          ...(form.get('method_ready') && ['turnstile', 'letters', 'both', 'discord', 'email'].includes(String(form.get('method'))) ? { method: String(form.get('method')) } : {}),
          // The extra checks (Tor, alt accounts, the Discord account, the email code) are only sent when the bot's tables have them.
          ...(form.get('checks_ready') ? { checks: checksFromForm(form) } : {}),
          // The DM when someone joins is only sent when the bot's tables have it. It can be off only with a channel for the panel (the bot checks it too).
          ...(form.get('dm_ready') ? { dm_on_join: form.get('dm_on_join') === 'on' || !String(form.get('panel_channel_id') ?? '').trim() } : {}),
          updated_at: new Date().toISOString(),
        }),
      }).catch((error) => { console.error(`[onboarding] saving the verification of ${id}: the bot could not be reached:`, (error as Error)?.message); return null; });
      if (!saveResponse || !saveResponse.ok) {
        if (saveResponse) console.error(`[onboarding] saving the verification of ${id}: the bot answered ${saveResponse.status} ${(await saveResponse.text().catch(() => '')).slice(0, 300)}`);
        problem = dt('The verification settings could not be saved. Try again in a moment.');
      } else {
        saved = true;
        // "Post the panel again when I save": the bot is asked now, so the panel is in the channel when the page comes back (the job that follows the dashboard only looks every two minutes).
        if (form.get('panel_ready') && form.get('panel_repost') === 'on' && String(form.get('panel_channel_id') ?? '').trim()) {
          const posted = await callPettoVerification(Astro, id, String(session.userId), 'panel');
          if (!posted.ok) {
            console.error(`[onboarding] posting the verification panel of ${id} again: ${posted.down ? 'the bot did not answer' : posted.message}`);
            problem = `${dt('The settings were saved, but the panel could not be posted:')} ${posted.down ? dt('Petto did not answer. Press "Send the panel now" in a moment.') : posted.message}`;
          }
        }
      }
    } else if (action === 'bump') {
      await fetch(`${apiUrl}/rest/v1/bump_reminders?on_conflict=guild_id`, {
        method: 'POST',
        headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          guild_id: id,
          channel_id: String(form.get('channel_id') ?? '').trim() || null,
          message: String(form.get('message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || dt("It's time to **/bump** the server!"),
          thankyou: String(form.get('thankyou') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || '{user.mention} successfully bumped! Bump again {nextBump}.',
          pingable: form.get('pingable') === 'on',
          autolock: form.get('autolock') === 'on',
          autoclean: form.get('autoclean') === 'on',
          ...designFields(form, ['thankyou', 'reminder']),
          updated_at: new Date().toISOString(),
        }),
      });
      saved = true;
    } else if (action === 'dm_join') {
      await fetch(`${apiUrl}/rest/v1/member_events_config?on_conflict=guild_id`, {
        method: 'POST',
        headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          guild_id: id,
          dm_join_message: String(form.get('dm_join_message') ?? '').replace(/\r\n/g, '\n').trim().slice(0, 300) || null,
          dm_join_embed_template: String(form.get('dm_join_embed_template') ?? '').trim() || null,
          updated_at: new Date().toISOString(),
        }),
      });
      saved = true;
    } else if (action === 'ping_on_join') {
      const channelIds = form.getAll('channel_ids').map(String);
      await fetch(`${apiUrl}/rest/v1/poj_config?on_conflict=guild_id`, {
        method: 'POST',
        headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ guild_id: id, enabled: form.get('enabled') === 'on' }),
      });
      await fetch(`${apiUrl}/rest/v1/poj_channels?guild_id=eq.${id}`, { method: 'DELETE', headers: apiHeaders });
      if (channelIds.length > 0) {
        await fetch(`${apiUrl}/rest/v1/poj_channels`, {
          method: 'POST',
          headers: { ...apiHeaders, Prefer: 'return=minimal' },
          body: JSON.stringify(channelIds.map((channelId) => {
            const seconds = Math.max(1, Math.min(300, Number(form.get(`delay_${channelId}`)) || 5));
            return { guild_id: id, channel_id: channelId, delete_after_ms: seconds * 1000 };
          })),
        });
      }
      saved = true;
    } else if (action === 'add_join_role') {
      const roleId = String(form.get('role_id') ?? '').trim();
      const target = String(form.get('target') ?? 'all');
      if (roleId) {
        await fetch(`${apiUrl}/rest/v1/join_roles?on_conflict=guild_id,role_id`, {
          method: 'POST',
          headers: { ...apiHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ guild_id: id, role_id: roleId, target }),
        });
        saved = true;
      }
    } else if (action === 'remove_join_role') {
      await fetch(`${apiUrl}/rest/v1/join_roles?guild_id=eq.${id}&role_id=eq.${encodeURIComponent(String(form.get('role_id') ?? ''))}`, { method: 'DELETE', headers: apiHeaders });
      saved = true;
    }
  }

  const [guildInfo, eventsRes, verificationRes, bumpRes, pojConfigRes, pojChannelsRes, joinRolesRes, rolesRes, channelsRes, embedTemplatesRes, cardNames, variantsRes] = await runBatched([
    () => getGuildInfo(id, botToken),
    () => fetch(`${apiUrl}/rest/v1/member_events_config?guild_id=eq.${id}&select=*`, { headers: apiHeaders }),
    () => fetch(`${apiUrl}/rest/v1/verification_config?guild_id=eq.${id}&select=*`, { headers: apiHeaders }),
    () => fetch(`${apiUrl}/rest/v1/bump_reminders?guild_id=eq.${id}&select=*`, { headers: apiHeaders }),
    () => fetch(`${apiUrl}/rest/v1/poj_config?guild_id=eq.${id}&select=*`, { headers: apiHeaders }),
    () => fetch(`${apiUrl}/rest/v1/poj_channels?guild_id=eq.${id}&select=channel_id,delete_after_ms`, { headers: apiHeaders }),
    () => fetch(`${apiUrl}/rest/v1/join_roles?guild_id=eq.${id}&select=role_id,target`, { headers: apiHeaders }),
    () => getGuildList(Astro, id, botToken, 'roles'),
    () => getGuildList(Astro, id, botToken, 'channels'),
    () => fetch(`${apiUrl}/rest/v1/embed_templates?guild_id=eq.${id}&select=name&order=name.asc`, { headers: apiHeaders }),
    () => fetchCardNames(apiUrl, apiHeaders, id),
    () => fetch(`${apiUrl}/rest/v1/member_event_variants?guild_id=eq.${id}&select=kind,message,embed_template&order=position.asc,id.asc`, { headers: apiHeaders }),
  ], 6);
  // A save has already happened when this runs: if Discord does not give the name of the server this time, the page still comes back (with a plain name)
  // instead of sending the person away with "something went wrong" after the change was saved.
  const fallbackInfo = Astro.request.method === 'POST' && !guildInfo ? { id, name: dt('Server'), icon: null } : null;
  if (fallbackInfo) console.error(`[onboarding] the name of the server ${id} could not be read after a save; showing the page with a plain name`);
  if (!guildInfo && !fallbackInfo) return { redirect: '/dash/manage?error=bot_not_in_guild' };
  const serverInfo = (guildInfo ?? fallbackInfo)!;

  const eventsRows = eventsRes.ok ? await eventsRes.json() : [];
  const e = eventsRows[0] ?? {};
  const memberEvents = {
    welcomeChannelId: e.welcome_channel_id ?? null,
    welcomeMessage: e.welcome_message ?? '',
    welcomeEmbedTemplate: e.welcome_embed_template ?? '',
    leaveChannelId: e.leave_channel_id ?? null,
    leaveMessage: e.leave_message ?? '',
    leaveEmbedTemplate: e.leave_embed_template ?? '',
    boostChannelId: e.boost_channel_id ?? null,
    boostMessage: e.boost_message ?? '',
    boostEmbedTemplate: e.boost_embed_template ?? '',
    boostLevelMessage: e.boost_level_message ?? '',
    boostLevelEmbedTemplate: e.boost_level_embed_template ?? '',
    // The way the welcome waits and the second welcome exist once the bot that added them runs (a server with no saved row is asked, below).
    waitReady: 'welcome_wait' in e,
    welcomeWait: ['off', 'rules', 'rules_onboarding'].includes(e.welcome_wait) ? (e.welcome_wait as string) : 'off',
    secondEnabled: (e.welcome_second_enabled ?? false) as boolean,
    secondChannelId: (e.welcome_second_channel_id ?? null) as string | null,
    secondMessage: (e.welcome_second_message ?? '') as string,
    secondEmbedTemplate: (e.welcome_second_embed_template ?? '') as string,
  };

  if (!memberEvents.waitReady && eventsRows.length === 0) {
    const probe = await fetch(`${apiUrl}/rest/v1/member_events_config?select=welcome_wait&limit=1`, { headers: apiHeaders }).catch(() => null);
    memberEvents.waitReady = Boolean(probe?.ok);
  }

  // The other messages of each kind (the table exists once the bot that added it runs; before that the page has no "more messages" box).
  const variantsRows = variantsRes.ok ? await variantsRes.json() : [];
  const variantsReady = variantsRes.ok;
  const variants: Record<'welcome' | 'leave' | 'boost', { message: string; template: string }[]> = { welcome: [], leave: [], boost: [] };
  for (const row of variantsRows) if (row.kind in variants) variants[row.kind as 'welcome'].push({ message: row.message ?? '', template: row.embed_template ?? '' });
  const embedTemplateNames: string[] = embedTemplatesRes.ok ? (await embedTemplatesRes.json()).map((t: any) => t.name) : [];

  const verificationRows = verificationRes.ok ? await verificationRes.json() : [];
  const v = verificationRows[0] ?? {};
  const verification = { dmReady: 'dm_on_join' in v, dmOnJoin: v.dm_on_join !== false, checksReady: 'checks' in v, checks: normalizeChecks(v.checks), methodReady: 'method' in v, method: v.method ?? 'turnstile', designReady: 'prompt_embed_template' in v, promptTemplate: v.prompt_embed_template ?? '', verifiedTemplate: v.verified_embed_template ?? '', enabled: v.enabled ?? false, unverifiedRoleId: v.unverified_role_id ?? null, verifiedRoleId: v.verified_role_id ?? null, panelReady: 'panel_channel_id' in v, panelChannelId: v.panel_channel_id ?? null, imageReady: 'panel_image_url' in v, panelImage: v.panel_image_url ?? '' };

  const bumpRows = bumpRes.ok ? await bumpRes.json() : [];
  const bmp = bumpRows[0] ?? {};
  const bump = {
    designReady: 'thankyou_embed_template' in bmp,
    thankyouTemplate: bmp.thankyou_embed_template ?? '',
    reminderTemplate: bmp.reminder_embed_template ?? '',
    channelId: bmp.channel_id ?? null,
    message: bmp.message ?? '',
    thankyou: bmp.thankyou ?? '',
    pingable: bmp.pingable ?? false,
    autolock: bmp.autolock ?? false,
    autoclean: bmp.autoclean ?? false,
  };

  const dmJoin = { message: e.dm_join_message ?? '', embedTemplate: e.dm_join_embed_template ?? '' };

  const pojConfigRows = pojConfigRes.ok ? await pojConfigRes.json() : [];
  const pojChannelsRows = pojChannelsRes.ok ? await pojChannelsRes.json() : [];
  const pingOnJoin = {
    enabled: pojConfigRows[0]?.enabled ?? false,
    channelIds: pojChannelsRows.map((row: any) => row.channel_id),
    delaysSeconds: Object.fromEntries(pojChannelsRows.map((row: any) => [row.channel_id, Math.round((row.delete_after_ms ?? 5000) / 1000)])),
  };

  const joinRolesRows = joinRolesRes.ok ? await joinRolesRes.json() : [];
  const joinRoles = joinRolesRows.map((row: any) => ({ roleId: row.role_id, target: row.target }));

  const allRoles = rolesRes.ok ? await rolesRes.json() : [];
  const roles = allRoles
    .filter((r: any) => r.name !== '@everyone')
    .sort((a: any, b: any) => b.position - a.position)
    .map((r: any) => ({ id: r.id, name: r.name }));

  const allChannels = channelsRes.ok ? await channelsRes.json() : [];
  const channels = allChannels
    .filter((c: any) => c.type === 0 || c.type === 5)
    .sort((a: any, b: any) => a.position - b.position)
    .map(postableChannel);
  return { props: {
    user: session, guildId: id, guildName: serverInfo.name, guildIcon: serverInfo.icon ?? '/assets/mascot-icon.webp',
    memberEvents, verification, bump, dmJoin, pingOnJoin, joinRoles, roles, channels, embedTemplateNames, cardNames, saved, problem, variants, variantsReady,
  } };
}
