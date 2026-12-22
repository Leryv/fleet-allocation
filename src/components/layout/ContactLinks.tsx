import { ExternalLink, Instagram, Linkedin, Mail, MessageCircle } from 'lucide-react';
import type { ContactChannel } from '../../types/domain';
import { CopyEmailButton } from './CopyEmailButton';

interface ContactLinksProps {
  channels: ContactChannel[];
}

function ChannelIcon({ id }: { id: ContactChannel['id'] }) {
  switch (id) {
    case 'email':
      return <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'github':
      return <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export function ContactLinks({ channels }: ContactLinksProps) {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-3">
      {channels.map((channel) => (
        <li key={channel.id} className="inline-flex flex-wrap items-center gap-2">
          <a
            href={channel.href}
            {...(channel.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            <ChannelIcon id={channel.id} />
            <span>
              {channel.label}: {channel.value}
            </span>
            {channel.external && <span className="sr-only"> (opens in new tab)</span>}
          </a>
          {channel.id === 'email' && <CopyEmailButton email={channel.value} />}
        </li>
      ))}
    </ul>
  );
}
