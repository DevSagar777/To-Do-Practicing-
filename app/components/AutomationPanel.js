"use client";

import { useState } from "react";

const initialAutomation = {
  name: "",
  trigger_type: "task_update",
  status: "active",
  conditions: "{\n  \"priority\": \"urgent\"\n}",
  actions: "[\n  {\"type\": \"notify\", \"channel\": \"slack\", \"message\": \"Urgent task!\"}\n]",
};

export default function AutomationPanel({ automations, onCreate, onRun }) {
  const [form, setForm] = useState(initialAutomation);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      conditions: JSON.parse(form.conditions),
      actions: JSON.parse(form.actions),
    };
    await onCreate(payload);
    setForm(initialAutomation);
  };

  return (
    <div className="grid">
      <form onSubmit={handleSubmit} className="card">
        <h3 style={{ marginTop: 0 }}>Create Automation</h3>
        <label htmlFor="automation-name">Name</label>
        <input
          id="automation-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <label htmlFor="automation-trigger">Trigger</label>
        <select
          id="automation-trigger"
          name="trigger_type"
          value={form.trigger_type}
          onChange={handleChange}
        >
          <option value="task_update">Task Update</option>
          <option value="event_create">Event Create</option>
          <option value="webhook">Webhook</option>
          <option value="schedule">Schedule</option>
        </select>
        <label htmlFor="automation-conditions">Conditions (JSON)</label>
        <textarea
          id="automation-conditions"
          name="conditions"
          value={form.conditions}
          onChange={handleChange}
        />
        <label htmlFor="automation-actions">Actions (JSON)</label>
        <textarea
          id="automation-actions"
          name="actions"
          value={form.actions}
          onChange={handleChange}
        />
        <button className="primary" type="submit" style={{ marginTop: 12 }}>
          Save Automation
        </button>
      </form>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Automation Hub</h3>
        <div className="list">
          {automations.length === 0 && (
            <p style={{ color: "#6b7280" }}>No automations created yet.</p>
          )}
          {automations.map((automation) => (
            <div key={automation.id} className="card" style={{ background: "#fff" }}>
              <strong>{automation.name}</strong>
              <p style={{ margin: "6px 0" }}>
                Trigger: {automation.trigger_type} · Status: {automation.status}
              </p>
              <button
                className="primary"
                type="button"
                onClick={() => onRun(automation.id)}
              >
                Run Automation
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
