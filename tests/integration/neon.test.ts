import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { database } from '@/lib/database';
import { demoScenarios } from '@/lib/demoData';
import { mockScore } from '@/lib/scoring';
import { acceptIntro, createIntro, createSession, finalizeSession, getProfile, listMessages, saveGeneratedScenario, saveTurn, sendMessage, updateProfile } from '@/lib/store';
import type { Viewer } from '@/lib/types';

describe.skipIf(!process.env.TEST_DATABASE_URL)('persistent practice and introductions', () => {
  const member = (): Viewer => ({ id: crypto.randomUUID(), displayName: 'Integration test', gender: 'woman', seeking: ['woman'], rating: 1000, tier: 'Mid', isSeed: false });
  const sender = member();
  const recipient = member();
  let scenarioId: string;

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', process.env.TEST_DATABASE_URL!);
    const sql = database()!;
    await sql.begin(async tx => {
      for (const person of [sender, recipient]) {
        await tx`insert into users (id,display_name,gender,seeking) values (${person.id},${person.displayName},'woman','{woman}')`;
        await tx`insert into profiles (user_id) values (${person.id})`;
      }
    });
    const scenario = await saveGeneratedScenario(sender.id, { ...demoScenarios[0], slug: 'test-' + sender.id });
    scenarioId = scenario.id;
  });

  afterAll(async () => {
    const sql = database()!;
    await sql.begin(async tx => {
      await tx`delete from intros where from_user_id = ${sender.id}`;
      await tx`delete from users where id in (${sender.id},${recipient.id})`;
      if (scenarioId) await tx`delete from scenarios where id = ${scenarioId}`;
    });
    vi.unstubAllEnvs();
  });

  it('round-trips profile lists and a scored transcript without JSON string encoding', async () => {
    const prompts = [{ question: 'A good weekend?', answer: 'Reading in the park.' }];
    await updateProfile(sender, { photos: ['/api/media/' + sender.id], prompts, interests: ['reading'], seeking: ['man'] });
    const profile = await getProfile(sender.id);
    expect(profile).toMatchObject({ prompts, interests: ['reading'], seeking: ['man'], photos: ['/api/media/' + sender.id] });
    const session = await createSession(sender.id, scenarioId, recipient.id);
    const transcript = [...session.transcript, { role: 'user' as const, text: 'What do you like to read?', at: 1 }, { role: 'persona' as const, text: 'Short stories.', at: 2 }];
    expect((await saveTurn(session.id, transcript, 60, false)).transcript).toEqual(transcript);
    await expect(saveTurn(session.id, transcript, 60, false)).rejects.toThrow('conversation changed');
    const score = { ...mockScore(transcript, 60), aura: 1250 };
    expect((await finalizeSession(session.id, score)).score).toEqual(score);
    const intro = await createIntro(sender, session.id, 'I liked your book recommendation.');
    const match = await acceptIntro(recipient, intro.id);
    expect((await createIntro(sender, session.id, 'Retry')).status).toBe('accepted');
    expect((await acceptIntro(recipient, intro.id)).id).toBe(match.id);
    const message = await sendMessage(sender, match.id, 'Which story should I start with?');
    expect(await listMessages(recipient, match.id)).toContainEqual(message);
  }, 30000);
});
