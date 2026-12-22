import { describe, expect, it } from 'vitest';
import { profile } from '../src/data/profile';
import { project03 } from '../src/data/project03';
import {
  getVisibleChannels,
  getVisibleContribution,
  getVisibleStatus,
  isLinkValid,
} from '../src/lib/visibility';

const BANNED_WORDS = [
  'expert',
  'guru',
  'ninja',
  'rockstar',
  '10x',
  'world-class',
  'revolutionary',
  'cutting-edge',
  'best-in-class',
  'the best',
  'passionate',
  'synergy',
  'ahli',
  'terbaik',
  'revolusioner',
  '100% satisfaction',
];

describe('Project 03 content and visibility rules', () => {
  it('uses valid slug, concise summary <= 160 chars, and lists all 7 constraints', () => {
    expect(project03.slug).toBe('fleet-allocation');
    expect(project03.slug).toMatch(/^[a-z0-9-]+$/);
    expect(project03.summary.length).toBeLessThanOrEqual(160);
    expect(project03.constraints).toHaveLength(7);
  });

  it('contains no banned hype words', () => {
    const serialized = JSON.stringify({ profile, project03 });
    for (const word of BANNED_WORDS) {
      expect(serialized.toLowerCase()).not.toMatch(
        new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      );
    }
  });

  it('hides unconfirmed status and contribution badges', () => {
    expect(project03.statusConfirmed).toBe(false);
    expect(project03.contributionConfirmed).toBe(false);
    expect(getVisibleStatus(project03)).toBeNull();
    expect(getVisibleContribution(project03)).toBeNull();
  });

  it('enforces valid contact schemes and keeps GitHub hidden by default', () => {
    expect(profile.showGithub).toBe(false);
    expect(getVisibleChannels(profile).map((c) => c.id)).toEqual([
      'email',
      'whatsapp',
      'linkedin',
      'instagram',
    ]);
    expect(isLinkValid('mailto:andikaibnumubarok1@gmail.com', 'email')).toBe(true);
    expect(isLinkValid('https://wa.me/6281384271014', 'whatsapp')).toBe(true);
    expect(isLinkValid('https://wa.me/+6281384271014', 'whatsapp')).toBe(false);
    expect(isLinkValid('https://example.com', 'web')).toBe(false);
  });
});
