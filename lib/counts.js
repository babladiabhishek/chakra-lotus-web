import {get, put, BlobPreconditionFailedError} from '@vercel/blob';
import {categories} from '../docs/metrics.js';

export const dayKey = date => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(date);
export function batch(input) {
  if (typeof input !== 'string' || input.length > 150) return null;
  let data;
  try { data = JSON.parse(input); } catch { return null; }
  if (!data || typeof data !== 'object' || Object.keys(data).length !== categories.length) return null;
  if (!categories.every(k => Number.isInteger(data[k]) && data[k] >= 0 && data[k] <= (k==='loads' ? 1 : 50))) return null;
  return categories.some(k=>data[k]) ? data : null;
}

const path = 'analytics/daily-v1.json';
export async function read() {
  const file = await get(path,{access:'private',useCache:false});
  if (!file) return {days:{}};
  return {days:await new Response(file.stream).json(), etag:file.blob.etag};
}
async function write(days,etag) {
  await put(path,JSON.stringify(days),{
    access:'private',contentType:'application/json',addRandomSuffix:false,
    ...(etag ? {ifMatch:etag} : {allowOverwrite:false})
  });
}

export async function record(counts, day=dayKey(new Date()), load=read, save=write) {
  for (let attempt=0; attempt<5; attempt++) {
    const {days,etag} = await load();
    const row = days[day] ??= {};
    for (const key of categories) row[key] = (row[key] || 0) + counts[key];
    try {
      await save(days,etag);
      return;
    } catch (error) {
      // Another request won this write. Re-read its totals before merging.
      if (attempt===4 || !(error instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(error.message)))) throw error;
      await new Promise(resolve=>setTimeout(resolve, 25 + Math.random()*80));
    }
  }
}
