import { Router } from 'express';
import { db } from '../db.js';
import { ApiError, notFound } from '../errors.js';
import { validateUrl, validateAlias } from '../validation.js';
import { generateCode } from '../codegen.js';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:8080';
const UNIQUE_VIOLATION = '23505';
const MAX_ATTEMPTS = 5;

const INSERT = 'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *';

const toDto = (row) => ({
  code: row.code,
  shortUrl: `${BASE_URL}/${row.code}`,
  originalUrl: row.original_url,
  clicks: row.clicks,
  createdAt: row.created_at,
});

async function insertWithGeneratedCode(url) {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      return await db.one(INSERT, [generateCode(), url]);
    } catch (err) {
      if (err.code !== UNIQUE_VIOLATION) throw err; // збіг коду -> пробуємо інший
    }
  }
  throw new Error('Could not generate a unique code');
}

export const linksRouter = Router();

linksRouter.post('/', async (req, res) => {
  const body = req.body ?? {};
  const url = validateUrl(body.originalUrl);

  let row;
  if (body.alias !== undefined) {
    const alias = validateAlias(body.alias);
    try {
      row = await db.one(INSERT, [alias, url]);
    } catch (err) {
      if (err.code === UNIQUE_VIOLATION) {
        throw new ApiError(409, 'ALIAS_TAKEN', `Alias "${alias}" is already in use`);
      }
      throw err;
    }
  } else {
    row = await insertWithGeneratedCode(url);
  }
  res.status(201).location(`/api/links/${row.code}`).json(toDto(row));
});

linksRouter.get('/', async (_req, res) => {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC, id DESC');
  res.json(rows.map(toDto));
});

linksRouter.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw notFound(req.params.code);
  res.json(toDto(row));
});

linksRouter.patch('/:code', async (req, res) => {
  const url = validateUrl(req.body?.originalUrl);
  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING *',
    [url, req.params.code]
  );
  if (!row) throw notFound(req.params.code);
  res.json(toDto(row));
});

linksRouter.delete('/:code', async (req, res) => {
  const deleted = await db.result('DELETE FROM links WHERE code = $1', [req.params.code], (r) => r.rowCount);
  if (deleted === 0) throw notFound(req.params.code);
  res.status(204).end();
});