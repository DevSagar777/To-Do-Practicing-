"use client";

import { useState } from "react";

const initialState = {
  title: "",
  description: "",
  start_date: "",
  end_date: "",
  start_time: "",
  end_time: "",
  priority: "medium",
  status: "pending",
  recurrence_rule: "",
};

export default function TaskForm({ onCreate }) {
  const [form, setForm] = useState(initialState);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onCreate(form);
    setForm(initialState);
  };

  return (
    <form onSubmit={handleSubmit} className="grid">
      <div>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="start_date">Start Date</label>
        <input
          id="start_date"
          name="start_date"
          type="date"
          value={form.start_date}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="end_date">End Date</label>
        <input
          id="end_date"
          name="end_date"
          type="date"
          value={form.end_date}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="start_time">Start Time</label>
        <input
          id="start_time"
          name="start_time"
          type="time"
          value={form.start_time}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="end_time">End Time</label>
        <input
          id="end_time"
          name="end_time"
          type="time"
          value={form.end_time}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          name="priority"
          value={form.priority}
          onChange={handleChange}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
      <div>
        <label htmlFor="status">Status</label>
        <select
          id="status"
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      <div>
        <label htmlFor="recurrence_rule">Recurrence Rule (RRULE)</label>
        <input
          id="recurrence_rule"
          name="recurrence_rule"
          placeholder="FREQ=WEEKLY;INTERVAL=1"
          value={form.recurrence_rule}
          onChange={handleChange}
        />
      </div>
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <button type="submit" className="primary">Create Task</button>
      </div>
    </form>
  );
}
