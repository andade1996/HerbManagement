# 药材管理系统

基于 Vite + React 19 + antd 6 / Ant Design Pro Components 的纯前端药材管理系统，**不需要后端服务器**，数据保存在浏览器本地（localStorage）。

- **报价单**：上传客户给的 Excel，自动解析并加载成表格，表头为产品名称、公斤价、等级、规格、产地、厂家；支持搜索、按公斤价排序、分页、清空；每行有「计算」按钮，按 `公斤价 ÷ 规格 × 使用数量` 实时算出使用价格（如 23.50 ÷ 1000 = 0.0235 × 140 = 3.29 元）。
- **药材管理**：药材名称、计量单位、单价、库存数量、备注、库存总值的增删改查；「取用」操作会自动扣减库存并实时算出剩余数量和剩余价值；支持导出 / 导入 JSON 备份。
- **工作台**：药材种类、库存总量、库存总值、库存预警（库存 ≤ 5）及最近更新的药材。

## 运行

```bash
npm install
npm run dev
```

打开 http://localhost:5173 ，登录账号：**admin / admin123**。

部署时 `npm run build` 后把 `dist/` 放到任意静态托管（GitHub Pages / Vercel / Netlify）或本地即可，不需要任何服务端。

## 数据存储说明

- 所有数据存在当前浏览器的 localStorage（key：`medicine-management-data-v1`），刷新、关掉浏览器再打开都还在。
- 首次打开会自动写入 28 条初始药材数据；清理浏览器站点数据后会恢复成初始数据。
- 数据只在当前浏览器、当前设备有效，换电脑/换浏览器看不到同一份数据。
- 重要数据请用列表右上角的 **导出备份** 下载 JSON 文件；换设备或误清缓存后用 **导入备份** 恢复（会覆盖当前数据）。
- 以后如果需要多人 / 多设备共享，只需把 `src/api/` 里的本地数据层换回接口请求（页面不用动）。

## 目录结构

```
src/
├─ views/                       # 页面（视图）与路由
│  ├─ routes.tsx                # 所有页面路由定义（App.tsx 只负责渲染它）
│  ├─ Login/index.tsx           # 登录页
│  ├─ Dashboard/
│  │  ├─ index.tsx              # 工作台
│  │  └─ MedicineRow.tsx        # 一行药材摘要
│  ├─ Medicines/
│  │  ├─ index.tsx              # 页面组装：列表、接口调用、刷新
│  │  ├─ columns.tsx            # 表格展示列
│  │  ├─ MedicineFormModal.tsx  # 新增 / 编辑弹窗
│  │  ├─ TakeModal.tsx          # 取用弹窗 + 剩余数量和剩余价值预览
│  │  └─ BackupButtons.tsx      # 导出 / 导入 JSON 备份
│  └─ Quotation/                # 报价单
│     ├─ index.tsx              # 上传 Excel + 表格展示、搜索
│     ├─ parseExcel.ts          # SheetJS 解析 Excel（定位表头、别名匹配、价格清洗）
│     ├─ columns.tsx            # 报价单表格列
│     ├─ QuotationCalculatorModal.tsx # 每行价格计算器（公斤价 ÷ 规格 × 使用数量）
│     ├─ calc.ts                # 计算器纯函数（规格数字提取、四舍五入）
│     └─ types.ts               # 报价单数据类型
├─ layouts/AdminLayout.tsx      # ProLayout 侧边栏布局
├─ components/RequireAuth.tsx   # 登录守卫
├─ api/
│  ├─ index.ts                  # 统一出口
│  ├─ types.ts                  # 数据类型
│  ├─ db.ts                     # localStorage 读写 + 初始数据
│  ├─ auth.ts                   # 本地登录 / 退出
│  └─ medicine.ts               # 药材业务逻辑（筛选、排序、增删改、取用、备份）
├─ utils/
│  ├─ auth.ts                   # 登录态（localStorage）
│  └─ constants.ts              # 单位、预警阈值、金额格式化等
├─ styles/admin.css             # 后台样式
├─ App.tsx                      # 渲染 views/routes
└─ main.tsx                     # 入口（antd ConfigProvider + Router）
```

## 页面

| 路径 | 说明 |
| --- | --- |
| `/login` | 登录页（本地校验，登录态存 localStorage） |
| `/dashboard` | 工作台：药材统计卡片、库存预警、最近更新的药材 |
| `/quotation` | 报价单：上传 Excel（.xlsx / .xls / .csv）→ 解析第一个工作表 → 展示产品名称、公斤价、等级、规格、产地、厂家 |
| `/medicines` | 药材管理：表格 + 搜索/筛选/排序 + 新增/编辑弹窗 + 取用 + 删除 + 备份 |

药材字段：药材名称 `name`、计量单位 `unit`（份 / 克 / 千克 / 斤 / 盒…共 29 个常用单位，也可自定义）、单价 `unitPrice`（每个单位多少钱）、库存数量 `stock`、备注 `remark`、库存总值 `value = stock × unitPrice`。

**取用怎么算**：例如「当归」单价 ¥18.50/份，库存 10 份（库存总值 ¥185.00）。点「取用」填 1 份，弹窗实时预览「取用 1 份（价值 ¥18.50）后：剩余 9 份，剩余价值 ¥166.50」；确认后库存变成 9 份，列表里的库存数量和库存总值同步更新。取用数量超过库存会被拦下。
