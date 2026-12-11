import { createTaskStore, createInquiryStore, RequestError } from './tasks.js';
export function createApi({seed = false} = {}) {
  const tasks = createTaskStore(), inquiries = createInquiryStore();
  if (seed) {
    tasks.create({title:'Review property campaign copy',description:'Check the hero message and call-to-action.',priority:'high'});
    tasks.create({title:'Prepare social media assets',description:'Export optimized illustrations for the campaign.',status:'progress'});
    tasks.create({title:'Verify contact form fields',description:'Check validation and error handling.',status:'done',priority:'low'});
  }
  const result = (status, body, headers = {}) => ({status, body, headers});
  return function dispatch(method, pathname, query = {}, body) {
    if (method === 'GET' && pathname === '/health') return result(200,{status:'ok'});
    if (pathname === '/tasks') {
      if (method === 'GET') return result(200,tasks.list(query));
      if (method === 'POST') { const task = tasks.create(body); return result(201,task,{Location:`/tasks/${task.id}`}); }
      throw new RequestError(405,'Method not allowed.');
    }
    const match = pathname.match(/^\/tasks\/([^/]+)$/);
    if (match) {
      const id = match[1];
      if(method === 'GET') return result(200,tasks.get(id));
      if(method === 'PUT') return result(200,tasks.update(id,body));
      if(method === 'DELETE') {tasks.remove(id);return result(204);}
      throw new RequestError(405,'Method not allowed.');
    }
    if (pathname === '/inquiries') {
      if (method === 'POST') return result(201,inquiries.create(body));
      throw new RequestError(405,'Method not allowed.');
    }
    throw new RequestError(404,'Route not found.');
  };
}
export function errorResponse(error) {
  const code = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  return { status:code, body:{error:code===500?'Unexpected server error.':error.type==='entity.parse.failed'?'Invalid JSON.':error.message}, headers:{} };
}
