// 优化版订单接口：服务端分页（默认每页 50），筛选结果 memo 缓存。
import { json } from '@sveltejs/kit';
import { orders, addOrder, dataVersion } from '$lib/server/data.js';
const cache = new Map();
function filtered(status, q) {
  const key = dataVersion + '|' + status + '|' + q;
  if (!cache.has(key)) {
    cache.set(key, orders.filter((o) =>
      (!status || o.status === status) &&
      (!q || o.customer.includes(q) || o.product.includes(q) || o.code.includes(q))));
  }
  return cache.get(key);
}
export function GET({ url }) {
  const status = url.searchParams.get('status') || '';
  const q = url.searchParams.get('q') || '';
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 50)));
  const all = filtered(status, q);
  return json({ total: all.length, page, pageSize,
    totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
    items: all.slice((page - 1) * pageSize, page * pageSize) });
}
export async function POST({ request }) {
  const body = await request.json();
  if (!body.customer || !body.product) return json({ error: '缺少客户或商品' }, { status: 400 });
  return json({ order: addOrder(body) }, { status: 201 });
}
