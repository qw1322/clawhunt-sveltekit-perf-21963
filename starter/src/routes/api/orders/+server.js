// 慢版订单接口：忽略分页参数，全量返回筛选结果。
import { json } from '@sveltejs/kit';
import { orders, addOrder } from '$lib/server/data.js';
export function GET({ url }) {
  const status = url.searchParams.get('status') || '';
  const q = url.searchParams.get('q') || '';
  const items = orders.filter((o) =>
    (!status || o.status === status) &&
    (!q || o.customer.includes(q) || o.product.includes(q) || o.code.includes(q)));
  return json({ total: items.length, page: 1, pageSize: items.length,
    totalPages: 1, items });
}
export async function POST({ request }) {
  const body = await request.json();
  if (!body.customer || !body.product) return json({ error: '缺少客户或商品' }, { status: 400 });
  return json({ order: addOrder(body) }, { status: 201 });
}
