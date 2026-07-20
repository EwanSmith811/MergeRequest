import Link from 'next/link';
import { BookOpen, Heart, Mic2, ShieldCheck } from 'lucide-react';
import { listScenarios } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function HomePage() {
  const [viewer, scenarios] = await Promise.all([getViewer(), listScenarios()]);
  const daily = scenarios.find((scenario) => scenario.isDaily) ?? scenarios[0];
  const accountHref = viewer ? viewer.isSeed ? '/feed' : '/start' : '/auth';
  const accountLabel = viewer ? viewer.isSeed ? 'Enter demo feed' : 'Continue my path' : 'Create your profile';

  return <>
    <section className="hero">
      <div>
        <p className="kicker">&#47;&#47; RIZZ, VERSION CONTROLLED</p>
        <h1>Build better conversations.</h1>
        <p>Learn the social layer like production code: pick up one pattern, run a live rep, review the diff, then ship what actually works.</p>
        <div className="actions">
          <Link className="button primary" href={accountHref}>{accountLabel} →</Link>
          <Link className="button" href="/challenges">Run today&apos;s challenge</Link>
          <Link className="button" href="/course">Open the playbook</Link>
        </div>
        <div className="hero-status" aria-label="Product status"><span>branch: main</span><span>reviewer: Aura</span><span>build passing</span></div>
      </div>
      <div className="hero-card">
        <div><span className="chip">daily/review · day {(daily?.dailyOrder ?? 0) + 1}</span><h2>{daily?.title ?? 'Daily conversation'}</h2><p className="muted">{daily?.summary ?? 'Practice one focused social skill in a short live conversation.'}</p></div>
        <div><div className="meter"><div className="meter-fill" style={{width:'68%'}}/></div><div className="section-head"><span className="muted">Review target</span><strong>{daily?.coachFocus[0] ?? 'listening'}</strong></div><div className="notice">{daily?.openingLine ? `“${daily.openingLine}”` : 'You own the opening commit.'}</div></div>
      </div>
    </section>
    <section className="grid two section">
      <div className="card"><p className="kicker">&#47;&#47; PLAYBOOK</p><h2>Small lessons. Real reps.</h2><div className="feature-list"><div className="feature"><b><BookOpen size={17}/></b><div><strong>Learn the pattern</strong><p>Short modules cover clean openers, curiosity, story shape, recovery, and boundaries without the lecture dump.</p></div></div><div className="feature"><b><Mic2 size={17}/></b><div><strong>Compile it out loud</strong><p>Read or listen, then prove you can use the idea in a realistic text or voice rep.</p></div></div></div></div>
      <div className="card"><p className="kicker">&#47;&#47; STAGING</p><h2>Practice before production.</h2><div className="feature-list"><div className="feature"><b><ShieldCheck size={17}/></b><div><strong>Reviewable scoring</strong><p>Aura scores the transcript against a visible rubric—not your accent, pace, stutter, or voice.</p></div></div><div className="feature"><b><Heart size={17}/></b><div><strong>Profile-aware practice</strong><p>Train on clearly labeled demo profiles, then write openers that prove you actually read the README.</p></div></div></div></div>
    </section>
  </>;
}
