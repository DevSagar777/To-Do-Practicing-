import { NextResponse } from "next/server";
import { createTask, listTasks, findConflicts } from "../../../lib/tasks";

export async function GET() {
  const tasks = listTasks();
  return NextResponse.json({ tasks });
}

export async function POST(request) {
  const body = await request.json();
  const task = createTask(body);
  const conflicts = findConflicts(task);
  return NextResponse.json({ task, conflicts });
}
