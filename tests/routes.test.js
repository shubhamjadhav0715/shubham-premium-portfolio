import assert from 'node:assert/strict';
import { test } from 'node:test';
import nodemailer from 'nodemailer';
import { snapshot } from '../api/github.js';
import analytics from '../api/analytics.js';
import contact from '../api/contact.js';

function response() {
  return {
    code:200, headers:{},
    setHeader(name,value) { this.headers[name] = value; return this; },
    status(code) { this.code=code; return this; },
    type(type) { this.headers['Content-Type']=type; return this; },
    json(body) { this.body=body; return this; },
    send(body) { this.body=body; return this; },
    end() { return this; },
  };
}
const post = (body,headers={}) => ({ method:'POST', url:'/api/contact', headers:{'content-type':'application/json', host:'localhost', ...headers}, body, socket:{remoteAddress:'127.0.0.1'} });
const message={name:'Verified Test',email:'sender@example.com',subject:'QA',message:'Recruitment form verification',category:'job'};

test('recruitment form validates, blocks commercial categories, and acknowledges only mail transport success',async () => {
  const previous={ ...process.env };
  const transport=nodemailer.createTransport;
  let sent;
  delete process.env.PORTFOLIO_BUSINESS_MODE;
  process.env.SMTP_USER='mail@example.com';
  process.env.SMTP_PASS='not-a-real-test-secret';
  nodemailer.createTransport=()=>({sendMail:async payload=>{sent=payload;}});
  try {
    const badOrigin=await contact(post(message,{origin:'https://example.invalid'}),response());
    assert.equal(badOrigin.code,403);
    assert.equal((await contact(post({...message,category:'business'}),response())).code,403);
    assert.equal((await contact(post({...message,website:'filled'}),response())).code,400);
    assert.equal((await contact(post({...message,email:'missing-at'}),response())).code,400);
    assert.equal(sent,undefined);
    assert.equal((await contact(post(message),response())).code,200);
    assert.equal(sent.replyTo,'sender@example.com');
    assert.match(sent.text,/Category: Job Opportunity/);
    process.env.PORTFOLIO_BUSINESS_MODE='commercial';
    assert.equal((await contact(post({...message,category:'business'}),response())).code,200);
    assert.match(sent.text,/Category: Business Enquiry/);
  } finally {
    nodemailer.createTransport=transport;
    for (const key of ['PORTFOLIO_BUSINESS_MODE','SMTP_USER','SMTP_PASS']) {
      if (key in previous) process.env[key]=previous[key]; else delete process.env[key];
    }
  }
});

test('GitHub snapshot aggregates actual repository and language data when activity is unavailable',async () => {
  const api=async path=>{
    if (!path) return {public_repos:2};
    if (path.startsWith('/events')) throw new Error('unavailable');
    return [
      {id:1,name:'first',language:'JavaScript',stargazers_count:1,forks_count:2},
      {id:2,name:'second',language:'JavaScript',stargazers_count:2,forks_count:1},
    ];
  };
  const data=await snapshot(api);
  assert.deepEqual(data.languages,[['JavaScript',2]]);
  assert.equal(data.stars,3);
  assert.equal(data.forks,3);
  assert.equal(data.activity,null);
});

test('analytics fails closed and shows aggregate dashboard only after server-side authentication',async () => {
  const savedFetch=globalThis.fetch;
  const keys=['ANALYTICS_REDIS_URL','ANALYTICS_REDIS_TOKEN','ANALYTICS_OWNER_KEY'];
  const previous=keys.map(key=>process.env[key]);
  keys.forEach(key=>delete process.env[key]);
  const get = headers => ({method:'GET',url:'/owner/analytics',headers,socket:{remoteAddress:'127.0.0.2'}});
  let redisCommands;
  try {
    assert.equal((await analytics(get({}),response())).code,503);
    keys.forEach((key,i)=>{process.env[key]=['https://storage.example.invalid','test-token','test-owner-key-only-123456789'][i];});
    assert.equal((await analytics(get({}),response())).code,401);
    assert.equal((await analytics(get({authorization:'Basic '+Buffer.from('owner:incorrect-password').toString('base64')}),response())).code,401);
    globalThis.fetch=async (url,options)=>{
      assert.match(url,/\/pipeline$/);
      redisCommands=JSON.parse(options.body);
      return {ok:true,json:async()=>redisCommands.map(command=>({result:command[0]==='PFCOUNT'?1:command[0]==='HGETALL'?['page','1']:1}))};
    };
    const trial={kind:'page',consent:true,visitor:'unique-test-id-1234567890',device:'phone'};
    assert.equal((await analytics(post({...trial,consent:false}),response())).code,400);
    assert.equal((await analytics(post(trial),response())).code,204);
    assert.ok(redisCommands.some(command=>command[0]==='PFADD'));
    assert.doesNotMatch(JSON.stringify(redisCommands),/unique-test-id|127\.0\.0\.1/);
    const owner=await analytics(get({authorization:'Basic '+Buffer.from('owner:'+process.env.ANALYTICS_OWNER_KEY).toString('base64')}),response());
    assert.equal(owner.code,200);
    assert.match(owner.body,/Owner analytics/);
    assert.equal(owner.headers['Cache-Control'],'private, no-store');
  } finally {
    globalThis.fetch=savedFetch;
    keys.forEach((key,i)=>{if(previous[i]===undefined) delete process.env[key]; else process.env[key]=previous[i];});
  }
});
