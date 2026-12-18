import { useEffect, useRef, useState } from "react";
import { db } from "./db/database";
import { DragDropProvider } from "@dnd-kit/react";
import DraggableTask from "./components/DraggableTask";
import DropColumn from "./components/DropColumn";
import TaskModal, { type NewTask } from "./components/TaskModal";
import { teamMembers } from "./data/teamMembers";
import {
  LayoutDashboard,
  CheckSquare,
  Settings,
  Search,
  Plus,
  Bell,
  MoreHorizontal,
  CalendarDays,
  MessageSquare,
  Paperclip,
  CircleHelp,
  ChevronDown,
  Zap,
  Users,
  Pencil,
  Trash2,
  Undo2,
  Redo2,
} from "lucide-react";

type Task = {
  id: number;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  date: string;
  comments: number;
  files: number;
  category: string;
  assignedToId: string;
};

type Column = {
  id: string;
  title: string;
  color: string;
  tasks: Task[];
};

type SavedTask = Task & {
  columnId: string;
};

const initialColumns: Column[] = [
  {
    id: "todo",
    title: "To Do",
    color: "bg-blue-500",
    tasks: [
      {
        id: 1,
        title: "Design Login Page",
        description: "Create a modern and responsive login page.",
        priority: "High",
        date: "Nov 30",
        comments: 3,
        files: 2,
        category: "Design",
        assignedToId: "1",
      },
      {
        id: 2,
        title: "Create Navigation Bar",
        description: "Build the main navigation for the application.",
        priority: "Medium",
        date: "Dec 02",
        comments: 2,
        files: 1,
        category: "Frontend",
        assignedToId: "1",
      },
      {
        id: 3,
        title: "Prepare Documentation",
        description: "Write project setup and usage documentation.",
        priority: "Low",
        date: "Dec 04",
        comments: 0,
        files: 0,
        category: "Planning",
        assignedToId: "2",
      },
    ],
  },
  {
    id: "progress",
    title: "In Progress",
    color: "bg-amber-500",
    tasks: [
      {
        id: 4,
        title: "Build Dashboard",
        description: "Develop the main dashboard interface.",
        priority: "High",
        date: "Nov 29",
        comments: 5,
        files: 3,
        category: "Frontend",
        assignedToId: "2",
      },
      {
        id: 5,
        title: "Implement Search",
        description: "Add search functionality for tasks.",
        priority: "Medium",
        date: "Dec 01",
        comments: 1,
        files: 0,
        category: "Development",
        assignedToId: "3",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    color: "bg-emerald-500",
    tasks: [
      {
        id: 6,
        title: "Setup React Project",
        description: "Create the React and TypeScript project.",
        priority: "High",
        date: "Nov 25",
        comments: 2,
        files: 1,
        category: "Development",
        assignedToId: "1",
      },
      {
        id: 7,
        title: "Create Project Structure",
        description: "Organize project folders and files.",
        priority: "Low",
        date: "Nov 26",
        comments: 0,
        files: 0,
        category: "Planning",
        assignedToId: "3",
      },
    ],
  },
];

const priorityStyles = {
  High: "bg-red-50 text-red-600",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-green-50 text-green-700",
};

function App() {
  const CURRENT_USER_ID = "1";

  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const columnsRef = useRef<Column[]>(initialColumns);

  const undoStack = useRef<Column[][]>([]);
  const redoStack = useRef<Column[][]>([]);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [search, setSearch] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState("todo");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const [activePage, setActivePage] = useState<
    "dashboard" | "myTasks" | "team"
  >("dashboard");

  // UPDATE COLUMNS AND SAVE UNDO HISTORY
  function updateColumns(updater: (previous: Column[]) => Column[]) {
    const previous = columnsRef.current;
    const next = updater(previous);

    if (next === previous) return;

    undoStack.current.push(previous);
    redoStack.current = [];

    columnsRef.current = next;
    setColumns(next);

    setCanUndo(true);
    setCanRedo(false);
  }

  // UNDO
  function handleUndo() {
    if (undoStack.current.length === 0) return;

    const previous = undoStack.current.pop()!;

    redoStack.current.push(columnsRef.current);

    columnsRef.current = previous;
    setColumns(previous);

    setCanUndo(undoStack.current.length > 0);
    setCanRedo(true);
  }

  // REDO
  function handleRedo() {
    if (redoStack.current.length === 0) return;

    const next = redoStack.current.pop()!;

    undoStack.current.push(columnsRef.current);

    columnsRef.current = next;
    setColumns(next);

    setCanUndo(true);
    setCanRedo(redoStack.current.length > 0);
  }

  // KEYBOARD SHORTCUTS
  useEffect(() => {
    function handleKeyboard(event: KeyboardEvent) {
      const target = event.target as HTMLElement;

      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();

        if (event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        handleRedo();
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, []);

  // ADD TASK
  function handleAddTask(newTask: NewTask) {
    const task: Task = {
      id: Date.now(),
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      date: newTask.date || "No date",
      comments: 0,
      files: 0,
      category: "General",
      assignedToId: newTask.assignedToId || "",
    };

    updateColumns((previousColumns) =>
      previousColumns.map((column) =>
        column.id === newTask.columnId
          ? {
              ...column,
              tasks: [...column.tasks, task],
            }
          : column
      )
    );

    setIsModalOpen(false);
    setSearch("");
  }

  // EDIT TASK
  function handleUpdateTask(updatedTask: NewTask) {
    if (!editingTask) return;

    updateColumns((previousColumns) =>
      previousColumns.map((column) => ({
        ...column,
        tasks:
          column.id === updatedTask.columnId
            ? [
                ...column.tasks.filter(
                  (task) => task.id !== editingTask.id
                ),
                {
                  ...editingTask,
                  ...updatedTask,
                },
              ]
            : column.tasks.filter(
                (task) => task.id !== editingTask.id
              ),
      }))
    );

    setEditingTask(null);
    setOpenMenuId(null);
  }

 
  // LOAD TASKS FROM INDEXEDDB
  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        const savedColumns = await db.transaction(
          "rw",
          db.tasks,
          async () => {
            const count = await db.tasks.count();

            // Add sample tasks on first visit.
            if (count === 0) {
              const sampleTasks = initialColumns.flatMap((column) =>
                column.tasks.map((task) => ({
                  ...task,
                  columnId: column.id,
                }))
              );

              await db.tasks.bulkAdd(sampleTasks);
            }

            return db.tasks.toArray();
          }
        );

        if (!active) return;

        const typedSavedTasks = savedColumns as unknown as SavedTask[];

        const restoredColumns: Column[] = initialColumns.map((column) => ({
          ...column,
          tasks: typedSavedTasks
            .filter((task) => task.columnId === column.id)
            .map(({ columnId, ...task }) => ({
              ...task,
              assignedToId: task.assignedToId ?? "1",
            })),
        }));

        columnsRef.current = restoredColumns;
        setColumns(restoredColumns);

        undoStack.current = [];
        redoStack.current = [];

        setCanUndo(false);
        setCanRedo(false);
      } catch (error) {
        console.error("Failed to load tasks:", error);

        if (active) {
          columnsRef.current = initialColumns;
          setColumns(initialColumns);
        }
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, []);


  // SAVE TASKS TO INDEXEDDB
  useEffect(() => {
    if (!isLoaded) return;

    async function saveTasks() {
      try {
        const allTasks = columns.flatMap((column) =>
          column.tasks.map((task) => ({
            ...task,
            columnId: column.id,
          }))
        );

        await db.transaction("rw", db.tasks, async () => {
          await db.tasks.clear();

          if (allTasks.length > 0) {
            await db.tasks.bulkPut(allTasks);
          }
        });
      } catch (error) {
        console.error("Failed to save tasks:", error);
      }
    }

    saveTasks();
  }, [columns, isLoaded]);

  // DELETE TASK
  function handleDeleteTask(taskId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    updateColumns((previousColumns) =>
      previousColumns.map((column) => ({
        ...column,
        tasks: column.tasks.filter((task) => task.id !== taskId),
      }))
    );

    setOpenMenuId(null);
  }

  // DRAG AND DROP
  function handleDragEnd(event: any) {
    if (event.canceled) return;

    const sourceId = String(event.operation.source?.id ?? "");
    const targetId = String(event.operation.target?.id ?? "");

    if (!sourceId.startsWith("task-")) return;
    if (!targetId.startsWith("column-")) return;

    const taskId = Number(sourceId.replace("task-", ""));
    const destinationColumnId = targetId.replace("column-", "");

    updateColumns((previousColumns) => {
      const sourceColumn = previousColumns.find((column) =>
        column.tasks.some((task) => task.id === taskId)
      );

      if (!sourceColumn || sourceColumn.id === destinationColumnId) {
        return previousColumns;
      }

      const movingTask = sourceColumn.tasks.find(
        (task) => task.id === taskId
      );

      if (!movingTask) return previousColumns;

      return previousColumns.map((column) => {
        if (column.id === sourceColumn.id) {
          return {
            ...column,
            tasks: column.tasks.filter((task) => task.id !== taskId),
          };
        }

        if (column.id === destinationColumnId) {
          return {
            ...column,
            tasks: [...column.tasks, movingTask],
          };
        }

        return column;
      });
    });
  }

  // DASHBOARD STATISTICS
  const totalTasks = columns.reduce(
    (total, column) => total + column.tasks.length,
    0
  );

  const inProgressTasks =
    columns.find((column) => column.id === "progress")?.tasks.length ?? 0;

  const completedTasks =
    columns.find((column) => column.id === "done")?.tasks.length ?? 0;

  // MY TASKS
  const myTaskEntries = columns.flatMap((column) =>
    column.tasks
      .filter((task) => task.assignedToId === CURRENT_USER_ID)
      .map((task) => ({
        task,
        status: column.title,
        columnId: column.id,
      }))
  );

  // TEAM MEMBER NAME
  const getMemberName = (memberId: string) =>
    teamMembers.find((member) => member.id === memberId)?.name ?? "Unassigned";

  // TEAM STATISTICS
  const assignedTaskCount = columns.reduce(
    (count, column) =>
      count + column.tasks.filter((task) => Boolean(task.assignedToId)).length,
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      {/* SIDEBAR */}
      <aside className="w-full border-b border-slate-200 bg-white p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Zap size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold">TaskFlow</h1>
            <p className="text-xs text-slate-400">Project Management</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          <button
            onClick={() => setActivePage("dashboard")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ${
              activePage === "dashboard"
                ? "bg-indigo-50 font-semibold text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => setActivePage("myTasks")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ${
              activePage === "myTasks"
                ? "bg-indigo-50 font-semibold text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <CheckSquare size={19} />
            My Tasks
          </button>

          <button
            onClick={() => setActivePage("team")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ${
              activePage === "team"
                ? "bg-indigo-50 font-semibold text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users size={19} />
            Team
          </button>
        </nav>

        <div className="mt-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            General
          </p>

          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-600 hover:bg-slate-100">
            <Settings size={19} />
            Settings
          </button>

          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-600 hover:bg-slate-100">
            <CircleHelp size={19} />
            Help Center
          </button>
        </div>

        <div className="mt-10 rounded-2xl bg-indigo-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-indigo-700">
            <Zap size={18} />
            <span className="font-semibold">Pro Tip</span>
          </div>

          <p className="text-sm leading-6 text-slate-600">
            Organize your tasks and track your progress every day!
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-5 md:p-8">
        {/* DASHBOARD */}
        {activePage === "dashboard" && (
          <>
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-sm text-slate-400">
                  Workspace / Dashboard
                </p>

                <h2 className="text-2xl font-bold md:text-3xl">
                  My Workspace
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your projects and track your team's progress.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600">
                  <Bell size={20} />
                </button>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                    P
                  </div>

                  <div className="hidden sm:block">
                    <p className="text-sm font-semibold">My Profile</p>
                    <p className="text-xs text-slate-400">Administrator</p>
                  </div>

                  <ChevronDown size={16} />
                </div>
              </div>
            </header>

            {/* STATISTICS */}
            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Total Tasks</p>
                <h3 className="mt-2 text-3xl font-bold">{totalTasks}</h3>
                <p className="mt-2 text-xs text-indigo-600">
                  All workspace tasks
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">In Progress</p>
                <h3 className="mt-2 text-3xl font-bold">{inProgressTasks}</h3>
                <p className="mt-2 text-xs text-amber-600">
                  Currently working
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Completed</p>
                <h3 className="mt-2 text-3xl font-bold">{completedTasks}</h3>
                <p className="mt-2 text-xs text-emerald-600">
                  Successfully completed
                </p>
              </div>
            </section>

            {/* BOARD HEADER */}
            <section className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">Project Board</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Organize your work with Kanban.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Undo2 size={18} />
                  Undo
                </button>

                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Redo2 size={18} />
                  Redo
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedColumn("todo");
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={19} />
                  Add Task
                </button>
              </div>
            </section>

            {/* SEARCH */}
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <Search size={19} className="text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            {/* KANBAN BOARD */}
            <DragDropProvider onDragEnd={handleDragEnd}>
              <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
                {columns.map((column) => {
                  const filteredTasks = column.tasks.filter((task) =>
                    task.title.toLowerCase().includes(search.toLowerCase())
                  );

                  return (
                    <DropColumn key={column.id} id={column.id}>
                      <div className="rounded-2xl bg-slate-100 p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${column.color}`}
                            />

                            <h4 className="font-bold">{column.title}</h4>

                            <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500">
                              {column.tasks.length}
                            </span>
                          </div>

                          <button className="rounded-lg p-2 text-slate-500 hover:bg-white">
                            <MoreHorizontal size={20} />
                          </button>
                        </div>

                        <div className="space-y-3">
                          {filteredTasks.map((task) => (
                            <DraggableTask key={task.id} id={task.id}>
                              <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                                <div className="mb-3 flex items-center justify-between">
                                  <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600">
                                    {task.category}
                                  </span>

                                  <div className="relative">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setOpenMenuId(
                                          openMenuId === task.id
                                            ? null
                                            : task.id
                                        )
                                      }
                                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                    >
                                      <MoreHorizontal size={19} />
                                    </button>

                                    {openMenuId === task.id && (
                                      <div className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingTask(task);
                                            setOpenMenuId(null);
                                          }}
                                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50"
                                        >
                                          <Pencil size={16} />
                                          Edit Task
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeleteTask(task.id)
                                          }
                                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                        >
                                          <Trash2 size={16} />
                                          Delete Task
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <h5 className="font-bold">{task.title}</h5>

                                <p className="mt-2 text-sm leading-5 text-slate-500">
                                  {task.description}
                                </p>

                                <p className="mt-2 text-xs text-indigo-600">
                                  Assigned to: {getMemberName(task.assignedToId)}
                                </p>

                                <div className="mt-4 flex items-center justify-between">
                                  <span
                                    className={`rounded-md px-2 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                                  >
                                    {task.priority} Priority
                                  </span>

                                  <span className="flex items-center gap-1 text-xs text-slate-400">
                                    <CalendarDays size={14} />
                                    {task.date}
                                  </span>
                                </div>

                                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                                  <span className="flex items-center gap-1">
                                    <MessageSquare size={14} />
                                    {task.comments}
                                  </span>

                                  <span className="flex items-center gap-1">
                                    <Paperclip size={14} />
                                    {task.files}
                                  </span>
                                </div>
                              </article>
                            </DraggableTask>
                          ))}

                          {filteredTasks.length === 0 && (
                            <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-400">
                              No tasks found
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedColumn(column.id);
                            setIsModalOpen(true);
                          }}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600"
                        >
                          <Plus size={17} />
                          Add a task
                        </button>
                      </div>
                    </DropColumn>
                  );
                })}
              </section>
            </DragDropProvider>

            <footer className="mt-10 text-center text-xs text-slate-400">
              TaskFlow © 2026. Manage your work smarter.
            </footer>
          </>
        )}

        {/* MY TASKS PAGE */}
        {activePage === "myTasks" && (
          <section>
            <div className="mb-6">
              <p className="text-sm text-slate-400">Workspace / My Tasks</p>
              <h2 className="mt-1 text-3xl font-bold">My Tasks</h2>

              <p className="mt-2 text-sm text-slate-500">
                Tasks assigned to {getMemberName(CURRENT_USER_ID)}, organized
                by status.
              </p>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {columns.map((column) => {
                const count = column.tasks.filter(
                  (task) => task.assignedToId === CURRENT_USER_ID
                ).length;

                return (
                  <div
                    key={column.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <p className="text-sm text-slate-500">{column.title}</p>
                    <p className="mt-2 text-3xl font-bold">{count}</p>
                    <p className="mt-1 text-xs text-slate-400">Your tasks</p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              {myTaskEntries.map(({ task, status }) => (
                <article
                  key={task.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{task.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    </div>

                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>{task.priority} priority</span>
                    <span>{task.category}</span>
                    <span>{task.date}</span>
                    <span>Assigned to: {getMemberName(task.assignedToId)}</span>
                  </div>
                </article>
              ))}

              {myTaskEntries.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
                  No tasks are assigned to you yet. Open Dashboard, add or edit
                  a task, and select your name in the assignment field.
                </p>
              )}
            </div>
          </section>
        )}

        {/* TEAM PAGE */}
        {activePage === "team" && (
          <section>
            <div className="mb-6">
              <p className="text-sm text-slate-400">Workspace / Team</p>
              <h2 className="mt-1 text-3xl font-bold">Team Overview</h2>

              <p className="mt-2 text-sm text-slate-500">
                View each team member and the tasks assigned to them.
              </p>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">All Tasks</p>
                <p className="mt-2 text-3xl font-bold">{totalTasks}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Assigned Tasks</p>
                <p className="mt-2 text-3xl font-bold">{assignedTaskCount}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Unassigned Tasks</p>
                <p className="mt-2 text-3xl font-bold">
                  {totalTasks - assignedTaskCount}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {teamMembers.map((member) => {
                const memberTasks = columns.flatMap((column) =>
                  column.tasks
                    .filter((task) => task.assignedToId === member.id)
                    .map((task) => ({
                      task,
                      status: column.title,
                    }))
                );

                return (
                  <div
                    key={member.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">{member.name}</h3>
                        <p className="text-sm text-slate-500">
                          {member.role} · {member.email}
                        </p>
                      </div>

                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {memberTasks.length}{" "}
                        {memberTasks.length === 1 ? "task" : "tasks"}
                      </span>
                    </div>

                    {memberTasks.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {memberTasks.map(({ task, status }) => (
                          <article
                            key={task.id}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <h4 className="font-semibold">{task.title}</h4>

                              <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-600">
                                {status}
                              </span>
                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                              {task.description}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                              <span>{task.priority} priority</span>
                              <span>{task.category}</span>
                              <span>{task.date}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
                        No tasks assigned to this member yet.
                      </p>
                    )}
                  </div>
                );
              })}

              {/* UNASSIGNED TASKS */}
              {columns.some((column) =>
                column.tasks.some((task) => !task.assignedToId)
              ) && (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-5">
                  <h3 className="font-semibold text-amber-800">
                    Unassigned tasks
                  </h3>

                  <div className="mt-3 space-y-2">
                    {columns.flatMap((column) =>
                      column.tasks
                        .filter((task) => !task.assignedToId)
                        .map((task) => (
                          <div
                            key={task.id}
                            className="rounded-lg bg-white p-3 text-sm"
                          >
                            <span className="font-medium">{task.title}</span>
                            <span className="ml-2 text-slate-500">
                              ({column.title})
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* ADD TASK MODAL */}
      {isModalOpen && (
        <TaskModal
          defaultColumn={selectedColumn}
          onClose={() => setIsModalOpen(false)}
          onSave={handleAddTask}
        />
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <TaskModal
          key={editingTask.id}
          defaultColumn={
            columns.find((column) =>
              column.tasks.some((task) => task.id === editingTask.id)
            )?.id ?? "todo"
          }
          initialTask={{
            ...editingTask,
            columnId:
              columns.find((column) =>
                column.tasks.some((task) => task.id === editingTask.id)
              )?.id ?? "todo",
          }}
          onClose={() => setEditingTask(null)}
          onSave={handleUpdateTask}
        />
      )}
    </div>
  );
}

export default App;
