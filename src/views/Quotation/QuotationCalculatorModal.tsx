import { CalculatorOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, InputNumber, Modal, Space, Typography } from 'antd';
import { useState } from 'react';
import { formatMoney } from '../../utils/constants';
import { parseSpecGrams, round2 } from './calc';
import type { QuotationRow } from './types';

interface QuotationCalculatorModalProps {
  row: QuotationRow;
  onClose: () => void;
}

/** 每克价格展示：最多保留 6 位小数并去掉末尾 0，如 0.0235 */
const formatPerGram = (value: number) => String(Number(value.toFixed(6)));

/**
 * 报价单价格计算器：公斤价 ÷ 规格（g） × 使用数量（g） = 使用价格
 * 例：23.50 ÷ 1000 = 0.0235 × 140 = 3.29
 */
export default function QuotationCalculatorModal({
  row,
  onClose,
}: QuotationCalculatorModalProps) {
  const [specGrams, setSpecGrams] = useState<number | null>(() => parseSpecGrams(row.spec));
  const [quantity, setQuantity] = useState<number | null>(null);

  const kgPrice = row.kgPrice;
  const validSpec = specGrams !== null && specGrams > 0;
  const validQuantity = quantity !== null && quantity > 0;
  const perGram = kgPrice !== null && validSpec ? kgPrice / specGrams : null;
  const total = perGram !== null && validQuantity ? round2(perGram * quantity) : null;

  return (
    <Modal
      open
      title={
        <Space>
          <CalculatorOutlined />
          价格计算器：{row.productName}
        </Space>
      }
      onCancel={onClose}
      footer={<Button onClick={onClose}>关闭</Button>}
      width={500}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%', marginTop: 8 }}>
        <Descriptions
          size="small"
          column={2}
          bordered
          items={[
            {
              key: 'price',
              label: '公斤价',
              children: kgPrice === null ? '-' : `${formatMoney(kgPrice)} / 公斤`,
            },
            {
              key: 'spec',
              label: '规格',
              children: row.spec || '-',
            },
            {
              key: 'origin',
              label: '产地',
              children: row.origin || '-',
            },
            {
              key: 'manufacturer',
              label: '厂家',
              children: row.manufacturer || '-',
            },
          ]}
        />

        <Space size={16} wrap align="start">
          <div>
            <div className="calc-field-label">规格（g）</div>
            <InputNumber
              min={0.01}
              precision={2}
              value={specGrams}
              onChange={(value) => setSpecGrams(value === null ? null : Number(value))}
              placeholder="如 1000"
              suffix="g"
              style={{ width: 160 }}
            />
          </div>
          <div>
            <div className="calc-field-label">使用数量（g）</div>
            <InputNumber
              min={0}
              precision={2}
              value={quantity}
              onChange={(value) => setQuantity(value === null ? null : Number(value))}
              placeholder="如 140"
              suffix="g"
              style={{ width: 160 }}
              autoFocus
            />
          </div>
        </Space>

        {kgPrice === null ? (
          <Alert type="warning" showIcon title="这一行没有公斤价，无法计算" />
        ) : !validSpec ? (
          <Alert
            type="info"
            showIcon
            title="请输入规格（g），例如 1000 表示 1 公斤 = 1000 克"
          />
        ) : !validQuantity ? (
          <Alert type="info" showIcon title="请输入使用数量（g）" />
        ) : (
          <div className="calc-result">
            <Typography.Text type="secondary">公斤价 ÷ 规格 = 每克价格</Typography.Text>
            <div>
              {kgPrice.toFixed(2)} ÷ {specGrams} = {formatPerGram(perGram!)} 元/g
            </div>
            <div>
              {formatPerGram(perGram!)} × {quantity} ={' '}
              <Typography.Text strong>{total!.toFixed(2)}</Typography.Text> 元
            </div>
            <Typography.Title level={3} style={{ margin: '8px 0 0', color: '#1677ff' }}>
              ¥{total!.toFixed(2)}
            </Typography.Title>
          </div>
        )}
      </Space>
    </Modal>
  );
}
