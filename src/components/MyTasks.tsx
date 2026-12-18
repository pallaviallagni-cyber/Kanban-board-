const CURRENT_USER_ID = "1";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  assignedToId: string;
}

interface MyTasksProps {
  tasks: Task[];
}

export default function MyTasks({ tasks }: MyTasksProps) {

  const myTasks = tasks.filter(
(task) => task.assignedToId === CURRENT_USER_ID
  );

  return (
    <div>
      <h1>My Tasks</h1>

      <p>
        Tasks assigned to me: {myTasks.length}
      </p>

      {myTasks.length === 0 ? (
        <p>No tasks assigned to you.</p>
      ) : (
        myTasks.map((task) => (
          <div key={task.id}>
            <h3>{task.title}</h3>

            <p>{task.description}</p>

            <p>Status: {task.status}</p>
          </div>
        ))
      )}
    </div>
  );
}