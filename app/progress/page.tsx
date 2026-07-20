import Link from 'next/link';
import { TIERS } from '@/lib/tiers';
import { getViewer } from '@/lib/viewer';

export default async function ProgressPage() {
  const viewer = await getViewer();
  return <section className="section"><p className="kicker">Progress</p><h1 className="page-title">Climb with evidence.</h1><p className="lede">One bad rep cannot tank you. Your public rating averages up to ten completed solo sessions.</p><div className="grid two"><div className="card"><span className="eyebrow">Current rating</span><div className="score">{viewer?.rating ?? 1000}</div><span className="tier">{viewer?.tier ?? 'Mid'}</span><div className="actions"><Link className="button primary" href="/trainer">Take another rep</Link></div></div><div className="card stack"><h2>Tier ladder</h2>{TIERS.map((tier) => <div className="notice" key={tier.name}><strong>{tier.name}</strong><span className="muted"> from {tier.min} Aura</span></div>)}</div></div></section>;
}
