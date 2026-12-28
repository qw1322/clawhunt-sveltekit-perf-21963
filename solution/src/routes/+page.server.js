// 优化版 load：三接口并行、服务端分页（每页 50）、筛选结果 memo 缓存。
import { fetchOrders, fetchStats, fetchProducts, dataVersion } from '$lib/server/data.js';
const cache = new Map();
function filterOrders(allOrders, status, q) {
  const key = dataVersion + '|' + status + '|' + q;
  if (cache.has(key)) return cache.get(key);
  const rows = allOrders.filter((o) =>
    (!status || o.status === status) &&
    (!q || o.customer.includes(q) || o.product.includes(q) || o.code.includes(q)));
  cache.set(key, rows);
  return rows;
}
export async function load({ url }) {
  const status = url.searchParams.get('status') || '';
  const q = url.searchParams.get('q') || '';
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const pageSize = 50;
  const [allOrders, stats, products] = await Promise.all([
    fetchOrders(), fetchStats(), fetchProducts()
  ]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const filtered = filterOrders(allOrders, status, q);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
    .map((o) => ({ ...o, productInfo: productMap.get(o.productId) }));
  return { rows, total: filtered.length, stats, status, q, page, totalPages };
}
