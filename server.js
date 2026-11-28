import express from 'express';
import contact from './api/contact.js';

const app = express();
app.all('/api/contact', express.json({ limit: '16kb' }), contact);
app.use(express.static('dist'));
app.listen(process.env.PORT || 3000);
