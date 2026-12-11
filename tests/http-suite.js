import assert from 'node:assert/strict';
export async function verifyServer(server){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const root=`http://127.0.0.1:${server.address().port}`;
  const request=(path,method='GET',body)=>fetch(root+path,{method,...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)})});
  try{
    assert.equal((await request('/')).status,200);assert.equal((await request('/workspace')).status,200);assert.equal((await request('/assets/logo.webp')).status,200);
    assert.deepEqual(await (await request('/tasks')).json(),[]);
    assert.equal((await request('/tasks','POST',{})).status,400);assert.equal((await request('/tasks','POST','{')).status,400);
    let response=await request('/tasks','POST',{title:'Test',description:'Test API'});assert.equal(response.status,201);const task=await response.json();assert.equal(response.headers.get('location'),`/tasks/${task.id}`);
    assert.equal((await (await request(`/tasks/${task.id}`)).json()).title,'Test');
    response=await request(`/tasks/${task.id}`,'PUT',{title:'Updated',description:'Test API',status:'done'});assert.equal(response.status,200);assert.equal((await response.json()).status,'done');
    const filtered=await (await request('/tasks?status=done&page=1&limit=1')).json();assert.equal(filtered.pagination.total,1);assert.equal(filtered.data[0].id,task.id);
    assert.equal((await request('/tasks?page=0')).status,400);assert.equal((await request('/tasks?sort=bad')).status,400);
    assert.equal((await request(`/tasks/${task.id}`,'DELETE')).status,204);assert.equal((await request(`/tasks/${task.id}`)).status,404);
    assert.equal((await request('/inquiries','POST',{name:'Test',phone:'9876543210',email:'test@example.com',message:'Test inquiry'})).status,201);
    assert.equal((await request('/inquiries','POST',{})).status,400);assert.equal((await request('/inquiries')).status,405);assert.equal((await request('/unknown')).status,404);
  }finally{await new Promise(resolve=>server.close(resolve));}
}
