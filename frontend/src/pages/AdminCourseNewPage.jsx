import { Link, useNavigate } from 'react-router-dom';

import CourseForm from '../components/CourseForm.jsx';
import { api } from '../api/client.js';

export default function AdminCourseNewPage() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const course = await api('/admin/courses', { method: 'POST', body: values });
    navigate(`/admin/courses/${course.id}`, { replace: true });
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Add course</h1>
          <p className="muted">Create a course, then add its weekly schedule slots.</p>
        </div>
        <Link to="/admin/courses" className="button ghost">
          Back to courses
        </Link>
      </div>

      <CourseForm
        submitLabel="Create course"
        onSubmit={handleCreate}
        onCancel={() => navigate('/admin/courses')}
      />
    </section>
  );
}
