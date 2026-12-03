import { useState } from "react";
import { ArrowDownWideNarrow, Plus } from "lucide-react";
import TaskCard from "./TaskCard";

const tasks = [
    {
        id: 1,
        title: "Finalize homepage wireframes",
        description: "Review the updated landing page flow and share feedback with the design team.",
        project: "Website redesign",
        projectColor: "violet",
        priority: "High",
        dueDate: "Today",
        assignee: "You",
        initials: "AM",
        avatarColor: "purple",
        completed: false,
    },
    {
        id: 2,
        title: "Prepare product launch assets",
        description: "Collect the final product shots and prepare social assets for next week's launch.",
        project: "Marketing",
        projectColor: "blue",
        priority: "Medium",
        dueDate: "Tomorrow",
        assignee: "Jordan Lee",
        initials: "JL",
        avatarColor: "orange",
        completed: false,
    },
    {
        id: 3,
        title: "Update onboarding checklist",
        description: "Add the new account setup steps and make sure the help links are up to date.",
        project: "Mobile app",
        projectColor: "orange",
        priority: "Low",
        dueDate: "Nov 28",
        assignee: "You",
        initials: "AM",
        avatarColor: "purple",
        completed: false,
    },
    {
        id: 4,
        title: "Share brand guidelines with the team",
        description: "Upload the approved color palette, typography, and logo files to the shared folder.",
        project: "Brand identity",
        projectColor: "teal",
        priority: "Medium",
        dueDate: "Nov 26",
        assignee: "Sam Rivera",
        initials: "SR",
        avatarColor: "teal",
        completed: true,
    },
];

function TaskList() {
    const [activeFilter, setActiveFilter] = useState("All tasks");
    const filteredTasks = tasks.filter((task) => {
        if (activeFilter === "In progress") return !task.completed;
        if (activeFilter === "Completed") return task.completed;
        return true;
    });

    return (
        <section className="tasks-section" id="my-tasks" aria-labelledby="tasks-title">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">YOUR WORK, AT A GLANCE</p>
                    <h2 id="tasks-title">My tasks</h2>
                </div>
                <button className="primary-button" type="button">
                    <Plus size={17} /> New task
                </button>
            </div>

            <div className="task-toolbar">
                <div className="task-filters" role="tablist" aria-label="Filter tasks">
                    {["All tasks", "In progress", "Completed"].map((filter) => (
                        <button
                            className={`filter-button${activeFilter === filter ? " selected" : ""}`}
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            role="tab"
                            aria-selected={activeFilter === filter}
                            type="button"
                        >
                            {filter}
                        </button>
                    ))}
                </div>
                <button className="sort-button" type="button"><ArrowDownWideNarrow size={16} /> Sort</button>
            </div>

            <div className="task-list">
                {filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)}
            </div>
            <p className="task-count">Showing {filteredTasks.length} of {tasks.length} tasks</p>
        </section>
    );
}

export default TaskList;