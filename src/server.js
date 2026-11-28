import 'dotenv/config';
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/api/health', async (_req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Database is not reachable' } });
  }
});

app.listen(process.env.PORT ?? 8080, () => console.log('Server is listening'));