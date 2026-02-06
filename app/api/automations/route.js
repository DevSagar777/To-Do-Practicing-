import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import db from "../../../lib/db";

export async function GET() {
  const automations = db
    .prepare("SELECT * FROM automations ORDER BY created_at DESC")
    .all()
    .map((automation) => ({
      ...automation,
      conditions: JSON.parse(automation.conditions ?? "{}"),
      actions: JSON.parse(automation.actions ?? "[]"),
    }));
  return NextResponse.json({ automations });
}

export async function POST(request) {
  const body = await request.json();
  const now = new Date().toISOString();
  const automation = {
    id: uuid(),
    name: body.name,
    status: body.status ?? "active",
    trigger_type: body.trigger_type ?? "task_update",
    conditions: JSON.stringify(body.conditions ?? {}),
    actions: JSON.stringify(body.actions ?? []),
    created_at: now,
    updated_at: now,
  };

  db.prepare(
    `
    INSERT INTO automations (
      id, name, status, trigger_type, conditions, actions, created_at, updated_at
    ) VALUES (
      @id, @name, @status, @trigger_type, @conditions, @actions, @created_at, @updated_at
    )
  `
  ).run(automation);

  return NextResponse.json({
    automation: {
      ...automation,
      conditions: JSON.parse(automation.conditions),
      actions: JSON.parse(automation.actions),
    },
  });
}
