// 独立验证脚本：不 import 被测工程任何代码，只通过 HTTP 接口与页面 HTML 断言。
// 用法：node verifier/verify.mjs <baseUrl>
// 检查分「正确性」「性能」两组；全部通过 exit 0，否则 exit 1。
// 对 starter（慢版）运行预期：正确性全 PASS，性能组多项 FAIL（分页、img 尺寸、响应时间）。
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base) { console.error('用法: node verifier/verify.mjs <baseUrl>'); process.exit(2); }
const results = [];
function check(group, name, pass, detail) {
  results.push({ group, name, pass });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] (${group}) ${name} —— ${detail}`);
}
async function timed(path, opts) {
  const t0 = performance.now();
  const r = await fetch(base + path, opts);
  const text = await r.text();
  return { r, text, ms: Math.round(performance.now() - t0) };
}
// 独立重算种子规则：状态按 i%5 分配，800 条 => 每种状态恰好 160 条
const STATUSES = ['pending', 'paid', 'shipped', 'done', 'cancelled'];
const expectPerStatus = 800 / STATUSES.length;

const health = await timed('/api/health');
check('正确性', '健康接口 200', health.r.status === 200, `status=${health.r.status}`);

const home = await timed('/');
check('正确性', '首页 200 且含看板标题', home.r.status === 200 && home.text.includes('社区团购订单看板'),
  `status=${home.r.status} htmlBytes=${Buffer.byteLength(home.text)} 耗时=${home.ms}ms`);
const rowCount = (home.text.match(/data-order-row/g) || []).length;
check('性能', '首页单页行数 <= 50（分页）', rowCount <= 50, `行数=${rowCount}`);
check('性能', '首页响应时间 < 600ms（本机测量）', home.ms < 600, `耗时=${home.ms}ms`);
const imgs = home.text.match(/<img[^>]*>/g) || [];
const imgsSized = imgs.filter((t) => /width="\d+"/.test(t) && /height="\d+"/.test(t)).length;
check('性能', '首页 img 全部带 width/height（防 CLS）', imgs.length > 0 && imgsSized === imgs.length,
  `img总数=${imgs.length} 带尺寸=${imgsSized}`);
const imgsLazy = imgs.filter((t) => t.includes('loading="lazy"')).length;
check('性能', '首页 img 懒加载', imgs.length > 0 && imgsLazy === imgs.length, `懒加载=${imgsLazy}/${imgs.length}`);

const all = await timed('/api/orders?page=1&pageSize=50');
const allJson = JSON.parse(all.text);
check('正确性', '订单总数 = 800（防砍数据，新增订单前）', allJson.total === 800, `total=${allJson.total}`);
check('性能', '订单接口单页条数 <= 50', allJson.items.length <= 50, `items=${allJson.items.length}`);
check('性能', '总页数 = ceil(800/50) = 16', allJson.totalPages === 16, `totalPages=${allJson.totalPages}`);
const page2 = JSON.parse((await timed('/api/orders?page=2&pageSize=50')).text);
const ids1 = new Set(allJson.items.map((o) => o.id));
check('性能', '分页第 2 页与第 1 页无重复订单',
  page2.items.length > 0 && page2.items.every((o) => !ids1.has(o.id)),
  `page2条数=${page2.items.length}`);

for (const s of STATUSES) {
  const j = JSON.parse((await timed(`/api/orders?status=${s}&page=1&pageSize=50`)).text);
  check('正确性', `状态筛选 ${s} 计数与独立重算一致`, j.total === expectPerStatus,
    `total=${j.total} 期望=${expectPerStatus}`);
}
// 全量分页拉取校验：逐页收集 id，应恰好 800 个且不重复（starter 无分页时一页全量，同样成立）
{
  const seen = new Set(); let page = 1; let totalPages = 1;
  do {
    const j = JSON.parse((await timed(`/api/orders?page=${page}&pageSize=50`)).text);
    totalPages = j.totalPages;
    for (const o of j.items) seen.add(o.id);
    page++;
  } while (page <= totalPages && page <= 40);
  check('正确性', '全量分页拉取恰好 800 个不重复订单', seen.size === 800, `收集=${seen.size}`);
}
const search = await timed('/api/orders?q=' + encodeURIComponent('土鸡蛋') + '&page=1&pageSize=50');
const searchJson = JSON.parse(search.text);
check('正确性', '搜索「土鸡蛋」有结果且全部匹配',
  searchJson.total > 0 && searchJson.items.every((o) => o.product.includes('土鸡蛋')),
  `total=${searchJson.total}`);
check('性能', '筛选接口响应时间 < 800ms（本机测量）', search.ms < 800, `耗时=${search.ms}ms`);

const csv = await timed('/api/export.csv?status=paid');
const csvLines = csv.text.trim().split('\n').length;
check('正确性', '导出 CSV 行数 = 表头 + 已付款 160 条', csvLines === expectPerStatus + 1,
  `行数=${csvLines} 期望=${expectPerStatus + 1}`);

const suffix = Math.random().toString(36).slice(2, 8);
const before = JSON.parse((await timed('/api/orders?page=1&pageSize=1')).text).total;
const post = await timed('/api/orders', { method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ customer: '验证客户' + suffix, product: '土鸡蛋 30 枚', amount: 26.9 }) });
const after = JSON.parse((await timed('/api/orders?page=1&pageSize=1')).text).total;
check('正确性', '新增订单成功且总数 +1', post.r.status === 201 && after === before + 1,
  `postStatus=${post.r.status} 总数 ${before} -> ${after}`);
const found = JSON.parse((await timed('/api/orders?q=' + encodeURIComponent('验证客户' + suffix))).text);
check('正确性', '新增订单可按客户名搜到', found.total === 1, `total=${found.total}`);

for (const g of ['正确性', '性能']) {
  const list = results.filter((r) => r.group === g);
  console.log(`== ${g}组：${list.filter((r) => r.pass).length}/${list.length} PASS`);
}
const allPass = results.every((r) => r.pass);
console.log(allPass ? '全部通过' : '存在 FAIL（对 starter 运行时性能组 FAIL 属预期）');
process.exit(allPass ? 0 : 1);
