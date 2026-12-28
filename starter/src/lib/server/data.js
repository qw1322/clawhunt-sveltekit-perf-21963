// 合成种子数据：确定性生成 800 条社区团购订单，全部虚构，不含真实订单与个人信息。
const PRODUCTS = [
  { id: 1, name: '土鸡蛋 30 枚', price: 26.9, img: '/img/p1.svg' },
  { id: 2, name: '有机生菜 500g', price: 8.5, img: '/img/p2.svg' },
  { id: 3, name: '五花肉 1kg', price: 39.9, img: '/img/p3.svg' },
  { id: 4, name: '红富士苹果 5 斤', price: 29.9, img: '/img/p4.svg' },
  { id: 5, name: '手工水饺 1kg', price: 24.9, img: '/img/p5.svg' },
  { id: 6, name: '纯牛奶 12 盒', price: 45.0, img: '/img/p6.svg' },
  { id: 7, name: '大米 10kg', price: 59.9, img: '/img/p7.svg' },
  { id: 8, name: '小龙虾 2 斤', price: 68.0, img: '/img/p8.svg' }
];
const STATUSES = ['pending', 'paid', 'shipped', 'done', 'cancelled'];
const NAMES = ['王小明','李小红','张伟','刘洋','陈静','杨帆','周杰','吴敏','郑爽','孙磊','胡雪','朱强','高翔','林娜','何勇','郭涛','马丽','罗斌','梁爽','宋佳'];
// 线性同余伪随机，种子固定，保证每次启动数据完全一致
let seed = 21963;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
export const orders = [];
for (let i = 1; i <= 800; i++) {
  const product = PRODUCTS[Math.floor(rnd() * PRODUCTS.length)];
  const qty = 1 + Math.floor(rnd() * 5);
  orders.push({
    id: i,
    code: 'SO' + String(100000 + i),
    customer: NAMES[Math.floor(rnd() * NAMES.length)],
    productId: product.id,
    product: product.name,
    img: product.img,
    qty,
    amount: Math.round(product.price * qty * 100) / 100,
    status: STATUSES[i % STATUSES.length],
    createdAt: '2026-12-' + String(1 + (i % 27)).padStart(2, '0') + ' ' + String(i % 24).padStart(2, '0') + ':00'
  });
}
export const products = PRODUCTS;
export let dataVersion = 0;
export function addOrder({ customer, product, amount }) {
  const id = orders.length + 1;
  const order = { id, code: 'SO' + String(100000 + id), customer, productId: 1, product,
    img: '/img/p1.svg', qty: 1, amount: Number(amount) || 0, status: 'pending',
    createdAt: '2026-12-28 12:00' };
  orders.unshift(order); dataVersion++;
  return order;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// 三个带模拟延迟的内部数据函数（模拟真实项目里调三个后端接口）
export async function fetchOrders() { await sleep(300); return orders; }
export async function fetchStats() {
  await sleep(250);
  const byStatus = {};
  for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;
  return { total: orders.length, byStatus,
    revenue: Math.round(orders.reduce((s, o) => s + o.amount, 0) * 100) / 100 };
}
export async function fetchProducts() { await sleep(200); return products; }
