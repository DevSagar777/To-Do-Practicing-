"use client";

import { useState } from "react";

export default function AiPanel({ tasks }) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handlePlan = async () => {
    setLoading(true);
    const response = await fetch("/api/ai/plan-day", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
    const data = await response.json();
    setSuggestions(data.suggestions || []);
    setLoading(false);
  };

  return (
    <div className="grid">
      <div>
        <label htmlFor="ai-date">Target date</label>
        <input
          id="ai-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <button className="primary" onClick={handlePlan} type="button">
          {loading ? "Planning..." : "Plan my day"}
        </button>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>AI Schedule Suggestions</h3>
        {suggestions.length === 0 && (
          <p style={{ color: "#6b7280" }}>
            {tasks.length === 0
              ? "Create tasks to receive AI scheduling suggestions."
              : "No suggestions yet for this date."}
          </p>
        )}
        <ul>
          {suggestions.map((item) => (
            <li key={item.id} style={{ marginBottom: 8 }}>
              <strong>{item.title}</strong> · {item.suggested_block} · {item.duration_minutes}
              mins
              <div style={{ fontSize: 12, color: "#6b7280" }}>{item.reason}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
