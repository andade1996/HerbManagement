import type { Medicine } from './types';

/**
 * 本地持久化层：数据存在浏览器 localStorage 里，不需要后端。
 * 只负责读写和校验存储格式，业务规则在 medicine.ts。
 */
const STORAGE_KEY = 'medicine-management-data-v1';

export interface StoreShape {
  nextId: number;
  /** 存原始药材记录，value 字段在读取时按 库存 × 单价 现算 */
  medicines: Omit<Medicine, 'value'>[];
}

export const round2 = (value: number) => Math.round(value * 100) / 100;

export const stockValue = (medicine: Pick<Medicine, 'stock' | 'unitPrice'>) =>
  round2(medicine.stock * medicine.unitPrice);

const pad = (n: number) => String(n).padStart(2, '0');

export const formatTime = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const SEED_MEDICINES: Array<[name: string, unit: string, unitPrice: number, stock: number, remark: string]> = [
  ['当归', '份', 18.5, 10, '甘肃岷县'],
  ['黄芪', '份', 12, 26, '内蒙古'],
  ['党参', '份', 22, 8, '山西'],
  ['枸杞', '克', 0.12, 500, '宁夏中宁'],
  ['红枣', '份', 9.5, 15, '新疆若羌'],
  ['白术', '份', 16, 12, '浙江'],
  ['茯苓', '份', 14.8, 9, '云南'],
  ['甘草', '份', 8, 30, '甘肃'],
  ['川芎', '份', 19, 7, '四川'],
  ['白芍', '份', 15.5, 11, '安徽亳州'],
  ['熟地黄', '份', 13, 6, '河南'],
  ['金银花', '克', 0.35, 200, '山东'],
  ['菊花', '克', 0.18, 300, '河南'],
  ['陈皮', '份', 7.5, 18, '广东新会'],
  ['半夏', '份', 32, 4, '四川'],
  ['人参', '份', 128, 5, '吉林长白山'],
  ['西洋参', '份', 96, 3, '吉林'],
  ['鹿茸', '克', 2.8, 80, '吉林'],
  ['阿胶', '盒', 168, 4, '山东东阿'],
  ['山药', '份', 10.5, 20, '河南温县'],
  ['莲子', '份', 21, 14, '福建'],
  ['桂圆肉', '份', 24, 0, '广西'],
  ['薄荷', '克', 0.08, 600, '江苏'],
  ['连翘', '份', 17, 13, '山西'],
  ['川贝母', '克', 3.6, 120, '四川'],
  ['天麻', '份', 58, 6, '云南昭通'],
  ['杜仲', '份', 11, 16, '贵州'],
  ['三七', '克', 1.2, 250, '云南文山'],
];

/** 首次打开（或存储损坏）时写入的初始数据 */
export function createSeedStore(): StoreShape {
  const now = Date.now();
  const medicines = SEED_MEDICINES.map(([name, unit, unitPrice, stock, remark], index) => {
    const created = new Date(now - (SEED_MEDICINES.length - index) * 36 * 3600 * 1000);
    return {
      id: index + 1,
      name,
      unit,
      unitPrice,
      stock,
      remark,
      createdAt: formatTime(created),
      updatedAt: formatTime(created),
    };
  });
  return { nextId: medicines.length + 1, medicines };
}

const isStoredMedicine = (value: unknown): value is StoreShape['medicines'][number] => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'number' &&
    typeof item.name === 'string' &&
    typeof item.unit === 'string' &&
    typeof item.unitPrice === 'number' &&
    typeof item.stock === 'number'
  );
};

/** 读取本地数据；没有数据或格式坏了就重新写入初始数据 */
export function readStore(): StoreShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedStore();
      writeStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<StoreShape> | null;
    if (parsed && Array.isArray(parsed.medicines) && parsed.medicines.every(isStoredMedicine)) {
      const maxId = parsed.medicines.reduce((max, item) => Math.max(max, item.id), 0);
      return {
        nextId: Math.max(Number(parsed.nextId) || 0, maxId + 1),
        medicines: parsed.medicines,
      };
    }
  } catch {
    // 解析失败 / localStorage 不可用，统一走下面的兜底
  }
  const seed = createSeedStore();
  writeStore(seed);
  return seed;
}

export function writeStore(store: StoreShape): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}
