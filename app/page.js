"use client";

import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import CalendarView from "./components/CalendarView";
import AiPanel from "./components/AiPanel";
import AutomationPanel from "./components/AutomationPanel";

const tabs = ["tasks", "calendar", "ai", "automations"];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("tasks");
  const [tasks, setTasks] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [notice, setNotice] = useState("");

  const loadTasks = async () => {
    const response = await fetch("/api/tasks");
    const data = await response.json();
    setTasks(data.tasks);
  };

  const loadAutomations = async () => {
    const response = await fetch("/api/automations");
    const data = await response.json();
    setAutomations(data.automations);
  };

  useEffect(() => {
    loadTasks();
    loadAutomations();
  }, []);

  const handleCreateTask = async (payload) => {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (data.conflicts?.length) {
      setNotice(`Conflict detected with ${data.conflicts.length} task(s).`);
    } else {
      setNotice("Task scheduled with no conflicts.");
    }
    await loadTasks();
  };

  const handleUpdateTask = async (id, payload) => {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (data.conflicts?.length) {
      setNotice(`Conflict detected with ${data.conflicts.length} task(s).`);
    }
    await loadTasks();
  };

  const handleDeleteTask = async (id) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setNotice("Task removed.");
    await loadTasks();
  };

  const handleCreateAutomation = async (payload) => {
    await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setNotice("Automation saved.");
    await loadAutomations();
  };

  const handleRunAutomation = async (id) => {
    await fetch(`/api/automations/${id}/run`, { method: "POST" });
    setNotice("Automation executed (simulated).");
  };

  return (
    <main>
      <header>
        <h1>AI-Powered To-Do & Calendar</h1>
        <p style={{ margin: 0, color: "#6b7280" }}>
          Plan, prioritize, and automate your day with intelligent scheduling.
        </p>
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
        {notice && <div className="notice">{notice}</div>}
      </header>

      {activeTab === "tasks" && (
        <section className="grid">
          <div>
            <TaskForm onCreate={handleCreateTask} />
          </div>
          <div>
            <TaskList
              tasks={tasks}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
            />
          </div>
        </section>
      )}

      {activeTab === "calendar" && (
        <section>
          <CalendarView tasks={tasks} />
        </section>
      )}

      {activeTab === "ai" && (
        <section>
          <AiPanel tasks={tasks} />
        </section>
      )}

      {activeTab === "automations" && (
        <section>
          <AutomationPanel
            automations={automations}
            onCreate={handleCreateAutomation}
            onRun={handleRunAutomation}
          />
        </section>
      )}
    </main>
  );
}
