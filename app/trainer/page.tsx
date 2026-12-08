import { TrainerClient } from '@/components/TrainerClient';
import { getPracticeCatalog } from '@/lib/practiceCatalog';
import { getViewer } from '@/lib/viewer';
import { hasTranscription } from '@/lib/env';

export default async function TrainerPage() {
  const viewer = await getViewer();
  const { scenarios, previewOnly } = await getPracticeCatalog(viewer?.id);
  return <section className="section training-page">
    <h1 className="page-title">Practice scenes</h1>
    <TrainerClient scenarios={scenarios.filter(scene => scene.kind !== 'daily')} allowGenerate={Boolean(viewer) && !previewOnly} guest={!viewer || previewOnly} previewOnly={previewOnly} voiceEnabled={hasTranscription() && !previewOnly}/>
  </section>;
}
