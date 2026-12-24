/** 报价单里的一行（对应客户 Excel 的 6 列） */
export interface QuotationRow {
  id: number;
  /** 产品名称 */
  productName: string;
  /** 公斤价（元/公斤），解析不出数字时为 null */
  kgPrice: number | null;
  /** 等级 */
  grade: string;
  /** 规格 */
  spec: string;
  /** 产地 */
  origin: string;
  /** 厂家 */
  manufacturer: string;
}

export type QuotationField =
  | 'productName'
  | 'kgPrice'
  | 'grade'
  | 'spec'
  | 'origin'
  | 'manufacturer';

export interface ParsedQuotation {
  rows: QuotationRow[];
  sheetName: string;
  /** 客户表里没有找到的列 */
  missing: string[];
  /** 产品名称为空被跳过的行数 */
  skipped: number;
}
