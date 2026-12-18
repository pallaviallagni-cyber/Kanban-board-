
import Dexie, { type Table } from "dexie";

export type SavedTask = {
  id: number;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  date: string;
  columnId: string;
  comments: number;
  files: number;
  category: string;
  assignedToId?: string;
};

class TaskDatabase extends Dexie {
  tasks!: Table<SavedTask, number>;

  constructor() {
    super("TaskFlowDatabase");

    this.version(1).stores({
      tasks: "id, columnId, priority",
    });
  }
}

export const db = new TaskDatabase();
