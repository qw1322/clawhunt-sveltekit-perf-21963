// 慢版 load：三个接口串行 await，800 行全量返回，筛选每次全量重算。
import { fetchOrders, fetchStats, fetchProducts } from '$lib/server/data.js';
export async function load({ url }) {
  const status = url.searchParams.get('status') || '';
  const q = url.searchParams.get('q') || '';
  const allOrders = await fetchOrders();      // 串行 1/3
  const stats = await fetchStats();           // 串行 2/3
  const products = await fetchProducts();     // 串行 3/3
  // 筛选全量重算：每行再线性查找商品，且重复扫描统计
  let rows = allOrders.filter((o) =>
    (!status || o.status === status) &&
    (!q || o.customer.includes(q) || o.product.includes(q) || o.code.includes(q)));
  rows = rows.map((o) => ({ ...o, productInfo: products.find((p) => p.id === o.productId) }));
  return { rows, total: rows.length, stats, status, q, page: 1, totalPages: 1 };
}
