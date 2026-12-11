# Task REST API

Base URL: `http://localhost:3000`. JSON request bodies use `Content-Type: application/json`.

| Method | Route | Success |
| --- | --- | --- |
| GET | `/tasks` | 200 array of tasks |
| GET | `/tasks/:id` | 200 task |
| POST | `/tasks` | 201 created task + Location header |
| PUT | `/tasks/:id` | 200 updated task |
| DELETE | `/tasks/:id` | 204 no response body |
| GET | `/health` | 200 `{"status":"ok"}` |
| POST | `/inquiries` | 201 receipt, no personal data in response |

### Task fields

`id` (server-generated UUID), `title` (required, trimmed 1–100 characters), `description` (required, trimmed 1–1000 characters), `status` (`todo`, `progress`, `done`; default `todo`), `priority` (`low`, `medium`, `high`; default `medium`), `createdAt`, `updatedAt` (ISO-8601 UTC). PUT is full replacement of writable fields; omitting status or priority restores its default. IDs and timestamps are controlled by the server.

### Example requests (Git Bash)

```bash
curl -i http://localhost:3000/tasks
curl -i -X POST http://localhost:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Review campaign","description":"Check headline and artwork","priority":"high"}'
```

Example response (illustrative ID and timestamps):

```json
{
  "id": "1a6ff22b-30d7-405e-81c2-f3427a5e4cc2",
  "title": "Review campaign",
  "description": "Check headline and artwork",
  "status": "todo",
  "priority": "high",
  "createdAt": "2026-12-11T09:00:00.000Z",
  "updatedAt": "2026-12-11T09:00:00.000Z"
}
```

Copy the actual `id` from your response into `ID`:

```bash
ID='paste-your-task-id-here'
curl -i "http://localhost:3000/tasks/$ID"
curl -i -X PUT "http://localhost:3000/tasks/$ID" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Review campaign","description":"Checked headline and artwork","priority":"high","status":"done"}'
curl -i 'http://localhost:3000/tasks?status=done&priority=high&search=campaign&sort=title&page=1&limit=5'
curl -i -X DELETE "http://localhost:3000/tasks/$ID"
curl -i "http://localhost:3000/tasks/$ID" # returns 404 after delete
```

### Query parameters

`search`: case-insensitive substring across title and description (maximum 200 chars). `status` and `priority`: exact values above. `sort`: `newest` (default), `oldest`, `title`, `priority` (high first). `page`: positive integer up to 1,000,000; `limit`: 1–100, default 10. With neither pagination parameter, returns a plain array. With either, returns an envelope:

```json
{"data":[],"pagination":{"page":1,"limit":5,"total":0,"totalPages":0}}
```

### Inquiry example

```bash
curl -i -X POST http://localhost:3000/inquiries \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo User","phone":"9876543210","email":"demo@example.com","message":"I would like more information."}'
```

Fields are all required. Email is validated for basic format; phone must have 7–15 digits and may contain spaces, plus, parentheses or hyphens. Inquiry data is held privately in memory; no list/read endpoint or mail integration is included. Use test data only.

### Error responses

- `400`: invalid data, malformed JSON, pagination or filters.
- `404`: missing task or unknown route.
- `405`: unsupported method on an API route.
- `413`: JSON body exceeds 32 KiB.
- `503`: demo inquiry capacity reached (1,000).
- `500`: unexpected server error, generic response rather than stack trace.

Example `{"error":"Task not found."}`.

### Postman

Import `Task-API.postman_collection.json`. The collection variable `baseUrl` defaults to localhost:3000. Run Create task first; its test sets `taskId` automatically. Then run Get, Update, Filter, Delete and Get deleted task. The collection also includes a validation error request and a sample inquiry. Run locally after `npm install` and `npm start`, or use the preview server for an offline check.
