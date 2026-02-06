"use client";

import { useMemo, useState } from "react";

const viewOptions = ["day", "week", "month"];

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function getWeekDates(startDate) {
  const start = new Date(startDate);
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1);
  start.setDate(diff);
  return Array.from({ length: 7 }, (_, i) => {
    const next = new Date(start);
    next.setDate(start.getDate() + i);
    return next;
  });
}

function getMonthDates(startDate) {
  const date = new Date(startDate);
  date.setDate(1);
  const month = date.getMonth();
  const days = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export default function CalendarView({ tasks }) {
  const today = formatDate(new Date());
  const [view, setView] = useState("week");
  const [anchorDate, setAnchorDate] = useState(today);

  const data = useMemo(() => {
    if (view === "day") {
      return [new Date(anchorDate)];
    }
    if (view === "week") {
      return getWeekDates(anchorDate);
    }
    return getMonthDates(anchorDate);
  }, [view, anchorDate]);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (!task.start_date) return;
      if (!map.has(task.start_date)) {
        map.set(task.start_date, []);
      }
      map.get(task.start_date).push(task);
    });
    return map;
  }, [tasks]);

  return (
    <div className="calendar">
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {viewOptions.map((option) => (
          <button
            key={option}
            className={`tab ${view === option ? "active" : ""}`}
            onClick={() => setView(option)}
            type="button"
          >
            {option.toUpperCase()}
          </button>
        ))}
        <input
          type="date"
          value={anchorDate}
          onChange={(event) => setAnchorDate(event.target.value)}
        />
      </div>
      <div className={view === "month" ? "grid" : "calendar-row"}>
        {data.map((date) => {
          const key = formatDate(date);
          const dayTasks = tasksByDate.get(key) || [];
          return (
            <div className="calendar-cell" key={key}>
              <strong>{key}</strong>
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                {dayTasks.length === 0 && (
                  <span style={{ fontSize: 12, color: "#94a3b8" }}>No tasks</span>
                )}
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`badge ${task.priority}`}
                    style={{ justifyContent: "space-between" }}
                  >
                    {task.title} {task.start_time ? `· ${task.start_time}` : ""}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
