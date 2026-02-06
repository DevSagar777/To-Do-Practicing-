import { NextResponse } from "next/server";
import { listTasks } from "../../../../lib/tasks";

const priorityWeight = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export async function POST(request) {
  const body = await request.json();
  const targetDate = body.date;
  const tasks = listTasks().filter((task) => task.start_date === targetDate);
  const suggestions = tasks
    .filter((task) => task.status !== "completed")
    .sort(
      (a, b) =>
        (priorityWeight[b.priority] ?? 0) - (priorityWeight[a.priority] ?? 0)
    )
    .map((task, index) => ({
      id: task.id,
      title: task.title,
      suggested_block: task.start_time || `${9 + index}:00`,
      duration_minutes: task.duration_minutes ?? 30,
      reason: `Prioritized as ${task.priority}`,
    }));

  return NextResponse.json({ date: targetDate, suggestions });
}
