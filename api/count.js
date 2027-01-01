import {batch,record} from '../lib/counts.js';
import {endpoint} from '../docs/metrics.js';

const origins = new Set([new URL(endpoint).origin, 'https://babladiabhishek.github.io']);
export default async function handler(req, res) {
  const origin = req.headers.origin;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  if (!origins.has(origin)) return res.status(403).end();
  res.setHeader('Access-Control-Allow-Origin',origin);
  if (req.method !== 'POST') return res.status(405).end();
  if (!/^text\/plain(;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).end();
  const data = batch(req.body);
  if (!data) return res.status(400).end();
  try {
    await record(data);
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
}
