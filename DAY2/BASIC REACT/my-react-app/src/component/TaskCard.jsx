import { CalendarDays, MoreHorizontal } from "lucide-react";

function TaskCard({ task }) {
    return (
        <article className="task-card">
            <div className={`task-check${task.completed ? " checked" : ""}`} aria-label={task.completed ? "Completed" : "In progress"}>
                {task.completed && <span aria-hidden="true">✓</span>}
            </div>
            <div className="task-card-main">
                <div className="task-card-heading">
                    <div>
                        <span className={`task-project project-${task.projectColor}`}>{task.project}</span>
                        <h3>{task.title}</h3>
                    </div>
                    <button className="small-icon-button task-more" type="button" aria-label={`More options for ${task.title}`}>
                        <MoreHorizontal size={19} />
                    </button>
                </div>
                <p className="task-description">{task.description}</p>
                <div className="task-card-footer">
                    <span className={`task-priority priority-${task.priority.toLowerCase()}`}>
                        <span className="priority-dot" />{task.priority}
                    </span>
                    <span className="task-due"><CalendarDays size={14} />{task.dueDate}</span>
                    <span className="task-assignee">
                        <span className={`avatar avatar-${task.avatarColor}`}>{task.initials}</span>
                        {task.assignee}
                    </span>
                </div>
            </div>
        </article>
    );
}

export default TaskCard;