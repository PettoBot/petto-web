import { useEffect, useState } from 'react';
import type { TemplateData } from './types';
import { renderMessage, defaultContext } from '../../utils/discordPreview';
import { t } from './t';

interface Props { data: TemplateData; cardImage?: string; cardPending?: boolean; botName: string; botIcon: string; userName: string; userAvatarUrl: string; guildIconUrl: string; serverName: string }

// The same renderer the rest of the dashboard uses, so the builder shows variables filled in with
// sample values, custom emojis, mentions and links the way the message will look in the channel.
export default function Preview({ data, cardImage, cardPending, botName, botIcon, userName, userAvatarUrl, guildIconUrl, serverName }: Props) {
  const [, bump] = useState(0);
  useEffect(() => {
    const onUpdate = () => bump((n) => n + 1);
    document.addEventListener('dgl:lookup-update', onUpdate);
    return () => document.removeEventListener('dgl:lookup-update', onUpdate);
  }, []);
  const html = renderMessage(
    {
      content: data.content,
      embeds: data.embeds.map((e, i) => ({ ...e, footer: e.footer, image: cardImage && i === 0 && data.card?.placement !== 'attachment' ? cardImage : e.image })),
      buttons: data.buttons,
    },
    { ...defaultContext, botName, botIcon, userName, userAvatar: userAvatarUrl, serverIcon: guildIconUrl, serverName, t },
  );

  return (
    <div className="ebr-preview">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {cardImage && (data.card?.placement === 'attachment' || data.embeds.length === 0) && <img src={cardImage} alt="" style={{ display: 'block', maxWidth: '100%', borderRadius: 8, marginTop: 8 }} />}
      {cardPending && <div className="ebr-card-shimmer" aria-hidden="true" />}
      <p className="ebr-preview-note">{t('Sample values fill the variables here, the bot uses the real ones when it sends the message. Unknown variables stay highlighted.')}</p>
    </div>
  );
}
