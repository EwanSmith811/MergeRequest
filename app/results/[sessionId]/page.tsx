import { notFound } from 'next/navigation';
import { ResultActions } from '@/components/ResultActions';
import { getProfile, getSession } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function ResultPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const session = await getSession((await params).sessionId);
  if (!session?.score) notFound();
  const [viewer, target] = await Promise.all([getViewer(), session.targetUserId ? getProfile(session.targetUserId) : null]);
  const score = session.score;
  const rows = [['Curiosity', score.curiosity], ['Recovery', score.recovery], ['Turn balance', Math.round((1 - Math.abs(score.yapRatio - .5)) * 100)], ['Ick resistance', Math.max(0, 100 - score.ickCount * 10)]] as const;
  const simulatedTarget = Boolean(target?.isSeed && viewer && !viewer.isSeed);
  const lowlightLabel = /^\d{1,2}:\d{2}$/.test(score.lowlight.at) ? `Peak cringe (${score.lowlight.at})` : 'Peak cringe';
  return <section className="section grid two results-page"><div><p className="kicker">&#47;&#47; REVIEW COMPLETE</p><h1 className="page-title">Read the diff.</h1><div className="score-bars">{rows.map(([label, value]) => <div className="score-row card" key={label}><header><strong>{label}</strong><span>{value}</span></header><div className="progress-track"><div className="progress-fill" style={{width:`${value}%`}}/></div></div>)}</div><div className="card coach-card"><h2>Aura&apos;s review comments</h2>{score.tips.map((tip) => <p className="notice" key={tip}>{tip}</p>)}<p className="muted">Yap Ratio: {score.yapRatio}. Ick Count: {score.ickCount}. Scored from transcript text only.</p></div></div><div className="stack"><div className="result-card" data-motion-surface><div><span className="chip">MERGED · conversation-rep</span><div className="score">{score.aura}</div><p>Aura</p><span className="tier">{score.tier}</span></div><div className="result-stats"><div><strong>{score.ickCount}</strong><span>Icks</span></div><div><strong>{score.curiosity}</strong><span>Curiosity</span></div><div><strong>{score.recovery}</strong><span>Recovery</span></div></div><blockquote>{lowlightLabel}: “{score.lowlight.quote}”</blockquote></div><ResultActions sessionId={session.id} score={score} targetUserId={session.targetUserId} simulatedTarget={simulatedTarget}/></div></section>;
}
