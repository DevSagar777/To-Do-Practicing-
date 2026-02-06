"use client";

export default function TaskList({ tasks, onUpdate, onDelete }) {
  return (
    <div className="list">
      {tasks.map((task) => (
        <div className="card" key={task.id}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <h3 style={{ margin: "0 0 4px" }}>{task.title}</h3>
              <p style={{ margin: 0, color: "#6b7280" }}>{task.description}</p>
            </div>
            <span className={`badge ${task.priority}`}>{task.priority}</span>
          </div>
          <p style={{ marginTop: 8 }}>
            {task.start_date} {task.start_time} → {task.end_date} {task.end_time}
          </p>
          <p style={{ marginTop: 4, color: "#4b5563" }}>
            Duration: {task.duration_minutes ?? "—"} mins · Status: {task.status}
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button
              className="primary"
              onClick={() =>
                onUpdate(task.id, {
                  status: task.status === "completed" ? "pending" : "completed",
                })
              }
            >
              {task.status === "completed" ? "Mark Pending" : "Mark Complete"}
            </button>
            <button
              onClick={() => onDelete(task.id)}
              style={{
                border: "1px solid #e2e8f0",
                background: "#fff",
                borderRadius: 10,
                padding: "10px 12px",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
