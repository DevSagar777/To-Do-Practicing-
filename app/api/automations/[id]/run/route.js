import { NextResponse } from "next/server";
import db from "../../../../../lib/db";

export async function POST(_request, { params }) {
  const automation = db
    .prepare("SELECT * FROM automations WHERE id = ?")
    .get(params.id);

  if (!automation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const actions = JSON.parse(automation.actions ?? "[]");
  return NextResponse.json({
    automation_id: params.id,
    status: "executed",
    executed_actions: actions,
  });
}
