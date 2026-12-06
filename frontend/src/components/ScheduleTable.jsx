import { dayName, formatRange } from '../utils/format.js';

export default function ScheduleTable({ schedules, onEdit, onDelete, busyId }) {
  if (!schedules || schedules.length === 0) {
    return <p className="empty">No schedule slots yet.</p>;
  }

  const actionable = Boolean(onEdit || onDelete);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Time</th>
            <th>Room</th>
            {actionable ? <th>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {schedules.map((schedule) => (
            <tr key={schedule.id}>
              <td>{dayName(schedule.day_of_week)}</td>
              <td>{formatRange(schedule.start_time, schedule.end_time)}</td>
              <td>{schedule.room}</td>
              {actionable ? (
                <td className="row-actions">
                  {onEdit ? (
                    <button
                      type="button"
                      className="button small ghost"
                      onClick={() => onEdit(schedule)}
                    >
                      Edit
                    </button>
                  ) : null}
                  {onDelete ? (
                    <button
                      type="button"
                      className="button small danger"
                      onClick={() => onDelete(schedule)}
                      disabled={busyId === schedule.id}
                    >
                      Delete
                    </button>
                  ) : null}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
