# AI-Powered To-Do & Calendar Management App

## Architecture Diagram (Textual)

```
[Mobile/Web Clients]
        |
        v
[API Gateway + Auth (RBAC, Rate Limits)]
        |
        v
[Core App Services]
  |        |         |            |
  v        v         v            v
Task   Calendar   Automation   AI Orchestrator
Svc     Svc         Svc           Svc
  |        |         |            |
  +--------+---------+------------+
        |
        v
[Data Layer]
 Postgres (tasks, events, automations, users)
 Redis (caching, job queues)
 Vector DB (embeddings, user memory)
        |
        v
[Integrations]
 Google Calendar | Notion | Slack | Email | Webhooks
```

**Explanation**
- **Clients**: Responsive web + mobile-first UI with calendar-first navigation.
- **API Gateway**: Auth, RBAC, throttling, and routing to services.
- **Core Services**:
  - **Task Service**: CRUD, recurrence rules, priority/status, duration calc.
  - **Calendar Service**: Views, time-blocking, conflict detection, DnD updates.
  - **Automation Service**: Triggers, conditions, actions with connectors.
  - **AI Orchestrator**: Context builder, planner, and agent tooling.
- **Data Layer**: Postgres for transactional data; Redis for caching + queues; vector DB for AI memory and embeddings.
- **Integrations**: External services with OAuth and webhook listeners.

## Database Schema (PostgreSQL)

### Users
- `users`
  - `id` (UUID, PK)
  - `email` (unique)
  - `name`
  - `timezone`
  - `created_at`, `updated_at`

### Tasks
- `tasks`
  - `id` (UUID, PK)
  - `user_id` (FK -> users.id)
  - `title`
  - `description`
  - `start_date`
  - `end_date`
  - `start_time`
  - `end_time`
  - `duration_minutes` (computed in app layer)
  - `priority` (enum: low/medium/high/urgent)
  - `status` (enum: pending/in_progress/completed)
  - `category` (nullable)
  - `recurrence_rule` (RRULE string)
  - `recurrence_until` (nullable)
  - `created_at`, `updated_at`

### Calendar Events
- `calendar_events`
  - `id` (UUID, PK)
  - `user_id` (FK -> users.id)
  - `task_id` (nullable FK -> tasks.id)
  - `title`
  - `description`
  - `start_at` (timestamp with timezone)
  - `end_at` (timestamp with timezone)
  - `source` (enum: internal/google/notion/manual)
  - `created_at`, `updated_at`

### Automations
- `automations`
  - `id` (UUID, PK)
  - `user_id` (FK -> users.id)
  - `name`
  - `status` (enum: active/paused)
  - `trigger_type` (enum: task_update/event_create/webhook/schedule)
  - `conditions` (JSONB)
  - `actions` (JSONB)
  - `created_at`, `updated_at`

### AI Interactions
- `ai_sessions`
  - `id` (UUID, PK)
  - `user_id` (FK -> users.id)
  - `channel` (enum: chat/command/automation)
  - `created_at`, `updated_at`

- `ai_messages`
  - `id` (UUID, PK)
  - `session_id` (FK -> ai_sessions.id)
  - `role` (enum: user/assistant/system/tool)
  - `content` (text)
  - `metadata` (JSONB)
  - `created_at`

### Integrations
- `integrations`
  - `id` (UUID, PK)
  - `user_id` (FK -> users.id)
  - `provider` (enum: google_calendar/notion/slack/email/webhook)
  - `access_token` (encrypted)
  - `refresh_token` (encrypted)
  - `scopes`
  - `created_at`, `updated_at`

### Indexing Strategy
- `tasks(user_id, start_date, start_time)`
- `calendar_events(user_id, start_at)`
- `automations(user_id, status)`

## Core API Endpoints (REST)

### Auth & Users
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`

### Tasks
- `POST /api/v1/tasks`
- `GET /api/v1/tasks?from=&to=&status=&priority=`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`
- `POST /api/v1/tasks/:id/complete`
- `POST /api/v1/tasks/:id/recurrence/instances`

### Calendar
- `GET /api/v1/calendar/day?date=`
- `GET /api/v1/calendar/week?start=`
- `GET /api/v1/calendar/month?month=`
- `POST /api/v1/calendar/events`
- `PATCH /api/v1/calendar/events/:id`
- `POST /api/v1/calendar/events/:id/reschedule`

### AI Agents
- `POST /api/v1/ai/sessions`
- `POST /api/v1/ai/sessions/:id/messages`
- `POST /api/v1/ai/commands/plan-day`
- `POST /api/v1/ai/commands/optimize-week`
- `POST /api/v1/ai/commands/move-low-priority`

### Automations
- `POST /api/v1/automations`
- `GET /api/v1/automations`
- `PATCH /api/v1/automations/:id`
- `POST /api/v1/automations/:id/run`

### Integrations
- `POST /api/v1/integrations/:provider/connect`
- `POST /api/v1/integrations/:provider/webhook`
- `DELETE /api/v1/integrations/:provider`

## AI Agent Workflow Logic

1. **Intent Detection**
   - Parse commands like “Plan my day”, “Optimize my week”.
2. **Context Build**
   - Pull tasks, events, time constraints, user preferences.
3. **Scheduling Reasoner**
   - Score tasks by urgency + importance + deadline proximity.
   - Check conflicts against calendar events.
4. **Plan Generation**
   - Produce a time-blocked schedule.
5. **Action & Feedback Loop**
   - Confirm plan or auto-apply changes.
   - Log AI actions to `ai_messages` and `calendar_events`.

**Example: Auto-reschedule missed tasks**
- Trigger: task status remains `pending` past end time.
- AI agent re-evaluates available slots, proposes new times.

## Automation Engine Design

**Execution Flow**
1. Trigger fires (task updated, event created, webhook received).
2. Evaluate JSONB conditions (priority, category, time window).
3. Execute actions (notify, create block, call webhook).
4. Persist execution logs and outcomes.

**Sample Rule**
```json
{
  "trigger_type": "task_update",
  "conditions": {"priority": "urgent", "status": "pending"},
  "actions": [
    {"type": "notify", "channel": "whatsapp", "message": "Urgent task pending"},
    {"type": "block_time", "duration_minutes": 45}
  ]
}
```

## MVP Roadmap

### Phase 1 (MVP)
- Task CRUD + priority/status/duration
- Daily/weekly calendar view
- Basic AI command: “Plan my day”
- Manual automations with webhook actions

### Phase 2 (Growth)
- Monthly view + drag-and-drop rescheduling
- Conflict detection + time-blocking UI
- AI: “Optimize my week”, “Move low-priority tasks”
- Slack/Google Calendar integrations

### Phase 3 (Scale)
- Advanced AI personalization with memory
- Automated routines + multi-step workflows
- Team collaboration + shared calendars
- Analytics dashboard for productivity insights

## Monetization Strategy (Optional)
- **Free**: Core task + calendar features.
- **Pro ($12–$19/mo)**: AI scheduling, automation workflows, integrations.
- **Team ($25+/user/mo)**: Shared calendars, admin controls, analytics.

## Security & Privacy by Design
- OAuth for external integrations.
- RBAC with scoped tokens for API access.
- Encrypt tokens and sensitive metadata.
- Audit logs for AI actions and automation executions.
