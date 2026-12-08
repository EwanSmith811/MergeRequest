import { CourseClient } from '@/components/CourseClient';
import { courseModules } from '@/lib/courseData';
import { getCourseProgress } from '@/lib/store';
import { getViewer } from '@/lib/viewer';
import { hasTranscription } from '@/lib/env';

export default async function CoursePage() {
  const viewer = await getViewer();
  return <section className="section"><div className="section-head"><div>
    <h1 className="page-title">Conversation lessons</h1>
    <p className="lede">Choose a lesson, try its knowledge check, then put the skill into your own words.</p>
  </div></div><CourseClient modules={courseModules} initialCompleted={viewer ? await getCourseProgress(viewer.id) : []} syncEnabled={Boolean(viewer)} voiceEnabled={Boolean(viewer) && hasTranscription()}/></section>;
}
