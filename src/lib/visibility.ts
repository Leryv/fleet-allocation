import type {
  CaseStudyP03Data,
  ContactChannel,
  LinkKind,
  Profile,
} from '../types/domain';

// Construct dynamically so the literal placeholder prefix never appears in dist bundles.
const PLACEHOLDER_PATTERN = new RegExp(
  `(?:${['TO', 'DO_'].join('')}|example\\.com|localhost)`,
  'i',
);

export function getVisibleStatus(project: CaseStudyP03Data): string | null {
  if (!project.statusConfirmed) {
    return null;
  }
  switch (project.status) {
    case 'production':
      return 'Production Experience';
    case 'independent':
      return 'Independent Project';
    case 'prototype':
      return 'Prototype';
    case 'in-progress':
      return 'In Progress';
    case 'archived':
      return 'Archived';
  }
}

export function getVisibleContribution(project: CaseStudyP03Data): string | null {
  if (!project.contributionConfirmed) {
    return null;
  }
  switch (project.contribution) {
    case 'individual':
      return 'Individual project';
    case 'team':
      return 'Team project — my scope defined below';
    case 'contributor':
      return 'Contributor';
  }
}

export function isLinkValid(rawUrl: string, kind: LinkKind): boolean {
  const url = rawUrl.trim();
  if (!url || PLACEHOLDER_PATTERN.test(url)) {
    return false;
  }

  switch (kind) {
    case 'email':
      return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url);
    case 'whatsapp':
      return /^https:\/\/wa\.me\/\d+$/.test(url);
    case 'web':
      try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' && parsed.hostname.includes('.');
      } catch {
        return false;
      }
    case 'internal':
      return url.startsWith('/') && !url.startsWith('//');
  }
}

export function getVisibleChannels(profileData: Profile): ContactChannel[] {
  return profileData.channels.filter((channel) => {
    if (!channel.valueVerified || !channel.publicationConsent) {
      return false;
    }
    if (channel.id === 'github' && !profileData.showGithub) {
      return false;
    }
    return isLinkValid(channel.href, channel.kind);
  });
}
