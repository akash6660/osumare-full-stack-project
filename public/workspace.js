const $ = id => document.getElementById(id);
const form = $('task-form'), editor = $('editor'), list = $('list'), deletion = $('delete-dialog');
const statusNames = {todo:'To do',progress:'In progress',done:'Completed'};
let page=1, editing=null, deleting=null, sequence=0, timer;
async function api(path, method='GET', data){
  const response=await fetch(path,{method,...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});
  if(response.status===204)return null;
  const body=await response.json();if(!response.ok)throw new Error(body.error || 'Request failed.');return body;
}
function node(tag, className, text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function button(label, action, className='secondary'){const b=node('button',className,label);b.type='button';b.addEventListener('click',action);return b;}
function render(rows){
  list.replaceChildren();
  if(!rows.length){const empty=node('div','empty');empty.append(node('h3','','No tasks found'),node('p','','Create a task or change your filters.'));list.append(empty);return;}
  rows.forEach(task=>{
    const card=node('article','task'), content=node('div'), meta=node('div','meta'), actions=node('div','task-actions');
    content.append(node('h3','',task.title),node('p','',task.description));
    meta.append(node('span',`chip ${task.status}`,statusNames[task.status]),node('span',`chip ${task.priority}`,`${task.priority} priority`));content.append(meta);
    actions.append(button(task.status==='done'?'Reopen':'Complete',async()=>{try{await api(`/tasks/${task.id}`,'PUT',{title:task.title,description:task.description,priority:task.priority,status:task.status==='done'?'todo':'done'});await load('Task updated.');}catch(error){$('notice').textContent=error.message;}}),button('Edit',()=>openEditor(task)),button('Delete',()=>{deleting=task.id;$('delete-name').textContent=task.title;deletion.showModal();},'secondary remove'));
    card.append(content,actions);list.append(card);
  });
}
async function load(message=''){
  const current=++sequence; $('notice').textContent=message||'Loading tasks…';
  const q=new URLSearchParams({page:String(page),limit:'6',sort:$('sort').value});
  for(const [id,key] of [['search','search'],['filter','status'],['priority','priority']])if($(id).value.trim())q.set(key,$(id).value.trim());
  try{
    const [all, result]=await Promise.all([api('/tasks'),api(`/tasks?${q}`)]);
    if(current!==sequence)return;
    if(page>Math.max(1,result.pagination.totalPages)){page=Math.max(1,result.pagination.totalPages);return load(message);}
    $('total').textContent=all.length;for(const status of Object.keys(statusNames))$(status).textContent=all.filter(t=>t.status===status).length;
    render(result.data);$('page-info').textContent=`Page ${page} of ${Math.max(1,result.pagination.totalPages)} · ${result.pagination.total} results`;$('prev').disabled=page<=1;$('next').disabled=page>=result.pagination.totalPages;
    $('connection').textContent='API connected';$('notice').textContent=message;
  }catch(error){if(current!==sequence)return;$('connection').textContent='API unavailable';$('notice').textContent=error.message;}
}
function openEditor(task){editing=task?.id||null;form.reset();$('dialog-title').textContent=task?'Edit task':'New task';$('form-error').textContent='';if(task)for(const key of ['title','description','status','priority'])form.elements[key].value=task[key];editor.showModal();}
$('add').addEventListener('click',()=>openEditor());editor.querySelector('.close').onclick=()=>editor.close();editor.querySelector('.cancel').onclick=()=>editor.close();
form.addEventListener('submit',async event=>{event.preventDefault();const save=form.querySelector('[type=submit]');save.disabled=true;try{await api(editing?`/tasks/${editing}`:'/tasks',editing?'PUT':'POST',Object.fromEntries(new FormData(form)));editor.close();page=1;await load(editing?'Task updated.':'Task created.');}catch(error){$('form-error').textContent=error.message;}finally{save.disabled=false;}});
$('cancel-delete').onclick=()=>deletion.close();$('confirm-delete').onclick=async()=>{const b=$('confirm-delete');b.disabled=true;try{await api(`/tasks/${deleting}`,'DELETE');deletion.close();await load('Task deleted.');}catch(error){deletion.close();$('notice').textContent=error.message;}finally{b.disabled=false;}};
for(const id of ['filter','priority','sort'])$(id).onchange=()=>{page=1;load();};$('search').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{page=1;load();},200);};$('prev').onclick=()=>{page--;load();};$('next').onclick=()=>{page++;load();};load();
