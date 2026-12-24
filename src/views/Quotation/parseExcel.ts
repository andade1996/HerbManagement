import type { ParsedQuotation, QuotationField, QuotationRow } from './types';

/** 表头别名：客户表头写法可能略有差异，宽松匹配 */
const FIELD_ALIASES: { field: QuotationField; label: string; aliases: string[] }[] = [
  { field: 'productName', label: '产品名称', aliases: ['产品名称', '品名', '名称', '药材名称'] },
  { field: 'kgPrice', label: '公斤价', aliases: ['公斤价', '公斤单价', '每公斤价', '单价', '价格'] },
  { field: 'grade', label: '等级', aliases: ['等级', '级别', '规格等级'] },
  { field: 'spec', label: '规格', aliases: ['规格'] },
  { field: 'origin', label: '产地', aliases: ['产地', '产区'] },
  { field: 'manufacturer', label: '厂家', aliases: ['厂家', '生产厂家', '厂商', '厂家名称', '生产企业'] },
];

/** 去掉空格、括号里的备注（如「公斤价（元）」）和冒号 */
const normalizeHeader = (value: unknown) =>
  String(value ?? '')
    .replace(/\s+/g, '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[:：*]/g, '')
    .trim();

const parsePrice = (text: string): number | null => {
  if (!text) return null;
  const cleaned = text.replace(/[,，\s]/g, '').replace(/[^\d.-]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
};

/** 解析报价单 Excel：取第一个工作表，自动定位表头行并按列名取数 */
export async function parseQuotationFile(file: File): Promise<ParsedQuotation> {
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
    throw new Error('请上传 .xlsx / .xls / .csv 格式的 Excel 文件');
  }

  const XLSX = await import('xlsx');
  let workbook: import('xlsx').WorkBook;
  try {
    workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  } catch {
    throw new Error('文件解析失败，请确认是有效的 Excel 文件');
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('Excel 里没有工作表');
  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
    blankrows: false,
  }) as unknown[][];

  // 在前 20 行里找匹配列名最多的一行作为表头（客户表可能前面有标题行）
  let headerRowIndex = -1;
  let headerMapping = new Map<QuotationField, number>();
  matrix.slice(0, 20).forEach((row, rowIndex) => {
    const mapping = new Map<QuotationField, number>();
    row.forEach((cell, colIndex) => {
      const text = normalizeHeader(cell);
      if (!text) return;
      const matched = FIELD_ALIASES.find(({ aliases }) => aliases.some((alias) => text.includes(alias)));
      if (matched && !mapping.has(matched.field)) mapping.set(matched.field, colIndex);
    });
    if (mapping.size > headerMapping.size) {
      headerRowIndex = rowIndex;
      headerMapping = mapping;
    }
  });

  if (headerRowIndex === -1 || !headerMapping.has('productName')) {
    throw new Error('没有找到表头：请确认表格包含「产品名称、公斤价、等级、规格、产地、厂家」这些列');
  }

  const missing = FIELD_ALIASES.filter(({ field }) => !headerMapping.has(field)).map(
    ({ label }) => label,
  );

  const rows: QuotationRow[] = [];
  let skipped = 0;
  for (let r = headerRowIndex + 1; r < matrix.length; r += 1) {
    const line = matrix[r] ?? [];
    const cell = (field: QuotationField) => {
      const col = headerMapping.get(field);
      return col === undefined ? '' : String(line[col] ?? '').trim();
    };
    const productName = cell('productName');
    if (!productName) {
      if (line.some((value) => String(value ?? '').trim())) skipped += 1;
      continue;
    }
    rows.push({
      id: rows.length + 1,
      productName,
      kgPrice: parsePrice(cell('kgPrice')),
      grade: cell('grade'),
      spec: cell('spec'),
      origin: cell('origin'),
      manufacturer: cell('manufacturer'),
    });
  }

  return { rows, sheetName, missing, skipped };
}
