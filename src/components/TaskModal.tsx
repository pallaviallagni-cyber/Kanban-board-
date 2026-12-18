
import { useState, type FormEvent } from "react";
import { teamMembers } from "../data/teamMembers";

export type NewTask = {
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  date: string;
  columnId: string;
  assignedToId: string;
};

type EditableTask = NewTask & {
  id: number;
};

type TaskModalProps = {
  onClose: () => void;
  onSave: (task: NewTask) => void;
  defaultColumn: string;
  initialTask?: EditableTask;
};

function TaskModal({
  onClose,
  onSave,
  defaultColumn,
  initialTask,
}: TaskModalProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");

  const [description, setDescription] = useState(
    initialTask?.description ?? ""
  );

  const [priority, setPriority] = useState<NewTask["priority"]>(
    initialTask?.priority ?? "Medium"
  );

  const [date, setDate] = useState(
    initialTask?.date && /^\d{4}-\d{2}-\d{2}$/.test(initialTask.date)
      ? initialTask.date
      : ""
  );

  const [columnId, setColumnId] = useState(
    initialTask?.columnId ?? defaultColumn
  );

  const [assignedToId, setAssignedToId] = useState(
    initialTask?.assignedToId ?? ""
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      alert("Please enter a task title.");
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      date,
      columnId,
      assignedToId,
    });

    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {initialTask ? "Edit Task" : "Create New Task"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {initialTask
                ? "Update your task details."
                : "Add a new task to your project board."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Task Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Task Title *
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter task title"
              required
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter task description"
              rows={3}
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Priority and Due Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Priority
              </label>

              <select
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as NewTask["priority"])
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-3"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Due Date
              </label>

              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-3"
              />
            </div>

          </div>

          {/* Select Column */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Select Column
            </label>

            <select
              value={columnId}
              onChange={(event) => setColumnId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3"
            >
              <option value="todo">To Do</option>
              <option value="progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Assigned To */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Assigned To
            </label>

            <select
              value={assignedToId}
              onChange={(event) => setAssignedToId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-indigo-500"
            >
              <option value="">Unassigned</option>

              {teamMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {initialTask ? "Update Task" : "Save Task"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
