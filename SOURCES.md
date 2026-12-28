# 来源与授权说明

## 素材与代码来源

- 全部业务代码（任务说明、慢版工程、参考解、verifier）为本交付原创编写。
- 订单数据为确定性合成种子数据（固定随机种子生成 800 条虚构订单，客户姓名、商品、金额均为虚构），不含任何真实订单、真实个人信息、有效凭证或生产数据。
- 商品图为本地原创 SVG 占位图（`static/img/p1.svg` 至 `p8.svg`），无第三方图片素材。

## 授权

本交付物（任务说明、初始 workspace、参考解、verifier 及合成数据）授权覆盖 AI 模型训练与评测，并允许改写加工。

## 开源依赖与许可证

直接依赖（版本已在 `package.json` 精确锁定，`package-lock.json` 同步锁定传递依赖）：

| 依赖 | 版本 | 许可证 |
| --- | --- | --- |
| @sveltejs/kit | 2.70.4 | MIT |
| @sveltejs/adapter-node | 5.5.8 | MIT |
| @sveltejs/vite-plugin-svelte | 5.1.1 | MIT |
| svelte | 5.63.0 | MIT |
| vite | 6.4.6 | MIT |

运行时仅需 Node.js 20+，无外部账号、无付费服务。
