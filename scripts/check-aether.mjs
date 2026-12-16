import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const read = file => fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const listeners = {}, batches = [];
const browser = {
  document:{currentScript:{dataset:{endpoint:'/e'}}, cookie:'', addEventListener(){},referrer:''},
  navigator:{sendBeacon(_,payload){ batches.push(JSON.parse(payload.text)); return true; }},
  Blob:class {constructor(parts){this.text=parts[0];}},
  crypto:{randomUUID}, location:{protocol:'https:',pathname:'/'},
  addEventListener(name,fn){listeners[name]=fn;},setInterval(){},setTimeout(){},clearTimeout(){},
  dataLayer:[{event:'pageViewed'}]
};
browser.window=browser;
vm.runInNewContext(read('public/aether.js'),browser);
const consent = yes => {
  browser.mrConsent = {groups:yes?['C0001','C0002']:['C0001'],activeGroups:yes?',C0001,C0002,':',C0001,'};
  listeners.mrconsentchange();
};
const click = () => browser.dataLayer.push({event:'ctaClicked',interaction:{actionId:'heroReadBlog',email:'private'},text:'private'});
click();
listeners.pagehide();
assert.equal(batches.length,0);
consent(true);
assert.deepEqual(batches[0].events.map(e=>e.name),['pageViewed']);
click();
consent(false);
click();
consent(true);
assert.deepEqual(batches[1].events.map(e=>e.name),['pageViewed']);
click();click();listeners.pagehide();
const batch=batches[2];
assert.equal(batch.events.length,2);
assert.equal(JSON.stringify(batch).includes('private'),false);
const client = new Function('require',read('server/aether-client.js'));
function request(payload,expected,count=0,path='/e') {
  const hits=[], replies=[];
  let claimed=false,code;
  const api={
    getRequestPath:()=>path,getRequestMethod:()=>'POST',getRequestBody:()=>JSON.stringify(payload),
    claimRequest:()=>{claimed=true;},setResponseStatus:n=>{code=n;},returnResponse:()=>replies.push(code),
    getType:v=>Array.isArray(v)?'array':typeof v,JSON,createRegex:s=>new RegExp(s),testRegex:(r,s)=>r.test(s),
    runContainer:(e,done)=>{hits.push(e);done();}
  };
  client(key=>api[key]);
  assert.equal(claimed,expected!==null);
  assert.deepEqual(replies,expected===null?[]:[expected]);
  assert.equal(hits.length,count);
  return hits;
}
assert.equal(request(batches[0],204,1)[0].event_name,'page_view');
assert.equal(request(batch,204,2)[0].action_id,'heroReadBlog');
request(batch,null,0,'/g/collect');
request({...batch,consent:',C0001,'},403);
request({...batch,events:[batch.events[0],batch.events[0]]},400);
request({...batch,events:[batch.events[0],{...batch.events[1],name:'unexpected'}]},400);
console.log('Aether consent, field filtering, batch validation and routing passed');
