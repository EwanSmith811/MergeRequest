import { CalendarDays } from 'lucide-react';
import { TrainerClient } from '@/components/TrainerClient';
import { listDailyScenarios } from '@/lib/store';

export default async function ChallengesPage() {
  const scenarios = await listDailyScenarios();
  const daily = scenarios.find((scenario) => scenario.isDaily) ?? scenarios[0];
  if (!daily) return <div className="empty">No daily challenge is configured.</div>;

  return <section className="section training-page">
    <div className="training-page-heading"><p className="kicker">&#47;&#47; TODAY&apos;S BUILD</p><div className="challenge-day"><CalendarDays size={20}/><span>Day {(daily.dailyOrder ?? 0) + 1} of 7</span></div></div>
    <TrainerClient scenarios={[daily]}/>
    <details className="card challenge-rotation"><summary>Inspect the seven-day build queue</summary><div className="grid three">{scenarios.map((scenario) => <article className={`challenge-card ${scenario.isDaily ? 'active' : ''}`} key={scenario.id}><span className="chip">Day {(scenario.dailyOrder ?? 0) + 1} · Level {scenario.difficulty}</span><h3>{scenario.title}</h3><p className="muted">{scenario.summary}</p></article>)}</div></details>
  </section>;
}
