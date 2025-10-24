import { Router, Request } from 'express';
import { pool } from './db';
import Redis from 'ioredis';

const redis = new Redis({ host: process.env.REDIS_HOST, port: parseInt(process.env.REDIS_PORT || '6379', 10) });
export const router = Router();

// Helper to build cache key per user/query
function key(userId: number, tag: string | null) {
  return `notes:${userId}:tag:${tag || 'all'}`;
}

router.get('/', async (req: Request, res) => {
  const userId = (req as any).userId as number;
  const tag = (req.query.tag as string) || null;
  const cacheKey = key(userId, tag);
  const cached = await redis.get(cacheKey);
  if (cached) return res.json({ source: 'cache', items: JSON.parse(cached) });

  let sql = 'SELECT id,title,content,tags,created_at,updated_at FROM notes WHERE user_id=$1';
  const params: any[] = [userId];
  if (tag) {
    sql += ' AND $2 = ANY(tags)';
    params.push(tag);
  }
  sql += ' ORDER BY updated_at DESC';
  const result = await pool.query(sql, params);
  await redis.set(cacheKey, JSON.stringify(result.rows), 'EX', 60); // cache for 60s
  res.json({ source: 'db', items: result.rows });
});

router.post('/', async (req: Request, res) => {
  const userId = (req as any).userId as number;
  const { title, content, tags } = req.body;
  const result = await pool.query(
    'INSERT INTO notes(user_id,title,content,tags) VALUES($1,$2,$3,$4) RETURNING *',
    [userId, title, content, tags || []]
  );
  await redis.del(key(userId, null)); // bust general cache
  res.status(201).json(result.rows[0]);
});

router.put('/:id', async (req: Request, res) => {
  const userId = (req as any).userId as number;
  const id = Number(req.params.id);
  const { title, content, tags } = req.body;
  const result = await pool.query(
    'UPDATE notes SET title=$1, content=$2, tags=$3, updated_at=NOW() WHERE id=$4 AND user_id=$5 RETURNING *',
    [title, content, tags || [], id, userId]
  );
  await redis.del(key(userId, null));
  res.json(result.rows[0]);
});

router.delete('/:id', async (req: Request, res) => {
  const userId = (req as any).userId as number;
  const id = Number(req.params.id);
  await pool.query('DELETE FROM notes WHERE id=$1 AND user_id=$2', [id, userId]);
  await redis.del(key(userId, null));
  res.status(204).end();
});
