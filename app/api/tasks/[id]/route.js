import { NextResponse } from "next/server";
import { deleteTask, getTask, updateTask, findConflicts } from "../../../../lib/tasks";

export async function GET(_request, { params }) {
  const task = getTask(params.id);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ task });
}

export async function PATCH(request, { params }) {
  const body = await request.json();
  const task = updateTask(params.id, body);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const conflicts = findConflicts(task);
  return NextResponse.json({ task, conflicts });
}

export async function DELETE(_request, { params }) {
  const task = getTask(params.id);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  deleteTask(params.id);
  return NextResponse.json({ ok: true });
}
