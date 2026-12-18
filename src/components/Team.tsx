import { teamMembers } from "../data/teamMembers";

interface Task {
  id: string;
  title: string;
  status: string;
  assignedToId: string;
}

interface TeamProps {
  tasks: Task[];
}

export default function Team({ tasks }: TeamProps) {

  return (
    <div>
      <h1>Team Members</h1>

      <div className="team-grid">

        {teamMembers.map((member) => {

          const memberTasks = tasks.filter(
            (task) => task.assignedToId === member.id
          );

          const completed = memberTasks.filter(
            (task) => task.status === "done"
          ).length;

          const pending = memberTasks.filter(
            (task) => task.status === "todo"
          ).length;

          const inProgress = memberTasks.filter(
            (task) => task.status === "progress"
          ).length;

          return (
            <div className="team-card" key={member.id}>

              <h2>{member.name}</h2>

              <p>{member.email}</p>

              <p>Total Tasks: {memberTasks.length}</p>

              <p>Completed: {completed}</p>

              <p>In Progress: {inProgress}</p>

              <p>Pending: {pending}</p>

            </div>
          );
        })}

      </div>
    </div>
  );
}