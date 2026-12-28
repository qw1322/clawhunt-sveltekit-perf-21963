<script>
  let { data } = $props();
  let customer = $state(''); let product = $state('土鸡蛋 30 枚'); let amount = $state(26.9);
  let msg = $state('');
  async function addOrder(e) {
    e.preventDefault();
    const r = await fetch('/api/orders', { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ customer, product, amount }) });
    const j = await r.json();
    msg = r.ok ? '已新增订单 ' + j.order.code + '，刷新后可见' : '新增失败';
  }
  const statusName = { pending: '待付款', paid: '已付款', shipped: '已发货', done: '已完成', cancelled: '已取消' };
</script>
<h1>社区团购订单看板</h1>
<p>订单总数 {data.stats.total}，营业额 ¥{data.stats.revenue}，当前筛选 {data.total} 条</p>
<form method="GET" class="bar">
  <select name="status">
    <option value="" selected={data.status === ''}>全部状态</option>
    {#each Object.entries(statusName) as [v, n]}
      <option value={v} selected={data.status === v}>{n}</option>
    {/each}
  </select>
  <input name="q" value={data.q} placeholder="搜索客户/商品/订单号" />
  <button type="submit">筛选</button>
  <a href="/api/export.csv?status={data.status}&q={data.q}">导出 CSV</a>
</form>
<form class="bar" onsubmit={addOrder}>
  <input bind:value={customer} placeholder="客户姓名" required />
  <input bind:value={product} placeholder="商品" required />
  <input bind:value={amount} type="number" step="0.1" min="0" />
  <button type="submit">下单（新增订单）</button>
  <span>{msg}</span>
</form>
<table>
  <thead><tr><th>订单号</th><th>商品图</th><th>商品</th><th>客户</th><th>数量</th><th>金额</th><th>状态</th><th>时间</th></tr></thead>
  <tbody>
    {#each data.rows as o (o.id)}
      <tr data-order-row>
        <td>{o.code}</td>
        <td><img src={o.img} alt={o.product} width="64" height="48" loading="lazy" /></td>
        <td>{o.product}</td><td>{o.customer}</td><td>{o.qty}</td>
        <td>¥{o.amount}</td><td>{statusName[o.status]}</td><td>{o.createdAt}</td>
      </tr>
    {/each}
  </tbody>
</table>

  <nav class="pager">
    {#if data.page > 1}<a href="/?status={data.status}&q={data.q}&page={data.page - 1}">上一页</a>{/if}
    <span>第 {data.page} / {data.totalPages} 页</span>
    {#if data.page < data.totalPages}<a href="/?status={data.status}&q={data.q}&page={data.page + 1}">下一页</a>{/if}
  </nav>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; }
  .bar { display: flex; gap: 8px; margin: 12px 0; flex-wrap: wrap; }
  table { border-collapse: collapse; width: 100%; }
  td, th { border-bottom: 1px solid #ddd; padding: 6px 8px; text-align: left; }
  img { object-fit: cover; background: #f3f3f3; }
  .pager { display: flex; gap: 16px; margin: 16px 0; }
</style>
