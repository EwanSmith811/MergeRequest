import Link from 'next/link';
import { ArrowRight, Check, CornerDownRight, GitCommitHorizontal, MessageSquareText } from 'lucide-react';
import { PixelAura } from '@/components/PixelAura';
import { listScenarios } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const activity = [38, 54, 32, 68, 46, 74, 58, 86, 64, 100, 72, 84, 62, 92];

export default async function HomePage() {
  const [viewer, scenarios] = await Promise.all([getViewer(), listScenarios()]);
  const daily = scenarios.find((scenario) => scenario.isDaily) ?? scenarios[0];
  const accountHref = viewer ? viewer.isSeed ? '/feed' : '/start' : '/auth?mode=signup';
  const accountLabel = viewer ? viewer.isSeed ? 'Enter demo' : 'Continue training' : 'Initialize training';

  return <>
    <section className="hero home-hero">
      <div className="hero-copy">
        <div className="build-badge"><span/>MERGE REQUEST</div>
        <h1>Rizz, version controlled.</h1>
        <p>Run real conversations with Aura, your live reviewer. See what landed, inspect what didn&apos;t, and build social instincts that survive outside the app.</p>
        <div className="actions hero-actions">
          <Link className="button primary" href={accountHref}>{accountLabel}<ArrowRight size={16}/></Link>
          <Link className="button" href="/challenges">Run today&apos;s build</Link>
          <Link className="quiet-link" href="/course">Browse the playbook <span>↗</span></Link>
        </div>
        <div className="hero-status" aria-label="Product status"><span>@you · main</span><span>Aura reviewing</span><span><i/> build passing</span></div>
      </div>

      <aside className="hero-console" data-motion-surface>
        <header className="console-bar"><span><i/><i/><i/></span><code>daily/review · day {(daily?.dailyOrder ?? 0) + 1}</code><b><i/> ready</b></header>
        <div className="console-body">
          <div className="console-drill">
            <PixelAura className="console-aura"/>
            <div><span className="eyebrow">TODAY&apos;S BUILD</span><h2>{daily?.title ?? 'Daily conversation'}</h2><p>{daily?.summary ?? 'Practice one focused social skill in a short live conversation.'}</p></div>
          </div>
          <div className="activity-graph" aria-label="Recent training activity">{activity.map((height, index) => <span style={{ '--bar-height': `${height}%` } as React.CSSProperties} key={`${height}-${index}`}/>)}</div>
          <div className="console-review"><span>review target</span><strong>{daily?.coachFocus[0] ?? 'listening'}</strong></div>
          <div className="console-comment"><MessageSquareText size={16}/><p>{daily?.openingLine ? `“${daily.openingLine}”` : 'You own the opening line. Keep it grounded in the room.'}</p></div>
        </div>
        <footer className="console-footer"><span><GitCommitHorizontal size={14}/> main</span><span>2 min · transcript only</span><Link href="/challenges" aria-label="Open daily challenge"><ArrowRight size={17}/></Link></footer>
      </aside>
    </section>

    <section className="home-system section">
      <header className="editorial-heading"><div><p className="kicker">&#47;&#47; THE REVIEW LOOP</p><h2>Practice with a point.</h2></div><p>Short teaching, realistic pressure, and feedback specific enough to use on the next rep. No motivational dashboard confetti.</p></header>
      <div className="home-system-grid">
        <article className="workflow-panel" data-motion-surface>
          <ol>
            <li><span>01</span><div><strong>Learn the read</strong><p>One useful social pattern, taught quickly enough to remember.</p></div><Check size={16}/></li>
            <li><span>02</span><div><strong>Run the conversation</strong><p>Text or voice, with a partner who reacts instead of feeding you lines.</p></div><CornerDownRight size={16}/></li>
            <li><span>03</span><div><strong>Review the diff</strong><p>Aura calls out the moment, the impact, and the cleaner alternative.</p></div><ArrowRight size={16}/></li>
          </ol>
          <Link className="text-link" href="/course">Open the social playbook <ArrowRight size={15}/></Link>
        </article>

        <article className="diff-panel" data-motion-surface>
          <header><span>review/aura.md</span><span>3 comments</span></header>
          <div className="diff-line context"><code>18</code><span>“I&apos;ve been climbing there for a year.”</span></div>
          <div className="diff-line added"><code>19</code><i>+</i><span>Shared a detail instead of running an interview.</span></div>
          <div className="diff-line context"><code>24</code><span>“What do you do? Do you like it?”</span></div>
          <div className="diff-line removed"><code>25</code><i>−</i><span>Two questions stacked; give her answer somewhere to land.</span></div>
          <blockquote><span>AURA</span>Good curiosity. Next pass: react first, then ask one sharper question.</blockquote>
          <Link className="button primary" href="/trainer">Open practice environment <ArrowRight size={15}/></Link>
        </article>
      </div>
    </section>
  </>;
}
