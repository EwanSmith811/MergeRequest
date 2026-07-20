import { CourseClient } from '@/components/CourseClient';
import { courseModules } from '@/lib/courseData';
import { getCourseProgress } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function CoursePage() {
  const viewer = await getViewer();
  return <section className="section"><div className="section-head"><div><p className="kicker">&#47;&#47; SOCIAL PLAYBOOK</p><h1 className="page-title">Understand it.<br/>Retrieve it. Ship it.</h1><p className="lede">Each lesson explains the psychology, checks recall, and requires a written or spoken rep before the pattern is marked stable.</p></div></div><CourseClient modules={courseModules} initialCompleted={viewer ? await getCourseProgress(viewer.id) : []} syncEnabled={Boolean(viewer)}/></section>;
}
