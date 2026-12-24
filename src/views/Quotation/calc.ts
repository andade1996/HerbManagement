export const round2 = (value: number) => Math.round(value * 100) / 100;

/** 规格里可能出现的单位 → 换算成克 */
const UNIT_TO_GRAMS: Record<string, number> = {
  kg: 1000,
  千克: 1000,
  公斤: 1000,
  斤: 500,
  两: 50,
  钱: 5,
  g: 1,
  克: 1,
  mg: 0.001,
  毫克: 0.001,
};

/**
 * 从「规格」里提取数字并换算成克。
 * 例："1000g" → 1000；"1kg" → 1000；"1公斤" → 1000；"500克" → 500；"统货" → null
 */
export function parseSpecGrams(spec: string): number | null {
  const matched = spec.match(
    /(\d+(?:\.\d+)?)\s*(kg|千克|公斤|斤|两|钱|mg|毫克|g|克)?/i,
  );
  if (!matched) return null;
  const value = Number(matched[1]);
  if (!Number.isFinite(value) || value <= 0) return null;
  const unit = (matched[2] ?? 'g').toLowerCase();
  const factor = UNIT_TO_GRAMS[unit] ?? 1;
  const grams = value * factor;
  // 避免 0.1 * 1000 之类的浮点误差
  return Number(grams.toFixed(6));
}
