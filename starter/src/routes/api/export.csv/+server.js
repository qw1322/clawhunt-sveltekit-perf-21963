// 导出 CSV：按当前筛选条件导出全部匹配订单。
import { orders } from '$lib/server/data.js';
export function GET({ url }) {
  const status = url.searchParams.get('status') || '';
  const q = url.searchParams.get('q') || '';
  const rows = orders.filter((o) =>
    (!status || o.status === status) &&
    (!q || o.customer.includes(q) || o.product.includes(q) || o.code.includes(q)));
  const head = '订单号,客户,商品,数量,金额,状态,时间';
  const body = rows.map((o) =>
    [o.code, o.customer, o.product, o.qty, o.amount, o.status, o.createdAt].join(',')).join('\n');
  return new Response(head + '\n' + body + '\n', {
    headers: { 'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="orders.csv"' } });
}
