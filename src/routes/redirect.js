import { Router } from 'express';
import { db } from '../db.js';
import { notFound } from '../errors.js';

export const redirectRouter = Router();

// Один атомарний запит: і збільшуємо лічильник, і дізнаємось адресу
redirectRouter.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code]
  );
  if (!row) throw notFound(req.params.code);
  res.redirect(302, row.original_url);
});