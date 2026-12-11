import { randomUUID } from 'node:crypto';
export const statuses = ['todo', 'progress', 'done'];
export const priorities = ['low', 'medium', 'high'];
export class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function text(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new RequestError(400, `${label} is required (maximum ${max} characters).`);
  }
  return value.trim();
}
export function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new RequestError(400, 'Expected a JSON object.');
  return value;
}
function validateTask(body) {
  const { title, description, status = 'todo', priority = 'medium' } = object(body);
  if (!statuses.includes(status) || !priorities.includes(priority)) throw new RequestError(400, 'Invalid task status or priority.');
  return { title: text(title, 'Title', 100), description: text(description, 'Description', 1000), status, priority };
}
function positive(value, fallback, max) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || Number(value) < 1 || Number(value) > max) throw new RequestError(400, 'Invalid page or limit.');
  return Number(value);
}
export function createTaskStore() {
  const tasks = [];
  function find(id) {
    const index = tasks.findIndex(task => task.id === id);
    if (index < 0) throw new RequestError(404, 'Task not found.');
    return index;
  }
  return {
    list(query = {}) {
      const { status, priority, search = '', sort = 'newest' } = query;
      if ((status !== undefined && !statuses.includes(status)) || (priority !== undefined && !priorities.includes(priority)) || typeof search !== 'string' || search.length > 200 || !['newest','oldest','title','priority'].includes(sort)) throw new RequestError(400, 'Invalid filter or sort.');
      const term = search.trim().toLowerCase();
      const result = tasks.filter(task => (!status || task.status === status) && (!priority || task.priority === priority) && `${task.title} ${task.description}`.toLowerCase().includes(term));
      const rank = { high: 0, medium: 1, low: 2 };
      result.sort((a,b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'priority' ? rank[a.priority] - rank[b.priority] : sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt));
      if (query.page === undefined && query.limit === undefined) return result;
      const page = positive(query.page, 1, 1000000), limit = positive(query.limit, 10, 100);
      return { data: result.slice((page - 1) * limit, page * limit), pagination: { page, limit, total: result.length, totalPages: Math.ceil(result.length / limit) } };
    },
    get(id) { return tasks[find(id)]; },
    create(body) {
      const fields = validateTask(body), stamp = new Date().toISOString();
      const task = { id: randomUUID(), ...fields, createdAt: stamp, updatedAt: stamp };
      tasks.push(task); return task;
    },
    update(id, body) {
      const i = find(id), fields = validateTask(body);
      tasks[i] = { ...tasks[i], ...fields, updatedAt: new Date().toISOString() }; return tasks[i];
    },
    remove(id) { tasks.splice(find(id), 1); }
  };
}
export function createInquiryStore() {
  const inquiries = [];
  return { create(body) {
    const input = object(body);
    const name = text(input.name, 'Name', 100), phone = text(input.phone, 'Phone', 24), email = text(input.email, 'Email', 254), message = text(input.message, 'Message', 2000);
    if (!/^[+0-9 ()-]{7,24}$/.test(phone) || phone.replace(/\D/g,'').length < 7 || phone.replace(/\D/g,'').length > 15) throw new RequestError(400, 'Enter a valid phone number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError(400, 'Enter a valid email address.');
    if (inquiries.length >= 1000) throw new RequestError(503, 'Inquiry capacity reached.');
    const id = randomUUID(); inquiries.push({ id, name, phone, email, message, createdAt: new Date().toISOString() });
    return { id, message: 'Inquiry received.' };
  } };
}
