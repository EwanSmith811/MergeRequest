import { ImageResponse } from 'next/og';
import { getSession } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const session = await getSession((await context.params).sessionId);
  if (!session?.score) return new Response('Result not found', { status: 404 });
  const score = session.score;

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#f2ece2', background: 'radial-gradient(circle at 86% 0%,#302019 0%,#141210 34%)', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 34, borderBottom: '2px solid rgba(255,248,238,.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="62" height="62" viewBox="0 0 18 18">
            <rect x="12" y="1" width="2" height="16" fill="#d97757"/><rect x="4" y="1" width="2" height="7" fill="#d97757"/><rect x="6" y="8" width="2" height="2" fill="#d97757"/><rect x="8" y="9" width="2" height="2" fill="#d97757"/><rect x="10" y="10" width="2" height="2" fill="#d97757"/><rect x="11" y="9.5" width="4" height="3" fill="#f4cbaf"/>
          </svg>
          <strong style={{ fontSize: 30, letterSpacing: 1 }}>MERGE REQUEST</strong>
        </div>
        <span style={{ color: '#d97757', fontSize: 22, letterSpacing: 3 }}>REVIEW COMPLETE</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ color: '#aaa096', fontSize: 26, letterSpacing: 5 }}>AURA SCORE</span>
        <span style={{ color: '#eaa079', fontSize: 194, fontWeight: 800, letterSpacing: -12 }}>{score.aura}</span>
        <span style={{ display: 'flex', width: 'fit-content', padding: '13px 22px', borderRadius: 10, background: 'rgba(217,119,87,.12)', border: '2px solid rgba(217,119,87,.3)', color: '#f4cbaf', fontSize: 32 }}>{score.tier}</span>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>{[['ICKS', score.ickCount], ['CURIOSITY', score.curiosity], ['RECOVERY', score.recovery]].map(([label, value]) => <div key={label} style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: 24, borderRadius: 14, background: '#1b1814', border: '2px solid rgba(255,248,238,.1)' }}><strong style={{ color: '#f2ece2', fontSize: 46 }}>{value}</strong><span style={{ color: '#887f76', fontSize: 19, letterSpacing: 2 }}>{label}</span></div>)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', padding: 30, borderRadius: 14, background: '#1b1814', border: '2px solid rgba(255,248,238,.1)', fontSize: 32, lineHeight: 1.38 }}><span style={{ color: '#d97757', fontSize: 20, letterSpacing: 3 }}>REVIEW COMMENT · {score.lowlight.at}</span><span style={{ marginTop: 12 }}>&quot;{score.lowlight.quote}&quot;</span></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6f675f', fontSize: 20, letterSpacing: 2 }}><span>TRAIN · REVIEW · SHIP</span><span>merge-request.app</span></div>
    </div>,
    { width: 1080, height: 1920 }
  );
}
