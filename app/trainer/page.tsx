import { TrainerClient } from '@/components/TrainerClient';
import { listTrainingScenarios } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function TrainerPage() {
  const viewer = await getViewer();
  return <section className="section training-page"><div className="training-page-heading"><p className="kicker">&#47;&#47; PRACTICE ENVIRONMENT</p><p>Checkout a stable scenario or generate a fresh branch.</p></div><TrainerClient scenarios={await listTrainingScenarios(viewer?.id)} allowGenerate/></section>;
}
