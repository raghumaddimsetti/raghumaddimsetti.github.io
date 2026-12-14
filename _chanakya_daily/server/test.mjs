import worker from './worker.mjs'
import assert from 'node:assert/strict'
const env={PHONE_TOKEN:'x'.repeat(32),OPENAI_API_KEY:'mock'}
let hits=0
global.fetch=async(u,r)=>{hits++;assert.equal(JSON.parse(r.body).store,false);return Response.json({output:[{content:[{type:'output_text',text:'test'}]}]})}
const call=(body,key=env.PHONE_TOKEN)=>worker.fetch(new Request('https://example.org',{method:'POST',headers:{Authorization:'Bearer '+key},body:JSON.stringify(body)}),env)
assert.equal((await call({},'wrong')).status,401)
assert.equal((await call({mode:'other'})).status,400)
assert.equal((await call({mode:'scene',image:'/9j/example'})).status,200)
assert.equal((await call({mode:'chat',text:JSON.stringify({turns:[{role:'user',text:'hello'}]})})).status,200)
assert.equal(hits,2);console.log('mock AI checks passed')
