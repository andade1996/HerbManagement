/** 常用计量单位；下拉支持搜索，也可以直接输入自定义单位 */
export const UNIT_OPTIONS = [
  // 按份数 / 重量
  '份',
  '剂',
  '副',
  '克',
  '千克',
  '斤',
  '两',
  '钱',
  '毫升',
  '升',
  // 按包装
  '包',
  '袋',
  '盒',
  '瓶',
  '罐',
  '桶',
  // 按形态 / 个数
  '片',
  '粒',
  '丸',
  '贴',
  '支',
  '根',
  '条',
  '把',
  '束',
  '个',
  '只',
  '块',
  '枚',
];

/** 库存低于等于这个数就提示「库存预警」（和后端 mock 保持一致） */
export const LOW_STOCK_THRESHOLD = 5;

export const AVATAR_COLORS = ['#1677ff', '#13c2c2', '#52c41a', '#fa8c16', '#722ed1', '#eb2f96'];

export const avatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/** 金额格式化：¥1,234.50 */
export const formatMoney = (value: number) =>
  `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
