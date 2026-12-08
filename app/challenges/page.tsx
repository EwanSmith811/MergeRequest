import { TrainerClient } from '@/components/TrainerClient';
import { getPracticeCatalog } from '@/lib/practiceCatalog';
import { getViewer } from '@/lib/viewer';
import { hasTranscription } from '@/lib/env';

export default async function ChallengesPage() {
  const [viewer, { scenarios, previewOnly }] = await Promise.all([getViewer(), getPracticeCatalog()]);
  const rotation = scenarios.filter(scene => scene.kind === 'daily').sort((a, b) => (a.dailyOrder ?? 0) - (b.dailyOrder ?? 0));
  const daily = rotation.find(scene => scene.isDaily) ?? rotation[0];
  return <section className="section training-page">
    <h1 className="page-title">Daily challenge</h1>
    {daily ? <>
      <TrainerClient scenarios={[daily]} guest={!viewer || previewOnly} previewOnly={previewOnly} voiceEnabled={hasTranscription() && !previewOnly}/>
      <details className="card challenge-rotation"><summary>This week’s challenges</summary>
        <ol className="rotation-list">{rotation.map(scene => <li key={scene.id}><span>Day {(scene.dailyOrder ?? 0) + 1}</span><strong>{scene.title}</strong>{scene.isDaily && <em>Today</em>}</li>)}</ol>
      </details>
    </> : <p className="empty">There are no daily challenges scheduled.</p>}
  </section>;
}
