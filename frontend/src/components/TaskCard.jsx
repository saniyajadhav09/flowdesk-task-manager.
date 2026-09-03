const PRIORITY_COLOR = {
  low: '#5FA8D3',
  medium: '#F2A541',
  high: '#EF6C4D',
  urgent: '#E4423D',
};

export default function TaskCard({ task, onClick, draggable, onDragStart }) {
  const due = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = due && due < new Date() && task.status !== 'done';

  return (
    <div
      className="task-card"
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
    >
      <div className="task-card-top">
        <span
          className="priority-dot"
          style={{ background: PRIORITY_COLOR[task.priority] }}
          title={`${task.priority} priority`}
        />
        <span className="task-title">{task.title}</span>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-card-footer">
        {task.assignee ? (
          <span className="assignee-chip">{task.assignee.name}</span>
        ) : (
          <span className="assignee-chip unassigned">Unassigned</span>
        )}
        {due && (
          <span className={`due-chip ${isOverdue ? 'overdue' : ''}`}>
            {due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </div>
  );
}
