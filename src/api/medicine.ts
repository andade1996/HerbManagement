import {
  formatTime,
  readStore,
  round2,
  stockValue,
  writeStore,
  type StoreShape,
} from './db';
import type {
  DashboardStats,
  Medicine,
  MedicineInput,
  MedicinePage,
  MedicineQuery,
  TakeResult,
} from './types';

/** 库存低于等于这个数就算「库存预警」（和后端/界面保持一致） */
const LOW_STOCK_THRESHOLD = 5;

const withValue = (medicine: Omit<Medicine, 'value'>): Medicine => ({
  ...medicine,
  value: stockValue(medicine),
});

const validateMedicine = (data: Partial<MedicineInput>): string | null => {
  const name = String(data.name ?? '').trim();
  const unit = String(data.unit ?? '').trim();
  const unitPrice = Number(data.unitPrice);
  const stock = Number(data.stock);
  if (!name) return '药材名称不能为空';
  if (!unit) return '计量单位不能为空';
  if (!Number.isFinite(unitPrice) || unitPrice < 0) return '单价必须是不小于 0 的数字';
  if (!Number.isInteger(stock) || stock < 0) return '库存数量必须是不小于 0 的整数';
  return null;
};

const normalizeInput = (data: Partial<MedicineInput>) => ({
  name: String(data.name).trim(),
  unit: String(data.unit).trim(),
  unitPrice: round2(Number(data.unitPrice)),
  stock: Number(data.stock),
  remark: String(data.remark ?? '').trim(),
});

/* ---------------- 工作台统计 ---------------- */

export async function fetchStats(): Promise<DashboardStats> {
  const { medicines } = readStore();
  const totalStock = medicines.reduce((sum, item) => sum + item.stock, 0);
  const totalValue = round2(medicines.reduce((sum, item) => sum + stockValue(item), 0));
  const lowStock = medicines
    .filter((item) => item.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock)
    .map(withValue);
  const topValue = [...medicines]
    .sort((a, b) => stockValue(b) - stockValue(a))
    .slice(0, 6)
    .map(withValue);
  const recentMedicines = [...medicines]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6)
    .map(withValue);
  return {
    totalMedicines: medicines.length,
    totalStock,
    totalValue,
    lowStockCount: lowStock.length,
    lowStock,
    topValue,
    recentMedicines,
  };
}

/* ---------------- 药材列表 ---------------- */

export async function fetchMedicines(params: MedicineQuery): Promise<MedicinePage> {
  const { medicines } = readStore();
  const keyword = (params.keyword ?? '').trim().toLowerCase();
  const unit = params.unit ?? '';
  const current = Math.max(1, params.current);
  const pageSize = Math.max(1, params.pageSize);
  const sortField = params.sortField ?? '';
  const sortOrder = params.sortOrder ?? '';

  let list = medicines.filter((item) => {
    const hitKeyword =
      !keyword ||
      item.name.toLowerCase().includes(keyword) ||
      item.remark.toLowerCase().includes(keyword);
    const hitUnit = !unit || item.unit === unit;
    return hitKeyword && hitUnit;
  });

  const sortValue = (item: Omit<Medicine, 'value'>): number | string => {
    if (sortField === 'unitPrice') return item.unitPrice;
    if (sortField === 'stock') return item.stock;
    if (sortField === 'value') return stockValue(item);
    if (sortField === 'createdAt') return item.createdAt;
    return item.id;
  };
  if (sortField) {
    list = [...list].sort((a, b) => {
      const av = sortValue(a);
      const bv = sortValue(b);
      const result = typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv)
        : Number(av) - Number(bv);
      return sortOrder === 'descend' ? -result : result;
    });
  }

  const summary = {
    totalStock: list.reduce((sum, item) => sum + item.stock, 0),
    totalValue: round2(list.reduce((sum, item) => sum + stockValue(item), 0)),
  };
  const start = (current - 1) * pageSize;
  return {
    list: list.slice(start, start + pageSize).map(withValue),
    total: list.length,
    summary,
  };
}

/* ---------------- 新增 / 更新 / 删除 ---------------- */

export async function createMedicine(data: MedicineInput): Promise<Medicine> {
  const error = validateMedicine(data);
  if (error) throw new Error(error);
  const store = readStore();
  const input = normalizeInput(data);
  if (store.medicines.some((item) => item.name === input.name && item.unit === input.unit)) {
    throw new Error(`药材「${input.name}」已存在（同单位），请直接编辑库存或换个名称`);
  }
  const now = formatTime(new Date());
  const medicine = { id: store.nextId, ...input, createdAt: now, updatedAt: now };
  store.medicines.unshift(medicine);
  store.nextId += 1;
  writeStore(store);
  return withValue(medicine);
}

export async function updateMedicine(
  id: number,
  data: Partial<MedicineInput>,
): Promise<Medicine> {
  const store = readStore();
  const index = store.medicines.findIndex((item) => item.id === id);
  if (index === -1) throw new Error('药材不存在');

  const merged = { ...store.medicines[index], ...data };
  const error = validateMedicine(merged);
  if (error) throw new Error(error);
  const input = normalizeInput(merged);
  if (
    store.medicines.some(
      (item) => item.id !== id && item.name === input.name && item.unit === input.unit,
    )
  ) {
    throw new Error(`药材「${input.name}」已存在（同单位），请换个名称`);
  }
  const updated = {
    ...store.medicines[index],
    ...input,
    updatedAt: formatTime(new Date()),
  };
  store.medicines[index] = updated;
  writeStore(store);
  return withValue(updated);
}

export async function deleteMedicine(id: number): Promise<null> {
  const store = readStore();
  const index = store.medicines.findIndex((item) => item.id === id);
  if (index === -1) throw new Error('药材不存在');
  store.medicines.splice(index, 1);
  writeStore(store);
  return null;
}

/* ---------------- 取用 ---------------- */

export async function takeMedicine(id: number, quantity: number): Promise<TakeResult> {
  const store = readStore();
  const medicine = store.medicines.find((item) => item.id === id);
  if (!medicine) throw new Error('药材不存在');
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('取用数量必须是大于 0 的整数');
  }
  if (quantity > medicine.stock) {
    throw new Error(`库存不足：当前只有 ${medicine.stock} ${medicine.unit}`);
  }
  medicine.stock -= quantity;
  medicine.updatedAt = formatTime(new Date());
  writeStore(store);
  return {
    medicine: withValue(medicine),
    takenQuantity: quantity,
    takenValue: round2(quantity * medicine.unitPrice),
    remainingStock: medicine.stock,
    remainingValue: stockValue(medicine),
  };
}

/* ---------------- 备份 / 恢复 ---------------- */

/** 导出全部药材数据为 JSON 字符串 */
export function exportBackup(): string {
  const store = readStore();
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      count: store.medicines.length,
      medicines: store.medicines,
    },
    null,
    2,
  );
}

/** 用备份 JSON 覆盖当前数据，返回导入的药材条数 */
export function importBackup(json: string): number {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('文件不是合法的 JSON');
  }
  const rawList = Array.isArray(parsed)
    ? parsed
    : (parsed as { medicines?: unknown } | null)?.medicines;
  if (!Array.isArray(rawList)) {
    throw new Error('备份文件格式不正确：缺少药材列表（medicines）');
  }

  const now = formatTime(new Date());
  let maxId = 0;
  const medicines: StoreShape['medicines'] = rawList.map((raw, index) => {
    const item = (raw ?? {}) as Record<string, unknown>;
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const unit = typeof item.unit === 'string' ? item.unit.trim() : '';
    const unitPrice = Number(item.unitPrice);
    const stock = Number(item.stock);
    if (!name || !unit || !Number.isFinite(unitPrice) || unitPrice < 0 || !Number.isInteger(stock) || stock < 0) {
      throw new Error(`第 ${index + 1} 条药材数据格式不正确`);
    }
    const id = typeof item.id === 'number' && Number.isInteger(item.id) && item.id > 0
      ? item.id
      : index + 1;
    maxId = Math.max(maxId, id);
    return {
      id,
      name,
      unit,
      unitPrice: round2(unitPrice),
      stock,
      remark: typeof item.remark === 'string' ? item.remark.trim() : '',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    };
  });

  // 如果备份里 id 有重复，重新编号，保证 id 唯一
  const seen = new Set<number>();
  let hasDuplicate = false;
  for (const item of medicines) {
    if (seen.has(item.id)) {
      hasDuplicate = true;
      break;
    }
    seen.add(item.id);
  }
  if (hasDuplicate) {
    medicines.forEach((item, index) => {
      item.id = index + 1;
    });
    maxId = medicines.length;
  }

  writeStore({ nextId: maxId + 1, medicines });
  return medicines.length;
}
