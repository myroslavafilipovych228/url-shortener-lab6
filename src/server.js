import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import YAML from 'yaml';
import swaggerUi from 'swagger-ui-express';
import { db } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapiFile = fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8');
const openapiDocument = YAML.parse(openapiFile);

const app = express();

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.get('/api/health', async (_req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database is not reachable',
      },
    });
  }
});

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});