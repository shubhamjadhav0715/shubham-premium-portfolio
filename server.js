import express from 'express';
import { readFileSync } from 'node:fs';
import analytics from './api/analytics.js';
import contact from './api/contact.js';
import github from './api/github.js';

const app=express();
app.disable('x-powered-by');
const config=JSON.parse(readFileSync(new URL('./vercel.json',import.meta.url),'utf8'));
app.use((req,res,next)=>{
  const headers=config.headers[0].headers;
  headers.forEach(({key,value})=>res.setHeader(key,value));
  if(req.path==='/sw.js') res.setHeader('Cache-Control','no-cache, must-revalidate');
  next();
});
app.all('/api/contact',express.json({limit:'16kb'}),contact);
app.all('/api/github',github);
app.all('/api/analytics',express.json({limit:'1kb'}),analytics);
app.get('/owner/analytics',analytics);
app.use(express.static('dist'));
app.use((error,req,res,next)=>{
  if(res.headersSent) return next(error);
  res.setHeader('Cache-Control','no-store');
  return res.status(error.status||500).json({error:'Invalid request.'});
});
app.listen(process.env.PORT||3000);
