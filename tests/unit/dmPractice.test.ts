import { describe, expect, it } from 'vitest';
import { demoProfiles } from '@/lib/demoData';
import { assessDmConversation } from '@/lib/dmPractice';
import type { DmPracticeMessage } from '@/lib/types';

const target = demoProfiles[0];

describe('demo DM practice', () => {
  it('does not give out the number on an immediate ask', () => {
    const messages: DmPracticeMessage[] = [{ role: 'user', text: 'Hey, what is your number?', at: 1 }];
    expect(assessDmConversation(messages, target).qualified).toBe(false);
  });

  it('rewards curiosity, humor, profile callbacks, and a calibrated move off-app', () => {
    const messages: DmPracticeMessage[] = [
      { role: 'user', text: 'Your design background makes me curious: which everyday object would you redesign first?', at: 1 },
      { role: 'profile', text: 'Airport chairs. Easily.', at: 2 },
      { role: 'user', text: 'Bold choice, but honestly those chairs are criminal. What would you fix?', at: 3 },
      { role: 'profile', text: 'The angle. Nobody sits like that.', at: 4 },
      { role: 'user', text: 'Apparently comfort was out of scope. I would add a tiny ramen tray.', at: 5 },
      { role: 'profile', text: 'Now you understand product strategy.', at: 6 },
      { role: 'user', text: 'We should continue this extremely serious design review. Want to grab coffee and exchange numbers?', at: 7 }
    ];
    const result = assessDmConversation(messages, target);
    expect(result.qualified).toBe(true);
    expect(result.profileSpecificCount).toBeGreaterThan(0);
    expect(result.humorCount).toBeGreaterThan(0);
  });
});
