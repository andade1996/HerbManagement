export interface Medicine {
  id: number;
  name: string;
  /** 计量单位：份 / 克 / 千克 / 盒 ... */
  unit: string;
  /** 每个单位多少钱 */
  unitPrice: number;
  /** 库存数量（多少个单位） */
  stock: number;
  /** 库存总值 = stock × unitPrice，由数据层算好返回 */
  value: number;
  remark: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineInput {
  name: string;
  unit: string;
  unitPrice: number;
  stock: number;
  remark?: string;
}

export interface MedicineQuery {
  current: number;
  pageSize: number;
  keyword?: string;
  unit?: string;
  sortField?: string;
  sortOrder?: string;
}

export interface MedicinePage {
  list: Medicine[];
  total: number;
  /** 当前筛选条件下的合计（不分页） */
  summary: {
    totalStock: number;
    totalValue: number;
  };
}

export interface TakeResult {
  medicine: Medicine;
  takenQuantity: number;
  takenValue: number;
  remainingStock: number;
  remainingValue: number;
}

export interface DashboardStats {
  totalMedicines: number;
  totalStock: number;
  totalValue: number;
  lowStockCount: number;
  lowStock: Medicine[];
  topValue: Medicine[];
  recentMedicines: Medicine[];
}
