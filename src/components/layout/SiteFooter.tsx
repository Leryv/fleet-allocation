import { getVisibleChannels } from '../../lib/visibility';
import type { Profile } from '../../types/domain';
import { ContactLinks } from './ContactLinks';

interface SiteFooterProps {
  profile: Profile;
}

export function SiteFooter({ profile }: SiteFooterProps) {
  const visibleChannels = getVisibleChannels(profile);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-page flex-col gap-5 px-4 py-10 sm:px-6">
        <div className="space-y-1.5">
          <p className="text-base font-semibold text-text">{profile.name}</p>
          <p className="max-w-prose text-sm text-text-muted">{profile.positioningMain}</p>
        </div>

        <ContactLinks channels={visibleChannels} />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted">
          <p>© {year} {profile.name}</p>
          <p>{profile.education}</p>
        </div>
      </div>
    </footer>
  );
}
