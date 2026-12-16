import { Metadata } from "next";

import { TasksTable } from "./_core/components/tasks-table";

export const metadata: Metadata = {
  title: "Tasks - nClarity",
  description: "Manage tasks across your buildings.",
};

export default function TasksPage() {
  return <TasksTable />;
}
