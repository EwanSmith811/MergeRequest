import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Clock3, ListChecks, MessagesSquare } from 'lucide-react';
import { getPracticeCatalog } from '@/lib/practiceCatalog';
import { courseModules } from '@/lib/courseData';

export default async function HomePage() {
  const { scenarios } = await getPracticeCatalog();
  const daily = scenarios.find(scene => scene.isDaily);
  const library = [
    { href: '/course', title: 'Conversation lessons', detail: `${courseModules.length} modules`, Icon: BookOpen },
    { href: '/trainer', title: 'Practice scenes', detail: `${scenarios.filter(scene => scene.kind === 'fixture').length} scenarios`, Icon: MessagesSquare },
    { href: '/rubric', title: 'Scoring guide', detail: 'How feedback works', Icon: ListChecks }
  ];
  return <>
    <section className="practice-cover">
      <div className="cover-copy">
        <h1>Conversation<br/><em>practice.</em></h1>
        <p>Try a first hello, work through an awkward pause, or ask a better follow-up. Rehearse with a simulated partner and get feedback on your words.</p>
        <div className="cover-actions">
          <Link href="/trainer" className="button primary">Choose a scene <ArrowRight size={17}/></Link>
          <Link href="/course" className="inline-link">Browse lessons</Link>
        </div>
      </div>
      <img className="cover-illustration" src="/conversation.webp" alt="Two people talking across a small café table." width="900" height="600" fetchPriority="high"/>
    </section>
    <div className="home-index">
      {daily && <section className="daily-feature">
        <header className="index-heading"><h2>Today’s challenge</h2><span><Clock3 size={14}/> 2 min</span></header>
        <Link className="daily-entry" href="/challenges">
          <div><h3>{daily.title}</h3><p>{daily.summary}</p></div>
          <span className="circle-arrow"><ArrowRight size={20}/></span>
        </Link>
      </section>}
      <section><header className="index-heading"><h2>Practice library</h2></header>
        <ul className="library-list">{library.map(({ href, title, detail, Icon }) =>
          <li key={href}><Link href={href}><Icon size={18}/><strong>{title}</strong><small>{detail}</small><ArrowUpRight size={16}/></Link></li>
        )}</ul>
      </section>
    </div>
  </>;
}
