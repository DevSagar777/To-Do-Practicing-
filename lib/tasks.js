import { v4 as uuid } from "uuid";
import db from "./db";

export function listTasks() {
  return db.prepare("SELECT * FROM tasks ORDER BY start_date, start_time").all();
}

export function getTask(id) {
  return db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
}

export function createTask(data) {
  const now = new Date().toISOString();
  const id = uuid();
  const duration = calculateDuration(data.start_time, data.end_time);
  const stmt = db.prepare(`
    INSERT INTO tasks (
      id, title, description, start_date, end_date, start_time, end_time,
      duration_minutes, priority, status, category, recurrence_rule,
      recurrence_until, created_at, updated_at
    ) VALUES (
      @id, @title, @description, @start_date, @end_date, @start_time, @end_time,
      @duration_minutes, @priority, @status, @category, @recurrence_rule,
      @recurrence_until, @created_at, @updated_at
    )
  `);
  stmt.run({
    id,
    title: data.title,
    description: data.description ?? "",
    start_date: data.start_date,
    end_date: data.end_date,
    start_time: data.start_time,
    end_time: data.end_time,
    duration_minutes: duration,
    priority: data.priority ?? "medium",
    status: data.status ?? "pending",
    category: data.category ?? "",
    recurrence_rule: data.recurrence_rule ?? "",
    recurrence_until: data.recurrence_until ?? "",
    created_at: now,
    updated_at: now,
  });
  return getTask(id);
}

export function updateTask(id, data) {
  const existing = getTask(id);
  if (!existing) return null;
  const merged = { ...existing, ...data };
  const duration = calculateDuration(merged.start_time, merged.end_time);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE tasks SET
      title = @title,
      description = @description,
      start_date = @start_date,
      end_date = @end_date,
      start_time = @start_time,
      end_time = @end_time,
      duration_minutes = @duration_minutes,
      priority = @priority,
      status = @status,
      category = @category,
      recurrence_rule = @recurrence_rule,
      recurrence_until = @recurrence_until,
      updated_at = @updated_at
    WHERE id = @id
  `).run({
    id,
    title: merged.title,
    description: merged.description,
    start_date: merged.start_date,
    end_date: merged.end_date,
    start_time: merged.start_time,
    end_time: merged.end_time,
    duration_minutes: duration,
    priority: merged.priority,
    status: merged.status,
    category: merged.category,
    recurrence_rule: merged.recurrence_rule,
    recurrence_until: merged.recurrence_until,
    updated_at: now,
  });

  return getTask(id);
}

export function deleteTask(id) {
  return db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
}

export function findConflicts(task) {
  if (!task.start_date || !task.start_time || !task.end_time) return [];
  return db
    .prepare(
      `
      SELECT * FROM tasks
      WHERE start_date = ?
      AND id != ?
      AND (
        (start_time < ? AND end_time > ?)
        OR (start_time < ? AND end_time > ?)
        OR (start_time >= ? AND end_time <= ?)
      )
    `
    )
    .all(
      task.start_date,
      task.id ?? "",
      task.end_time,
      task.end_time,
      task.start_time,
      task.start_time,
      task.start_time,
      task.end_time
    );
}

function calculateDuration(startTime, endTime) {
  if (!startTime || !endTime) return null;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  const diff = end - start;
  return diff > 0 ? diff : null;
}
